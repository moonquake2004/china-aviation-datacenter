import { AnimatePresence, motion } from 'framer-motion';
import { X, Compass, Gauge, Maximize2, Weight, Cpu, Users, MapPin, CheckCircle2 } from 'lucide-react';
import type { AircraftSpec } from '../data/fleetData';

interface AircraftDrawerProps {
  aircraft: AircraftSpec | null;
  onClose: () => void;
  isCompared: boolean;
  onToggleCompare: (id: string) => void;
}

export function AircraftDrawer({
  aircraft,
  onClose,
  isCompared,
  onToggleCompare,
}: AircraftDrawerProps) {
  return (
    <AnimatePresence>
      {aircraft && (
        <motion.div
          key="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-md dark:bg-black/60"
        >
          <motion.div
            key="drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass relative flex h-full w-full max-w-xl flex-col rounded-l-3xl border-l shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200/70 px-6 py-5 dark:border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-sky-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300">
                    {aircraft.icaoCode}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {aircraft.manufacturer} · {aircraft.category}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
                  {aircraft.model}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {aircraft.exactCountNote}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                aria-label="关闭详情"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  核心飞行与结构参数
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Compass className="h-3.5 w-3.5 text-sky-500" />
                      <span>航程 (Range)</span>
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {aircraft.rangeLabel}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Gauge className="h-3.5 w-3.5 text-emerald-500" />
                      <span>巡航速度</span>
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {aircraft.cruiseMach}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {aircraft.cruiseSpeedKmh}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Maximize2 className="h-3.5 w-3.5 text-indigo-500" />
                      <span>翼展 / 机长 / 机高</span>
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {aircraft.wingspanM} m
                      {aircraft.lengthM ? ` / ${aircraft.lengthM} m` : ''}
                      {aircraft.heightM ? ` / ${aircraft.heightM} m` : ''}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Weight className="h-3.5 w-3.5 text-amber-500" />
                      <span>MTOW / MLW</span>
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {aircraft.mtowLabel}
                    </div>
                    {aircraft.mlwLabel && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        MLW: {aircraft.mlwLabel}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <Cpu className="h-4 w-4 text-sky-500" />
                  <span>动力系统（发动机与推力）</span>
                </div>
                <p className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {aircraft.engines}
                </p>
                {aircraft.engineThrust && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    推力级别：{aircraft.engineThrust}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <Users className="h-4 w-4 text-rose-500" />
                    <span>南航典型客舱与座位布局</span>
                  </div>
                  {aircraft.typicalSeats && (
                    <span className="rounded-lg bg-slate-200/80 px-2 py-0.5 text-xs font-semibold text-slate-800 tabular-nums dark:bg-white/10 dark:text-slate-200">
                      {aircraft.typicalSeats} 座
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {aircraft.cabinLayout}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <MapPin className="h-4 w-4 text-emerald-500" />
                  <span>南航主力执飞航线网络</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {aircraft.primaryRoutes}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  机型核心特征
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {aircraft.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-500" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-200/70 px-6 py-4 dark:border-white/10">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => onToggleCompare(aircraft.id)}
                className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
                  isCompared
                    ? 'bg-rose-500/20 text-rose-700 ring-1 ring-rose-500/40 hover:bg-rose-500/30 dark:text-rose-300'
                    : 'bg-sky-500 text-white shadow-sm hover:bg-sky-400'
                }`}
              >
                {isCompared ? '移出性能对比' : '加入性能对比'}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={onClose}
                className="rounded-xl border border-slate-300/80 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-white/60 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
              >
                关闭
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
