import React from 'react';
import { motion } from 'motion/react';
import { Compass, FileSpreadsheet, Shield, Radio, FileText, AlertTriangle, ChevronRight, Menu } from 'lucide-react';
import { ThreatLevel } from '../types';

interface NavigationProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  threatLevel: ThreatLevel;
}

export default function Navigation({ currentTab, onTabChange, threatLevel }: NavigationProps) {
  
  const tabs = [
    { id: 'landing', label: 'MAIN COMPASS', icon: Compass },
    { id: 'training', label: 'TRAINING CENTER', icon: FileSpreadsheet },
    { id: 'threat', label: 'THREAT ADVISORIES', icon: Shield },
    { id: 'realtime', label: 'REAL-TIME LAUNCHER', icon: Radio },
    { id: 'brief', label: 'AI SCIENTIFIC BRIEFS', icon: FileText }
  ];

  // Dynamic alert indicators
  const alertColor = threatLevel === 'EXTREME' ? 'bg-rose-500 text-rose-500 border-rose-500/20'
    : threatLevel === 'HIGH' ? 'bg-amber-500 text-amber-500 border-amber-500/20'
    : threatLevel === 'MODERATE' ? 'bg-yellow-400 text-yellow-400 border-yellow-500/10'
    : 'bg-cyan-400 text-cyan-400 border-cyan-500/10';

  return (
    <div id="solarix_primary_navigation" className="bg-slate-900/80 border-b border-cyan-500/30 sticky top-0 z-50 backdrop-blur-sm print:hidden">
      
      {/* Ticker Banner */}
      <div className="bg-slate-950 border-b border-slate-900 py-1 text-[9px] font-mono text-slate-500 uppercase overflow-hidden whitespace-nowrap relative">
        <div className="inline-block animate-[marquee_25s_linear_infinite] pl-4">
          ADITYA-L1 ORBITAL COORDINATES: LAGRANGIAN POINT L1 (OK) • TELEMETRY UPLINK STABLE • ACTIVE AR3664 MAGNETOGRAM SHEARING RECORDED • CORONAL MASS EJECTION WARNING CURRENTLY ON ALERT LEVEL BLUE • SOLAR STORM ADVISORIES TRANSITED TO 3000 INGRESS REVERSE PROXY
        </div>
        <div className="absolute top-0 right-0 h-full bg-slate-950 pl-4 pr-3 text-cyan-400 font-black flex items-center gap-1.5 border-l border-slate-900">
          <ChevronRight className="w-2.5 h-2.5" />
          <span>PORT 3000 STABLE</span>
        </div>
      </div>

      {/* Main bar */}
      <div className="container mx-auto px-4 max-w-7xl h-16 flex justify-between items-center gap-4">
        {/* LOGO area */}
        <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => onTabChange('landing')}>
          <div className="w-10 h-10 bg-gradient-to-tr from-cyan-600 to-amber-500 rounded-lg flex items-center justify-center p-[1px] shadow-[0_0_15px_rgba(34,211,238,0.4)]">
            <div className="w-full h-full bg-slate-950 rounded-lg flex items-center justify-center">
              <Compass className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div className="text-left">
            <span className="font-mono font-black text-sm tracking-widest text-slate-100">SOLARIX <span className="text-cyan-400 text-[10px] align-top font-mono tracking-normal ml-1">v2.4.0</span></span>
            <p className="text-[7.5px] font-mono tracking-widest text-cyan-400 leading-none uppercase">AI-Powered Solar Intelligence Platform</p>
          </div>
        </div>

        {/* Dynamic Warning box */}
        <div className="hidden lg:flex items-center gap-3 px-4 py-1.5 bg-slate-950/80 border border-slate-800 rounded-lg">
          <div className="relative flex items-center justify-center">
            <span className={`absolute inline-flex h-2.5 w-2.5 rounded-full ${alertColor} opacity-75 animate-ping`} />
            <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${alertColor}`} />
          </div>
          
          <span className="text-[10px] font-mono text-slate-400">
            MAGNETOSPHERE THREAT LEVEL: <span className="font-extrabold text-white">{threatLevel}</span>
          </span>
        </div>

        {/* Dynamic tab selectors */}
        <div className="flex items-center gap-1 md:gap-2">
          {tabs.map((tab) => {
            const ActiveIcon = tab.icon;
            const active = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`navigation_tab_${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`px-3 py-1.5 rounded text-[10px] font-mono uppercase font-bold tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  active
                    ? "bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]"
                    : "bg-transparent border border-transparent text-slate-500 hover:text-cyan-400 hover:border-slate-800"
                }`}
              >
                <ActiveIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
