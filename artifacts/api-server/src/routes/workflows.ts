import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, workflowsTable, workflowRunsTable } from "@workspace/db";
import {
  CreateWorkflowBody,
  UpdateWorkflowBody,
  GetWorkflowParams,
  UpdateWorkflowParams,
  DeleteWorkflowParams,
  RunWorkflowParams,
  ListWorkflowRunsParams,
} from "@workspace/api-zod";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const router: IRouter = Router();

router.get("/workflows", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(workflowsTable)
    .orderBy(sql`${workflowsTable.createdAt} desc`);
  res.json(rows.map(toWorkflow));
});

router.post("/workflows", async (req, res): Promise<void> => {
  const parsed = CreateWorkflowBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(workflowsTable)
    .values({
      name: parsed.data.name,
      description: parsed.data.description ?? "",
      status: "idle",
      steps: parsed.data.steps as unknown[],
    })
    .returning();
  res.status(201).json(toWorkflow(row));
});

router.get("/workflows/:id", async (req, res): Promise<void> => {
  const params = GetWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db
    .select()
    .from(workflowsTable)
    .where(eq(workflowsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Workflow not found" });
    return;
  }
  res.json(toWorkflow(row));
});

router.patch("/workflows/:id", async (req, res): Promise<void> => {
  const params = UpdateWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const parsed = UpdateWorkflowBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;
  if (parsed.data.steps !== undefined) updateData.steps = parsed.data.steps;

  const [row] = await db
    .update(workflowsTable)
    .set(updateData)
    .where(eq(workflowsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Workflow not found" });
    return;
  }
  res.json(toWorkflow(row));
});

router.delete("/workflows/:id", async (req, res): Promise<void> => {
  const params = DeleteWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(workflowRunsTable).where(eq(workflowRunsTable.workflowId, params.data.id));
  await db.delete(workflowsTable).where(eq(workflowsTable.id, params.data.id));
  res.sendStatus(204);
});

router.post("/workflows/:id/run", async (req, res): Promise<void> => {
  const params = RunWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [workflow] = await db
    .select()
    .from(workflowsTable)
    .where(eq(workflowsTable.id, params.data.id));
  if (!workflow) {
    res.status(404).json({ error: "Workflow not found" });
    return;
  }

  await db
    .update(workflowsTable)
    .set({ status: "running" })
    .where(eq(workflowsTable.id, params.data.id));

  const [run] = await db
    .insert(workflowRunsTable)
    .values({
      workflowId: params.data.id,
      status: "running",
      output: "",
      stepOutputs: [],
      startedAt: new Date(),
    })
    .returning();

  const steps =
    (workflow.steps as Array<{ id: string; type: string; name: string; prompt: string }>) ?? [];
  const stepOutputs: Array<{ stepId: string; stepName: string; output: string }> = [];
  let finalOutput = "";

  try {
    for (const step of steps) {
      const contextSoFar = stepOutputs
        .map((s) => `${s.stepName}: ${s.output}`)
        .join("\n");
      const prompt = contextSoFar
        ? `Previous steps:\n${contextSoFar}\n\nCurrent step (${step.type}): ${step.prompt}`
        : `Execute this ${step.type} step: ${step.prompt}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        max_tokens: 512,
        messages: [
          {
            role: "system",
            content:
              "You are an AI agent executing a workflow step for an enterprise AI platform. Be concise and precise.",
          },
          { role: "user", content: prompt },
        ],
      });
      const output = completion.choices[0]?.message?.content ?? "(no output)";
      stepOutputs.push({ stepId: step.id, stepName: step.name, output });
      finalOutput = output;
    }

    const [completedRun] = await db
      .update(workflowRunsTable)
      .set({
        status: "completed",
        output: finalOutput,
        stepOutputs: stepOutputs as unknown[],
        completedAt: new Date(),
      })
      .where(eq(workflowRunsTable.id, run.id))
      .returning();

    await db
      .update(workflowsTable)
      .set({
        status: "completed",
        runCount: workflow.runCount + 1,
        lastRunAt: new Date(),
      })
      .where(eq(workflowsTable.id, params.data.id));

    res.json(toWorkflowRun(completedRun));
  } catch (_err) {
    const [failedRun] = await db
      .update(workflowRunsTable)
      .set({
        status: "failed",
        output: "Workflow execution failed",
        completedAt: new Date(),
      })
      .where(eq(workflowRunsTable.id, run.id))
      .returning();
    await db
      .update(workflowsTable)
      .set({ status: "failed" })
      .where(eq(workflowsTable.id, params.data.id));
    res.json(toWorkflowRun(failedRun));
  }
});

router.get("/workflows/:id/runs", async (req, res): Promise<void> => {
  const params = ListWorkflowRunsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const rows = await db
    .select()
    .from(workflowRunsTable)
    .where(eq(workflowRunsTable.workflowId, params.data.id))
    .orderBy(sql`${workflowRunsTable.startedAt} desc`);
  res.json(rows.map(toWorkflowRun));
});

function toWorkflow(row: typeof workflowsTable.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    steps: (row.steps as unknown[]) ?? [],
    runCount: row.runCount,
    lastRunAt: row.lastRunAt ? row.lastRunAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

function toWorkflowRun(row: typeof workflowRunsTable.$inferSelect) {
  return {
    id: row.id,
    workflowId: row.workflowId,
    status: row.status,
    output: row.output,
    stepOutputs: (row.stepOutputs as unknown[]) ?? [],
    startedAt: row.startedAt.toISOString(),
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
  };
}

export default router;
