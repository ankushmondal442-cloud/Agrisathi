import React, { useState } from 'react';
import { SoilCropMetrics, BluetoothDeviceInfo } from '../types/scanner';
import {
  Cpu,
  Eye,
  Activity,
  Layers,
  Thermometer,
  Droplets,
  Zap,
  Sun,
  Camera,
  Compass,
  Radio,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Info
} from 'lucide-react';

interface HardwareExplorerProps {
  metrics: SoilCropMetrics;
  device: BluetoothDeviceInfo;
  onTriggerScan: () => void;
}

export const HardwareExplorer: React.FC<HardwareExplorerProps> = ({
  metrics,
  device,
  onTriggerScan,
}) => {
  const [selectedComponent, setSelectedComponent] = useState<string>('moisture');
  const [activeView, setActiveView] = useState<'probe' | 'internal' | 'cross_section' | 'specs'>('probe');

  const componentsData: Record<string, {
    title: string;
    section: string;
    location: string;
    specs: string;
    liveValue: string;
    functionDesc: string;
    engineeringDetail: string;
    color: string;
  }> = {
    moisture: {
      title: 'Soil Moisture Sensor (FDR)',
      section: 'Top of Probe Assembly',
      location: '0 - 35 mm Probe Depth',
      specs: 'Frequency Domain Reflectometry (0 - 100% VWC), ±2% accuracy',
      liveValue: `${metrics.soilMoisture.toFixed(1)}% VWC`,
      functionDesc: 'Measures volumetric water content of the root zone without salinity interference.',
      engineeringDetail: 'Dual stainless-steel capacitive plates oscillate at 70 MHz to measure soil dielectric permittivity.',
      color: 'blue',
    },
    temp: {
      title: 'Soil Temperature Sensor (PT1000 / NTC)',
      section: 'Near Top Section of Probe',
      location: '20 - 45 mm Probe Depth',
      specs: '-20°C to +70°C, ±0.2°C calibrated precision',
      liveValue: `${metrics.soilTemperature.toFixed(1)}°C (${((metrics.soilTemperature * 9/5) + 32).toFixed(1)}°F)`,
      functionDesc: 'Measures rhizosphere soil temperature for biological microbial activity assessment.',
      engineeringDetail: 'Thermal thermistor encapsulated in conductive copper sleeve with low thermal resistance epoxy.',
      color: 'amber',
    },
    ph: {
      title: 'Solid-State pH Sensor',
      section: 'Mid Section of Probe',
      location: '50 - 85 mm Probe Depth',
      specs: '0.00 - 14.00 pH, ISFET Solid State Electrode, ±0.05 pH resolution',
      liveValue: `${metrics.soilPH.toFixed(2)} pH (${metrics.soilPH < 6.5 ? 'Acidic' : metrics.soilPH > 7.5 ? 'Alkaline' : 'Optimal Neutral'})`,
      functionDesc: 'Determines soil acidity or alkalinity to guide lime application and fertilizer bioavailability.',
      engineeringDetail: 'Durable antimony/iridium-oxide solid electrode with gel electrolyte reference to eliminate glass fragility.',
      color: 'emerald',
    },
    ec_npk: {
      title: 'EC / NPK Multi-Electrode Sensor',
      section: 'Mid-Lower Section of Probe',
      location: '80 - 120 mm Probe Depth',
      specs: 'EC: 0 - 20 mS/cm, N-P-K: 0 - 1999 mg/kg via multi-frequency voltammetry',
      liveValue: `EC ${metrics.electricalConductivity.toFixed(2)} mS/cm | N:${metrics.nitrogen} P:${metrics.phosphorus} K:${metrics.potassium} mg/kg`,
      functionDesc: 'Evaluates soil electrical conductivity (salinity index) and macro-nutrient N, P, K ion concentrations.',
      engineeringDetail: 'Quadruple gold-plated annular electrodes measure conductance across alternating current frequencies to isolate ionic species.',
      color: 'purple',
    },
    light: {
      title: 'Ambient & Soil Tip Light Sensor',
      section: 'Tip of Probe (At Centre)',
      location: '135 - 140 mm Probe Tip',
      specs: '0 - 120,000 Lux, Spectral response matching human photopic curve (550nm)',
      liveValue: `${metrics.lightIntensity.toLocaleString()} Lux`,
      functionDesc: 'Evaluates ambient sunlight reaching canopy and checks soil penetration depth contact.',
      engineeringDetail: 'Silicon photodiode with optical diffuser window sealed beneath sapphire glass tip.',
      color: 'yellow',
    },
    camera: {
      title: '5MP Crop & Leaf Disease Camera Module',
      section: 'Top Front Main Body',
      location: 'Above OLED Display',
      specs: '5 Megapixel CMOS Sensor (2592 x 1944), Fixed Focus with Dual High-CRI LED Flash',
      liveValue: 'Ready (AI Edge Inference Active)',
      functionDesc: 'Captures high-resolution leaf and crop canopy imagery for disease detection and nutritional chlorosis.',
      engineeringDetail: 'Communicates via DVP/MIPI CSI bus to the ESP32-S3 AI accelerator with dual flash illuminators.',
      color: 'indigo',
    },
    mcu: {
      title: 'Main Controller Unit (ESP32 + STM32)',
      section: 'Main PCB Core (Cut Section)',
      location: 'Upper Body Internal Compartment',
      specs: 'ESP32-S3 (240MHz Dual-Core + BLE 5.0 + Wi-Fi) & STM32F4 (168MHz Precision DSP ADC)',
      liveValue: 'ESP32-S3 Dual Core + STM32 Running • 100% Health',
      functionDesc: 'STM32 executes microvolt-level analog sensor filtering; ESP32 manages BLE 5.2 telemetry, OLED UI, and AI image pipeline.',
      engineeringDetail: 'Inter-processor SPI bus operating at 16 MHz with hardware CRC checksums and flash wear-leveling.',
      color: 'cyan',
    },
    battery: {
      title: 'Rechargeable 3.7V Li-ion Battery & Power',
      section: 'Lower Body Cavity (Rear Removable Cover)',
      location: 'Below Main PCB',
      specs: '3.7V 3200mAh Lithium-ion Cell, Removable Pack with USB-C / Solar charging support',
      liveValue: `${device.batteryPercent}% (${device.batteryVoltage}V)`,
      functionDesc: 'Supplies continuous field power for up to 18 hours of continuous sensor scanning.',
      engineeringDetail: 'Integrated battery management system (BMS) with overcharge, over-discharge, and thermal cutoff protection.',
      color: 'teal',
    },
  };

  const selected = componentsData[selectedComponent] || componentsData.moisture;

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-emerald-950/40 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Hardware Architecture & Sensor Placement
              </span>
              <span className="text-xs text-slate-400 font-mono">140 mm Body • 140 mm Probe • 40 mm Width</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              AI Soil & Crop Scanner Internal Engineering
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Inspect the exact internal structure, dual MCU architecture (ESP32 + STM32), 5MP disease camera, and all 5 sensor zones integrated along the 140 mm stainless steel probe.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveView('probe')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                activeView === 'probe'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Sensors & Probe
            </button>
            <button
              onClick={() => setActiveView('cross_section')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                activeView === 'cross_section'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Probe Cross-Section
            </button>
            <button
              onClick={() => setActiveView('internal')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                activeView === 'internal'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Internal Cut-Section
            </button>
            <button
              onClick={() => setActiveView('specs')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                activeView === 'specs'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Device Dimensions
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive Anatomy Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Visual Diagram Panel (Col 7) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-semibold text-slate-200">
                {activeView === 'probe' && 'Interactive Probe Sensor Assembly (Click to Inspect)'}
                {activeView === 'cross_section' && 'Probe Cross-Section (Bottom View) with Live Telemetry'}
                {activeView === 'internal' && 'Cut-Section Internal Component Layout'}
                {activeView === 'specs' && 'Dimensions & Engineering Specifications'}
              </span>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
              Live Feed Connected
            </span>
          </div>

          {/* VIEW 1: PROBE & SENSORS PLACEMENT */}
          {activeView === 'probe' && (
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 py-4">
              {/* SVG Device Graphic representing 140mm body + 140mm probe */}
              <div className="relative w-44 flex flex-col items-center select-none">
                {/* Main Body (140mm) */}
                <div className="w-36 h-56 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 rounded-[28px] p-2.5 border-2 border-emerald-600/60 shadow-2xl relative flex flex-col items-center">
                  {/* Speaker & LED at top */}
                  <div className="w-full flex justify-between items-center px-2 mb-1.5">
                    <div className="w-2 h-2 rounded-full bg-slate-500" title="Speaker for alerts" />
                    <button
                      onClick={() => setSelectedComponent('camera')}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/80 border border-emerald-500/50 cursor-pointer ${selectedComponent === 'camera' ? 'ring-2 ring-emerald-400' : ''}`}
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                      <div className="w-4 h-4 rounded-full bg-slate-950 border border-slate-400 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      </div>
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                    </button>
                    <div className="w-2 h-2 rounded-full bg-slate-500" />
                  </div>

                  {/* OLED Display (3.5" - 4") */}
                  <div className="w-full h-28 bg-slate-950 rounded-xl border border-slate-700 p-2 flex flex-col justify-between shadow-inner text-emerald-400 font-mono text-[11px]">
                    <div className="flex justify-between items-center text-[10px] text-slate-400 border-b border-slate-800 pb-1">
                      <span>AgriScan v2</span>
                      <div className="flex items-center gap-1">
                        <Radio className="w-2.5 h-2.5 text-blue-400" />
                        <span>{device.batteryPercent}%</span>
                      </div>
                    </div>
                    <div className="text-center py-1">
                      <div className="text-xs font-bold text-emerald-300">Scan Ready</div>
                      <div className="text-[10px] text-slate-300">SQI: {metrics.soilQualityIndex}% • {metrics.soilType}</div>
                      <div className="text-[9px] text-slate-400">{metrics.soilMoisture.toFixed(1)}% | pH {metrics.soilPH.toFixed(1)}</div>
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-400 pt-1 border-t border-slate-800">
                      <span>Depth: {metrics.probeDepthMm}mm</span>
                      <span className="text-emerald-400">BLE 5.2</span>
                    </div>
                  </div>

                  {/* Scan / Power Button */}
                  <button
                    onClick={onTriggerScan}
                    className="mt-3 w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold flex items-center justify-center shadow-lg active:scale-90 transition cursor-pointer border border-emerald-300"
                    title="Control Button (power / scan)"
                  >
                    <span className="text-xs tracking-tighter">SCAN</span>
                  </button>

                  <span className="text-[9px] text-slate-400 mt-1">140 mm Body</span>
                </div>

                {/* Probe Assembly (140mm length, 40mm width) */}
                <div className="w-12 h-64 bg-slate-800 border-x-2 border-b-2 border-slate-600 rounded-b-2xl relative shadow-xl flex flex-col items-center">
                  {/* Sensor 1: Soil Moisture (Top of probe) */}
                  <button
                    onClick={() => setSelectedComponent('moisture')}
                    className={`w-10 h-10 mt-1 rounded-md border transition cursor-pointer flex flex-col items-center justify-center ${
                      selectedComponent === 'moisture'
                        ? 'bg-blue-600/40 border-blue-400 ring-2 ring-blue-400'
                        : 'bg-blue-950/60 border-blue-700/70 hover:bg-blue-900/40'
                    }`}
                    title="Soil Moisture Sensor (Top of probe)"
                  >
                    <Droplets className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-[8px] text-blue-200 font-mono">MOIST</span>
                  </button>

                  {/* Sensor 2: Soil Temperature (Near top) */}
                  <button
                    onClick={() => setSelectedComponent('temp')}
                    className={`w-10 h-9 mt-1 rounded-md border transition cursor-pointer flex flex-col items-center justify-center ${
                      selectedComponent === 'temp'
                        ? 'bg-amber-600/40 border-amber-400 ring-2 ring-amber-400'
                        : 'bg-amber-950/60 border-amber-700/70 hover:bg-amber-900/40'
                    }`}
                    title="Soil Temperature Sensor (Top section)"
                  >
                    <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[8px] text-amber-200 font-mono">TEMP</span>
                  </button>

                  {/* Sensor 3: pH Sensor (Mid section) */}
                  <button
                    onClick={() => setSelectedComponent('ph')}
                    className={`w-10 h-11 mt-1 rounded-md border transition cursor-pointer flex flex-col items-center justify-center ${
                      selectedComponent === 'ph'
                        ? 'bg-emerald-600/40 border-emerald-400 ring-2 ring-emerald-400'
                        : 'bg-emerald-950/60 border-emerald-700/70 hover:bg-emerald-900/40'
                    }`}
                    title="pH Sensor (Mid section)"
                  >
                    <span className="text-[10px] font-bold text-emerald-300">pH</span>
                    <span className="text-[8px] text-emerald-200 font-mono">{metrics.soilPH.toFixed(1)}</span>
                  </button>

                  {/* Sensor 4: EC / NPK Sensor (Mid-lower section) */}
                  <button
                    onClick={() => setSelectedComponent('ec_npk')}
                    className={`w-10 h-14 mt-1 rounded-md border transition cursor-pointer flex flex-col items-center justify-center ${
                      selectedComponent === 'ec_npk'
                        ? 'bg-purple-600/40 border-purple-400 ring-2 ring-purple-400'
                        : 'bg-purple-950/60 border-purple-700/70 hover:bg-purple-900/40'
                    }`}
                    title="EC / NPK Sensor (Mid-lower section)"
                  >
                    <Zap className="w-3 h-3 text-purple-400" />
                    <span className="text-[8px] text-purple-200 font-mono font-bold">EC/NPK</span>
                  </button>

                  {/* Sensor 5: Light Sensor (At tip / centre) */}
                  <button
                    onClick={() => setSelectedComponent('light')}
                    className={`w-9 h-7 mt-auto mb-1 rounded-full border transition cursor-pointer flex flex-col items-center justify-center ${
                      selectedComponent === 'light'
                        ? 'bg-yellow-500/50 border-yellow-300 ring-2 ring-yellow-400'
                        : 'bg-yellow-950/70 border-yellow-600/70 hover:bg-yellow-900/50'
                    }`}
                    title="Light Sensor (At tip, measures ambient light in soil)"
                  >
                    <Sun className="w-3 h-3 text-yellow-300" />
                    <span className="text-[7px] text-yellow-100 font-mono">TIP</span>
                  </button>
                </div>

                <span className="text-[10px] text-slate-400 mt-2 font-mono">140 mm Probe (40 mm width)</span>
              </div>

              {/* Sensor Selection Buttons List */}
              <div className="flex-1 space-y-2.5 max-w-sm">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Sensors Integrated in Probe
                </div>

                <div
                  onClick={() => setSelectedComponent('moisture')}
                  className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    selectedComponent === 'moisture'
                      ? 'bg-blue-950/60 border-blue-500 shadow-md'
                      : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-900/50 border border-blue-500/40 flex items-center justify-center text-blue-300">
                      <Droplets className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">Soil Moisture Sensor</div>
                      <div className="text-[11px] text-slate-400">Top of probe (0 - 100% VWC)</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-blue-400 font-mono">{metrics.soilMoisture.toFixed(1)}%</span>
                </div>

                <div
                  onClick={() => setSelectedComponent('temp')}
                  className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    selectedComponent === 'temp'
                      ? 'bg-amber-950/60 border-amber-500 shadow-md'
                      : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-900/50 border border-amber-500/40 flex items-center justify-center text-amber-300">
                      <Thermometer className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">Soil Temperature Sensor</div>
                      <div className="text-[11px] text-slate-400">Top section (°C / °F)</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-400 font-mono">{metrics.soilTemperature.toFixed(1)}°C</span>
                </div>

                <div
                  onClick={() => setSelectedComponent('ph')}
                  className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    selectedComponent === 'ph'
                      ? 'bg-emerald-950/60 border-emerald-500 shadow-md'
                      : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-900/50 border border-emerald-500/40 flex items-center justify-center text-emerald-300 font-bold text-xs">
                      pH
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">Soil pH Sensor</div>
                      <div className="text-[11px] text-slate-400">Mid section (0 - 14 pH scale)</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-400 font-mono">{metrics.soilPH.toFixed(2)}</span>
                </div>

                <div
                  onClick={() => setSelectedComponent('ec_npk')}
                  className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    selectedComponent === 'ec_npk'
                      ? 'bg-purple-950/60 border-purple-500 shadow-md'
                      : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-900/50 border border-purple-500/40 flex items-center justify-center text-purple-300">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">EC / NPK Sensor</div>
                      <div className="text-[11px] text-slate-400">Mid-lower (mS/cm & N-P-K ions)</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-purple-400 font-mono">{metrics.electricalConductivity.toFixed(2)} mS/cm</span>
                </div>

                <div
                  onClick={() => setSelectedComponent('light')}
                  className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    selectedComponent === 'light'
                      ? 'bg-yellow-950/60 border-yellow-500 shadow-md'
                      : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-yellow-900/50 border border-yellow-500/40 flex items-center justify-center text-yellow-300">
                      <Sun className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">Light Sensor (At Tip)</div>
                      <div className="text-[11px] text-slate-400">Measures ambient light & depth (lux)</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-yellow-300 font-mono">{metrics.lightIntensity} lux</span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: PROBE CROSS-SECTION (BOTTOM VIEW) */}
          {activeView === 'cross_section' && (
            <div className="py-6 flex flex-col items-center justify-center">
              <div className="text-center mb-6">
                <h3 className="text-base font-bold text-white">Probe Cross-Section (Bottom View)</h3>
                <p className="text-xs text-slate-400">
                  Exact concentric sensor arrangement on the 40 mm diameter probe base
                </p>
              </div>

              {/* Circular Bottom View Graphic */}
              <div className="relative w-72 h-72 rounded-full bg-slate-950 border-4 border-slate-700 p-4 shadow-2xl flex items-center justify-center">
                {/* Outer Rim Probe Metal Casing */}
                <div className="absolute inset-1 rounded-full border border-slate-600/50 pointer-events-none" />

                {/* Top: Soil Moisture electrode */}
                <button
                  onClick={() => setSelectedComponent('moisture')}
                  className="absolute top-4 flex flex-col items-center group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-blue-600 border-2 border-blue-300 flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                    <Droplets className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-semibold text-blue-300 mt-1">Soil Moisture</span>
                  <span className="text-[9px] text-blue-400 font-mono">{metrics.soilMoisture.toFixed(1)}%</span>
                </button>

                {/* Right: Temperature electrode */}
                <button
                  onClick={() => setSelectedComponent('temp')}
                  className="absolute right-4 flex flex-col items-center group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-amber-600 border-2 border-amber-300 flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                    <Thermometer className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-semibold text-amber-300 mt-1">Temperature</span>
                  <span className="text-[9px] text-amber-400 font-mono">{metrics.soilTemperature.toFixed(1)}°C</span>
                </button>

                {/* Bottom-Right: pH electrode */}
                <button
                  onClick={() => setSelectedComponent('ph')}
                  className="absolute bottom-5 right-10 flex flex-col items-center group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-600 border-2 border-emerald-300 flex items-center justify-center shadow-lg group-hover:scale-110 transition font-bold text-xs text-white">
                    pH
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-300 mt-1">pH Sensor</span>
                  <span className="text-[9px] text-emerald-400 font-mono">{metrics.soilPH.toFixed(2)}</span>
                </button>

                {/* Left: EC / NPK electrode */}
                <button
                  onClick={() => setSelectedComponent('ec_npk')}
                  className="absolute left-4 flex flex-col items-center group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-purple-600 border-2 border-purple-300 flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-semibold text-purple-300 mt-1">EC / NPK</span>
                  <span className="text-[9px] text-purple-400 font-mono">{metrics.electricalConductivity.toFixed(1)} mS</span>
                </button>

                {/* Center: Light Sensor at centre tip */}
                <button
                  onClick={() => setSelectedComponent('light')}
                  className="relative z-10 flex flex-col items-center group cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-yellow-500 to-amber-300 border-3 border-yellow-200 flex items-center justify-center shadow-xl group-hover:scale-110 transition">
                    <Sun className="w-7 h-7 text-slate-900" />
                  </div>
                  <span className="text-[10px] font-bold text-yellow-300 mt-1">Light Sensor (Centre)</span>
                  <span className="text-[9px] text-yellow-200 font-mono">{metrics.lightIntensity} Lux</span>
                </button>
              </div>

              <div className="mt-6 text-center text-xs text-slate-400 max-w-md">
                All 5 sensors report simultaneously via the STM32 analog matrix, feeding calibrated digital telemetry to the ESP32 main controller.
              </div>
            </div>
          )}

          {/* VIEW 3: INTERNAL STRUCTURE (CUT SECTION VIEW) */}
          {activeView === 'internal' && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 5MP Camera Module */}
                <div
                  onClick={() => setSelectedComponent('camera')}
                  className={`p-3.5 rounded-xl border transition cursor-pointer ${
                    selectedComponent === 'camera' ? 'bg-indigo-950/60 border-indigo-500' : 'bg-slate-800/60 border-slate-700/60'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Camera className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-semibold text-white">Camera module (5MP) + LED light</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Captures crop foliage for disease detection & health analysis.</p>
                </div>

                {/* ESP32 + STM32 Main Controller */}
                <div
                  onClick={() => setSelectedComponent('mcu')}
                  className={`p-3.5 rounded-xl border transition cursor-pointer ${
                    selectedComponent === 'mcu' ? 'bg-cyan-950/60 border-cyan-500' : 'bg-slate-800/60 border-slate-700/60'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-semibold text-white">Main Controller (ESP32 + STM32)</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Dual-processor system for ADC signal conditioning and wireless sync.</p>
                </div>

                {/* Wi-Fi / 4G / LoRa Module */}
                <div className="p-3.5 rounded-xl border border-slate-700/60 bg-slate-800/60">
                  <div className="flex items-center gap-2 mb-1">
                    <Radio className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-semibold text-white">Wi-Fi / 4G / LoRa / Bluetooth</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Long-range and mesh data upload across farm field platforms.</p>
                </div>

                {/* GPS for location tagging */}
                <div className="p-3.5 rounded-xl border border-slate-700/60 bg-slate-800/60">
                  <div className="flex items-center gap-2 mb-1">
                    <Compass className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-semibold text-white">GPS Module (Location Tagging)</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Tags plot zones: {metrics.gps.fieldName} ({metrics.gps.lat}, {metrics.gps.lng}).</p>
                </div>

                {/* Rechargeable Battery 3.7V Li-ion */}
                <div
                  onClick={() => setSelectedComponent('battery')}
                  className={`p-3.5 rounded-xl border transition cursor-pointer ${
                    selectedComponent === 'battery' ? 'bg-teal-950/60 border-teal-500' : 'bg-slate-800/60 border-slate-700/60'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-4 h-4 text-teal-400" />
                    <span className="text-xs font-semibold text-white">Rechargeable Battery (3.7V Li-ion)</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Removable battery cover with high-capacity lithium power.</p>
                </div>

                {/* Signal Conditioning & Filters */}
                <div className="p-3.5 rounded-xl border border-slate-700/60 bg-slate-800/60">
                  <div className="flex items-center gap-2 mb-1">
                    <Activity className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-semibold text-white">Signal Conditioning & Filters</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Low-noise analog front-end (AFE) for microvolt probe accuracy.</p>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 4: SPECS & DIMENSIONS */}
          {activeView === 'specs' && (
            <div className="space-y-4 py-2">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2">
                <div className="text-emerald-400 font-bold">PHYSICAL SPECIFICATIONS:</div>
                <div className="flex justify-between border-b border-slate-800 py-1">
                  <span>Main Body Length:</span>
                  <span className="text-white font-semibold">140 mm</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-1">
                  <span>Main Body Width:</span>
                  <span className="text-white font-semibold">70 mm</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-1">
                  <span>Probe Length:</span>
                  <span className="text-white font-semibold">140 mm</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-1">
                  <span>Probe Diameter:</span>
                  <span className="text-white font-semibold">40 mm</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-1">
                  <span>Total System Length:</span>
                  <span className="text-white font-semibold">280 mm</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-1">
                  <span>Ingress Protection:</span>
                  <span className="text-white font-semibold">IP67 Water & Dust Resistant</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Display:</span>
                  <span className="text-white font-semibold">3.5" - 4" Sunlight Readable OLED</span>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Bar with Scan Pulse */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>All 5 probe sensor electrodes active and communicating</span>
            </span>
            <button
              onClick={onTriggerScan}
              className="text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer underline"
            >
              Simulate Pulse Scan
            </button>
          </div>
        </div>

        {/* Right Detail Card for Selected Component (Col 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Component Specification
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                {selected.section}
              </span>
            </div>

            <h3 className="text-xl font-bold text-white mb-1">{selected.title}</h3>
            <p className="text-xs text-slate-400 mb-4">{selected.location}</p>

            {/* Live Reading Box */}
            <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 mb-4">
              <div className="text-[11px] text-slate-400 font-medium mb-1">Live Telemetry Value:</div>
              <div className="text-xl font-mono font-bold text-emerald-400 flex items-center justify-between">
                <span>{selected.liveValue}</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
            </div>

            {/* Function description */}
            <div className="space-y-3 text-xs text-slate-300">
              <div>
                <span className="font-semibold text-slate-200 block mb-0.5">Primary Function:</span>
                <p className="text-slate-400 leading-relaxed">{selected.functionDesc}</p>
              </div>

              <div>
                <span className="font-semibold text-slate-200 block mb-0.5">Sensor Specification:</span>
                <p className="text-slate-400 font-mono text-[11px] leading-relaxed bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                  {selected.specs}
                </p>
              </div>

              <div>
                <span className="font-semibold text-slate-200 block mb-0.5">Hardware & Engineering Architecture:</span>
                <p className="text-slate-400 leading-relaxed">{selected.engineeringDetail}</p>
              </div>
            </div>

            {/* Quick action buttons */}
            <div className="mt-5 pt-4 border-t border-slate-800 flex gap-2">
              <button
                onClick={onTriggerScan}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2 rounded-xl transition cursor-pointer shadow-md"
              >
                Trigger Scan Reading
              </button>
            </div>
          </div>

          {/* Key Features Bullet Card (from the diagram) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <span>Smart Farming in Your Hands</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Compact & portable design (140 mm main body + 140 mm probe)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>All 5 soil sensors integrated inside the stainless probe</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Camera for crop / leaf disease & chlorosis analysis</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Real-time data processing with ESP32 & STM32 on-device AI</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Wireless data upload (Bluetooth 5.2 / Wi-Fi / 4G / LoRa)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Rechargeable 3.7V Li-ion battery with long field life</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Rugged, IP67 water-resistant field casing</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
