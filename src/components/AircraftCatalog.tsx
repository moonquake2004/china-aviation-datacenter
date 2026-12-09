import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Plus, Check, ChevronRight } from 'lucide-react';
import {
  ALL_AIRCRAFT_SPECS,
  type AircraftCategory,
  type AircraftSpec,
  type AirlineDataset,
  type Manufacturer,
} from '../data/fleetData';
import { AnimatedNumber } from './AnimatedNumber';
import { LiquidGlassCard } from './LiquidGlassCard';

interface AircraftCatalogProps {
  dataset: AirlineDataset;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onSelectAircraft: (aircraft: AircraftSpec) => void;
  initialManufacturer?: '全部' | Manufacturer;
}

const MANUFACTURERS: Array<'全部' | Manufacturer> = ['全部', 'Airbus', 'Boeing', 'COMAC', 'Bombardier'];
const CATEGORIES: Array<'全部' | AircraftCategory> = [
  '全部',
  '宽体客机',
  '窄体客机',
  '支线客机',
  '全货机',
];

const MFG_BADGE: Record<Manufacturer, string> = {
  Airbus: 'bg-sky-500/15 text-sky-700 ring-sky-500/30 dark:text-sky-300',
  Boeing: 'bg-indigo-500/15 text-indigo-700 ring-indigo-500/30 dark:text-indigo-300',
  COMAC: 'bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300',
  Bombardier: 'bg-amber-500/15 text-amber-700 ring-amber-500/30 dark:text-amber-300',
};

export function AircraftCatalog({
  dataset,
  compareIds,
  onToggleCompare,
  onSelectAircraft,
  initialManufacturer = '全部',
}: AircraftCatalogProps) {
  const [mfgFilter, setMfgFilter] = useState<'全部' | Manufacturer>(initialManufacturer);
  const [catFilter, setCatFilter] = useState<'全部' | AircraftCategory>('全部');
  const [query, setQuery] = useState('');

  const activeSpecs = useMemo(
    () => ALL_AIRCRAFT_SPECS.filter((s) => dataset.activeSpecIds.includes(s.id)),
    [dataset]
  );

  const filtered = useMemo(() => {
    return activeSpecs.filter((item) => {
      if (mfgFilter !== '全部' && item.manufacturer !== mfgFilter) return false;
      if (catFilter !== '全部' && item.category !== catFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${item.model} ${item.icaoCode} ${item.engines} ${item.primaryRoutes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeSpecs, mfgFilter, catFilter, query]);

  return (
    <div className="space-y-5">
      <LiquidGlassCard className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/50 p-1 dark:border-white/10 dark:bg-white/5">
            {MANUFACTURERS.map((m) => {
              const active = mfgFilter === m;
              return (
                <button
                  key={m}
                  onClick={() => setMfgFilter(m)}
                  className="relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-mfg-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-sky-500/20 ring-1 ring-sky-500/35"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      active
                        ? 'text-sky-700 dark:text-sky-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-white/50 p-1 dark:border-white/10 dark:bg-white/5">
            {CATEGORIES.map((c) => {
              const active = catFilter === c;
              return (
                <button
                  key={c}
                  onClick={() => setCatFilter(c)}
                  className="relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-cat-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-white/15"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      active
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {c}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索机型、ICAO 代码或发动机..."
            className="w-full rounded-xl border border-slate-200/80 bg-white/60 py-1.5 pr-3 pl-9 text-xs text-slate-900 placeholder-slate-400 focus:border-sky-500/60 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder-slate-500"
          />
        </div>
      </LiquidGlassCard>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {dataset.shortName}共检索到{' '}
          <AnimatedNumber
            value={filtered.length}
            className="font-bold text-slate-900 dark:text-slate-200"
          />{' '}
          款现役主力机型
        </span>
        <span>点击卡片查看完整客舱布局与航线定位</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item, idx) => {
          const isCompared = compareIds.includes(item.id);
          return (
            <LiquidGlassCard
              key={item.id}
              interactive
              tilt
              delay={Math.min(idx * 0.025, 0.2)}
              onClick={() => onSelectAircraft(item)}
              className="group flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ${
                        MFG_BADGE[item.manufacturer]
                      }`}
                    >
                      {item.manufacturer}
                    </span>
                    <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-white/10 dark:text-slate-300">
                      {item.icaoCode}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{item.category}</span>
                </div>

                <h3 className="mt-3 text-base font-semibold text-slate-900 transition-colors group-hover:text-sky-600 dark:text-slate-100 dark:group-hover:text-sky-300">
                  {item.model}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {item.exactCountNote}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200/60 bg-white/45 p-3 text-xs dark:border-white/10 dark:bg-white/5">
                  <div>
                    <span className="text-slate-400 dark:text-slate-500">航程</span>
                    <div className="mt-0.5 font-medium text-slate-800 tabular-nums dark:text-slate-200">
                      {item.rangeLabel}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-slate-500">巡航速度</span>
                    <div className="mt-0.5 font-medium text-slate-800 tabular-nums dark:text-slate-200">
                      {item.cruiseMach}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-slate-500">翼展</span>
                    <div className="mt-0.5 font-medium text-slate-800 tabular-nums dark:text-slate-200">
                      {item.wingspanM} m
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-slate-500">典型座位数</span>
                    <div className="mt-0.5 font-medium text-slate-800 tabular-nums dark:text-slate-200">
                      {item.typicalSeats ? `${item.typicalSeats} 座` : '全货机'}
                    </div>
                  </div>
                </div>

                <p className="mt-3 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                  发动机：{item.engines}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 dark:border-white/10">
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCompare(item.id);
                  }}
                  className={`inline-flex items-center gap-1 overflow-hidden rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    isCompared
                      ? 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300'
                      : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15'
                  }`}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={isCompared ? 'added' : 'add'}
                      initial={{ opacity: 0, filter: 'blur(2px)', scale: 0.95 }}
                      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                      exit={{ opacity: 0, filter: 'blur(2px)', scale: 0.95 }}
                      transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                      className="inline-flex items-center gap-1"
                    >
                      {isCompared ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      <span>{isCompared ? '已加入对比' : '加入对比'}</span>
                    </motion.span>
                  </AnimatePresence>
                </motion.button>

                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-sky-600 transition-transform group-hover:translate-x-0.5 dark:text-sky-400">
                  详情
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </LiquidGlassCard>
          );
        })}
      </div>
    </div>
  );
}
