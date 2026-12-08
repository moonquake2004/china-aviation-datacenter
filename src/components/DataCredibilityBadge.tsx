import { ShieldCheck, Info } from 'lucide-react';
import { CREDIBILITY_META, type DataCredibilityGrade, type DataProvenance } from '../types/aviation';

const GRADE_STYLE: Record<DataCredibilityGrade, string> = {
  A: 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300',
  B: 'bg-sky-500/15 text-sky-700 ring-sky-500/30 dark:text-sky-300',
  C: 'bg-cyan-500/15 text-cyan-700 ring-cyan-500/30 dark:text-cyan-300',
  D: 'bg-indigo-500/15 text-indigo-700 ring-indigo-500/30 dark:text-indigo-300',
  E: 'bg-amber-500/15 text-amber-700 ring-amber-500/30 dark:text-amber-300',
  F: 'bg-slate-500/15 text-slate-600 ring-slate-500/30 dark:text-slate-400',
};

interface DataCredibilityBadgeProps {
  grade: DataCredibilityGrade;
  compact?: boolean;
}

export function DataCredibilityBadge({ grade, compact = false }: DataCredibilityBadgeProps) {
  const meta = CREDIBILITY_META[grade];
  return (
    <span
      title={meta.description}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${GRADE_STYLE[grade]}`}
    >
      <ShieldCheck className="h-3 w-3 shrink-0" />
      <span>{compact ? `${grade} 级` : meta.label}</span>
    </span>
  );
}

interface SourceProvenanceBarProps {
  provenance: DataProvenance;
}

export function SourceProvenanceBar({ provenance }: SourceProvenanceBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-white/45 px-4 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
      <div className="flex flex-wrap items-center gap-2">
        <DataCredibilityBadge grade={provenance.grade} />
        <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
          <Info className="h-3.5 w-3.5 text-sky-500" />
          来源：{provenance.source}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
        <span>统计截止：{provenance.cutoffDate}</span>
        <span>采集日期：{provenance.collectedAt}</span>
        <span>状态：{provenance.status}</span>
      </div>
    </div>
  );
}
