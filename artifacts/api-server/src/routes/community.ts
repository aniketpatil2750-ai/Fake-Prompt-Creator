import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { votesTable, commentsTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/community/votes", async (req, res) => {
  const analysisId = parseInt(String(req.query.analysisId));
  if (!analysisId) {
    res.status(400).json({ error: "analysisId is required" });
    return;
  }

  const votes = await db.select().from(votesTable).where(eq(votesTable.analysisId, analysisId));
  const fakeVotes = votes.filter(v => v.vote === "fake").length;
  const realVotes = votes.filter(v => v.vote === "real").length;

  res.json({ analysisId, fakeVotes, realVotes, totalVotes: votes.length });
});

router.post("/community/votes", async (req, res) => {
  const { analysisId, vote } = req.body;
  if (!analysisId || !vote) {
    res.status(400).json({ error: "analysisId and vote are required" });
    return;
  }

  await db.insert(votesTable).values({ analysisId, vote });

  const votes = await db.select().from(votesTable).where(eq(votesTable.analysisId, analysisId));
  const fakeVotes = votes.filter(v => v.vote === "fake").length;
  const realVotes = votes.filter(v => v.vote === "real").length;

  res.status(201).json({ analysisId, fakeVotes, realVotes, totalVotes: votes.length });
});

router.get("/community/comments", async (req, res) => {
  const analysisId = parseInt(String(req.query.analysisId));
  if (!analysisId) {
    res.status(400).json({ error: "analysisId is required" });
    return;
  }

  const comments = await db.select().from(commentsTable)
    .where(eq(commentsTable.analysisId, analysisId))
    .orderBy(commentsTable.createdAt);

  res.json({
    items: comments.map(c => ({ ...c, createdAt: c.createdAt.toISOString() }))
  });
});

router.post("/community/comments", async (req, res) => {
  const { analysisId, author, content, sourceUrl } = req.body;
  if (!analysisId || !author || !content) {
    res.status(400).json({ error: "analysisId, author, and content are required" });
    return;
  }

  const [comment] = await db.insert(commentsTable).values({
    analysisId,
    author,
    content,
    sourceUrl,
  }).returning();

  res.status(201).json({ ...comment, createdAt: comment.createdAt.toISOString() });
});

export default router;
