import React from 'react';
import { motion } from 'motion/react';
import { Shield, Activity, RefreshCw, Layers, Cpu, Compass, Sliders, AlertCircle, FileSpreadsheet } from 'lucide-react';

interface LandingPageProps {
  onEnterDashboard: (initialTab?: string) => void;
}

export default function LandingPage({ onEnterDashboard }: LandingPageProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <div id="landing_page_viewport" className="min-h-screen bg-slate-950 text-slate-100 overflow-hidden relative flex flex-col justify-between border-4 border-slate-900">
      {/* Dynamic Background Stars */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/40 via-slate-950 to-black -z-10" />
      <div className="absolute top-10 right-10 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-16 pb-12 max-w-7xl">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-16 border-b border-slate-800 pb-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-cyan-600 to-amber-500 p-[1px] flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)]">
              <Compass className="w-6 h-6 text-slate-950 stroke-[2]" />
            </div>
            <div className="text-left">
              <span className="font-mono font-bold text-xl tracking-wider text-white">SOLARIX</span>
              <p className="text-[9px] text-cyan-400 font-mono tracking-widest leading-none">AI-POWERED SOLAR INTEL</p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-400 border border-slate-800 rounded-full px-4 py-1.5 bg-slate-900/60 flex items-center gap-2">
            SYSTEM STATUS: <span className="text-cyan-400 animate-pulse font-bold flex items-center gap-1">● ACTIVE</span>
          </span>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Main Hero Copys */}
          <motion.div 
            className="lg:col-span-7 space-y-6 text-left"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-[11px] font-mono text-cyan-400 tracking-wider">
              <Activity className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
              AI-POWERED SOLAR FLARE FORECASTING
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
              Solar Flare Intelligence <br />
              <span className="bg-gradient-to-r from-cyan-400 via-amber-300 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_2px_15px_rgba(34,211,238,0.2)]">
                & Threat Forecasting
              </span>
            </h1>

            <p className="text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed">
              SOLARIX synthesizes soft and hard X-Ray observations from Aditya-L1's dual payload spectrometers (SoLEXS & HEL1OS) to process planetary risk threat indices, forecast flare eruptions, and leverage explainable SHAP artificial intelligence.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                id="cta_enter_mission_control"
                onClick={() => onEnterDashboard()}
                className="px-8 py-3.5 bg-cyan-600/20 hover:bg-cyan-600/40 text-cyan-400 font-mono font-bold rounded-lg border border-cyan-500/50 shadow-[0_4px_20px_rgba(34,211,238,0.15)] transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer uppercase tracking-wider text-xs"
              >
                Launch Mission Control
              </button>
              <button
                id="cta_train_models"
                onClick={() => onEnterDashboard('training')}
                className="px-6 py-3.5 bg-slate-900/40 hover:bg-slate-850/60 text-slate-300 border border-slate-800 hover:border-cyan-500/30 font-mono text-xs rounded-lg transition-all cursor-pointer uppercase tracking-wider"
              >
                Train Dataset Center
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-900/80 max-w-lg">
              <div>
                <p className="text-2xl font-bold font-mono text-cyan-400">96.8%</p>
                <p className="text-xs text-slate-500 font-mono">TFT Predict Accuracy</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono text-amber-500">10 Min</p>
                <p className="text-xs text-slate-500 font-mono">Telemetry Resolution</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono text-slate-300">X28+</p>
                <p className="text-xs text-slate-500 font-mono">Historical Archive</p>
              </div>
            </div>
          </motion.div>

          {/* Glowing Isometric Architecture Visualization */}
          <motion.div 
            className="lg:col-span-5 flex justify-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="w-full max-w-md relative p-6 bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 shadow-2xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -inset-[1px] bg-gradient-to-b from-cyan-500/15 via-transparent to-transparent rounded-2xl -z-10 pointer-events-none" />

              <h3 className="text-xs font-mono font-bold tracking-widest text-slate-400 mb-6 flex items-center justify-between">
                <span>TELEMETRY METRICS FLOW</span>
                <span className="text-[10px] text-cyan-400 animate-pulse">● FLOW DYNAMIC</span>
              </h3>

              {/* HTML/CSS Interactive Core Pipe Flow Chart */}
              <div className="space-y-4">
                <div id="arch_payload" className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-cyan-500/10 flex items-center justify-center text-cyan-400 font-mono font-bold text-xs shrink-0">
                    L1
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-200">Aditya-L1 Solar Payloads</p>
                    <p className="text-[10px] text-slate-500 font-mono">SoLEXS (Soft) + HEL1OS (Hard) X-Ray streams</p>
                  </div>
                </div>

                <div className="flex justify-center py-1">
                  <div className="w-0.5 h-6 bg-gradient-to-b from-cyan-500/50 to-amber-500/50 animate-pulse" />
                </div>

                <div id="arch_ingest" className="p-3 bg-slate-900/60 rounded-xl border border-slate-850 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-200">Feature Engineering Pipeline</p>
                    <p className="text-[10px] text-slate-500 font-mono">Timestamps match, rolling SD, flux ratio, gradients</p>
                  </div>
                </div>

                <div className="flex justify-center py-1">
                  <div className="w-0.5 h-6 bg-gradient-to-b from-amber-500/50 to-cyan-500/50" />
                </div>

                <div id="arch_models" className="p-3 bg-slate-900/60 rounded-xl border border-slate-850 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-200">Temporal Deep Predictors</p>
                    <p className="text-[10px] text-slate-500 font-mono">XGBoost, LSTM recurrent, Temporal Fusion Transformer</p>
                  </div>
                </div>

                <div className="flex justify-center py-1">
                  <div className="w-0.5 h-6 bg-gradient-to-b from-cyan-500/50 to-amber-500/80" />
                </div>

                <div id="arch_insights" className="p-3 bg-gradient-to-r from-cyan-950/20 to-slate-900/60 rounded-xl border border-cyan-500/20 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-cyan-500/20 flex items-center justify-center text-cyan-300 shrink-0">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-100">SOLARIX Alert & Threat Center</p>
                    <p className="text-[10px] text-cyan-400 font-mono">SHAP explanations, SASI Gauge, Blackout Forecasts</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-24">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-white font-mono uppercase tracking-wider">PLATFORM CAPABILITIES</h2>
            <p className="text-slate-500 text-xs font-mono max-w-md mx-auto mt-2">Deep-space weather intelligence built on authentic physical principles and telemetry.</p>
          </div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Feature 1 */}
            <motion.div 
              id="feature_card_detection"
              variants={itemVariants}
              className="p-6 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-cyan-500/30 transition-all duration-300 hover:translate-y-[-4px]"
            >
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-4 border border-cyan-500/30">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white font-mono mb-2 text-left">Automated Model Training</h4>
              <p className="text-slate-400 text-xs text-left leading-relaxed">
                Seamlessly upload dataset archives (ZIP, CSV, FITS format). Auto-extract, parse, synchronize times, and engineer ten high-density space-physics features.
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div 
              id="feature_card_shap"
              variants={itemVariants}
              className="p-6 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-amber-500/30 transition-all duration-300 hover:translate-y-[-4px]"
            >
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4 border border-amber-500/30">
                <Cpu className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white font-mono mb-2 text-left">Explainable SHAP AI</h4>
              <p className="text-slate-400 text-xs text-left leading-relaxed">
                Analyze why artificial intelligence generated a specific threat result. Decouple mathematical features and turn telemetry into transparent, scientific language.
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div 
              id="feature_card_alerts"
              variants={itemVariants}
              className="p-6 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-cyan-500/30 transition-all duration-300 hover:translate-y-[-4px]"
            >
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-4 border border-cyan-500/30">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-white font-mono mb-2 text-left">Threat & Alerts Center</h4>
              <p className="text-slate-400 text-xs text-left leading-relaxed">
                Continual alert parsing. Calculates our proprietary Solar Activity Sentiment Index (SASI) metric with custom risk thresholds (Green, Yellow, Orange, Red).
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-slate-600 text-[10px] font-mono py-8 bg-slate-950 border-t border-slate-900 mt-12">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4 max-w-7xl">
          <span>COOPERATIVE PARTNERSHIP WITH SPACE WEATHER FORECAST CENTERS</span>
          <span className="text-cyan-400 font-mono text-center">SOLARIX v2.4 OPERATIONAL • TRANSITING SUN INTENSITY PORT 3000</span>
        </div>
      </footer>
    </div>
  );
}
