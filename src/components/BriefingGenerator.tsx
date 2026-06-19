import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Printer, CheckCircle, RefreshCw, Send, Lock, Compass, Users } from 'lucide-react';
import { ScientificReport } from '../types';

interface BriefingGeneratorProps {
  onGenerateReport: (scientist: string) => Promise<ScientificReport>;
  reports: ScientificReport[];
}

export default function BriefingGenerator({
  onGenerateReport,
  reports
}: BriefingGeneratorProps) {
  const [scientistName, setScientistName] = useState("Staff Heliophysics Officer - ISRO Space Center");
  const [generating, setGenerating] = useState(false);
  const [activeReport, setActiveReport] = useState<ScientificReport | null>(null);

  // Trigger generator pipeline
  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const rep = await onGenerateReport(scientistName);
      setActiveReport(rep);
    } catch (err) {
      console.error("Generator failed", err);
    } finally {
      setGenerating(false);
    }
  };

  // Browser level local print sheet
  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="briefing_generator_view" className="space-y-8 print:p-0">
      {/* Title Header (hidden when printing) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            AI SCIENTIFIC BRIEF GENERATOR
          </h2>
          <p className="text-slate-500 text-xs font-mono">
            Automatically compile deep-space telemetry datasets and predictive findings into authoritative journals.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 print:block">
        {/* Left Side: Parameters Form (hidden when printing) */}
        <div className="lg:col-span-4 space-y-6 print:hidden">
          <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-900 text-left">
            <h3 className="text-sm font-bold font-mono text-slate-300 mb-5 flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              BRIEFING DATA CONFIG
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-2">SCIENTIST / COMPILER NAME:</label>
                <input
                  type="text"
                  id="input_scientist_name"
                  value={scientistName}
                  onChange={(e) => setScientistName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2.5 font-mono text-xs text-white focus:outline-none focus:border-cyan-500/50"
                  placeholder="Enter scientist's credentials..."
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-2">TELEMETRY SOURCES:</label>
                <div className="p-3 bg-slate-900/30 rounded border border-slate-850/80 space-y-2">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-400">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Aditya-L1 SoLEXS Spectrographics</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-400">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Aditya-L1 HEL1OS Magnetograms</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-400">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>SHAP Explanations Model Matrix</span>
                  </div>
                </div>
              </div>

              <button
                id="btn_trigger_brief_generation"
                onClick={handleGenerate}
                disabled={generating}
                className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono text-xs rounded uppercase flex items-center justify-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(34,211,238,0.3)] cursor-pointer"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Synthesizing heliophysics brief...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Create Heliophysics Brief
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Past Briefs Tray */}
          {reports.length > 0 && (
            <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-900 text-left">
              <h3 className="text-sm font-bold font-mono text-slate-300 mb-4">ARCHIVED ADVISORY RECORDS</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {reports.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setActiveReport(r)}
                    className={`w-full p-2.5 rounded border font-mono text-left block text-[10px] transition-all cursor-pointer ${
                      activeReport?.id === r.id
                        ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                        : "bg-slate-900/40 border-slate-850 hover:border-slate-800 text-slate-400"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold">{r.id}</span>
                      <span className="text-[8px] text-slate-500">{new Date(r.timestamp).toLocaleTimeString().substring(0, 5)}</span>
                    </div>
                    <p className="truncate text-[9.5px] text-slate-300 leading-none">{r.scientist}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Scientific journal PDF-Styled Print Container */}
        <div className="lg:col-span-8 print:w-full">
          <AnimatePresence mode="wait">
            {activeReport ? (
              <motion.div
                key={activeReport.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Print Control Ribbon (hidden when printing) */}
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-lg flex justify-between items-center print:hidden">
                  <span className="text-[10px] text-cyan-400 font-mono flex items-center gap-1.5 font-bold">
                    <CheckCircle className="w-3.5 h-3.5" />
                    REPORT COMPILED SUCCESSFULLY • {activeReport.id}
                  </span>
                  <button
                    id="btn_trigger_report_print"
                    onClick={handlePrint}
                    className="px-3 py-1 bg-slate-900 hover:bg-slate-850 text-xs font-mono text-slate-100 border border-slate-800 rounded flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print / Export PDF
                  </button>
                </div>

                {/* The Paper Sheet */}
                <div 
                  id="scientific_report_paper"
                  className="bg-white text-slate-900 p-8 sm:p-12 shadow-2xl border border-slate-300 text-left relative overflow-hidden font-serif print:shadow-none print:border-none print:p-0"
                >
                  {/* Astronomical Header Seal decoration */}
                  <div className="border-b-2 border-slate-900 pb-5 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
                    <div>
                      <div className="flex items-center gap-2 font-sans font-extrabold tracking-widest text-[11px] text-cyan-700 uppercase mb-2">
                        <Compass className="w-4 h-4 fill-cyan-500/10 stroke-[2.5]" />
                        SOLARIX SPACE TELEMETRY ADVISORY
                      </div>
                      <h1 className="text-2xl font-black tracking-tight uppercase leading-none font-sans text-slate-900">
                        OFFICIAL SPACE INTELLIGENCE JOURNAL
                      </h1>
                    </div>
                    <div className="text-right font-mono text-[9px] text-slate-500 space-y-0.5 leading-tight">
                      <p>DOCUMENT ID: <span className="font-bold text-slate-800">{activeReport.id}</span></p>
                      <p>TRANSIT TIME UTC: <span className="text-slate-800">{new Date(activeReport.timestamp).toUTCString()}</span></p>
                      <p>CLASSIFICATION: <span className="text-red-700 font-bold">UNRESTRICTED HEAVY ANALYSIS</span></p>
                    </div>
                  </div>

                  {/* Scientific metadata */}
                  <div className="grid grid-cols-2 gap-4 pb-4 mb-6 border-b border-slate-200 font-sans text-[11px] text-slate-600">
                    <div>
                      <p className="font-bold uppercase text-[9px] text-slate-400">LEAD HELIOPHYCS OFFICER</p>
                      <p className="text-slate-900 font-semibold">{activeReport.scientist}</p>
                    </div>
                    <div>
                      <p className="font-bold uppercase text-[9px] text-slate-400">TELEMETRY PLATFORM</p>
                      <p className="text-slate-900 font-semibold">Joined Aditya-L1 SoLEXS / HEL1OS Spectrochemical arrays</p>
                    </div>
                  </div>

                  {/* Body Paragraphs styled like academic papers */}
                  <div id="journal_body" className="space-y-6 text-sm text-slate-800 leading-relaxed text-justify">
                    
                    <div>
                      <h3 className="font-sans font-bold text-xs uppercase text-slate-900 tracking-wide mb-1.5 border-b border-slate-100 pb-0.5">
                        I. Unified Dataset Diagnostics
                      </h3>
                      <p>{activeReport.datasetSummary}</p>
                    </div>

                    <div>
                      <h3 className="font-sans font-bold text-xs uppercase text-slate-900 tracking-wide mb-1.5 border-b border-slate-100 pb-0.5">
                        II. Electromagnetic Spectrometry & Activity Trends
                      </h3>
                      <p>{activeReport.activityTrends}</p>
                    </div>

                    <div>
                      <h3 className="font-sans font-bold text-xs uppercase text-slate-900 tracking-wide mb-1.5 border-b border-slate-100 pb-0.5">
                        III. Ionospheric blackouts & Planetary Hazard Assessment
                      </h3>
                      <p>{activeReport.threatAssessment}</p>
                    </div>

                    <div>
                      <h3 className="font-sans font-bold text-xs uppercase text-slate-900 tracking-wide mb-1.5 border-b border-slate-100 pb-0.5">
                        IV. Machine Learning Eruption Forecasting & Findings
                      </h3>
                      <p>{activeReport.modelFindings}</p>
                      <p className="mt-2 text-slate-600 italic text-xs">
                        {activeReport.forecastResults}
                      </p>
                    </div>

                  </div>

                  {/* Signature block */}
                  <div className="mt-12 pt-8 border-t border-slate-200 flex justify-between items-center font-sans text-[11px] text-slate-500">
                    <div>
                      <p className="font-bold text-slate-400 text-[9px] uppercase">COOPERATING CENTERS</p>
                      <p>KODAIKANAL HELIOPHYSICAL OBSERVATORY / ML DESK</p>
                    </div>
                    <div className="text-right">
                      <div className="font-serif italic text-base text-slate-800 mb-1 leading-none">
                        {activeReport.scientist.split(" - ")[0]}
                      </div>
                      <div className="h-0.5 w-32 bg-slate-400 inline-block" />
                      <p className="text-[9px] uppercase text-slate-400 font-bold mt-1">E-SIGNATURE AUTHORIZED</p>
                    </div>
                  </div>

                  {/* Watermark */}
                  <div className="absolute -bottom-8 -right-8 w-44 h-44 border border-cyan-500/5 rounded-full pointer-events-none flex items-center justify-center font-sans font-black text-cyan-500/3 select-none text-[32px] tracking-widest rotate-12">
                    SOLARIX L1
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-120 bg-slate-950/20 rounded-xl border border-slate-900 flex flex-col items-center justify-center text-slate-500 font-mono text-xs">
                <FileText className="w-10 h-10 mb-3 text-slate-700 stroke-[1.5]" />
                FILL USER CONFIGURATION ON THE LEFT PANEL AND CLICK GENERATE TO TRANSCRIBE JOURNAL
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
