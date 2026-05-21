/**
 * ChromaDB RAG Service
 * Handles vector embeddings, similarity search, and knowledge retrieval
 */

interface Document {
  id: string;
  content: string;
  metadata?: Record<string, any>;
}

interface QueryResult {
  id: string;
  content: string;
  distance: number;
  metadata?: Record<string, any>;
}

export class ChromaDBService {
  private baseUrl: string;
  private collection: string;

  constructor(
    baseUrl: string = process.env.CHROMADB_URL || "http://localhost:8000",
    collection: string = process.env.CHROMADB_COLLECTION || "ecogrid_embeddings"
  ) {
    this.baseUrl = baseUrl;
    this.collection = collection;
  }

  /**
   * Check if ChromaDB is running
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/heartbeat`);
      return response.ok;
    } catch (error) {
      console.error("ChromaDB health check failed:", error);
      return false;
    }
  }

  /**
   * Add documents to collection with embeddings
   */
  async addDocuments(documents: Document[]): Promise<void> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/v1/collections/${this.collection}/add`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ids: documents.map((d) => d.id),
            documents: documents.map((d) => d.content),
            metadatas: documents.map((d) => d.metadata || {}),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to add documents: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error adding documents:", error);
      throw error;
    }
  }

  /**
   * Query similar documents
   */
  async query(
    queryText: string,
    nResults: number = 5
  ): Promise<QueryResult[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/v1/collections/${this.collection}/query`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query_texts: [queryText],
            n_results: nResults,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Query failed: ${response.statusText}`);
      }

      const data = await response.json();
      const results = data.results?.[0] || [];

      return results.map(
        (result: any, index: number) => ({
          id: data.ids?.[0]?.[index] || "",
          content: result,
          distance: data.distances?.[0]?.[index] || 0,
          metadata: data.metadatas?.[0]?.[index] || {},
        })
      );
    } catch (error) {
      console.error("Query error:", error);
      return [];
    }
  }

  /**
   * Delete documents
   */
  async deleteDocuments(ids: string[]): Promise<void> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/v1/collections/${this.collection}/delete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids }),
        }
      );

      if (!response.ok) {
        throw new Error(`Delete failed: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error deleting documents:", error);
      throw error;
    }
  }

  /**
   * Get collection info
   */
  async getCollectionInfo(): Promise<Record<string, any>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/v1/collections/${this.collection}`
      );

      if (!response.ok) {
        return {};
      }

      return response.json();
    } catch (error) {
      console.error("Error getting collection info:", error);
      return {};
    }
  }

  /**
   * Initialize knowledge base with sustainability data
   */
  async initializeKnowledgeBase(): Promise<void> {
    const knowledgeData: Document[] = [
      {
        id: "sustainability_basics_1",
        content:
          "Carbon footprint is the total greenhouse gas emissions caused by an individual or organization. Reduce it by: switching to renewable energy, using public transport, reducing food waste, and conserving water.",
        metadata: { category: "sustainability", topic: "carbon_footprint" },
      },
      {
        id: "renewable_energy_1",
        content:
          "Solar panels generate electricity from sunlight and can save 50% on energy costs. Installation typically takes 1-3 days and has a 25-30 year lifespan. Government incentives may be available in your area.",
        metadata: { category: "renewable_energy", topic: "solar" },
      },
      {
        id: "waste_recycling_1",
        content:
          "Recycling reduces landfill waste by 80%. Separate: plastics (1-7), paper, glass, and metals. E-waste requires special handling due to toxic materials. Composting organic waste reduces methane emissions.",
        metadata: { category: "waste_management", topic: "recycling" },
      },
      {
        id: "water_conservation_1",
        content:
          "Average household uses 300 gallons of water daily. Reduce by: fixing leaks, installing low-flow fixtures, collecting rainwater, and using smart irrigation. Each gallon saved prevents 5g of CO2 emissions.",
        metadata: { category: "water_conservation", topic: "usage" },
      },
      {
        id: "climate_resilience_1",
        content:
          "Communities can improve climate resilience through: urban green spaces, flood prevention infrastructure, emergency planning, and local renewable energy. Green infrastructure provides multiple benefits: temperature reduction, stormwater management, and biodiversity.",
        metadata: { category: "climate", topic: "resilience" },
      },
      {
        id: "sustainable_transport_1",
        content:
          "Transportation accounts for 27% of emissions. Electric vehicles emit 50% less CO2 than gas cars. Public transit reduces emissions by 75% compared to driving alone. Biking and walking are zero-emission options.",
        metadata: { category: "transport", topic: "sustainable" },
      },
      {
        id: "food_waste_1",
        content:
          "1/3 of food produced is wasted, generating 8% of emissions. Reduce by: meal planning, buying local, composting, and donating surplus. Reducing meat consumption by 50% can lower individual carbon footprint by 20%.",
        metadata: { category: "food", topic: "waste" },
      },
    ];

    try {
      await this.addDocuments(knowledgeData);
      console.log("Knowledge base initialized successfully");
    } catch (error) {
      console.error("Error initializing knowledge base:", error);
    }
  }

  /**
   * RAG retrieval augmented generation for context
   */
  async retrieveContext(query: string, maxResults: number = 3): Promise<string> {
    const results = await this.query(query, maxResults);

    if (results.length === 0) {
      return "";
    }

    return results
      .map(
        (r, idx) =>
          `Reference ${idx + 1} (relevance: ${(1 - r.distance).toFixed(2)}): ${r.content}`
      )
      .join("\n\n");
  }
}

export default ChromaDBService;