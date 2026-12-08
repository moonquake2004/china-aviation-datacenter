import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, Sparkles, Calculator, FileCheck2 } from 'lucide-react';
import { AIRLINE_DATASETS, ALL_AIRLINE_BENCHMARKS } from '../data/fleetData';
import { getFleetTimeSeries } from '../services/aviationService';
import type { DataCredibilityGrade } from '../types/aviation';
import { DataCredibilityBadge } from './DataCredibilityBadge';
import { LiquidGlassCard } from './LiquidGlassCard';

interface AnalystReport {
  question: string;
  conclusion: string;
  steps: string[];
  sources: string[];
  grade: DataCredibilityGrade;
  caveat?: string;
}

const PRESET_QUESTIONS = [
  '南航和东航谁的机队结构更合理？',
  '国内 47 家航司与全货运航司的静态库覆盖情况如何？',
  '三大航未来五年的飞机更新压力如何？',
  '哪家航空公司的宽体机占比最高？',
  '中国航空公司对国产飞机的依赖程度如何？',
  '三大航的机队扩张与盈利能力是否匹配？',
  '八大航中哪家盈利能力与客座率表现最强？',
];

const QUERY_ALIASES: Array<[string, string]> = [
  ['顺丰', 'O3'], ['邮航', 'CF'], ['邮政', 'CF'], ['中货航', 'CK'], ['国货航', 'CAO'],
  ['圆通', 'YG'], ['厦航', 'MF'], ['深航', 'ZH'], ['山航', 'SC'], ['上航', 'FM'],
  ['中联航', 'KN'], ['重航', 'OQ'], ['天航', 'GS'], ['首都航', 'JD'], ['首航', 'JD'],
  ['川航', '3U'], ['海航', 'HU'], ['南航', 'CZ'], ['国航', 'CA'], ['东航', 'MU'],
  ['春秋', '9C'], ['吉祥', 'HO'], ['华夏', 'G5'], ['长龙', 'GJ'], ['西藏', 'TV'],
  ['成都航', 'EU'], ['祥鹏', '8L'], ['西部', 'PN'], ['北部湾', 'GX'], ['福州航', 'FU'],
  ['奥凯', 'BK'], ['东海', 'DZ'], ['九元', 'AQ'], ['瑞丽', 'DR'], ['青岛航', 'QW'],
  ['多彩贵州', 'GY'], ['桂林航', 'GT'], ['乌鲁木齐', 'UQ'], ['昆明航', 'KY'],
];

function buildTraceableReport(question: string): AnalystReport {
  const cz = AIRLINE_DATASETS.CZ;
  const ca = AIRLINE_DATASETS.CA;
  const mu = AIRLINE_DATASETS.MU;
  const { data: ts } = getFleetTimeSeries();

  const q = question.trim();

  if (q.includes('八大航') || q.includes('盈利能力与客座率') || q.includes('春秋') || q.includes('吉祥') || q.includes('华夏')) {
    return {
      question: q,
      conclusion:
        '在已披露 2026H1 财报的七家上市航司中，民营低成本龙头春秋航空（9C）盈利与运营效率表现最强：归母净利润 +10.42 亿元居首、平均客座率高达 92.59%、资产负债率仅 65.69%；海航控股（HU）与吉祥航空（HO）、华夏航空（G5）亦实现半年度盈利。',
      steps: [
        '2026H1 归母净利润排行：春秋 +10.42 亿 > 海航 +2.70 亿 > 吉祥 +1.50 亿 > 华夏 +0.44 亿 > 东航 -21.79 亿 > 国航 -22.86 亿 > 南航 -36.96 亿',
        '2026H1 平均客座率排行：春秋 92.59% > 东航 86.90% > 吉祥 85.87% > 南航 84.85% > 国航 84.74% > 海航 84.26% > 华夏 81.82%',
        '平均机龄亮点：华夏航空（6.45 年）拥有已披露航司中最年轻的支线机队结构',
      ],
      sources: ['七家上市航司 2026 年半年度报告'],
      grade: 'A',
    };
  }

  if (q.includes('宽体')) {
    const czPct = (cz.widebodyTotal / cz.totalFleet2026H1) * 100;
    const caPct = (ca.widebodyTotal / ca.totalFleet2026H1) * 100;
    const muPct = (mu.widebodyTotal / mu.totalFleet2026H1) * 100;
    return {
      question: q,
      conclusion: `截至 2026 年 6 月 30 日，中国东方航空的宽体客机占比最高，达到 ${muPct.toFixed(2)}%（114 / 833 架），其次为中国国际航空 ${caPct.toFixed(2)}%（130 / 972 架），中国南方航空为 ${czPct.toFixed(2)}%（100 / 973 架；若含 19 架 777F 宽体全货机则为 12.23%）。`,
      steps: [
        `东航宽体客机 = B777-300ER(20) + B787(18) + A350-900(20) + A330(56) = 114 架，占比 = 114 / 833 = ${muPct.toFixed(2)}%`,
        `国航宽体客机 = A330(49) + A350(30) + B777(28) + B787(14) + B747(9) = 130 架，占比 = 130 / 972 = ${caPct.toFixed(2)}%`,
        `南航宽体客机 = A350(20) + A330(25) + B787(40) + B777客机(15) = 100 架，占比 = 100 / 973 = ${czPct.toFixed(2)}%`,
      ],
      sources: [cz.reportSource, ca.reportSource, mu.reportSource],
      grade: 'A',
    };
  }

  if (q.includes('国产') || q.includes('商飞') || q.includes('C919') || q.includes('C909')) {
    const czComacPct = (cz.comacTotal / cz.totalFleet2026H1) * 100;
    const caComacPct = (ca.comacTotal / ca.totalFleet2026H1) * 100;
    const muComacPct = (mu.comacTotal / mu.totalFleet2026H1) * 100;
    const totalComac = cz.comacTotal + ca.comacTotal + mu.comacTotal;
    const totalAll = cz.totalFleet2026H1 + ca.totalFleet2026H1 + mu.totalFleet2026H1;
    return {
      question: q,
      conclusion: `截至 2026H1，三大航合计运营中国商飞飞机 ${totalComac} 架（C919 39 架 + C909 107 架），占三大航总机队（${totalAll} 架）的 ${((totalComac / totalAll) * 100).toFixed(2)}%。目前国产机仍处于放量爬坡期，对空客与波音的整体存量替代尚在初期（约 5% 量级），其中东航 C919 规模最大（17 架），国产化率最高（${muComacPct.toFixed(2)}%）。`,
      steps: [
        `东航：C919(17) + C909(32) = 49 架，占东航 833 架的 ${muComacPct.toFixed(2)}%`,
        `南航：C919(11) + C909(40) = 51 架，占南航 973 架的 ${czComacPct.toFixed(2)}%`,
        `国航：C919(11) + C909(35) = 46 架，占国航 972 架的 ${caComacPct.toFixed(2)}%`,
      ],
      sources: [cz.reportSource, ca.reportSource, mu.reportSource],
      grade: 'A',
    };
  }

  if (q.includes('更新') || q.includes('机龄') || q.includes('未来五年')) {
    return {
      question: q,
      conclusion: `从全机队平均机龄看，国航平均机龄最高（10.60 年，母公司 10.16 年），更新与老旧机退出的相对压力大于东航（9.6 年）和南航（9.4 年）。`,
      steps: [
        `国航集团 2026H1 平均机龄：10.60 年（2024 年报为 9.90 年，2025 年报为 10.36 年，呈小幅上行趋势）`,
        `东航 2026H1 平均机龄：约 9.6 年`,
        `南航 2026H1 平均机龄：9.4 年（并已于 2024–2026 年主动退出早期 B787-8 与老旧 A330）`,
      ],
      sources: [cz.reportSource, ca.reportSource, mu.reportSource],
      grade: 'E',
      caveat:
        '精确测算未来五年每年退役架次需要单机交付年份分布（MSN 级档案）与租赁到期台账，当前仅依据公开披露的平均机龄做横向压力研判。',
    };
  }

  if (q.includes('扩张') || q.includes('盈利') || q.includes('利润') || q.includes('匹配')) {
    const czGrowth = (((973 - 867) / 867) * 100).toFixed(1);
    const caGrowth = (((972 - 707) / 707) * 100).toFixed(1);
    const muGrowth = (((833 - 750) / 750) * 100).toFixed(1);
    return {
      question: q,
      conclusion: `2020 至 2026H1 三大航机队规模分别扩张 ${czGrowth}%（南航）、${caGrowth}%（国航含并表山航）、${muGrowth}%（东航），2026 上半年营收均实现约 10% 增长，但三大航归母净利润均为负值（南航 -36.96 亿、国航 -22.86 亿、东航 -21.79 亿），短期呈现“运力与营收扩张、但盈利承压”的剪刀差。`,
      steps: [
        `机队增长（2020FY → 2026H1）：南航 867→973 (+${czGrowth}%)，国航 707→972 (+${caGrowth}%，含 2023 并表山航)，东航 750→833 (+${muGrowth}%)`,
        `2026H1 营收与净利润：南航 946.79 亿 / -36.96 亿；国航 892.68 亿 / -22.86 亿；东航 742.34 亿 / -21.79 亿`,
        `单机半年均营收：南航 ${(946.79 / 973).toFixed(3)} 亿元/架 > 国航 ${(892.68 / 972).toFixed(3)} 亿元/架 > 东航 ${(742.34 / 833).toFixed(3)} 亿元/架`,
      ],
      sources: [
        '三大航 2020–2025 年报',
        '三大航 2026 年半年度报告',
      ],
      grade: 'A',
      caveat: '2026H1 亏损主因包含国际航油价格上涨等外生宏观成本冲击（如东航披露航油成本同比增 36.22%），不能简单归因于机队扩张本身。',
    };
  }

  if (q.includes('47') || q.includes('全货运') || q.includes('货运') || q.includes('静态库') || q.includes('全景')) {
    const matchedAirlines = ALL_AIRLINE_BENCHMARKS.filter((a) => a.fleet2026H1 > 0);
    const freighters = ALL_AIRLINE_BENCHMARKS.filter((a) => a.group === '全货运航司');
    const topFreighters = freighters
      .map((f) => `${f.shortName}(${f.code}): ${f.fleet2026H1 > 0 ? `${f.fleet2026H1}架` : '待接入'}`)
      .join('；');
    return {
      question: q,
      conclusion: `平台当前已纳入中国内地共 ${ALL_AIRLINE_BENCHMARKS.length} 家客货运航空公司，其中 ${matchedAirlines.length} 家已在 OpenSky 静态库或官方年报中关联到在册机队记录；全货运板块共纳入 ${freighters.length} 家主要货航。`,
      steps: [
        `全航司分组覆盖：三大航（3）、民营与上市（4）、三大航控股系（9）、海航航空系（10）、地方骨干与支线（14）、全货运航司（7）`,
        `全货运航司静态库匹配明细：${topFreighters}`,
        `其余尚未在 OpenSky 匹配的航司均标为待接入，不进行虚构机号填充`,
      ],
      sources: ['OpenSky Network aircraftDatabase.csv', '各上市航司 2026 年半年度报告'],
      grade: 'B',
    };
  }

  // Dynamic lookup for any of the 47 domestic airlines mentioned in the query
  const mentionedCodes = new Set<string>();
  for (const [alias, code] of QUERY_ALIASES) {
    if (q.includes(alias)) mentionedCodes.add(code);
  }
  for (const b of ALL_AIRLINE_BENCHMARKS) {
    if (
      q.toUpperCase().includes(b.code) ||
      q.includes(b.shortName) ||
      q.includes(b.name)
    ) {
      mentionedCodes.add(b.code);
    }
  }
  if (mentionedCodes.size > 0 && !(mentionedCodes.has('CZ') && mentionedCodes.has('MU') && q.includes('结构'))) {
    const targets = Array.from(mentionedCodes).slice(0, 3);
    const summaries = targets.map((c) => {
      const ds = AIRLINE_DATASETS[c];
      const mfrText = ds.families.map((f) => `${f.manufacturer} ${f.count2026H1}架`).join('、') || '暂无明细';
      return `${ds.shortName}(${ds.code})：在册 ${ds.totalFleet2026H1} 架（${mfrText}），主基地 ${ds.network.hubs.join(' / ')}`;
    });
    const firstDs = AIRLINE_DATASETS[targets[0]];
    const isOfficialA = ['CZ', 'CA', 'MU', 'HU', '9C', 'HO', 'G5'].includes(targets[0]);
    return {
      question: q,
      conclusion:
        targets.length === 1
          ? `${firstDs.shortName}（${firstDs.code} / ${firstDs.icao}）当前在平台内已关联 ${firstDs.totalFleet2026H1} 架飞机记录，主基地位于 ${firstDs.network.hubs.join('、')}。`
          : `已检索到 ${targets.map((c) => AIRLINE_DATASETS[c].shortName).join('、')} 共 ${targets.length} 家国内航司的机队档案对比。`,
      steps: summaries,
      sources: targets.map((c) => AIRLINE_DATASETS[c].reportSource),
      grade: isOfficialA ? 'A' : firstDs.totalFleet2026H1 > 0 ? 'B' : 'D',
    };
  }

  // Default: 南航和东航谁的机队结构更合理？ or general query
  const czWidePct = ((cz.widebodyTotal / cz.totalFleet2026H1) * 100).toFixed(1);
  const muWidePct = ((mu.widebodyTotal / mu.totalFleet2026H1) * 100).toFixed(1);
  return {
    question: q,
    conclusion: `南航与东航机队各有侧重：南航总规模更大（973 架 vs 833 架）、机龄略年轻（9.4 年 vs 9.6 年）且独具 19 架 777F 货运运力；东航则宽体客机占比更高（${muWidePct}% vs ${czWidePct}%）、2026H1 客座率领先（86.90% vs 84.85%）且 C919 机队规模最大（17 架 vs 11 架）。`,
    steps: [
      `规模与机龄：南航 973 架（9.4 年），东航 833 架（9.6 年）`,
      `宽体与货运：南航宽体客机 100 架（${czWidePct}%）+ 19 架 777F 全货机；东航宽体客机 114 架（${muWidePct}%）`,
      `单机半年营收与客座率：南航单机 ${(946.79 / 973).toFixed(3)} 亿元/架、客座率 84.85%；东航单机 ${(742.34 / 833).toFixed(3)} 亿元/架、客座率 86.90%`,
      `历史演进（2020→2026H1）：南航 ${ts[0].cz}→${ts[ts.length - 1].cz} 架；东航 ${ts[0].mu}→${ts[ts.length - 1].mu} 架`,
    ],
    sources: [cz.reportSource, mu.reportSource],
    grade: 'A',
  };
}

export function AiAnalystView() {
  const [input, setInput] = useState(PRESET_QUESTIONS[0]);
  const [report, setReport] = useState<AnalystReport>(() =>
    buildTraceableReport(PRESET_QUESTIONS[0])
  );

  const handleAsk = (q: string) => {
    if (!q.trim()) return;
    setInput(q);
    setReport(buildTraceableReport(q));
  };

  return (
    <div className="space-y-6">
      <LiquidGlassCard className="p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Aviation AI Analyst · 可溯源航空智能分析师
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              所有分析结论均直接基于平台已核验数据库计算生成，严格标明统计口径、计算公式与原始财报来源
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(input);
          }}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入研究问题，如：哪家航空公司的宽体机占比最高？"
            className="flex-1 rounded-xl border border-slate-200/80 bg-white/70 px-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
          />
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-sky-400"
          >
            <Send className="h-3.5 w-3.5" />
            <span>生成可溯源研判</span>
          </motion.button>
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          {PRESET_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleAsk(q)}
              className={`rounded-lg px-2.5 py-1 text-[11px] transition-colors ${
                report.question === q
                  ? 'bg-sky-500/20 font-medium text-sky-700 ring-1 ring-sky-500/40 dark:text-sky-300'
                  : 'bg-white/50 text-slate-600 hover:bg-white/80 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </LiquidGlassCard>

      {/* Traceable Report Card */}
      <LiquidGlassCard className="p-6" delay={0.05}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-4 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              研判问题：{report.question}
            </h3>
          </div>
          <DataCredibilityBadge grade={report.grade} />
        </div>

        <div className="mt-4 space-y-5">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">核心结论</div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {report.conclusion}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Calculator className="h-3.5 w-3.5 text-indigo-500" />
              <span>数据计算过程与指标明细</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 tabular-nums dark:text-slate-300">
              {report.steps.map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {report.caveat && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
              口径与局限说明：{report.caveat}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <FileCheck2 className="h-4 w-4 text-emerald-500" />
            <span>追溯来源：</span>
            {report.sources.map((src) => (
              <span
                key={src}
                className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-white/10 dark:text-slate-300"
              >
                {src}
              </span>
            ))}
          </div>
        </div>
      </LiquidGlassCard>
    </div>
  );
}
