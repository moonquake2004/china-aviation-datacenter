import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Download } from 'lucide-react';
import { AIRLINE_DATASETS, ALL_AIRLINE_BENCHMARKS, type AirlineCode } from '../data/fleetData';
import { exportToCsv, exportToJson } from '../utils/exportData';
import { DataCredibilityBadge, SourceProvenanceBar } from './DataCredibilityBadge';
import { EChartBox } from './EChartBox';
import { LiquidGlassCard } from './LiquidGlassCard';
import type { DataProvenance } from '../types/aviation';

const ALL_CODES: AirlineCode[] = ALL_AIRLINE_BENCHMARKS.filter((a) => a.fleet2026H1 > 0).map(
  (a) => a.code
);

const FALLBACK_PALETTE = ['#0EA5E9', '#F43F5E', '#6366F1', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6', '#14B8A6', '#06B6D4', '#84CC16'];

const AIRLINE_COLORS: Record<string, string> = {
  CZ: '#0EA5E9',
  CA: '#F43F5E',
  MU: '#6366F1',
  HU: '#F59E0B',
  '3U': '#10B981',
  '9C': '#EC4899',
  HO: '#8B5CF6',
  G5: '#14B8A6',
};

function getAirlineColor(code: string): string {
  if (AIRLINE_COLORS[code]) return AIRLINE_COLORS[code];
  const idx = ALL_CODES.indexOf(code);
  return FALLBACK_PALETTE[(idx >= 0 ? idx : 0) % FALLBACK_PALETTE.length];
}

const FIN_NUMS: Record<
  AirlineCode,
  { rev: number | null; profit: string; debt: number | null; plf: number | null }
> = {
  CZ: { rev: 946.79, profit: '-36.96 亿元', debt: 85.91, plf: 84.85 },
  CA: { rev: 892.68, profit: '-22.86 亿元', debt: 83.87, plf: 84.74 },
  MU: { rev: 742.34, profit: '-21.79 亿元', debt: 87.7, plf: 86.9 },
  HU: { rev: 355.17, profit: '+2.70 亿元', debt: 96.46, plf: 84.26 },
  '3U': { rev: null, profit: '暂无数据', debt: null, plf: null },
  '9C': { rev: 123.36, profit: '+10.42 亿元', debt: 65.69, plf: 92.59 },
  HO: { rev: 120.81, profit: '+1.50 亿元', debt: 83.44, plf: 85.87 },
  G5: { rev: 37.29, profit: '+0.44 亿元', debt: 84.28, plf: 81.82 },
};

const BENCHMARK_PROVENANCE: DataProvenance = {
  grade: 'A',
  source: '国内上市航司 2026 年半年度报告及川航公开资料',
  collectedAt: '2026-12-08',
  cutoffDate: '2026-06-30',
  status: '已核验',
};

export function CompetitivenessView() {
  const [selectedCodes, setSelectedCodes] = useState<AirlineCode[]>(['CZ', 'CA', 'MU', 'HU', '9C', 'HO']);

  const toggleAirline = (code: AirlineCode) => {
    setSelectedCodes((prev) => {
      if (prev.includes(code)) {
        return prev.length <= 2 ? prev : prev.filter((c) => c !== code);
      }
      return [...prev, code];
    });
  };

  const radarOption = useMemo(
    () => ({
      tooltip: { trigger: 'item' },
      legend: {
        bottom: 0,
        textStyle: { color: '#64748B', fontSize: 10 },
        data: selectedCodes.map((c) => `${AIRLINE_DATASETS[c].shortName} ${c}`),
      },
      radar: {
        radius: '58%',
        center: ['50%', '44%'],
        indicator: [
          { name: '机队规模 (架)', max: 1000 },
          { name: '宽体占比 (%)', max: 22 },
          { name: '2026H1营收 (亿)', max: 1000 },
          { name: '平均客座率 (%)', max: 95 },
          { name: '国产商飞 (架)', max: 55 },
        ],
        axisName: { color: '#64748B', fontSize: 10 },
        splitArea: { areaStyle: { color: ['rgba(148,163,184,0.04)', 'rgba(148,163,184,0.08)'] } },
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.2)' } },
      },
      series: [
        {
          type: 'radar',
          data: selectedCodes.map((code) => {
            const ds = AIRLINE_DATASETS[code];
            const fin = FIN_NUMS[code] ?? { rev: null, profit: '暂无数据', debt: null, plf: null };
            const widePct = ds.totalFleet2026H1
              ? Number(((ds.widebodyTotal / ds.totalFleet2026H1) * 100).toFixed(1))
              : 0;
            return {
              value: [
                ds.totalFleet2026H1,
                widePct,
                fin.rev ?? 0,
                fin.plf ?? 0,
                ds.comacTotal,
              ],
              name: `${ds.shortName} ${code}`,
              itemStyle: { color: getAirlineColor(code) },
              areaStyle: { opacity: 0.1 },
            };
          }),
        },
      ],
    }),
    [selectedCodes]
  );

  const listedBars = useMemo(() => {
    const listed = ALL_CODES.filter((c) => FIN_NUMS[c]?.rev !== null && FIN_NUMS[c]?.rev !== undefined);
    return [
      {
        title: '2026H1 营业收入规模（亿元）',
        max: 1000,
        items: [...listed]
          .sort((a, b) => (FIN_NUMS[b].rev ?? 0) - (FIN_NUMS[a].rev ?? 0))
          .map((c) => ({
            code: `${c} ${AIRLINE_DATASETS[c].shortName.replace('中国', '')}`,
            value: FIN_NUMS[c].rev!,
            color: AIRLINE_COLORS[c],
          })),
      },
      {
        title: '2026H1 平均客座率排行（%）',
        max: 100,
        items: [...listed]
          .sort((a, b) => (FIN_NUMS[b].plf ?? 0) - (FIN_NUMS[a].plf ?? 0))
          .map((c) => ({
            code: `${c} ${AIRLINE_DATASETS[c].shortName.replace('中国', '')}`,
            value: FIN_NUMS[c].plf!,
            color: AIRLINE_COLORS[c],
          })),
      },
      {
        title: '资产负债率对比（% · 越低越稳健）',
        max: 100,
        items: [...listed]
          .sort((a, b) => (FIN_NUMS[a].debt ?? 0) - (FIN_NUMS[b].debt ?? 0))
          .map((c) => ({
            code: `${c} ${AIRLINE_DATASETS[c].shortName.replace('中国', '')}`,
            value: FIN_NUMS[c].debt!,
            color: AIRLINE_COLORS[c],
          })),
      },
    ];
  }, []);

  return (
    <div className="space-y-6">
      <SourceProvenanceBar provenance={BENCHMARK_PROVENANCE} />

      {/* Airline Selector Pills for Radar & Matrix */}
      <LiquidGlassCard className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            自定义对标航司组合（至少保留 2 家）
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            勾选航司即可实时联动下方的 ECharts 五维雷达图与全景对标表
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_CODES.map((code) => {
            const active = selectedCodes.includes(code);
            return (
              <button
                key={code}
                type="button"
                onClick={() => toggleAirline(code)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-sky-500/20 text-sky-800 ring-1 ring-sky-500/40 dark:text-sky-200'
                    : 'bg-white/50 text-slate-500 hover:text-slate-900 dark:bg-white/5 dark:text-slate-400'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: getAirlineColor(code) }}
                />
                <span>{code}</span>
              </button>
            );
          })}
        </div>
      </LiquidGlassCard>

      {/* Radar + Listed Airlines Visual Bars */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <LiquidGlassCard tilt className="p-5 lg:col-span-1">
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            五维竞争力雷达图
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            已选 {selectedCodes.length} 家航司实时对比
          </p>
          <EChartBox option={radarOption} className="mt-2 h-72 w-full" />
        </LiquidGlassCard>

        {listedBars.map((group, gIdx) => (
          <LiquidGlassCard key={group.title} tilt className="p-5" delay={(gIdx + 1) * 0.04}>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {group.title}
            </h3>
            <div className="mt-3 space-y-2.5">
              {group.items.map((item) => (
                <div key={item.code} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {item.code}
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {item.value}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.value / group.max) * 100}%` }}
                      transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </LiquidGlassCard>
        ))}
      </div>

      {/* Full 8-Airline Benchmark Matrix */}
      <LiquidGlassCard className="overflow-hidden" delay={0.1}>
        <div className="flex flex-col gap-2 border-b border-slate-200/70 px-6 py-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
              <Award className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                国内八大航司全维度竞争力对比矩阵
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                统一数据模型横向对比机队、平均机龄、宽体占比、国产化及 2026H1 财务与客座率
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                exportToCsv(
                  'china-8-airlines-benchmark.csv',
                  ['航司代码', '航司名称', '机队规模', '平均机龄', '宽体客机', '国产商飞', '2026H1营收(亿)', '2026H1净利', '资产负债率(%)', '客座率(%)'],
                  selectedCodes.map((c) => {
                    const ds = AIRLINE_DATASETS[c];
                    const fin = FIN_NUMS[c] ?? { rev: null, profit: '暂无数据', debt: null, plf: null };
                    return [
                      c,
                      ds.shortName,
                      ds.totalFleet2026H1,
                      ds.avgAgeYears ?? '未单独披露',
                      ds.widebodyTotal,
                      ds.comacTotal,
                      fin.rev ?? '暂无数据',
                      fin.profit,
                      fin.debt ?? '暂无数据',
                      fin.plf ?? '暂无数据',
                    ];
                  })
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
            >
              <Download className="h-3 w-3" />
              导出 CSV
            </button>
            <button
              type="button"
              onClick={() =>
                exportToJson(
                  'china-8-airlines-benchmark.json',
                  selectedCodes.map((c) => ({
                    code: c,
                    name: AIRLINE_DATASETS[c].shortName,
                    fleet: AIRLINE_DATASETS[c].totalFleet2026H1,
                    avgAge: AIRLINE_DATASETS[c].avgAgeYears,
                    widebody: AIRLINE_DATASETS[c].widebodyTotal,
                    comac: AIRLINE_DATASETS[c].comacTotal,
                    financials2026H1: FIN_NUMS[c] ?? { rev: null, profit: '暂无数据', debt: null, plf: null },
                  }))
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
            >
              <Download className="h-3 w-3" />
              导出 JSON
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/60 text-slate-500 dark:bg-slate-950/40 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3 font-medium">航空公司</th>
                <th className="px-4 py-3 text-right font-medium">机队规模</th>
                <th className="px-4 py-3 text-right font-medium">平均机龄</th>
                <th className="px-4 py-3 text-right font-medium">宽体客机</th>
                <th className="px-4 py-3 text-right font-medium">国产商飞</th>
                <th className="px-4 py-3 text-right font-medium">2026H1 营收</th>
                <th className="px-4 py-3 text-right font-medium">2026H1 净利</th>
                <th className="px-4 py-3 text-right font-medium">资产负债率</th>
                <th className="px-4 py-3 text-right font-medium">平均客座率</th>
                <th className="px-6 py-3 text-right font-medium">可信度</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
              {selectedCodes.map((code) => {
                const ds = AIRLINE_DATASETS[code];
                const fin = FIN_NUMS[code] ?? { rev: null, profit: '暂无数据', debt: null, plf: null };
                return (
                  <tr
                    key={code}
                    className="transition-colors hover:bg-white/40 dark:hover:bg-white/5"
                  >
                    <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      <span
                        className="mr-2 inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: getAirlineColor(code) }}
                      />
                      {ds.shortName} ({code})
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {ds.totalFleet2026H1} 架
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                      {ds.avgAgeYears !== null ? `${ds.avgAgeYears} 年` : '未单独披露'}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {ds.widebodyTotal} 架 ({((ds.widebodyTotal / ds.totalFleet2026H1) * 100).toFixed(1)}%)
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {ds.comacTotal} 架
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-900 dark:text-slate-100">
                      {fin.rev !== null ? `${fin.rev} 亿元` : '暂无数据'}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right font-medium tabular-nums ${
                        fin.profit.startsWith('-')
                          ? 'text-rose-600 dark:text-rose-400'
                          : fin.profit.startsWith('+')
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400'
                      }`}
                    >
                      {fin.profit}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {fin.debt !== null ? `${fin.debt}%` : '暂无数据'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-sky-700 dark:text-sky-300">
                      {fin.plf !== null ? `${fin.plf}%` : '暂无数据'}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <DataCredibilityBadge grade={fin.rev !== null ? 'A' : 'D'} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </LiquidGlassCard>
    </div>
  );
}
