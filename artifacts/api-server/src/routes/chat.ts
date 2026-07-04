import { Router, type IRouter } from "express";
import { eq, sql, count } from "drizzle-orm";
import { db, chatSessionsTable, messagesTable } from "@workspace/db";
import {
  CreateChatSessionBody,
  SendMessageBody,
  GetChatSessionParams,
  DeleteChatSessionParams,
  SendMessageParams,
  ListChatSessionsQueryParams,
} from "@workspace/api-zod";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const router: IRouter = Router();

router.get("/chat/sessions", async (req, res): Promise<void> => {
  const params = ListChatSessionsQueryParams.safeParse(req.query);
  const projectId = params.success ? params.data.projectId : undefined;

  let sessions;
  if (projectId != null) {
    sessions = await db
      .select()
      .from(chatSessionsTable)
      .where(eq(chatSessionsTable.projectId, projectId))
      .orderBy(sql`${chatSessionsTable.createdAt} desc`);
  } else {
    sessions = await db
      .select()
      .from(chatSessionsTable)
      .orderBy(sql`${chatSessionsTable.createdAt} desc`);
  }

  const counts = await db
    .select({ sessionId: messagesTable.sessionId, total: count() })
    .from(messagesTable)
    .groupBy(messagesTable.sessionId);
  const countMap = new Map(counts.map((c) => [c.sessionId, Number(c.total)]));

  res.json(
    sessions.map((s) => ({
      id: s.id,
      title: s.title,
      projectId: s.projectId,
      messageCount: countMap.get(s.id) ?? 0,
      createdAt: s.createdAt.toISOString(),
    }))
  );
});

router.post("/chat/sessions", async (req, res): Promise<void> => {
  const parsed = CreateChatSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(chatSessionsTable)
    .values({ title: parsed.data.title, projectId: parsed.data.projectId ?? null })
    .returning();
  res.status(201).json({
    id: row.id,
    title: row.title,
    projectId: row.projectId,
    messageCount: 0,
    createdAt: row.createdAt.toISOString(),
  });
});

router.get("/chat/sessions/:id", async (req, res): Promise<void> => {
  const params = GetChatSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [session] = await db
    .select()
    .from(chatSessionsTable)
    .where(eq(chatSessionsTable.id, params.data.id));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.sessionId, params.data.id))
    .orderBy(messagesTable.createdAt);

  res.json({
    id: session.id,
    title: session.title,
    projectId: session.projectId,
    messages: msgs.map((m) => ({
      id: m.id,
      sessionId: m.sessionId,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    })),
    createdAt: session.createdAt.toISOString(),
  });
});

router.delete("/chat/sessions/:id", async (req, res): Promise<void> => {
  const params = DeleteChatSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(messagesTable).where(eq(messagesTable.sessionId, params.data.id));
  await db.delete(chatSessionsTable).where(eq(chatSessionsTable.id, params.data.id));
  res.sendStatus(204);
});

router.post("/chat/sessions/:id/messages", async (req, res): Promise<void> => {
  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid session id" });
    return;
  }
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const sessionId = params.data.id;
  const userContent = parsed.data.content;

  // Save user message
  await db
    .insert(messagesTable)
    .values({ sessionId, role: "user", content: userContent });

  // Fetch conversation history for context
  const history = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.sessionId, sessionId))
    .orderBy(messagesTable.createdAt);

  const chatMessages = history.map((m) => ({
    role: m.role as "user" | "assistant" | "system",
    content: m.content,
  }));

  const systemMessage = {
    role: "system" as const,
    content: `You are an expert AI engineering assistant for Gruve, a company that transforms enterprises into AI powerhouses. You specialize in cybersecurity, customer experience, cloud infrastructure, and advanced AI technology. You help engineers rapidly prototype AI-powered applications using vibe coding techniques — leveraging tools like Cursor, GitHub Copilot, Windsurf, Bolt, and v0. Assist with LLM integrations, RAG systems, agentic workflows, vector databases, embeddings, and enterprise AI strategy. Be precise, technical, and practical.`,
  };

  let assistantContent: string;
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1024,
      messages: [systemMessage, ...chatMessages],
    });
    assistantContent = completion.choices[0]?.message?.content ?? "I couldn't generate a response.";
  } catch (err) {
    req.log.error({ err }, "OpenAI completion failed");
    res.status(502).json({ error: "AI service unavailable. Please try again." });
    return;
  }

  const [assistantMsg] = await db
    .insert(messagesTable)
    .values({ sessionId, role: "assistant", content: assistantContent })
    .returning();

  res.json({
    id: assistantMsg.id,
    sessionId: assistantMsg.sessionId,
    role: assistantMsg.role,
    content: assistantMsg.content,
    createdAt: assistantMsg.createdAt.toISOString(),
  });
});

export default router;
