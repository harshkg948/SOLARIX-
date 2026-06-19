import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Shield, ShieldAlert, Sparkles, Activity, AlertTriangle, Radio, RefreshCw, Compass } from 'lucide-react';
import { ThreatIntelligence, HistoricalMatch, AlertItem, DatasetRow, ThreatLevel } from '../types';

interface ThreatIntelligenceProps {
  currentThreat: ThreatIntelligence | null;
  historicalMatches: HistoricalMatch[];
  alerts: AlertItem[];
  onSimulateThreat: (softFlux: number, hardFlux: number) => void;
  dataset: DatasetRow[];
}

export default function ThreatIntelligenceView({
  currentThreat,
  historicalMatches,
  alerts,
  onSimulateThreat,
  dataset
}: ThreatIntelligenceProps) {
  const [filterLevel, setFilterLevel] = useState<'ALL' | 'INFO' | 'WARNING' | 'CRITICAL'>('ALL');
  const [simSoft, setSimSoft] = useState<"QUIET" | "ELEVATED" | "CRITICAL">("ELEVATED");
  const [loadingSim, setLoadingSim] = useState(false);

  // Trigger scenario updates
  const handleScenarioChange = (level: "QUIET" | "ELEVATED" | "CRITICAL") => {
    setSimSoft(level);
    let soft = 1.6e-6;
    let hard = 40;

    if (level === "ELEVATED") {
      soft = 4.2e-5;
      hard = 1800;
    } else if (level === "CRITICAL") {
      soft = 2.4e-4;
      hard = 8500;
    }

    setLoadingSim(true);
    setTimeout(() => {
      onSimulateThreat(soft, hard);
      setLoadingSim(false);
    }, 400);
  };

  // Safe variables fallback
  const threatScore = currentThreat?.score ?? 48;
  const threatLevel: ThreatLevel = currentThreat?.threatLevel ?? 'MODERATE';
  const probability = currentThreat?.flareProbability ?? 45;
  const confidence = currentThreat?.forecastConfidence ?? 91;
  const aiSummary = currentThreat?.aiSummary ?? "Current activity indicates stable space-weather with gradual magnetic thermal build-up.";

  // Calculate SASI Level
  const sasiValue = Math.min(100, Math.round(threatScore * 1.05 + 5));
  let sasiStatus = "Calm";
  let sasiColor = "text-cyan-400";
  let sasiBorder = "border-cyan-500/20";
  let sasiBg = "bg-cyan-500/10";

  if (sasiValue > 75) {
    sasiStatus = "Critical";
    sasiColor = "text-rose-400";
    sasiBorder = "border-rose-500/20";
    sasiBg = "bg-rose-500/10";
  } else if (sasiValue > 50) {
    sasiStatus = "Unstable";
    sasiColor = "text-amber-400";
    sasiBorder = "border-amber-500/20";
    sasiBg = "bg-amber-500/10";
  } else if (sasiValue > 25) {
    sasiStatus = "Active";
    sasiColor = "text-yellow-400";
    sasiBorder = "border-yellow-500/20";
    sasiBg = "bg-yellow-500/10";
  }

  // Generate simulated historical trend of SASI for Recharts visualization
  const sasiTrend = dataset.length > 0 
    ? dataset.map((d, i) => ({
        time: d.timestamp,
        sasi: Math.min(100, Math.max(10, Math.round((d.softFlux * 1.5e6) + (d.hardFlux * 0.015) + (Math.sin(i / 8) * 4))))
      })).slice(-24)
    : Array.from({ length: 24 }).map((_, i) => ({
        time: `${i}:00`,
        sasi: Math.round(30 + Math.sin(i / 3) * 15 + Math.random() * 5)
      }));

  // Filter alerts safely
  const filteredAlerts = alerts.filter(alert => {
    if (filterLevel === 'ALL') return true;
    return alert.level === filterLevel;
  });

  return (
    <div id="threat_intelligence_view" className="space-y-8">
      {/* Target Level Panel header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            SOLAR THREAT INTELLIGENCE & SENTIMENT CENTER
          </h2>
          <p className="text-slate-500 text-xs font-mono">
            Planetary hazards risk gauges, automated space weather Blackout advisories, and alert logs.
          </p>
        </div>

        {/* Dynamic Scenario Tester */}
        <div id="scenario_panel" className="bg-slate-950/80 p-1 border border-slate-800 rounded-lg flex items-center gap-1.5 shadow-inner">
          <span className="text-[10px] font-mono text-slate-500 px-2 uppercase">SCENARIO:</span>
          {(["QUIET", "ELEVATED", "CRITICAL"] as const).map((scen) => (
            <button
              key={scen}
              id={`test_scenario_${scen}`}
              onClick={() => handleScenarioChange(scen)}
              disabled={loadingSim}
              className={`px-3 py-1 text-[10px] font-mono cursor-pointer rounded transition-all ${
                simSoft === scen
                  ? scen === "QUIET" ? "bg-cyan-500/20 text-cyan-400 font-bold border border-cyan-500/30"
                    : scen === "ELEVATED" ? "bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30"
                    : "bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30"
                  : "bg-transparent text-slate-500 hover:text-slate-300"
              }`}
            >
              {scen}
            </button>
          ))}
        </div>
      </div>

      {loadingSim ? (
        <div className="h-96 bg-slate-950/20 rounded-xl border border-slate-900 flex flex-col items-center justify-center text-slate-400 font-mono text-xs">
          <RefreshCw className="w-8 h-8 mb-3 animate-spin text-cyan-400" />
          CALCULATING DYNAMIC TELEMETRY INTENSITIES...
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Column 1: Live Risk Gauge & Info summaries */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-900 relative text-center">
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-xl" />
              
              <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 mb-6 uppercase">
                SOLAR DISK THREAT LEVEL
              </h3>

              {/* Graphical Circular SVG threat gauge */}
              <div className="relative w-40 h-40 mx-auto flex items-center justify-center mb-6">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    className="stroke-[#090d16]"
                    strokeWidth="12"
                    fill="transparent"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke={
                      threatLevel === "EXTREME" ? "#f43f5e"
                      : threatLevel === "HIGH" ? "#f59e0b"
                      : threatLevel === "MODERATE" ? "#eab308"
                      : "#22d3ee"
                    }
                    strokeWidth="14"
                    fill="transparent"
                    strokeDasharray="440"
                    strokeDashoffset={440 - (440 * threatScore) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-700 ease-out"
                    style={{
                      filter: `drop-shadow(0 0 8px ${
                        threatLevel === "EXTREME" ? "rgba(244,63,94,0.4)"
                        : threatLevel === "HIGH" ? "rgba(245,158,11,0.4)"
                        : "rgba(34,211,238,0.3)"
                      })`
                    }}
                  />
                </svg>

                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-extrabold font-mono text-white tracking-tight">{threatScore}</span>
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest leading-none mt-1">SCORE / 100</span>
                </div>
              </div>

              {/* Threat Advisory classification tags */}
              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-850 inline-block w-full">
                <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">CURRENT DESIGNATION</p>
                <p className={`text-lg font-extrabold font-mono uppercase tracking-wider ${
                  threatLevel === "EXTREME" ? "text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.3)]"
                  : threatLevel === "HIGH" ? "text-amber-400"
                  : threatLevel === "MODERATE" ? "text-yellow-400"
                  : "text-cyan-400"
                }`}>
                  {threatLevel} RISK
                </p>
              </div>

              {/* Sub-Probability Details */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="p-3 bg-slate-900/30 rounded border border-slate-850/80 text-left">
                  <span className="text-[8px] text-slate-500 font-mono uppercase">FLARE PROBABILITY</span>
                  <p className="text-lg font-bold font-mono text-white mt-1">{probability}%</p>
                </div>
                <div className="p-3 bg-slate-900/30 rounded border border-slate-850/80 text-left">
                  <span className="text-[8px] text-slate-500 font-mono uppercase">CONFIDENCE SCALE</span>
                  <p className="text-lg font-bold font-mono text-white mt-1">{confidence}%</p>
                </div>
              </div>
            </div>

            {/* AI Advisor narrative box */}
            <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-930 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 text-slate-800">
                <Sparkles className="w-12 h-12 stroke-[1]" />
              </div>
              <h4 className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                AI ADITYA-L1 THREAT BRIEFING
              </h4>
              <p className="text-xs font-mono text-slate-300 leading-relaxed">
                "{aiSummary}"
              </p>
            </div>
          </div>

          {/* Column 2: SASI Sentiment Index + Historical Similarity Matches */}
          <div className="lg:col-span-8 space-y-6 text-left">
            {/* Solar Activity Sentiment Index (SASI) Custom Index */}
            <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-900">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-sm font-bold font-mono text-slate-300 uppercase">
                    Proprietary Space SASI Sentiment Index
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Combines magnetohydrodynamic (MHD) shear indicators with thermal Soft/Hard fluxes ratio values.
                  </p>
                </div>

                <div className={`px-2.5 py-1 rounded ${sasiBg} border ${sasiBorder} text-center`}>
                  <p className="text-[8px] text-slate-500 font-mono uppercase">SASI STATE</p>
                  <p className={`text-xs font-bold font-mono uppercase ${sasiColor}`}>{sasiStatus} ({sasiValue})</p>
                </div>
              </div>

              {/* Area graph representing SASI trends */}
              <div className="h-44 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={sasiTrend}
                    margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorSasi" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={sasiValue > 70 ? "#f43f5e" : "#22d3ee"} stopOpacity={0.2}/>
                        <stop offset="95%" stopColor={sasiValue > 70 ? "#f43f5e" : "#22d3ee"} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" />
                    <XAxis dataKey="time" stroke="#475569" fontSize={8} />
                    <YAxis stroke="#475569" fontSize={8} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'monospace' }}
                      labelClassName="text-slate-400"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="sasi" 
                      stroke={sasiValue > 70 ? "#f43f5e" : "#22d3ee"} 
                      strokeWidth={1.5}
                      fillOpacity={1} 
                      fill="url(#colorSasi)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Historical Matching Index Section */}
            <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-900">
              <h3 className="text-sm font-bold font-mono text-slate-300 mb-5 uppercase flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                HISTORICAL STORM PATTERN SIMILARITY SEARCH
              </h3>

              <div className="space-y-3">
                {historicalMatches.slice(0, 3).map((match, idx) => (
                  <div 
                    key={match.name} 
                    id={`match_event_${match.name}`}
                    className="p-4 bg-slate-900/40 hover:bg-slate-900/60 border border-slate-850/80 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all"
                  >
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono text-white">{match.name}</span>
                        <span className="text-[10px] bg-slate-950 text-amber-400 border border-slate-800 px-1.5 rounded font-mono">
                          CLASS {match.class}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {match.date}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono leading-relaxed">
                        {match.details}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-[8px] text-slate-500 font-mono uppercase">MHD SIMILARITY</p>
                      <p className="text-lg font-extrabold font-mono text-cyan-400">{match.similarity}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active alert panel engine search */}
            <div className="p-6 bg-slate-950/60 backdrop-blur-md rounded-xl border border-slate-900">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                <h3 className="text-sm font-bold font-mono text-slate-300 uppercase flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  Space weather Alert & Blockout Engine
                </h3>

                {/* Filter Levels toggles */}
                <div className="bg-slate-900 p-0.5 border border-slate-800 rounded flex gap-1 text-[9px] font-mono">
                  {(['ALL', 'INFO', 'WARNING', 'CRITICAL'] as const).map(lev => (
                    <button
                      key={lev}
                      onClick={() => setFilterLevel(lev)}
                      className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                        filterLevel === lev 
                          ? "bg-slate-800 text-slate-100 font-bold" 
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {lev}
                    </button>
                  ))}
                </div>
              </div>

              {/* Filtered alerts lists */}
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                <AnimatePresence>
                  {filteredAlerts.length > 0 ? (
                    filteredAlerts.map((alert) => (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-3 bg-slate-950/40 rounded border border-slate-900 flex justify-between items-center text-[10px] font-mono hover:bg-slate-900/20"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            alert.level === 'CRITICAL' ? "bg-rose-500 animate-ping"
                            : alert.level === 'WARNING' ? "bg-amber-400"
                            : "bg-cyan-400"
                          }`} />
                          
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            alert.level === 'CRITICAL' ? "bg-rose-950/30 text-rose-400 border border-rose-500/10"
                            : alert.level === 'WARNING' ? "bg-amber-950/30 text-amber-300 border border-amber-500/10"
                            : "bg-cyan-950/30 text-cyan-400 border border-cyan-500/10"
                          }`}>
                            {alert.level}
                          </span>

                          <span className="text-slate-500">[{alert.source}]</span>
                          <span className="text-slate-300">{alert.message}</span>
                        </div>

                        <div className="text-right text-slate-500 text-[9px]">
                          <span>{alert.timestamp}</span>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-xs font-mono text-slate-500">
                      No active alerts matched the selected filters.
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
