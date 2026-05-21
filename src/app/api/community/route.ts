import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const feed = [
      {
        id: 1,
        author: "Green Valley School",
        avatar: "🏫",
        timestamp: "2 hours ago",
        title: "Achieved 100% waste diversion!",
        content: "Our community successfully diverted 500 tons of waste from landfills this quarter.",
        image: "🌍",
        likes: 1250,
        comments: 89,
        shares: 203,
        tags: ["waste", "achievement", "education"],
      },
      {
        id: 2,
        author: "Urban Green Initiative",
        avatar: "🌳",
        timestamp: "4 hours ago",
        title: "Tree Planting Drive Success",
        content: "Planted 5,000 native trees across the city district. Carbon offset: 150 tons/year.",
        image: "🌲",
        likes: 980,
        comments: 156,
        shares: 340,
        tags: ["trees", "carbon", "community"],
      },
      {
        id: 3,
        author: "EcoCity Apartments",
        avatar: "🏢",
        timestamp: "6 hours ago",
        title: "Solar Power Installation Complete",
        content: "200 units now powered by renewable energy. 40% reduction in electricity costs!",
        image: "☀️",
        likes: 2104,
        comments: 234,
        shares: 567,
        tags: ["solar", "energy", "renewable"],
      },
    ];

    const challenges = [
      {
        title: "Carbon Neutral Week",
        progress: 85,
        participants: 1240,
        ending: "3 days",
        reward: "100 EcoCoins",
      },
      {
        title: "Zero Waste Challenge",
        progress: 62,
        participants: 895,
        ending: "5 days",
        reward: "75 EcoCoins",
      },
      {
        title: "Plastic Free July",
        progress: 45,
        participants: 1650,
        ending: "17 days",
        reward: "150 EcoCoins",
      },
    ];

    const stats = {
      co2Offset: 12500,
      treesPlanted: 34200,
      wasteDiverted: 562,
      activeMembers: 1240,
    };

    return NextResponse.json({ feed, challenges, stats, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Community API error:", error);
    return NextResponse.json({ error: "Failed to fetch community data" }, { status: 500 });
  }
}
