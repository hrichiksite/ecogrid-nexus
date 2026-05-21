"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import {
  Play,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Leaf,
  Droplets,
  Wind,
  Sun,
  Car,
  Home,
  Factory
} from "lucide-react";
import { predictClimateRisk } from "@/lib/tfClimate";

interface SimulationParams {
  solarPanels: number;
  acUsage: number;
  publicTransport: number;
  foodWaste: number;
  rainwaterHarvesting: boolean;
  treePlanting: number;
}

interface SimulationResults {
  carbonReduction: number;
  costSavings: number;
  waterSavings: number;
  airQuality: number;
  resilienceScore: number;
}

export default function ClimateTwinPage() {
  const [params, setParams] = useState<SimulationParams>({
    solarPanels: 50,
    acUsage: 70,
    publicTransport: 30,
    foodWaste: 60,
    rainwaterHarvesting: false,
    treePlanting: 20,
  });

  const [results, setResults] = useState<SimulationResults | null>(null);
  const [predictionSummary, setPredictionSummary] = useState<string | null>(null);
  const [predictionSource, setPredictionSource] = useState<string | null>(null);
  const [projectedData, setProjectedData] = useState(
    [
      { year: 2024, emissions: 100, cost: 1000, water: 100 },
      { year: 2025, emissions: 85, cost: 950, water: 95 },
      { year: 2026, emissions: 72, cost: 880, water: 88 },
      { year: 2027, emissions: 60, cost: 820, water: 82 },
      { year: 2028, emissions: 48, cost: 750, water: 75 },
    ]
  );
  const [isSimulating, setIsSimulating] = useState(false);

  const sectionMotion: any = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 0.61, 0.36, 1] } },
  };

  const cardHover = { scale: 1.02, y: -4, transition: { duration: 0.2 } };

  const baselineData = [
    { year: 2024, emissions: 100, cost: 1000, water: 100 },
    { year: 2025, emissions: 98, cost: 1020, water: 102 },
    { year: 2026, emissions: 96, cost: 1040, water: 104 },
    { year: 2027, emissions: 94, cost: 1060, water: 106 },
    { year: 2028, emissions: 92, cost: 1080, water: 108 },
  ];

  const chartData = baselineData.map((point, idx) => ({
    year: point.year,
    baselineEmissions: point.emissions,
    optimizedEmissions: projectedData[idx]?.emissions ?? point.emissions,
  }));

  const getProjectedData = (params: SimulationParams) => {
    return baselineData.map((point) => {
      const yearIndex = point.year - 2024;
      const efficiencyFactor =
        params.solarPanels * 0.2 +
        (100 - params.acUsage) * 0.15 +
        params.publicTransport * 0.1 +
        (100 - params.foodWaste) * 0.08 +
        (params.rainwaterHarvesting ? 8 : 0) +
        params.treePlanting * 0.1;

      const emissionsTarget = Math.max(35, Math.round(point.emissions - efficiencyFactor * (1 + yearIndex * 0.05)));
      const costTarget = Math.max(
        600,
        Math.round(point.cost - efficiencyFactor * 6 - yearIndex * 10)
      );
      const waterTarget = Math.max(
        45,
        Math.round(point.water - (100 - params.acUsage) * 0.4 - (params.rainwaterHarvesting ? 10 : 0) - params.treePlanting * 0.3)
      );

      return {
        year: point.year,
        emissions: emissionsTarget,
        cost: costTarget,
        water: waterTarget,
      };
    });
  };

  const runSimulation = async () => {
    setIsSimulating(true);
    setPredictionSummary(null);
    setPredictionSource(null);

    const riskTypes = [
      "flood",
      "heatwave",
      "air pollution",
      "water scarcity",
      "wildfire",
    ];

    try {
      const prediction = predictClimateRisk(params, riskTypes);
      setPredictionSummary(`TensorFlow.js prediction result:\n${prediction.assessment}`);
      setPredictionSource(prediction.source);
    } catch (error) {
      console.error("TensorFlow prediction error:", error);
      setPredictionSummary("Unable to generate climate prediction at this time.");
    }

    // Keep the local simulation for interactive impact results
    await new Promise((resolve) => setTimeout(resolve, 600));

    const carbonReduction = Math.round(
      (params.solarPanels * 0.8) +
      ((100 - params.acUsage) * 0.5) +
      (params.publicTransport * 0.6) +
      ((100 - params.foodWaste) * 0.3) +
      (params.rainwaterHarvesting ? 15 : 0) +
      (params.treePlanting * 0.4)
    );

    const costSavings = Math.round(
      (params.solarPanels * 120) +
      ((100 - params.acUsage) * 80) +
      (params.publicTransport * 90) +
      (params.rainwaterHarvesting ? 200 : 0) +
      (params.treePlanting * 50)
    );

    const waterSavings = Math.round(
      ((100 - params.acUsage) * 0.6) +
      (params.rainwaterHarvesting ? 25 : 0) +
      (params.treePlanting * 0.8)
    );

    const airQuality = Math.min(100, carbonReduction * 0.8);
    const resilienceScore = Math.min(100, carbonReduction * 0.9 + waterSavings * 0.5);
    const optimizedData = getProjectedData(params);

    setResults({
      carbonReduction,
      costSavings,
      waterSavings,
      airQuality,
      resilienceScore,
    });
    setProjectedData(optimizedData);

    setIsSimulating(false);
  };

  const resetSimulation = () => {
    setParams({
      solarPanels: 50,
      acUsage: 70,
      publicTransport: 30,
      foodWaste: 60,
      rainwaterHarvesting: false,
      treePlanting: 20,
    });
    setResults(null);
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      className="page-shell space-y-6"
      variants={sectionMotion}
    >
      {/* Header */}
      <motion.div className="page-header" variants={sectionMotion}>
        <div>
          <motion.h1
            className="page-title"
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.5 } }}
          >
            Climate Twin Simulator
          </motion.h1>
          <motion.p
            className="page-subtitle"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.5, delay: 0.08 } }}
          >
            AI-powered digital twin for testing sustainability scenarios
          </motion.p>
        </div>
        <motion.div
          className="rounded-full"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: [0.42, 0, 0.58, 1] }}
        >
          <Badge className="neo-badge bg-cyan-400 text-black border-black">
            AI Simulation
          </Badge>
        </motion.div>
      </motion.div>

      {predictionSummary ? (
        <motion.div variants={sectionMotion} whileHover={cardHover} className="rounded-3xl">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-black dark:text-white uppercase font-black tracking-tight">Climate Risk Prediction</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400 font-medium">
                AI-generated assessment for selected community scenarios
              </CardDescription>
            </CardHeader>
            <CardContent>
              {predictionSource ? (
                <div className="mb-4 rounded-xl border-2 border-teal-600 bg-teal-50 dark:bg-teal-950/30 p-3 text-sm text-teal-900 dark:text-teal-200 font-bold">
                  <strong>Prediction Source:</strong> {predictionSource}
                </div>
              ) : null}
              <pre className="whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/50 p-4 rounded-xl border-2 border-black dark:border-slate-800 font-mono">{predictionSummary}</pre>
            </CardContent>
          </Card>
        </motion.div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Simulation Controls */}
        <motion.div variants={sectionMotion} whileHover={cardHover} className="lg:col-span-1 space-y-6">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-black dark:text-white uppercase font-black tracking-tight">Simulation Parameters</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400 font-medium">
                Adjust variables to test different scenarios
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Solar Panels */}
              <div className="space-y-2">
                <Label className="text-black dark:text-white font-bold flex items-center">
                  <Sun className="h-4 w-4 mr-2 text-yellow-500 dark:text-yellow-400" />
                  Solar Panel Adoption ({params.solarPanels}%)
                </Label>
                <Slider
                  value={[params.solarPanels]}
                  onValueChange={(value) => setParams({...params, solarPanels: value[0]})}
                  max={100}
                  step={10}
                  className="w-full"
                />
              </div>

              {/* AC Usage */}
              <div className="space-y-2">
                <Label className="text-black dark:text-white font-bold flex items-center">
                  <Home className="h-4 w-4 mr-2 text-blue-500 dark:text-blue-400" />
                  AC Usage Reduction ({params.acUsage}%)
                </Label>
                <Slider
                  value={[params.acUsage]}
                  onValueChange={(value) => setParams({...params, acUsage: value[0]})}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>

              {/* Public Transport */}
              <div className="space-y-2">
                <Label className="text-black dark:text-white font-bold flex items-center">
                  <Car className="h-4 w-4 mr-2 text-emerald-600 dark:text-green-400" />
                  Public Transport Usage ({params.publicTransport}%)
                </Label>
                <Slider
                  value={[params.publicTransport]}
                  onValueChange={(value) => setParams({...params, publicTransport: value[0]})}
                  max={100}
                  step={10}
                  className="w-full"
                />
              </div>

              {/* Food Waste */}
              <div className="space-y-2">
                <Label className="text-black dark:text-white font-bold flex items-center">
                  <Factory className="h-4 w-4 mr-2 text-amber-600 dark:text-orange-400" />
                  Food Waste Reduction ({params.foodWaste}%)
                </Label>
                <Slider
                  value={[params.foodWaste]}
                  onValueChange={(value) => setParams({...params, foodWaste: value[0]})}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>

              {/* Rainwater Harvesting */}
              <div className="flex items-center justify-between">
                <Label htmlFor="rainwater" className="text-black dark:text-white font-bold flex items-center cursor-pointer">
                  <Droplets className="h-4 w-4 mr-2 text-blue-500 dark:text-blue-400" />
                  Rainwater Harvesting
                </Label>
                <Switch
                  id="rainwater"
                  checked={params.rainwaterHarvesting}
                  onCheckedChange={(checked) => setParams({...params, rainwaterHarvesting: checked})}
                />
              </div>

              {/* Tree Planting */}
              <div className="space-y-2">
                <Label className="text-black dark:text-white font-bold flex items-center">
                  <Leaf className="h-4 w-4 mr-2 text-emerald-600 dark:text-green-400" />
                  Tree Planting Initiative ({params.treePlanting} trees)
                </Label>
                <Slider
                  value={[params.treePlanting]}
                  onValueChange={(value) => setParams({...params, treePlanting: value[0]})}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-5 gap-2 pt-4">
                <Button
                  onClick={runSimulation}
                  disabled={isSimulating}
                  className="col-span-4 neo-btn bg-yellow-400 text-black hover:bg-yellow-500 border-black dark:border-white font-bold py-5 cursor-pointer disabled:opacity-50"
                >
                  {isSimulating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent mr-2"></div>
                      Simulating...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2 fill-current" />
                      Run Simulation
                    </>
                  )}
                </Button>
                <Button
                  onClick={resetSimulation}
                  variant="outline"
                  className="col-span-1 neo-btn bg-white dark:bg-slate-800 text-black dark:text-white border-black dark:border-white py-5 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Results Display */}
        <motion.div variants={sectionMotion} className="lg:col-span-2 space-y-6">
          {results ? (
            <>
              {/* Key Results */}
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.5 } }}
              >
                <Card className="glass">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-800 dark:text-slate-300 font-bold flex items-center">
                      <Leaf className="h-4 w-4 mr-2 text-emerald-600 dark:text-green-400" />
                      Carbon Reduction
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-emerald-600 dark:text-green-400">{results.carbonReduction}%</div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">by 2028</p>
                  </CardContent>
                </Card>

                <Card className="glass">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-800 dark:text-slate-300 font-bold flex items-center">
                      <DollarSign className="h-4 w-4 mr-2 text-amber-600 dark:text-yellow-400" />
                      Cost Savings
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-amber-600 dark:text-yellow-400">${results.costSavings}</div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">annual savings</p>
                  </CardContent>
                </Card>

                <Card className="glass">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-800 dark:text-slate-300 font-bold flex items-center">
                      <Droplets className="h-4 w-4 mr-2 text-blue-500 dark:text-blue-400" />
                      Water Savings
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-blue-600 dark:text-blue-400">{results.waterSavings}%</div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">reduction</p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Charts */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.55, delay: 0.08 } }}>
                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="text-black dark:text-white uppercase font-black tracking-tight">5-Year Impact Projection</CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400 font-medium">
                      Comparing baseline vs optimized scenario
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                      <XAxis dataKey="year" stroke="currentColor" className="text-slate-500 dark:text-slate-400 font-bold" />
                      <YAxis stroke="currentColor" className="text-slate-500 dark:text-slate-400 font-bold" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "3px solid var(--border)",
                          borderRadius: "12px",
                          color: "var(--foreground)"
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="baselineEmissions"
                        stroke="#ef4444"
                        strokeWidth={2}
                        name="Baseline Emissions"
                        strokeDasharray="5 5"
                      />
                      <Line
                        type="monotone"
                        dataKey="optimizedEmissions"
                        stroke="#10b981"
                        strokeWidth={3}
                        name="Optimized Emissions"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                      </CardContent>
                </Card>
              </motion.div>

              {/* Additional Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="text-black dark:text-white uppercase font-black tracking-tight text-base">Air Quality Improvement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-emerald-600 dark:text-green-400 mb-2">{results.airQuality}%</div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 border-2 border-black dark:border-slate-700 overflow-hidden">
                      <div
                        className="bg-emerald-500 dark:bg-green-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${results.airQuality}%` }}
                      ></div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="text-black dark:text-white uppercase font-black tracking-tight text-base">Climate Resilience Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-blue-600 dark:text-blue-400 mb-2">{results.resilienceScore}/100</div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 border-2 border-black dark:border-slate-700 overflow-hidden">
                      <div
                        className="bg-blue-500 dark:bg-blue-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${results.resilienceScore}%` }}
                      ></div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.5 } }}>
              <Card className="glass">
                <CardContent className="flex items-center justify-center h-96">
                  <div className="text-center">
                    <motion.div
                      animate={{ rotate: [0, 15, -15, 0] }}
                      transition={{ repeat: Infinity, duration: 3, ease: [0.42, 0, 0.58, 1] }}
                      className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-400 flex items-center justify-center border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <Play className="h-8 w-8 text-black fill-current" />
                    </motion.div>
                    <h3 className="text-xl font-black text-black dark:text-white uppercase tracking-tight mb-2">Ready to Simulate</h3>
                    <p className="text-slate-600 dark:text-slate-400 font-medium">
                      Adjust the parameters on the left and click &quot;Run Simulation&quot; to see the AI-powered climate impact projections.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
