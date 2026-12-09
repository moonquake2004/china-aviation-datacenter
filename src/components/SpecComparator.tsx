import { motion } from 'framer-motion';
import { Trash2, Plus, Compass } from 'lucide-react';
import { ALL_AIRCRAFT_SPECS } from '../data/fleetData';
import { AnimatedNumber } from './AnimatedNumber';
import { LiquidGlassCard } from './LiquidGlassCard';

interface SpecComparatorProps {
  compareIds: string[];
  onToggleCompare: (id: string) => void;
}

export function SpecComparator({ compareIds, onToggleCompare }: SpecComparatorProps) {
  const selected = ALL_AIRCRAFT_SPECS.filter((a) => compareIds.includes(a.id));
  const available = ALL_AIRCRAFT_SPECS.filter((a) => !compareIds.includes(a.id));

  const maxRange = Math.max(...selected.map((s) => s.rangeKm), 16000);
  const maxMtow = Math.max(...selected.map((s) => s.mtowKg), 450000);
  const maxWingspan = Math.max(...selected.map((s) => s.wingspanM), 70);

  return (
    <div className="space-y-6">
      <LiquidGlassCard className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            机型性能横向对比实验室
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            最多支持同时对比 4 款现役机型（含国航 B747-8I、国产 C919 等），可在参数库或下方添加
          </p>
        </div>

        {selected.length < 4 && (
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-sky-500" />
            <select
              aria-label="添加对比机型"
              value=""
              onChange={(e) => {
                if (e.target.value) onToggleCompare(e.target.value);
              }}
              className="rounded-xl border border-slate-200/80 bg-white/70 px-3 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-200"
            >
              <option value="">+ 添加机型到对比...</option>
              {available.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.model} ({item.icaoCode})
                </option>
              ))}
            </select>
          </div>
        )}
      </LiquidGlassCard>

      {selected.length === 0 ? (
        <LiquidGlassCard className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
          暂无选中的对比机型，请从上方下拉框或“现役机型参数库”中添加。
        </LiquidGlassCard>
      ) : (
        <>
          {/* 3D Telemetry Comparison Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {selected.map((item, idx) => (
              <LiquidGlassCard
                key={item.id}
                tilt
                interactive
                delay={idx * 0.04}
                className="aviation-grid relative flex flex-col justify-between rounded-2xl p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                      {item.icaoCode}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      {item.model}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(item.id)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-rose-500 dark:hover:bg-white/10"
                    title="移出对比"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-slate-200/60 pt-3 dark:border-white/10">
                  <div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <Compass className="h-3 w-3 text-sky-500" />
                      <span>最大航程</span>
                    </div>
                    <div className="mt-0.5 flex items-baseline gap-1">
                      <AnimatedNumber
                        value={item.rangeKm}
                        className="text-xl font-bold text-slate-900 dark:text-white"
                      />
                      <span className="text-[10px] text-slate-500">km</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">巡航马赫</div>
                    <div className="mt-0.5 font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-300">
                      {item.cruiseMach}
                    </div>
                  </div>
                </div>
              </LiquidGlassCard>
            ))}
          </div>

          <LiquidGlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-slate-200/70 bg-slate-100/60 dark:border-white/10 dark:bg-slate-950/40">
                <tr>
                  <th className="w-40 px-5 py-4 font-medium text-slate-500 dark:text-slate-400">
                    对比维度
                  </th>
                  {selected.map((item) => (
                    <th key={item.id} className="px-5 py-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400">
                            {item.icaoCode}
                          </span>
                          <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {item.model}
                          </div>
                        </div>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onToggleCompare(item.id)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-rose-500 dark:hover:bg-white/10"
                          title="移出对比"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </motion.button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    机队定位
                  </td>
                  {selected.map((item) => (
                    <td key={item.id} className="px-5 py-3.5 text-slate-700 dark:text-slate-200">
                      {item.exactCountNote}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    航程 (Range)
                  </td>
                  {selected.map((item) => (
                    <td key={item.id} className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {item.rangeLabel}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.rangeKm / maxRange) * 100}%` }}
                          transition={{ type: 'spring', stiffness: 140, damping: 24 }}
                          className="h-full rounded-full bg-sky-500"
                        />
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    最大起飞重量 (MTOW)
                  </td>
                  {selected.map((item) => (
                    <td key={item.id} className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {item.mtowLabel}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.mtowKg / maxMtow) * 100}%` }}
                          transition={{ type: 'spring', stiffness: 140, damping: 24 }}
                          className="h-full rounded-full bg-amber-500"
                        />
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    最大着陆重量 (MLW)
                  </td>
                  {selected.map((item) => (
                    <td key={item.id} className="px-5 py-3.5 text-slate-700 tabular-nums dark:text-slate-300">
                      {item.mlwLabel ?? '暂无数据'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    翼展 / 机长 / 机高
                  </td>
                  {selected.map((item) => (
                    <td key={item.id} className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {item.wingspanM} m{item.lengthM ? ` / ${item.lengthM} m` : ''}
                        {item.heightM ? ` / ${item.heightM} m` : ''}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.wingspanM / maxWingspan) * 100}%` }}
                          transition={{ type: 'spring', stiffness: 140, damping: 24 }}
                          className="h-full rounded-full bg-indigo-500"
                        />
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    巡航速度
                  </td>
                  {selected.map((item) => (
                    <td
                      key={item.id}
                      className="px-5 py-3.5 text-slate-800 tabular-nums dark:text-slate-200"
                    >
                      <div>{item.cruiseMach}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.cruiseSpeedKmh}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    发动机与推力
                  </td>
                  {selected.map((item) => (
                    <td key={item.id} className="px-5 py-3.5 text-slate-800 dark:text-slate-200">
                      <div>{item.engines}</div>
                      {item.engineThrust && (
                        <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {item.engineThrust}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    典型客舱布局
                  </td>
                  {selected.map((item) => (
                    <td
                      key={item.id}
                      className="px-5 py-3.5 leading-relaxed text-slate-600 dark:text-slate-300"
                    >
                      {item.cabinLayout}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                    主力航线
                  </td>
                  {selected.map((item) => (
                    <td
                      key={item.id}
                      className="px-5 py-3.5 leading-relaxed text-slate-600 dark:text-slate-300"
                    >
                      {item.primaryRoutes}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </LiquidGlassCard>
        </>
      )}
    </div>
  );
}
