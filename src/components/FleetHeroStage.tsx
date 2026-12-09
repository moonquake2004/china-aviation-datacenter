import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Clock,
  Compass,
  Layers,
  PlaneTakeoff,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import type { AirlineDataset, Manufacturer } from '../data/fleetData';
import { AnimatedNumber } from './AnimatedNumber';
import { LiquidGlassCard } from './LiquidGlassCard';

interface FleetHeroStageProps {
  dataset: AirlineDataset;
  airbusTotal: number;
  boeingTotal: number;
  comacTotal: number;
  onDrilldownManufacturer?: (mfg: Manufacturer) => void;
}

interface PassConfig {
  mfg: Manufacturer;
  code: string;
  title: string;
  count: number;
  accent: string;
  ring: string;
  bg: string;
  text: string;
}

const DECK_SPRING = { type: 'spring' as const, stiffness: 320, damping: 26, mass: 0.8 };

function RadialGauge({
  ratio,
  strokeClass,
}: {
  ratio: number;
  strokeClass: string;
}) {
  const clamped = Math.max(0.05, Math.min(1, ratio));
  return (
    <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
      <circle
        cx="22"
        cy="22"
        r="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        className="text-slate-200/80 dark:text-white/10"
      />
      <motion.circle
        cx="22"
        cy="22"
        r="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        className={strokeClass}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: clamped }}
        transition={{ type: 'spring', stiffness: 130, damping: 22 }}
      />
    </svg>
  );
}

export function FleetHeroStage({
  dataset,
  airbusTotal,
  boeingTotal,
  comacTotal,
  onDrilldownManufacturer,
}: FleetHeroStageProps) {
  const [deckExpanded, setDeckExpanded] = useState(false);
  const [hoveredMfg, setHoveredMfg] = useState<Manufacturer | null>(null);

  const total = Math.max(1, dataset.totalFleet2026H1);
  const netDelta = dataset.totalFleet2025FY
    ? dataset.totalFleet2026H1 - dataset.totalFleet2025FY
    : null;
  const wideRatio = dataset.widebodyTotal / total;
  const comacRatio = comacTotal / total;
  const ageRatio = dataset.avgAgeYears !== null ? Math.min(1, dataset.avgAgeYears / 18) : 0.45;

  const passes: PassConfig[] = [
    {
      mfg: 'Airbus',
      code: 'AIRBUS · 欧洲空客',
      title: '空客现役序列',
      count: airbusTotal,
      accent: 'bg-sky-500',
      ring: 'ring-sky-500/35',
      bg: 'from-sky-500/18 via-sky-500/8 to-transparent dark:from-sky-400/20 dark:via-sky-500/10',
      text: 'text-sky-700 dark:text-sky-300',
    },
    {
      mfg: 'Boeing',
      code: 'BOEING · 美国波音',
      title: '波音现役序列',
      count: boeingTotal,
      accent: 'bg-indigo-500',
      ring: 'ring-indigo-500/35',
      bg: 'from-indigo-500/18 via-indigo-500/8 to-transparent dark:from-indigo-400/20 dark:via-indigo-500/10',
      text: 'text-indigo-700 dark:text-indigo-300',
    },
    {
      mfg: 'COMAC',
      code: 'COMAC · 中国商飞',
      title: '国产民机序列',
      count: comacTotal,
      accent: 'bg-rose-500',
      ring: 'ring-rose-500/35',
      bg: 'from-rose-500/18 via-rose-500/8 to-transparent dark:from-rose-400/20 dark:via-rose-500/10',
      text: 'text-rose-700 dark:text-rose-300',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left 7 Cols: Aviation Command Hero Card + Tactile Fleet Pass Stack */}
      <LiquidGlassCard tilt className="relative rounded-3xl p-6 lg:col-span-7" delay={0.02}>
        {/* Precision Aviation Grid & Animated Great-Circle Flight Arcs */}
        <div className="aviation-grid pointer-events-none absolute inset-0 opacity-80" />
        <svg
          viewBox="0 0 640 320"
          fill="none"
          className="pointer-events-none absolute right-0 top-0 h-full w-full opacity-55 dark:opacity-45"
          preserveAspectRatio="xMidYMid slice"
        >
          <motion.path
            d="M 40 250 Q 260 40 610 110"
            stroke="url(#flightArc1)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease: [0.23, 1, 0.32, 1] }}
          />
          <motion.path
            d="M 110 290 Q 340 120 590 220"
            stroke="url(#flightArc2)"
            strokeWidth="1.25"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.7 }}
            transition={{ duration: 1.6, delay: 0.15, ease: [0.23, 1, 0.32, 1] }}
          />
          <motion.circle
            cx="610"
            cy="110"
            r="3.5"
            fill="#0EA5E9"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.9, type: 'spring', stiffness: 300, damping: 20 }}
          />
          <motion.circle
            cx="260"
            cy="112"
            r="2.5"
            fill="#6366F1"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.8 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 300, damping: 20 }}
          />
          <defs>
            <linearGradient id="flightArc1" x1="40" y1="250" x2="610" y2="110" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0EA5E9" stopOpacity="0" />
              <stop offset="0.5" stopColor="#0EA5E9" stopOpacity="0.65" />
              <stop offset="1" stopColor="#6366F1" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="flightArc2" x1="110" y1="290" x2="590" y2="220" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6366F1" stopOpacity="0" />
              <stop offset="0.5" stopColor="#F43F5E" stopOpacity="0.45" />
              <stop offset="1" stopColor="#0EA5E9" stopOpacity="0.6" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 flex h-full flex-col justify-between gap-6">
          {/* Top Telemetry Header */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-300">
                <Compass className="h-3.5 w-3.5" />
                <span>{dataset.code} · {dataset.name}</span>
              </div>

              <div className="mt-4 flex items-baseline gap-3">
                <AnimatedNumber
                  value={dataset.totalFleet2026H1}
                  className="text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl dark:text-white"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    架现役飞机
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    截至 {dataset.cutoffDate}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              {netDelta !== null && (
                <div className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  <span>较 2025 年末 {netDelta >= 0 ? `+${netDelta}` : netDelta} 架</span>
                </div>
              )}
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {dataset.reportSource}
              </span>
            </div>
          </div>

          {/* Interactive Tactile Manufacturer Card Deck (Wallet-style Fanned Stack) */}
          <div
            onMouseEnter={() => setDeckExpanded(true)}
            onMouseLeave={() => {
              setDeckExpanded(false);
              setHoveredMfg(null);
            }}
            className="rounded-2xl border border-slate-200/80 bg-slate-100/65 p-3 backdrop-blur-md dark:border-white/10 dark:bg-black/25"
          >
            <div className="mb-2.5 flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <PlaneTakeoff className="h-3.5 w-3.5 text-sky-500" />
                <span>制造商运力卡牌叠层（悬停展开 · 点击下钻机型）</span>
              </div>
              <button
                type="button"
                onClick={() => setDeckExpanded((v) => !v)}
                className="rounded-lg px-2 py-0.5 text-[11px] font-medium text-sky-600 hover:bg-sky-500/10 dark:text-sky-400"
              >
                {deckExpanded ? '收起叠层' : '展开全部'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {passes.map((pass, idx) => {
                const sharePct = ((pass.count / total) * 100).toFixed(1);
                const isHovered = hoveredMfg === pass.mfg;
                const restOffset = idx === 0 ? 4 : idx === 2 ? -4 : 0;
                const restRotate = idx === 0 ? -1.4 : idx === 2 ? 1.4 : 0;

                return (
                  <motion.button
                    key={pass.mfg}
                    type="button"
                    onClick={() => onDrilldownManufacturer?.(pass.mfg)}
                    onMouseEnter={() => setHoveredMfg(pass.mfg)}
                    onMouseLeave={() => setHoveredMfg(null)}
                    animate={{
                      x: deckExpanded ? 0 : restOffset,
                      y: isHovered ? -6 : deckExpanded ? -2 : 0,
                      rotate: deckExpanded ? 0 : restRotate,
                      scale: isHovered ? 1.03 : 1,
                    }}
                    whileTap={{ scale: 0.97 }}
                    transition={DECK_SPRING}
                    className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/80 bg-gradient-to-br ${pass.bg} bg-white/85 p-3.5 text-left shadow-sm ring-1 ${pass.ring} dark:border-white/15 dark:bg-slate-900/80`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 dark:text-slate-400">
                        {pass.code}
                      </span>
                      <span className={`h-2 w-2 rounded-full ${pass.accent}`} />
                    </div>

                    <div className="mt-3 flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1">
                        <AnimatedNumber
                          value={pass.count}
                          className="text-2xl font-bold text-slate-900 dark:text-white"
                        />
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">架</span>
                      </div>
                      <span className={`font-mono text-xs font-semibold tabular-nums ${pass.text}`}>
                        {sharePct}%
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[11px] text-slate-600 dark:border-white/10 dark:text-slate-300">
                      <span>{pass.title}</span>
                      <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </LiquidGlassCard>

      {/* Right 5 Cols: 2x2 Concentric Telemetry Matrix with SVG Radial Gauges */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
        <LiquidGlassCard tilt interactive className="flex flex-col justify-between rounded-2xl p-5" delay={0.05}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-emerald-500" />
                <span>平均机龄</span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                {dataset.avgAgeYears !== null ? (
                  <>
                    <AnimatedNumber
                      value={dataset.avgAgeYears}
                      decimals={1}
                      className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400">年</span>
                  </>
                ) : (
                  <span className="text-xl font-bold text-slate-900 dark:text-white">未单独披露</span>
                )}
              </div>
            </div>
            <RadialGauge ratio={ageRatio} strokeClass="text-emerald-500" />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            三大航参考：南航 9.4 年 · 东航 9.6 年 · 国航 10.6 年
          </p>
        </LiquidGlassCard>

        <LiquidGlassCard tilt interactive className="flex flex-col justify-between rounded-2xl p-5" delay={0.09}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Layers className="h-3.5 w-3.5 text-indigo-500" />
                <span>宽体客机</span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <AnimatedNumber
                  value={dataset.widebodyTotal}
                  className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">架</span>
              </div>
            </div>
            <RadialGauge ratio={wideRatio} strokeClass="text-indigo-500" />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            占总机队 {(wideRatio * 100).toFixed(1)}% · 主力执行洲际干线
          </p>
        </LiquidGlassCard>

        <LiquidGlassCard tilt interactive className="flex flex-col justify-between rounded-2xl p-5" delay={0.13}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <PlaneTakeoff className="h-3.5 w-3.5 text-sky-500" />
                <span>窄体与支线</span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <AnimatedNumber
                  value={dataset.narrowAndRegionalTotal}
                  className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">架</span>
              </div>
            </div>
            <RadialGauge
              ratio={dataset.narrowAndRegionalTotal / total}
              strokeClass="text-sky-500"
            />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {dataset.freighterNote}
          </p>
        </LiquidGlassCard>

        <LiquidGlassCard tilt interactive className="flex flex-col justify-between rounded-2xl p-5" delay={0.17}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                <span>国产商飞</span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <AnimatedNumber
                  value={comacTotal}
                  className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  架 ({(comacRatio * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
            <RadialGauge ratio={comacRatio} strokeClass="text-rose-500" />
          </div>
          <p className="mt-3 text-[11px] font-medium leading-relaxed text-rose-600 dark:text-rose-300">
            {dataset.comacNote}
          </p>
        </LiquidGlassCard>
      </div>
    </div>
  );
}
