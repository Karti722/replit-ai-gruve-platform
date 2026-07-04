import { Router, type IRouter } from "express";
import { db, projectsTable, chatSessionsTable, documentsTable, workflowsTable, workflowRunsTable, messagesTable } from "@workspace/db";
import { sql, count, avg } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/metrics", async (req, res): Promise<void> => {
  const [projectStats] = await db
    .select({ total: count(), avgVibe: avg(projectsTable.vibeScore) })
    .from(projectsTable);

  const [activeStats] = await db
    .select({ active: count() })
    .from(projectsTable)
    .where(sql`${projectsTable.status} = 'in_progress'`);

  const [docStats] = await db.select({ total: count() }).from(documentsTable);
  const [wfStats] = await db.select({ total: count() }).from(workflowsTable);
  const [runStats] = await db
    .select({ completed: count() })
    .from(workflowRunsTable)
    .where(sql`${workflowRunsTable.status} = 'completed'`);
  const [sessionStats] = await db.select({ total: count() }).from(chatSessionsTable);

  const domainRows = await db
    .select({ domain: projectsTable.domain, count: count() })
    .from(projectsTable)
    .groupBy(projectsTable.domain);

  res.json({
    totalProjects: Number(projectStats?.total ?? 0),
    activeProjects: Number(activeStats?.active ?? 0),
    totalDocuments: Number(docStats?.total ?? 0),
    totalWorkflows: Number(wfStats?.total ?? 0),
    completedWorkflowRuns: Number(runStats?.completed ?? 0),
    chatSessions: Number(sessionStats?.total ?? 0),
    avgVibeScore: Math.round(Number(projectStats?.avgVibe ?? 0)),
    domainBreakdown: domainRows.map((r) => ({ domain: r.domain, count: Number(r.count) })),
  });
});

router.get("/dashboard/activity", async (req, res): Promise<void> => {
  // Gather recent activity across all entity types
  const recentProjects = await db
    .select({ id: projectsTable.id, name: projectsTable.name, createdAt: projectsTable.createdAt, updatedAt: projectsTable.updatedAt })
    .from(projectsTable)
    .orderBy(sql`${projectsTable.updatedAt} desc`)
    .limit(5);

  const recentMessages = await db
    .select({ id: messagesTable.id, content: messagesTable.content, createdAt: messagesTable.createdAt, sessionId: messagesTable.sessionId, role: messagesTable.role })
    .from(messagesTable)
    .orderBy(sql`${messagesTable.createdAt} desc`)
    .limit(5);

  const recentDocs = await db
    .select({ id: documentsTable.id, title: documentsTable.title, createdAt: documentsTable.createdAt })
    .from(documentsTable)
    .orderBy(sql`${documentsTable.createdAt} desc`)
    .limit(3);

  const recentRuns = await db
    .select({ id: workflowRunsTable.id, workflowId: workflowRunsTable.workflowId, status: workflowRunsTable.status, startedAt: workflowRunsTable.startedAt })
    .from(workflowRunsTable)
    .orderBy(sql`${workflowRunsTable.startedAt} desc`)
    .limit(3);

  const activities: Array<{ id: string; type: string; description: string; entityName: string; createdAt: string }> = [];

  for (const p of recentProjects) {
    activities.push({
      id: `project-${p.id}`,
      type: "project_updated",
      description: "Project updated",
      entityName: p.name,
      createdAt: p.updatedAt.toISOString(),
    });
  }
  for (const m of recentMessages) {
    if (m.role === "user") {
      activities.push({
        id: `msg-${m.id}`,
        type: "chat_message",
        description: "Chat message sent",
        entityName: `Session #${m.sessionId}`,
        createdAt: m.createdAt.toISOString(),
      });
    }
  }
  for (const d of recentDocs) {
    activities.push({
      id: `doc-${d.id}`,
      type: "document_added",
      description: "Document added to knowledge base",
      entityName: d.title,
      createdAt: d.createdAt.toISOString(),
    });
  }
  for (const r of recentRuns) {
    activities.push({
      id: `run-${r.id}`,
      type: "workflow_run",
      description: `Workflow run ${r.status}`,
      entityName: `Workflow #${r.workflowId}`,
      createdAt: r.startedAt.toISOString(),
    });
  }

  activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(activities.slice(0, 15));
});

export default router;
