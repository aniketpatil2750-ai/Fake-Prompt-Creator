import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { trendingTable } from "@workspace/db/schema";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/trending", async (req, res) => {
  const items = await db.select().from(trendingTable).orderBy(desc(trendingTable.reportCount));
  res.json({
    items: items.map(i => ({ ...i, createdAt: i.createdAt.toISOString() }))
  });
});

export default router;
