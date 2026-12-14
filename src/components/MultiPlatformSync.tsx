import React, { useState } from 'react';
import { BluetoothDeviceInfo, SoilCropMetrics, PlatformSyncStatus } from '../types/scanner';
import {
  Bluetooth,
  Smartphone,
  Globe,
  Radio,
  Cloud,
  CheckCircle2,
  RefreshCw,
  Tractor,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity
} from 'lucide-react';

interface MultiPlatformSyncProps {
  device: BluetoothDeviceInfo;
  metrics: SoilCropMetrics;
  onOpenPairModal: () => void;
  onTriggerScan: () => void;
}

export const MultiPlatformSync: React.FC<MultiPlatformSyncProps> = ({
  device,
  metrics,
  onOpenPairModal,
  onTriggerScan,
}) => {
  const [syncingAll, setSyncingAll] = useState<boolean>(false);
  const [syncHistory, setSyncHistory] = useState<{ id: string; time: string; target: string; status: string }[]>([
    { id: '1', time: '10 seconds ago', target: 'Android Companion (BLE)', status: 'Success (42 bytes)' },
    { id: '2', time: '35 seconds ago', target: 'Cloud Vault Primary', status: 'Encrypted Sync (AES-256)' },
    { id: '3', time: '1 min ago', target: 'LoRa Farm Gateway', status: 'Beacon Acknowledged' },
    { id: '4', time: '2 mins ago', target: 'In-Cab Tractor ISOBUS', status: 'CAN-bus Bridge Active' },
  ]);

  const platformNodes: PlatformSyncStatus[] = [
    {
      platform: 'web',
      name: 'Web Browser Dashboard (PWA)',
      icon: '🌐',
      status: 'connected',
      lastSyncTimestamp: Date.now(),
      packetsSynced: 1248,
      latencyMs: 14,
    },
    {
      platform: 'android',
      name: 'Android Mobile Field Companion',
      icon: '📱',
      status: 'connected',
      lastSyncTimestamp: Date.now() - 4000,
      packetsSynced: 1190,
      latencyMs: 22,
    },
    {
      platform: 'ios',
      name: 'iOS Companion (CoreBluetooth)',
      icon: '🍎',
      status: 'connected',
      lastSyncTimestamp: Date.now() - 12000,
      packetsSynced: 840,
      latencyMs: 28,
    },
    {
      platform: 'lora_gateway',
      name: 'LoRaWAN Long-Range Field Node (15 km)',
      icon: '📡',
      status: 'connected',
      lastSyncTimestamp: Date.now() - 25000,
      packetsSynced: 340,
      latencyMs: 145,
    },
    {
      platform: 'cloud_vault',
      name: 'Secure Encrypted Cloud Vault',
      icon: '🔒',
      status: 'connected',
      lastSyncTimestamp: Date.now() - 60000,
      packetsSynced: 2150,
      latencyMs: 65,
    },
  ];

  const handleSyncAll = () => {
    setSyncingAll(true);
    setTimeout(() => {
      setSyncingAll(false);
      setSyncHistory((prev) => [
        {
          id: String(Date.now()),
          time: 'Just now',
          target: 'All 5 Platforms Broadcaster',
          status: 'Full Sync Complete (0 dropped)',
        },
        ...prev.slice(0, 5),
      ]);
    }, 900);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-blue-950/40 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Multi-Platform Telemetry Sync
              </span>
              <span className="text-xs text-slate-400 font-mono">Bluetooth 5.2 GATT • LoRaWAN • Cloud</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Synchronize Device Telemetry Across Farm Ecosystem
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Distribute real-time soil moisture, pH, temp, NPK, and 5MP foliage data simultaneously across mobile phones, in-cab tractor displays, remote farm base stations, and encrypted cloud backups.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenPairModal}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs px-3 py-2 rounded-xl transition cursor-pointer"
            >
              Pair Device
            </button>
            <button
              onClick={handleSyncAll}
              disabled={syncingAll}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2 rounded-xl transition shadow-md cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingAll ? 'animate-spin' : ''}`} />
              <span>{syncingAll ? 'Syncing Ecosystem...' : 'Force Sync All'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Synchronized Platforms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {platformNodes.map((node) => (
          <div
            key={node.platform}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl hover:border-slate-700 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{node.icon}</span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-950/70 px-2 py-0.5 rounded-full border border-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Synchronized</span>
                </span>
              </div>

              <h4 className="text-sm font-bold text-white mb-1">{node.name}</h4>
              <p className="text-xs text-slate-400 mb-4">
                Telemetry queue synced in real-time with zero packet degradation.
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-800 font-mono text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Latency:</span>
                <span className="text-white font-semibold">{node.latencyMs} ms</span>
              </div>
              <div className="flex justify-between">
                <span>Packets Exchanged:</span>
                <span className="text-emerald-400 font-semibold">{node.packetsSynced.toLocaleString()} pkts</span>
              </div>
              <div className="flex justify-between">
                <span>Protocol:</span>
                <span className="text-slate-300">
                  {node.platform === 'lora_gateway' ? 'LoRa 915 MHz' : node.platform === 'cloud_vault' ? 'TLS 1.3 / AES' : 'BLE 5.2 GATT'}
                </span>
              </div>
            </div>
          </div>
        ))}

        {/* Tractor ISOBUS AgOpenGPS Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">🚜</span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-950/70 px-2 py-0.5 rounded-full border border-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Connected</span>
              </span>
            </div>

            <h4 className="text-sm font-bold text-white mb-1">Tractor In-Cab Terminal (ISO 11783)</h4>
            <p className="text-xs text-slate-400 mb-4">
              Real-time map overlay onto tractor navigation console for variable-rate fertilizer spreader.
            </p>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-800 font-mono text-xs text-slate-400">
            <div className="flex justify-between">
              <span>CAN-Bus Rate:</span>
              <span className="text-white font-semibold">250 kbps</span>
            </div>
            <div className="flex justify-between">
              <span>Fertigation Map:</span>
              <span className="text-emerald-400 font-semibold">Active Prescription</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bluetooth GATT Profile & Services Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: GATT Services Inspector (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Bluetooth className="w-4 h-4 text-blue-400" />
              <span>Bluetooth Low Energy (BLE 5.2) GATT Architecture</span>
            </span>
            <span className="text-xs font-mono text-slate-400">MTU: 247 Bytes</span>
          </div>

          <div className="space-y-3">
            {/* Service 1: Soil Telemetry */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-emerald-300">Custom AgriScan Soil Service</span>
                <span className="text-[10px] font-mono text-slate-500">UUID: 0000FFE0-0000-1000...</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2">
                Transmits 5 probe sensor values: Moisture (% VWC), Soil Temp (°C), pH (0-14), EC (mS/cm), NPK (mg/kg).
              </p>
              <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-700 text-slate-300">
                  Notify (10 Hz)
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-700 text-slate-300">
                  Read / Write
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-700 text-emerald-400">
                  Current: {metrics.soilMoisture.toFixed(1)}% / pH {metrics.soilPH.toFixed(1)}
                </span>
              </div>
            </div>

            {/* Service 2: Camera & Flash Control */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-indigo-300">5MP Camera Control & Trigger</span>
                <span className="text-[10px] font-mono text-slate-500">UUID: 0000FFE2-0000-1000...</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2">
                Triggers optical leaf snapshot, dual LED flash strobe, and transfers JPEG/RAW metadata.
              </p>
              <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-700 text-slate-300">
                  Write Command
                </span>
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-700 text-indigo-400">
                  Dual LED: Ready
                </span>
              </div>
            </div>

            {/* Service 3: Battery & Power Rail */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-amber-300">Standard Battery Service (0x180F)</span>
                <span className="text-[10px] font-mono text-slate-500">UUID: 0x180F / Char 0x2A19</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2">
                Reports remaining 3.7V Li-ion battery capacity, voltage rail, and charging state.
              </p>
              <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-700 text-amber-400">
                  Level: {device.batteryPercent}% ({device.batteryVoltage}V)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sync Activity Log (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-400" />
                Live Sync Event Stream
              </span>
              <span className="text-[10px] font-mono text-emerald-400">Buffer Active</span>
            </div>

            <div className="space-y-2.5">
              {syncHistory.map((item) => (
                <div key={item.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="font-semibold text-white">{item.target}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{item.time}</span>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-mono">{item.status}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>Mesh Topology: Star + BLE Mesh</span>
            <button
              onClick={handleSyncAll}
              className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer underline"
            >
              Broadcast Ping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
