import { NextResponse } from "next/server";
import OllamaService from "@/lib/ollama";
import ChromaDBService from "@/lib/chroma";

export async function GET() {
  try {
    const ollamaService = new OllamaService();
    const chromaService = new ChromaDBService();

    const [ollamaOnline, chromaOnline] = await Promise.all([
      ollamaService.healthCheck(),
      chromaService.healthCheck(),
    ]);

    return NextResponse.json({
      platform: "operational",
      services: {
        ollama: ollamaOnline ? "online" : "offline",
        chromadb: chromaOnline ? "online" : "offline",
      },
      timestamp: new Date().toISOString(),
      status: ollamaOnline && chromaOnline ? "healthy" : "degraded",
    }, { status: ollamaOnline && chromaOnline ? 200 : 503 });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json({ error: "Health check failed", status: "unhealthy" }, { status: 503 });
  }
}
