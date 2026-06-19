import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Radio, Heart, Activity, AlertCircle, Play, Pause, Zap, ShieldAlert, Cpu } from 'lucide-react';
import { DatasetRow, AlertItem } from '../types';

interface RealTimeFeedProps {
  initialData: DatasetRow[];
}

export default function RealTimeFeed({ initialData }: RealTimeFeedProps) {
  const [dataPoints, setDataPoints] = useState<DatasetRow[]>(() => {
    return initialData.length > 0 ? initialData.slice(-30) : [];
  });
  const [isActive, setIsActive] = useState(true);
  const [tickCount, setTickCount] = useState(0);
  const [currentSoft, setCurrentSoft] = useState(1.8e-5);
  const [currentHard, setCurrentHard] = useState(650);
  const [liveAlerts, setLiveAlerts] = useState<AlertItem[]>([
    {
      id: "RT-1",
      timestamp: "03:00",
      level: "SUCCESS",
      source: "ALERT_ENGINE",
      message: "Synchronous telemetry tracking established on 10 keV HEL1OS core and 1 keV SoLEXS thermal bands.",
      value: "OK"
    }
  ]);

  // Sync state if initialData becomes available later
  useEffect(() => {
    if (initialData.length > 0 && dataPoints.length === 0) {
      setDataPoints(initialData.slice(-30));
    }
  }, [initialData, dataPoints.length]);

  // Handle stream initialization and data point additions (4s intervals)
  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setTickCount(prev => prev + 1);

      // Create noise and spikes around certain ticks
      const i = tickCount + 30;
      let softFlux = 1.2e-6 + (Math.sin(i / 10) * 4e-7);
      let hardFlux = 22 + (Math.sin(i / 8) * 8);

      // Random spike triggers to make graphs look incredibly dynamic
      const triggerExtremity = Math.random() > 0.85;
      if (triggerExtremity) {
        softFlux += 4.5e-5; // inject flare state
        hardFlux += 1500;   // impulsive bremsstrahlung count spike
        
        // Add live alert to notification tray
        const newAlert: AlertItem = {
          id: `RT-A-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString().substring(0, 5),
          level: "CRITICAL",
          source: "HEL1OS",
          message: "Bremsstrahlung spike exceeded risk trigger 1200 counts/sec, magnetic instability expected.",
          value: Math.round(hardFlux)
        };
        setLiveAlerts(prev => [newAlert, ...prev].slice(0, 8));
      } else if (Math.random() > 0.7) {
        softFlux += 1.1e-5; // moderate flash
        hardFlux += 400;

        const newAlert: AlertItem = {
          id: `RT-A-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString().substring(0, 5),
          level: "WARNING",
          source: "SoLEXS",
          message: "Thermal flux ramp-up detected on active region loop.",
          value: Number(softFlux.toExponential(2))
        };
        setLiveAlerts(prev => [newAlert, ...prev].slice(0, 8));
      }

      setCurrentSoft(softFlux);
      setCurrentHard(Math.round(hardFlux));

      setDataPoints(prev => {
        const nextTime = new Date();
        const timestamp = nextTime.toLocaleTimeString().substring(0, 5);
        
        const newRow: DatasetRow = {
          timestamp,
          softFlux: Number(softFlux.toExponential(4)),
          hardFlux: Math.round(hardFlux),
          softMa: Number((softFlux * 1.05).toExponential(4)),
          hardMa: Math.round(hardFlux * 1.02),
          softSdev: Number((softFlux * 0.1).toExponential(4)),
          rateOfChange: Number((softFlux * 0.2).toExponential(4)),
          softHardRatio: Number((hardFlux > 0 ? softFlux / (hardFlux * 1e-8) : 0).toFixed(2)),
          crossCorr: 0.74,
          energyTrend: Number((softFlux * 2).toExponential(4)),
          isPeak: triggerExtremity,
          isSpike: !triggerExtremity && hardFlux > 300,
          forecastFlux: Number((softFlux * (1 + (Math.sin(i / 4) * 0.12))).toExponential(4))
        };

        return [...prev.slice(1), newRow];
      });

    }, 4000);

    return () => clearInterval(timer);
  }, [isActive, tickCount]);

  // Safety checks if datasets are empty
  const graphData = dataPoints.length > 0 ? dataPoints : Array.from({ length: 24 }).map((_, i) => ({
    timestamp: `${10 + i}:00`,
    softFlux: 1.2e-6,
    hardFlux: 25,
    forecastFlux: 1.5e-6
  }));

  // Forecast projections
  const forecastData = graphData.map(d => ({
    time: d.timestamp,
    "Thermal (Real)": d.softFlux,
    "Thermal (Forecast)": d.forecastFlux ?? d.softFlux * 1.1
  }));

  // Threat score metrics representation (dynamic indicators)
  const isSpiking = currentSoft > 1e-5;
  const isExtreme = currentSoft > 1e-4;

  return (
    <div id="realtime_monitoring_center" className="space-y-8">
      {/* Title Header Block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
        <div className="text-left">
          <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
            <Radio className="w-5 h-5 text-[rgba(16,185,129,0.8)] animate-pulse" />
            MISSION CONTROL REAL-TIME MONITORING CENTER
          </h2>
          <p className="text-slate-500 text-xs font-mono">
            Live-updating spectrochemical solar observatory arrays. Continual streaming telemetry feeds from Aditya-L1 satellite payload.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Pause or Play telemetry streams */}
          <button
            id="toggle_stream_active"
            onClick={() => setIsActive(!isActive)}
            className={`px-4 py-2 text-xs font-mono font-bold rounded flex items-center gap-2 border transition-all cursor-pointer ${
              isActive 
                ? "bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20" 
                : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
            }`}
          >
            {isActive ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Disconnect Stream
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Initialize Stream
              </>
            )}
          </button>

          <span className="text-xs font-mono text-slate-500 bg-slate-950 border border-slate-800 px-3 py-2 rounded">
            TICK INCREMENTS: <span className="text-white font-bold">{tickCount}</span>
          </span>
        </div>
      </div>

      {/* Top Banner Warning State alerts */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Metric Card 1: Live soft x-ray */}
        <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl relative overflow-hidden text-left">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-slate-500 uppercase">Live Soft X-Ray (SoLEXS)</span>
            {isSpiking && <span className="text-[8px] bg-amber-500/20 border border-amber-500/30 text-amber-400 font-mono px-1.5 rounded animate-pulse">SPIKE RISK</span>}
          </div>
          <p className="text-xl font-extrabold font-mono text-white mt-2 leading-none">
            {currentSoft.toExponential(3)} <span className="text-[10px] text-slate-500">W/m²</span>
          </p>
          <div className="flex items-center gap-1 text-[9px] font-mono text-slate-400 mt-2">
            <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span>Thermal ionization rate</span>
          </div>
        </div>

        {/* Metric Card 2: Live hard x-ray */}
        <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl relative overflow-hidden text-left">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-slate-500 uppercase">Live Hard X-Ray (HEL1OS)</span>
            {isSpiking && <span className="text-[8px] bg-rose-500/20 border border-rose-500/30 text-rose-400 font-mono px-1.5 rounded animate-bounce">IMPACT STATE</span>}
          </div>
          <p className="text-xl font-extrabold font-mono text-amber-400 mt-2 leading-none">
            {currentHard} <span className="text-[10px] text-slate-500">Counts/Sec</span>
          </p>
          <div className="flex items-center gap-1 text-[9px] font-mono text-slate-400 mt-2">
            <Cpu className="w-3 h-3 text-amber-400" />
            <span>Non-thermal accelerator matrix</span>
          </div>
        </div>

        {/* Metric Card 3: SASI Level indicator */}
        <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl relative overflow-hidden text-left">
          <span className="text-[10px] font-mono text-slate-500 uppercase block">Telemetry SASI Scale</span>
          <p className={`text-xl font-extrabold font-mono mt-2 leading-none ${isExtreme ? "text-rose-400" : "text-cyan-400"}`}>
            {isExtreme ? "94.2 (CRITICAL)" : isSpiking ? "68.5 (UNSTABLE)" : "32.4 (ACTIVE)"}
          </p>
          <div className="flex items-center gap-1 text-[9px] font-mono text-slate-400 mt-2">
            <ShieldAlert className="w-3 h-3 text-rose-500" />
            <span>Atmosphere ionization index</span>
          </div>
        </div>

        {/* Metric Card 4: Satellite status heartbeat loop */}
        <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl relative overflow-hidden text-left">
          <span className="text-[10px] font-mono text-slate-500 uppercase block">Telemetry Uplink</span>
          <p className="text-xl font-extrabold font-mono text-cyan-400 mt-2 leading-none flex items-center gap-2">
            <Heart className="w-4 h-4 fill-cyan-500 animate-pulse text-cyan-500" />
            NOMINAL
          </p>
          <div className="text-[9px] font-mono text-slate-500 mt-2">
            L1 Lag-time offset: ~4.98 seconds
          </div>
        </div>
      </div>

      {/* Main Chart Dashboard Boards */}
      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* Light curves charts */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-6 bg-slate-950/60 backdrop-blur-md border border-slate-900 rounded-xl text-left">
            <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider mb-5 flex items-center justify-between">
              <span>UNIFIED SOLEXS SOFT SOLAR X-RAY FLUX CHART</span>
              <span className="text-[10px] font-mono text-cyan-400 animate-pulse">● LIVE UPDATE</span>
            </h3>

            {/* Recharts Live Line plot */}
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={graphData}
                  margin={{ top: 5, right: 10, left: -25, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" />
                  <XAxis dataKey="timestamp" stroke="#475569" fontSize={9} />
                  <YAxis stroke="#475569" fontSize={9} domain={['auto', 'auto']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'monospace' }}
                    labelClassName="text-slate-400"
                  />
                  <Line type="monotone" dataKey="softFlux" stroke="#22d3ee" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="softMa" stroke="#3b82f6" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hard Light curves charts */}
          <div className="p-6 bg-slate-950/60 backdrop-blur-md border border-slate-900 rounded-xl text-left">
            <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider mb-5 flex items-center justify-between">
              <span>HEL1OS HARD X-RAY COUNTS SPECTRUM CHART</span>
              <span className="text-[10px] font-mono text-amber-500">● LIVE INCIDENT ACCELERATOR</span>
            </h3>

            {/* Recharts Live Line plot */}
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={graphData}
                  margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" />
                  <XAxis dataKey="timestamp" stroke="#475569" fontSize={9} />
                  <YAxis stroke="#475569" fontSize={9} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'monospace' }}
                    labelClassName="text-slate-400"
                  />
                  <Line type="monotone" dataKey="hardFlux" stroke="#f59e0b" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3-Hour Predictive Forecasting Graph */}
          <div className="p-6 bg-slate-950/60 backdrop-blur-md border border-slate-900 rounded-xl text-left">
            <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider mb-5">
              FORECASTED DEEP MODEL PROJECTIONS (3-HOUR LEADING WAVE)
            </h3>

            {/* Recharts Live Line plot with projection */}
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={forecastData}
                  margin={{ top: 5, right: 10, left: -25, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" />
                  <XAxis dataKey="time" stroke="#475569" fontSize={9} />
                  <YAxis stroke="#475569" fontSize={9} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'monospace' }}
                    labelClassName="text-slate-400"
                  />
                  <Line type="monotone" dataKey="Thermal (Real)" stroke="#22d3ee" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Thermal (Forecast)" stroke="#fbbf24" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Live alarm warnings timeline (stream) */}
        <div className="lg:col-span-4 p-6 bg-slate-950/60 border border-slate-900 rounded-xl text-left flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider mb-5 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-rose-500 animate-pulse" />
              Observatory Livestream notification tray
            </h3>
            <p className="text-[11px] text-slate-500 font-mono mb-4 leading-relaxed">
              Timestamps match telemetry arrivals. Triggers are automatically evaluated when a non-thermal bremsstrahlung jump hits thresholds.
            </p>
          </div>

          <div className="space-y-3 h-[42rem] overflow-y-auto pr-1 flex-1">
            <AnimatePresence>
              {liveAlerts.map(alert => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3.5 rounded bg-slate-900 border border-slate-850 flex flex-col gap-1.5 relative"
                >
                  <span className={`absolute top-2.5 right-2 px-1 text-[8px] font-mono rounded ${
                    alert.level === 'CRITICAL' ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    : alert.level === 'WARNING' ? "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                    : alert.level === 'SUCCESS' ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                    : "bg-slate-950 text-slate-400 border border-slate-800"
                  }`}>
                    {alert.level}
                  </span>

                  <p className="text-[9px] font-mono text-slate-400 flex items-center gap-2">
                    <span className="text-cyan-400">[{alert.source}]</span>
                    <span>T- {alert.timestamp}</span>
                  </p>
                  
                  <p className="text-[10px] font-mono text-slate-300 leading-relaxed">
                    {alert.message}
                  </p>

                  <div className="flex justify-between items-center pt-2 mt-2 border-t border-slate-900/60 text-[9px] font-mono">
                    <span className="text-slate-500 font-bold">VAL:</span>
                    <span className="text-white font-bold">{alert.value}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
