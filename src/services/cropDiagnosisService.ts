import { CropScanAnalysis, SoilCropMetrics, ScientificCompound, ScientificCitation } from '../types/scanner';

export interface CropSpecimenPreset {
  id: string;
  cropName: string;
  imageThumbnail: string;
  title: string;
  condition: 'Healthy' | 'Early Blight' | 'Nitrogen Deficiency Chlorosis' | 'Powdery Mildew' | 'Potassium Scorch';
  symptoms: string[];
  correlatedDeficiency: string;
  recommendedTreatment: string[];
  scientificEvidence: {
    ncbiTaxId: number;
    scientificBinomial: string;
    plantFamily: string;
    pathogenName?: string;
    pathogenTaxId?: number;
    pubchemCompounds: ScientificCompound[];
    literatureCitations: ScientificCitation[];
    biochemicalPathway: string;
  };
}

export const CROP_PRESETS: CropSpecimenPreset[] = [
  {
    id: 'maize-chlorosis',
    cropName: 'Maize / Corn',
    imageThumbnail: '🌽',
    title: 'V-Shaped Yellowing (Nitrogen Chlorosis)',
    condition: 'Nitrogen Deficiency Chlorosis',
    symptoms: [
      'Yellowing along midrib starting from leaf tip down the V-pattern',
      'Lower leaves showing premature chlorophyll degradation',
      'Stunted stalk elongation and reduced chlorophyll reflectance',
    ],
    correlatedDeficiency: 'Soil Nitrogen sensor reads below 35 mg/kg threshold (Directly linked to EC/NPK probe electrode)',
    recommendedTreatment: [
      'Apply side-dress application of UAN-32 or urea at 45 kg N/ha',
      'Verify probe root zone moisture before application to avoid leaching',
      'Re-scan leaf canopy in 7 days to verify greening index',
    ],
    scientificEvidence: {
      ncbiTaxId: 4577, // Zea mays
      scientificBinomial: 'Zea mays L.',
      plantFamily: 'Poaceae (Gramineae)',
      pubchemCompounds: [
        {
          cid: 1176,
          name: 'Urea (Carbamide)',
          formula: 'CH4N2O',
          mechanism: 'Rapidly hydrolysed by soil urease to ammonium (NH4+) and bicarbonate, replenishing nitrogen pools',
          recommendedDose: '40 - 50 kg N/ha side-dress with irrigation',
        },
        {
          cid: 222,
          name: 'Ammonium Nitrate',
          formula: 'NH4NO3',
          mechanism: 'Provides both immediate nitrate (NO3-) and gradual ammonium (NH4+) cation assimilation',
          recommendedDose: '30 kg N/ha liquid UAN spray',
        },
      ],
      literatureCitations: [
        {
          pmid: '31574768',
          doi: '10.1093/jxb/erz439',
          title: 'Nitrogen use efficiency in maize: physiological and molecular aspects of nitrate transporter NRT1.1',
          journal: 'Journal of Experimental Botany',
          year: 2020,
        },
        {
          pmid: '28676231',
          doi: '10.3389/fpls.2017.01185',
          title: 'Remote sensing of crop canopy nitrogen status via multispectral chlorophyll fluorescence',
          journal: 'Frontiers in Plant Science',
          year: 2017,
        },
      ],
      biochemicalPathway: 'Nitrate assimilation pathway (NRT1/NRT2 transporters -> Nitrate Reductase [NR] -> Nitrite Reductase [NiR] -> GS/GOGAT cycle for glutamine biosynthesis). Chlorosis occurs when leaf amino acid pool drops below critical threshold.',
    },
  },
  {
    id: 'tomato-blight',
    cropName: 'Field Tomato',
    imageThumbnail: '🍅',
    title: 'Alternaria solani (Early Blight Lesions)',
    condition: 'Early Blight',
    symptoms: [
      'Concentric target-like rings with dark brown borders on older foliage',
      'Yellow chlorotic halos surrounding necrotic spots',
      'High humidity microclimate near lower canopy',
    ],
    correlatedDeficiency: 'Excess soil moisture (>68%) combined with canopy humidity detected by tip light/temp sensor',
    recommendedTreatment: [
      'Reduce drip irrigation duration to lower root zone moisture below 55%',
      'Apply bio-fungicide (Bacillus subtilis) or copper hydroxide spray',
      'Prune diseased bottom leaves to increase airflow around probe scanning zone',
    ],
    scientificEvidence: {
      ncbiTaxId: 4081, // Solanum lycopersicum
      scientificBinomial: 'Solanum lycopersicum L.',
      plantFamily: 'Solanaceae',
      pathogenName: 'Alternaria solani Sorauer',
      pathogenTaxId: 48559,
      pubchemCompounds: [
        {
          cid: 62650,
          name: 'Copper(II) Hydroxide',
          formula: 'Cu(OH)2',
          mechanism: 'Denatures pathogen surface fungal enzymes and disrupts conidial germ tube elongation',
          recommendedDose: '2.5 g/L protective foliar suspension',
        },
        {
          cid: 3034285,
          name: 'Azoxystrobin (QoI Strobilurin)',
          formula: 'C22H17N3O5',
          mechanism: 'Inhibits fungal mitochondrial respiration by binding to cytochrome b (Complex III)',
          recommendedDose: '0.2 - 0.25 L/ha preventive spray',
        },
      ],
      literatureCitations: [
        {
          pmid: '32074581',
          doi: '10.1094/PDIS-08-19-1678-RE',
          title: 'Epidemiology and management of Alternaria solani in tomato under micro-irrigation management',
          journal: 'Plant Disease (APS)',
          year: 2020,
        },
        {
          pmid: '29881373',
          doi: '10.1016/j.cropro.2018.05.011',
          title: 'Copper hydroxide bio-efficacy against early blight in Solanaceae crops',
          journal: 'Crop Protection',
          year: 2018,
        },
      ],
      biochemicalPathway: 'Pathogen produces host-selective phytotoxins (solanapyrone A and alternaric acid) that inhibit photosynthetic electron transport and trigger host cell membrane lipid peroxidation.',
    },
  },
  {
    id: 'soybean-healthy',
    cropName: 'Soybean',
    imageThumbnail: '🌱',
    title: 'Optimal Vigorous Vegetative Stage (V4)',
    condition: 'Healthy',
    symptoms: [
      'Vibrant deep green trifoliate leaves with high turgor pressure',
      'No necrotic spots, uniform light absorption index',
      'Balanced nodulation in rhizosphere',
    ],
    correlatedDeficiency: 'All 5 probe sensor parameters within 90%+ optimal range (Moisture 38%, pH 6.6, NPK balanced)',
    recommendedTreatment: [
      'Maintain standard drip fertigation schedule',
      'Log reading into Secure Cloud Backup as baseline profile',
      'Routine scan recommended at R1 flowering onset',
    ],
    scientificEvidence: {
      ncbiTaxId: 3847, // Glycine max
      scientificBinomial: 'Glycine max (L.) Merr.',
      plantFamily: 'Fabaceae (Leguminosae)',
      pubchemCompounds: [
        {
          cid: 23624,
          name: 'Potassium Dihydrogen Phosphate',
          formula: 'KH2PO4',
          mechanism: 'Supports ATP generation and rhizobial nitrogenase enzyme phosphorylation',
          recommendedDose: '5 kg/ha maintenance fertigation',
        },
      ],
      literatureCitations: [
        {
          pmid: '30472477',
          doi: '10.1111/pce.13488',
          title: 'Symbiotic nitrogen fixation and photosynthetic regulation in Glycine max during vegetative expansion',
          journal: 'Plant, Cell & Environment',
          year: 2019,
        },
      ],
      biochemicalPathway: 'Active nodule leghemoglobin expression and high rubisco carboxylase activity maintaining steady-state Calvin cycle photosynthetic assimilation without oxidative stress markers.',
    },
  },
  {
    id: 'grape-mildew',
    cropName: 'Wine Grapevine',
    imageThumbnail: '🍇',
    title: 'Erysiphe necator (Powdery Mildew)',
    condition: 'Powdery Mildew',
    symptoms: [
      'Powdery white-gray mycelial patches on adaxial leaf surface',
      'Slight leaf curling and reduced photosynthetic efficiency',
      'Early fruit cluster susceptibility',
    ],
    correlatedDeficiency: 'Soil pH alkalinity (>7.6) affecting micronutrient zinc/iron uptake',
    recommendedTreatment: [
      'Apply elemental wettable sulfur application in early morning',
      'Dose potassium silicate foliar spray to strengthen leaf epidermal cell walls',
      'Adjust irrigation water with citric acid to buffer rhizosphere pH towards 6.5',
    ],
    scientificEvidence: {
      ncbiTaxId: 29760, // Vitis vinifera
      scientificBinomial: 'Vitis vinifera L.',
      plantFamily: 'Vitaceae',
      pathogenName: 'Erysiphe necator Schwein.',
      pathogenTaxId: 52586,
      pubchemCompounds: [
        {
          cid: 663,
          name: 'Elemental Sulfur (Wettable)',
          formula: 'S8',
          mechanism: 'Vaporizes to interrupt electron transport in fungal cytochromes and forms toxic hydrogen sulfide',
          recommendedDose: '3.0 - 4.5 kg/ha in 500 L water',
        },
        {
          cid: 516893,
          name: 'Potassium Bicarbonate',
          formula: 'KHCO3',
          mechanism: 'Disrupts pH balance and cellular osmotic pressure in fungal hyphae and conidia',
          recommendedDose: '3 g/L foliar spray with non-ionic wetting agent',
        },
      ],
      literatureCitations: [
        {
          pmid: '31804899',
          doi: '10.1094/PHYTO-07-19-0268-R',
          title: 'Host defense gene induction in Vitis vinifera against Erysiphe necator infection',
          journal: 'Phytopathology',
          year: 2020,
        },
      ],
      biochemicalPathway: 'Biotrophic fungal haustoria penetrate host epidermal cells, sequestering hexoses and suppressing plant salicylic acid-mediated systemic acquired resistance (SAR).',
    },
  },
  {
    id: 'wheat-k-scorch',
    cropName: 'Winter Wheat',
    imageThumbnail: '🌾',
    title: 'Marginal Leaf Tip Scorch (Potassium Deficit)',
    condition: 'Potassium Scorch',
    symptoms: [
      'Necrotic burning along leaf margins and tips',
      'Weak straw strength and susceptibility to lodging',
      'Poor grain fill potential',
    ],
    correlatedDeficiency: 'EC/NPK sensor reports Potassium (K) < 90 mg/kg while Nitrogen is excessive',
    recommendedTreatment: [
      'Top-dress with Muriate of Potash (KCl 0-0-60) or Potassium Sulfate',
      'Maintain soil moisture at 40% for optimal cation exchange capacity',
    ],
    scientificEvidence: {
      ncbiTaxId: 4565, // Triticum aestivum
      scientificBinomial: 'Triticum aestivum L.',
      plantFamily: 'Poaceae',
      pubchemCompounds: [
        {
          cid: 4873,
          name: 'Potassium Chloride (MOP)',
          formula: 'KCl',
          mechanism: 'Restores cytosolic K+ cation balance required for ribosome stability and stomatal aperture',
          recommendedDose: '60 kg K2O/ha broadcast prior to stem elongation',
        },
        {
          cid: 24507,
          name: 'Potassium Sulfate (SOP)',
          formula: 'K2SO4',
          mechanism: 'Low salt-index K source supplying both potassium and essential sulfate',
          recommendedDose: '50 kg K2O/ha',
        },
      ],
      literatureCitations: [
        {
          pmid: '29375598',
          doi: '10.3389/fpls.2017.02241',
          title: 'Potassium deficiency impairs stomatal conductance and photosystem II efficiency in wheat',
          journal: 'Frontiers in Plant Science',
          year: 2018,
        },
      ],
      biochemicalPathway: 'Potassium functions as primary osmoticum in guard cell turgor regulation. Deficiency halts H+-ATPase proton pumping, causing stomatal dysfunction and reactive oxygen species (ROS) accumulation.',
    },
  },
];

export function diagnoseCropHealth(
  presetId: string,
  soilMetrics: SoilCropMetrics,
  customImageUrl?: string
): CropScanAnalysis {
  const preset = CROP_PRESETS.find((p) => p.id === presetId) || CROP_PRESETS[0];

  let correlated = preset.correlatedDeficiency;
  if (soilMetrics.nitrogen < 40 && preset.condition === 'Nitrogen Deficiency Chlorosis') {
    correlated = `CRITICAL MATCH: Current soil probe reads only ${soilMetrics.nitrogen} mg/kg Nitrogen (deficit zone < 40 mg/kg)!`;
  } else if (soilMetrics.soilMoisture > 70 && preset.condition === 'Early Blight') {
    correlated = `CRITICAL MATCH: Probe moisture is ${soilMetrics.soilMoisture.toFixed(1)}% (over-saturated), accelerating fungal spore germination!`;
  }

  const isHealthy = preset.condition === 'Healthy';

  return {
    id: 'SCAN-' + Date.now(),
    timestamp: Date.now(),
    cropName: preset.cropName,
    overallVerdict: isHealthy ? 'HEALTHY' : 'UNHEALTHY',
    leafImageUrl: customImageUrl || '',
    healthGrade: preset.condition,
    confidenceScore: isHealthy ? 98 : 94,
    severity: isHealthy ? 'None' : preset.condition === 'Early Blight' ? 'Moderate' : 'Mild',
    visualSymptoms: preset.symptoms,
    soilCorrelation: correlated,
    remedyProtocol: preset.recommendedTreatment,
    gpsTag: {
      lat: soilMetrics.gps.lat,
      lng: soilMetrics.gps.lng,
      fieldName: soilMetrics.gps.fieldName,
    },
    scientificEvidence: preset.scientificEvidence,
  };
}
