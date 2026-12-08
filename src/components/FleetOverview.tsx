import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, Minus, Info, Layers, Clock, PlaneTakeoff, Sparkles, Download, ArrowUpDown } from 'lucide-react';
import {
  ALL_AIRLINE_BENCHMARKS,
  type AirlineDataset,
  type Manufacturer,
} from '../data/fleetData';
import { getFleetTimeSeries } from '../services/aviationService';
import type { DataProvenance } from '../types/aviation';
import { exportToCsv, exportToJson } from '../utils/exportData';
import { SourceProvenanceBar } from './DataCredibilityBadge';
import { EChartBox } from './EChartBox';
import { LiquidGlassCard } from './LiquidGlassCard';

interface FleetOverviewProps {
  dataset: AirlineDataset;
  provenance: DataProvenance;
  onDrilldownManufacturer?: (mfg: Manufacturer) => void;
  onSelectAirline?: (code: string) => void;
}

const MANUFACTURER_COLORS: Record<Manufacturer, { bar: string; badge: string; label: string }> = {
  Airbus: {
    bar: 'bg-sky-500',
    badge: 'bg-sky-500/15 text-sky-700 ring-sky-500/30 dark:text-sky-300',
    label: '空中客车 Airbus',
  },
  Boeing: {
    bar: 'bg-indigo-500',
    badge: 'bg-indigo-500/15 text-indigo-700 ring-indigo-500/30 dark:text-indigo-300',
    label: '波音 Boeing',
  },
  COMAC: {
    bar: 'bg-rose-500',
    badge: 'bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300',
    label: '中国商飞 COMAC',
  },
  Bombardier: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-500/15 text-amber-700 ring-amber-500/30 dark:text-amber-300',
    label: '庞巴迪 Bombardier',
  },
};

export function FleetOverview({
  dataset,
  provenance,
  onDrilldownManufacturer,
  onSelectAirline,
}: FleetOverviewProps) {
  const [sortKey, setSortKey] = useState<'count2026H1' | 'manufacturer' | 'category'>('count2026H1');
  const [sortAsc, setSortAsc] = useState(false);
  const [chartType, setChartType] = useState<'donut' | 'treemap'>('donut');
  const [benchmarkGroup, setBenchmarkGroup] = useState<string>('全部');

  const airbusTotal = dataset.families
    .filter((f) => f.manufacturer === 'Airbus')
    .reduce((sum, f) => sum + f.count2026H1, 0);
  const boeingTotal = dataset.families
    .filter((f) => f.manufacturer === 'Boeing')
    .reduce((sum, f) => sum + f.count2026H1, 0);
  const comacTotal = dataset.families
    .filter((f) => f.manufacturer === 'COMAC')
    .reduce((sum, f) => sum + f.count2026H1, 0);
  const total = dataset.totalFleet2026H1;
  const has2025Compare = dataset.families.some((f) => f.count2025FY !== undefined);
  const { data: timeSeries } = getFleetTimeSeries();

  const sortedFamilies = useMemo(() => {
    const copy = [...dataset.families];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'count2026H1') cmp = a.count2026H1 - b.count2026H1;
      else if (sortKey === 'manufacturer') cmp = a.manufacturer.localeCompare(b.manufacturer);
      else cmp = a.category.localeCompare(b.category);
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [dataset.families, sortKey, sortAsc]);

  const toggleSort = (key: 'count2026H1' | 'manufacturer' | 'category') => {
    if (sortKey === key) setSortAsc((p) => !p);
    else {
      setSortKey(key);
      setSortAsc(key !== 'count2026H1');
    }
  };

  const donutOption = useMemo(
    () => ({
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} 架 ({d}%)',
      },
      series: [
        {
          name: '机队系列分布',
          type: 'pie',
          radius: ['48%', '76%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 6,
            borderColor: 'rgba(255,255,255,0.2)',
            borderWidth: 1.5,
          },
          label: {
            show: true,
            formatter: '{b}\n{c}架',
            fontSize: 10,
            color: '#64748B',
          },
          data: dataset.families.map((f) => ({
            value: f.count2026H1,
            name: f.familyName.replace('空客 ', '').replace('波音 ', '').replace('中国商飞 ', ''),
            manufacturer: f.manufacturer,
          })),
        },
      ],
    }),
    [dataset.families]
  );

  const treemapOption = useMemo(
    () => ({
      tooltip: { trigger: 'item', formatter: '{b}: {c} 架' },
      series: [
        {
          type: 'treemap',
          roam: false,
          nodeClick: false,
          breadcrumb: { show: false },
          label: { show: true, formatter: '{b}\n{c}架', fontSize: 10 },
          itemStyle: { borderColor: 'rgba(255,255,255,0.4)', borderWidth: 1.5, gapWidth: 2 },
          data: dataset.families.map((f) => ({
            value: f.count2026H1,
            name: f.familyName.replace('空客 ', '').replace('波音 ', '').replace('中国商飞 ', ''),
            manufacturer: f.manufacturer,
          })),
        },
      ],
    }),
    [dataset.families]
  );

  const lineOption = useMemo(
    () => ({
      tooltip: { trigger: 'axis' },
      grid: { left: 42, right: 20, top: 20, bottom: 26 },
      xAxis: {
        type: 'category',
        data: timeSeries.map((t) => t.period),
        axisLabel: { color: '#64748B', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(148,163,184,0.3)' } },
      },
      yAxis: {
        type: 'value',
        min: 650,
        axisLabel: { color: '#64748B', fontSize: 11 },
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.15)' } },
      },
      series: [
        {
          name: '南航 CZ',
          type: 'line',
          smooth: true,
          data: timeSeries.map((t) => t.cz),
          itemStyle: { color: '#0EA5E9' },
          lineStyle: { width: 2.5 },
        },
        {
          name: '国航 CA',
          type: 'line',
          smooth: true,
          data: timeSeries.map((t) => t.ca),
          itemStyle: { color: '#F43F5E' },
          lineStyle: { width: 2.5 },
        },
        {
          name: '东航 MU',
          type: 'line',
          smooth: true,
          data: timeSeries.map((t) => t.mu),
          itemStyle: { color: '#6366F1' },
          lineStyle: { width: 2.5 },
        },
      ],
    }),
    [timeSeries]
  );

  const ownershipFamilies = useMemo(
    () =>
      dataset.families.filter(
        (f) => f.owned !== undefined || f.financeLease !== undefined || f.operatingLease !== undefined
      ),
    [dataset.families]
  );

  const ownershipStackedOption = useMemo(
    () => ({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: {
        top: 0,
        textStyle: { color: '#64748B', fontSize: 11 },
      },
      grid: { left: 40, right: 16, top: 32, bottom: 28, containLabel: true },
      xAxis: {
        type: 'category',
        data: ownershipFamilies.map((f) => f.familyName.replace(/系列|飞机/g, '').trim()),
        axisLabel: { color: '#64748B', fontSize: 10, interval: 0, rotate: ownershipFamilies.length > 5 ? 18 : 0 },
        axisLine: { lineStyle: { color: 'rgba(148,163,184,0.3)' } },
      },
      yAxis: {
        type: 'value',
        name: '架',
        nameTextStyle: { color: '#64748B', fontSize: 10 },
        axisLabel: { color: '#64748B', fontSize: 11 },
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.15)' } },
      },
      series: [
        {
          name: '自有',
          type: 'bar',
          stack: 'ownership',
          data: ownershipFamilies.map((f) => f.owned ?? 0),
          itemStyle: { color: '#0EA5E9' },
        },
        {
          name: '融资租赁',
          type: 'bar',
          stack: 'ownership',
          data: ownershipFamilies.map((f) => f.financeLease ?? 0),
          itemStyle: { color: '#6366F1' },
        },
        {
          name: '经营租赁',
          type: 'bar',
          stack: 'ownership',
          data: ownershipFamilies.map((f) => f.operatingLease ?? 0),
          itemStyle: { color: '#10B981', borderRadius: [4, 4, 0, 0] },
        },
      ],
    }),
    [ownershipFamilies]
  );

  return (
    <div className="space-y-6">
      <SourceProvenanceBar provenance={provenance} />
      {/* KPI Telemetry Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <LiquidGlassCard className="p-5" interactive delay={0.02}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{dataset.shortName}现役机队总规模</span>
            <PlaneTakeoff className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
              {total}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">架（2026H1 披露）</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {dataset.totalFleet2025FY ? (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                <ArrowUpRight className="h-3.5 w-3.5" />
                较 2025 年末（{dataset.totalFleet2025FY} 架）净增 {total - dataset.totalFleet2025FY} 架
              </span>
            ) : (
              <span>数据截至 {dataset.cutoffDate}</span>
            )}
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-5" interactive delay={0.06}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>全机队平均机龄</span>
            <Clock className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
              {dataset.avgAgeYears !== null ? dataset.avgAgeYears : '未单独披露'}
            </span>
            {dataset.avgAgeYears !== null && (
              <span className="text-xs text-slate-500 dark:text-slate-400">年</span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            南航 9.4 年 · 东航 9.6 年 · 国航 10.6 年
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-5" interactive delay={0.1}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>宽体机 vs 窄体/支线</span>
            <Layers className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
              {dataset.widebodyTotal}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">架宽体客机</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            窄体与支线 {dataset.narrowAndRegionalTotal} 架（{dataset.freighterNote}）
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-5" interactive delay={0.14}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>国产商飞现役机队</span>
            <Sparkles className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
              {comacTotal}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              架（占比 {((comacTotal / total) * 100).toFixed(2)}%）
            </span>
          </div>
          <div className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-300">
            {dataset.comacNote}
          </div>
        </LiquidGlassCard>
      </div>

      {/* Manufacturer Split & Big Three Benchmark */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <LiquidGlassCard className="p-6 lg:col-span-2" delay={0.12}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {dataset.shortName}制造商运力分布（2026H1）
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              空客 / 波音 / 中国商飞占比
            </span>
          </div>

          <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
            <motion.div
              key={`${dataset.code}-airbus`}
              initial={{ width: 0 }}
              animate={{ width: `${(airbusTotal / total) * 100}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              className="bg-sky-500"
              title={`Airbus: ${airbusTotal} 架`}
            />
            <motion.div
              key={`${dataset.code}-boeing`}
              initial={{ width: 0 }}
              animate={{ width: `${(boeingTotal / total) * 100}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 22, delay: 0.08 }}
              className="bg-indigo-500"
              title={`Boeing: ${boeingTotal} 架`}
            />
            <motion.div
              key={`${dataset.code}-comac`}
              initial={{ width: 0 }}
              animate={{ width: `${(comacTotal / total) * 100}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 22, delay: 0.16 }}
              className="bg-rose-500"
              title={`COMAC: ${comacTotal} 架`}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { key: 'Airbus' as Manufacturer, count: airbusTotal },
              { key: 'Boeing' as Manufacturer, count: boeingTotal },
              { key: 'COMAC' as Manufacturer, count: comacTotal },
            ].map((item) => {
              const cfg = MANUFACTURER_COLORS[item.key];
              const pct = ((item.count / total) * 100).toFixed(2);
              return (
                <div
                  key={item.key}
                  className="rounded-xl border border-slate-200/70 bg-white/50 p-3.5 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${cfg.bar}`} />
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {cfg.label}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {item.count} 架
                    </span>
                    <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200/70 bg-white/40 p-3 text-xs text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
            <p>
              {dataset.otherNote ??
                '披露口径说明：国内上市航司定期财报按机型系列合并披露（如 A320 系列、B737 系列），不逐一拆分子后缀存量。'}
            </p>
          </div>
        </LiquidGlassCard>

        {/* Fleet Composition Donut / Treemap Chart */}
        <LiquidGlassCard className="p-6" delay={0.16}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {dataset.shortName}机型系列分布
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                点击图形下钻至机型库
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-slate-200/80 bg-white/50 p-0.5 text-[11px] dark:border-white/10 dark:bg-white/5">
              <button
                type="button"
                onClick={() => setChartType('donut')}
                className={`rounded-md px-2 py-0.5 font-medium ${
                  chartType === 'donut'
                    ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                环形图
              </button>
              <button
                type="button"
                onClick={() => setChartType('treemap')}
                className={`rounded-md px-2 py-0.5 font-medium ${
                  chartType === 'treemap'
                    ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                矩形树图
              </button>
            </div>
          </div>
          <EChartBox
            option={chartType === 'donut' ? donutOption : treemapOption}
            className="mt-2 h-60 w-full"
            onChartClick={(params: unknown) => {
              const p = params as { data?: { manufacturer?: Manufacturer } };
              if (p?.data?.manufacturer && onDrilldownManufacturer) {
                onDrilldownManufacturer(p.data.manufacturer);
              }
            }}
          />
        </LiquidGlassCard>
      </div>

      {/* Ownership Structure Stacked Bar Chart */}
      <LiquidGlassCard className="p-6" delay={0.16}>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {dataset.shortName}资产持有结构堆叠图（自有 / 融资租赁 / 经营租赁）
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {ownershipFamilies.length > 0
                ? `来源：${dataset.reportSource}（截至 ${dataset.cutoffDate}）`
                : '该航司未公开披露分机型自有与租赁持有明细，按真实性规范标为 F 级暂缺数据'}
            </p>
          </div>
        </div>
        {ownershipFamilies.length > 0 ? (
          <EChartBox option={ownershipStackedOption} className="mt-4 h-60 w-full" />
        ) : (
          <div className="mt-4 flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-300/70 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
            F · 暂缺数据（当前仅官方披露年报的上市航司提供分系列资产持有结构）
          </div>
        )}
      </LiquidGlassCard>

      {/* All Domestic Airlines Scale Benchmark */}
      <LiquidGlassCard className="p-6" delay={0.18}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              中国内地航司机队规模全景对比（共 {ALL_AIRLINE_BENCHMARKS.length} 家）
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              来源：2026H1 上市航司官方半年报 + OpenSky Network 静态库 + 民航公开资料（点击卡片可切换当前航司）
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['全部', '三大航', '民营与上市', '三大航控股系', '海航航空系', '地方骨干与支线', '全货运航司'].map(
              (grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setBenchmarkGroup(grp)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    benchmarkGroup === grp
                      ? 'bg-sky-500/20 text-sky-700 ring-1 ring-sky-500/40 dark:text-sky-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10'
                  }`}
                >
                  {grp}
                </button>
              )
            )}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ALL_AIRLINE_BENCHMARKS.filter(
            (a) => benchmarkGroup === '全部' || a.group === benchmarkGroup
          ).map((airline, idx) => {
            const widthPct = Math.min(100, (airline.fleet2026H1 / 1000) * 100);
            const isCurrent = airline.code === dataset.code;
            return (
              <button
                key={airline.code}
                type="button"
                onClick={() => onSelectAirline?.(airline.code)}
                className={`space-y-1.5 rounded-xl p-2.5 text-left transition-colors ${
                  isCurrent
                    ? 'bg-sky-500/10 ring-1 ring-sky-500/35'
                    : 'hover:bg-slate-100/70 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] ${
                        isCurrent
                          ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300'
                          : 'bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      {airline.code}
                    </span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {airline.shortName}
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {airline.fleet2026H1 > 0 ? `${airline.fleet2026H1} 架` : '待接入'}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${widthPct}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 22, delay: Math.min(0.4, 0.04 * idx) }}
                    className={`h-full rounded-full ${
                      isCurrent ? 'bg-sky-500' : 'bg-slate-400 dark:bg-slate-500'
                    }`}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                  {airline.note}
                </p>
              </button>
            );
          })}
        </div>
      </LiquidGlassCard>

      {/* Fleet Family Table */}
      <LiquidGlassCard className="overflow-hidden" delay={0.2}>
        <div className="flex flex-col gap-2 border-b border-slate-200/70 px-6 py-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {dataset.shortName}现役机队系列明细与资产持有结构
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              数据来源：{dataset.reportSource}（截至 {dataset.cutoffDate}）
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                exportToCsv(
                  `${dataset.code}-fleet-2026H1.csv`,
                  ['机型系列', '制造商', '类别', '2026H1数量', '自购', '融资租赁', '经营租赁', '子型号'],
                  dataset.families.map((f) => [
                    f.familyName,
                    f.manufacturer,
                    f.category,
                    f.count2026H1,
                    f.owned ?? '',
                    f.financeLease ?? '',
                    f.operatingLease ?? '',
                    f.subModels.join(' / '),
                  ])
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Download className="h-3 w-3" />
              导出 CSV
            </button>
            <button
              type="button"
              onClick={() => exportToJson(`${dataset.code}-fleet-2026H1.json`, dataset)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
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
                <th className="px-6 py-3 font-medium">机型系列</th>
                <th className="px-4 py-3 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('manufacturer')}
                    className="inline-flex items-center gap-1 hover:text-sky-600 dark:hover:text-sky-300"
                  >
                    <span>制造商</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('category')}
                    className="inline-flex items-center gap-1 hover:text-sky-600 dark:hover:text-sky-300"
                  >
                    <span>类别</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('count2026H1')}
                    className="inline-flex items-center gap-1 hover:text-sky-600 dark:hover:text-sky-300"
                  >
                    <span>2026H1 数量</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                {has2025Compare && <th className="px-4 py-3 text-right font-medium">2025FY 数量</th>}
                {has2025Compare && <th className="px-4 py-3 text-right font-medium">半年变动</th>}
                <th className="px-4 py-3 font-medium">资产构成（自购 / 融资租赁 / 经营租赁）</th>
                <th className="px-6 py-3 font-medium">涵盖在役子型号</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
              {sortedFamilies.map((row) => {
                const delta =
                  row.count2025FY !== undefined ? row.count2026H1 - row.count2025FY : null;
                const mfg = MANUFACTURER_COLORS[row.manufacturer];
                const hasOwnership = row.owned !== undefined;
                return (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-white/40 dark:hover:bg-white/5"
                  >
                    <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      {row.familyName}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ${mfg.badge}`}
                      >
                        {row.manufacturer}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {row.category}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {row.count2026H1} 架
                    </td>
                    {has2025Compare && (
                      <td className="px-4 py-3.5 text-right text-slate-500 tabular-nums dark:text-slate-400">
                        {row.count2025FY !== undefined ? `${row.count2025FY} 架` : '-'}
                      </td>
                    )}
                    {has2025Compare && (
                      <td className="px-4 py-3.5 text-right tabular-nums">
                        {delta !== null && delta > 0 && (
                          <span className="inline-flex items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400">
                            <ArrowUpRight className="h-3.5 w-3.5" />+{delta}
                          </span>
                        )}
                        {delta !== null && delta < 0 && (
                          <span className="inline-flex items-center gap-0.5 font-medium text-amber-600 dark:text-amber-400">
                            <ArrowDownRight className="h-3.5 w-3.5" />
                            {delta}
                          </span>
                        )}
                        {delta === 0 && (
                          <span className="inline-flex items-center gap-0.5 text-slate-400 dark:text-slate-500">
                            <Minus className="h-3.5 w-3.5" />0
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-3.5 text-slate-600 tabular-nums dark:text-slate-300">
                      {hasOwnership ? (
                        <span>
                          自购 {row.owned} / 融租 {row.financeLease} / 经租 {row.operatingLease}
                        </span>
                      ) : row.id === 'b777-family' && dataset.code === 'CZ' ? (
                        <span className="text-slate-500 dark:text-slate-400">客机 15 / 全货机 19</span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">财报未单独拆分</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400">
                      {row.subModels.join(' · ')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </LiquidGlassCard>

      {/* 2020-2026H1 Historical Fleet Time Series */}
      <LiquidGlassCard className="p-6" delay={0.24}>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              三大航机队规模时间序列演进（2020FY – 2026H1）
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              来源：三大航历年年度报告及 2026 年半年度报告（注：国航自 2023 年起合并山航集团机队）
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> 南航 CZ
            </span>
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> 国航 CA
            </span>
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> 东航 MU
            </span>
          </div>
        </div>

        <EChartBox option={lineOption} className="mt-4 h-56 w-full" />

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {timeSeries.map((pt) => (
            <div
              key={pt.period}
              className="rounded-xl border border-slate-200/70 bg-white/50 p-3.5 dark:border-white/10 dark:bg-white/5"
            >
              <div className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                {pt.period}
              </div>
              <div className="mt-2.5 space-y-1.5 text-xs tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-sky-600 dark:text-sky-400">CZ 南航</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{pt.cz} 架</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-rose-600 dark:text-rose-400">CA 国航</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{pt.ca} 架</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-indigo-600 dark:text-indigo-400">MU 东航</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{pt.mu} 架</span>
                </div>
              </div>
              {pt.note && (
                <p className="mt-2 border-t border-slate-200/60 pt-1.5 text-[10px] text-slate-400 dark:border-white/10">
                  {pt.note}
                </p>
              )}
            </div>
          ))}
        </div>
      </LiquidGlassCard>
    </div>
  );
}
