import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { analysesTable, reportsTable, votesTable, commentsTable } from "@workspace/db/schema";
import { eq, desc, count, avg } from "drizzle-orm";

const router: IRouter = Router();

router.get("/admin/stats", async (req, res) => {
  const [analyses, reports, votes, comments] = await Promise.all([
    db.select().from(analysesTable),
    db.select().from(reportsTable),
    db.select({ count: count() }).from(votesTable),
    db.select({ count: count() }).from(commentsTable),
  ]);

  const pendingReports = reports.filter(r => r.status === "pending").length;
  const fakeNewsDetected = analyses.filter(a => a.fakeProbability > 60).length;
  const realNewsDetected = analyses.filter(a => a.realProbability > 60).length;
  const totalVotes = votes[0]?.count ?? 0;
  const totalComments = comments[0]?.count ?? 0;
  const avgFake = analyses.length > 0
    ? analyses.reduce((sum, a) => sum + a.fakeProbability, 0) / analyses.length
    : 0;

  const recentAnalyses = analyses.slice(-5).reverse().map(a => ({
    type: "analysis",
    description: `Analyzed ${a.inputType}: ${a.inputContent.substring(0, 50)}...`,
    createdAt: a.createdAt.toISOString(),
  }));
  const recentReports = reports.slice(-5).reverse().map(r => ({
    type: "report",
    description: `New report: ${r.contentType} - ${r.content.substring(0, 50)}...`,
    createdAt: r.createdAt.toISOString(),
  }));
  const recentActivity = [...recentAnalyses, ...recentReports]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  res.json({
    totalAnalyses: analyses.length,
    totalReports: reports.length,
    pendingReports,
    fakeNewsDetected,
    realNewsDetected,
    totalVotes: Number(totalVotes),
    totalComments: Number(totalComments),
    avgFakeProbability: Math.round(avgFake),
    recentActivity,
  });
});

router.get("/admin/analyses", async (req, res) => {
  const limit = parseInt(String(req.query.limit ?? "50"));
  const offset = parseInt(String(req.query.offset ?? "0"));

  const items = await db.select().from(analysesTable)
    .orderBy(desc(analysesTable.createdAt))
    .limit(limit)
    .offset(offset);

  const total = await db.select({ count: count() }).from(analysesTable);

  res.json({
    items: items.map(i => ({ ...i, createdAt: i.createdAt.toISOString() })),
    total: Number(total[0]?.count ?? 0),
  });
});

export default router;
