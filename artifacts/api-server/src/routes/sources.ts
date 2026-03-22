import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.post("/sources/credibility", async (req, res) => {
  const { domain } = req.body;
  if (!domain) {
    res.status(400).json({ error: "domain is required" });
    return;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 1024,
    messages: [
      {
        role: "system",
        content: `You are a media credibility expert. Analyze the given news domain/website for credibility.

Respond with JSON:
- trustScore: 0-100 (overall trust score)
- credibilityLevel: one of "very_high", "high", "medium", "low", "very_low", "unknown"
- politicalBias: brief description (e.g., "Center-left", "Right-leaning", "Neutral", "Far-right", "Unknown")
- countryOfOrigin: country name
- description: 1-2 sentence description of the source
- knownFor: array of 2-4 strings describing what this source is known for`
      },
      { role: "user", content: `Analyze the credibility of this news source: ${domain}` }
    ],
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);

  res.json({
    domain,
    trustScore: Math.min(100, Math.max(0, parsed.trustScore ?? 50)),
    credibilityLevel: parsed.credibilityLevel ?? "unknown",
    politicalBias: parsed.politicalBias ?? "Unknown",
    countryOfOrigin: parsed.countryOfOrigin ?? "Unknown",
    description: parsed.description ?? "",
    knownFor: Array.isArray(parsed.knownFor) ? parsed.knownFor : [],
  });
});

export default router;
