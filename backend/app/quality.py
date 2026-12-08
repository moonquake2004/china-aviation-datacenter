from datetime import datetime, timezone
from sqlalchemy import func
from sqlalchemy.orm import Session
from .models import Aircraft, Airline, DataQualityRecord


def run_quality_checks(db: Session) -> list[dict]:
    """Run core data integrity checks on the aviation database."""
    results: list[dict] = []

    # 1. Duplicate registration check
    dup_regs = (
        db.query(Aircraft.registration, func.count(Aircraft.id))
        .group_by(Aircraft.registration)
        .having(func.count(Aircraft.id) > 1)
        .all()
    )
    results.append({
        'check_name': '注册号唯一性校验',
        'passed': len(dup_regs) == 0,
        'issue_count': len(dup_regs),
        'details': '无重复注册号' if not dup_regs else f'发现重复注册号: {dup_regs}',
    })

    # 2. MSN conflict check (non-null MSN per manufacturer)
    dup_msns = (
        db.query(Aircraft.manufacturer, Aircraft.msn, func.count(Aircraft.id))
        .filter(Aircraft.msn.isnot(None))
        .group_by(Aircraft.manufacturer, Aircraft.msn)
        .having(func.count(Aircraft.id) > 1)
        .all()
    )
    results.append({
        'check_name': 'MSN 与制造商冲突校验',
        'passed': len(dup_msns) == 0,
        'issue_count': len(dup_msns),
        'details': '无 MSN 冲突' if not dup_msns else f'发现冲突 MSN: {dup_msns}',
    })

    # 3. Airline attribution check
    valid_codes = {a.iata_code for a in db.query(Airline).all()}
    orphan_aircraft = db.query(Aircraft).filter(~Aircraft.airline_code.in_(valid_codes)).count() if valid_codes else 0
    results.append({
        'check_name': '航空公司归属合法性校验',
        'passed': orphan_aircraft == 0,
        'issue_count': orphan_aircraft,
        'details': '所有单机归属航司有效' if orphan_aircraft == 0 else f'{orphan_aircraft} 条归属异常',
    })

    # 4. Negative or invalid age check
    bad_ages = db.query(Aircraft).filter(Aircraft.age_years < 0).count()
    results.append({
        'check_name': '机龄非负合理性校验',
        'passed': bad_ages == 0,
        'issue_count': bad_ages,
        'details': '机龄字段校验通过' if bad_ages == 0 else f'{bad_ages} 条异常机龄',
    })

    # Persist snapshot to data_quality_records
    db.query(DataQualityRecord).delete()
    now = datetime.now(timezone.utc)
    for item in results:
        db.add(DataQualityRecord(
            check_name=item['check_name'],
            passed=item['passed'],
            issue_count=item['issue_count'],
            details=item['details'],
            checked_at=now,
        ))
    db.commit()
    return results
