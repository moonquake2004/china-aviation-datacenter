import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, DollarSign, Download, TrendingUp } from 'lucide-react';
import type { AirlineDataset } from '../data/fleetData';
import { getFinancialMetricSlots, getFinancialTimeSeries } from '../services/aviationService';
import { exportToCsv, exportToJson } from '../utils/exportData';
import { DataCredibilityBadge, SourceProvenanceBar } from './DataCredibilityBadge';
import { EChartBox } from './EChartBox';
import { LiquidGlassCard } from './LiquidGlassCard';

interface FinancialAnalysisViewProps {
  dataset: AirlineDataset;
}

const INSIGHT_NOTES: Record<string, string> = {
  CZ: '2026 年上半年南航营业收入 946.79 亿元（+9.72%）居三大航首位，客座率 84.85%，但受高油价等成本端冲击归母净利润 -36.96 亿元，资产负债率升至 85.91%。',
  CA: '2026 年上半年国航营业收入 892.68 亿元（+10.54%），RPK 同比增长 6.82% 带动客座率同比提升 4.02 个百分点至 84.74%，资产负债率由 88.56% 改善至 83.87%。',
  MU: '2026 年上半年东航营业收入 742.34 亿元（+11.09%），综合客座率 86.90% 领跑三大航（国际线达 86.7%），但受航油成本同比大增 36.22% 影响录得阶段性亏损 21.79 亿元。',
  HU: '2026 年上半年海航控股实现营业收入 355.17 亿元（+7.36%），归母净利润 +2.70 亿元实现同比扭亏为盈（含约 18.82 亿元汇兑收益，扣非净利润 2,920.70 万元），平均客座率 84.26%。',
  '9C': '2026 年上半年春秋航空实现营业收入 123.36 亿元（+19.72%），归母净利润 +10.42 亿元领跑上市航司盈利能力，平均客座率高达 92.59%，资产负债率仅 65.69%。',
  HO: '2026 年上半年吉祥航空实现营业收入 120.81 亿元（+9.16%），归母净利润 +1.50 亿元（-70.27%），吉祥单体客座率 85.87%、子公司九元航空客座率 90.92%，资产负债率 83.44%。',
  G5: '2026 年上半年华夏航空实现营业收入 37.29 亿元（+3.29%），归母净利润 4,353.54 万元（-82.64%），平均客座率 81.82%，平均机龄 6.45 年保持年轻化支线机队结构。',
  '3U': '四川航空为非 A 股独立上市公司，未公开披露 2026 年半年度财务报表，依据数据真实性规范严格标为 F 级暂缺数据。',
};

export function FinancialAnalysisView({ dataset }: FinancialAnalysisViewProps) {
  const [chartMetric, setChartMetric] = useState<'revenue' | 'profit'>('revenue');
  const { data: slots, provenance } = getFinancialMetricSlots(dataset.code);
  const { data: finSeries } = getFinancialTimeSeries();

  const trendOption = useMemo(
    () => ({
      tooltip: { trigger: 'axis' },
      legend: {
        top: 0,
        textStyle: { color: '#64748B', fontSize: 11 },
        data: ['南航 CZ', '国航 CA', '东航 MU', '海航 HU'],
      },
      grid: { left: 52, right: 20, top: 36, bottom: 26 },
      xAxis: {
        type: 'category',
        data: finSeries.map((p) => p.period),
        axisLabel: { color: '#64748B', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(148,163,184,0.3)' } },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748B', fontSize: 11, formatter: '{value} 亿' },
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.15)' } },
      },
      series:
        chartMetric === 'revenue'
          ? [
              { name: '南航 CZ', type: 'bar', data: finSeries.map((p) => p.czRev), itemStyle: { color: '#0EA5E9', borderRadius: [4, 4, 0, 0] } },
              { name: '国航 CA', type: 'bar', data: finSeries.map((p) => p.caRev), itemStyle: { color: '#F43F5E', borderRadius: [4, 4, 0, 0] } },
              { name: '东航 MU', type: 'bar', data: finSeries.map((p) => p.muRev), itemStyle: { color: '#6366F1', borderRadius: [4, 4, 0, 0] } },
              { name: '海航 HU', type: 'bar', data: finSeries.map((p) => p.huRev), itemStyle: { color: '#F59E0B', borderRadius: [4, 4, 0, 0] } },
            ]
          : [
              { name: '南航 CZ', type: 'line', smooth: true, data: finSeries.map((p) => p.czProfit), itemStyle: { color: '#0EA5E9' }, lineStyle: { width: 2.5 } },
              { name: '国航 CA', type: 'line', smooth: true, data: finSeries.map((p) => p.caProfit), itemStyle: { color: '#F43F5E' }, lineStyle: { width: 2.5 } },
              { name: '东航 MU', type: 'line', smooth: true, data: finSeries.map((p) => p.muProfit), itemStyle: { color: '#6366F1' }, lineStyle: { width: 2.5 } },
              { name: '海航 HU', type: 'line', smooth: true, data: finSeries.map((p) => p.huProfit), itemStyle: { color: '#F59E0B' }, lineStyle: { width: 2.5 } },
            ],
    }),
    [finSeries, chartMetric]
  );

  return (
    <div className="space-y-6">
      <SourceProvenanceBar provenance={provenance} />

      <LiquidGlassCard tilt className="aviation-grid rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="space-y-1 text-xs leading-relaxed">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {dataset.shortName} 2026 年上半年经营与效率研判
            </h2>
            <p className="text-slate-600 dark:text-slate-300">
              {INSIGHT_NOTES[dataset.code] ??
                `${dataset.shortName} 为非独立上市航司或控股子公司，暂未单独公开披露 2026 年半年度财务报表，依据数据真实性规范标为 F 级暂缺数据。`}
            </p>
          </div>
        </div>
      </LiquidGlassCard>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {slots.map((slot, idx) => {
          const isMissing = slot.value === null;
          return (
            <LiquidGlassCard
              key={slot.key}
              tilt
              className="p-4"
              interactive={!isMissing}
              delay={Math.min(idx * 0.03, 0.24)}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {slot.category}
                </span>
                <DataCredibilityBadge grade={slot.provenance.grade} compact />
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {slot.category === '航空运营效率' ? (
                  <Calculator className="h-4 w-4 text-indigo-500" />
                ) : (
                  <DollarSign className="h-4 w-4 text-sky-500" />
                )}
                <span>{slot.name}</span>
              </div>
              <div
                className={`mt-3 text-xl font-bold tabular-nums ${
                  isMissing
                    ? 'text-slate-400 dark:text-slate-500'
                    : slot.value?.startsWith('-')
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {slot.value ?? '暂无数据'}
              </div>
              <div className="mt-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                口径：{slot.formula}
              </div>
            </LiquidGlassCard>
          );
        })}
      </div>

      {/* Multi-Year Financial Trend Chart (2020FY - 2026H1) */}
      <LiquidGlassCard className="p-6" delay={0.12}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              四大航多年度财务趋势对比（2020FY – 2026H1）
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              数据来源：南航、国航、东航、海航历年年报及 2026 半年报（单位：亿元人民币）
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl border border-slate-200/80 bg-white/50 p-1 dark:border-white/10 dark:bg-white/5">
              <button
                type="button"
                onClick={() => setChartMetric('revenue')}
                className="relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors"
              >
                {chartMetric === 'revenue' && (
                  <motion.span
                    layoutId="fin-metric-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-sky-500/20 ring-1 ring-sky-500/35"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    chartMetric === 'revenue'
                      ? 'text-sky-700 dark:text-sky-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  营业收入
                </span>
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('profit')}
                className="relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors"
              >
                {chartMetric === 'profit' && (
                  <motion.span
                    layoutId="fin-metric-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-sky-500/20 ring-1 ring-sky-500/35"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    chartMetric === 'profit'
                      ? 'text-sky-700 dark:text-sky-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  归母净利润
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                exportToCsv(
                  'airlines-financial-timeseries.csv',
                  ['报告期', '南航营收', '国航营收', '东航营收', '海航营收', '南航净利', '国航净利', '东航净利', '海航净利'],
                  finSeries.map((r) => [
                    r.period,
                    r.czRev,
                    r.caRev,
                    r.muRev,
                    r.huRev ?? '暂无数据',
                    r.czProfit,
                    r.caProfit,
                    r.muProfit,
                    r.huProfit ?? '暂无数据',
                  ])
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
            >
              <Download className="h-3 w-3" />
              导出 CSV
            </button>
            <button
              type="button"
              onClick={() => exportToJson('airlines-financial-timeseries.json', finSeries)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
            >
              <Download className="h-3 w-3" />
              导出 JSON
            </button>
          </div>
        </div>

        <EChartBox option={trendOption} className="mt-4 h-72 w-full" />
      </LiquidGlassCard>
    </div>
  );
}
