import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Header, type TabKey } from './components/Header';
import { FleetOverview } from './components/FleetOverview';
import { LiveRadarView } from './components/LiveRadarView';
import { TailRegistryView } from './components/TailRegistryView';
import { AircraftCatalog } from './components/AircraftCatalog';
import { SpecComparator } from './components/SpecComparator';
import { FinancialAnalysisView } from './components/FinancialAnalysisView';
import { ProBlueprintView } from './components/ProBlueprintView';
import { CompetitivenessView } from './components/CompetitivenessView';
import { AiAnalystView } from './components/AiAnalystView';
import { AircraftDrawer } from './components/AircraftDrawer';
import { getAirlineDataset } from './services/aviationService';
import type { AircraftSpec, AirlineCode, Manufacturer } from './data/fleetData';

export function App() {
  const [selectedAirline, setSelectedAirline] = useState<AirlineCode>('CZ');
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [catalogMfgFilter, setCatalogMfgFilter] = useState<'全部' | Manufacturer>('全部');
  const [selectedAircraft, setSelectedAircraft] = useState<AircraftSpec | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(['a350-900', 'b787-9', 'c919']);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('cadc-theme');
    return saved === 'light' || saved === 'dark' ? saved : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('cadc-theme', theme);
  }, [theme]);

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const { data: dataset, provenance } = getAirlineDataset(selectedAirline);

  return (
    <MotionConfig reducedMotion="user">
    <div className="studio-grain relative min-h-screen overflow-x-hidden bg-[#EEF4FB] text-slate-900 transition-colors duration-300 dark:bg-[#050811] dark:text-slate-100">
      {/* Ambient Liquid Glass Backdrop Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-sky-500/18" />
        <div className="absolute top-1/4 -right-24 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/15" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-rose-300/20 blur-3xl dark:bg-rose-500/12" />
      </div>

      <div className="relative z-10">
        <Header
          dataset={dataset}
          selectedAirline={selectedAirline}
          onSelectAirline={setSelectedAirline}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          compareCount={compareIds.length}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        />

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedAirline}-${activeTab}`}
              initial={{ opacity: 0, scale: 0.992 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.992 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            >
              {activeTab === 'overview' && (
                <FleetOverview
                  dataset={dataset}
                  provenance={provenance}
                  onSelectAirline={setSelectedAirline}
                  onDrilldownManufacturer={(mfg) => {
                    setCatalogMfgFilter(mfg);
                    setActiveTab('catalog');
                  }}
                />
              )}
              {activeTab === 'tails' && <TailRegistryView key={dataset.code} dataset={dataset} />}
              {activeTab === 'catalog' && (
                <AircraftCatalog
                  key={`${dataset.code}-${catalogMfgFilter}`}
                  dataset={dataset}
                  compareIds={compareIds}
                  onToggleCompare={handleToggleCompare}
                  onSelectAircraft={setSelectedAircraft}
                  initialManufacturer={catalogMfgFilter}
                />
              )}
              {activeTab === 'compare' && (
                <SpecComparator compareIds={compareIds} onToggleCompare={handleToggleCompare} />
              )}
              {activeTab === 'radar' && <LiveRadarView />}
              {activeTab === 'financials' && <FinancialAnalysisView dataset={dataset} />}
              {activeTab === 'blueprint' && <ProBlueprintView />}
              {activeTab === 'competitiveness' && <CompetitivenessView />}
              {activeTab === 'analyst' && <AiAnalystView />}
            </motion.div>
          </AnimatePresence>
        </main>

        <AircraftDrawer
          aircraft={selectedAircraft}
          onClose={() => setSelectedAircraft(null)}
          isCompared={selectedAircraft ? compareIds.includes(selectedAircraft.id) : false}
          onToggleCompare={handleToggleCompare}
        />
      </div>
    </div>
    </MotionConfig>
  );
}

export default App;
