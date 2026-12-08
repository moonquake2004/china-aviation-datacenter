import {
  AIRLINE_DATASETS,
  ALL_AIRCRAFT_SPECS,
  ALL_AIRLINE_BENCHMARKS,
  BIG_THREE_BENCHMARK,
  type AirlineCode,
  type AirlineDataset,
  type AircraftSpec,
  type AirlineBenchmark,
} from '../data/fleetData';
import type {
  CompetitivenessMetricRow,
  DataProvenance,
  FinancialMetricDefinition,
} from '../types/aviation';

export interface ServiceResponse<T> {
  data: T;
  provenance: DataProvenance;
}

export interface FleetTimeSeriesPoint {
  period: string;
  cz: number;
  ca: number;
  mu: number;
  note?: string;
}

export interface FinancialTimeSeriesPoint {
  period: string;
  czRev: number;
  caRev: number;
  muRev: number;
  huRev: number | null;
  czProfit: number;
  caProfit: number;
  muProfit: number;
  huProfit: number | null;
}

export function getFinancialTimeSeries(): ServiceResponse<FinancialTimeSeriesPoint[]> {
  return {
    data: [
      {
        period: '2020FY',
        czRev: 925.61,
        caRev: 695.04,
        muRev: 586.39,
        huRev: null,
        czProfit: -108.42,
        caProfit: -118.35,
        muProfit: -118.35,
        huProfit: null,
      },
      {
        period: '2022FY',
        czRev: 870.59,
        caRev: 528.98,
        muRev: 248.71,
        huRev: 228.64,
        czProfit: -326.82,
        caProfit: -386.19,
        muProfit: -373.86,
        huProfit: -202.47,
      },
      {
        period: '2024FY',
        czRev: 1742.24,
        caRev: 1666.99,
        muRev: 1321.2,
        huRev: 652.36,
        czProfit: -16.96,
        caProfit: -2.37,
        muProfit: -42.26,
        huProfit: -9.21,
      },
      {
        period: '2025FY',
        czRev: 1822.56,
        caRev: 1714.85,
        muRev: 1399.41,
        huRev: 684.71,
        czProfit: 8.57,
        caProfit: -17.7,
        muProfit: -16.33,
        huProfit: 19.8,
      },
      {
        period: '2026H1',
        czRev: 946.79,
        caRev: 892.68,
        muRev: 742.34,
        huRev: 355.17,
        czProfit: -36.96,
        caProfit: -22.86,
        muProfit: -21.79,
        huProfit: 2.7,
      },
    ],
    provenance: {
      grade: 'A',
      source: '南航、国航、东航、海航 2020–2025 年报及 2026 半年报',
      collectedAt: COLLECTION_DATE,
      cutoffDate: '2026-06-30',
      status: '已核验',
    },
  };
}

export function getFleetTimeSeries(): ServiceResponse<FleetTimeSeriesPoint[]> {
  return {
    data: [
      { period: '2020FY', cz: 867, ca: 707, mu: 750, note: '三大航 2020 年年度报告' },
      { period: '2022FY', cz: 894, ca: 762, mu: 778, note: '2022 年报（东航股份客运口径 778 架）' },
      { period: '2024FY', cz: 917, ca: 930, mu: 804, note: '国航自 2023 年起合并山航集团机队' },
      { period: '2025FY', cz: 972, ca: 964, mu: 826, note: '三大航 2025 年年度报告' },
      { period: '2026H1', cz: 973, ca: 972, mu: 833, note: '三大航 2026 年半年度报告' },
    ],
    provenance: {
      grade: 'A',
      source: '南航、国航、东航 2020–2025 年报及 2026 半年报',
      collectedAt: COLLECTION_DATE,
      cutoffDate: '2026-06-30',
      status: '已核验',
    },
  };
}

const COLLECTION_DATE = '2026-12-08';

export function getAirlineBenchmarks(): ServiceResponse<AirlineBenchmark[]> {
  return {
    data: BIG_THREE_BENCHMARK,
    provenance: {
      grade: 'A',
      source: '中国南方航空、中国国际航空、中国东方航空 2026 年半年度报告',
      collectedAt: COLLECTION_DATE,
      cutoffDate: '2026-06-30',
      status: '已核验',
    },
  };
}

export function getAllAirlineBenchmarks(): ServiceResponse<AirlineBenchmark[]> {
  return {
    data: ALL_AIRLINE_BENCHMARKS,
    provenance: {
      grade: 'B',
      source: '2026H1 上市航司官方财报 + OpenSky Network 静态库 + 民航公开资料（共 47 家国内航司）',
      collectedAt: COLLECTION_DATE,
      cutoffDate: '2026-12-08',
      status: '已核验',
    },
  };
}

export function getAirlineDataset(code: AirlineCode): ServiceResponse<AirlineDataset> {
  const dataset = AIRLINE_DATASETS[code] ?? AIRLINE_DATASETS['CZ'];
  const isOfficialA = ['CZ', 'CA', 'MU', 'HU', '9C', 'HO', 'G5'].includes(code);
  return {
    data: dataset,
    provenance: {
      grade: isOfficialA ? 'A' : dataset.totalFleet2026H1 > 0 ? 'B' : 'D',
      source: dataset.reportSource,
      collectedAt: COLLECTION_DATE,
      cutoffDate: dataset.cutoffDate,
      status: dataset.totalFleet2026H1 > 0 ? '已核验' : '待接入',
    },
  };
}

export function getAircraftVariantsForAirline(
  code: AirlineCode
): ServiceResponse<AircraftSpec[]> {
  const dataset = AIRLINE_DATASETS[code];
  const variants = ALL_AIRCRAFT_SPECS.filter((s) => dataset.activeSpecIds.includes(s.id));
  return {
    data: variants,
    provenance: {
      grade: 'D',
      source: '飞机制造商公开技术手册及航司官网典型客舱配置',
      collectedAt: COLLECTION_DATE,
      cutoffDate: '2026-12-08',
      status: '已核验',
    },
  };
}

export function getFinancialMetricSlots(
  code: AirlineCode
): ServiceResponse<FinancialMetricDefinition[]> {
  const ds = AIRLINE_DATASETS[code];
  const officialProvenance: DataProvenance = {
    grade: 'A',
    source: `${ds.shortName} 2026 年半年度报告`,
    collectedAt: COLLECTION_DATE,
    cutoffDate: '2026-06-30',
    status: '已核验',
  };
  const derivedProvenance: DataProvenance = {
    grade: 'E',
    source: `基于 ${ds.shortName} 2026H1 财报营收与期末机队规模推导`,
    collectedAt: COLLECTION_DATE,
    cutoffDate: '2026-06-30',
    status: '已核验',
  };
  const missingProvenance: DataProvenance = {
    grade: 'F',
    source: `${ds.shortName} 2026H1 财报正文明细（当前摘要未披露，待后续补充）`,
    collectedAt: COLLECTION_DATE,
    cutoffDate: '2026-06-30',
    status: '暂缺',
  };

  const financialByAirline: Record<
    AirlineCode,
    {
      revenue: string | null;
      revenueYoY: string;
      netProfit: string | null;
      netProfitNote: string;
      debtRatio: string | null;
      plf: string | null;
      ask: string | null;
      rpk: string | null;
      perAircraftRev: string | null;
      revPerAsk: string | null;
    }
  > = {
    CZ: {
      revenue: '946.79 亿元',
      revenueYoY: '同比增长 9.72%',
      netProfit: '-36.96 亿元',
      netProfitNote: '受高油价等成本端冲击，呈增收增亏特征',
      debtRatio: '85.91%',
      plf: '84.85%',
      ask: null,
      rpk: null,
      perAircraftRev: `${(946.79 / 973).toFixed(3)} 亿元/架`,
      revPerAsk: null,
    },
    CA: {
      revenue: '892.68 亿元',
      revenueYoY: '同比增长 10.54%',
      netProfit: '-22.86 亿元',
      netProfitNote: '受航油成本等冲击，同比增亏（上年同期 -18.06 亿元）',
      debtRatio: '83.87%',
      plf: '84.74%',
      ask: '1,806.80 亿座公里',
      rpk: '1,531.10 亿客公里',
      perAircraftRev: `${(892.68 / 972).toFixed(3)} 亿元/架`,
      revPerAsk: `${(892.68 / 1806.8).toFixed(3)} 元/座公里`,
    },
    MU: {
      revenue: '742.34 亿元',
      revenueYoY: '同比增长 11.09%',
      netProfit: '-21.79 亿元',
      netProfitNote: '航油成本同比增 36.22%，录得阶段性亏损',
      debtRatio: '87.70%',
      plf: '86.90%',
      ask: '1,577.20 亿座公里',
      rpk: '1,371.20 亿客公里',
      perAircraftRev: `${(742.34 / 833).toFixed(3)} 亿元/架`,
      revPerAsk: `${(742.34 / 1577.2).toFixed(3)} 元/座公里`,
    },
    HU: {
      revenue: '355.17 亿元',
      revenueYoY: '同比增长 7.36%',
      netProfit: '+2.70 亿元',
      netProfitNote: '同比增长 374.43%（实现扭亏为盈，扣非 2,920.70 万元）',
      debtRatio: '96.46%',
      plf: '84.26%',
      ask: null,
      rpk: null,
      perAircraftRev: `${(355.17 / 367).toFixed(3)} 亿元/架`,
      revPerAsk: null,
    },
    '9C': {
      revenue: '123.36 亿元',
      revenueYoY: '同比增长 19.72%',
      netProfit: '+10.42 亿元',
      netProfitNote: '同比下降 10.81%，仍保持行业领先盈利能力',
      debtRatio: '65.69%',
      plf: '92.59%',
      ask: null,
      rpk: null,
      perAircraftRev: `${(123.36 / 138).toFixed(3)} 亿元/架`,
      revPerAsk: null,
    },
    HO: {
      revenue: '120.81 亿元',
      revenueYoY: '同比增长 9.16%',
      netProfit: '+1.50 亿元',
      netProfitNote: '同比下降 70.27%（受航油成本上涨冲击）',
      debtRatio: '83.44%',
      plf: '85.87%',
      ask: null,
      rpk: null,
      perAircraftRev: `${(120.81 / 130).toFixed(3)} 亿元/架`,
      revPerAsk: null,
    },
    G5: {
      revenue: '37.29 亿元',
      revenueYoY: '同比增长 3.29%',
      netProfit: '+0.44 亿元',
      netProfitNote: '约 4,353.54 万元（同比下降 82.64%）',
      debtRatio: '84.28%',
      plf: '81.82%',
      ask: null,
      rpk: null,
      perAircraftRev: `${(37.29 / 77).toFixed(3)} 亿元/架`,
      revPerAsk: null,
    },
    '3U': {
      revenue: null,
      revenueYoY: '非 A 股上市公司，未公开披露',
      netProfit: null,
      netProfitNote: '非 A 股上市公司，未公开披露',
      debtRatio: null,
      plf: null,
      ask: null,
      rpk: null,
      perAircraftRev: null,
      revPerAsk: null,
    },
  };

  const f = financialByAirline[code] ?? {
    revenue: null,
    revenueYoY: '未单独披露公开财报（非独立上市公司或并表子公司）',
    netProfit: null,
    netProfitNote: '未单独披露公开财报（非独立上市公司或并表子公司）',
    debtRatio: null,
    plf: null,
    ask: null,
    rpk: null,
    perAircraftRev: null,
    revPerAsk: null,
  };

  const slots: FinancialMetricDefinition[] = [
    {
      key: 'revenue',
      name: '营业收入 (2026H1)',
      category: '盈利能力',
      formula: `${f.revenueYoY}（2026 上半年合并利润表）`,
      unit: '人民币',
      value: f.revenue,
      provenance: f.revenue ? officialProvenance : missingProvenance,
    },
    {
      key: 'net_profit',
      name: '归母净利润 (2026H1)',
      category: '盈利能力',
      formula: f.netProfitNote,
      unit: '人民币',
      value: f.netProfit,
      provenance: f.netProfit ? officialProvenance : missingProvenance,
    },
    {
      key: 'debt_ratio',
      name: '资产负债率',
      category: '资产负债',
      formula: '负债总额 / 资产总额 × 100%（截至 2026-06-30）',
      unit: '%',
      value: f.debtRatio,
      provenance: f.debtRatio ? officialProvenance : missingProvenance,
    },
    {
      key: 'plf',
      name: '平均客座率 (PLF)',
      category: '航空运营效率',
      formula: '旅客周转量 RPK / 可用座公里 ASK × 100%',
      unit: '%',
      value: f.plf,
      provenance: f.plf ? officialProvenance : missingProvenance,
    },
    {
      key: 'ask',
      name: '可用座公里 (ASK)',
      category: '航空运营效率',
      formula: '∑(各航段可提供座位数 × 航段距离)',
      unit: '座公里',
      value: f.ask,
      provenance: f.ask ? officialProvenance : missingProvenance,
    },
    {
      key: 'rpk',
      name: '旅客周转量 (RPK)',
      category: '航空运营效率',
      formula: '∑(各航段承运旅客人数 × 航段距离)',
      unit: '客公里',
      value: f.rpk,
      provenance: f.rpk ? officialProvenance : missingProvenance,
    },
    {
      key: 'per_aircraft_rev',
      name: '单机半年均营收',
      category: '航空运营效率',
      formula: '2026H1 营业收入 / 2026-06-30 期末机队规模',
      unit: '亿元/架',
      value: f.perAircraftRev,
      provenance: f.perAircraftRev ? derivedProvenance : missingProvenance,
    },
    {
      key: 'rev_per_ask',
      name: '单位 ASK 总营收',
      category: '航空运营效率',
      formula: '2026H1 营业收入 / 2026H1 总 ASK',
      unit: '元/座公里',
      value: f.revPerAsk,
      provenance: f.revPerAsk ? derivedProvenance : missingProvenance,
    },
  ];

  return {
    data: slots,
    provenance: officialProvenance,
  };
}

export function getCompetitivenessBenchmark(): ServiceResponse<CompetitivenessMetricRow[]> {
  const cz = AIRLINE_DATASETS.CZ;
  const ca = AIRLINE_DATASETS.CA;
  const mu = AIRLINE_DATASETS.MU;
  const hu = AIRLINE_DATASETS.HU;

  const officialProvenance: DataProvenance = {
    grade: 'A',
    source: '南航、国航、东航、海航 2026 年半年度报告',
    collectedAt: COLLECTION_DATE,
    cutoffDate: '2026-06-30',
    status: '已核验',
  };

  const derivedProvenance: DataProvenance = {
    grade: 'E',
    source: '基于四大航 2026H1 财报营收与期末机队规模计算',
    collectedAt: COLLECTION_DATE,
    cutoffDate: '2026-06-30',
    status: '已核验',
  };

  return {
    data: [
      {
        dimension: '在役机队总规模',
        category: '机队竞争力',
        czValue: `${cz.totalFleet2026H1} 架`,
        caValue: `${ca.totalFleet2026H1} 架`,
        muValue: `${mu.totalFleet2026H1} 架`,
        huValue: `${hu.totalFleet2026H1} 架`,
        provenance: officialProvenance,
      },
      {
        dimension: '全机队平均机龄',
        category: '机队竞争力',
        czValue: `${cz.avgAgeYears} 年`,
        caValue: `${ca.avgAgeYears} 年`,
        muValue: `${mu.avgAgeYears} 年`,
        huValue: '未单独披露',
        provenance: officialProvenance,
      },
      {
        dimension: '宽体客机规模及占比',
        category: '机队竞争力',
        czValue: `${cz.widebodyTotal} 架 (${((cz.widebodyTotal / cz.totalFleet2026H1) * 100).toFixed(1)}%)`,
        caValue: `${ca.widebodyTotal} 架 (${((ca.widebodyTotal / ca.totalFleet2026H1) * 100).toFixed(1)}%)`,
        muValue: `${mu.widebodyTotal} 架 (${((mu.widebodyTotal / mu.totalFleet2026H1) * 100).toFixed(1)}%)`,
        huValue: `${hu.widebodyTotal} 架 (${((hu.widebodyTotal / hu.totalFleet2026H1) * 100).toFixed(1)}%)`,
        provenance: officialProvenance,
      },
      {
        dimension: '国产商飞规模 (C919 + C909)',
        category: '技术与国产化',
        czValue: `${cz.comacTotal} 架 (C919: 11)`,
        caValue: `${ca.comacTotal} 架 (C919: 11)`,
        muValue: `${mu.comacTotal} 架 (C919: 17)`,
        huValue: '0 架',
        provenance: officialProvenance,
      },
      {
        dimension: '2026H1 营业收入',
        category: '运营与财务',
        czValue: '946.79 亿元 (+9.72%)',
        caValue: '892.68 亿元 (+10.54%)',
        muValue: '742.34 亿元 (+11.09%)',
        huValue: '355.17 亿元 (+7.36%)',
        provenance: officialProvenance,
      },
      {
        dimension: '2026H1 归母净利润',
        category: '运营与财务',
        czValue: '-36.96 亿元',
        caValue: '-22.86 亿元',
        muValue: '-21.79 亿元',
        huValue: '+2.70 亿元',
        provenance: officialProvenance,
      },
      {
        dimension: '资产负债率 (2026-06-30)',
        category: '资产竞争力',
        czValue: '85.91%',
        caValue: '83.87%',
        muValue: '87.70%',
        huValue: '96.46%',
        provenance: officialProvenance,
      },
      {
        dimension: '2026H1 平均客座率 (PLF)',
        category: '运营与财务',
        czValue: '84.85%',
        caValue: '84.74%',
        muValue: '86.90%',
        huValue: '84.26%',
        provenance: officialProvenance,
      },
      {
        dimension: '单机半年均营收（衍生指标）',
        category: '运营与财务',
        czValue: `${(946.79 / 973).toFixed(3)} 亿元/架`,
        caValue: `${(892.68 / 972).toFixed(3)} 亿元/架`,
        muValue: `${(742.34 / 833).toFixed(3)} 亿元/架`,
        huValue: `${(355.17 / 367).toFixed(3)} 亿元/架`,
        provenance: derivedProvenance,
      },
    ],
    provenance: officialProvenance,
  };
}
