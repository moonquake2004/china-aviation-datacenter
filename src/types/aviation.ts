export type DataCredibilityGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface DataProvenance {
  grade: DataCredibilityGrade;
  source: string;
  collectedAt: string;
  cutoffDate: string;
  status: '已核验' | '实时同步' | '待接入' | '暂缺';
}

export interface CredibilityMeta {
  grade: DataCredibilityGrade;
  label: string;
  description: string;
}

export const CREDIBILITY_META: Record<DataCredibilityGrade, CredibilityMeta> = {
  A: {
    grade: 'A',
    label: 'A · 官方披露',
    description: '来源于上市公司定期报告或民航官方公告',
  },
  B: {
    grade: 'B',
    label: 'B · 可信第三方',
    description: '来源于权威航空数据库交叉核验',
  },
  C: {
    grade: 'C',
    label: 'C · 外部实时 API',
    description: '来源于 OpenSky / Planespotters 实时接口',
  },
  D: {
    grade: 'D',
    label: 'D · 公开资料整理',
    description: '根据航司官网、新闻稿与公开航线资料整理',
  },
  E: {
    grade: 'E',
    label: 'E · 模型估算',
    description: '基于公开指标与公式推导的估算值',
  },
  F: {
    grade: 'F',
    label: 'F · 暂缺数据',
    description: '当前阶段尚未接入真实数据，不进行虚构填充',
  },
};

export interface FinancialMetricDefinition {
  key: string;
  name: string;
  category: '盈利能力' | '资产负债' | '现金流与资本开支' | '航空运营效率';
  formula: string;
  unit: string;
  value: string | null;
  provenance: DataProvenance;
}

export interface CompetitivenessMetricRow {
  dimension: string;
  category: '机队竞争力' | '资产竞争力' | '技术与国产化' | '运营与财务';
  czValue: string;
  caValue: string;
  muValue: string;
  huValue: string;
  provenance: DataProvenance;
}
