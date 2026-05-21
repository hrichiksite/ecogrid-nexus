/**
 * Ollama LLM Service Layer
 * Handles local LLM inference with streaming, model switching, and RAG integration
 */

interface StreamOptions {
  onChunk?: (chunk: string) => void;
  signal?: AbortSignal;
}

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export class OllamaService {
  private baseUrl: string;
  private primaryModel: string;
  private embeddingModel: string;

  constructor(
    baseUrl: string = process.env.OLLAMA_BASE_URL || "http://localhost:11434",
    primaryModel: string = process.env.OLLAMA_MODEL_PRIMARY || "mistral",
    embeddingModel: string = process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text"
  ) {
    this.baseUrl = baseUrl;
    this.primaryModel = primaryModel;
    this.embeddingModel = embeddingModel;
  }

  /**
   * Check if Ollama is running and accessible
   */
  async healthCheck(): Promise<boolean> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(`${this.baseUrl}/api/models`, {
        method: "GET",
        signal: controller.signal,
      });

      if (response.ok) {
        return true;
      }

      const fallbackResponse = await fetch(`${this.baseUrl}/api/tags`, {
        method: "GET",
        signal: controller.signal,
      });

      return fallbackResponse.ok;
    } catch (error) {
      console.error("Ollama health check failed:", error);
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Fetch available models from Ollama
   */
  private async listModels(): Promise<string[]> {
    const tryEndpoints = ["/api/models", "/api/tags"];

    for (const path of tryEndpoints) {
      try {
        const response = await fetch(`${this.baseUrl}${path}`);
        if (!response.ok) continue;

        const data = await response.json();
        if (Array.isArray(data.models)) {
          return data.models.map((m: any) => m.name || m).filter(Boolean);
        }

        if (Array.isArray(data.tags)) {
          return data.tags.map((t: any) => t.name || t).filter(Boolean);
        }
      } catch (error) {
        console.warn(`Failed to fetch Ollama models from ${path}:`, error);
      }
    }

    return [];
  }

  /**
   * Get list of available models
   */
  async getAvailableModels(): Promise<string[]> {
    try {
      return await this.listModels();
    } catch (error) {
      console.error("Failed to get models:", error);
      return [];
    }
  }

  async resolveModel(preferredModel?: string): Promise<string> {
    const preferred = preferredModel || this.primaryModel;
    const availableModels = await this.getAvailableModels();

    if (availableModels.includes(preferred)) {
      return preferred;
    }

    if (availableModels.length > 0) {
      console.warn(`Preferred Ollama model '${preferred}' is unavailable; falling back to '${availableModels[0]}'`);
      return availableModels[0];
    }

    return preferred;
  }

  /**
   * Non-streaming chat completion
   */
  async chat(
    messages: ChatMessage[],
    model: string = this.primaryModel,
    options?: { temperature?: number; topK?: number; topP?: number }
  ): Promise<string> {
    try {
      const resolvedModel = await this.resolveModel(model);
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: resolvedModel,
          messages,
          stream: false,
          options: {
            temperature: options?.temperature ?? 0.7,
            top_k: options?.topK ?? 40,
            top_p: options?.topP ?? 0.9,
          },
        }),
      });

      if (!response.ok) {
        const bodyText = await response.text();
        throw new Error(`Ollama API error: ${response.status} ${response.statusText} ${bodyText}`);
      }

      const data = await response.json();
      return data.message?.content || "";
    } catch (error) {
      console.error("Chat error:", error);
      throw error;
    }
  }

  /**
   * Streaming chat completion
   */
  async *chatStream(
    messages: ChatMessage[],
    model: string = this.primaryModel,
    options?: StreamOptions & { temperature?: number }
  ): AsyncGenerator<string> {
    try {
      const resolvedModel = await this.resolveModel(model);
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: options?.signal,
        body: JSON.stringify({
          model: resolvedModel,
          messages,
          stream: true,
          options: {
            temperature: options?.temperature ?? 0.7,
          },
        }),
      });

      if (!response.ok) {
        const bodyText = await response.text();
        throw new Error(`Ollama API error: ${response.status} ${response.statusText} ${bodyText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter(Boolean);

        for (const line of lines) {
          const trimmed = line.replace(/^data:\s*/, "").trim();
          if (!trimmed || trimmed === "[DONE]") {
            continue;
          }

          try {
            const json = JSON.parse(trimmed);
            if (json.message?.content) {
              const content = json.message.content;
              options?.onChunk?.(content);
              yield content;
            }
          } catch (e) {
            // Ignore parse errors for partial chunks
          }
        }
      }
    } catch (error) {
      console.error("Chat stream error:", error);
      throw error;
    }
  }

  /**
   * Generate embeddings for RAG
   */
  async embed(text: string, model: string = this.embeddingModel): Promise<number[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/embed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          input: text,
        }),
      });

      if (!response.ok) {
        throw new Error(`Embedding API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.embeddings?.[0] || [];
    } catch (error) {
      console.error("Embedding error:", error);
      throw error;
    }
  }

  /**
   * System prompts for different use cases
   */
  static getSystemPrompt(type: "sustainability" | "climate" | "waste" | "general" = "sustainability"): string {
    const prompts: Record<string, string> = {
      sustainability: `You are an expert sustainability consultant for EcoGrid Nexus. 
Provide personalized, actionable advice for reducing carbon footprint. 
Focus on: energy usage, transport, food waste, water consumption, and local climate impact.
Be encouraging and provide specific, measurable recommendations.
Use data-driven insights when available.`,
      
      climate: `You are a climate science expert specializing in community resilience.
Analyze climate risks, predict impacts, and recommend adaptation strategies.
Focus on: floods, heatwaves, air pollution, water scarcity, and wildfires.
Provide risk assessments with confidence levels and mitigation measures.`,
      
      waste: `You are a waste management expert trained in circular economy principles.
Classify waste types and provide detailed disposal and recycling instructions.
Include environmental impact estimates and suggest alternatives.
Focus on: plastic, organic, hazardous, and electronic waste.`,
      
      general: `You are a helpful AI assistant for environmental sustainability.
Provide accurate, concise, and actionable information.
If unsure, acknowledge limitations and suggest resources.`,
    };

    return prompts[type];
  }

  /**
   * Sustainability Q&A
   */
  async askSustainability(question: string, context?: string): Promise<string> {
    const systemPrompt = OllamaService.getSystemPrompt("sustainability");
    const contextMessages: ChatMessage[] = context
      ? [{ role: "system", content: `Context: ${context}` }]
      : [];

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...contextMessages,
      { role: "user", content: question },
    ];

    return this.chat(messages);
  }

  /**
   * Climate risk assessment
   */
  async assessClimateRisk(
    location: string,
    riskTypes: string[]
  ): Promise<Record<string, any>> {
    const systemPrompt = OllamaService.getSystemPrompt("climate");
    const prompt = `Assess climate risks for ${location}.
Focus on: ${riskTypes.join(", ")}.
Provide risk levels (low/medium/high), confidence, and recommendations.`;

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ];

    const response = await this.chat(messages);
    
    try {
      return JSON.parse(response);
    } catch {
      return { assessment: response };
    }
  }

  /**
   * Waste classification analysis
   */
  async analyzeWaste(description: string): Promise<Record<string, any>> {
    const systemPrompt = OllamaService.getSystemPrompt("waste");
    const prompt = `Analyze this waste item: ${description}
Provide: category, recyclability, disposal steps, environmental impact, CO2 saved if recycled.
Respond in JSON format.`;

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ];

    const response = await this.chat(messages);
    
    try {
      return JSON.parse(response);
    } catch {
      return { description: response };
    }
  }
}

export default OllamaService;