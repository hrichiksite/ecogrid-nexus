import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const rankings = [
      { rank: 1, community: "Green Valley School", score: 9850, carbonSaved: 450, members: 500 },
      { rank: 2, community: "EcoCity Apartments", score: 9620, carbonSaved: 380, members: 200 },
      { rank: 3, community: "Forest Grove Village", score: 9410, carbonSaved: 360, members: 1500 },
      { rank: 4, community: "Sunset Beach District", score: 9180, carbonSaved: 320, members: 800 },
      { rank: 5, community: "Urban Green Initiative", score: 8950, carbonSaved: 280, members: 650 },
    ];

    const summary = {
      topRank: 1,
      totalCommunities: 295,
      averageScore: 8120,
      yourRank: 54,
      yourScore: 7850,
      pointsToNextRank: 450,
      percentile: 72,
      monthlyTrend: [
        { month: "Jan", score: 7500 },
        { month: "Feb", score: 8100 },
        { month: "Mar", score: 8650 },
        { month: "Apr", score: 9200 },
        { month: "May", score: 9620 },
        { month: "Jun", score: 10050 },
      ],
      categoryBreakdown: [
        { name: "Energy", value: 35, color: "#fbbf24" },
        { name: "Water", value: 25, color: "#3b82f6" },
        { name: "Waste", value: 20, color: "#10b981" },
        { name: "Transport", value: 20, color: "#8b5cf6" },
      ],
      achievements: [
        { name: "Carbon Neutral", color: "#34d399" },
        { name: "Water Guardian", color: "#60a5fa" },
        { name: "Energy Master", color: "#fde047" },
        { name: "Waste Warrior", color: "#c084fc" },
        { name: "Rising Star", color: "#fb7185" },
        { name: "Champion", color: "#f97316" },
      ],
    };

    return NextResponse.json({ rankings, summary, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Rankings API error:", error);
    return NextResponse.json({ error: "Failed to fetch rankings" }, { status: 500 });
  }
}
