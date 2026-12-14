import React, { useState } from 'react';
import { BluetoothDeviceInfo } from '../types/scanner';
import { bluetoothService } from '../services/bluetoothService';
import {
  Bluetooth,
  X,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Cpu,
  Radio,
  ExternalLink,
  Smartphone,
  ShieldAlert
} from 'lucide-react';

interface BluetoothPairModalProps {
  isOpen: boolean;
  onClose: () => void;
  device: BluetoothDeviceInfo;
  onDeviceUpdated: () => void;
}

export const BluetoothPairModal: React.FC<BluetoothPairModalProps> = ({
  isOpen,
  onClose,
  device,
  onDeviceUpdated,
}) => {
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const isWebBleSupported = bluetoothService.isWebBluetoothSupported();

  const handlePairPhysical = async () => {
    setIsConnecting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await bluetoothService.connectRealDevice();
      setSuccessMessage('Successfully paired with physical AgriScan BLE device!');
      onDeviceUpdated();
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      if (err.name === 'NotFoundError') {
        setErrorMessage('Device pairing cancelled or no BLE device selected.');
      } else {
        setErrorMessage(err.message || 'Failed to connect to Bluetooth device.');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSwitchToVirtual = () => {
    bluetoothService.reconnectVirtual();
    setSuccessMessage('Switched to Virtual ESP32+STM32 Hardware Emulation.');
    onDeviceUpdated();
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  const handleDisconnect = () => {
    bluetoothService.disconnect();
    onDeviceUpdated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Bluetooth className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">AGRISATHI Bluetooth Sync</h3>
            <p className="text-xs text-slate-400">Pair Physical Scanner or Configure Virtual BLE Bridge</p>
          </div>
        </div>

        {/* Current Connection Status Box */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 mb-5 font-mono text-xs">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400">DEVICE STATUS:</span>
            <span className={`px-2 py-0.5 rounded font-bold ${
              device.connected ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-400'
            }`}>
              {device.connected ? 'CONNECTED' : 'DISCONNECTED'}
            </span>
          </div>
          <div className="flex justify-between text-slate-300 py-1 border-t border-slate-800/80">
            <span>Name:</span>
            <span className="font-bold text-white">{device.name}</span>
          </div>
          <div className="flex justify-between text-slate-300 py-1 border-t border-slate-800/80">
            <span>Controller MCU:</span>
            <span className="text-cyan-400">{device.mcu}</span>
          </div>
          <div className="flex justify-between text-slate-300 py-1 border-t border-slate-800/80">
            <span>Hardware Mode:</span>
            <span className={device.isVirtual ? 'text-amber-400' : 'text-emerald-400'}>
              {device.isVirtual ? 'Virtual Simulation' : 'Physical BLE Hardware'}
            </span>
          </div>
          <div className="flex justify-between text-slate-300 py-1 border-t border-slate-800/80">
            <span>Signal Strength:</span>
            <span className="text-indigo-400">{device.signalStrengthDbm} dBm (RSSI)</span>
          </div>
        </div>

        {/* Notification feedback */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-950/60 border border-rose-800/80 rounded-xl text-xs text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 bg-emerald-950/60 border border-emerald-800/80 rounded-xl text-xs text-emerald-300 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handlePairPhysical}
            disabled={isConnecting}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs py-3 rounded-xl transition shadow-lg cursor-pointer disabled:opacity-50"
          >
            <Bluetooth className="w-4 h-4" />
            <span>{isConnecting ? 'Opening Bluetooth Request Dialog...' : 'Pair Physical BLE AgriScan Device'}</span>
          </button>

          <button
            onClick={handleSwitchToVirtual}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs py-2.5 rounded-xl border border-slate-700 transition cursor-pointer"
          >
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>Use Virtual AI Soil Scanner (ESP32 Emulator)</span>
          </button>

          {device.connected && (
            <button
              onClick={handleDisconnect}
              className="w-full text-rose-400 hover:text-rose-300 text-xs py-1.5 transition cursor-pointer underline text-center"
            >
              Disconnect Active Device
            </button>
          )}
        </div>

        {/* Browser compatibility info */}
        <div className="mt-5 pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Web Bluetooth API: {isWebBleSupported ? 'Supported (Chrome/Edge)' : 'Not Supported (Using Virtual Bridge)'}</span>
          <span className="font-mono text-emerald-400">GATT Profile v2.4</span>
        </div>
      </div>
    </div>
  );
};
