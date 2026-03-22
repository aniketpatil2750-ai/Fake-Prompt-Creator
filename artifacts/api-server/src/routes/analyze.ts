import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { analysesTable } from "@workspace/db/schema";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

async function analyzeContent(text: string, inputType: string, imageBase64?: string, mimeType?: string): Promise<{
  fakeProbability: number;
  realProbability: number;
  confidenceScore: number;
  verdict: string;
  reasons: string[];
  sensationalWords: string[];
  emotionScore: number;
  sourceCredibility: string;
  trustedSources: { source: string; url?: string; relevance: string }[];
}> {
  const systemPrompt = `You are an expert fake news detector and fact-checker. Analyze the provided content for fake news indicators.

Respond with a JSON object containing:
- fakeProbability: number 0-100 (percentage chance content is fake)
- realProbability: number 0-100 (percentage chance content is real)
- confidenceScore: number 0-100 (how confident you are in your analysis)
- verdict: one of "likely_fake", "possibly_fake", "uncertain", "possibly_real", "likely_real"
- reasons: array of strings explaining why it might be fake or real (3-5 reasons)
- sensationalWords: array of sensational/emotional words found in the text
- emotionScore: number 0-100 (how emotionally manipulative the content is)
- sourceCredibility: brief assessment of source credibility
- trustedSources: array of { source: string, url?: string, relevance: string } with relevant trusted sources that can verify or debunk this

Analyze for: sensational language, missing citations, emotional manipulation, implausible claims, known misinformation patterns, source credibility, grammatical errors.`;

  let userContent: any;
  if (imageBase64 && mimeType) {
    userContent = [
      {
        type: "image_url",
        image_url: { url: `data:${mimeType};base64,${imageBase64}` }
      },
      {
        type: "text",
        text: `Analyze this screenshot/image for fake news indicators. ${text ? `Additional context: ${text}` : ""}`
      }
    ];
  } else {
    userContent = `Analyze this ${inputType} for fake news:\n\n${text}`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 2048,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent }
    ],
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);

  return {
    fakeProbability: Math.min(100, Math.max(0, parsed.fakeProbability ?? 50)),
    realProbability: Math.min(100, Math.max(0, parsed.realProbability ?? 50)),
    confidenceScore: Math.min(100, Math.max(0, parsed.confidenceScore ?? 50)),
    verdict: parsed.verdict ?? "uncertain",
    reasons: Array.isArray(parsed.reasons) ? parsed.reasons : [],
    sensationalWords: Array.isArray(parsed.sensationalWords) ? parsed.sensationalWords : [],
    emotionScore: Math.min(100, Math.max(0, parsed.emotionScore ?? 0)),
    sourceCredibility: parsed.sourceCredibility ?? "Unknown",
    trustedSources: Array.isArray(parsed.trustedSources) ? parsed.trustedSources : [],
  };
}

router.post("/analyze/text", async (req, res) => {
  const { text, type } = req.body;
  if (!text || !type) {
    res.status(400).json({ error: "text and type are required" });
    return;
  }

  const analysis = await analyzeContent(text, type);
  const [saved] = await db.insert(analysesTable).values({
    inputType: type,
    inputContent: text,
    ...analysis,
  }).returning();

  res.json({
    ...saved,
    createdAt: saved.createdAt.toISOString(),
  });
});

router.post("/analyze/url", async (req, res) => {
  const { url } = req.body;
  if (!url) {
    res.status(400).json({ error: "url is required" });
    return;
  }

  let extractedText = url;
  try {
    const fetchRes = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(10000)
    });
    const html = await fetchRes.text();
    const textContent = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 3000);
    extractedText = `URL: ${url}\n\nExtracted content: ${textContent}`;
  } catch {
    extractedText = `URL: ${url}\n(Could not fetch content, analyzing URL only)`;
  }

  const analysis = await analyzeContent(extractedText, "url");
  const [saved] = await db.insert(analysesTable).values({
    inputType: "url",
    inputContent: url,
    extractedText,
    ...analysis,
  }).returning();

  res.json({
    ...saved,
    createdAt: saved.createdAt.toISOString(),
  });
});

router.post("/analyze/screenshot", async (req, res) => {
  const { imageBase64, mimeType } = req.body;
  if (!imageBase64 || !mimeType) {
    res.status(400).json({ error: "imageBase64 and mimeType are required" });
    return;
  }

  const ocrResponse = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: { url: `data:${mimeType};base64,${imageBase64}` }
          },
          {
            type: "text",
            text: "Extract all visible text from this image. Return only the extracted text, nothing else."
          }
        ]
      }
    ]
  });

  const extractedText = ocrResponse.choices[0]?.message?.content ?? "";
  const analysis = await analyzeContent(extractedText || "Screenshot content", "screenshot", imageBase64, mimeType);

  const [saved] = await db.insert(analysesTable).values({
    inputType: "screenshot",
    inputContent: "Screenshot uploaded",
    extractedText,
    ...analysis,
  }).returning();

  res.json({
    ...saved,
    createdAt: saved.createdAt.toISOString(),
  });
});

router.post("/analyze/fact-check", async (req, res) => {
  const { claim } = req.body;
  if (!claim) {
    res.status(400).json({ error: "claim is required" });
    return;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 2048,
    messages: [
      {
        role: "system",
        content: `You are a professional fact-checker. Analyze the given claim and provide a detailed fact-check.

Respond with JSON:
- verdict: one of "true", "false", "partially_true", "unverified", "misleading"
- explanation: detailed explanation (2-3 sentences)
- sources: array of 2-4 credible source names/descriptions that can verify this
- confidenceScore: 0-100`
      },
      { role: "user", content: `Fact-check this claim: "${claim}"` }
    ],
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);

  res.json({
    claim,
    verdict: parsed.verdict ?? "unverified",
    explanation: parsed.explanation ?? "",
    sources: Array.isArray(parsed.sources) ? parsed.sources : [],
    confidenceScore: Math.min(100, Math.max(0, parsed.confidenceScore ?? 50)),
  });
});

export default router;
