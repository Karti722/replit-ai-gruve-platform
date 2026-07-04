import { Router, type IRouter } from "express";
import { eq, sql, count } from "drizzle-orm";
import { db, projectsTable } from "@workspace/db";
import {
  CreateProjectBody,
  UpdateProjectBody,
  GetProjectParams,
  UpdateProjectParams,
  DeleteProjectParams,
  ListProjectsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/projects/stats/by-domain", async (_req, res): Promise<void> => {
  const rows = await db
    .select({ domain: projectsTable.domain, count: count() })
    .from(projectsTable)
    .groupBy(projectsTable.domain);
  res.json(rows.map((r) => ({ domain: r.domain, count: Number(r.count) })));
});

router.get("/projects", async (req, res): Promise<void> => {
  const params = ListProjectsQueryParams.safeParse(req.query);

  const conditions: ReturnType<typeof eq>[] = [];
  if (params.success && params.data.status) {
    conditions.push(eq(projectsTable.status, params.data.status));
  }
  if (params.success && params.data.domain) {
    conditions.push(eq(projectsTable.domain, params.data.domain));
  }

  let rows;
  if (conditions.length === 1) {
    rows = await db.select().from(projectsTable).where(conditions[0]);
  } else if (conditions.length === 2) {
    rows = await db
      .select()
      .from(projectsTable)
      .where(sql`${conditions[0]} AND ${conditions[1]}`);
  } else {
    rows = await db
      .select()
      .from(projectsTable)
      .orderBy(sql`${projectsTable.updatedAt} desc`);
  }

  res.json(rows.map(toProject));
});

router.post("/projects", async (req, res): Promise<void> => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(projectsTable)
    .values({
      name: parsed.data.name,
      description: parsed.data.description ?? "",
      status: parsed.data.status ?? "draft",
      domain: parsed.data.domain,
      aiTool: parsed.data.aiTool,
      vibeScore: parsed.data.vibeScore ?? 50,
      stackTags: parsed.data.stackTags ?? [],
    })
    .returning();
  res.status(201).json(toProject(row));
});

router.get("/projects/:id", async (req, res): Promise<void> => {
  const params = GetProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(toProject(row));
});

router.patch("/projects/:id", async (req, res): Promise<void> => {
  const params = UpdateProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const parsed = UpdateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.domain !== undefined) updateData.domain = parsed.data.domain;
  if (parsed.data.aiTool !== undefined) updateData.aiTool = parsed.data.aiTool;
  if (parsed.data.vibeScore !== undefined) updateData.vibeScore = parsed.data.vibeScore;
  if (parsed.data.stackTags !== undefined) updateData.stackTags = parsed.data.stackTags;

  const [row] = await db
    .update(projectsTable)
    .set(updateData)
    .where(eq(projectsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(toProject(row));
});

router.delete("/projects/:id", async (req, res): Promise<void> => {
  const params = DeleteProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(projectsTable).where(eq(projectsTable.id, params.data.id));
  res.sendStatus(204);
});

function toProject(row: typeof projectsTable.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    domain: row.domain,
    aiTool: row.aiTool,
    vibeScore: row.vibeScore,
    stackTags: row.stackTags ?? [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export default router;
