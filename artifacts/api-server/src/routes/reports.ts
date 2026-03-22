import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { reportsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/reports", async (req, res) => {
  const { status } = req.query;
  let query = db.select().from(reportsTable).orderBy(reportsTable.createdAt);

  const results = status
    ? await db.select().from(reportsTable).where(eq(reportsTable.status, String(status))).orderBy(reportsTable.createdAt)
    : await db.select().from(reportsTable).orderBy(reportsTable.createdAt);

  res.json({
    items: results.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })),
    total: results.length,
  });
});

router.post("/reports", async (req, res) => {
  const { contentType, content, description, reporterEmail } = req.body;
  if (!contentType || !content) {
    res.status(400).json({ error: "contentType and content are required" });
    return;
  }

  const [report] = await db.insert(reportsTable).values({
    contentType,
    content,
    description,
    reporterEmail,
    status: "pending",
  }).returning();

  res.status(201).json({ ...report, createdAt: report.createdAt.toISOString() });
});

router.patch("/reports/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, adminNote } = req.body;
  if (!status) {
    res.status(400).json({ error: "status is required" });
    return;
  }

  const [updated] = await db.update(reportsTable)
    .set({ status, adminNote })
    .where(eq(reportsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
});

export default router;
