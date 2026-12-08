import asyncio
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional
import httpx
from fastapi import Depends, FastAPI, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session
from .cache import api_cache
from .database import Base, SessionLocal, engine, get_db
from .models import (
    Aircraft,
    AircraftVariant,
    Airline,
    DataQualityRecord,
    DataSource,
    FinancialMetric,
    FinancialReport,
    FleetSnapshot,
)
from .quality import run_quality_checks
from .seed import seed_database


SCHEDULER_STATE: dict[str, object] = {
    'running': False,
    'interval_seconds': 900,
    'run_count': 0,
    'last_run_at': None,
}


async def _periodic_quality_loop() -> None:
    while True:
        await asyncio.sleep(900)
        db = SessionLocal()
        try:
            run_quality_checks(db)
            SCHEDULER_STATE['run_count'] = int(SCHEDULER_STATE['run_count']) + 1
            SCHEDULER_STATE['last_run_at'] = datetime.now(timezone.utc).isoformat()
        finally:
            db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
        run_quality_checks(db)
        SCHEDULER_STATE['running'] = True
        SCHEDULER_STATE['run_count'] = 1
        SCHEDULER_STATE['last_run_at'] = datetime.now(timezone.utc).isoformat()
    finally:
        db.close()
    bg_task = asyncio.create_task(_periodic_quality_loop())
    try:
        yield
    finally:
        bg_task.cancel()
        SCHEDULER_STATE['running'] = False


app = FastAPI(
    title='China Aviation Intelligence Center API',
    version='1.0.0',
    description='中国航空公司数据智能中心后端 API（基于 FastAPI + SQLAlchemy）',
    lifespan=lifespan,
)


@app.get('/api/v1/health')
def health_check():
    return {'status': 'ok', 'service': 'china-aviation-datacenter'}


@app.get('/api/v1/airlines')
def list_airlines(db: Session = Depends(get_db)):
    rows = db.query(Airline).all()
    return {
        'data': [
            {
                'iata_code': r.iata_code,
                'icao_code': r.icao_code,
                'name_zh': r.name_zh,
                'short_name': r.short_name,
                'headquarters': r.headquarters,
                'avg_age_years': r.avg_age_years,
                'credibility_grade': r.credibility_grade,
                'report_source': r.report_source,
                'cutoff_date': r.cutoff_date,
            }
            for r in rows
        ]
    }


@app.get('/api/v1/airlines/{code}/fleet-snapshots')
def get_fleet_snapshots(
    code: str,
    period: str = Query(default='2026H1'),
    db: Session = Depends(get_db),
):
    airline = db.query(Airline).filter(Airline.iata_code == code.upper()).first()
    if not airline:
        raise HTTPException(status_code=404, detail='Airline not found')
    rows = (
        db.query(FleetSnapshot)
        .filter(FleetSnapshot.airline_code == code.upper(), FleetSnapshot.period == period)
        .all()
    )
    return {
        'airline': airline.iata_code,
        'period': period,
        'data': [
            {
                'family_name': r.family_name,
                'manufacturer': r.manufacturer,
                'category': r.category,
                'total_count': r.total_count,
                'owned_count': r.owned_count,
                'finance_lease_count': r.finance_lease_count,
                'operating_lease_count': r.operating_lease_count,
                'credibility_grade': r.credibility_grade,
                'source': r.source,
            }
            for r in rows
        ],
    }


@app.get('/api/v1/aircraft')
def search_aircraft(
    airline: Optional[str] = None,
    registration: Optional[str] = None,
    msn: Optional[str] = None,
    icao24: Optional[str] = None,
    manufacturer: Optional[str] = None,
    age_min: Optional[float] = None,
    age_max: Optional[float] = None,
    limit: int = Query(default=20, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    q = db.query(Aircraft)
    if airline:
        q = q.filter(Aircraft.airline_code == airline.upper())
    if registration:
        q = q.filter(Aircraft.registration.ilike(f'%{registration.strip()}%'))
    if msn:
        q = q.filter(Aircraft.msn.ilike(f'%{msn.strip()}%'))
    if icao24:
        q = q.filter(Aircraft.icao24.ilike(f'%{icao24.strip()}%'))
    if manufacturer:
        q = q.filter(Aircraft.manufacturer.ilike(manufacturer.strip()))
    if age_min is not None:
        q = q.filter(Aircraft.age_years >= age_min)
    if age_max is not None:
        q = q.filter(Aircraft.age_years <= age_max)
    total = q.count()
    items = q.order_by(Aircraft.registration).offset(offset).limit(limit).all()
    return {
        'total': total,
        'limit': limit,
        'offset': offset,
        'data': [
            {
                'id': a.id,
                'registration': a.registration,
                'msn': a.msn,
                'icao24': a.icao24,
                'airline_code': a.airline_code,
                'manufacturer': a.manufacturer,
                'variant_id': a.variant_id,
                'engine_model': a.engine_model,
                'delivery_date': a.delivery_date,
                'age_years': a.age_years,
                'base_airport': a.base_airport,
                'status': a.status,
                'ownership_type': a.ownership_type,
                'credibility_grade': a.credibility_grade,
                'data_source': a.data_source,
            }
            for a in items
        ],
    }


@app.get('/api/v1/aircraft-variants/{variant_id}')
def get_variant_detail(variant_id: str, db: Session = Depends(get_db)):
    v = db.query(AircraftVariant).filter(AircraftVariant.id == variant_id).first()
    if not v:
        raise HTTPException(status_code=404, detail='Aircraft variant not found')
    return {
        'data': {
            'id': v.id,
            'variant_name': v.variant_name,
            'icao_code': v.icao_code,
            'range_km': v.range_km,
            'cruise_mach': v.cruise_mach,
            'wingspan_m': v.wingspan_m,
            'length_m': v.length_m,
            'height_m': v.height_m,
            'mtow_kg': v.mtow_kg,
            'mlw_label': v.mlw_label,
            'typical_seats': v.typical_seats,
            'cabin_layout': v.cabin_layout,
            'credibility_grade': v.credibility_grade,
        }
    }


@app.get('/api/v1/financials/{code}')
def get_financials(code: str, db: Session = Depends(get_db)):
    report = (
        db.query(FinancialReport)
        .filter(FinancialReport.airline_code == code.upper())
        .first()
    )
    if not report:
        raise HTTPException(status_code=404, detail='Financial report not found')
    metrics = db.query(FinancialMetric).filter(FinancialMetric.report_id == report.id).all()
    return {
        'airline': report.airline_code,
        'period': report.period,
        'cutoff_date': report.cutoff_date,
        'report_source': report.report_source,
        'metrics': [
            {
                'key': m.metric_key,
                'name': m.metric_name,
                'value_text': m.value_text,
                'value_numeric': m.value_numeric,
                'unit': m.unit,
                'credibility_grade': m.credibility_grade,
            }
            for m in metrics
        ],
    }


@app.get('/api/v1/sources/health')
def get_sources_health(db: Session = Depends(get_db)):
    sources = db.query(DataSource).all()
    return {
        'data': [
            {
                'id': s.id,
                'name': s.name,
                'category': s.category,
                'endpoint': s.endpoint,
                'auth_mode': s.auth_mode,
                'status': s.status,
                'quality_score': s.quality_score,
            }
            for s in sources
        ]
    }


@app.get('/api/v1/data-quality')
def get_data_quality(db: Session = Depends(get_db)):
    records = db.query(DataQualityRecord).all()
    return {
        'data': [
            {
                'check_name': r.check_name,
                'passed': r.passed,
                'issue_count': r.issue_count,
                'details': r.details,
            }
            for r in records
        ]
    }


class AnalystQueryRequest(BaseModel):
    question: str


@app.post('/api/v1/analyst/query')
def analyst_query(payload: AnalystQueryRequest, db: Session = Depends(get_db)):
    counts = (
        db.query(Aircraft.airline_code, func.count(Aircraft.id))
        .group_by(Aircraft.airline_code)
        .all()
    )
    count_map = {code: cnt for code, cnt in counts}
    total_aircraft = sum(count_map.values())
    airlines = db.query(Airline).all()
    return {
        'question': payload.question,
        'answer': f'当前后端主库已收录 {len(airlines)} 家国内航司共 {total_aircraft} 架单机档案（CZ: {count_map.get("CZ", 0)}、CA: {count_map.get("CA", 0)}、MU: {count_map.get("MU", 0)}、HU: {count_map.get("HU", 0)}）。',
        'counts_by_airline': count_map,
        'credibility_grade': 'B',
        'source': 'FastAPI 主数据库 (OpenSky aircraftDatabase.csv + 2026H1 财报)',
    }


@app.get('/api/v1/scheduler/status')
def get_scheduler_status():
    return {
        'scheduler': SCHEDULER_STATE,
        'cache': api_cache.stats(),
    }


@app.get('/api/v1/live/opensky/states')
async def proxy_opensky_states(
    lamin: float = Query(15.0),
    lomin: float = Query(72.0),
    lamax: float = Query(54.0),
    lomax: float = Query(135.5),
):
    cache_key = f'opensky:{lamin:.2f}:{lomin:.2f}:{lamax:.2f}:{lomax:.2f}'
    cached = api_cache.get(cache_key)
    if cached is not None:
        return {**cached, '_cached': True}

    url = (
        f'https://opensky-network.org/api/states/all'
        f'?lamin={lamin}&lomin={lomin}&lamax={lamax}&lomax={lomax}'
    )
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            res = await client.get(url)
        if res.status_code == 429:
            raise HTTPException(status_code=429, detail='OpenSky rate limited (HTTP 429)')
        if res.status_code != 200:
            raise HTTPException(status_code=502, detail=f'OpenSky upstream HTTP {res.status_code}')
        payload = res.json()
        api_cache.set(cache_key, payload, ttl_seconds=15)
        return {**payload, '_cached': False}
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f'OpenSky upstream unreachable: {exc}') from exc


@app.get('/api/v1/live/planespotters/{kind}/{identifier}')
async def proxy_planespotters(kind: str, identifier: str):
    if kind not in ('reg', 'hex'):
        raise HTTPException(status_code=400, detail='kind must be reg or hex')
    cache_key = f'ps:{kind}:{identifier.lower()}'
    cached = api_cache.get(cache_key)
    if cached is not None:
        return {**cached, '_cached': True}

    url = f'https://api.planespotters.net/pub/photos/{kind}/{identifier}'
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(url)
        if res.status_code != 200:
            raise HTTPException(status_code=502, detail=f'Planespotters HTTP {res.status_code}')
        payload = res.json()
        api_cache.set(cache_key, payload, ttl_seconds=300)
        return {**payload, '_cached': False}
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f'Planespotters unreachable: {exc}') from exc
