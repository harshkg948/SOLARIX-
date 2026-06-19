import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Upload, FileSpreadsheet, CheckCircle, Flame, Server, AlertTriangle, ShieldCheck, Play, ArrowRight, Cpu, HelpCircle } from 'lucide-react';
import { DatasetRow, ModelMetrics, FeatureImportance } from '../types';

interface DatasetTrainingProps {
  onDatasetLoaded: (data: DatasetRow[], meta: any) => void;
  dataset: DatasetRow[];
  activeMetadata: any;
  onModelTrained: (modelName: string, metrics: ModelMetrics, importances: FeatureImportance[], shapText: string) => void;
  trainedModel: {
    name: string;
    metrics: ModelMetrics;
    importances: FeatureImportance[];
    shapText: string;
  } | null;
}

const ARCHIVE_DEMOS = [
  { name: "ADITYA_L1_SOLEXS_CYCLE25_M8.zip", type: "SoLEXS Data ZIP", size: "14.2 MB" },
  { name: "HEL1OS_XRAY_IMPULSIVE_SOL2024.fits", type: "HEL1OS FITS Matrix", size: "8.7 MB" }
];

export default function DatasetTraining({
  onDatasetLoaded,
  dataset,
  activeMetadata,
  onModelTrained,
  trainedModel
}: DatasetTrainingProps) {
  // Parsing Ingestion States
  const [dragActive, setDragActive] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [ingestProgress, setIngestProgress] = useState(0);
  const [ingestStep, setIngestStep] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Model training States
  const [selectedModel, setSelectedModel] = useState<"XGBoost" | "LSTM" | "Temporal Fusion Transformer">("XGBoost");
  const [estimators, setEstimators] = useState(150);
  const [learningRate, setLearningRate] = useState(0.05);
  const [maxDepth, setMaxDepth] = useState(6);
  const [training, setTraining] = useState(false);
  const [explainAiLoading, setExplainAiLoading] = useState(false);

  // Handle file actions
  const triggerDrag = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      processDatasetFile(e.dataTransfer.files[0].name);
    }
  };

  const fileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      processDatasetFile(e.target.files[0].name);
    }
  };

  // Automated step-by-step extraction workflow
  const processDatasetFile = (fileName: string) => {
    setIngesting(true);
    setIngestProgress(5);
    setIngestStep("Analyzing file headers...");

    const steps = [
      { p: 20, s: "Extracting archive telemetry rows..." },
      { p: 45, s: "Analyzing columns & validating FITS metadata..." },
      { p: 65, s: "Imputing thermal outliers using linear interpolation..." },
      { p: 85, s: "Synchronizing Hard & Soft X-ray high-density timestamps..." },
      { p: 100, s: "Compressing engineered features..." }
    ];

    let currentStepIndex = 0;
    const interval = setInterval(() => {
      if (currentStepIndex < steps.length) {
        setIngestProgress(steps[currentStepIndex].p);
        setIngestStep(steps[currentStepIndex].s);
        currentStepIndex++;
      } else {
        clearInterval(interval);
        // Call Back-end API to process simulated features
        fetch("/api/dataset/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileName, fileType: "ZIP" })
        })
          .then(res => res.json())
          .then(data => {
            onDatasetLoaded(data.dataset, data.metadata);
            setIngesting(false);
          })
          .catch(() => {
            setIngesting(false);
          });
      }
    }, 800);
  };

  // Execute Training Routine
  const handleTrainModel = async () => {
    if (dataset.length === 0) return;
    setTraining(true);

    try {
      // 1. Train Model API
      const trainRes = await fetch("/api/model/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelType: selectedModel,
          hyperparameters: { estimators, learningRate, maxDepth }
        })
      });
      const trainData = await trainRes.json();

      // 2. Fetch Explainable AI Summary
      setExplainAiLoading(true);
      const explainRes = await fetch("/api/explainable-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          featureImportances: trainData.featureImportances,
          modelType: selectedModel
        })
      });
      const explainData = await explainRes.json();

      // Trigger Parent State Callback
      onModelTrained(
        selectedModel,
        trainData.metrics,
        trainData.featureImportances,
        explainData.explanation
      );
    } catch (err) {
      console.error("Training Pipeline Error", err);
    } finally {
      setTraining(false);
      setExplainAiLoading(false);
    }
  };

  return (
    <div id="dataset_training_view" className="space-y-8">
      {/* Page Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
            <Flame className="w-5 h-5 text-cyan-400" />
            DATASET INGESTION & TRAINING CENTER
          </h2>
          <p className="text-slate-500 text-xs font-mono">
            Ingest space observation payloads. Normalize raw soft/hard flux streams into predictive machine learning profiles.
          </p>
        </div>
        <div className="flex gap-2">
          {ARCHIVE_DEMOS.map((demo) => (
            <button
              key={demo.name}
              id={`load_preset_${demo.name.substring(0,10)}`}
              onClick={() => processDatasetFile(demo.name)}
              disabled={ingesting}
              className="px-3 py-1.5 bg-slate-950/80 hover:bg-slate-900 text-[10px] text-cyan-400 font-mono border border-slate-800 hover:border-cyan-500/30 rounded cursor-pointer transition-all flex items-center gap-1.5"
            >
              <Server className="w-3 h-3 shrink-0" />
              Load {demo.type}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Hand: Dataset Loading Screen */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-900 relative">
            <div className="absolute top-0 left-0 w-20 h-0.5 bg-gradient-to-r from-cyan-500 to-transparent" />
            
            <h3 className="text-sm font-bold font-mono text-slate-300 mb-4 flex items-center gap-2">
              <span>SOLARIX DATA UPLOADER</span>
            </h3>

            {/* Drag & Drop Area */}
            <div
              id="upload_drop_zone"
              onDragEnter={triggerDrag}
              onDragOver={triggerDrag}
              onDragLeave={triggerDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                dragActive 
                  ? "border-cyan-400 bg-cyan-500/5 text-cyan-400" 
                  : "border-slate-800 hover:border-slate-700 bg-slate-950/20 text-slate-500"
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={fileSelected}
                accept=".fits,.zip,.csv"
                className="hidden"
              />
              <Upload className="w-10 h-10 mb-3 text-slate-400 stroke-[1.5]" />
              <p className="text-xs font-mono font-bold text-slate-300">Drag & Drop Space Dataset</p>
              <p className="text-[10px] text-slate-500 font-mono mt-1">SoLEXS or HEL1OS Zip, Fits, or CSV</p>
            </div>

            {/* Ingestion Steps Progress Render */}
            <AnimatePresence>
              {ingesting && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 pt-6 border-t border-slate-900 space-y-3"
                >
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-400">INGESTION TIMELINE:</span>
                    <span className="text-cyan-400 font-bold">{ingestProgress}%</span>
                  </div>
                  {/* Progress bar background */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400"
                      initial={{ width: 0 }}
                      animate={{ width: `${ingestProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-[10px] font-mono text-cyan-400 text-left flex items-center gap-1.5 animate-pulse">
                    <span>⚡ {ingestStep}</span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Machine Learning Model Parameters Widget */}
          <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-900">
            <h3 className="text-sm font-bold font-mono text-slate-300 mb-5 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              MODEL CONFIGURATION
            </h3>

            <div className="space-y-4 text-left">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-2">SELECT ESTIMATOR DESIGN:</label>
                <div className="grid grid-cols-1 gap-2">
                  {(["XGBoost", "LSTM", "Temporal Fusion Transformer"] as const).map((model) => (
                    <button
                      key={model}
                      id={`model_selector_${model.replace(/ /g, "_")}`}
                      onClick={() => setSelectedModel(model)}
                      className={`p-2.5 text-xs font-mono rounded border text-left transition-all flex items-center justify-between ${
                        selectedModel === model
                          ? "bg-cyan-500/10 border-cyan-500/50 text-cyan-400 font-bold shadow-[0_0_8px_rgba(34,211,238,0.15)]"
                          : "bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800"
                      }`}
                    >
                      <span>{model}</span>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-slate-900 text-slate-500">
                        {model === "XGBoost" ? "Gradient Tree" : model === "LSTM" ? "Recurrent" : "Deep Multi-Horizon"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Slider Estimators */}
              <div>
                <div className="flex justify-between items-center mb-1 text-[11px] font-mono">
                  <span className="text-slate-400">ESTIMATORS / TRAINING EPOCHS:</span>
                  <span className="text-cyan-400 font-bold">{estimators}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="400"
                  step="25"
                  value={estimators}
                  onChange={(e) => setEstimators(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              {/* Slider Learning Rate */}
              <div>
                <div className="flex justify-between items-center mb-1 text-[11px] font-mono">
                  <span className="text-slate-400">LEARNING RATE:</span>
                  <span className="text-cyan-400 font-bold">{learningRate}</span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.2"
                  step="0.01"
                  value={learningRate}
                  onChange={(e) => setLearningRate(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              {/* Slider Depth */}
              {selectedModel === "XGBoost" && (
                <div>
                  <div className="flex justify-between items-center mb-1 text-[11px] font-mono">
                    <span className="text-slate-400">MAX TREE DEPTH:</span>
                    <span className="text-cyan-400 font-bold">{maxDepth}</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="12"
                    value={maxDepth}
                    onChange={(e) => setMaxDepth(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>
              )}

              {/* Execute Button */}
              <button
                id="btn_execute_model_training"
                onClick={handleTrainModel}
                disabled={dataset.length === 0 || training}
                className={`w-full py-3 mt-4 rounded font-mono font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  dataset.length === 0
                    ? "bg-slate-900 border border-slate-850 text-slate-600 cursor-not-allowed"
                    : "bg-cyan-500 hover:bg-cyan-400 text-slate-950 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                }`}
              >
                {training ? (
                  <>
                    <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    CONVULSIVE SYNTHESIS...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Train Predictive Model
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Hand: Log & Results Board */}
        <div className="lg:col-span-8 space-y-6">
          {/* Metadata banner if dataset loaded */}
          {dataset.length > 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 bg-gradient-to-r from-cyan-950/20 via-slate-950/40 to-slate-950/60 rounded-xl border border-cyan-500/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left"
            >
              <div>
                <p className="text-xs font-bold text-slate-200 uppercase font-mono flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                  PROCESSED SIGNAL DETECTED : {activeMetadata?.instrumentSource}
                </p>
                <p className="text-[10px] text-slate-500 font-mono mt-1">
                  Verified {activeMetadata?.recordsCount} synchronized rows. Injected 10 active-region physical derivatives.
                </p>
              </div>
              <span className="text-[9px] font-mono bg-slate-900 text-slate-400 border border-slate-800 px-2 py-1 rounded">
                SAMPLING: 10 MIN
              </span>
            </motion.div>
          ) : (
            <div className="h-40 bg-slate-950/20 rounded-xl border border-slate-900 flex flex-col items-center justify-center text-slate-500 font-mono text-xs">
              <AlertTriangle className="w-6 h-6 mb-2 text-slate-600 stroke-[1.5]" />
              LOAD OR UPLOAD SOLAR TELEMETRY ARCHIVE TO START ANALYSIS
            </div>
          )}

          {/* Model Metrics Display */}
          {trainedModel && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid md:grid-cols-12 gap-6"
            >
              {/* Confusion matrix & standard metrics metrics */}
              <div className="md:col-span-8 p-6 bg-slate-950/60 border border-slate-900 rounded-xl flex flex-col justify-between">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider text-left mb-6 flex items-center justify-between">
                  <span>METRICS STATISTICAL EVALUATION</span>
                  <span className="text-slate-500 text-[10px] uppercase font-mono bg-slate-900 border border-slate-800 px-2 rounded font-normal">
                    ACTIVE: {trainedModel.name}
                  </span>
                </h4>

                {/* Metrics Grid */}
                <div className="grid grid-cols-5 gap-3 mb-6">
                  {[
                    { label: "ACCURACY", val: trainedModel.metrics.accuracy },
                    { label: "PRECISION", val: trainedModel.metrics.precision },
                    { label: "RECALL", val: trainedModel.metrics.recall },
                    { label: "F1 SCORE", val: trainedModel.metrics.f1 },
                    { label: "ROC-AUC", val: trainedModel.metrics.auc }
                  ].map((m) => (
                    <div key={m.label} className="p-2.5 bg-slate-900/60 rounded border border-slate-850/60 text-center">
                      <p className="text-[8px] text-slate-500 font-mono leading-none tracking-wider mb-2">{m.label}</p>
                      <p className="text-sm font-bold font-mono text-white tracking-tight">{(m.val * 100).toFixed(1)}%</p>
                    </div>
                  ))}
                </div>

                {/* SHAP Feature Importance Charts using Recharts */}
                <div className="space-y-2 text-left">
                  <h5 className="text-[10px] font-mono text-slate-400 mb-2 font-bold uppercase">SHAP FEATURE IMPORTANCE MATRIX</h5>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart
                        data={trainedModel.importances}
                        layout="vertical"
                        margin={{ top: 5, right: 10, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis type="number" stroke="#475569" fontSize={10} domain={[0, 0.35]} />
                        <YAxis dataKey="name" type="category" stroke="#475569" fontSize={9} width={130} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'monospace' }}
                          labelClassName="text-white"
                        />
                        <Bar dataKey="value" fill="#22d3ee" radius={[0, 4, 4, 0]} />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Confusion Matrix Interactive Box */}
              <div className="md:col-span-4 p-6 bg-slate-950/60 border border-slate-900 rounded-xl flex flex-col justify-between text-left">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider mb-5 flex items-center justify-between">
                  <span>CONFUSION MATRIX</span>
                </h4>

                <div className="aspect-square bg-slate-900/30 rounded-lg p-2 border border-slate-850 grid grid-cols-2 grid-rows-2 gap-2 mb-4">
                  {/* True Positive */}
                  <div className="bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/25 rounded p-3 flex flex-col justify-between transition-all">
                    <span className="text-[8px] font-mono font-bold text-cyan-400">TRUE STATE (FLARE)</span>
                    <span className="text-xl font-bold font-mono text-cyan-300">{trainedModel.metrics.confusionMatrix.tp}</span>
                    <span className="text-[8px] font-mono text-slate-500">TP (Correct)</span>
                  </div>

                  {/* False Positive */}
                  <div className="bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/25 rounded p-3 flex flex-col justify-between transition-all">
                    <span className="text-[8px] font-mono font-bold text-amber-400">FALSE REPORT</span>
                    <span className="text-xl font-bold font-mono text-amber-300">{trainedModel.metrics.confusionMatrix.fp}</span>
                    <span className="text-[8px] font-mono text-slate-500">FP (Type I Error)</span>
                  </div>

                  {/* False Negative */}
                  <div className="bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/25 rounded p-3 flex flex-col justify-between transition-all">
                    <span className="text-[8px] font-mono font-bold text-rose-400">MISSED EVENT</span>
                    <span className="text-xl font-bold font-mono text-rose-300">{trainedModel.metrics.confusionMatrix.fn}</span>
                    <span className="text-[8px] font-mono text-slate-500">FN (Type II Error)</span>
                  </div>

                  {/* True Negative */}
                  <div className="bg-slate-900/60 hover:bg-slate-800/40 border border-slate-800 rounded p-3 flex flex-col justify-between transition-all">
                    <span className="text-[8px] font-mono font-bold text-slate-400">TRUE STATE (CALM)</span>
                    <span className="text-xl font-bold font-mono text-slate-300">{trainedModel.metrics.confusionMatrix.tn}</span>
                    <span className="text-[8px] font-mono text-slate-500">TN (Correct)</span>
                  </div>
                </div>

                <p className="text-[10px] font-mono text-slate-500 leading-relaxed">
                  Calculated against standard space classification sets. True Negatives isolate background levels correctly, while False Negatives represent missed flares below standard energy ranges.
                </p>
              </div>

              {/* Explainable AI SHAP Narrative Widget */}
              <div className="md:col-span-12 p-6 bg-slate-950/60 border border-slate-900 rounded-xl text-left">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  Explainable AI & SHAP Contribution Insights
                </h4>
                
                {explainAiLoading ? (
                  <div className="py-8 text-center text-xs font-mono text-slate-500 flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
                    Querying scientific intelligence system...
                  </div>
                ) : (
                  <p className="text-xs font-mono text-slate-300 leading-relaxed bg-slate-900/40 p-4 rounded border border-slate-850/80">
                    "{trainedModel.shapText}"
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* Simple dataset table display to avoid overclutter but show raw parsed values */}
          {dataset.length > 0 && !trainedModel && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 bg-slate-950/60 border border-slate-900 rounded-xl"
            >
              <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider text-left mb-4">
                ENGINEERED TELEMETRY STREAM PREVIEW (FIRST 8 INTERVALS)
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-[10px] font-mono text-slate-400 border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-300">
                      <th className="py-2 text-left">TIME</th>
                      <th className="py-2 text-right">SOFT FLUX (W/m²)</th>
                      <th className="py-2 text-right">HARD FLUX (CPS)</th>
                      <th className="py-2 text-right">ROLLING SD</th>
                      <th className="py-2 text-right">GRADIENT (dF/dt)</th>
                      <th className="py-2 text-right">SOFT/HARD RATIO</th>
                      <th className="py-2 text-center">PEAK?</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dataset.slice(0, 8).map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-900 px-1 py-1 hover:bg-slate-900/40">
                        <td className="py-1.5 text-left text-slate-300 font-bold">{row.timestamp}</td>
                        <td className="py-1.5 text-right">{row.softFlux.toExponential(2)}</td>
                        <td className="py-1.5 text-right">{row.hardFlux}</td>
                        <td className="py-1.5 text-right">{row.softSdev.toExponential(2)}</td>
                        <td className="py-1.5 text-right">{row.rateOfChange.toExponential(2)}</td>
                        <td className="py-1.5 text-right">{row.softHardRatio}</td>
                        <td className={`py-1.5 text-center ${row.isPeak ? "text-cyan-400 font-bold" : "text-slate-600"}`}>
                          {row.isPeak ? "YES" : "NO"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
