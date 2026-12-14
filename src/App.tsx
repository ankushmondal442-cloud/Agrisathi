/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { SoilCropMetrics, BluetoothDeviceInfo, CloudBackupRecord, CropScanAnalysis } from './types/scanner';
import { bluetoothService } from './services/bluetoothService';
import { cloudBackupService } from './services/cloudBackupService';
import { Header } from './components/Header';
import { RealTimeAnalytics } from './components/RealTimeAnalytics';
import { HardwareExplorer } from './components/HardwareExplorer';
import { CropLeafScanner } from './components/CropLeafScanner';
import { MultiPlatformSync } from './components/MultiPlatformSync';
import { CloudBackupVault } from './components/CloudBackupVault';
import { VirtualDeviceController } from './components/VirtualDeviceController';
import { BluetoothPairModal } from './components/BluetoothPairModal';
import { LiveCameraScanModal } from './components/LiveCameraScanModal';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  const [device, setDevice] = useState<BluetoothDeviceInfo>(() => bluetoothService.getDevice());
  const [metrics, setMetrics] = useState<SoilCropMetrics>(() => bluetoothService.getMetrics());
  const [history, setHistory] = useState<SoilCropMetrics[]>(() => {
    const stored = cloudBackupService.getStoredReadings();
    return stored.length > 0 ? stored : [bluetoothService.getMetrics()];
  });
  const [backupHistory, setBackupHistory] = useState<CloudBackupRecord[]>(() =>
    cloudBackupService.getBackupHistory()
  );

  const [activeTab, setActiveTab] = useState<string>('telemetry');
  const [isPairModalOpen, setIsPairModalOpen] = useState<boolean>(false);
  const [isVirtualControllerOpen, setIsVirtualControllerOpen] = useState<boolean>(false);
  const [isCameraScanModalOpen, setIsCameraScanModalOpen] = useState<boolean>(false);
  const [isBackingUp, setIsBackingUp] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Subscribe to live Bluetooth service metrics & device updates
  useEffect(() => {
    const unsubMetrics = bluetoothService.subscribeMetrics((newMetrics) => {
      setMetrics(newMetrics);
      setHistory((prev) => {
        const next = [...prev, newMetrics];
        return next.slice(-100); // keep recent stream in memory
      });
      cloudBackupService.recordReading(newMetrics);
    });

    const unsubDevice = bluetoothService.subscribeDevice((newDevice) => {
      setDevice(newDevice);
    });

    return () => {
      unsubMetrics();
      unsubDevice();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleTriggerScan = () => {
    bluetoothService.triggerManualScan();
    setIsCameraScanModalOpen(true);
    showToast(`140mm Probe Pulse Triggered • Opening 5MP Camera Scanner`);
  };

  const handleTriggerBackup = async () => {
    setIsBackingUp(true);
    try {
      const record = await cloudBackupService.triggerCloudBackup(history);
      setBackupHistory(cloudBackupService.getBackupHistory());
      showToast(`Encrypted Cloud Backup Synced: ${record.id} (${record.recordCount} records, AES-256-GCM sealed)`);
    } catch (err: any) {
      showToast(`Backup error: ${err.message}`);
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleUpdateVirtualMetrics = (partial: Partial<SoilCropMetrics>) => {
    bluetoothService.updateManualParams(partial);
  };

  const handleRecordScanToBackup = (analysis: CropScanAnalysis) => {
    if (analysis.overallVerdict === 'NO_PLANT_FOUND') {
      showToast('Scan Result: No plant, leaf, or crop found');
      return;
    }
    showToast(`5MP Foliage Analysis Saved: ${analysis.cropName} (${analysis.healthGrade})`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950/95 border border-emerald-500/80 text-emerald-200 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-medium animate-bounce backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header */}
      <Header
        device={device}
        metrics={metrics}
        onOpenPairModal={() => setIsPairModalOpen(true)}
        onOpenVirtualController={() => setIsVirtualControllerOpen(true)}
        onTriggerScan={handleTriggerScan}
        onTriggerBackup={handleTriggerBackup}
        isBackingUp={isBackingUp}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Container View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {activeTab === 'telemetry' && (
          <RealTimeAnalytics
            metrics={metrics}
            history={history}
            onTriggerScan={handleTriggerScan}
            onExportCsv={() => cloudBackupService.exportCsv(history)}
          />
        )}

        {activeTab === 'hardware' && (
          <HardwareExplorer
            metrics={metrics}
            device={device}
            onTriggerScan={handleTriggerScan}
          />
        )}

        {activeTab === 'cropscan' && (
          <CropLeafScanner
            metrics={metrics}
            onRecordScanToBackup={handleRecordScanToBackup}
            onOpenLiveCamera={() => setIsCameraScanModalOpen(true)}
          />
        )}

        {activeTab === 'multiplatform' && (
          <MultiPlatformSync
            device={device}
            metrics={metrics}
            onOpenPairModal={() => setIsPairModalOpen(true)}
            onTriggerScan={handleTriggerScan}
          />
        )}

        {activeTab === 'cloudvault' && (
          <CloudBackupVault
            metrics={metrics}
            history={history}
            backupHistory={backupHistory}
            onTriggerBackup={handleTriggerBackup}
            isBackingUp={isBackingUp}
          />
        )}
      </main>

      {/* Modals & Drawers */}

      <LiveCameraScanModal
        isOpen={isCameraScanModalOpen}
        onClose={() => setIsCameraScanModalOpen(false)}
        metrics={metrics}
        onAnalysisComplete={handleRecordScanToBackup}
      />

      <BluetoothPairModal
        isOpen={isPairModalOpen}
        onClose={() => setIsPairModalOpen(false)}
        device={device}
        onDeviceUpdated={() => setDevice(bluetoothService.getDevice())}
      />

      <VirtualDeviceController
        isOpen={isVirtualControllerOpen}
        onClose={() => setIsVirtualControllerOpen(false)}
        metrics={metrics}
        device={device}
        onUpdateMetrics={handleUpdateVirtualMetrics}
        onTriggerScan={handleTriggerScan}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-5 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">AGRISATHI</span>
            <span>•</span>
            <span>AI Soil & Crop Scanner (ESP32 + STM32)</span>
            <span>•</span>
            <span className="text-emerald-400">Smart Farming in Your Hands</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Bluetooth 5.2 GATT</span>
            <span>AES-GCM-256 Vault</span>
            <span>5MP Edge AI Vision</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
