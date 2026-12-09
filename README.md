# 中国航空公司数据智能中心（China Aviation Intelligence Center）

面向航空产业研究、航空公司资产分析与机队管理研究的综合性数据智能平台。

在线预览（GitHub Pages）：https://moonquake2004.github.io/china-aviation-datacenter/

## 1. 系统架构
- **前端**：React 18 + TypeScript + Vite 6 + Tailwind CSS v4 + Framer Motion + ECharts（Apple Liquid Glass 浅色/深色双主题）。
- **视觉与动效引擎**：
  - 航空指挥台主视觉舞台（`FleetHeroStage`）：航空坐标网格与动态大圆航线弧线、可扇形展开的制造商卡牌叠层、SVG 弧形仪表盘。
  - 纵向机械滚轮数字（`AnimatedNumber`）：0–9 独立轨道与等宽 `tabular-nums` 排版，切换航司或筛选条件时平滑滚落。
  - 零重渲染 3D 弹簧倾斜卡片（`LiquidGlassCard`）：基于 `useMotionValue` 与 `useSpring` 驱动空间倾角与高光折射。
  - 共享布局弹簧胶囊（`layoutId`）与双层模糊交叉淡入状态切换，支持 `MotionConfig reducedMotion="user"` 无障碍减动效。
- **后端**：Python FastAPI + SQLAlchemy 2.0（默认 SQLite 本地开箱运行，生产环境支持 PostgreSQL 16）。
- **数据源集成**：
  - 官方财报（A 级）：南航 CZ、国航 CA、东航 MU、海航 HU、春秋 9C、吉祥 HO、华夏 G5 2020–2026H1 定期报告。
  - 开源航空器静态库（B 级）：OpenSky `aircraftDatabase.csv` 清洗入库 2,142 架国内八大航司 `B-xxxx` 单机档案。
  - 实时与公开接口（C 级）：OpenSky Network REST API（`/api/opensky`）与 Planespotters Photo API。

## 2. 数据库 ER 关系图

```mermaid
erDiagram
    airlines ||--o{ fleet_snapshots : has
    airlines ||--o{ financial_reports : publishes
    airlines ||--o{ aircraft : operates
    aircraft_models ||--o{ aircraft_variants : defines
    engine_models ||--o{ aircraft_variants : powers
    aircraft_variants ||--o{ aircraft : classifies
    aircraft ||--o{ aircraft_history : tracks
    financial_reports ||--o{ financial_metrics : contains
    data_sources ||--o{ api_logs : records
```

## 3. 核心 API 接口
- `GET /api/v1/health`：后端服务健康检查
- `GET /api/v1/airlines`：获取已接入国内航司列表
- `GET /api/v1/airlines/{code}/fleet-snapshots?period=2026H1`：查询航司机队系列快照
- `GET /api/v1/aircraft`：支持按 `airline`、`registration`、`msn`、`icao24`、`manufacturer`、`age_min`、`age_max` 分页检索
- `GET /api/v1/aircraft-variants/{variant_id}`：查询机型子型号工程参数
- `GET /api/v1/financials/{code}`：查询航司财务与运营指标
- `GET /api/v1/data-quality`：获取数据库 4 项自动化质量校验结果
- `POST /api/v1/analyst/query`：Aviation AI Analyst 后端可溯源研判接口

## 4. 本地开发与生产部署

### 本地开发
```zsh
# 终端 1：启动 FastAPI 后端
cd backend && .venv/bin/uvicorn app.main:app --port 8000

# 终端 2：启动 Vite 前端
npm run dev
```

### Docker Compose 生产部署
```zsh
npm run build
docker compose up -d --build
```
前端访问 `http://localhost:8080`，后端接口文档位于 `http://localhost:8000/docs`。

## 开源协议

本项目采用 [Apache License 2.0](./LICENSE) 协议开源。

