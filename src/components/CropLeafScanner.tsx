import React, { useState } from 'react';
import { SoilCropMetrics, CropScanAnalysis } from '../types/scanner';
import { CROP_PRESETS, diagnoseCropHealth } from '../services/cropDiagnosisService';
import { leafDatasetService } from '../services/leafDatasetService';
import { LeafDatasetTrainer } from './LeafDatasetTrainer';
import {
  Camera,
  Flashlight,
  CheckCircle2,
  Activity,
  Database,
  FlaskConical,
  BookOpen,
  X
} from 'lucide-react';

interface CropLeafScannerProps {
  metrics: SoilCropMetrics;
  onRecordScanToBackup: (analysis: CropScanAnalysis) => void;
  onOpenLiveCamera?: () => void;
}

export const CropLeafScanner: React.FC<CropLeafScannerProps> = ({
  metrics,
  onRecordScanToBackup,
  onOpenLiveCamera,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('soybean-healthy');
  const [flashLedEnabled, setFlashLedEnabled] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<CropScanAnalysis>(() =>
    diagnoseCropHealth('soybean-healthy', metrics)
  );

  const handleRunScan = (presetId?: string) => {
    setScanError(null);
    setIsScanning(true);
    const id = presetId || selectedPresetId;
    setTimeout(() => {
      const result = diagnoseCropHealth(id, metrics);
      setCurrentAnalysis(result);
      setIsScanning(false);
      onRecordScanToBackup(result);
    }, 700);
  };

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    handleRunScan(id);
  };

  const handleScanImageFile = async (imageDataUrl: string) => {
    setScanError(null);
    setIsScanning(true);
    try {
      const result = await leafDatasetService.diagnoseScannedImage(imageDataUrl, metrics);
      setCurrentAnalysis(result);
      onRecordScanToBackup(result);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to analyze leaf image with AI Vision.';
      setScanError(message);
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950/40 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                5MP Optical Module & Dual LED Flash
              </span>
              <span className="text-xs text-slate-400 font-mono">Located at top front of scanner body</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Crop & Foliage Disease AI Vision Diagnostics
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Captures high-resolution leaf images and cross-correlates visual chlorosis or necrotic lesions with underground probe NPK, moisture, and pH sensor telemetry.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFlashLedEnabled(!flashLedEnabled)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                flashLedEnabled
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Flashlight className="w-3.5 h-3.5" />
              <span>Dual LED Flash: {flashLedEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => {
                if (onOpenLiveCamera) {
                  onOpenLiveCamera();
                } else {
                  handleRunScan();
                }
              }}
              disabled={isScanning}
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs px-4 py-2 rounded-xl transition shadow-md cursor-pointer disabled:opacity-50"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isScanning ? 'Processing AI...' : 'Open Live 5MP Camera'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Custom 3-Type Leaf Dataset & Photo Matcher */}
      <LeafDatasetTrainer
        onScanImageFile={handleScanImageFile}
        onOpenLiveCamera={onOpenLiveCamera}
      />

      {scanError && (
        <div className="bg-rose-950/70 border border-rose-700 text-rose-200 px-4 py-3 rounded-2xl text-xs flex items-center justify-between gap-3">
          <span>AI Vision Scan Error: {scanError}</span>
          <button
            type="button"
            onClick={() => setScanError(null)}
            className="text-rose-300 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Scanner Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Viewfinder & Preset Specimen Selection (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Simulated 5MP Viewfinder Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <Camera className="w-4 h-4 text-indigo-400" />
                <span>5MP Sensor Optical Viewfinder (2592 x 1944 RAW)</span>
              </span>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                Edge AI Neural Model Ready
              </span>
            </div>

            {/* Viewfinder Screen */}
            <div className="relative aspect-video w-full bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center group shadow-inner">
              {/* Camera Grid Lines */}
              <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border border-slate-800/40">
                <div className="border-r border-b border-white/5" />
                <div className="border-r border-b border-white/5" />
                <div className="border-b border-white/5" />
                <div className="border-r border-b border-white/5" />
                <div className="border-r border-b border-white/5" />
                <div className="border-b border-white/5" />
                <div className="border-r border-white/5" />
                <div className="border-r border-white/5" />
                <div />
              </div>

              {/* Center Targeting Reticle */}
              <div className="absolute w-24 h-24 border-2 border-emerald-400/60 rounded-lg flex items-center justify-center pointer-events-none">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span className="absolute -top-4 text-[9px] font-mono text-emerald-300">5MP CMOS</span>
              </div>

              {/* Viewfinder Specimen Graphic or Uploaded/Scanned Leaf Image */}
              {currentAnalysis.leafImageUrl ? (
                <>
                  <img
                    src={currentAnalysis.leafImageUrl}
                    alt={currentAnalysis.cropName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 right-3 bg-black/75 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {currentAnalysis.cropName}
                      </div>
                      <div className="text-[11px] text-cyan-300 font-mono truncate">
                        Match / Diagnosis: {currentAnalysis.healthGrade}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRunScan(selectedPresetId)}
                      className="shrink-0 flex items-center gap-1 text-[10px] font-semibold text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-700 px-2 py-1 rounded-lg border border-slate-700 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center p-6 flex flex-col items-center">
                  <div className="text-6xl mb-3 filter drop-shadow-lg transform transition-transform group-hover:scale-110 duration-300">
                    {CROP_PRESETS.find((p) => p.id === selectedPresetId)?.imageThumbnail || '🌿'}
                  </div>
                  <div className="text-base font-bold text-white tracking-wide">
                    {currentAnalysis.cropName}
                  </div>
                  <div className="text-xs text-indigo-300 font-mono mt-0.5">
                    Diagnosis: {currentAnalysis.healthGrade}
                  </div>
                </div>
              )}

              {/* Dual LED Flash Simulation Glow */}
              {flashLedEnabled && (
                <div className="absolute top-2 left-3 right-3 flex justify-between pointer-events-none">
                  <span className="w-3 h-3 rounded-full bg-amber-300 shadow-[0_0_12px_#f59e0b] animate-pulse" />
                  <span className="w-3 h-3 rounded-full bg-amber-300 shadow-[0_0_12px_#f59e0b] animate-pulse" />
                </div>
              )}

              {/* Scanning Overlay Animation */}
              {isScanning && (
                <div className="absolute inset-0 bg-indigo-950/70 backdrop-blur-xs flex flex-col items-center justify-center">
                  <div className="w-12 h-12 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mb-3" />
                  <span className="text-xs font-mono text-indigo-200">
                    Neural CNN Analyzing Chlorophyll & Dataset Similarity...
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
              <span className="font-mono">F/2.0 • ISO 100 • 5000K Temp</span>
              <button
                onClick={() => {
                  if (currentAnalysis.leafImageUrl) {
                    handleScanImageFile(currentAnalysis.leafImageUrl);
                  } else {
                    handleRunScan();
                  }
                }}
                className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer underline"
              >
                Re-Analyze Foliage
              </button>
            </div>
          </div>

          {/* Field Specimen Presets */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3">
              Field Specimen Scans (Select to Inspect):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CROP_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`p-3 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/70 border-indigo-500 shadow-md'
                        : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{preset.imageThumbnail}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-200 truncate">{preset.cropName}</div>
                      <div className="text-[11px] text-slate-400 truncate">{preset.title}</div>
                      <span className={`inline-block mt-1 text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                        preset.condition === 'Healthy'
                          ? 'bg-emerald-950 text-emerald-300'
                          : 'bg-amber-950 text-amber-300'
                      }`}>
                        {preset.condition}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: AI Diagnosis & Soil Correlation (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* PROMINENT HEALTHY / UNHEALTHY / NO PLANT FOUND VERDICT BANNER */}
          <div
            className={`p-4 rounded-2xl border-2 flex items-center justify-between shadow-xl ${
              currentAnalysis.overallVerdict === 'HEALTHY'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 shadow-emerald-950/40'
                : currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                ? 'bg-amber-950/80 border-amber-500 text-amber-200 shadow-amber-950/40'
                : 'bg-rose-950/80 border-rose-500 text-rose-200 shadow-rose-950/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl ${
                  currentAnalysis.overallVerdict === 'HEALTHY'
                    ? 'bg-emerald-600 text-white'
                    : currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                    ? 'bg-amber-600 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {currentAnalysis.overallVerdict === 'HEALTHY'
                  ? '✓'
                  : currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                  ? '?'
                  : '!'}
              </div>
              <div>
                <div className="text-[10px] font-mono tracking-wider uppercase font-bold text-slate-300">
                  {currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                    ? 'OPTICAL OBJECT DETECTION'
                    : currentAnalysis.analysisSource === 'ai-vision'
                    ? 'AI VISION BOTANICAL VERDICT'
                    : currentAnalysis.datasetMatch && currentAnalysis.datasetMatch.similarityScore >= 55
                    ? 'LEAF DATASET MATCH VERDICT'
                    : 'SCIENTIFIC DATABASE VERDICT'}
                </div>
                <div
                  className={`text-xl font-black tracking-tight ${
                    currentAnalysis.overallVerdict === 'HEALTHY'
                      ? 'text-emerald-300'
                      : currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                      ? 'text-amber-300'
                      : 'text-rose-300'
                  }`}
                >
                  {currentAnalysis.overallVerdict === 'HEALTHY'
                    ? 'PLANT / LEAF STATUS: HEALTHY'
                    : currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                    ? 'NO PLANT FOUND'
                    : 'PLANT / LEAF STATUS: UNHEALTHY'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {currentAnalysis.overallVerdict === 'HEALTHY'
                    ? currentAnalysis.isNaturalVariegation
                      ? 'Natural foliar variegation confirmed — healthy tissue & cell turgor'
                      : 'Optimal cell turgor & photosynthetic vigor'
                    : currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                    ? 'Non-plant object detected (e.g., face, skin, or background)'
                    : `Condition detected: ${currentAnalysis.healthGrade}`}
                </div>
              </div>
            </div>
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-mono font-bold border ${
                currentAnalysis.overallVerdict === 'HEALTHY'
                  ? 'bg-emerald-900/60 border-emerald-400 text-emerald-200'
                  : currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                  ? 'bg-amber-900/60 border-amber-400 text-amber-200'
                  : 'bg-rose-900/60 border-rose-400 text-rose-200'
              }`}
            >
              {currentAnalysis.confidenceScore}%
            </span>
          </div>

          {/* Dataset Approximate Match Comparison Card */}
          {currentAnalysis.datasetMatch && (
            <div className="bg-slate-900 border border-cyan-800/70 rounded-2xl p-4 shadow-xl space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-400 font-bold uppercase">
                  {currentAnalysis.datasetMatch.similarityScore >= 55
                    ? 'Matched Reference Dataset Leaf'
                    : 'Closest Reference Dataset Leaf'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                    currentAnalysis.datasetMatch.similarityScore >= 78
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-600'
                      : currentAnalysis.datasetMatch.similarityScore >= 55
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-600'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {currentAnalysis.datasetMatch.similarityScore}% Match ({currentAnalysis.datasetMatch.matchConfidence})
                </span>
              </div>

              <div className="flex items-center gap-3 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                <img
                  src={currentAnalysis.datasetMatch.entry.imageDataUrl}
                  alt={currentAnalysis.datasetMatch.entry.condition}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-700 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">
                      {currentAnalysis.datasetMatch.entry.plantName}
                    </span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                        currentAnalysis.datasetMatch.entry.healthStatus === 'HEALTHY'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {currentAnalysis.datasetMatch.entry.healthStatus}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 truncate mt-0.5">
                    {currentAnalysis.datasetMatch.entry.condition}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">
                    Color {currentAnalysis.datasetMatch.colorSimilarity}% • Grid {currentAnalysis.datasetMatch.spatialSimilarity}% • Structure {currentAnalysis.datasetMatch.structureSimilarity}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Optical Leaf Pixel Health Breakdown */}
          {currentAnalysis.colorHealth && currentAnalysis.overallVerdict !== 'NO_PLANT_FOUND' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2 text-xs font-mono">
              <div className="text-slate-400 font-bold uppercase text-[11px]">Optical Leaf Pixel Health</div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between text-emerald-400">
                  <span>Chlorophyll:</span>
                  <span className="font-bold">{currentAnalysis.colorHealth.greenRatio}%</span>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between text-amber-400">
                  <span>Chlorosis:</span>
                  <span className="font-bold">{currentAnalysis.colorHealth.yellowRatio}%</span>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between text-rose-400">
                  <span>Necrotic:</span>
                  <span className="font-bold">{currentAnalysis.colorHealth.brownDarkRatio}%</span>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between text-slate-300">
                  <span>Pale/Mildew:</span>
                  <span className="font-bold">{currentAnalysis.colorHealth.paleRatio}%</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {currentAnalysis.overallVerdict === 'NO_PLANT_FOUND'
                  ? 'Optical Scan Result'
                  : 'Diagnostic Inference'}
              </span>
              <span className="text-xs font-mono text-cyan-400">
                {currentAnalysis.scientificEvidence?.scientificBinomial}
              </span>
            </div>

            <h3 className="text-xl font-bold text-white mb-1">{currentAnalysis.healthGrade}</h3>
            <p className="text-xs text-slate-400 mb-4">{currentAnalysis.cropName}</p>

            {/* Severity Meter */}
            {currentAnalysis.overallVerdict !== 'NO_PLANT_FOUND' && (
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Disease Severity:</span>
                  <span className="font-bold text-white">{currentAnalysis.severity}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      currentAnalysis.severity === 'None'
                        ? 'bg-emerald-500 w-1/12'
                        : currentAnalysis.severity === 'Mild'
                        ? 'bg-amber-500 w-1/3'
                        : 'bg-rose-500 w-3/4'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* CRITICAL: Cross-Correlation with Probe Soil Sensors */}
            <div className="bg-gradient-to-r from-emerald-950/40 to-slate-950 p-3.5 rounded-xl border border-emerald-800/40 mb-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 mb-1">
                <Activity className="w-3.5 h-3.5" />
                <span>Probe Sensor Cross-Correlation</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {currentAnalysis.soilCorrelation}
              </p>
            </div>

            {/* SCIENTIFIC DATABASE VALIDATION DOSSIER */}
            {currentAnalysis.scientificEvidence && (
              <div className="bg-slate-950 p-4 rounded-xl border border-blue-900/60 mb-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-blue-300 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                    <Database className="w-4 h-4 text-cyan-400" />
                    <span>Scientific Database Dossier</span>
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                    {currentAnalysis.scientificEvidence.pubchemCompounds?.length > 0 ||
                    currentAnalysis.scientificEvidence.literatureCitations?.length > 0
                      ? 'NCBI • PubChem • Europe PMC'
                      : 'Botanical Taxonomy & Physiology'}
                  </span>
                </div>

                {/* NCBI Taxonomy */}
                <div className="text-xs space-y-1">
                  <div className="flex justify-between text-[11px] font-mono gap-2">
                    <span className="text-slate-400 shrink-0">Host Plant:</span>
                    <span className="text-emerald-400 font-bold text-right">
                      {currentAnalysis.scientificEvidence.scientificBinomial}
                      {currentAnalysis.scientificEvidence.ncbiTaxId
                        ? ` (TaxID: ${currentAnalysis.scientificEvidence.ncbiTaxId})`
                        : ''}
                    </span>
                  </div>
                  {currentAnalysis.scientificEvidence.pathogenName && (
                    <div className="flex justify-between text-[11px] font-mono gap-2">
                      <span className="text-slate-400 shrink-0">Pathogen:</span>
                      <span className="text-rose-400 font-bold text-right">
                        {currentAnalysis.scientificEvidence.pathogenName}
                        {currentAnalysis.scientificEvidence.pathogenTaxId
                          ? ` (TaxID: ${currentAnalysis.scientificEvidence.pathogenTaxId})`
                          : ''}
                      </span>
                    </div>
                  )}
                </div>

                {/* PubChem Active Compounds */}
                {currentAnalysis.scientificEvidence.pubchemCompounds?.length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <div className="text-[11px] font-semibold text-cyan-300 mb-1 flex items-center gap-1">
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>PubChem Bioactive Therapeutic Agents:</span>
                    </div>
                    <div className="space-y-1.5">
                      {currentAnalysis.scientificEvidence.pubchemCompounds.map((comp) => (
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

                {/* Europe PMC / PubMed Citations */}
                {currentAnalysis.scientificEvidence.literatureCitations?.length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <div className="text-[11px] font-semibold text-indigo-300 mb-1 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Peer-Reviewed Literature Evidence (Europe PMC / PubMed):</span>
                    </div>
                    <div className="space-y-1 text-[10px] text-slate-400">
                      {currentAnalysis.scientificEvidence.literatureCitations.map((lit, i) => (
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
                    {currentAnalysis.scientificEvidence.biochemicalPathway}
                  </p>
                </div>
              </div>
            )}

            {/* Visual Symptoms Detected */}
            <div className="space-y-2 mb-4">
              <span className="text-xs font-semibold text-slate-200 block">
                {currentAnalysis.overallVerdict === 'NO_PLANT_FOUND' ? 'Optical Findings:' : 'Observed Symptoms:'}
              </span>
              <ul className="space-y-1 text-xs text-slate-400">
                {currentAnalysis.visualSymptoms.map((sym, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    <span>{sym}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actionable Treatment Protocol */}
            <div className="space-y-2 pt-3 border-t border-slate-800">
              <span className="text-xs font-semibold text-slate-200 block">
                {currentAnalysis.overallVerdict === 'NO_PLANT_FOUND' ? 'Guidance:' : 'Prescribed Action Protocol:'}
              </span>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {currentAnalysis.remedyProtocol.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
