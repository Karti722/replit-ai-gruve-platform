import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, documentsTable } from "@workspace/db";
import {
  CreateDocumentBody,
  GetDocumentParams,
  DeleteDocumentParams,
  SearchDocumentsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/documents/search", async (req, res): Promise<void> => {
  const params = SearchDocumentsQueryParams.safeParse(req.query);
  if (!params.success || !params.data.q) {
    res.status(400).json({ error: "Query parameter 'q' is required" });
    return;
  }

  const q = `%${params.data.q.toLowerCase()}%`;
  const rows = await db
    .select()
    .from(documentsTable)
    .where(
      sql`lower(${documentsTable.title}) like ${q} or lower(${documentsTable.content}) like ${q}`
    )
    .limit(20);

  const searchQuery = params.data.q.toLowerCase();
  res.json(
    rows.map((doc) => {
      const idx = doc.content.toLowerCase().indexOf(searchQuery);
      const start = Math.max(0, idx - 60);
      const excerpt =
        idx >= 0
          ? "..." + doc.content.slice(start, start + 160) + "..."
          : doc.content.slice(0, 160) + "...";
      return {
        id: doc.id,
        title: doc.title,
        excerpt,
        relevanceScore: idx >= 0 ? 0.9 : 0.5,
      };
    })
  );
});

router.get("/documents", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(documentsTable)
    .orderBy(sql`${documentsTable.createdAt} desc`);
  res.json(rows.map(toDocument));
});

router.post("/documents", async (req, res): Promise<void> => {
  const parsed = CreateDocumentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const chunkCount = Math.max(1, Math.ceil(parsed.data.content.length / 500));

  const [row] = await db
    .insert(documentsTable)
    .values({
      title: parsed.data.title,
      content: parsed.data.content,
      status: "processed",
      chunkCount,
      tags: parsed.data.tags ?? [],
    })
    .returning();

  res.status(201).json(toDocument(row));
});

router.get("/documents/:id", async (req, res): Promise<void> => {
  const params = GetDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db
    .select()
    .from(documentsTable)
    .where(eq(documentsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Document not found" });
    return;
  }
  res.json(toDocument(row));
});

router.delete("/documents/:id", async (req, res): Promise<void> => {
  const params = DeleteDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(documentsTable).where(eq(documentsTable.id, params.data.id));
  res.sendStatus(204);
});

function toDocument(row: typeof documentsTable.$inferSelect) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    status: row.status,
    chunkCount: row.chunkCount,
    tags: row.tags ?? [],
    createdAt: row.createdAt.toISOString(),
  };
}

export default router;
