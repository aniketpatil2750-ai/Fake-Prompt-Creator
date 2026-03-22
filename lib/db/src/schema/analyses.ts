import { pgTable, serial, text, real, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  inputType: text("input_type").notNull(),
  inputContent: text("input_content").notNull(),
  fakeProbability: real("fake_probability").notNull(),
  realProbability: real("real_probability").notNull(),
  confidenceScore: real("confidence_score").notNull(),
  verdict: text("verdict").notNull(),
  reasons: jsonb("reasons").notNull().$type<string[]>(),
  sensationalWords: jsonb("sensational_words").notNull().$type<string[]>(),
  emotionScore: real("emotion_score").notNull(),
  sourceCredibility: text("source_credibility").notNull(),
  trustedSources: jsonb("trusted_sources").notNull().$type<{ source: string; url?: string; relevance: string }[]>(),
  extractedText: text("extracted_text"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({ id: true, createdAt: true });
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
