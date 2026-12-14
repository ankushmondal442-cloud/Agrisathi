import React, { useState, useEffect, useRef } from 'react';
import { LeafDatasetEntry } from '../types/scanner';
import { leafDatasetService } from '../services/leafDatasetService';
import {
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Database,
  Leaf,
  ScanLine,
  Sparkles,
  Camera,
  RotateCcw
} from 'lucide-react';

interface LeafDatasetTrainerProps {
  onScanImageFile: (imageDataUrl: string) => void;
  onOpenLiveCamera?: () => void;
}

const CONDITION_SUGGESTIONS = [
  'Healthy Vigorous Leaf',
  'Early Blight / Brown Spots',
  'Nitrogen Deficiency (Yellowing)',
  'Powdery Mildew (White Patches)',
  'Potassium Scorch (Tip Burn)',
  'Bacterial Leaf Spot',
];

export const LeafDatasetTrainer: React.FC<LeafDatasetTrainerProps> = ({
  onScanImageFile,
  onOpenLiveCamera,
}) => {
  const [entries, setEntries] = useState<LeafDatasetEntry[]>(() => leafDatasetService.getEntries());
  const [plantName, setPlantName] = useState<string>('');
  const [condition, setCondition] = useState<string>('');
  const [healthStatus, setHealthStatus] = useState<'HEALTHY' | 'UNHEALTHY'>('HEALTHY');
  const [notes, setNotes] = useState<string>('');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isRestoring, setIsRestoring] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const trainFileInputRef = useRef<HTMLInputElement>(null);
  const scanFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    leafDatasetService.ensureSeeded();
    return leafDatasetService.subscribe((updated) => {
      setEntries(updated);
    });
  }, []);

  const handleRestoreBuiltIn = async () => {
    setIsRestoring(true);
    setErrorMsg(null);
    try {
      await leafDatasetService.restoreBuiltInDataset();
      setSuccessMsg('Built-in 6-specimen Plant Health Reference Dataset restored & indexed.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to restore reference dataset.');
    } finally {
      setIsRestoring(false);
    }
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Unable to read selected image file.'));
      reader.readAsDataURL(file);
    });
  };

  const handleTrainFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPreviewDataUrl(dataUrl);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load image.');
    }
  };

  const handleSaveToDataset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!previewDataUrl) {
      setErrorMsg('Please upload a leaf image first.');
      return;
    }
    if (!condition.trim()) {
      setErrorMsg('Please enter the leaf condition (e.g., Healthy, Blight, Yellowing).');
      return;
    }

    setIsSaving(true);
    try {
      const saved = await leafDatasetService.addOrUpdateEntry({
        plantName: plantName.trim() || 'Leaf Crop',
        condition: condition.trim(),
        healthStatus,
        notes: notes.trim(),
        rawImageDataUrl: previewDataUrl,
      });

      setPlantName('');
      setCondition('');
      setNotes('');
      setPreviewDataUrl(null);
      if (trainFileInputRef.current) trainFileInputRef.current.value = '';
      setSuccessMsg(`Saved "${saved.plantName} — ${saved.condition}" (${saved.healthStatus}) to future matching dataset!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to extract visual signature and save.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleScanTestFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onScanImageFile(dataUrl);
      if (scanFileInputRef.current) scanFileInputRef.current.value = '';
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to read scan photo.');
    }
  };

  const builtInEntries = entries.filter((e) => e.isBuiltIn);
  const customEntries = entries.filter((e) => !e.isBuiltIn);
  const trainedSlotsCount = Math.min(3, customEntries.length);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <Database className="w-3 h-3" />
              <span>Plant Health Reference Dataset</span>
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border bg-emerald-950 text-emerald-300 border-emerald-700">
              {entries.length} Specimens Indexed ({builtInEntries.length} Built-in • {customEntries.length} Custom)
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">
            Botanical Leaf Dataset &amp; Visual Health Matcher
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Pre-loaded with balanced Healthy and Diseased crop leaf specimens for immediate optical matching, plus custom slots for your own field leaves.
          </p>
        </div>

        {/* Scan / Match Test Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {builtInEntries.length < 6 && (
            <button
              type="button"
              onClick={handleRestoreBuiltIn}
              disabled={isRestoring}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-700/50 font-semibold text-xs px-3 py-2 rounded-xl transition cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isRestoring ? 'Indexing...' : 'Restore Reference Set'}</span>
            </button>
          )}

          <input
            ref={scanFileInputRef}
            type="file"
            accept="image/*"
            onChange={handleScanTestFileSelected}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => scanFileInputRef.current?.click()}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-md cursor-pointer"
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>Upload Photo to Scan &amp; Match</span>
          </button>

          {onOpenLiveCamera && (
            <button
              type="button"
              onClick={onOpenLiveCamera}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition shadow-md cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Scan via Camera</span>
            </button>
          )}
        </div>
      </div>

      {/* Built-In Plant Health Reference Dataset */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-emerald-400" />
            <span>Built-In Reference Dataset ({builtInEntries.length} Plant Health Classes)</span>
          </span>
          <span className="text-[11px] text-slate-400">
            Click &ldquo;Test Scan&rdquo; on any specimen to inspect its full AI diagnosis
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {builtInEntries.map((entry) => (
            <div
              key={entry.id}
              className={`rounded-xl border p-3 flex items-start gap-3 transition ${
                entry.healthStatus === 'HEALTHY'
                  ? 'bg-emerald-950/25 border-emerald-700/50'
                  : 'bg-rose-950/25 border-rose-700/50'
              }`}
            >
              <img
                src={entry.imageDataUrl}
                alt={`${entry.plantName} — ${entry.condition}`}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-lg object-cover border border-slate-700 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono text-slate-400 truncate">
                    {entry.datasetCode || 'REF-LEAF'}
                  </span>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                      entry.healthStatus === 'HEALTHY'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {entry.healthStatus}
                  </span>
                </div>
                <div className="text-xs font-bold text-white truncate mt-0.5">
                  {entry.plantName}
                </div>
                {entry.scientificBinomial && (
                  <div className="text-[10px] italic text-cyan-300/80 truncate">
                    {entry.scientificBinomial}
                  </div>
                )}
                <div className="text-[11px] text-slate-300 truncate mt-0.5">
                  {entry.condition}
                </div>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <span className="text-[10px] font-mono text-slate-400">
                    G:{entry.signature.colorHealth.greenRatio}% Y:{entry.signature.colorHealth.yellowRatio}% D:{entry.signature.colorHealth.brownDarkRatio}%
                  </span>
                  <button
                    type="button"
                    onClick={() => onScanImageFile(entry.imageDataUrl)}
                    className="text-[10px] font-semibold bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white px-2 py-1 rounded-md border border-slate-700 transition cursor-pointer shrink-0"
                  >
                    Test Scan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom 3-Slot User Leaf Training Section */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Custom Field Leaf Slots ({customEntries.length} Added)
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            Add your own farm leaves below
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[0, 1, 2].map((slotIndex) => {
            const entry = customEntries[slotIndex];
            if (entry) {
              return (
                <div
                  key={entry.id}
                  className={`relative rounded-xl border p-3 flex items-center gap-3 transition ${
                    entry.healthStatus === 'HEALTHY'
                      ? 'bg-emerald-950/30 border-emerald-700/60'
                      : 'bg-rose-950/30 border-rose-700/60'
                  }`}
                >
                  <img
                    src={entry.imageDataUrl}
                    alt={entry.condition}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-lg object-cover border border-slate-700 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono text-slate-400">CUSTOM #{slotIndex + 1}</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                          entry.healthStatus === 'HEALTHY'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {entry.healthStatus}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white truncate mt-0.5">{entry.plantName}</div>
                    <div className="text-[11px] text-slate-300 truncate">{entry.condition}</div>
                    <div className="flex items-center justify-between gap-2 mt-1.5">
                      <span className="text-[10px] font-mono text-slate-500">
                        G:{entry.signature.colorHealth.greenRatio}% Y:{entry.signature.colorHealth.yellowRatio}% D:{entry.signature.colorHealth.brownDarkRatio}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onScanImageFile(entry.imageDataUrl)}
                        className="text-[10px] font-semibold bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white px-2 py-0.5 rounded-md border border-slate-700 transition cursor-pointer shrink-0"
                      >
                        Test Scan
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => leafDatasetService.removeEntry(entry.id)}
                    className="text-slate-400 hover:text-rose-400 p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer self-start"
                    title="Remove from dataset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            }

            return (
              <div
                key={`empty-slot-${slotIndex}`}
                onClick={() => trainFileInputRef.current?.click()}
                className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 p-3 flex items-center gap-3 hover:border-emerald-500/50 transition cursor-pointer"
              >
                <div className="w-14 h-14 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono text-slate-500">CUSTOM SLOT #{slotIndex + 1}</div>
                  <div className="text-xs font-semibold text-slate-300">Empty Custom Slot</div>
                  <div className="text-[10px] text-emerald-400">Click to add leaf photo &amp; condition</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Extra custom entries beyond 3 */}
        {customEntries.length > 3 && (
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Additional Custom Leaf Types ({customEntries.length - 3})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {customEntries.slice(3).map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`rounded-xl border p-3 flex items-center gap-3 ${
                    entry.healthStatus === 'HEALTHY'
                      ? 'bg-emerald-950/20 border-emerald-800/50'
                      : 'bg-rose-950/20 border-rose-800/50'
                  }`}
                >
                  <img
                    src={entry.imageDataUrl}
                    alt={entry.condition}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-700 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono text-slate-400">CUSTOM #{idx + 4}</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                          entry.healthStatus === 'HEALTHY'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {entry.healthStatus}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white truncate">{entry.plantName}</div>
                    <div className="text-[11px] text-slate-300 truncate">{entry.condition}</div>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="text-[10px] font-mono text-slate-500">
                        G:{entry.signature.colorHealth.greenRatio}% Y:{entry.signature.colorHealth.yellowRatio}% D:{entry.signature.colorHealth.brownDarkRatio}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onScanImageFile(entry.imageDataUrl)}
                        className="text-[10px] font-semibold bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white px-2 py-0.5 rounded-md border border-slate-700 transition cursor-pointer shrink-0"
                      >
                        Test Scan
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => leafDatasetService.removeEntry(entry.id)}
                    className="text-slate-400 hover:text-rose-400 p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer self-start"
                    title="Remove from dataset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Leaf Form */}
      <form onSubmit={handleSaveToDataset} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-emerald-400" />
            <span>Add Leaf Image & Condition to Dataset</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            Stored persistently for future scans ({trainedSlotsCount}/3 core slots filled)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Image Picker (Col 4) */}
          <div className="md:col-span-4">
            <input
              ref={trainFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleTrainFileSelected}
              className="hidden"
            />
            <div
              onClick={() => trainFileInputRef.current?.click()}
              className="aspect-video md:aspect-square w-full rounded-xl border-2 border-dashed border-slate-700 hover:border-emerald-500/70 bg-slate-900 flex flex-col items-center justify-center overflow-hidden cursor-pointer transition relative group"
            >
              {previewDataUrl ? (
                <>
                  <img src={previewDataUrl} alt="Leaf preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-xs text-white font-semibold">
                    Change Leaf Photo
                  </div>
                </>
              ) : (
                <div className="text-center p-4 space-y-1.5">
                  <Upload className="w-7 h-7 text-emerald-400 mx-auto" />
                  <div className="text-xs font-semibold text-slate-200">Upload Leaf Photo</div>
                  <div className="text-[10px] text-slate-400">JPG, PNG, or WEBP</div>
                </div>
              )}
            </div>
          </div>

          {/* Condition & Metadata Fields (Col 8) */}
          <div className="md:col-span-8 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Plant / Crop Name
                </label>
                <input
                  type="text"
                  value={plantName}
                  onChange={(e) => setPlantName(e.target.value)}
                  placeholder="e.g., Tomato, Maize, Rice, Mango"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Leaf Health Status
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setHealthStatus('HEALTHY')}
                    className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      healthStatus === 'HEALTHY'
                        ? 'bg-emerald-600 border-emerald-400 text-white shadow-md'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>HEALTHY</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHealthStatus('UNHEALTHY')}
                    className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      healthStatus === 'UNHEALTHY'
                        ? 'bg-rose-600 border-rose-400 text-white shadow-md'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>UNHEALTHY</span>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Condition / Diagnosis Label *
              </label>
              <input
                type="text"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="e.g., Early Blight, Yellowing Chlorosis, Healthy Leaf"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {CONDITION_SUGGESTIONS.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      setCondition(sug);
                      setHealthStatus(sug.toLowerCase().includes('healthy') ? 'HEALTHY' : 'UNHEALTHY');
                    }}
                    className="text-[10px] bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-emerald-300 px-2 py-0.5 rounded-md border border-slate-800 transition cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Recommended Action / Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Apply copper fungicide or nitrogen side-dress"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {errorMsg && (
              <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-800 px-3 py-2 rounded-xl">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-800 px-3 py-2 rounded-xl flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-md cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Indexing Leaf Signature...' : 'Save Leaf to Dataset'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
