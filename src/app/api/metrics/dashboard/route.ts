import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const metrics = {
      carbonFootprint: 2.3,
      carbonTrend: -8.2,
      waterUsage: 150,
      waterTrend: -12,
      energyConsumption: 450,
      energyRenewable: 55,
      wasteDiverted: 75,
      wasteTrend: 3,
      communityScore: 8.5,
      resilience: 85,
      airQuality: 72,
      biodiversity: 68,
      activeUsers: 1240,
      co2Offset: 12500,
      treesPlanted: 34200,
      wasteManaged: 562,
      monthlyEmissions: [
        { month: "Jan", emissions: 1200, target: 1000 },
        { month: "Feb", emissions: 1100, target: 1000 },
        { month: "Mar", emissions: 1050, target: 1000 },
        { month: "Apr", emissions: 980, target: 1000 },
        { month: "May", emissions: 950, target: 1000 },
        { month: "Jun", emissions: 920, target: 1000 },
      ],
      wasteComposition: [
        { category: "Recyclable", value: 45, color: "#10b981" },
        { category: "Compostable", value: 30, color: "#f59e0b" },
        { category: "Hazardous", value: 15, color: "#ef4444" },
        { category: "Other", value: 10, color: "#6b7280" },
      ],
      energyUsage: [
        { day: "Mon", usage: 450, renewable: 280 },
        { day: "Tue", usage: 520, renewable: 320 },
        { day: "Wed", usage: 480, renewable: 300 },
        { day: "Thu", usage: 600, renewable: 380 },
        { day: "Fri", usage: 550, renewable: 350 },
        { day: "Sat", usage: 400, renewable: 250 },
        { day: "Sun", usage: 380, renewable: 240 },
      ],
    };

    return NextResponse.json(metrics);
  } catch (error) {
    console.error("Dashboard metrics error:", error);
    return NextResponse.json({ error: "Failed to fetch metrics" }, { status: 500 });
  }
}
