import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const votesTable = pgTable("votes", {
  id: serial("id").primaryKey(),
  analysisId: integer("analysis_id").notNull(),
  vote: text("vote").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const commentsTable = pgTable("comments", {
  id: serial("id").primaryKey(),
  analysisId: integer("analysis_id").notNull(),
  author: text("author").notNull(),
  content: text("content").notNull(),
  sourceUrl: text("source_url"),
  upvotes: integer("upvotes").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const trendingTable = pgTable("trending", {
  id: serial("id").primaryKey(),
  headline: text("headline").notNull(),
  summary: text("summary").notNull(),
  category: text("category").notNull(),
  fakeProbability: integer("fake_probability").notNull(),
  debunkedBy: text("debunked_by").notNull(),
  reportCount: integer("report_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertVoteSchema = createInsertSchema(votesTable).omit({ id: true, createdAt: true });
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votesTable.$inferSelect;

export const insertCommentSchema = createInsertSchema(commentsTable).omit({ id: true, createdAt: true, upvotes: true });
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof commentsTable.$inferSelect;

export const insertTrendingSchema = createInsertSchema(trendingTable).omit({ id: true, createdAt: true });
export type InsertTrending = z.infer<typeof insertTrendingSchema>;
export type Trending = typeof trendingTable.$inferSelect;
