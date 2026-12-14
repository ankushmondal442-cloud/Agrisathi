import { SoilCropMetrics, BluetoothDeviceInfo } from '../types/scanner';

export type MetricsListener = (metrics: SoilCropMetrics) => void;
export type DeviceStateListener = (device: BluetoothDeviceInfo) => void;

class BluetoothScannerService {
  private listeners: Set<MetricsListener> = new Set();
  private deviceListeners: Set<DeviceStateListener> = new Set();
  private currentMetrics: SoilCropMetrics;
  private currentDevice: BluetoothDeviceInfo;
  private timer: number | null = null;
  private isScanning: boolean = false;
  private stabilityLock: boolean = true;
  private realBluetoothDevice: any = null;
  private realServer: any = null;

  constructor() {
    this.currentDevice = {
      id: 'ESP32-STM32-SCANNER-01',
      name: 'AgriScan Pro #042',
      model: 'AI Soil & Crop Scanner (ESP32 + STM32)',
      macAddress: 'C4:4F:33:8A:E2:09',
      firmware: 'v2.4.1-ai-soil',
      mcu: 'ESP32-S3 + STM32F4',
      connected: true,
      isVirtual: true,
      batteryPercent: 88,
      batteryVoltage: 3.92,
      charging: false,
      signalStrengthDbm: -58,
      lastSeen: Date.now(),
      servicesDiscovered: [
        '0000180f-0000-1000-8000-00805f9b34fb (Battery)',
        '0000181a-0000-1000-8000-00805f9b34fb (Environmental Sensing)',
        '0000ffe0-0000-1000-8000-00805f9b34fb (Soil NPK & Telemetry RX/TX)',
        '0000ffe2-0000-1000-8000-00805f9b34fb (5MP Camera Trigger)'
      ],
    };

    this.currentMetrics = {
      id: 'reading-' + Date.now(),
      timestamp: Date.now(),
      soilMoisture: 40.0,
      soilTemperature: 21.0,
      soilPH: 6.5,
      electricalConductivity: 1.6,
      nitrogen: 70,
      phosphorus: 45,
      potassium: 170,
      lightIntensity: 50000,
      batteryLevel: 88,
      batteryVoltage: 3.92,
      rssi: -58,
      probeDepthMm: 140, // fully inserted
      gps: {
        lat: 38.5449,
        lng: -121.7405,
        fieldName: 'Valley Plot Alpha',
        zone: 'Sector 4 - Organic Maize',
      },
      soilQualityIndex: 99,
      status: 'Optimal',
      soilType: 'Loam',
      activeAlerts: [],
    };

    this.startVirtualStream();
  }

  public isStabilityLocked(): boolean {
    return this.stabilityLock;
  }

  public setStabilityLock(locked: boolean) {
    this.stabilityLock = locked;
    this.notifyMetrics();
  }

  public setIdealParameters() {
    this.stabilityLock = true;
    this.currentMetrics = {
      ...this.currentMetrics,
      id: 'ideal-' + Date.now(),
      timestamp: Date.now(),
      soilMoisture: 40.0,
      soilTemperature: 21.0,
      soilPH: 6.5,
      electricalConductivity: 1.6,
      nitrogen: 70,
      phosphorus: 45,
      potassium: 170,
      lightIntensity: 50000,
      probeDepthMm: 140,
    };
    this.recomputeHealthStatus();
    this.notifyMetrics();
  }

  public getDevice(): BluetoothDeviceInfo {
    return { ...this.currentDevice };
  }

  public getMetrics(): SoilCropMetrics {
    return { ...this.currentMetrics };
  }

  public subscribeMetrics(listener: MetricsListener): () => void {
    this.listeners.add(listener);
    listener(this.currentMetrics);
    return () => this.listeners.delete(listener);
  }

  public subscribeDevice(listener: DeviceStateListener): () => void {
    this.deviceListeners.add(listener);
    listener(this.currentDevice);
    return () => this.deviceListeners.delete(listener);
  }

  private notifyMetrics() {
    this.listeners.forEach((fn) => fn({ ...this.currentMetrics }));
  }

  private notifyDevice() {
    this.deviceListeners.forEach((fn) => fn({ ...this.currentDevice }));
  }

  public isWebBluetoothSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  public async connectRealDevice(): Promise<boolean> {
    if (!this.isWebBluetoothSupported()) {
      throw new Error('Web Bluetooth API is not supported in this browser environment. Try Chrome/Edge or use the Virtual Scanner Mode.');
    }

    try {
      // Request device with generic soil scanner or all BLE devices with services
      const nav = navigator as any;
      const device = await nav.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service', 0x180f, 0x181a, '0000ffe0-0000-1000-8000-00805f9b34fb'],
      });

      this.realBluetoothDevice = device;
      const server = await device.gatt.connect();
      this.realServer = server;

      this.currentDevice = {
        ...this.currentDevice,
        id: device.id,
        name: device.name || 'AgriScan Hardware',
        connected: true,
        isVirtual: false,
        lastSeen: Date.now(),
      };
      this.notifyDevice();

      device.addEventListener('gattserverdisconnected', () => {
        this.currentDevice.connected = false;
        this.notifyDevice();
      });

      return true;
    } catch (err: any) {
      console.warn('Real Web Bluetooth pairing cancelled or failed:', err);
      throw err;
    }
  }

  public disconnect() {
    if (this.realServer && this.realServer.connected) {
      this.realServer.disconnect();
    }
    this.currentDevice.connected = false;
    this.notifyDevice();
  }

  public reconnectVirtual() {
    this.currentDevice = {
      ...this.currentDevice,
      connected: true,
      isVirtual: true,
      lastSeen: Date.now(),
    };
    this.notifyDevice();
  }

  public triggerManualScan(): SoilCropMetrics {
    // Simulate active scan button press on the 140mm probe
    const updated = this.calculateNextMetrics(true);
    this.currentMetrics = updated;
    this.notifyMetrics();
    return updated;
  }

  public updateManualParams(partial: Partial<SoilCropMetrics>) {
    this.currentMetrics = {
      ...this.currentMetrics,
      ...partial,
      timestamp: Date.now(),
    };
    this.recomputeHealthStatus();
    this.notifyMetrics();
  }

  private startVirtualStream() {
    if (this.timer) clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      if (!this.currentDevice.connected) return;
      this.calculateNextMetrics(false);
      this.notifyMetrics();

      // Subtle battery drain & RSSI jitter
      if (Math.random() < 0.05) {
        this.currentDevice.batteryVoltage = Math.max(3.3, +(this.currentDevice.batteryVoltage - 0.001).toFixed(3));
        this.currentDevice.batteryPercent = Math.max(5, Math.round(((this.currentDevice.batteryVoltage - 3.2) / (4.2 - 3.2)) * 100));
        this.currentDevice.signalStrengthDbm = Math.round(-55 - Math.random() * 12);
        this.currentDevice.lastSeen = Date.now();
        this.notifyDevice();
      }
    }, 2000);
  }

  private calculateNextMetrics(isScanPulse: boolean): SoilCropMetrics {
    if (this.stabilityLock && !isScanPulse) {
      this.currentMetrics = {
        ...this.currentMetrics,
        id: 'sample-' + Date.now(),
        timestamp: Date.now(),
        batteryLevel: this.currentDevice.batteryPercent,
        batteryVoltage: this.currentDevice.batteryVoltage,
        rssi: this.currentDevice.signalStrengthDbm,
      };
      this.recomputeHealthStatus();
      return this.currentMetrics;
    }

    const jitter = (val: number, range: number) => {
      const delta = (Math.random() - 0.5) * range;
      return +(val + delta).toFixed(2);
    };

    // Realistic physical noise on sensor probe electrodes
    let moisture = Math.min(100, Math.max(5, jitter(this.currentMetrics.soilMoisture, isScanPulse ? 0.5 : 0.4)));
    let temp = Math.min(48, Math.max(5, jitter(this.currentMetrics.soilTemperature, isScanPulse ? 0.2 : 0.2)));
    let ph = Math.min(11, Math.max(4, jitter(this.currentMetrics.soilPH, 0.05)));
    let ec = Math.min(5.0, Math.max(0.1, jitter(this.currentMetrics.electricalConductivity, 0.03)));
    let n = Math.round(Math.min(150, Math.max(10, jitter(this.currentMetrics.nitrogen, 1.2))));
    let p = Math.round(Math.min(90, Math.max(5, jitter(this.currentMetrics.phosphorus, 0.8))));
    let k = Math.round(Math.min(320, Math.max(30, jitter(this.currentMetrics.potassium, 2.0))));
    let light = Math.round(Math.min(95000, Math.max(100, jitter(this.currentMetrics.lightIntensity, 250))));

    // If probe depth is partially inserted, readings shift
    const insertionRatio = this.currentMetrics.probeDepthMm / 140;
    if (insertionRatio < 0.5) {
      moisture = Math.max(2, moisture * (insertionRatio + 0.1));
      light = Math.min(85000, light + (1 - insertionRatio) * 30000); // More ambient light reaching shallow probe
    }

    this.currentMetrics = {
      ...this.currentMetrics,
      id: 'sample-' + Date.now(),
      timestamp: Date.now(),
      soilMoisture: moisture,
      soilTemperature: temp,
      soilPH: ph,
      electricalConductivity: ec,
      nitrogen: n,
      phosphorus: p,
      potassium: k,
      lightIntensity: light,
      batteryLevel: this.currentDevice.batteryPercent,
      batteryVoltage: this.currentDevice.batteryVoltage,
      rssi: this.currentDevice.signalStrengthDbm,
    };

    this.recomputeHealthStatus();
    return this.currentMetrics;
  }

  private recomputeHealthStatus() {
    const alerts: string[] = [];
    let score = 100;

    // Moisture ideal for Loam: 25% - 50%
    if (this.currentMetrics.soilMoisture < 22) {
      alerts.push('Low Soil Moisture (<22%): Crop water deficit');
      score -= 25;
    } else if (this.currentMetrics.soilMoisture > 75) {
      alerts.push('Soil Waterlogging (>75%): Risk of root hypoxia');
      score -= 20;
    }

    // pH ideal: 6.0 - 7.2
    if (this.currentMetrics.soilPH < 5.8) {
      alerts.push(`Acidic Soil (pH ${this.currentMetrics.soilPH.toFixed(1)}): Consider agricultural lime`);
      score -= 15;
    } else if (this.currentMetrics.soilPH > 7.8) {
      alerts.push(`Alkaline Soil (pH ${this.currentMetrics.soilPH.toFixed(1)}): Nutrient lockout risk`);
      score -= 15;
    }

    // EC ideal: 0.8 - 2.2 mS/cm
    if (this.currentMetrics.electricalConductivity > 2.8) {
      alerts.push(`High Salinity (EC ${this.currentMetrics.electricalConductivity.toFixed(2)} mS/cm): Flush soil`);
      score -= 20;
    }

    // Nitrogen deficiency
    if (this.currentMetrics.nitrogen < 35) {
      alerts.push(`Nitrogen Deficit (N ${this.currentMetrics.nitrogen} mg/kg): Supplement urea or compost`);
      score -= 15;
    }

    // Temperature bounds
    if (this.currentMetrics.soilTemperature > 34) {
      alerts.push(`High Root Temperature (${this.currentMetrics.soilTemperature.toFixed(1)}°C)`);
      score -= 10;
    }

    this.currentMetrics.soilQualityIndex = Math.max(10, Math.min(99, score));
    this.currentMetrics.activeAlerts = alerts;
    if (score >= 80) {
      this.currentMetrics.status = 'Optimal';
    } else if (score >= 55) {
      this.currentMetrics.status = 'Warning';
    } else {
      this.currentMetrics.status = 'Critical';
    }
  }
}

export const bluetoothService = new BluetoothScannerService();
