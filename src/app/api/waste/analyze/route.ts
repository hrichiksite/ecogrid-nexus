import { NextRequest, NextResponse } from "next/server";
import OllamaService from "@/lib/ollama";

interface WasteAnalysisRequest {
  imageDescription: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: WasteAnalysisRequest = await req.json();
    const { imageDescription } = body;

    if (!imageDescription) {
      return NextResponse.json({ error: "Image description is required" }, { status: 400 });
    }

    const ollamaService = new OllamaService();
    const isHealthy = await ollamaService.healthCheck();
    if (!isHealthy) {
      return NextResponse.json({ error: "AI service unavailable" }, { status: 503 });
    }

    const analysis = await ollamaService.analyzeWaste(imageDescription);
    return NextResponse.json({ analysis, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Waste analysis error:", error);
    return NextResponse.json({ error: "Failed to analyze waste" }, { status: 500 });
  }
}
