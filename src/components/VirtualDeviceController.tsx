import React, { useState } from 'react';
import { SoilCropMetrics, BluetoothDeviceInfo } from '../types/scanner';
import { bluetoothService } from '../services/bluetoothService';
import {
  X,
  Sliders,
  Droplets,
  Thermometer,
  Zap,
  Sun,
  Activity,
  Layers,
  Lock,
  Unlock
} from 'lucide-react';

interface VirtualDeviceControllerProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: SoilCropMetrics;
  device: BluetoothDeviceInfo;
  onUpdateMetrics: (partial: Partial<SoilCropMetrics>) => void;
  onTriggerScan: () => void;
}

export const VirtualDeviceController: React.FC<VirtualDeviceControllerProps> = ({
  isOpen,
  onClose,
  metrics,
  device,
  onUpdateMetrics,
  onTriggerScan,
}) => {
  const [stabilityLocked, setStabilityLocked] = useState<boolean>(() => bluetoothService.isStabilityLocked());

  if (!isOpen) return null;

  const toggleStability = () => {
    const next = !stabilityLocked;
    setStabilityLocked(next);
    bluetoothService.setStabilityLock(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Hardware Telemetry Simulator</h3>
                <p className="text-xs text-slate-400">ESP32 + STM32 Firmware Emulation</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stability Mode Toggle */}
          <div className="mb-5 bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                {stabilityLocked ? (
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Unlock className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span>Sensor Stability Lock</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {stabilityLocked
                  ? 'Locked steady at target levels (no random drift)'
                  : 'Simulating natural field electrode micro-fluctuations'}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleStability}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer shrink-0 ${
                stabilityLocked
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                  : 'bg-amber-600/20 border-amber-500 text-amber-300'
              }`}
            >
              {stabilityLocked ? 'Stable ON' : 'Drift ON'}
            </button>
          </div>

          {/* Quick Field Presets */}
          <div className="mb-6">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Soil Condition Presets:
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  bluetoothService.setIdealParameters();
                  setStabilityLocked(true);
                }}
                className="p-2.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/80 text-left cursor-pointer transition"
              >
                <div className="text-xs font-bold text-emerald-300">🌿 Ideal &amp; Stable</div>
                <div className="text-[10px] text-slate-400">40% moist, 21°C, pH 6.5, EC 1.6</div>
              </button>

              <button
                onClick={() =>
                  onUpdateMetrics({
                    soilMoisture: 14.2,
                    soilTemperature: 31.5,
                    soilPH: 6.4,
                    electricalConductivity: 0.6,
                    nitrogen: 28,
                    phosphorus: 20,
                    potassium: 95,
                    probeDepthMm: 140,
                    status: 'Critical',
                  })
                }
                className="p-2.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/80 text-left cursor-pointer transition"
              >
                <div className="text-xs font-bold text-amber-300">☀️ Drought Deficit</div>
                <div className="text-[10px] text-slate-400">Low 14% water, low nitrogen</div>
              </button>

              <button
                onClick={() =>
                  onUpdateMetrics({
                    soilMoisture: 78.4,
                    soilTemperature: 18.2,
                    soilPH: 6.9,
                    electricalConductivity: 1.1,
                    nitrogen: 45,
                    phosphorus: 32,
                    potassium: 130,
                    probeDepthMm: 140,
                    status: 'Warning',
                  })
                }
                className="p-2.5 rounded-xl bg-blue-950/60 hover:bg-blue-900/60 border border-blue-800/80 text-left cursor-pointer transition"
              >
                <div className="text-xs font-bold text-blue-300">🌧️ Waterlogged</div>
                <div className="text-[10px] text-slate-400">Saturated 78%, risk of hypoxia</div>
              </button>

              <button
                onClick={() =>
                  onUpdateMetrics({
                    soilMoisture: 42.0,
                    soilTemperature: 23.5,
                    soilPH: 8.2,
                    electricalConductivity: 3.4,
                    nitrogen: 88,
                    phosphorus: 50,
                    potassium: 210,
                    probeDepthMm: 140,
                    status: 'Critical',
                  })
                }
                className="p-2.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 border border-purple-800/80 text-left cursor-pointer transition"
              >
                <div className="text-xs font-bold text-purple-300">🧂 High Saline</div>
                <div className="text-[10px] text-slate-400">High EC 3.4 mS, alkaline pH 8.2</div>
              </button>
            </div>
          </div>

          {/* Interactive Sliders */}
          <div className="space-y-4 mb-6">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Individual Probe Sensor Controls:
            </span>

            {/* Probe Depth Immersion */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  Probe Depth Immersion
                </span>
                <span className="font-mono text-cyan-400 font-bold">{metrics.probeDepthMm} mm / 140 mm</span>
              </div>
              <input
                type="range"
                min="0"
                max="140"
                value={metrics.probeDepthMm}
                onChange={(e) => onUpdateMetrics({ probeDepthMm: Number(e.target.value) })}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-0.5">
                <span>0 mm (Air)</span>
                <span>70 mm (Half)</span>
                <span>140 mm (Full Base)</span>
              </div>
            </div>

            {/* Soil Moisture */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-blue-400" />
                  Soil Moisture (% VWC)
                </span>
                <span className="font-mono text-blue-400 font-bold">{metrics.soilMoisture.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="95"
                step="0.5"
                value={metrics.soilMoisture}
                onChange={(e) => onUpdateMetrics({ soilMoisture: Number(e.target.value) })}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            {/* Soil pH */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  Soil pH (0 - 14)
                </span>
                <span className="font-mono text-emerald-400 font-bold">{metrics.soilPH.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="4.0"
                max="10.0"
                step="0.05"
                value={metrics.soilPH}
                onChange={(e) => onUpdateMetrics({ soilPH: Number(e.target.value) })}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Soil Temperature */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                  Soil Temperature (°C)
                </span>
                <span className="font-mono text-amber-400 font-bold">{metrics.soilTemperature.toFixed(1)}°C</span>
              </div>
              <input
                type="range"
                min="8"
                max="44"
                step="0.2"
                value={metrics.soilTemperature}
                onChange={(e) => onUpdateMetrics({ soilTemperature: Number(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* EC & Salinity */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-purple-400" />
                  EC &amp; Salinity (mS/cm)
                </span>
                <span className="font-mono text-purple-400 font-bold">{metrics.electricalConductivity.toFixed(2)} mS/cm</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="4.0"
                step="0.05"
                value={metrics.electricalConductivity}
                onChange={(e) => onUpdateMetrics({ electricalConductivity: Number(e.target.value) })}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* Nitrogen N */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-purple-400" />
                  Nitrogen Level (mg/kg)
                </span>
                <span className="font-mono text-purple-400 font-bold">{metrics.nitrogen} mg/kg</span>
              </div>
              <input
                type="range"
                min="10"
                max="140"
                value={metrics.nitrogen}
                onChange={(e) => onUpdateMetrics({ nitrogen: Number(e.target.value) })}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* Light Intensity */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-yellow-400" />
                  Tip Light Intensity (Lux)
                </span>
                <span className="font-mono text-yellow-400 font-bold">{metrics.lightIntensity} Lux</span>
              </div>
              <input
                type="range"
                min="500"
                max="90000"
                step="500"
                value={metrics.lightIntensity}
                onChange={(e) => onUpdateMetrics({ lightIntensity: Number(e.target.value) })}
                className="w-full accent-yellow-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          <button
            onClick={onTriggerScan}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition cursor-pointer"
          >
            Trigger Scanner Hardware Pulse
          </button>
          <button
            onClick={onClose}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-2 rounded-xl transition cursor-pointer"
          >
            Close Simulator
          </button>
        </div>
      </div>
    </div>
  );
};
