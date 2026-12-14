import React, { useState, useEffect, useRef } from 'react';
import { SoilCropMetrics } from '../types/scanner';
import {
  Droplets,
  Thermometer,
  Zap,
  Sun,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  TrendingUp,
  Download,
  Gauge,
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Sliders,
  X,
  ChevronDown,
  ChevronUp,
  Info
} from 'lucide-react';

interface RealTimeAnalyticsProps {
  metrics: SoilCropMetrics;
  history: SoilCropMetrics[];
  onTriggerScan: () => void;
  onExportCsv: () => void;
}

export const RealTimeAnalytics: React.FC<RealTimeAnalyticsProps> = ({
  metrics,
  history,
  onTriggerScan,
  onExportCsv,
}) => {
  const [selectedGraphMetric, setSelectedGraphMetric] = useState<'all' | 'moisture' | 'ph' | 'temp' | 'ec' | 'npk'>('all');

  // User-defined soil moisture threshold (persisted in localStorage)
  const [moistureThreshold, setMoistureThreshold] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('agrisathi_moisture_threshold');
      return saved ? Number(saved) : 25.0;
    } catch {
      return 25.0;
    }
  });

  const [isAlertDismissed, setIsAlertDismissed] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('agrisathi_moisture_sound') !== 'false';
    } catch {
      return true;
    }
  });
  const [isThresholdConfigOpen, setIsThresholdConfigOpen] = useState<boolean>(false);
  const prevMoistureRef = useRef<number>(metrics.soilMoisture);

  const cropPresets = [
    { name: 'Corn / Maize', value: 28 },
    { name: 'Field Tomato', value: 35 },
    { name: 'Soybean', value: 30 },
    { name: 'Wheat', value: 22 },
    { name: 'Vineyard', value: 18 },
  ];

  // Sound chime helper via Web Audio API
  const playAlertChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Audio autoplay policy catch
    }
  };

  // Monitor moisture drops below threshold
  useEffect(() => {
    const isBelow = metrics.soilMoisture < moistureThreshold;
    const wasAbove = prevMoistureRef.current >= moistureThreshold;

    if (isBelow) {
      if (wasAbove) {
        setIsAlertDismissed(false);
        if (soundEnabled) {
          playAlertChime();
        }
      }
    } else {
      setIsAlertDismissed(false);
    }

    prevMoistureRef.current = metrics.soilMoisture;
  }, [metrics.soilMoisture, moistureThreshold, soundEnabled]);

  const updateThreshold = (newVal: number) => {
    const clamped = Math.max(5, Math.min(80, Math.round(newVal * 10) / 10));
    setMoistureThreshold(clamped);
    try {
      localStorage.setItem('agrisathi_moisture_threshold', String(clamped));
    } catch {
      // ignore
    }
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem('agrisathi_moisture_sound', String(next));
    } catch {
      // ignore
    }
    if (next) playAlertChime();
  };

  // Take the last 30 readings for crisp real-time chart rendering
  const chartPoints = history.slice(-30);

  // Helper for SVG chart plotting
  const svgWidth = 720;
  const svgHeight = 220;
  const padding = { top: 20, right: 30, bottom: 30, left: 40 };

  const getPoints = (key: keyof SoilCropMetrics, minVal: number, maxVal: number) => {
    if (chartPoints.length < 2) return '';
    return chartPoints
      .map((pt, idx) => {
        const x = padding.left + (idx / (chartPoints.length - 1)) * (svgWidth - padding.left - padding.right);
        const val = Number(pt[key]) || 0;
        const normalized = Math.max(0, Math.min(1, (val - minVal) / (maxVal - minVal)));
        const y = svgHeight - padding.bottom - normalized * (svgHeight - padding.top - padding.bottom);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const getSoilQualityColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    if (score >= 60) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
  };

  return (
    <div className="space-y-6">
      {/* THRESHOLD-BASED NOTIFICATION ALERT BANNER */}
      {metrics.soilMoisture < moistureThreshold && !isAlertDismissed && (
        <div className="relative overflow-hidden bg-gradient-to-r from-rose-950 via-slate-900 to-amber-950 border-2 border-rose-500/80 rounded-2xl p-5 shadow-2xl animate-pulse shadow-rose-950/50">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <div className="w-12 h-12 rounded-2xl bg-rose-600/30 border border-rose-500/80 flex items-center justify-center text-rose-300 shadow-lg">
                  <BellRing className="w-6 h-6 animate-bounce" />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase bg-rose-500 text-white tracking-wider">
                    CRITICAL SOIL MOISTURE DEFICIT
                  </span>
                  <span className="text-xs text-rose-300 font-medium">
                    Root Zone Wilting Hazard
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-white tracking-tight">
                  Soil Moisture ({metrics.soilMoisture.toFixed(1)}% VWC) Dropped Below Your Defined Threshold ({moistureThreshold.toFixed(1)}%)
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  Subterranean probe sensor detected a <strong className="text-rose-300">-{(moistureThreshold - metrics.soilMoisture).toFixed(1)}% VWC deficit</strong> at <strong>{metrics.gps.fieldName} ({metrics.gps.zone})</strong>. Immediate drip or pivot irrigation cycle recommended for {metrics.soilType} soil.
                </p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto justify-end">
              <button
                onClick={() => setIsThresholdConfigOpen(!isThresholdConfigOpen)}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700 transition cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Adjust Level ({moistureThreshold}%)</span>
              </button>

              <button
                onClick={onTriggerScan}
                className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shadow-md cursor-pointer"
              >
                <Droplets className="w-3.5 h-3.5" />
                <span>Re-Check Probe</span>
              </button>

              <button
                onClick={() => setIsAlertDismissed(true)}
                className="flex items-center gap-1 text-slate-400 hover:text-white text-xs px-2.5 py-2 rounded-xl transition cursor-pointer hover:bg-slate-800"
                title="Dismiss alert for now"
              >
                <X className="w-4 h-4" />
                <span>Dismiss</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* THRESHOLD CONFIGURATION CONTROL BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-950/80 border border-blue-800 flex items-center justify-center text-blue-400 shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Moisture Alert Notification Threshold
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                metrics.soilMoisture < moistureThreshold
                  ? 'bg-rose-950 text-rose-300 border border-rose-800'
                  : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
              }`}>
                {metrics.soilMoisture < moistureThreshold ? 'DEFICIT TRIGGERED' : 'SAFE ZONE'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Alert triggers whenever 140 mm probe moisture falls below <strong className="text-blue-300 font-mono">{moistureThreshold.toFixed(1)}% VWC</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {/* Quick slider with direct value */}
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Trigger Level:</span>
            <input
              type="range"
              min="10"
              max="60"
              step="1"
              value={moistureThreshold}
              onChange={(e) => updateThreshold(Number(e.target.value))}
              className="w-24 sm:w-32 accent-blue-500 cursor-pointer"
            />
            <span className="text-xs font-bold font-mono text-blue-400 w-11 text-right">
              {moistureThreshold.toFixed(1)}%
            </span>
          </div>

          {/* Sound Mute Toggle */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-xl border text-xs flex items-center gap-1.5 transition cursor-pointer ${
              soundEnabled
                ? 'bg-blue-950/60 border-blue-700/80 text-blue-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
            title={soundEnabled ? 'Chime sound enabled on threshold violation' : 'Sound muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Chime ON' : 'Muted'}</span>
          </button>

          {/* Preset crops dropdown toggle */}
          <button
            onClick={() => setIsThresholdConfigOpen(!isThresholdConfigOpen)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700 transition cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Crop Presets</span>
            {isThresholdConfigOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Crop Presets Box */}
      {isThresholdConfigOpen && (
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>Standard Agronomic Moisture Wilting Thresholds by Crop Type:</span>
            </span>
            <span className="text-[11px] text-slate-500">Click a preset to apply immediately</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {cropPresets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => updateThreshold(preset.value)}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                  Math.abs(moistureThreshold - preset.value) < 0.5
                    ? 'bg-blue-950/80 border-blue-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="text-xs font-bold truncate">{preset.name}</div>
                <div className="text-[11px] font-mono text-blue-400 mt-0.5">Threshold: {preset.value}% VWC</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top Health Index & Agronomic Score Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Soil Quality Score Card (5 Cols) */}
        <div className="md:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-emerald-400" />
              Agronomic Soil Quality Index (SQI)
            </span>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getSoilQualityColor(metrics.soilQualityIndex)}`}>
              {metrics.status}
            </span>
          </div>

          <div className="flex items-center gap-6 my-2">
            <div className="relative w-28 h-28 flex items-center justify-center">
              {/* Circular SVG Gauge */}
              <svg className="w-28 h-28 transform -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  stroke="#1e293b"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  stroke={metrics.soilQualityIndex >= 80 ? '#10b981' : metrics.soilQualityIndex >= 60 ? '#f59e0b' : '#f43f5e'}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="289"
                  strokeDashoffset={289 - (289 * metrics.soilQualityIndex) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-extrabold text-white font-mono">{metrics.soilQualityIndex}</span>
                <span className="text-[10px] text-slate-400 font-mono">/ 100</span>
              </div>
            </div>

            <div className="flex-1 space-y-1.5 text-xs">
              <div className="text-slate-300 font-medium">Rhizosphere Viability:</div>
              <div className="text-slate-400 text-[11px] leading-snug">
                {metrics.soilQualityIndex >= 80
                  ? 'Optimal root zone fertility. Balanced moisture and macro-nutrients.'
                  : metrics.soilQualityIndex >= 60
                  ? 'Moderate stress detected. Check moisture or nutrient levels below.'
                  : 'Critical imbalance! Requires immediate agronomic intervention.'}
              </div>
              <div className="text-[11px] text-slate-400 pt-1 flex items-center gap-2">
                <span>Soil Texture:</span>
                <span className="font-semibold text-emerald-300">{metrics.soilType}</span>
              </div>
            </div>
          </div>

          {/* Active Alerts List */}
          {metrics.activeAlerts.length > 0 ? (
            <div className="mt-3 pt-3 border-t border-slate-800 space-y-1.5">
              {metrics.activeAlerts.map((alert, idx) => (
                <div key={idx} className="flex items-center gap-2 text-[11px] text-amber-300 bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-800/40">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  <span className="truncate">{alert}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2 text-[11px] text-emerald-400 bg-emerald-950/30 px-2.5 py-1 rounded-lg border border-emerald-800/30">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>All 5 probe sensor electrodes reporting within optimal parameters</span>
            </div>
          )}
        </div>

        {/* GPS Plot & Probe Insertion Card (7 Cols) */}
        <div className="md:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-400" />
              Field Geotag & Probe Depth
            </span>
            <span className="text-xs font-mono text-slate-400">
              Lat: {metrics.gps.lat.toFixed(4)}°, Lng: {metrics.gps.lng.toFixed(4)}°
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-2">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Field Plot</span>
              <span className="text-xs font-bold text-white truncate block">{metrics.gps.fieldName}</span>
              <span className="text-[10px] text-emerald-400">{metrics.gps.zone}</span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Probe Depth</span>
              <span className="text-sm font-bold text-cyan-300 font-mono">{metrics.probeDepthMm} mm</span>
              <span className="text-[10px] text-slate-400">of 140 mm max</span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Sampling State</span>
              <span className="text-xs font-bold text-emerald-400 block">Continuous BLE</span>
              <span className="text-[10px] text-slate-400">2.0s Interval</span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Total Readings</span>
              <span className="text-sm font-bold text-white font-mono">{history.length}</span>
              <span className="text-[10px] text-slate-400">In memory session</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Auto-synced to cloud backup cache</span>
            <div className="flex gap-2">
              <button
                onClick={onExportCsv}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded-lg border border-slate-700 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={onTriggerScan}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3.5 py-1.5 rounded-lg font-semibold transition cursor-pointer"
              >
                Trigger Pulse
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Core Probe Sensors Telemetry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Sensor 1: Soil Moisture */}
        <div className={`bg-slate-900 border rounded-2xl p-4 shadow-lg transition ${
          metrics.soilMoisture < moistureThreshold
            ? 'border-rose-500/80 shadow-rose-950/40 bg-gradient-to-b from-slate-900 to-rose-950/20'
            : 'border-slate-800 hover:border-blue-500/40'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-slate-300">
              <Droplets className={`w-4 h-4 ${metrics.soilMoisture < moistureThreshold ? 'text-rose-400' : 'text-blue-400'}`} />
              Soil Moisture
            </span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
              metrics.soilMoisture < moistureThreshold
                ? 'bg-rose-950 text-rose-300 border-rose-800 font-bold animate-pulse'
                : 'bg-blue-950 text-blue-300 border-blue-800'
            }`}>
              {metrics.soilMoisture < moistureThreshold ? 'BELOW THRESHOLD' : 'Top Probe'}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-1 my-1">
            <div className="flex items-baseline gap-1">
              <span className={`text-2xl font-bold font-mono ${metrics.soilMoisture < moistureThreshold ? 'text-rose-400' : 'text-white'}`}>
                {metrics.soilMoisture.toFixed(1)}
              </span>
              <span className="text-xs text-slate-400">% VWC</span>
            </div>
            <button
              onClick={() => setIsThresholdConfigOpen(!isThresholdConfigOpen)}
              className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
              title="Click to change threshold"
            >
              Alert &lt; {moistureThreshold.toFixed(0)}%
            </button>
          </div>

          {/* Progress bar with Wilting Point, User Threshold pip & Field Capacity markers */}
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden my-2 relative">
            <div
              className={`h-full transition-all duration-500 ${
                metrics.soilMoisture < moistureThreshold
                  ? 'bg-rose-500'
                  : metrics.soilMoisture > 70
                  ? 'bg-amber-500'
                  : 'bg-blue-500'
              }`}
              style={{ width: `${Math.min(100, metrics.soilMoisture)}%` }}
            />
            {/* User-defined threshold marker pip */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-rose-400 z-10 shadow-[0_0_4px_#f43f5e]"
              style={{ left: `${Math.min(100, Math.max(0, moistureThreshold))}%` }}
              title={`Alert Threshold: ${moistureThreshold}%`}
            />
          </div>

          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Wilting (15%)</span>
            <span className="text-rose-400 font-mono font-semibold">Alert ({moistureThreshold}%)</span>
            <span>Sat (70%+)</span>
          </div>
        </div>

        {/* Sensor 2: Soil Temperature */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-slate-300">
              <Thermometer className="w-4 h-4 text-amber-400" />
              Soil Temp
            </span>
            <span className="text-[10px] font-mono bg-amber-950 text-amber-300 px-1.5 py-0.5 rounded border border-amber-800">
              Top Section
            </span>
          </div>

          <div className="flex items-baseline gap-1 my-1">
            <span className="text-2xl font-bold font-mono text-white">{metrics.soilTemperature.toFixed(1)}</span>
            <span className="text-xs text-slate-400">°C</span>
            <span className="text-[11px] text-slate-500 font-mono ml-1">
              ({((metrics.soilTemperature * 9) / 5 + 32).toFixed(1)}°F)
            </span>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden my-2">
            <div
              className="bg-amber-500 h-full transition-all duration-500"
              style={{ width: `${Math.min(100, (metrics.soilTemperature / 45) * 100)}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Cold (10°C)</span>
            <span className="text-emerald-400 font-medium">Bio-Active (18-24°C)</span>
            <span>Heat (&gt;32°C)</span>
          </div>
        </div>

        {/* Sensor 3: pH Sensor */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-slate-300">
              <span className="text-xs font-bold text-emerald-400">pH</span>
              Soil Acidity
            </span>
            <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800">
              Mid Section
            </span>
          </div>

          <div className="flex items-baseline gap-1 my-1">
            <span className="text-2xl font-bold font-mono text-white">{metrics.soilPH.toFixed(2)}</span>
            <span className="text-xs text-emerald-400 font-medium">
              {metrics.soilPH < 6.0 ? 'Acidic' : metrics.soilPH > 7.5 ? 'Alkaline' : 'Neutral'}
            </span>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden my-2">
            <div
              className={`h-full transition-all duration-500 ${
                metrics.soilPH < 5.8 ? 'bg-amber-500' : metrics.soilPH > 7.6 ? 'bg-indigo-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, (metrics.soilPH / 14) * 100)}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Acid (4.0)</span>
            <span className="text-emerald-400 font-medium">Ideal (6.5)</span>
            <span>Base (9.0)</span>
          </div>
        </div>

        {/* Sensor 4: EC / NPK Nutrients */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg hover:border-purple-500/40 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-slate-300">
              <Zap className="w-4 h-4 text-purple-400" />
              EC & Salinity
            </span>
            <span className="text-[10px] font-mono bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded border border-purple-800">
              Mid-Lower
            </span>
          </div>

          <div className="flex items-baseline gap-1 my-1">
            <span className="text-2xl font-bold font-mono text-white">{metrics.electricalConductivity.toFixed(2)}</span>
            <span className="text-xs text-slate-400">mS/cm</span>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden my-2">
            <div
              className="bg-purple-500 h-full transition-all duration-500"
              style={{ width: `${Math.min(100, (metrics.electricalConductivity / 4) * 100)}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Low (0.5)</span>
            <span className="text-emerald-400 font-medium">Fertile (1.2-2.0)</span>
            <span>Saline (&gt;2.8)</span>
          </div>
        </div>

        {/* Sensor 5: Light Sensor (At Tip) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg hover:border-yellow-500/40 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-slate-300">
              <Sun className="w-4 h-4 text-yellow-400" />
              Light Intensity
            </span>
            <span className="text-[10px] font-mono bg-yellow-950 text-yellow-300 px-1.5 py-0.5 rounded border border-yellow-800">
              Probe Tip
            </span>
          </div>

          <div className="flex items-baseline gap-1 my-1">
            <span className="text-2xl font-bold font-mono text-white">{metrics.lightIntensity.toLocaleString()}</span>
            <span className="text-xs text-slate-400">Lux</span>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden my-2">
            <div
              className="bg-yellow-400 h-full transition-all duration-500"
              style={{ width: `${Math.min(100, (metrics.lightIntensity / 80000) * 100)}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Shade (&lt;10k)</span>
            <span className="text-emerald-400 font-medium">Sun (40k-60k)</span>
            <span>High (&gt;80k)</span>
          </div>
        </div>
      </div>

      {/* Real-Time Live Multi-Metric Streaming Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Live Time-Series Sensor Telemetry Stream</h3>
            <span className="text-xs text-slate-400 font-mono">({chartPoints.length} Live Packets)</span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setSelectedGraphMetric('all')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                selectedGraphMetric === 'all' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Sensors
            </button>
            <button
              onClick={() => setSelectedGraphMetric('moisture')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                selectedGraphMetric === 'moisture' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Moisture
            </button>
            <button
              onClick={() => setSelectedGraphMetric('ph')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                selectedGraphMetric === 'ph' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              pH
            </button>
            <button
              onClick={() => setSelectedGraphMetric('temp')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                selectedGraphMetric === 'temp' ? 'bg-amber-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Temp
            </button>
            <button
              onClick={() => setSelectedGraphMetric('ec')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                selectedGraphMetric === 'ec' ? 'bg-purple-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              EC
            </button>
          </div>
        </div>

        {/* Responsive SVG Chart */}
        <div className="w-full overflow-x-auto bg-slate-950/70 rounded-xl p-3 border border-slate-800/80">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-56 select-none">
            {/* Grid Lines */}
            <line x1={padding.left} y1={padding.top} x2={svgWidth - padding.right} y2={padding.top} stroke="#1e293b" strokeDasharray="3 3" />
            <line x1={padding.left} y1={svgHeight / 2} x2={svgWidth - padding.right} y2={svgHeight / 2} stroke="#1e293b" strokeDasharray="3 3" />
            <line x1={padding.left} y1={svgHeight - padding.bottom} x2={svgWidth - padding.right} y2={svgHeight - padding.bottom} stroke="#334155" />

            {/* Axes Labels */}
            <text x="5" y={padding.top + 5} fill="#64748b" fontSize="10" fontFamily="monospace">MAX</text>
            <text x="5" y={svgHeight / 2} fill="#64748b" fontSize="10" fontFamily="monospace">MID</text>
            <text x="5" y={svgHeight - padding.bottom} fill="#64748b" fontSize="10" fontFamily="monospace">0</text>

            {/* Polyline: Moisture (Blue) */}
            {(selectedGraphMetric === 'all' || selectedGraphMetric === 'moisture') && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                points={getPoints('soilMoisture', 0, 100)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Polyline: pH (Emerald) */}
            {(selectedGraphMetric === 'all' || selectedGraphMetric === 'ph') && (
              <polyline
                fill="none"
                stroke="#34d399"
                strokeWidth="2"
                points={getPoints('soilPH', 4, 10)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Polyline: Temperature (Amber) */}
            {(selectedGraphMetric === 'all' || selectedGraphMetric === 'temp') && (
              <polyline
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2"
                points={getPoints('soilTemperature', 10, 45)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Polyline: EC (Purple) */}
            {(selectedGraphMetric === 'all' || selectedGraphMetric === 'ec') && (
              <polyline
                fill="none"
                stroke="#c084fc"
                strokeWidth="2"
                points={getPoints('electricalConductivity', 0, 4)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Horizontal Alert Threshold Line (Red Dashed) */}
            {(selectedGraphMetric === 'all' || selectedGraphMetric === 'moisture') && (() => {
              const normY = Math.max(0, Math.min(1, moistureThreshold / 100));
              const yPos = svgHeight - padding.bottom - normY * (svgHeight - padding.top - padding.bottom);
              return (
                <g>
                  <line
                    x1={padding.left}
                    y1={yPos}
                    x2={svgWidth - padding.right}
                    y2={yPos}
                    stroke="#f43f5e"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={svgWidth - padding.right - 145}
                    y={yPos - 5}
                    fill="#f43f5e"
                    fontSize="9"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    ALERT THRESHOLD: {moistureThreshold.toFixed(1)}%
                  </text>
                </g>
              );
            })()}

            {/* Timestamp Legend */}
            <text x={padding.left} y={svgHeight - 10} fill="#64748b" fontSize="9" fontFamily="monospace">
              T-60s
            </text>
            <text x={(svgWidth - padding.left - padding.right) / 2} y={svgHeight - 10} fill="#64748b" fontSize="9" fontFamily="monospace">
              T-30s
            </text>
            <text x={svgWidth - padding.right - 40} y={svgHeight - 10} fill="#10b981" fontSize="9" fontFamily="monospace">
              LIVE (T-0)
            </text>
          </svg>
        </div>

        {/* Chart Legend */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-3 pt-3 border-t border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-blue-400">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
              <span>Moisture (% VWC)</span>
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>Soil pH (4 - 10)</span>
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Temperature (°C)</span>
            </span>
            <span className="flex items-center gap-1.5 text-purple-400">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              <span>EC (mS/cm)</span>
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-3 border-t-2 border-dashed border-rose-400" />
              <span>Threshold ({moistureThreshold.toFixed(0)}%)</span>
            </span>
          </div>

          <span className="text-[11px] text-slate-500 font-mono">
            Buffered at 500 samples • Synchronized via BLE GATT
          </span>
        </div>
      </div>
    </div>
  );
};
