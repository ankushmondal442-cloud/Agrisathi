import React from 'react';
import { BluetoothDeviceInfo, SoilCropMetrics } from '../types/scanner';
import {
  Bluetooth,
  BatteryCharging,
  BatteryMedium,
  BatteryLow,
  Radio,
  ShieldCheck,
  Sliders,
  Sparkles
} from 'lucide-react';

interface HeaderProps {
  device: BluetoothDeviceInfo;
  metrics: SoilCropMetrics;
  onOpenPairModal: () => void;
  onOpenVirtualController: () => void;
  onTriggerScan: () => void;
  onTriggerBackup: () => void;
  isBackingUp: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  device,
  metrics,
  onOpenPairModal,
  onOpenVirtualController,
  onTriggerScan,
  onTriggerBackup,
  isBackingUp,
  activeTab,
  setActiveTab,
}) => {
  const getBatteryIcon = () => {
    if (device.charging) return <BatteryCharging className="w-4 h-4 text-emerald-400 animate-pulse" />;
    if (device.batteryPercent > 50) return <BatteryMedium className="w-4 h-4 text-emerald-400" />;
    return <BatteryLow className="w-4 h-4 text-amber-400" />;
  };

  const tabs = [
    { id: 'telemetry', label: 'Real-Time Analytics', icon: '📊' },
    { id: 'hardware', label: 'Hardware & Sensor Anatomy', icon: '🔬' },
    { id: 'cropscan', label: '5MP Crop Disease AI', icon: '📸' },
    { id: 'multiplatform', label: 'Multi-Platform Sync', icon: '📡' },
    { id: 'cloudvault', label: 'Encrypted Cloud Vault', icon: '🔒' },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl backdrop-blur-md bg-opacity-95">
      {/* Top Banner with Device Telemetry Status */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand & Tagline */}
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-lime-400 p-0.5 shadow-lg shadow-emerald-900/30">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <span className="text-xl">🌱</span>
              </div>
            </div>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1
                style={{ backgroundColor: '#101116', fontFamily: 'Georgia' }}
                className="text-xl font-bold tracking-tight text-white flex items-center gap-2 px-2 py-0.5 rounded-lg"
              >
                AGRISATHI <span className="text-emerald-400 text-xs px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800/80 uppercase font-mono tracking-wider font-semibold">Crop and Plant Detector</span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <span>ESP32 + STM32 Probe System</span>
              <span className="text-slate-600">•</span>
              <span className="text-emerald-300 font-medium">Smart Farming in Your Hands</span>
            </p>
          </div>
        </div>

        {/* Device Live State Pill & Connection Badges */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Active Device Pill */}
          <div className="flex items-center gap-2.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-200 transition-all shadow-inner">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${device.connected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
              <Bluetooth className={`w-3.5 h-3.5 ${device.connected ? 'text-blue-400' : 'text-slate-500'}`} />
              <span className="font-semibold text-slate-100">{device.name}</span>
            </div>

            <span className="text-slate-600">|</span>

            {/* Battery */}
            <div className="flex items-center gap-1 font-mono text-slate-300" title={`Battery: ${device.batteryPercent}% (${device.batteryVoltage}V Li-ion)`}>
              {getBatteryIcon()}
              <span>{device.batteryPercent}%</span>
              <span className="text-[10px] text-slate-400">({device.batteryVoltage}V)</span>
            </div>

            <span className="text-slate-600">|</span>

            {/* RSSI Signal */}
            <div className="flex items-center gap-1 text-[11px] text-slate-300 font-mono" title="Bluetooth Signal Strength">
              <Radio className="w-3.5 h-3.5 text-indigo-400" />
              <span>{metrics.rssi} dBm</span>
            </div>

            {device.isVirtual && (
              <span className="text-[10px] bg-cyan-950 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-800 font-mono">
                SIM
              </span>
            )}
          </div>

          {/* Quick Trigger Scan Button */}
          <button
            onClick={onTriggerScan}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl transition-all shadow-md shadow-emerald-950/40 active:scale-95 cursor-pointer"
            title="Trigger instant reading from 140mm probe and 5MP camera"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-200 animate-spin" style={{ animationDuration: '4s' }} />
            <span>Scan Now</span>
          </button>

          {/* Virtual Controller Drawer Toggle */}
          <button
            onClick={onOpenVirtualController}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs px-2.5 py-1.5 rounded-xl border border-slate-700 transition cursor-pointer"
            title="Adjust Virtual Probe soil conditions, depth immersion, and battery"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Simulator</span>
          </button>

          {/* BLE Pair Button */}
          <button
            onClick={onOpenPairModal}
            className="flex items-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs px-2.5 py-1.5 rounded-xl transition cursor-pointer"
            title="Pair physical BLE device or check Bluetooth adapter"
          >
            <Bluetooth className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Pair BLE</span>
          </button>

          {/* Trigger Cloud Backup */}
          <button
            onClick={onTriggerBackup}
            disabled={isBackingUp}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-300 border border-slate-700 text-xs px-2.5 py-1.5 rounded-xl transition cursor-pointer disabled:opacity-50"
            title="Sync all metrics to secure encrypted cloud vault"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">{isBackingUp ? 'Syncing...' : 'Cloud Backup'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80">
        <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto py-2 scrollbar-none text-xs">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
