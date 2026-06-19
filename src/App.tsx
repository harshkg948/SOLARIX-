import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import LandingPage from './components/LandingPage';
import DatasetTraining from './components/DatasetTraining';
import ThreatIntelligenceView from './components/ThreatIntelligence';
import RealTimeFeed from './components/RealTimeFeed';
import BriefingGenerator from './components/BriefingGenerator';
import { DatasetRow, ThreatIntelligence, HistoricalMatch, AlertItem, ModelMetrics, FeatureImportance, ScientificReport } from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("landing");
  
  // Platform States
  const [dataset, setDataset] = useState<DatasetRow[]>([]);
  const [activeMetadata, setActiveMetadata] = useState<any>(null);
  const [trainedModel, setTrainedModel] = useState<{
    name: string;
    metrics: ModelMetrics;
    importances: FeatureImportance[];
    shapText: string;
  } | null>(null);

  // Threat & Sentiment States
  const [currentThreat, setCurrentThreat] = useState<ThreatIntelligence | null>(null);
  const [historicalMatches, setHistoricalMatches] = useState<HistoricalMatch[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [reports, setReports] = useState<ScientificReport[]>([]);

  // Initialize scientific sample telemetry datasets on startup
  useEffect(() => {
    // Populate historic pattern entries
    fetch("/api/historical-pattern", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentCurve: [] })
    })
      .then(res => res.json())
      .then(data => setHistoricalMatches(data.matches))
      .catch(err => console.error("Could not fetch historical matches", err));

    // Seed automatic scientific data spanning t-24 hours
    fetch("/api/dataset/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName: "SAMPLE_SOLAR_EXPLORATION_ADITYA_L1.zip" })
    })
      .then(res => res.json())
      .then(data => {
        setDataset(data.dataset);
        setActiveMetadata(data.metadata);

        // Preseed threat indicators
        fetch("/api/threat-intelligence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentActivity: { softFlux: 4.8e-5, hardFlux: 1950 } })
        })
          .then(res => res.json())
          .then(threatData => {
            setCurrentThreat(threatData);
            
            // Seed alerts tray
            setAlerts([
              {
                id: "A-1",
                timestamp: "03:01",
                level: "WARNING",
                source: "ALERT_ENGINE",
                message: "Magnetics flux tube shearing indices rising in coronal active spot.",
                value: "M-CLASS"
              },
              {
                id: "A-2",
                timestamp: "02:44",
                level: "INFO",
                source: "SoLEXS",
                message: "Lagrangian point L1 telemetry ping acknowledged.",
                value: "9ms"
              }
            ]);
          });
      })
      .catch(err => console.error("Could not upload seed dataset", err));
  }, []);

  // Handler: Dataset Loading Event
  const handleDatasetLoaded = (loadedData: DatasetRow[], meta: any) => {
    setDataset(loadedData);
    setActiveMetadata(meta);
    
    // Fetch newly calculated dynamic threat assessments
    const sampleRow = loadedData[80] || loadedData[loadedData.length - 1]; // Eruptive peak row
    handleSimulateThreat(sampleRow.softFlux, sampleRow.hardFlux);
    
    // Append a fresh info alert
    const newAlert: AlertItem = {
      id: `AL-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString().substring(0, 5),
      level: "SUCCESS" as any,
      source: "ALERT_ENGINE",
      message: `Extracted telemetry archive cleanly: Registered ${loadedData.length} records.`,
      value: `${loadedData.length} rows`
    };
    setAlerts(prev => [newAlert, ...prev]);
    setCurrentTab("training"); // advance view automatically for outstanding feedback!
  };

  // Handler: Model Training Complete
  const handleModelTrained = (modelName: string, metrics: ModelMetrics, importances: FeatureImportance[], shapText: string) => {
    setTrainedModel({
      name: modelName,
      metrics,
      importances,
      shapText
    });

    const newAlert: AlertItem = {
      id: `AL-M-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString().substring(0, 5),
      level: "INFO",
      source: "AI_FORECASTER",
      message: `Predictive temporal forecasting model [${modelName}] loaded to production memory.`,
      value: `${(metrics.accuracy * 100).toFixed(1)}% Acc`
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  // Handler: Trigger scenario simulations
  const handleSimulateThreat = async (softFlux: number, hardFlux: number) => {
    try {
      const res = await fetch("/api/threat-intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentActivity: { softFlux, hardFlux } })
      });
      const threatData = await res.json();
      setCurrentThreat(threatData);

      // Trigger critical alarms if severity warrants
      if (threatData.threatLevel === "EXTREME") {
        const criticalAlert: AlertItem = {
          id: `AL-CR-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString().substring(0, 5),
          level: "CRITICAL",
          source: "ALERT_ENGINE",
          message: "EXTREME SOLAR ERUPTION ALARM: Sub-thermal flare probability exceeds 90%.",
          value: `${threatData.score}/100`
        };
        setAlerts(prev => [criticalAlert, ...prev]);
      }
    } catch (err) {
      console.error("Threat simulation failed", err);
    }
  };

  // Handler: AI Scientific report builder
  const handleGenerateReport = async (scientistName: string): Promise<ScientificReport> => {
    const res = await fetch("/api/ai-brief/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportMeta: { scientistName } })
    });
    const report = await res.json();
    setReports(prev => [report, ...prev]);
    return report;
  };

  const handleEnterDashboard = (initialTab?: string) => {
    setCurrentTab(initialTab || "realtime");
  };

  return (
    <div className="bg-black min-h-screen text-slate-100 flex flex-col font-sans">
      {/* Navigation and state header indicator */}
      <Navigation 
        currentTab={currentTab} 
        onTabChange={setCurrentTab} 
        threatLevel={currentThreat?.threatLevel || "MODERATE"} 
      />

      {/* Primary viewport content */}
      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        {currentTab === 'landing' && (
          <LandingPage onEnterDashboard={handleEnterDashboard} />
        )}

        {currentTab === 'training' && (
          <DatasetTraining
            onDatasetLoaded={handleDatasetLoaded}
            dataset={dataset}
            activeMetadata={activeMetadata}
            onModelTrained={handleModelTrained}
            trainedModel={trainedModel}
          />
        )}

        {currentTab === 'threat' && (
          <ThreatIntelligenceView
            currentThreat={currentThreat}
            historicalMatches={historicalMatches}
            alerts={alerts}
            onSimulateThreat={handleSimulateThreat}
            dataset={dataset}
          />
        )}

        {currentTab === 'realtime' && (
          <RealTimeFeed initialData={dataset} />
        )}

        {currentTab === 'brief' && (
          <BriefingGenerator
            onGenerateReport={handleGenerateReport}
            reports={reports}
          />
        )}
      </main>
    </div>
  );
}
