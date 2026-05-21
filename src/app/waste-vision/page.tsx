"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Upload,
  Camera,
  CheckCircle,
  AlertTriangle,
  Recycle,
  Trash2,
  Zap,
  Leaf
} from "lucide-react";
import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';

interface WasteClassification {
  category: string;
  confidence: number;
  recyclable: boolean;
  hazardous: boolean;
  disposal: string;
  environmentalImpact: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const wasteTypes: Record<string, WasteClassification> = {
  plastic_bottle: {
    category: "Plastic Bottle",
    confidence: 95,
    recyclable: true,
    hazardous: false,
    disposal: "Rinse and place in recycling bin",
    environmentalImpact: "Recycling saves 50% energy vs new plastic",
    icon: Recycle,
    color: "text-blue-600 dark:text-blue-400"
  },
  cardboard_box: {
    category: "Cardboard Box",
    confidence: 88,
    recyclable: true,
    hazardous: false,
    disposal: "Flatten and place in recycling bin",
    environmentalImpact: "Cardboard is 100% recyclable",
    icon: Recycle,
    color: "text-emerald-600 dark:text-green-400"
  },
  banana_peel: {
    category: "Banana Peel",
    confidence: 92,
    recyclable: false,
    hazardous: false,
    disposal: "Add to compost bin or food waste collection",
    environmentalImpact: "Compost reduces methane emissions",
    icon: Leaf,
    color: "text-amber-600 dark:text-yellow-400"
  },
  battery: {
    category: "Battery",
    confidence: 97,
    recyclable: true,
    hazardous: true,
    disposal: "Take to hazardous waste collection point",
    environmentalImpact: "Improper disposal contaminates soil and water",
    icon: AlertTriangle,
    color: "text-red-600 dark:text-red-400"
  },
  glass_jar: {
    category: "Glass Jar",
    confidence: 90,
    recyclable: true,
    hazardous: false,
    disposal: "Rinse and place in glass recycling bin",
    environmentalImpact: "Glass can be recycled infinitely",
    icon: Recycle,
    color: "text-cyan-600 dark:text-cyan-400"
  }
};

export default function WasteVisionPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<WasteClassification | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [isDisposed, setIsDisposed] = useState(false);
  const [disposedCount, setDisposedCount] = useState(0);
  
  // Camera variables
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelRef = useRef<mobilenet.MobileNet | null>(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        setModelLoading(true);
        try {
          await tf.setBackend('webgl');
        } catch {
          await tf.setBackend('cpu');
        }
        await tf.ready();
        modelRef.current = await mobilenet.load();
        setModelLoaded(true);
      } catch (error) {
        console.error('Failed to load TensorFlow model:', error);
        setModelLoaded(false);
      } finally {
        setModelLoading(false);
      }
    };
    loadModel();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setIsCameraActive(true);
    setSelectedImage(null);
    setAnalysisResult(null);
    setIsDisposed(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please make sure camera permissions are granted.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setSelectedImage(dataUrl);
        stopCamera();
        analyzeWaste(dataUrl);
      }
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setSelectedImage(dataUrl);
        setAnalysisResult(null);
        setIsDisposed(false);
        analyzeWaste(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setSelectedImage(dataUrl);
        setAnalysisResult(null);
        setIsDisposed(false);
        analyzeWaste(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeWaste = async (imgSrc?: string) => {
    const imageToAnalyze = imgSrc || selectedImage;
    if (!imageToAnalyze || !modelLoaded) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setIsDisposed(false);

    const progressInterval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      if (!modelRef.current) {
        throw new Error('Model not loaded yet');
      }

      const img = new Image();
      img.src = imageToAnalyze;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Failed to load image'));
      });

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not available');
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      setAnalysisProgress(60);

      const predictions = await modelRef.current.classify(canvas);
      setAnalysisProgress(80);

      const topPrediction = predictions[0];
      const className = topPrediction.className.toLowerCase();
      let wasteType: WasteClassification | null = null;

      if (className.includes('bottle')) {
        wasteType = wasteTypes.plastic_bottle;
      } else if (className.includes('cardboard') || className.includes('box')) {
        wasteType = wasteTypes.cardboard_box;
      } else if (className.includes('banana') || className.includes('fruit')) {
        wasteType = wasteTypes.banana_peel;
      } else if (className.includes('battery')) {
        wasteType = wasteTypes.battery;
      } else if (className.includes('glass') || className.includes('jar')) {
        wasteType = wasteTypes.glass_jar;
      }

      if (wasteType) {
        setAnalysisResult({
          ...wasteType,
          confidence: Math.round(topPrediction.probability * 100)
        });
      } else {
        setAnalysisResult({
          category: topPrediction.className,
          confidence: Math.round(topPrediction.probability * 100),
          recyclable: false,
          hazardous: false,
          disposal: "Unable to determine disposal instructions. Please check local guidelines.",
          environmentalImpact: "Classification based on general image recognition.",
          icon: AlertTriangle,
          color: "text-slate-500 dark:text-slate-400",
        });
      }
    } catch (error) {
      console.error("Waste analysis error:", error);
      setAnalysisResult({
        category: "Analysis failed",
        confidence: 0,
        recyclable: false,
        hazardous: false,
        disposal: "Unable to analyze image.",
        environmentalImpact: "Please try again.",
        icon: AlertTriangle,
        color: "text-red-600 dark:text-red-400",
      });
    } finally {
      clearInterval(progressInterval);
      setIsAnalyzing(false);
      setAnalysisProgress(100);
    }
  };

  const resetAnalysis = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
    setAnalysisProgress(0);
    setIsDisposed(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleMarkDisposed = () => {
    if (!analysisResult || isDisposed) return;
    setIsDisposed(true);
    setDisposedCount((prev) => prev + 1);
  };

  return (
    <div className="page-shell space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">WasteVision AI</h1>
          <p className="page-subtitle">Computer vision-powered waste classification and disposal guidance</p>
        </div>
        <Badge className="neo-badge bg-violet-400 text-black">
          {modelLoading ? 'AI Loading...' : modelLoaded ? 'AI Vision' : 'AI Offline'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image Upload/Capture Section */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-black dark:text-white uppercase font-black tracking-tight">Upload Waste Image</CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400 font-medium">
              Take a photo or upload an image of waste for AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isCameraActive ? (
              <div className="space-y-4">
                <div className="relative border-3 border-black dark:border-white rounded-xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute top-2 left-2 px-3 py-1 bg-black text-white font-bold text-xs rounded-full border-2 border-white animate-pulse">
                    Live Camera
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    onClick={capturePhoto}
                    className="flex-1 neo-btn bg-emerald-500 hover:bg-emerald-600 text-white border-black cursor-pointer py-5"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Capture Photo
                  </Button>
                  <Button
                    onClick={stopCamera}
                    className="neo-btn bg-red-500 hover:bg-red-600 text-white border-black cursor-pointer py-5"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : !selectedImage ? (
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="border-3 border-dashed border-black dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 rounded-xl p-8 text-center hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition"
              >
                <Upload className="mx-auto h-12 w-12 text-violet-500 dark:text-violet-400 mb-4 animate-bounce" />
                <p className="text-slate-700 dark:text-slate-300 font-bold mb-6">Drag and drop an image or click to choose</p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    className="neo-btn bg-violet-400 hover:bg-violet-500 text-black border-black cursor-pointer py-5"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Image
                  </Button>
                  <Button
                    onClick={startCamera}
                    className="neo-btn bg-yellow-400 hover:bg-yellow-500 text-black border-black cursor-pointer py-5"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Take Photo
                  </Button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative border-3 border-black dark:border-white rounded-xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <img
                    src={selectedImage}
                    alt="Waste item"
                    className="w-full h-64 object-cover"
                  />
                  <Button
                    onClick={resetAnalysis}
                    size="sm"
                    className="absolute top-2 right-2 neo-btn bg-red-500 hover:bg-red-600 text-white border-black cursor-pointer w-10 h-10 p-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {!isAnalyzing && !analysisResult && (
                  <Button
                    onClick={() => analyzeWaste()}
                    className="w-full neo-btn bg-yellow-400 hover:bg-yellow-500 text-black border-black cursor-pointer py-5"
                  >
                    <Zap className="h-4 w-4 mr-2 fill-current" />
                    Analyze with AI
                  </Button>
                )}

                {isAnalyzing && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-slate-700 dark:text-slate-300 font-bold">
                      <span>Analyzing waste details...</span>
                      <span>{analysisProgress}%</span>
                    </div>
                    <Progress value={analysisProgress} className="w-full h-3 border-2 border-black dark:border-slate-800" />
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analysis Results */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-black dark:text-white uppercase font-black tracking-tight">AI Analysis Results</CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400 font-medium">
              {analysisResult ? "Classification complete" : "Upload or snap an image to classify"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analysisResult ? (
              <div className="space-y-6">
                {/* Classification Banner */}
                <div className="flex items-center space-x-3 p-4 rounded-xl bg-slate-100 dark:bg-slate-900/50 border-2 border-black dark:border-slate-800">
                  <analysisResult.icon className={`h-8 w-8 ${analysisResult.color} shrink-0`} />
                  <div>
                    <h3 className="text-xl font-extrabold text-black dark:text-white">{analysisResult.category}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">Confidence: {analysisResult.confidence}%</p>
                  </div>
                  <div className="ml-auto flex flex-col sm:flex-row gap-1">
                    {analysisResult.recyclable && (
                      <Badge className="neo-badge bg-emerald-500 text-white font-extrabold border-black">
                        Recyclable
                      </Badge>
                    )}
                    {analysisResult.hazardous && (
                      <Badge className="neo-badge bg-red-500 text-white font-extrabold border-black">
                        Hazardous
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Disposal Instructions */}
                <div className="space-y-1">
                  <h4 className="text-black dark:text-white font-extrabold uppercase tracking-tight text-xs">Disposal Instructions</h4>
                  <p className="text-slate-800 dark:text-slate-300 font-medium">{analysisResult.disposal}</p>
                </div>

                {/* Environmental Impact */}
                <div className="space-y-1">
                  <h4 className="text-black dark:text-white font-extrabold uppercase tracking-tight text-xs">Environmental Impact</h4>
                  <p className="text-slate-800 dark:text-slate-300 font-medium">{analysisResult.environmentalImpact}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2 pt-2">
                  <Button
                    onClick={handleMarkDisposed}
                    disabled={isDisposed}
                    className="flex-1 neo-btn bg-emerald-500 hover:bg-emerald-600 text-white border-black cursor-pointer py-5 disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {isDisposed ? "Disposed" : "Mark as Disposed"}
                  </Button>
                  <Button className="neo-btn bg-white dark:bg-slate-800 hover:bg-slate-100 text-black dark:text-white border-black dark:border-white py-5 cursor-pointer">
                    Learn More
                  </Button>
                </div>
                {isDisposed && (
                  <div className="rounded-xl border-2 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 p-3 text-sm text-emerald-900 dark:text-emerald-300 font-bold">
                    Waste item logged and disposed of successfully. +10 EcoPoints awarded!
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-violet-400 flex items-center justify-center border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                    <Camera className="h-8 w-8 text-black" />
                  </div>
                  <h3 className="text-xl font-black text-black dark:text-white uppercase tracking-tight mb-2">Ready for Analysis</h3>
                  <p className="text-slate-600 dark:text-slate-400 font-medium max-w-sm">
                    Upload or snap a picture of local waste items to trigger real-time AI-powered sorting classification.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-950/30 rounded-lg">
                <Recycle className="h-5 w-5 text-emerald-600 dark:text-emerald-400 animate-spin-slow" />
              </div>
              <div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">Items Analyzed</p>
                <p className="text-xl font-black text-black dark:text-white">1,247</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-950/30 rounded-lg">
                <CheckCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">Items Disposed</p>
                <p className="text-xl font-black text-black dark:text-white">{disposedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-950/30 rounded-lg">
                <Recycle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">Recycling Rate</p>
                <p className="text-xl font-black text-black dark:text-white">78%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-amber-100 dark:bg-amber-950/30 rounded-lg">
                <Leaf className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">CO2 Saved</p>
                <p className="text-xl font-black text-black dark:text-white">2.3 tons</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-100 dark:bg-red-950/30 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">Hazards Deflected</p>
                <p className="text-xl font-black text-black dark:text-white">156</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
