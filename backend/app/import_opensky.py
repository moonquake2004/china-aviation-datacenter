import csv
import os
import re
from datetime import datetime
from pathlib import Path
from sqlalchemy.orm import Session
from .database import Base, SessionLocal, engine
from .models import Aircraft
from .quality import run_quality_checks
from .seed import seed_database

ICAO_IATA_TO_AIRLINE = {
    'CSN': 'CZ', 'CZ': 'CZ',
    'CCA': 'CA', 'CA': 'CA',
    'CES': 'MU', 'MU': 'MU',
    'CHH': 'HU', 'HU': 'HU',
    'CQH': '9C', '9C': '9C',
    'DKH': 'HO', 'HO': 'HO',
    'CSC': '3U', '3U': '3U',
    'HXA': 'G5', 'G5': 'G5',
    'CSZ': 'ZH', 'ZH': 'ZH',
    'CXA': 'MF', 'MF': 'MF',
    'CDG': 'SC', 'SC': 'SC',
    'CSH': 'FM', 'FM': 'FM',
    'CUA': 'KN', 'KN': 'KN',
    'CQN': 'OQ', 'OQ': 'OQ',
    'HBH': 'NS', 'NS': 'NS',
    'CJX': 'RY', 'RY': 'RY',
    'TBA': 'TV', 'TV': 'TV',
    'CDC': 'GJ', 'GJ': 'GJ',
    'UEA': 'EU', 'EU': 'EU',
    'GCR': 'GS', 'GS': 'GS',
    'CBJ': 'JD', 'CPD': 'JD', 'JD': 'JD',
    'LKE': '8L', '8L': '8L',
    'CHB': 'PN', 'PN': 'PN',
    'CBG': 'GX', 'GX': 'GX',
    'FZA': 'FU', 'FU': 'FU',
    'CUH': 'UQ', 'UQ': 'UQ',
    'CGN': '9H', '9H': '9H',
    'YZR': 'Y8', 'Y8': 'Y8',
    'GDC': 'CN', 'CN': 'CN',
    'KNA': 'KY', 'KY': 'KY',
    'OKA': 'BK', 'TXA': 'BK', 'BK': 'BK',
    'EPA': 'DZ', 'DZ': 'DZ',
    'JYH': 'AQ', 'AQ': 'AQ',
    'RLH': 'DR', 'DR': 'DR',
    'QDA': 'QW', 'QW': 'QW',
    'CGZ': 'GY', 'GY': 'GY',
    'CGH': 'GT', 'GT': 'GT',
    'HTU': 'A6', 'ATH': 'A6', 'A6': 'A6',
    'JOY': 'JR', 'JR': 'JR',
    'SNG': 'LT', 'LT': 'LT',
    'CSS': 'O3', 'O3': 'O3',
    'CYZ': 'CF', 'CF': 'CF',
    'CKK': 'CK', 'CK': 'CK',
    'CAO': 'CAO',
    'HYT': 'YG', 'YG': 'YG',
    'CTQ': 'HT', 'HT': 'HT',
    'CJT': 'I9', 'I9': 'I9',
}

# Ordered longest/most-specific first to avoid substring collisions like "CA" in "CAPITAL"
OPERATOR_NAME_ALIASES: list[tuple[str, str]] = [
    ('AIR CHINA CARGO', 'CAO'),
    ('CHINA CARGO AIRLINES', 'CK'),
    ('CHINA POSTAL AIRLINES', 'CF'),
    ('CHINA SOUTHERN', 'CZ'),
    ('CHINA EASTERN', 'MU'),
    ('BEIJING CAPITAL', 'JD'),
    ('CAPITAL AIRLINES', 'JD'),
    ('AIR CHINA', 'CA'),
    ('HAINAN AIRLINES', 'HU'),
    ('SPRING AIRLINES', '9C'),
    ('JUNEYAO', 'HO'),
    ('SICHUAN AIRLINES', '3U'),
    ('CHINA EXPRESS', 'G5'),
    ('SHENZHEN AIRLINES', 'ZH'),
    ('XIAMEN AIR', 'MF'),
    ('SHANDONG AIRLINES', 'SC'),
    ('SHANGHAI AIRLINES', 'FM'),
    ('CHINA UNITED AIRLINES', 'KN'),
    ('CHONGQING AIRLINES', 'OQ'),
    ('HEBEI AIRLINES', 'NS'),
    ('JIANGXI AIR', 'RY'),
    ('TIBET AIRLINES', 'TV'),
    ('LOONG AIR', 'GJ'),
    ('ZHEJIANG LOONG', 'GJ'),
    ('CHENGDU AIRLINES', 'EU'),
    ('TIANJIN AIRLINES', 'GS'),
    ('LUCKY AIR', '8L'),
    ('WEST AIR', 'PN'),
    ('GX AIRLINES', 'GX'),
    ('FUZHOU AIRLINES', 'FU'),
    ('URUMQI AIR', 'UQ'),
    ('AIR CHANGAN', '9H'),
    ('SUPARNA AIRLINES', 'Y8'),
    ('YANGTZE RIVER EXPRESS', 'Y8'),
    ('GRAND CHINA AIR', 'CN'),
    ('KUNMING AIRLINES', 'KY'),
    ('OKAY AIRWAYS', 'BK'),
    ('DONGHAI AIRLINES', 'DZ'),
    ('9 AIR', 'AQ'),
    ('RUILI AIRLINES', 'DR'),
    ('QINGDAO AIRLINES', 'QW'),
    ('COLORFUL GUIZHOU', 'GY'),
    ('AIR GUILIN', 'GT'),
    ('HUNAN AIRLINES', 'A6'),
    ('AIR TRAVEL', 'A6'),
    ('JOY AIR', 'JR'),
    ('LONGJIANG AIRLINES', 'LT'),
    ('SF AIRLINES', 'O3'),
    ('YTO CARGO', 'YG'),
    ('TIANJIN AIR CARGO', 'HT'),
    ('CENTRAL AIRLINES', 'I9'),
]

TYPECODE_TO_VARIANT = {
    'A359': 'a350-900',
    'B748': 'b747-8i',
    'B77W': 'b777-300er',
    'B77L': 'b777f',
    'B789': 'b787-9',
    'A333': 'a330-300',
    'A332': 'a330-200',
    'A21N': 'a321neo',
    'A20N': 'a320neo',
    'A19N': 'a319neo',
    'B38M': 'b737-max8',
    'B738': 'b737-800',
    'C919': 'c919',
    'ARJ2': 'c909',
    'C909': 'c909',
}


def resolve_airline_code(row: dict[str, str]) -> str | None:
    op_icao = (row.get('operatoricao') or '').strip().upper()
    op_iata = (row.get('operatoriata') or '').strip().upper()
    op_name = (row.get('operator') or '').strip().upper()
    owner_name = (row.get('owner') or '').strip().upper()

    for key in (op_icao, op_iata):
        if key in ICAO_IATA_TO_AIRLINE:
            return ICAO_IATA_TO_AIRLINE[key]
    combined = f'{op_name} {owner_name}'.strip()
    for prefix, code in OPERATOR_NAME_ALIASES:
        if prefix in combined:
            return code
    return None


def normalize_manufacturer(raw: str) -> str:
    upper = (raw or '').strip().upper()
    if 'AIRBUS' in upper:
        return 'Airbus'
    if 'BOEING' in upper:
        return 'Boeing'
    if 'COMAC' in upper or 'COMMERCIAL AIRCRAFT' in upper:
        return 'COMAC'
    if 'BOMBARDIER' in upper or 'CANADAIR' in upper:
        return 'Bombardier'
    return (raw or 'Unknown').strip()[:32] or 'Unknown'


def parse_age_years(built: str, current_year: int = 2026) -> float | None:
    m = re.search(r'(19\d{2}|20\d{2})', built or '')
    if not m:
        return None
    year = int(m.group(1))
    if 1980 <= year <= current_year:
        return round(float(current_year - year), 1)
    return None


def import_opensky_csv(csv_path: str | Path, db: Session) -> dict[str, int]:
    path = Path(csv_path)
    if not path.exists():
        raise FileNotFoundError(f'CSV not found: {path}')

    existing_regs = {r[0] for r in db.query(Aircraft.registration).all()}
    existing_msns = {
        (r[0], r[1])
        for r in db.query(Aircraft.manufacturer, Aircraft.msn)
        .filter(Aircraft.msn.isnot(None))
        .all()
    }

    inserted = 0
    updated_icao24 = 0
    skipped_conflict = 0

    with path.open('r', encoding='utf-8', errors='replace', newline='') as f:
        reader = csv.DictReader(f)
        for raw_row in reader:
            # Handle quoted header names if present
            row = {k.strip().strip("'\""): (v or '').strip().strip("'\"") for k, v in raw_row.items() if k}
            reg = (row.get('registration') or '').upper()
            if not reg.startswith('B-'):
                continue

            airline_code = resolve_airline_code(row)
            if not airline_code:
                continue

            icao24 = (row.get('icao24') or '').lower()[:12] or None
            if reg in existing_regs:
                existing = db.query(Aircraft).filter(Aircraft.registration == reg).first()
                if existing:
                    if icao24 and not existing.icao24:
                        existing.icao24 = icao24
                        updated_icao24 += 1
                    if existing.data_source == 'OpenSky Network aircraftDatabase.csv' and existing.airline_code != airline_code:
                        existing.airline_code = airline_code
                continue

            mfg = normalize_manufacturer(row.get('manufacturername') or row.get('manufacturericao') or '')
            msn = (row.get('serialnumber') or '')[:32] or None
            if msn and (mfg, msn) in existing_msns:
                skipped_conflict += 1
                continue

            typecode = (row.get('typecode') or '').upper()
            variant_id = TYPECODE_TO_VARIANT.get(typecode)
            built = (row.get('built') or '')[:32] or None
            age_years = parse_age_years(built or '')
            engines = (row.get('engines') or '')[:128] or None
            owner = (row.get('owner') or '')[:32] or None

            db.add(Aircraft(
                registration=reg[:16],
                msn=msn,
                icao24=icao24,
                airline_code=airline_code,
                manufacturer=mfg,
                variant_id=variant_id,
                engine_model=engines,
                delivery_date=built,
                age_years=age_years,
                base_airport=None,
                status='active',
                ownership_type=owner,
                credibility_grade='B',
                data_source='OpenSky Network aircraftDatabase.csv',
                updated_at=datetime.utcnow(),
            ))
            existing_regs.add(reg)
            if msn:
                existing_msns.add((mfg, msn))
            inserted += 1

            if inserted % 500 == 0:
                db.flush()

    db.commit()
    return {
        'inserted': inserted,
        'updated_icao24': updated_icao24,
        'skipped_conflict': skipped_conflict,
    }


if __name__ == '__main__':
    Base.metadata.create_all(bind=engine)
    default_csv = Path(__file__).resolve().parent.parent / 'data' / 'aircraftDatabase.csv'
    csv_target = Path(os.getenv('OPENSKY_CSV_PATH', str(default_csv)))
    db = SessionLocal()
    try:
        seed_database(db)
        stats = import_opensky_csv(csv_target, db)
        quality = run_quality_checks(db)
        print('Import stats:', stats)
        print('Quality checks:', quality)
    finally:
        db.close()
