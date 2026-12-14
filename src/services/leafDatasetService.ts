import {
  LeafDatasetEntry,
  LeafVisualSignature,
  LeafColorHealth,
  DatasetMatchCandidate,
  CropScanAnalysis,
  SoilCropMetrics,
} from '../types/scanner';
import { CROP_PRESETS } from './cropDiagnosisService';
import healthyTomatoLeafImg from '../assets/images/healthy_tomato_leaf_1796735197991.jpg';
import healthyMaizeLeafImg from '../assets/images/healthy_maize_leaf_1796735199181.jpg';
import tomatoEarlyBlightImg from '../assets/images/tomato_early_blight_1796735198483.jpg';
import maizeNitrogenChlorosisImg from '../assets/images/maize_nitrogen_chlorosis_1796735199781.jpg';
import grapePowderyMildewImg from '../assets/images/grape_powdery_mildew_1796735201309.jpg';
import wheatPotassiumScorchImg from '../assets/images/wheat_potassium_scorch_1796735199643.jpg';

const STORAGE_KEY = 'agrisathi_leaf_dataset_v1';
const SEED_FLAG_KEY = 'agrisathi_plant_dataset_seeded_v1';
const USER_SAVED_SEED_FLAG_KEY = 'agrisathi_saved_dataset_v2';

interface BuiltInSpecimenSpec {
  id: string;
  datasetCode: string;
  plantName: string;
  scientificBinomial: string;
  condition: string;
  healthStatus: 'HEALTHY' | 'UNHEALTHY';
  notes: string;
  imageUrl: string;
}

const BUILT_IN_PLANT_HEALTH_DATASET: BuiltInSpecimenSpec[] = [
  {
    id: 'BUILTIN-TOM-HEALTHY',
    datasetCode: 'PV-TOM-HLT-01',
    plantName: 'Tomato',
    scientificBinomial: 'Solanum lycopersicum L.',
    condition: 'Healthy Vigorous Leaf',
    healthStatus: 'HEALTHY',
    notes: 'Optimal chlorophyll density, turgid lamina, zero necrotic lesions or fungal spots.',
    imageUrl: healthyTomatoLeafImg,
  },
  {
    id: 'BUILTIN-MAI-HEALTHY',
    datasetCode: 'PV-MAI-HLT-02',
    plantName: 'Maize / Corn',
    scientificBinomial: 'Zea mays L.',
    condition: 'Healthy Chlorophyll Canopy',
    healthStatus: 'HEALTHY',
    notes: 'Uniform deep-green parallel venation and active nitrogen assimilation.',
    imageUrl: healthyMaizeLeafImg,
  },
  {
    id: 'BUILTIN-TOM-BLIGHT',
    datasetCode: 'PV-TOM-BLT-03',
    plantName: 'Field Tomato',
    scientificBinomial: 'Solanum lycopersicum L.',
    condition: 'Early Blight (Alternaria solani)',
    healthStatus: 'UNHEALTHY',
    notes: 'Concentric dark brown target lesions with yellow chlorotic halos; reduce excess irrigation & apply copper fungicide.',
    imageUrl: tomatoEarlyBlightImg,
  },
  {
    id: 'BUILTIN-MAI-CHLOROSIS',
    datasetCode: 'PV-MAI-NIT-04',
    plantName: 'Maize / Corn',
    scientificBinomial: 'Zea mays L.',
    condition: 'Nitrogen Deficiency Chlorosis',
    healthStatus: 'UNHEALTHY',
    notes: 'V-shaped yellowing progressing from leaf tip along midrib; side-dress Urea or UAN-32 nitrogen.',
    imageUrl: maizeNitrogenChlorosisImg,
  },
  {
    id: 'BUILTIN-GRP-MILDEW',
    datasetCode: 'PV-GRP-PMD-05',
    plantName: 'Wine Grapevine',
    scientificBinomial: 'Vitis vinifera L.',
    condition: 'Powdery Mildew (Erysiphe necator)',
    healthStatus: 'UNHEALTHY',
    notes: 'Superficial white-gray powdery fungal mycelium; apply wettable sulfur or potassium bicarbonate.',
    imageUrl: grapePowderyMildewImg,
  },
  {
    id: 'BUILTIN-WHT-SCORCH',
    datasetCode: 'PV-WHT-KSC-06',
    plantName: 'Winter Wheat',
    scientificBinomial: 'Triticum aestivum L.',
    condition: 'Potassium Scorch (Marginal Burn)',
    healthStatus: 'UNHEALTHY',
    notes: 'Dried brown marginal and leaf-tip necrosis from K+ deficit; apply MOP or potassium sulfate.',
    imageUrl: wheatPotassiumScorchImg,
  },
];

interface UserPresetSpecimenSpec {
  id: string;
  plantName: string;
  scientificBinomial: string;
  condition: string;
  healthStatus: 'HEALTHY' | 'UNHEALTHY';
  notes: string;
  imageUrl: string;
}

const USER_SAVED_PLANT_SPECIMENS: UserPresetSpecimenSpec[] = [
  {
    id: 'USER-SAVED-GOOD-1',
    plantName: 'Marble Queen Pothos',
    scientificBinomial: "Epipremnum aureum 'Marble Queen'",
    condition: 'Healthy plant',
    healthStatus: 'HEALTHY',
    notes: 'Healthy plant — variegated foliage with crisp cream-white and emerald green marbling, strong turgor, and intact margins.',
    imageUrl: '/assets/aistudio/good1_b89ec6e8.jpeg',
  },
  {
    id: 'USER-SAVED-GOOD-2',
    plantName: 'Marble Queen Pothos',
    scientificBinomial: "Epipremnum aureum 'Marble Queen'",
    condition: 'Healthy plant',
    healthStatus: 'HEALTHY',
    notes: 'Healthy plant — variegated leaves under shaded lighting with firm lamina and zero disease or chlorosis.',
    imageUrl: '/assets/aistudio/good2_cc582e72.jpeg',
  },
  {
    id: 'USER-SAVED-GOOD-3',
    plantName: 'Marble Queen Pothos',
    scientificBinomial: "Epipremnum aureum 'Marble Queen'",
    condition: 'Healthy plant',
    healthStatus: 'HEALTHY',
    notes: 'Healthy plant — close-up variegated foliage with clean marbling and zero necrotic spots.',
    imageUrl: '/assets/aistudio/good3_d1c1adcf.jpeg',
  },
  {
    id: 'USER-SAVED-BAD-1',
    plantName: 'Marble Queen Pothos',
    scientificBinomial: "Epipremnum aureum 'Marble Queen'",
    condition: 'Unhealthy plant (Chlorosis & Necrotic Rot)',
    healthStatus: 'UNHEALTHY',
    notes: 'Unhealthy plant — yellowing chlorotic leaf with brown necrotic tip and margin rot; prune affected leaf and check root drainage.',
    imageUrl: '/assets/aistudio/bad1_731f59d7.jpeg',
  },
];

type DatasetListener = (entries: LeafDatasetEntry[]) => void;

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (d !== 0) {
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return [h * 360, s * 100, v * 100];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load leaf image for visual signature extraction.'));
    img.src = src;
  });
}

export async function compressLeafImage(src: string, maxDim = 320, quality = 0.76): Promise<string> {
  const img = await loadImage(src);
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

async function detectHumanFaceViaBrowserApi(img: HTMLImageElement): Promise<boolean> {
  try {
    const FaceDetectorCtor = (window as unknown as { FaceDetector?: new (opts?: { fastMode?: boolean; maxDetectedFaces?: number }) => { detect: (image: HTMLImageElement) => Promise<unknown[]> } }).FaceDetector;
    if (!FaceDetectorCtor) return false;
    const detector = new FaceDetectorCtor({ fastMode: true, maxDetectedFaces: 3 });
    const faces = await detector.detect(img);
    return Array.isArray(faces) && faces.length > 0;
  } catch {
    return false;
  }
}

export async function extractVisualSignature(src: string): Promise<LeafVisualSignature> {
  const img = await loadImage(src);
  const faceApiDetected = await detectHumanFaceViaBrowserApi(img);

  // 1. 64x64 sampling for HSV Histogram, Center Reticle ROI & Color Health
  const sampleSize = 64;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  const hueBins = 12;
  const satSubBins = 4;
  const hsvHistogram = new Array<number>(hueBins * satSubBins).fill(0);

  let greenCount = 0;
  let yellowCount = 0;
  let brownDarkCount = 0;
  let paleCount = 0;
  let exgCount = 0;
  let skinToneCount = 0;

  // Center reticle ROI (inner 62.5% width x 62.5% height: coords 12..51)
  let centerTotal = 0;
  let centerGreenCount = 0;
  let centerYellowCount = 0;
  let centerBrownCount = 0;
  let centerPaleCount = 0;
  let centerExgCount = 0;
  let centerSkinCount = 0;

  const totalPixels = sampleSize * sampleSize;

  for (let py = 0; py < sampleSize; py++) {
    for (let px = 0; px < sampleSize; px++) {
      const i = (py * sampleSize + px) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const [h, s, v] = rgbToHsv(r, g, b);

      const inCenterRoi = px >= 12 && px < 52 && py >= 12 && py < 52;
      if (inCenterRoi) centerTotal++;

      const hIdx = Math.min(hueBins - 1, Math.floor((h / 360) * hueBins));
      const sIdx = Math.min(satSubBins - 1, Math.floor((s / 100) * satSubBins));
      hsvHistogram[hIdx * satSubBins + sIdx] += 1;

      // Strict Excess Green Index: green channel MUST exceed both red and blue (rejects beige walls & skin)
      const isStrictExg = 2 * g - r - b >= 20 && g > r + 3 && g > b + 4 && v >= 15;
      if (isStrictExg) {
        exgCount++;
        if (inCenterRoi) centerExgCount++;
      }

      // Multi-tone human skin / face detection (strictly flesh hues h <= 33 or >= 338 so golden-yellow chlorotic leaves are never counted as skin)
      const yLuma = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

      const isSkinHue = h <= 33 || h >= 338;
      const isYCbCrSkin =
        isSkinHue &&
        cr >= 134 &&
        cr <= 176 &&
        cb >= 77 &&
        cb <= 129 &&
        yLuma >= 36 &&
        r >= g + 4 &&
        r > b + 8 &&
        g - b <= (r - g) * 1.45;
      const isRgbSkin =
        isSkinHue &&
        r > 70 &&
        g > 35 &&
        b > 20 &&
        r - g >= 8 &&
        r > b + 12 &&
        g - b <= (r - g) * 1.45 &&
        Math.max(r, g, b) - Math.min(r, g, b) >= 12;

      if (isYCbCrSkin || isRgbSkin) {
        skinToneCount++;
        if (inCenterRoi) centerSkinCount++;
      }

      // Classify leaf physiological color bands (check chlorophyll green BEFORE dark shadow, and ignore neutral walls/shadows)
      if (h >= 58 && h <= 162 && s >= 14 && v >= 12 && g >= r && g > b + 3) {
        greenCount++;
        if (inCenterRoi) centerGreenCount++;
      } else if (h >= 36 && h < 58 && s >= 30 && v >= 32 && r > g - 4) {
        yellowCount++;
        if (inCenterRoi) centerYellowCount++;
      } else if (
        (h >= 6 && h < 36 && s >= 26 && v >= 16 && v < 62 && r > g + 6) ||
        (v >= 10 && v < 18 && s >= 28 && r > g + 4)
      ) {
        brownDarkCount++;
        if (inCenterRoi) centerBrownCount++;
      } else if (s >= 8 && s < 22 && v >= 68 && v <= 89 && g >= r - 6 && g >= b - 4) {
        paleCount++;
        if (inCenterRoi) centerPaleCount++;
      }
    }
  }

  // Normalize HSV histogram
  for (let i = 0; i < hsvHistogram.length; i++) {
    hsvHistogram[i] = Number((hsvHistogram[i] / totalPixels).toFixed(5));
  }

  const greenAllPct = (greenCount / totalPixels) * 100;
  const yellowAllPct = (yellowCount / totalPixels) * 100;
  const exgAllPct = (exgCount / totalPixels) * 100;
  const skinAllPct = (skinToneCount / totalPixels) * 100;

  const safeCenterTotal = Math.max(1, centerTotal);
  const centerGreenPct = (centerGreenCount / safeCenterTotal) * 100;
  const centerYellowPct = (centerYellowCount / safeCenterTotal) * 100;
  const centerBrownPct = (centerBrownCount / safeCenterTotal) * 100;
  const centerExgPct = (centerExgCount / safeCenterTotal) * 100;
  const centerSkinPct = (centerSkinCount / safeCenterTotal) * 100;

  const dominatedByFaceOrSkin =
    faceApiDetected ||
    (centerSkinPct >= 12 && centerGreenPct < 22 && centerYellowPct < 20) ||
    (skinAllPct >= 18 && greenAllPct < 20 && yellowAllPct < 20) ||
    (centerSkinPct >= 8 && skinAllPct >= 12 && centerGreenPct < 12 && centerYellowPct < 16);

  const hasBotanicalGreen =
    ((greenAllPct >= 10 || exgAllPct >= 10) && (centerGreenPct >= 7 || centerExgPct >= 7)) ||
    centerGreenPct >= 22 ||
    centerExgPct >= 18;
  const hasChloroticFoliage =
    (greenAllPct >= 6 &&
      centerGreenPct >= 5 &&
      greenAllPct + yellowAllPct >= 20 &&
      centerSkinPct < 14) ||
    (centerYellowPct >= 22 &&
      yellowAllPct >= 14 &&
      centerSkinPct < 20 &&
      (centerGreenPct >= 1 || greenAllPct >= 1.5 || centerBrownPct >= 4));

  const plantDetected = !dominatedByFaceOrSkin && (hasBotanicalGreen || hasChloroticFoliage);

  const centerLeafPixels = centerGreenCount + centerYellowCount + centerBrownCount + centerPaleCount;
  const useCenterForHealth = centerLeafPixels >= 40;
  const gVal = useCenterForHealth ? centerGreenCount : greenCount;
  const yVal = useCenterForHealth ? centerYellowCount : yellowCount;
  const bVal = useCenterForHealth ? centerBrownCount : brownDarkCount;
  const pVal = useCenterForHealth ? centerPaleCount : paleCount;

  const activeLeafPixels = Math.max(1, gVal + yVal + bVal + pVal);
  const colorHealth: LeafColorHealth = {
    greenRatio: Math.round((gVal / activeLeafPixels) * 100),
    yellowRatio: Math.round((yVal / activeLeafPixels) * 100),
    brownDarkRatio: Math.round((bVal / activeLeafPixels) * 100),
    paleRatio: Math.round((pVal / activeLeafPixels) * 100),
  };

  // 2. 8x8 Spatial Grid RGB vector
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = 8;
  gridCanvas.height = 8;
  const gridCtx = gridCanvas.getContext('2d');
  const spatialGrid: number[] = [];
  if (gridCtx) {
    gridCtx.drawImage(img, 0, 0, 8, 8);
    const gridData = gridCtx.getImageData(0, 0, 8, 8).data;
    for (let i = 0; i < gridData.length; i += 4) {
      spatialGrid.push(
        Number((gridData[i] / 255).toFixed(4)),
        Number((gridData[i + 1] / 255).toFixed(4)),
        Number((gridData[i + 2] / 255).toFixed(4))
      );
    }
  }

  // 3. 9x8 Grayscale dHash (64-bit structural gradient hash)
  const hashCanvas = document.createElement('canvas');
  hashCanvas.width = 9;
  hashCanvas.height = 8;
  const hashCtx = hashCanvas.getContext('2d');
  let dHash = '';
  if (hashCtx) {
    hashCtx.drawImage(img, 0, 0, 9, 8);
    const hData = hashCtx.getImageData(0, 0, 9, 8).data;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const idxL = (y * 9 + x) * 4;
        const idxR = (y * 9 + x + 1) * 4;
        const lumL = 0.299 * hData[idxL] + 0.587 * hData[idxL + 1] + 0.114 * hData[idxL + 2];
        const lumR = 0.299 * hData[idxR] + 0.587 * hData[idxR + 1] + 0.114 * hData[idxR + 2];
        dHash += lumL > lumR ? '1' : '0';
      }
    }
  }

  return {
    spatialGrid,
    hsvHistogram,
    dHash,
    colorHealth,
    plantDetected,
    vegetationPercent: Math.round(Math.max(greenAllPct, exgAllPct)),
    skinTonePercent: Math.round(Math.max(skinAllPct, centerSkinPct)),
  };
}

function bhattacharyyaSimilarity(histA: number[], histB: number[]): number {
  const len = Math.min(histA.length, histB.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += Math.sqrt(Math.max(0, histA[i] * histB[i]));
  }
  return Math.min(1, Math.max(0, sum));
}

function cosineSimilarity(vecA: number[], vecB: number[]): number {
  const len = Math.min(vecA.length, vecB.length);
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < len; i++) {
    dot += vecA[i] * vecB[i];
    magA += vecA[i] * vecA[i];
    magB += vecB[i] * vecB[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return Math.min(1, Math.max(0, dot / (Math.sqrt(magA) * Math.sqrt(magB))));
}

function hammingSimilarity(hashA: string, hashB: string): number {
  if (!hashA || !hashB || hashA.length !== hashB.length) return 0.5;
  let same = 0;
  for (let i = 0; i < hashA.length; i++) {
    if (hashA[i] === hashB[i]) same++;
  }
  return same / hashA.length;
}

export function computeSignatureSimilarity(
  scanSig: LeafVisualSignature,
  refSig: LeafVisualSignature
): { total: number; color: number; spatial: number; structure: number } {
  const histSim = bhattacharyyaSimilarity(scanSig.hsvHistogram, refSig.hsvHistogram);

  // Also compare physiological colorHealth ratios (green vs yellow vs brown/dark vs pale)
  const chA = scanSig.colorHealth;
  const chB = refSig.colorHealth;
  const ratioDist =
    (Math.abs(chA.greenRatio - chB.greenRatio) +
      Math.abs(chA.yellowRatio - chB.yellowRatio) +
      Math.abs(chA.brownDarkRatio - chB.brownDarkRatio) +
      Math.abs(chA.paleRatio - chB.paleRatio)) /
    200;
  const healthRatioSim = Math.max(0, 1 - ratioDist);

  const colorSim = histSim * 0.65 + healthRatioSim * 0.35;
  const spatialSim = cosineSimilarity(scanSig.spatialGrid, refSig.spatialGrid);
  const structSim = hammingSimilarity(scanSig.dHash, refSig.dHash);

  // Weighted fusion tuned for approximate plant/leaf condition matching
  const total = colorSim * 0.52 + spatialSim * 0.30 + structSim * 0.18;

  return {
    total: Math.round(total * 100),
    color: Math.round(colorSim * 100),
    spatial: Math.round(spatialSim * 100),
    structure: Math.round(structSim * 100),
  };
}

class LeafDatasetService {
  private entries: LeafDatasetEntry[] = [];
  private listeners: Set<DatasetListener> = new Set();
  private seedPromise: Promise<void> | null = null;

  constructor() {
    this.load();
    this.ensureSeeded();
  }

  private load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Re-bind built-in specimen image URLs to current asset bundle paths
          const builtInImageById = new Map(BUILT_IN_PLANT_HEALTH_DATASET.map((s) => [s.id, s.imageUrl]));
          this.entries = parsed.map((entry: LeafDatasetEntry) =>
            entry.isBuiltIn && builtInImageById.has(entry.id)
              ? { ...entry, imageDataUrl: builtInImageById.get(entry.id)! }
              : entry
          );
        }
      }
    } catch (e) {
      console.warn('Could not load leaf dataset from localStorage:', e);
    }
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
    } catch (e) {
      console.warn('Could not persist leaf dataset to localStorage:', e);
    }
  }

  private notify() {
    const snapshot = [...this.entries];
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public ensureSeeded(): Promise<void> {
    if (this.seedPromise) return this.seedPromise;
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return Promise.resolve();
    }

    const alreadySeededBuiltIn = localStorage.getItem(SEED_FLAG_KEY) === 'true';
    const hasAnyBuiltIn = this.entries.some((e) => e.isBuiltIn);
    const alreadySeededUserSaved = localStorage.getItem(USER_SAVED_SEED_FLAG_KEY) === 'true';
    const needsBuiltIn = !alreadySeededBuiltIn || !hasAnyBuiltIn;
    const needsUserSaved = !alreadySeededUserSaved;

    if (!needsBuiltIn && !needsUserSaved) {
      return Promise.resolve();
    }

    this.seedPromise = this.seedMissingEntries(needsBuiltIn, needsUserSaved);
    return this.seedPromise;
  }

  private async seedMissingEntries(seedBuiltIn: boolean, seedUserSaved: boolean): Promise<void> {
    try {
      const existingIds = new Set(this.entries.map((e) => e.id));
      const newBuiltIns: LeafDatasetEntry[] = [];
      const newUserSaved: LeafDatasetEntry[] = [];

      if (seedBuiltIn) {
        for (const spec of BUILT_IN_PLANT_HEALTH_DATASET) {
          if (existingIds.has(spec.id)) continue;
          try {
            const signature = await extractVisualSignature(spec.imageUrl);
            newBuiltIns.push({
              id: spec.id,
              createdAt: Date.now(),
              plantName: spec.plantName,
              scientificBinomial: spec.scientificBinomial,
              datasetCode: spec.datasetCode,
              isBuiltIn: true,
              condition: spec.condition,
              healthStatus: spec.healthStatus,
              notes: spec.notes,
              imageDataUrl: spec.imageUrl,
              signature,
            });
          } catch (err) {
            console.warn(`Failed indexing built-in specimen ${spec.id}:`, err);
          }
        }
        localStorage.setItem(SEED_FLAG_KEY, 'true');
      }

      if (seedUserSaved) {
        let userSeedFailures = 0;
        const updatedExisting = [...this.entries];

        for (const spec of USER_SAVED_PLANT_SPECIMENS) {
          const existingIdx = updatedExisting.findIndex((e) => e.id === spec.id);
          if (existingIdx >= 0) {
            updatedExisting[existingIdx] = {
              ...updatedExisting[existingIdx],
              plantName: spec.plantName,
              scientificBinomial: spec.scientificBinomial,
              condition: spec.condition,
              healthStatus: spec.healthStatus,
              notes: spec.notes,
              imageDataUrl: spec.imageUrl,
            };
            continue;
          }
          try {
            const signature = await extractVisualSignature(spec.imageUrl);
            newUserSaved.push({
              id: spec.id,
              createdAt: Date.now(),
              plantName: spec.plantName,
              scientificBinomial: spec.scientificBinomial,
              isBuiltIn: false,
              condition: spec.condition,
              healthStatus: spec.healthStatus,
              notes: spec.notes,
              imageDataUrl: spec.imageUrl,
              signature,
            });
          } catch (err) {
            userSeedFailures++;
            console.warn(`Failed indexing saved specimen ${spec.id}:`, err);
          }
        }

        this.entries = updatedExisting;
        if (userSeedFailures === 0) {
          localStorage.setItem(USER_SAVED_SEED_FLAG_KEY, 'true');
        }
      }

      if (newBuiltIns.length > 0 || newUserSaved.length > 0 || seedUserSaved) {
        const customEntries = this.entries.filter((e) => !e.isBuiltIn);
        const existingBuiltIns = this.entries.filter((e) => e.isBuiltIn);
        this.entries = [...newUserSaved, ...customEntries, ...existingBuiltIns, ...newBuiltIns];
        this.save();
        this.notify();
      }
    } finally {
      this.seedPromise = null;
    }
  }

  public async restoreBuiltInDataset(): Promise<void> {
    localStorage.removeItem(SEED_FLAG_KEY);
    // Remove stale built-ins and re-index all 6 cleanly alongside user's custom entries
    this.entries = this.entries.filter((e) => !e.isBuiltIn);
    this.seedPromise = this.seedMissingEntries(true, false);
    await this.seedPromise;
  }

  public subscribe(listener: DatasetListener): () => void {
    this.listeners.add(listener);
    listener([...this.entries]);
    return () => this.listeners.delete(listener);
  }

  public getEntries(): LeafDatasetEntry[] {
    return [...this.entries];
  }

  public async addOrUpdateEntry(params: {
    id?: string;
    plantName: string;
    condition: string;
    healthStatus: 'HEALTHY' | 'UNHEALTHY';
    notes: string;
    rawImageDataUrl: string;
  }): Promise<LeafDatasetEntry> {
    const compressedUrl = await compressLeafImage(params.rawImageDataUrl, 320);
    const signature = await extractVisualSignature(compressedUrl);

    const entry: LeafDatasetEntry = {
      id: params.id || `LEAF-REF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: Date.now(),
      plantName: params.plantName.trim() || 'Leaf Specimen',
      condition: params.condition.trim() || (params.healthStatus === 'HEALTHY' ? 'Healthy' : 'Leaf Pathology'),
      healthStatus: params.healthStatus,
      notes: params.notes.trim(),
      imageDataUrl: compressedUrl,
      signature,
    };

    const existingIdx = this.entries.findIndex((e) => e.id === entry.id);
    if (existingIdx >= 0) {
      this.entries[existingIdx] = entry;
    } else {
      this.entries.unshift(entry);
    }

    this.save();
    this.notify();
    return entry;
  }

  public removeEntry(id: string) {
    this.entries = this.entries.filter((e) => e.id !== id);
    this.save();
    this.notify();
  }

  public clearAll() {
    this.entries = [];
    this.save();
    this.notify();
  }

  public async matchImage(rawImageUrl: string): Promise<{
    scanSignature: LeafVisualSignature;
    candidates: DatasetMatchCandidate[];
    bestMatch: DatasetMatchCandidate | null;
  }> {
    await this.ensureSeeded();
    const scanSignature = await extractVisualSignature(rawImageUrl);

    if (this.entries.length === 0) {
      return { scanSignature, candidates: [], bestMatch: null };
    }

    const candidates: DatasetMatchCandidate[] = this.entries
      .map((entry) => {
        const sim = computeSignatureSimilarity(scanSignature, entry.signature);
        const matchConfidence: DatasetMatchCandidate['matchConfidence'] =
          sim.total >= 78 ? 'High' : sim.total >= 55 ? 'Approximate' : 'Low';
        return {
          entry,
          similarityScore: sim.total,
          colorSimilarity: sim.color,
          spatialSimilarity: sim.spatial,
          structureSimilarity: sim.structure,
          matchConfidence,
        };
      })
      .sort((a, b) => b.similarityScore - a.similarityScore);

    return {
      scanSignature,
      candidates,
      bestMatch: candidates[0] || null,
    };
  }

  public async diagnoseScannedImage(
    rawImageUrl: string,
    soilMetrics: SoilCropMetrics
  ): Promise<CropScanAnalysis> {
    await this.ensureSeeded();
    const visionDataUrl = await compressLeafImage(rawImageUrl, 512, 0.74);
    const { candidates, bestMatch, scanSignature } = await this.matchImage(visionDataUrl);

    const ch = scanSignature.colorHealth;

    // Look for a strong custom user-saved match (never let generic built-in crop presets override AI Vision)
    const bestCustomMatch =
      candidates.find((c) => !c.entry.isBuiltIn && c.similarityScore >= 72) || null;

    const response = await fetch('/api/analyze-leaf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageDataUrl: visionDataUrl,
        soilMetrics: {
          soilMoisture: soilMetrics.soilMoisture,
          soilTemperature: soilMetrics.soilTemperature,
          soilPH: soilMetrics.soilPH,
          electricalConductivity: soilMetrics.electricalConductivity,
          nitrogen: soilMetrics.nitrogen,
          phosphorus: soilMetrics.phosphorus,
          potassium: soilMetrics.potassium,
          lightIntensity: soilMetrics.lightIntensity,
        },
        customReferenceHint: bestCustomMatch
          ? {
              plantName: bestCustomMatch.entry.plantName,
              condition: bestCustomMatch.entry.condition,
              healthStatus: bestCustomMatch.entry.healthStatus,
              similarityScore: bestCustomMatch.similarityScore,
            }
          : null,
      }),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        payload?.error || `Leaf Vision API request failed with status ${response.status}.`
      );
    }

    const rawVerdict = String(payload?.overallVerdict || '').toUpperCase();
    const overallVerdict: CropScanAnalysis['overallVerdict'] =
      rawVerdict === 'HEALTHY'
        ? 'HEALTHY'
        : rawVerdict === 'NO_PLANT_FOUND' || payload?.plantDetected === false
        ? 'NO_PLANT_FOUND'
        : 'UNHEALTHY';

    const isHealthy = overallVerdict === 'HEALTHY';
    const isNoPlant = overallVerdict === 'NO_PLANT_FOUND';
    const confidenceScore = Math.min(
      99,
      Math.max(50, Math.round(Number(payload?.confidenceScore) || (isHealthy ? 94 : 90)))
    );

    if (isNoPlant) {
      return {
        id: 'NO-PLANT-' + Date.now(),
        timestamp: Date.now(),
        cropName: String(payload?.cropName || 'No Plant / Leaf Detected'),
        overallVerdict: 'NO_PLANT_FOUND',
        plantDetected: false,
        leafImageUrl: rawImageUrl,
        healthGrade: String(payload?.healthGrade || 'No Plant Found'),
        confidenceScore,
        severity: 'None',
        analysisSource: 'ai-vision',
        visualSymptoms:
          Array.isArray(payload?.visualSymptoms) && payload.visualSymptoms.length > 0
            ? payload.visualSymptoms.map(String)
            : [
                'Subject does not match any leaf, plant canopy, or agricultural crop structure.',
                'Disease diagnosis skipped for non-botanical objects.',
              ],
        soilCorrelation: String(
          payload?.soilCorrelation ||
            'Optical AI detected a non-plant subject. Soil probe cross-correlation only runs on confirmed plant foliage.'
        ),
        remedyProtocol:
          Array.isArray(payload?.remedyProtocol) && payload.remedyProtocol.length > 0
            ? payload.remedyProtocol.map(String)
            : [
                'Aim the camera directly at a plant leaf, stem, or crop canopy inside the targeting reticle.',
                'Capture again or upload a clear photo of a leaf to check plant health.',
              ],
        gpsTag: {
          lat: soilMetrics.gps.lat,
          lng: soilMetrics.gps.lng,
          fieldName: soilMetrics.gps.fieldName,
        },
        colorHealth: ch,
      };
    }

    const healthGrade = String(
      payload?.healthGrade || (isHealthy ? 'Healthy Foliage' : 'Foliar Stress Detected')
    );
    const cropName = String(payload?.cropName || 'Scanned Plant Specimen');
    const isNaturalVariegation = Boolean(payload?.isNaturalVariegation);

    // Match verified scientific compound/literature dossier only when the crop or pathology matches a known preset
    const gradeLower = healthGrade.toLowerCase();
    const cropLower = cropName.toLowerCase();
    const matchedSciPreset = CROP_PRESETS.find((p) => {
      if (isHealthy) {
        return p.condition === 'Healthy' && cropLower.includes(p.cropName.toLowerCase());
      }
      if (gradeLower.includes('early blight') || gradeLower.includes('alternaria')) {
        return p.id === 'tomato-blight';
      }
      if (gradeLower.includes('nitrogen') || gradeLower.includes('chlorosis')) {
        return p.id === 'maize-chlorosis';
      }
      if (gradeLower.includes('powdery mildew') || gradeLower.includes('erysiphe')) {
        return p.id === 'grape-mildew';
      }
      if (gradeLower.includes('potassium') || gradeLower.includes('scorch')) {
        return p.id === 'wheat-k-scorch';
      }
      return false;
    });

    const severityRaw = String(payload?.severity || 'None');
    const severity: CropScanAnalysis['severity'] = isHealthy
      ? 'None'
      : severityRaw === 'Severe' || severityRaw === 'Moderate' || severityRaw === 'Mild'
      ? severityRaw
      : 'Mild';

    // Only surface a dataset match card if it's a strong custom match or agrees with the AI Vision verdict
    const alignedDatasetMatch =
      bestCustomMatch && bestCustomMatch.entry.healthStatus === overallVerdict
        ? bestCustomMatch
        : bestMatch &&
          bestMatch.similarityScore >= 60 &&
          bestMatch.entry.healthStatus === overallVerdict
        ? bestMatch
        : undefined;

    const pathogenName = String(payload?.pathogenName || '').trim();
    const scientificBinomial = String(
      payload?.scientificBinomial || matchedSciPreset?.scientificEvidence.scientificBinomial || ''
    ).trim();
    const plantFamily = String(
      payload?.plantFamily || matchedSciPreset?.scientificEvidence.plantFamily || ''
    ).trim();
    const biochemicalPathway = String(
      payload?.biochemicalPathway || matchedSciPreset?.scientificEvidence.biochemicalPathway || ''
    ).trim();

    return {
      id: 'AI-SCAN-' + Date.now(),
      timestamp: Date.now(),
      cropName,
      overallVerdict,
      plantDetected: true,
      leafImageUrl: rawImageUrl,
      healthGrade,
      confidenceScore,
      severity,
      isNaturalVariegation,
      analysisSource: 'ai-vision',
      visualSymptoms:
        Array.isArray(payload?.visualSymptoms) && payload.visualSymptoms.length > 0
          ? payload.visualSymptoms.map(String)
          : isHealthy
          ? ['Healthy foliar turgor and intact chlorophyll regions detected']
          : ['Visible foliar stress or tissue damage detected'],
      soilCorrelation: String(
        payload?.soilCorrelation ||
          `Probe telemetry: Moisture ${soilMetrics.soilMoisture.toFixed(1)}%, pH ${soilMetrics.soilPH.toFixed(2)}, Nitrogen ${soilMetrics.nitrogen} mg/kg, EC ${soilMetrics.electricalConductivity.toFixed(2)} mS/cm.`
      ),
      remedyProtocol:
        Array.isArray(payload?.remedyProtocol) && payload.remedyProtocol.length > 0
          ? payload.remedyProtocol.map(String)
          : ['Continue routine monitoring and balanced watering schedule'],
      gpsTag: {
        lat: soilMetrics.gps.lat,
        lng: soilMetrics.gps.lng,
        fieldName: soilMetrics.gps.fieldName,
      },
      datasetMatch: alignedDatasetMatch,
      colorHealth: ch,
      scientificEvidence:
        scientificBinomial || biochemicalPathway
          ? {
              ncbiTaxId: matchedSciPreset?.scientificEvidence.ncbiTaxId,
              scientificBinomial: scientificBinomial || cropName,
              plantFamily: plantFamily || 'Botanical Specimen',
              pathogenName: pathogenName || matchedSciPreset?.scientificEvidence.pathogenName,
              pathogenTaxId: matchedSciPreset?.scientificEvidence.pathogenTaxId,
              pubchemCompounds: matchedSciPreset?.scientificEvidence.pubchemCompounds || [],
              literatureCitations: matchedSciPreset?.scientificEvidence.literatureCitations || [],
              biochemicalPathway:
                biochemicalPathway ||
                'Active photosynthetic assimilation across intact chlorophyll mesophyll tissue.',
            }
          : undefined,
    };
  }
}

export const leafDatasetService = new LeafDatasetService();
