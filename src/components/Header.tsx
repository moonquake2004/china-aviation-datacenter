import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plane,
  Database,
  ShieldCheck,
  Sun,
  Moon,
  Radio,
  Sparkles,
  Activity,
  DollarSign,
  Award,
  Bot,
  ChevronDown,
  Search,
  Check,
} from 'lucide-react';
import {
  ALL_AIRLINE_BENCHMARKS,
  type AirlineCode,
  type AirlineDataset,
} from '../data/fleetData';

export type TabKey =
  | 'overview'
  | 'tails'
  | 'catalog'
  | 'compare'
  | 'radar'
  | 'financials'
  | 'blueprint'
  | 'competitiveness'
  | 'analyst';

interface HeaderProps {
  dataset: AirlineDataset;
  selectedAirline: AirlineCode;
  onSelectAirline: (code: AirlineCode) => void;
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  compareCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const PINNED_CODES = ['CZ', 'CA', 'MU', 'HU', '9C'];

const SHORT_LABEL: Record<string, string> = {
  CZ: '南航',
  CA: '国航',
  MU: '东航',
  HU: '海航',
  '9C': '春秋',
  HO: '吉祥',
  '3U': '川航',
  G5: '华夏',
  ZH: '深航',
  MF: '厦航',
  SC: '山航',
  FM: '上航',
  KN: '中联航',
  OQ: '重航',
  GS: '天航',
  JD: '首都航',
  O3: '顺丰',
  CF: '邮航',
  CK: '中货航',
  CAO: '国货航',
};

const AIRLINE_ALIASES: Record<string, string> = {
  CZ: '南航 csn china southern',
  CA: '国航 cca air china',
  MU: '东航 ces china eastern',
  HU: '海航 chh hainan',
  '9C': '春秋 cqh spring',
  HO: '吉祥 dkh juneyao',
  '3U': '川航 csc sichuan',
  G5: '华夏 hxa china express',
  ZH: '深航 csz shenzhen',
  MF: '厦航 cxa xiamen',
  SC: '山航 cdg shandong',
  FM: '上航 csh shanghai',
  KN: '中联航 联航 cua china united',
  OQ: '重航 cqn chongqing',
  NS: '河北航 hbh hebei',
  RY: '江西航 cjx jiangxi',
  TV: '藏航 西藏航 tba tibet',
  GJ: '长龙 cdc loong',
  EU: '成航 成都航 uea chengdu',
  GS: '天航 gcr tianjin',
  JD: '首航 首都航 cbj cpd capital',
  '8L': '祥鹏 lke lucky',
  PN: '西部 chb west',
  GX: '北部湾 cbg',
  FU: '福航 福州航 fza fuzhou',
  UQ: '乌航 cuh urumqi',
  '9H': '长安航 cgn changan',
  Y8: '金鹏 扬子江 yzr suparna',
  CN: '大新华 gdc grand china',
  KY: '昆航 kna kunming',
  BK: '奥凯 oka txa okay',
  DZ: '东海 epa donghai',
  AQ: '九元 jyh 9 air',
  DR: '瑞丽 rlh ruili',
  QW: '青航 qda qingdao',
  GY: '多彩贵州 cgz',
  GT: '桂林航 cgh',
  A6: '湖南航 红土 htu ath',
  JR: '幸福航 joy',
  LT: '龙江航 sng',
  O3: '顺丰 sf css',
  CF: '邮航 邮政 cyz postal',
  CK: '中货航 ckk china cargo',
  CAO: '国货航 air china cargo',
  YG: '圆通 hyt yto',
  HT: '天货 ctq',
  I9: '中州 cjt central',
};

const GROUPS = [
  '全部',
  '三大航',
  '民营与上市',
  '三大航控股系',
  '海航航空系',
  '地方骨干与支线',
  '全货运航司',
] as const;

const NAV_TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'overview', label: '01 总览与资产' },
  { key: 'tails', label: '02 单机档案' },
  { key: 'catalog', label: '03 机型参数库' },
  { key: 'compare', label: '04 性能对比' },
  { key: 'radar', label: '05 运营动态' },
  { key: 'financials', label: '06 财务分析' },
  { key: 'blueprint', label: '07 API 数据源' },
  { key: 'competitiveness', label: '08 竞争力对标' },
  { key: 'analyst', label: '09 AI 分析师' },
];

export function Header({
  dataset,
  selectedAirline,
  onSelectAirline,
  activeTab,
  onTabChange,
  compareCount,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<(typeof GROUPS)[number]>('全部');
  const pickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    if (pickerOpen) {
      document.addEventListener('mousedown', onOutside);
    }
    return () => document.removeEventListener('mousedown', onOutside);
  }, [pickerOpen]);

  const pinnedAirlines = useMemo(() => {
    const codes = PINNED_CODES.includes(selectedAirline)
      ? PINNED_CODES
      : [...PINNED_CODES, selectedAirline];
    return codes
      .map((c) => ALL_AIRLINE_BENCHMARKS.find((a) => a.code === c))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
  }, [selectedAirline]);

  const filteredAirlines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_AIRLINE_BENCHMARKS.filter((a) => {
      const matchGroup = selectedGroup === '全部' || a.group === selectedGroup;
      if (!matchGroup) return false;
      if (!q) return true;
      return (
        a.code.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.shortName.toLowerCase().includes(q) ||
        (a.group ?? '').toLowerCase().includes(q) ||
        (AIRLINE_ALIASES[a.code] ?? '').includes(q)
      );
    });
  }, [searchQuery, selectedGroup]);

  const isOfficialA = ['CZ', 'CA', 'MU', 'HU', '9C', 'HO', 'G5'].includes(selectedAirline);
  const gradeLabel = isOfficialA
    ? 'A 级官方披露基准'
    : dataset.totalFleet2026H1 > 0
      ? 'B 级静态库核验'
      : 'D 级公开资料整理';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/65 backdrop-blur-2xl backdrop-saturate-180 transition-colors dark:border-white/10 dark:bg-[#070B14]/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 ring-1 ring-sky-500/35"
            >
              <Plane className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            </motion.div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                  中国航空公司数据智能中心 · {dataset.shortName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  {gradeLabel}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                China Aviation Intelligence Center · {dataset.reportSource}（截至 {dataset.cutoffDate}）
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Pinned Quick Airline Switcher */}
            <div className="liquid-glass-pill flex shrink-0 flex-nowrap items-center rounded-xl border border-slate-200/80 bg-white/60 p-0.5 dark:border-white/10 dark:bg-white/5">
              {pinnedAirlines.map((airline) => {
                const isSelected = selectedAirline === airline.code;
                return (
                  <button
                    key={airline.code}
                    onClick={() => onSelectAirline(airline.code)}
                    className="relative flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-medium transition-colors"
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="airline-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-sky-500/20 ring-1 ring-sky-500/40"
                      />
                    )}
                    <span
                      className={`relative z-10 font-mono text-[11px] ${
                        isSelected
                          ? 'text-sky-700 dark:text-sky-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {airline.code}
                    </span>
                    <span
                      className={`relative z-10 whitespace-nowrap ${
                        isSelected
                          ? 'text-sky-800 dark:text-sky-200'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {SHORT_LABEL[airline.code] ?? airline.shortName.replace(/航空|公司/g, '')}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* All 47 Domestic Airlines Popover Picker */}
            <div className="relative" ref={pickerRef}>
              <button
                type="button"
                onClick={() => setPickerOpen((prev) => !prev)}
                className="liquid-glass-pill flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200/80 bg-white/75 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
              >
                <span>全部航司 ({ALL_AIRLINE_BENCHMARKS.length})</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${pickerOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {pickerOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 2, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                    className="origin-top-right absolute right-0 mt-2 w-[340px] sm:w-[420px] rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-[#0D1322]/95 z-50"
                  >
                    <div className="relative mb-2.5">
                      <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="搜索代码 / 航司名 / 集团（如 ZH、厦航、顺丰）"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-sky-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                      />
                    </div>

                    <div className="mb-2.5 flex flex-wrap gap-1">
                      {GROUPS.map((grp) => (
                        <button
                          key={grp}
                          type="button"
                          onClick={() => setSelectedGroup(grp)}
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            selectedGroup === grp
                              ? 'bg-sky-500/20 text-sky-700 ring-1 ring-sky-500/40 dark:text-sky-300'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10'
                          }`}
                        >
                          {grp}
                        </button>
                      ))}
                    </div>

                    <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
                      {filteredAirlines.map((item) => {
                        const active = item.code === selectedAirline;
                        return (
                          <button
                            key={item.code}
                            type="button"
                            onClick={() => {
                              onSelectAirline(item.code);
                              setPickerOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                              active
                                ? 'bg-sky-500/15 text-sky-800 ring-1 ring-sky-500/35 dark:text-sky-200'
                                : 'hover:bg-slate-100/80 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="inline-flex w-10 shrink-0 justify-center rounded-md bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                                {item.code}
                              </span>
                              <div className="truncate">
                                <div className="font-medium truncate">{item.shortName}</div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {item.group} · {item.reportPeriod}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                                {item.fleet2026H1 > 0 ? `${item.fleet2026H1} 架` : '待接入'}
                              </span>
                              {active && <Check className="h-3.5 w-3.5 text-sky-500" />}
                            </div>
                          </button>
                        );
                      })}
                      {filteredAirlines.length === 0 && (
                        <div className="py-6 text-center text-xs text-slate-400">
                          未找到匹配的国内航空公司
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Light/Dark Theme Switcher with layered crossfade */}
            <motion.button
              type="button"
              onClick={onToggleTheme}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              aria-label="切换浅色与深色主题"
              className="liquid-glass-pill relative flex shrink-0 items-center justify-center overflow-hidden whitespace-nowrap rounded-xl border border-slate-200/80 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ opacity: 0, filter: 'blur(2px)', scale: 0.95 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                  exit={{ opacity: 0, filter: 'blur(2px)', scale: 0.95 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="flex items-center gap-1.5"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-amber-400" />
                      <span>浅色玻璃</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-indigo-600" />
                      <span>深色玻璃</span>
                    </>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-200/60 pt-2 pb-2 dark:border-white/10">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className="relative flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors"
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white/90 shadow-xs ring-1 ring-slate-200/80 dark:bg-white/12 dark:ring-white/15"
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-1.5 ${
                    isActive
                      ? 'text-sky-700 dark:text-sky-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.key === 'tails' && <Radio className="h-3.5 w-3.5" />}
                  {tab.key === 'compare' && <Database className="h-3.5 w-3.5" />}
                  {tab.key === 'radar' && <Activity className="h-3.5 w-3.5 text-emerald-500" />}
                  {tab.key === 'financials' && <DollarSign className="h-3.5 w-3.5" />}
                  {tab.key === 'blueprint' && <Sparkles className="h-3.5 w-3.5" />}
                  {tab.key === 'competitiveness' && <Award className="h-3.5 w-3.5" />}
                  {tab.key === 'analyst' && <Bot className="h-3.5 w-3.5 text-indigo-500" />}
                  <span>{tab.label}</span>
                  {tab.key === 'compare' && (
                    <span className="rounded-full bg-sky-500/20 px-1.5 py-0.2 text-[10px] tabular-nums text-sky-700 dark:text-sky-300">
                      {compareCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
