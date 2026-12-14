export interface SoilCropMetrics {
  id: string;
  timestamp: number;
  soilMoisture: number; // 0 - 100% volumetric water content
  soilTemperature: number; // °C
  soilPH: number; // 0 - 14 pH scale
  electricalConductivity: number; // EC in mS/cm
  nitrogen: number; // N mg/kg (optimal ~40-100 mg/kg)
  phosphorus: number; // P mg/kg (optimal ~25-60 mg/kg)
  potassium: number; // K mg/kg (optimal ~100-250 mg/kg)
  lightIntensity: number; // Lux at probe tip / ambient
  batteryLevel: number; // 0 - 100%
  batteryVoltage: number; // 3.2 - 4.2V
  rssi: number; // -30 to -95 dBm
  probeDepthMm: number; // 0 - 140 mm
  gps: {
    lat: number;
    lng: number;
    fieldName: string;
    zone: string;
  };
  soilQualityIndex: number; // 0 - 100
  status: 'Optimal' | 'Warning' | 'Critical';
  soilType: 'Loam' | 'Clay' | 'Sandy Loam' | 'Silt';
  activeAlerts: string[];
}

export type PlatformSyncTarget = 'web' | 'android' | 'ios' | 'lora_gateway' | 'cloud_vault';

export interface PlatformSyncStatus {
  platform: PlatformSyncTarget;
  name: string;
  icon: string;
  status: 'connected' | 'syncing' | 'offline';
  lastSyncTimestamp: number;
  packetsSynced: number;
  latencyMs: number;
}

export interface BluetoothDeviceInfo {
  id: string;
  name: string;
  model: string;
  macAddress: string;
  firmware: string;
  mcu: string; // 'ESP32-S3 + STM32F4'
  connected: boolean;
  isVirtual: boolean;
  batteryPercent: number;
  batteryVoltage: number;
  charging: boolean;
  signalStrengthDbm: number;
  lastSeen: number;
  servicesDiscovered: string[];
}

export interface CloudBackupRecord {
  id: string;
  timestamp: number;
  recordCount: number;
  sizeBytes: number;
  checksumSha256: string;
  encryptionAlgo: 'AES-GCM-256';
  storageDestination: 'AgriVault Primary (Frankfurt)' | 'AgriVault Mirror (US-East)' | 'Local Encrypted Cache';
  status: 'synced' | 'pending' | 'failed';
  deviceHardwareId: string;
}

export interface ScientificCompound {
  cid: number;
  name: string;
  formula: string;
  mechanism: string;
  recommendedDose: string;
}

export interface ScientificCitation {
  pmid?: string;
  doi?: string;
  title: string;
  journal: string;
  year: number;
}

export interface LeafColorHealth {
  greenRatio: number; // 0 - 100% healthy chlorophyll green pixels
  yellowRatio: number; // 0 - 100% chlorosis yellow pixels
  brownDarkRatio: number; // 0 - 100% necrotic/blight spots
  paleRatio: number; // 0 - 100% powdery mildew/bleached pixels
}

export interface LeafVisualSignature {
  spatialGrid: number[]; // Flattened 8x8 RGB normalized vector (192 values)
  hsvHistogram: number[]; // Normalized HSV histogram bins (48 values)
  dHash: string; // 64-bit structural difference hash
  colorHealth: LeafColorHealth;
  plantDetected?: boolean;
  vegetationPercent?: number;
  skinTonePercent?: number;
}

export interface LeafDatasetEntry {
  id: string;
  createdAt: number;
  plantName: string;
  scientificBinomial?: string;
  datasetCode?: string;
  isBuiltIn?: boolean;
  condition: string;
  healthStatus: 'HEALTHY' | 'UNHEALTHY';
  notes: string;
  imageDataUrl: string; // Compressed 320px thumbnail for storage & preview
  signature: LeafVisualSignature;
}

export interface DatasetMatchCandidate {
  entry: LeafDatasetEntry;
  similarityScore: number; // 0 - 100%
  colorSimilarity: number; // 0 - 100%
  spatialSimilarity: number; // 0 - 100%
  structureSimilarity: number; // 0 - 100%
  matchConfidence: 'High' | 'Approximate' | 'Low';
}

export interface CropScanAnalysis {
  id: string;
  timestamp: number;
  cropName: string;
  overallVerdict: 'HEALTHY' | 'UNHEALTHY' | 'NO_PLANT_FOUND';
  plantDetected?: boolean;
  leafImageUrl: string;
  healthGrade: 'Healthy' | 'Early Blight' | 'Nitrogen Deficiency Chlorosis' | 'Powdery Mildew' | 'Potassium Scorch' | 'No Plant Found' | string;
  confidenceScore: number; // 0 - 100%
  severity: 'None' | 'Mild' | 'Moderate' | 'Severe';
  visualSymptoms: string[];
  soilCorrelation: string;
  remedyProtocol: string[];
  gpsTag: {
    lat: number;
    lng: number;
    fieldName: string;
  };
  datasetMatch?: DatasetMatchCandidate;
  colorHealth?: LeafColorHealth;
  isNaturalVariegation?: boolean;
  analysisSource?: 'ai-vision' | 'dataset-match' | 'optical-heuristic';
  scientificEvidence?: {
    ncbiTaxId?: number;
    scientificBinomial: string;
    plantFamily: string;
    pathogenName?: string;
    pathogenTaxId?: number;
    pubchemCompounds: ScientificCompound[];
    literatureCitations: ScientificCitation[];
    biochemicalPathway: string;
  };
}

