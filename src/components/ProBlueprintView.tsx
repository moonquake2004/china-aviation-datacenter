import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, CalendarClock, Compass, Database, Cpu, TrendingUp, Globe, RefreshCw, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { LiquidGlassCard } from './LiquidGlassCard';

interface QualityCheckItem {
  check_name: string;
  passed: boolean;
  issue_count: number;
  details: string;
}

interface ProbeStatus {
  id: string;
  name: string;
  endpoint: string;
  status: 'idle' | 'probing' | 'ok' | 'error';
  httpCode?: number;
  latencyMs?: number;
  lastChecked?: string;
  requestCount: number;
  message?: string;
}

const API_SOURCES = [
  {
    name: 'Planespotters Photo API',
    tier: '完全免费 · 免 API Key',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    capability: '按 B-xxxx 注册号或 ICAO24 十六进制码拉取实机高清缩略图与摄影师署名（支持前端直接调用）。',
    limit: '需携带规范 Origin/Referer 或 User-Agent；允许本地缓存 24 小时，不可直接转存图片。',
  },
  {
    name: 'OpenSky Network REST API',
    tier: '免费开源 · 支持 OAuth2',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    capability: '提供全球实时 ADS-B 航空器位置、呼号、高度与航速矢量，适合构建实时在飞状态监控。',
    limit: '匿名用户 10 秒分辨率且限实时；免费注册账号 5 秒分辨率 + 1 小时历史；架设 Feeder 每日最高 8,000 次请求。',
  },
  {
    name: 'Flightradar24 / ch-aviation / 飞常准',
    tier: '商业付费 API',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    capability: '提供全量单机注册号、MSN 出厂号、精确交付机龄、经营/融资租赁方与分公司实时调配。',
    limit: '需签约企业级商用授权与 API Key，适合生产级机队资产管理系统接入。',
  },
];

const DATA_PILLARS = [
  {
    icon: Database,
    title: '单机全生命周期档案',
    items: ['B-xxxx 注册号与 MSN 出厂序列号', '首飞与交付日期、精确机龄', '发动机型号与推力选型', '所属分子公司与执管基地'],
    accent: 'text-sky-500 bg-sky-500/15',
  },
  {
    icon: Activity,
    title: '实时 ADS-B 与适航状态',
    items: ['在飞 / 过站 / 定检 / 停场状态', '日利用率（小时/天）与起落循环', 'C 检 / D 检定检计划追踪', '近 30 天签派可靠率统计'],
    accent: 'text-emerald-500 bg-emerald-500/15',
  },
  {
    icon: Compass,
    title: '航线网络与运力匹配',
    items: ['基地—航线执飞热力图', '各机型航程圈地理覆盖', '座公里成本与客座率对比', '高高原/跨海特殊航线资质'],
    accent: 'text-indigo-500 bg-indigo-500/15',
  },
  {
    icon: CalendarClock,
    title: '资产租期与低碳效率',
    items: ['自购 / 融租 / 经租到期时间轴', '单机燃油效率与碳排强度', '老旧机型退出与新机交付节奏', '分子公司资产负债结构'],
    accent: 'text-rose-500 bg-rose-500/15',
  },
];

const PRO_FEATURES = [
  {
    title: '单机注册号实时追踪看板',
    desc: '接入 ADS-B 与航班动态源后，可按 B-xxxx 注册号检索任意飞机的当前航段、历史执飞轨迹、停场时长与定检预警。',
  },
  {
    title: '基地航程圈与运力热力地图',
    desc: '在地图上叠加核心枢纽与分公司基地，直观展示 A350、B747-8I、B787、C919 等机型的直飞航程覆盖圈与运力密度。',
  },
  {
    title: '机龄分布与退役预测模型',
    desc: '基于单机交付年份绘制机龄直方图，自动识别超过 15 年的高龄机队，测算未来 3–5 年的换代与新机引进缺口。',
  },
  {
    title: '引进与退租动态时间轴',
    desc: '追踪经营租赁到期节点与 C919、A321neo、737-8 等新机订单交付进度，辅助机队资产规划与机队结构优化。',
  },
  {
    title: '智能航线机型匹配仿真器',
    desc: '输入航距、客流密度、跑道长度与高原海拔约束，自动推荐最经济适航的机型与三舱座位数配置方案。',
  },
];

export function ProBlueprintView() {
  const [qualityChecks, setQualityChecks] = useState<QualityCheckItem[]>([]);
  const [qualityStatus, setQualityStatus] = useState<'loading' | 'ok' | 'offline'>('loading');
  const [schedulerStats, setSchedulerStats] = useState<{
    scheduler: { running: boolean; interval_seconds: number; run_count: number; last_run_at: string | null };
    cache: { entries: number; hits: number; misses: number };
  } | null>(null);

  const [probes, setProbes] = useState<ProbeStatus[]>([
    {
      id: 'backend',
      name: 'FastAPI 后端主数据库 (/api/v1/health)',
      endpoint: '/api/v1/health',
      status: 'idle',
      requestCount: 0,
    },
    {
      id: 'planespotters',
      name: 'Planespotters Photo API',
      endpoint: 'https://api.planespotters.net/pub/photos/reg/B-919J',
      status: 'idle',
      requestCount: 0,
    },
    {
      id: 'opensky',
      name: 'OpenSky Network (/api/opensky 代理)',
      endpoint: '/api/opensky/states/all?lamin=22.3&lomin=112.2&lamax=24.5&lomax=114.4',
      status: 'idle',
      requestCount: 0,
    },
  ]);

  useEffect(() => {
    fetch('/api/v1/data-quality')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json: { data: QualityCheckItem[] }) => {
        setQualityChecks(json.data ?? []);
        setQualityStatus('ok');
      })
      .catch(() => setQualityStatus('offline'));

    fetch('/api/v1/scheduler/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.scheduler) setSchedulerStats(json);
      })
      .catch(() => {});
  }, []);

  const runProbes = async () => {
    setProbes((prev) => prev.map((p) => ({ ...p, status: 'probing', message: '探测中...' })));

    const results = await Promise.all(
      probes.map(async (probe) => {
        const start = performance.now();
        try {
          const res = await fetch(probe.endpoint);
          const latencyMs = Math.round(performance.now() - start);
          const now = new Date().toLocaleTimeString('zh-CN', { hour12: false });
          if (res.ok) {
            return {
              ...probe,
              status: 'ok' as const,
              httpCode: res.status,
              latencyMs,
              lastChecked: now,
              requestCount: probe.requestCount + 1,
              message: '连接正常',
            };
          }
          return {
            ...probe,
            status: 'error' as const,
            httpCode: res.status,
            latencyMs,
            lastChecked: now,
            requestCount: probe.requestCount + 1,
            message: `上游返回 HTTP ${res.status}`,
          };
        } catch (err) {
          const latencyMs = Math.round(performance.now() - start);
          const now = new Date().toLocaleTimeString('zh-CN', { hour12: false });
          return {
            ...probe,
            status: 'error' as const,
            latencyMs,
            lastChecked: now,
            requestCount: probe.requestCount + 1,
            message: err instanceof Error ? err.message : '网络请求异常',
          };
        }
      })
    );
    setProbes(results);
  };

  return (
    <div className="space-y-6">
      {/* Live API Health & Probe Monitor */}
      <LiquidGlassCard className="p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              数据源实时连通性与延迟监控台
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              实时探测公开 API 连接状态、HTTP 状态码、响应延迟与请求计数
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => void runProbes()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-medium text-white shadow-xs hover:bg-sky-400"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>一键探测接口连通性</span>
          </motion.button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {probes.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-200/70 bg-white/50 p-4 text-xs dark:border-white/10 dark:bg-white/5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</span>
                {p.status === 'ok' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> HTTP {p.httpCode}
                  </span>
                )}
                {p.status === 'error' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                    <XCircle className="h-3 w-3" /> {p.httpCode ? `HTTP ${p.httpCode}` : '异常'}
                  </span>
                )}
                {p.status === 'idle' && (
                  <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-white/10 dark:text-slate-400">
                    待探测
                  </span>
                )}
              </div>
              <p className="mt-1.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {p.endpoint}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                <span>延迟：{p.latencyMs !== undefined ? `${p.latencyMs} ms` : '--'}</span>
                <span>累计探测：{p.requestCount} 次</span>
                <span>最近检查：{p.lastChecked ?? '--'}</span>
              </div>
              {p.message && (
                <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                  状态日志：{p.message}
                </p>
              )}
            </div>
          ))}
        </div>
      </LiquidGlassCard>

      {/* Live Backend Data Quality Engine */}
      <LiquidGlassCard className="p-6" delay={0.02}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                后端数据库质量校验报告 (/api/v1/data-quality)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                由 FastAPI + SQLAlchemy 引擎实时读取持久化校验结果
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              qualityStatus === 'ok'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-400'
            }`}
          >
            {qualityStatus === 'ok'
              ? '后端已连接'
              : qualityStatus === 'loading'
                ? '连接中...'
                : '后端未启动'}
          </span>
        </div>

        {qualityChecks.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {qualityChecks.map((qc) => (
              <div
                key={qc.check_name}
                className="rounded-xl border border-slate-200/70 bg-white/50 p-3.5 text-xs dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {qc.check_name}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      qc.passed
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {qc.passed ? '通过' : `异常 ${qc.issue_count}`}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {qc.details}
                </p>
              </div>
            ))}
          </div>
        )}

        {schedulerStats && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-500/25 bg-sky-500/5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>
                后台定时巡检：{schedulerStats.scheduler.running ? '运行中' : '已停止'}（每{' '}
                {Math.round(schedulerStats.scheduler.interval_seconds / 60)} 分钟自动校验，已执行{' '}
                {schedulerStats.scheduler.run_count} 次）
              </span>
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              API 缓存：{schedulerStats.cache.entries} 项 · 命中 {schedulerStats.cache.hits} 次 / 未命中{' '}
              {schedulerStats.cache.misses} 次
            </div>
          </div>
        )}
      </LiquidGlassCard>

      {/* Free vs Commercial API Matrix */}
      <LiquidGlassCard className="p-6" delay={0.04}>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              外部航空数据源与 API 对接可行性矩阵
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              区分可直接免费接入的公开接口与需商业授权的民航专业库
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {API_SOURCES.map((api) => (
            <div
              key={api.name}
              className="flex flex-col justify-between rounded-xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/5"
            >
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {api.name}
                </h3>
                <span
                  className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${api.badge}`}
                >
                  {api.tier}
                </span>
                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {api.capability}
                </p>
              </div>
              <p className="mt-3 border-t border-slate-200/60 pt-2.5 text-[11px] leading-relaxed text-slate-500 dark:border-white/10 dark:text-slate-400">
                限制说明：{api.limit}
              </p>
            </div>
          ))}
        </div>
      </LiquidGlassCard>

      <LiquidGlassCard className="p-6" delay={0.06}>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              专业航空数据中心：核心数据扩展维度
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              从“财报系列统计”升级至“单机全生命周期与实时运营遥测”的四大数据支柱
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {DATA_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-xl border border-slate-200/70 bg-white/45 p-4 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${pillar.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {pillar.title}
                  </h3>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {pillar.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-sky-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </LiquidGlassCard>

      <LiquidGlassCard className="p-6" delay={0.08}>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              基于全量数据的五大进阶专业功能
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              面向运力规划、机队资产管理与航空研究分析的高阶交互模块
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PRO_FEATURES.map((feat, idx) => (
            <div
              key={feat.title}
              className="rounded-xl border border-slate-200/70 bg-white/45 p-4 transition-colors hover:bg-white/70 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
            >
              <div className="font-mono text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                MODULE 0{idx + 1}
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {feat.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </LiquidGlassCard>
    </div>
  );
}
