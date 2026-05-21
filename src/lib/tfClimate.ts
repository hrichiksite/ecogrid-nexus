import * as tf from '@tensorflow/tfjs';

export interface ClimatePredictionInput {
  solarPanels: number;
  acUsage: number;
  publicTransport: number;
  foodWaste: number;
  rainwaterHarvesting: boolean;
  treePlanting: number;
}

export interface ClimateRiskPrediction {
  assessment: string;
  riskLevels: Record<string, string>;
  confidence: Record<string, number>;
  source: string;
}

const riskNames = [
  'flood',
  'heatwave',
  'air pollution',
  'water scarcity',
  'wildfire',
];

const riskRecommendations: Record<string, string> = {
  flood: 'Improve drainage, elevate critical infrastructure, and strengthen flood barriers.',
  heatwave: 'Expand cooling centers, increase green cover, and reduce urban heat islands.',
  'air pollution': 'Boost air monitoring, reduce vehicle idling, and accelerate clean transport adoption.',
  'water scarcity': 'Increase water recycling, capture rainwater, and reduce wasteful consumption.',
  wildfire: 'Create defensible space, improve evacuation planning, and manage fuel loads.',
};

export function predictClimateRisk(
  input: ClimatePredictionInput,
  riskTypes: string[] = riskNames
): ClimateRiskPrediction {
  return tf.tidy(() => {
    const featureTensor = tf.tensor2d([
      [
        input.solarPanels / 100,
        (100 - input.acUsage) / 100,
        input.publicTransport / 100,
        (100 - input.foodWaste) / 100,
        input.rainwaterHarvesting ? 1 : 0,
        input.treePlanting / 100,
      ],
    ]);

    const weights = tf.tensor2d(
      [
        [0.7, 0.6, 0.3, 0.4, 0.5],
        [0.9, 0.85, 0.2, 0.3, 0.4],
        [0.5, 0.55, 0.25, 0.35, 0.25],
        [0.4, 0.3, 0.4, 0.8, 0.2],
        [0.2, 0.25, 0.65, 0.15, 0.15],
        [0.45, 0.5, 0.35, 0.55, 0.6],
      ],
      [6, 5]
    );

    const bias = tf.tensor1d([0.12, 0.18, 0.14, 0.16, 0.1]);
    const rawScores = featureTensor.matMul(weights).add(bias);
    const scoreValues = Array.from(rawScores.dataSync());

    const riskLevels: Record<string, string> = {};
    const confidence: Record<string, number> = {};

    for (let i = 0; i < riskNames.length; i++) {
      const score = Math.min(1, Math.max(0, scoreValues[i]));
      confidence[riskNames[i]] = Number((score * 100).toFixed(0));
      if (score < 0.42) {
        riskLevels[riskNames[i]] = 'low';
      } else if (score < 0.7) {
        riskLevels[riskNames[i]] = 'medium';
      } else {
        riskLevels[riskNames[i]] = 'high';
      }
    }

    const selectedRiskLevels = riskTypes.reduce((acc, risk) => {
      acc[risk] = riskLevels[risk] ?? 'medium';
      return acc;
    }, {} as Record<string, string>);

    const selectedConfidence = riskTypes.reduce((acc, risk) => {
      acc[risk] = confidence[risk] ?? 50;
      return acc;
    }, {} as Record<string, number>);

    const riskSummary = riskTypes
      .map((risk) => `${risk}: ${selectedRiskLevels[risk]}`)
      .join('; ');

    const recommendations = riskTypes
      .map((risk) => riskRecommendations[risk] ?? '')
      .filter(Boolean)
      .join(' ');

    return {
      assessment: `TensorFlow.js climate prediction for simulated community impact. Risk levels: ${riskSummary}. ${recommendations}`,
      riskLevels: selectedRiskLevels,
      confidence: selectedConfidence,
      source: 'TensorFlow.js model',
    };
  });
}
