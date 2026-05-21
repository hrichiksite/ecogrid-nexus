/**
 * AI Chat Streaming API Route
 * Handles streaming responses from Ollama LLM
 */

import { NextRequest, NextResponse } from "next/server";
import OllamaService from "@/lib/ollama";
import ChromaDBService from "@/lib/chroma";

interface ChatRequest {
  message: string;
  model?: string;
  stream?: boolean;
  context?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: ChatRequest = await req.json();
    const { message, model = "mistral", stream = true, context } = body;

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const ollamaService = new OllamaService();
    const chromaService = new ChromaDBService();

    // Check if LLM is available
    const isHealthy = await ollamaService.healthCheck();
    if (!isHealthy) {
      return NextResponse.json(
        { error: "LLM service unavailable. Please ensure Ollama is running." },
        { status: 503 }
      );
    }

    // Retrieve RAG context if available
    let ragContext = context || "";
    try {
      const retrievedContext = await chromaService.retrieveContext(message, 3);
      if (retrievedContext) {
        ragContext = retrievedContext;
      }
    } catch (error) {
      console.warn("RAG retrieval failed:", error);
      // Continue without RAG context
    }

    // If streaming
    if (stream) {
      const systemPrompt = OllamaService.getSystemPrompt("sustainability");

      let fullMessage = systemPrompt;
      if (ragContext) {
        fullMessage += `\n\nContext from knowledge base:\n${ragContext}`;
      }

      const messages = [
        { role: "system" as const, content: fullMessage },
        { role: "user" as const, content: message },
      ];

      // Create a ReadableStream for streaming responses
      const customReadable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of ollamaService.chatStream(messages, model)) {
              controller.enqueue(
                new TextEncoder().encode(`data: ${JSON.stringify({ content: chunk })}\n\n`)
              );
            }
            controller.enqueue(
              new TextEncoder().encode(`data: ${JSON.stringify({ done: true })}\n\n`)
            );
          } catch (error) {
            controller.error(error);
          } finally {
            controller.close();
          }
        },
      });

      return new NextResponse(customReadable, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    // Non-streaming response
    const systemPrompt = OllamaService.getSystemPrompt("sustainability");
    const messages = [
      { role: "system" as const, content: systemPrompt },
      { role: "user" as const, content: message },
    ];

    const response = await ollamaService.chat(messages, model);

    return NextResponse.json({ content: response });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process chat request" },
      { status: 500 }
    );
  }
}