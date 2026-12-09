import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Camera,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  ExternalLink,
  MapPin,
  Plane,
  Radio,
  Search,
  X,
} from 'lucide-react';
import type { AirlineDataset } from '../data/fleetData';
import openskyFleetRaw from '../data/openskyDomesticFleet.json';
import { exportToCsv, exportToJson } from '../utils/exportData';
import { DataCredibilityBadge } from './DataCredibilityBadge';
import { AnimatedNumber } from './AnimatedNumber';
import { LiquidGlassCard } from './LiquidGlassCard';

interface TailRegistryViewProps {
  dataset: AirlineDataset;
}

interface DbAircraftRow {
  id: number;
  registration: string;
  msn: string | null;
  icao24: string | null;
  airline_code: string;
  manufacturer: string;
  variant_id: string | null;
  model_label?: string | null;
  engine_model: string | null;
  delivery_date: string | null;
  age_years: number | null;
  base_airport: string | null;
  status: string;
  credibility_grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  data_source: string;
}

interface PlanespotterPhoto {
  id: string;
  thumbnail_large: { src: string };
  link: string;
  photographer: string;
}

const LOCAL_OPENSKY_FLEET = openskyFleetRaw as DbAircraftRow[];
const PAGE_SIZE = 15;

export function TailRegistryView({ dataset }: TailRegistryViewProps) {
  const [regInput, setRegInput] = useState(dataset.tailSamples[0]?.queryReg ?? 'B-919J');
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoResult, setPhotoResult] = useState<{
    reg: string;
    photo: PlanespotterPhoto | null;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [mfgFilter, setMfgFilter] = useState<'ALL' | 'Airbus' | 'Boeing' | 'COMAC' | 'Bombardier'>('ALL');
  const [page, setPage] = useState(1);
  const [backendRows, setBackendRows] = useState<DbAircraftRow[] | null>(null);
  const [selectedTail, setSelectedTail] = useState<DbAircraftRow | null>(null);

  useEffect(() => {
    setPage(1);
    fetch(`/api/v1/aircraft?airline=${encodeURIComponent(dataset.code)}&limit=200`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json: { data: DbAircraftRow[] }) => setBackendRows(json.data ?? null))
      .catch(() => setBackendRows(null));
  }, [dataset.code]);

  const baseRows = useMemo(
    () =>
      backendRows && backendRows.length > 0
        ? backendRows
        : LOCAL_OPENSKY_FLEET.filter((r) => r.airline_code === dataset.code),
    [backendRows, dataset.code]
  );

  const airlineRows = useMemo(() => {
    return baseRows.filter((row) => {
      if (mfgFilter !== 'ALL' && row.manufacturer !== mfgFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${row.registration} ${row.msn ?? ''} ${row.icao24 ?? ''} ${row.model_label ?? ''} ${row.variant_id ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [baseRows, mfgFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(airlineRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRows = airlineRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const fetchPlanespottersPhoto = async (reg: string) => {
    const clean = reg.trim().toUpperCase();
    if (!clean) return;
    setRegInput(clean);
    setLoadingPhoto(true);
    setPhotoError(null);
    try {
      const res = await fetch(
        `https://api.planespotters.net/pub/photos/reg/${encodeURIComponent(clean)}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { photos?: PlanespotterPhoto[] };
      setPhotoResult({
        reg: clean,
        photo: json.photos && json.photos.length > 0 ? json.photos[0] : null,
      });
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? `请求 Planespotters 免费接口失败（${err.message}），请确认网络连通性或稍后重试。`
          : '请求 Planespotters 免费接口失败'
      );
      setPhotoResult(null);
    } finally {
      setLoadingPhoto(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Planespotters Free Photo API Widget */}
      <LiquidGlassCard className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Planespotters 免费公开接口实拍图查询
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                点击下方任意单机档案的“实拍图”或直接输入 B-xxxx 注册号实时拉取实机照片
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchPlanespottersPhoto(regInput);
            }}
            className="flex items-center gap-2"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={regInput}
                onChange={(e) => setRegInput(e.target.value)}
                placeholder="输入注册号如 B-919J"
                className="w-44 rounded-xl border border-slate-200/80 bg-white/70 py-1.5 pr-3 pl-8 font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
              />
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={loadingPhoto}
              className="rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-sky-400 disabled:opacity-50"
            >
              {loadingPhoto ? '查询中...' : '实时拉取实拍图'}
            </motion.button>
          </form>
        </div>

        {photoError && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            {photoError}
          </div>
        )}

        {photoResult && (
          <div className="mt-4 rounded-xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/5">
            {photoResult.photo ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={photoResult.photo.thumbnail_large.src}
                  alt={photoResult.reg}
                  className="h-36 w-full rounded-xl object-cover shadow-md sm:w-60"
                />
                <div className="space-y-2 text-xs">
                  <div className="font-mono text-sm font-semibold text-sky-600 dark:text-sky-300">
                    {photoResult.reg}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">
                    摄影师：{photoResult.photo.photographer}
                  </p>
                  <a
                    href={photoResult.photo.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-sky-600 hover:underline dark:text-sky-400"
                  >
                    <span>在 Planespotters 查看原图与机型详情</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Planespotters 暂未收录注册号 {photoResult.reg} 的公开照片。
              </p>
            )}
          </div>
        )}
      </LiquidGlassCard>

      {/* OpenSky Imported Aircraft Registry Table (Paginated & Filterable) */}
      <LiquidGlassCard className="overflow-hidden" delay={0.04}>
        <div className="flex flex-col gap-3 border-b border-slate-200/70 px-6 py-4 dark:border-white/10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {dataset.shortName}单机主档案库（已关联{' '}
                <AnimatedNumber value={airlineRows.length} className="font-bold text-sky-600 dark:text-sky-400" />{' '}
                架）
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                数据源：{backendRows ? 'FastAPI 后端主库' : 'OpenSky aircraftDatabase.csv 开源静态库'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/50 p-1 dark:border-white/10 dark:bg-white/5">
              {(['ALL', 'Airbus', 'Boeing', 'COMAC', 'Bombardier'] as const).map((m) => {
                const active = mfgFilter === m;
                return (
                  <button
                    key={m}
                    onClick={() => {
                      setMfgFilter(m);
                      setPage(1);
                    }}
                    className="relative rounded-lg px-2 py-1 text-[11px] font-medium transition-colors"
                  >
                    {active && (
                      <motion.span
                        layoutId="tail-mfg-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-sky-500/20 ring-1 ring-sky-500/35"
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        active
                          ? 'text-sky-700 dark:text-sky-300'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                      }`}
                    >
                      {m === 'ALL' ? '全部' : m}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="搜注册号 / MSN / ICAO24..."
                className="w-48 rounded-xl border border-slate-200/80 bg-white/60 py-1 pr-2.5 pl-8 text-xs text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                exportToCsv(
                  `${dataset.code}-aircraft-registry.csv`,
                  ['注册号', 'ICAO24', 'MSN', '制造商', '子型号', '出厂日期', '机龄(年)', '数据来源'],
                  airlineRows.map((r) => [
                    r.registration,
                    r.icao24 ?? '',
                    r.msn ?? '',
                    r.manufacturer,
                    r.model_label ?? r.variant_id ?? '',
                    r.delivery_date ?? '',
                    r.age_years ?? '',
                    r.data_source,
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
              onClick={() => exportToJson(`${dataset.code}-aircraft-registry.json`, airlineRows)}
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
                <th className="px-6 py-3 font-medium">注册号</th>
                <th className="px-4 py-3 font-medium">ICAO24</th>
                <th className="px-4 py-3 font-medium">MSN</th>
                <th className="px-4 py-3 font-medium">制造商 / 子型号</th>
                <th className="px-4 py-3 font-medium">出厂 / 推算机龄</th>
                <th className="px-4 py-3 font-medium">可信度</th>
                <th className="px-6 py-3 text-right font-medium">实拍图</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
              {pagedRows.map((row) => (
                <tr
                  key={`${row.registration}-${row.id}`}
                  onClick={() => setSelectedTail(row)}
                  className="cursor-pointer transition-colors hover:bg-white/40 dark:hover:bg-white/5"
                >
                  <td className="px-6 py-3 font-mono font-semibold text-sky-700 underline decoration-sky-500/30 underline-offset-2 dark:text-sky-300">
                    {row.registration}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">
                    {row.icao24 ?? '未知'}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">
                    {row.msn ?? '未知'}
                  </td>
                  <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                    {row.manufacturer}
                    {row.model_label || row.variant_id
                      ? ` · ${row.model_label ?? row.variant_id?.toUpperCase()}`
                      : ''}
                  </td>
                  <td className="px-4 py-3 text-slate-600 tabular-nums dark:text-slate-300">
                    {row.delivery_date ? `${row.delivery_date}` : '未知'}
                    {row.age_years !== null ? ` (${row.age_years} 年)` : ''}
                  </td>
                  <td className="px-4 py-3">
                    <DataCredibilityBadge grade={row.credibility_grade} compact />
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void fetchPlanespottersPhoto(row.registration);
                      }}
                      className="rounded-lg bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-700 hover:bg-sky-500/25 dark:text-sky-300"
                    >
                      实拍图
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between border-t border-slate-200/70 px-6 py-3 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span className="tabular-nums">
            第 {safePage} / {totalPages} 页（共 {airlineRows.length} 条单机记录）
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 px-2.5 py-1 hover:bg-white/60 disabled:opacity-40 dark:border-white/15 dark:hover:bg-white/10"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> 上一页
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 px-2.5 py-1 hover:bg-white/60 disabled:opacity-40 dark:border-white/15 dark:hover:bg-white/10"
            >
              下一页 <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </LiquidGlassCard>

      {/* Verified Tail Number Samples */}
      <LiquidGlassCard className="overflow-hidden" delay={0.08}>
        <div className="flex flex-col gap-1 border-b border-slate-200/70 px-6 py-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {dataset.shortName}主力旗舰注册号与基地规律
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              官方/公开资料核验的核心旗舰机型代表注册号与执管基地
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-700 dark:text-sky-300">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            旗舰样本
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/60 text-slate-500 dark:bg-slate-950/40 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3 font-medium">已核验注册号样本</th>
                <th className="px-4 py-3 font-medium">机型</th>
                <th className="px-4 py-3 font-medium">常见号段规律</th>
                <th className="px-4 py-3 font-medium">主运营基地 / 分公司</th>
                <th className="px-6 py-3 font-medium">备注</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
              {dataset.tailSamples.map((row) => (
                <tr
                  key={row.registration}
                  className="transition-colors hover:bg-white/40 dark:hover:bg-white/5"
                >
                  <td className="px-6 py-3.5 font-mono font-semibold text-sky-700 dark:text-sky-300">
                    {row.registration}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-white/10 dark:text-slate-300">
                        {row.icaoCode}
                      </span>
                      <span>{row.model}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-300">
                    {row.prefixRule}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                    {row.baseOrBranch}
                  </td>
                  <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400">{row.roleNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LiquidGlassCard>

      {/* Network Structure */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <LiquidGlassCard className="p-5" delay={0.1}>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <MapPin className="h-4 w-4 text-sky-500" />
            <span>核心双枢纽基地</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {dataset.shortName}主干线枢纽网络
          </p>
          <div className="mt-4 space-y-2.5">
            {dataset.network.hubs.map((hub) => (
              <div
                key={hub}
                className="rounded-xl border border-slate-200/70 bg-white/50 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              >
                {hub}
              </div>
            ))}
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-5" delay={0.14}>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Building2 className="h-4 w-4 text-indigo-500" />
            <span>主要客运分公司（{dataset.network.branches.length} 家）</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            区域干线与属地化机队执管单位
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {dataset.network.branches.map((branch) => (
              <span
                key={branch}
                className="rounded-lg border border-slate-200/70 bg-white/55 px-2.5 py-1 text-xs text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              >
                {branch}
              </span>
            ))}
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-5" delay={0.18}>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Plane className="h-4 w-4 text-rose-500" />
            <span>控股航空子公司（{dataset.network.subsidiaries.length} 家）</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            集团协同运行航空成员企业
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {dataset.network.subsidiaries.map((sub) => (
              <span
                key={sub}
                className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                {sub}
              </span>
            ))}
          </div>
        </LiquidGlassCard>
      </div>

      {/* Single-Aircraft Detail Slide-Over Drawer */}
      <AnimatePresence>
        {selectedTail && (
          <motion.div
            key="tail-drawer-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedTail(null)}
            className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-md dark:bg-black/60"
          >
            <motion.div
              key="tail-drawer-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="liquid-glass relative flex h-full w-full max-w-md flex-col rounded-l-3xl border-l shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-slate-200/70 px-6 py-5 dark:border-white/10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-lg font-bold text-sky-700 dark:text-sky-300">
                      {selectedTail.registration}
                    </span>
                    <DataCredibilityBadge grade={selectedTail.credibility_grade} compact />
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {dataset.shortName} ({selectedTail.airline_code}) · {selectedTail.manufacturer}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTail(null)}
                  className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="text-slate-400">ICAO24 地址码</span>
                    <div className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {selectedTail.icao24 ?? '未知'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="text-slate-400">出厂序列号 MSN</span>
                    <div className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {selectedTail.msn ?? '未知'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="text-slate-400">子型号代码</span>
                    <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                      {selectedTail.model_label ?? selectedTail.variant_id?.toUpperCase() ?? '未知'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                    <span className="text-slate-400">出厂日期 / 机龄</span>
                    <div className="mt-1 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {selectedTail.delivery_date ?? '未知'}
                      {selectedTail.age_years !== null ? ` (${selectedTail.age_years} 年)` : ''}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3.5 dark:border-white/10 dark:bg-white/5">
                  <span className="text-slate-400">发动机配置</span>
                  <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                    {selectedTail.engine_model ?? '未知'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/70 bg-white/50 p-3.5 dark:border-white/10 dark:bg-white/5">
                  <span className="text-slate-400">数据来源与运行状态</span>
                  <div className="mt-1 text-slate-700 dark:text-slate-200">
                    来源：{selectedTail.data_source} · 状态：{selectedTail.status}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200/70 px-6 py-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const reg = selectedTail.registration;
                    setSelectedTail(null);
                    void fetchPlanespottersPhoto(reg);
                  }}
                  className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-medium text-white hover:bg-sky-400"
                >
                  拉取该机实拍图
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTail(null)}
                  className="rounded-xl border border-slate-300/80 px-4 py-2 text-xs font-medium text-slate-700 dark:border-white/15 dark:text-slate-300"
                >
                  关闭
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
