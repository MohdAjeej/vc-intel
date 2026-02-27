import { NextRequest, NextResponse } from "next/server";
import type { EnrichmentResult } from "@/types/enrichment";

const CACHE = new Map<string, EnrichmentResult>();

type EnrichRequestBody = {
  companyId: string;
  url: string;
};

async function fetchTextFromUrl(url: string): Promise<{ text: string; url: string }> {
  const response = await fetch(url, {
    // Avoid following too many redirects or non-HTML content in a real system.
    redirect: "follow",
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch URL (${response.status})`);
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html") && !contentType.includes("text/plain")) {
    throw new Error("Unsupported content type for enrichment.");
  }

  const html = await response.text();
  // Extremely lightweight extraction: strip tags and compress whitespace.
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 8000); // keep payload sane

  return { text, url: response.url || url };
}

async function callOpenAIExtractor({
  text,
  url,
  companyId,
}: {
  text: string;
  url: string;
  companyId: string;
}): Promise<EnrichmentResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.ENRICH_MODEL || "gpt-4.1-mini";

  if (!apiKey) {
    // Fallback: heuristic extraction without LLM.
    const snippet = text.slice(0, 600);
    const words = Array.from(
      new Set(
        snippet
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length > 4),
      ),
    ).slice(0, 10);

    return {
      companyId,
      summary: snippet || "Summary unavailable; site content could not be parsed.",
      whatTheyDo: [
        "Website content scraped without LLM (demo fallback path).",
        "Configure OPENAI_API_KEY to enable richer AI-powered enrichment.",
      ],
      keywords: words,
      signals: [
        "Heuristic-only enrichment (no LLM key configured).",
        "Consider setting OPENAI_API_KEY for production use.",
      ],
      sources: [
        {
          url,
          scrapedAt: new Date().toISOString(),
        },
      ],
    };
  }

  const prompt = `
You are helping a VC associate understand a company from its website content.

Return a STRICT JSON object with the following shape and NOTHING else:
{
  "summary": string, // 1-2 sentences
  "whatTheyDo": string[], // 3-6 bullets
  "keywords": string[], // 5-10 short keyword phrases
  "signals": string[] // 2-4 short inferred signals (e.g. "Careers page exists", "Active changelog", "Recent blog updates")
}

Website URL: ${url}

Content (may be truncated):
"""${text}"""`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a precise extractor for VC research. Always respond with strict JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    throw new Error(`LLM extraction failed (${response.status})`);
  }

  const data = (await response.json()) as any;
  const rawContent: string =
    data.choices?.[0]?.message?.content ??
    JSON.stringify({
      summary: "Extraction failed; using default summary.",
      whatTheyDo: [],
      keywords: [],
      signals: [],
    });

  let parsed: {
    summary: string;
    whatTheyDo: string[];
    keywords: string[];
    signals: string[];
  };

  try {
    parsed = JSON.parse(rawContent);
  } catch {
    // Try to salvage JSON-like content from the string.
    const match = rawContent.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("LLM response was not valid JSON.");
    }
    parsed = JSON.parse(match[0]);
  }

  return {
    companyId,
    summary: parsed.summary,
    whatTheyDo: parsed.whatTheyDo ?? [],
    keywords: parsed.keywords ?? [],
    signals: parsed.signals ?? [],
    sources: [
      {
        url,
        scrapedAt: new Date().toISOString(),
      },
    ],
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as EnrichRequestBody;
    if (!body?.companyId || !body?.url) {
      return NextResponse.json(
        { error: "Missing companyId or url." },
        { status: 400 },
      );
    }

    const cacheKey = body.companyId;
    const existing = CACHE.get(cacheKey);
    if (existing) {
      return NextResponse.json(existing);
    }

    const { text, url } = await fetchTextFromUrl(body.url);
    const enrichment = await callOpenAIExtractor({
      text,
      url,
      companyId: body.companyId,
    });

    CACHE.set(cacheKey, enrichment);
    return NextResponse.json(enrichment);
  } catch (error) {
    console.error("Enrichment error:", error);
    const message =
      error instanceof Error ? error.message : "Unexpected error during enrichment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

