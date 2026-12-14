import React, { useState, useRef, useEffect } from 'react';
import { SoilCropMetrics, CropScanAnalysis } from '../types/scanner';
import { leafDatasetService } from '../services/leafDatasetService';
import healthyTomatoLeafImg from '../assets/images/healthy_tomato_leaf_1796735197991.jpg';
import {
  Camera,
  X,
  Sparkles,
  Flashlight,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Layers,
  Activity,
  ArrowRight,
  ShieldCheck,
  Eye,
  SwitchCamera,
  BookOpen,
  FlaskConical,
  Database,
  ExternalLink,
  Upload
} from 'lucide-react';

interface LiveCameraScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: SoilCropMetrics;
  onAnalysisComplete: (analysis: CropScanAnalysis) => void;
}

export const LiveCameraScanModal: React.FC<LiveCameraScanModalProps> = ({
  isOpen,
  onClose,
  metrics,
  onAnalysisComplete,
}) => {
  // Steps: 'permission_prompt' | 'camera_active' | 'analyzing' | 'result'
  const [step, setStep] = useState<'permission_prompt' | 'camera_active' | 'analyzing' | 'result'>('permission_prompt');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [flashEnabled, setFlashEnabled] = useState<boolean>(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<CropScanAnalysis | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);

  // Clean up media stream when closing or unmounting
  useEffect(() => {
    if (!isOpen) {
      stopCameraStream();
      setStep('permission_prompt');
      setCapturedImage(null);
      setAnalysisResult(null);
      setErrorMessage(null);
    }
  }, [isOpen]);

  const stopCameraStream = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const requestCameraPermissionAndStart = async (mode: 'environment' | 'user' = facingMode) => {
    setErrorMessage(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API (getUserMedia) is not supported in this browser environment.');
      }

      // Stop any existing tracks
      stopCameraStream();

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      setStream(mediaStream);
      setStep('camera_active');

      // Bind to video tag
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch((e) => console.warn('Video play warning:', e));
        }
      }, 100);
    } catch (err: any) {
      console.warn('Camera permission or stream error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage('Camera access was denied by your browser. Please allow camera permissions in browser settings or use the simulated scanner.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setErrorMessage('No camera device detected on this system. You can switch to the simulated 5MP scanner below.');
      } else {
        setErrorMessage(err.message || 'Unable to access camera.');
      }
    }
  };

  const handleFlipCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    requestCameraPermissionAndStart(nextMode);
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedImage(dataUrl);

    stopCameraStream();
    setStep('analyzing');

    // Run AI Visual and Soil Cross-Correlation Engine
    analyzeCapturedScan(dataUrl);
  };

  const handleUseSimulatedScan = () => {
    setStep('analyzing');
    setCapturedImage(healthyTomatoLeafImg);
    analyzeCapturedScan(healthyTomatoLeafImg);
  };

  const handleUploadLeafToScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      stopCameraStream();
      setCapturedImage(dataUrl);
      setStep('analyzing');
      analyzeCapturedScan(dataUrl);
      if (fileUploadRef.current) fileUploadRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const analyzeCapturedScan = async (imageUrl: string) => {
    try {
      const datasetResult = await leafDatasetService.diagnoseScannedImage(imageUrl, metrics);
      setAnalysisResult(datasetResult);
      setStep('result');
      onAnalysisComplete(datasetResult);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to analyze leaf image with AI Vision.';
      setErrorMessage(message);
      setStep('permission_prompt');
    }
  };



  const handleRetake = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
    requestCameraPermissionAndStart();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                AGRISATHI 5MP Optical Scanner
              </h3>
              <p className="text-xs text-slate-400">
                Crop, Foliage & Soil Surface AI Vision Analysis
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* STEP 1: PERMISSION PROMPT */}
          {step === 'permission_prompt' && (
            <div className="text-center py-4 space-y-5 max-w-lg mx-auto">
              <div className="relative w-20 h-20 mx-auto">
                <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-xl">
                  <Camera className="w-10 h-10 animate-pulse" />
                </div>
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
                </span>
              </div>

              <div>
                <h4 className="text-xl font-bold text-white">Enable Camera for Optical Scan?</h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  AGRISATHI connects to your device's camera to emulate the <strong>5MP camera module with dual LED flash</strong> located at the top front of the scanner. Point your camera at a crop, leaf, fruit, or soil plot to run edge AI disease diagnosis cross-correlated with the 140 mm probe sensors.
                </p>
              </div>

              {/* Hardware diagram sensor reminder */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-left text-xs font-mono text-slate-300 space-y-1.5">
                <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Hardware Telemetry Active:</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Probe Soil Moisture:</span>
                  <span className="text-white font-semibold">{metrics.soilMoisture.toFixed(1)}% VWC</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Soil pH / EC:</span>
                  <span className="text-white font-semibold">pH {metrics.soilPH.toFixed(2)} • {metrics.electricalConductivity.toFixed(2)} mS</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Nitrogen Level:</span>
                  <span className="text-emerald-400 font-semibold">{metrics.nitrogen} mg/kg</span>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-xl flex items-start gap-2 text-left">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Permission Buttons */}
              <div className="pt-2 space-y-2.5">
                <input
                  ref={fileUploadRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadLeafToScan}
                  className="hidden"
                />

                <button
                  onClick={() => requestCameraPermissionAndStart()}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs py-3.5 rounded-2xl shadow-lg shadow-emerald-950/50 transition cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Continue & Open Camera</span>
                </button>

                <button
                  onClick={() => fileUploadRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 border border-cyan-500/40 font-semibold text-xs py-2.5 rounded-2xl transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Upload Leaf Photo to Match Saved Dataset ({leafDatasetService.getEntries().length} saved)</span>
                </button>

                <button
                  onClick={handleUseSimulatedScan}
                  className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs py-2.5 rounded-2xl border border-slate-700 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Use Simulated 5MP Field Specimen</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-500">
                🔒 Camera access is handled locally on your device. Video frames are not transmitted to any unencrypted server.
              </p>
            </div>
          )}

          {/* STEP 2: ACTIVE LIVE CAMERA VIEWFINDER */}
          {step === 'camera_active' && (
            <div className="space-y-4">
              <div className="relative aspect-video w-full bg-black rounded-2xl overflow-hidden border-2 border-emerald-500/60 shadow-2xl flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />

                {/* Grid Overlay */}
                <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border border-emerald-500/20">
                  <div className="border-r border-b border-emerald-500/10" />
                  <div className="border-r border-b border-emerald-500/10" />
                  <div className="border-b border-emerald-500/10" />
                  <div className="border-r border-b border-emerald-500/10" />
                  <div className="border-r border-b border-emerald-500/10" />
                  <div className="border-b border-emerald-500/10" />
                  <div className="border-r border-b border-emerald-500/10" />
                  <div className="border-r border-b border-emerald-500/10" />
                  <div />
                </div>

                {/* Center Aiming Target Reticle */}
                <div className="absolute w-36 h-36 border-2 border-emerald-400/80 rounded-2xl flex items-center justify-center pointer-events-none shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-emerald-300" />
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-emerald-300" />
                  <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-emerald-300" />
                  <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-emerald-300" />
                  <span className="absolute -bottom-6 text-[10px] font-mono text-emerald-300 bg-black/60 px-2 py-0.5 rounded">
                    5MP AI RETICLE
                  </span>
                </div>

                {/* Top Controls Overlay */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
                  <span className="flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-mono text-emerald-400 border border-emerald-500/40">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    <span>REC LIVE</span>
                  </span>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setFlashEnabled(!flashEnabled)}
                      className={`p-2 rounded-full backdrop-blur-md border transition cursor-pointer ${
                        flashEnabled
                          ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-[0_0_12px_#f59e0b]'
                          : 'bg-black/60 text-slate-300 border-white/20'
                      }`}
                      title="Dual LED Flashlight"
                    >
                      <Flashlight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={handleFlipCamera}
                      className="p-2 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-white/20 transition cursor-pointer"
                      title="Switch Camera (Front / Rear)"
                    >
                      <SwitchCamera className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Bottom Probe Telemetry Bar Overlay */}
                <div className="absolute bottom-3 left-3 right-3 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-300">
                  <span>Moist: {metrics.soilMoisture.toFixed(1)}%</span>
                  <span>pH: {metrics.soilPH.toFixed(1)}</span>
                  <span>N: {metrics.nitrogen} mg</span>
                  <span className="text-emerald-400">Sync: BLE 5.2</span>
                </div>
              </div>

              {/* Shutter Button Bar */}
              <div className="flex items-center justify-center gap-4 pt-2">
                <button
                  onClick={handleCapturePhoto}
                  className="flex items-center gap-3 bg-gradient-to-r from-emerald-600 via-teal-500 to-lime-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-extrabold text-xs px-8 py-4 rounded-2xl shadow-xl shadow-emerald-950/60 transition active:scale-95 cursor-pointer"
                >
                  <div className="w-5 h-5 rounded-full border-2 border-slate-950 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-slate-950 rounded-full" />
                  </div>
                  <span className="tracking-wider uppercase text-sm">Capture & Diagnose Now</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ANALYZING SPINNER */}
          {step === 'analyzing' && (
            <div className="py-12 text-center space-y-4">
              <div className="relative w-20 h-20 mx-auto">
                <div className="w-20 h-20 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin" />
                <Sparkles className="w-8 h-8 text-emerald-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <h4 className="text-lg font-bold text-white">Analyzing the uploaded Image</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Running convolutional neural inference on leaf cell boundaries, chlorophyll absorption, and pairing with probe nitrogen, moisture, and pH telemetry...
              </p>
            </div>
          )}

          {/* STEP 4: SCAN RESULT & RECOMMENDATION */}
          {step === 'result' && analysisResult && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Captured Image Preview + Matched Dataset Reference (5 Cols) */}
                <div className="md:col-span-5 space-y-3">
                  <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                    {capturedImage ? (
                      <img
                        src={capturedImage}
                        alt="Captured Crop"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🌱</div>
                    )}
                    <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
                      Scanned at {new Date(analysisResult.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  {/* Dataset Approximate Match Comparison Card */}
                  {analysisResult.datasetMatch && (
                    <div className="bg-slate-950 p-3 rounded-2xl border border-cyan-800/60 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-cyan-400 font-bold uppercase">
                          {analysisResult.datasetMatch.similarityScore >= 55 ? 'Matched Reference Photo' : 'Closest Dataset Entry'}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded font-bold ${
                          analysisResult.datasetMatch.similarityScore >= 78
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                            : analysisResult.datasetMatch.similarityScore >= 55
                            ? 'bg-cyan-950 text-cyan-300 border border-cyan-700'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {analysisResult.datasetMatch.similarityScore}% Match
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <img
                          src={analysisResult.datasetMatch.entry.imageDataUrl}
                          alt={analysisResult.datasetMatch.entry.condition}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover border border-slate-700 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">
                            {analysisResult.datasetMatch.entry.plantName}
                          </div>
                          <div className="text-[11px] text-slate-300 truncate">
                            {analysisResult.datasetMatch.entry.condition}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                            Color {analysisResult.datasetMatch.colorSimilarity}% • Grid {analysisResult.datasetMatch.spatialSimilarity}%
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Optical Color Health Ratios (only when a plant/leaf is detected) */}
                  {analysisResult.colorHealth && analysisResult.overallVerdict !== 'NO_PLANT_FOUND' && (
                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-1.5 text-[10px] font-mono">
                      <div className="text-slate-400 font-bold uppercase">Optical Leaf Pixel Health</div>
                      <div className="flex justify-between text-emerald-400">
                        <span>Chlorophyll Green:</span>
                        <span>{analysisResult.colorHealth.greenRatio}%</span>
                      </div>
                      <div className="flex justify-between text-amber-400">
                        <span>Chlorosis Yellow:</span>
                        <span>{analysisResult.colorHealth.yellowRatio}%</span>
                      </div>
                      <div className="flex justify-between text-rose-400">
                        <span>Necrotic / Dark Spots:</span>
                        <span>{analysisResult.colorHealth.brownDarkRatio}%</span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleRetake}
                    className="w-full flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-2 rounded-xl transition cursor-pointer border border-slate-700"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Scan Another Leaf/Object</span>
                  </button>
                </div>

                {/* AI Diagnostic Report (7 Cols) */}
                <div className="md:col-span-7 space-y-4">
                  {/* PROMINENT HEALTHY / UNHEALTHY / NO PLANT FOUND VERDICT BANNER */}
                  <div
                    className={`p-3.5 rounded-2xl border-2 flex items-center justify-between shadow-lg ${
                      analysisResult.overallVerdict === 'HEALTHY'
                        ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 shadow-emerald-950/40'
                        : analysisResult.overallVerdict === 'NO_PLANT_FOUND'
                        ? 'bg-amber-950/80 border-amber-500 text-amber-200 shadow-amber-950/40'
                        : 'bg-rose-950/80 border-rose-500 text-rose-200 shadow-rose-950/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                          analysisResult.overallVerdict === 'HEALTHY'
                            ? 'bg-emerald-600 text-white'
                            : analysisResult.overallVerdict === 'NO_PLANT_FOUND'
                            ? 'bg-amber-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {analysisResult.overallVerdict === 'HEALTHY'
                          ? '✓'
                          : analysisResult.overallVerdict === 'NO_PLANT_FOUND'
                          ? '?'
                          : '!'}
                      </div>
                      <div>
                        <div className="text-[10px] font-mono tracking-wider uppercase font-bold text-slate-300">
                          {analysisResult.overallVerdict === 'NO_PLANT_FOUND'
                            ? 'OPTICAL OBJECT DETECTION'
                            : analysisResult.analysisSource === 'ai-vision'
                            ? 'AI VISION BOTANICAL VERDICT'
                            : 'SCIENTIFIC DATABASE VERDICT'}
                        </div>
                        <div
                          className={`text-lg font-black tracking-tight ${
                            analysisResult.overallVerdict === 'HEALTHY'
                              ? 'text-emerald-300'
                              : analysisResult.overallVerdict === 'NO_PLANT_FOUND'
                              ? 'text-amber-300'
                              : 'text-rose-300'
                          }`}
                        >
                          {analysisResult.overallVerdict === 'HEALTHY'
                            ? 'CROP STATUS: HEALTHY'
                            : analysisResult.overallVerdict === 'NO_PLANT_FOUND'
                            ? 'NO PLANT FOUND'
                            : 'CROP STATUS: UNHEALTHY'}
                        </div>
                        {analysisResult.isNaturalVariegation && analysisResult.overallVerdict === 'HEALTHY' && (
                          <div className="text-[10px] text-emerald-200/80">
                            Natural foliar variegation identified (healthy trait)
                          </div>
                        )}
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-mono font-bold border ${
                        analysisResult.overallVerdict === 'HEALTHY'
                          ? 'bg-emerald-900/60 border-emerald-400 text-emerald-200'
                          : analysisResult.overallVerdict === 'NO_PLANT_FOUND'
                          ? 'bg-amber-900/60 border-amber-400 text-amber-200'
                          : 'bg-rose-900/60 border-rose-400 text-rose-200'
                      }`}
                    >
                      {analysisResult.confidenceScore}% Confidence
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[11px] font-mono text-slate-400 uppercase">
                        {analysisResult.overallVerdict === 'NO_PLANT_FOUND' ? 'Optical Scan Result' : 'Foliage Diagnosis'}
                      </span>
                      <span className="text-xs text-slate-300 font-mono">
                        {analysisResult.scientificEvidence?.scientificBinomial}
                      </span>
                    </div>

                    <h4 className="text-xl font-bold text-white mb-1">{analysisResult.healthGrade}</h4>
                    <p className="text-xs text-slate-400">{analysisResult.cropName}</p>

                    {/* Sensor Cross-Correlation */}
                    <div className="mt-3 p-3 bg-emerald-950/40 rounded-xl border border-emerald-800/50">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 mb-0.5">
                        <Activity className="w-3.5 h-3.5" />
                        <span>Probe Sensor Cross-Correlation</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {analysisResult.soilCorrelation}
                      </p>
                    </div>
                  </div>

                  {/* SCIENTIFIC DATABASE VALIDATION DOSSIER */}
                  {analysisResult.scientificEvidence && (
                    <div className="bg-slate-950 p-4 rounded-2xl border border-blue-900/60 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-bold text-blue-300 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                          <Database className="w-4 h-4 text-cyan-400" />
                          <span>Scientific Database Validation</span>
                        </span>
                        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                          {analysisResult.scientificEvidence.pubchemCompounds?.length > 0 ||
                          analysisResult.scientificEvidence.literatureCitations?.length > 0
                            ? 'NCBI • PubChem • Europe PMC'
                            : 'Botanical Taxonomy & Physiology'}
                        </span>
                      </div>

                      {/* NCBI Taxonomy */}
                      <div className="text-xs text-slate-300 space-y-1">
                        <div className="flex justify-between text-[11px] font-mono gap-2">
                          <span className="text-slate-400 shrink-0">Host Botanical Binomial:</span>
                          <span className="text-emerald-400 font-bold text-right">
                            {analysisResult.scientificEvidence.scientificBinomial}
                            {analysisResult.scientificEvidence.ncbiTaxId
                              ? ` (NCBI TaxID: ${analysisResult.scientificEvidence.ncbiTaxId})`
                              : ''}
                          </span>
                        </div>
                        {analysisResult.scientificEvidence.pathogenName && (
                          <div className="flex justify-between text-[11px] font-mono gap-2">
                            <span className="text-slate-400 shrink-0">Pathogen Scientific Name:</span>
                            <span className="text-rose-400 font-bold text-right">
                              {analysisResult.scientificEvidence.pathogenName}
                              {analysisResult.scientificEvidence.pathogenTaxId
                                ? ` (TaxID: ${analysisResult.scientificEvidence.pathogenTaxId})`
                                : ''}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* PubChem Active Compounds */}
                      {analysisResult.scientificEvidence.pubchemCompounds?.length > 0 && (
                        <div className="pt-2 border-t border-slate-800">
                          <div className="text-[11px] font-semibold text-cyan-300 mb-1 flex items-center gap-1">
                            <FlaskConical className="w-3.5 h-3.5" />
                            <span>PubChem Bioactive Therapeutic Agents:</span>
                          </div>
                          <div className="space-y-1.5">
                            {analysisResult.scientificEvidence.pubchemCompounds.map((comp) => (
                              <div key={comp.cid} className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 text-[11px]">
                                <div className="flex justify-between items-center text-slate-200 font-bold">
                                  <span>{comp.name}</span>
                                  <span className="font-mono text-cyan-400 text-[10px]">PubChem CID: {comp.cid} ({comp.formula})</span>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-0.5">{comp.mechanism}</p>
                                <div className="text-[10px] text-emerald-400 mt-0.5">Dose: {comp.recommendedDose}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Peer-Reviewed Literature Citations */}
                      {analysisResult.scientificEvidence.literatureCitations?.length > 0 && (
                        <div className="pt-2 border-t border-slate-800">
                          <div className="text-[11px] font-semibold text-indigo-300 mb-1 flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Europe PMC / PubMed Peer-Reviewed Evidence:</span>
                          </div>
                          <div className="space-y-1 text-[10px] text-slate-400">
                            {analysisResult.scientificEvidence.literatureCitations.map((lit, i) => (
                              <div key={i} className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                                <div className="text-slate-200 font-medium">"{lit.title}"</div>
                                <div className="text-slate-500 font-mono mt-0.5">
                                  {lit.journal} ({lit.year}) • PMID: {lit.pmid} {lit.doi && `• DOI: ${lit.doi}`}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Biochemical Pathway */}
                      <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-300 block mb-0.5">Biochemical & Molecular Pathway:</span>
                        <p className="leading-relaxed bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                          {analysisResult.scientificEvidence.biochemicalPathway}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Observed Symptoms */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-slate-300 block">
                      {analysisResult.overallVerdict === 'NO_PLANT_FOUND' ? 'Optical Findings:' : 'Detected Symptoms:'}
                    </span>
                    <ul className="space-y-1 text-xs text-slate-400">
                      {analysisResult.visualSymptoms.map((sym, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-emerald-400 font-bold">•</span>
                          <span>{sym}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Treatment Protocol */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <span className="text-xs font-semibold text-slate-200 block">
                      {analysisResult.overallVerdict === 'NO_PLANT_FOUND' ? 'Guidance:' : 'Actionable Protocol:'}
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {analysisResult.remedyProtocol.map((rem, i) => (
                        <li key={i} className="flex items-start gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{rem}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Snapshot automatically queued for encrypted cloud backup</span>
                </span>

                <button
                  onClick={onClose}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer shadow-md"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
