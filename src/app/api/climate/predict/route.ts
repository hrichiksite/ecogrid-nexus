import { NextRequest, NextResponse } from "next/server";
import OllamaService from "@/lib/ollama";

interface PredictionRequest {
  location: string;
  riskTypes: string[];
  timeframe?: number;
}

const createFallbackClimateAssessment = (location: string, riskTypes: string[]) => {
  const riskMap: Record<string, string> = {
    flood: "high",
    heatwave: "high",
    "air pollution": "medium",
    "water scarcity": "medium",
    wildfire: "high",
  };

  const riskSummary = riskTypes
    .map((risk) => `${risk}: ${riskMap[risk] ?? "medium"}`)
    .join("; ");

  return {
    assessment: `Fallback climate risk assessment for ${location}. The AI model could not be reached, so this result is generated from local heuristics. Risk levels: ${riskSummary}. Recommend strengthening flood control, cooling shelters, air quality monitoring, and water resilience measures.`,
    fallback: true,
    riskLevels: riskTypes.reduce((acc, risk) => {
      acc[risk] = riskMap[risk] ?? "medium";
      return acc;
    }, {} as Record<string, string>),
  };
};

export async function POST(req: NextRequest) {
  try {
    const body: PredictionRequest = await req.json();
    const { location, riskTypes, timeframe = 14 } = body;

    if (!location || !riskTypes?.length) {
      return NextResponse.json({ error: "Location and risk types are required" }, { status: 400 });
    }

    const ollamaService = new OllamaService();
    let analysis: Record<string, any>;
    let fallback = false;
    let fallbackReason = "";

    try {
      analysis = await ollamaService.assessClimateRisk(location, riskTypes);
    } catch (error) {
      fallbackReason = "AI service unavailable or assessment failed";
      console.warn("Ollama assessment error: using fallback climate prediction", error);
      analysis = createFallbackClimateAssessment(location, riskTypes);
      fallback = true;
    }

    return NextResponse.json({
      location,
      timeframe,
      riskTypes,
      predictions: analysis,
      fallback,
      fallbackReason,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Prediction API error:", error);
    return NextResponse.json({ error: "Failed to generate prediction" }, { status: 500 });
  }
}
