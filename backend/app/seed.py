from sqlalchemy.orm import Session
from .models import (
    Airline,
    Aircraft,
    AircraftModel,
    AircraftVariant,
    DataSource,
    EngineModel,
    FinancialMetric,
    FinancialReport,
    FleetSnapshot,
)


ALL_DOMESTIC_AIRLINES = [
    ('CZ', 'CSN', '中国南方航空股份有限公司', '中国南方航空', '广州', 9.4, 'A', '中国南方航空 2026年半年度报告'),
    ('CA', 'CCA', '中国国际航空股份有限公司', '中国国际航空', '北京', 10.6, 'A', '中国国航 2026年半年度报告'),
    ('MU', 'CES', '中国东方航空股份有限公司', '中国东方航空', '上海', 9.6, 'A', '中国东航 2026年半年度报告'),
    ('HU', 'CHH', '海南航空控股股份有限公司', '海南航空', '海口', None, 'A', '海航控股 2026年半年度报告'),
    ('9C', 'CQH', '春秋航空股份有限公司', '春秋航空', '上海', None, 'A', '春秋航空 2026年半年度报告'),
    ('HO', 'DKH', '上海吉祥航空股份有限公司', '吉祥航空', '上海', None, 'A', '吉祥航空 2026年半年度报告'),
    ('3U', 'CSC', '四川航空股份有限公司', '四川航空', '成都', None, 'B', '民航及 OpenSky 静态库核验'),
    ('G5', 'HXA', '华夏航空股份有限公司', '华夏航空', '重庆', None, 'A', '华夏航空 2026年半年度报告'),
    ('ZH', 'CSZ', '深圳航空有限责任公司', '深圳航空', '深圳', None, 'B', '国航集团合并口径及 OpenSky 静态库'),
    ('MF', 'CXA', '厦门航空有限公司', '厦门航空', '厦门', None, 'B', '南航集团合并口径及 OpenSky 静态库'),
    ('SC', 'CDG', '山东航空股份有限公司', '山东航空', '济南', None, 'B', '国航集团合并口径及 OpenSky 静态库'),
    ('FM', 'CSH', '上海航空有限公司', '上海航空', '上海', None, 'B', '东航集团合并口径及 OpenSky 静态库'),
    ('KN', 'CUA', '中国联合航空有限公司', '中国联合航空', '北京', None, 'B', '东航集团合并口径及 OpenSky 静态库'),
    ('OQ', 'CQN', '重庆航空有限责任公司', '重庆航空', '重庆', None, 'B', '南航集团合并口径及 OpenSky 静态库'),
    ('NS', 'HBH', '河北航空有限公司', '河北航空', '石家庄', None, 'B', '厦航集团及 OpenSky 静态库'),
    ('RY', 'CJX', '江西航空有限公司', '江西航空', '南昌', None, 'D', '民航公开资料及厦航参股口径'),
    ('TV', 'TBA', '西藏航空有限公司', '西藏航空', '拉萨', None, 'D', '民航公开资料整理'),
    ('GJ', 'CDC', '浙江长龙航空有限公司', '长龙航空', '杭州', None, 'D', '民航公开资料整理'),
    ('EU', 'UEA', '成都航空有限公司', '成都航空', '成都', None, 'B', '民航公开资料及 OpenSky 静态库'),
    ('GS', 'GCR', '天津航空有限责任公司', '天津航空', '天津', None, 'B', '海航航空集团及 OpenSky 静态库'),
    ('JD', 'CBJ', '北京首都航空有限公司', '首都航空', '北京', None, 'B', '海航航空集团及 OpenSky 静态库'),
    ('8L', 'LKE', '云南祥鹏航空有限责任公司', '祥鹏航空', '昆明', None, 'B', '海航航空集团及 OpenSky 静态库'),
    ('PN', 'CHB', '西部航空有限责任公司', '西部航空', '重庆', None, 'B', '海航航空集团及 OpenSky 静态库'),
    ('GX', 'CBG', '广西北部湾航空有限责任公司', '北部湾航空', '南宁', None, 'B', '海航航空集团及 OpenSky 静态库'),
    ('FU', 'FZA', '福州航空有限责任公司', '福州航空', '福州', None, 'B', '海航航空集团及 OpenSky 静态库'),
    ('UQ', 'CUH', '乌鲁木齐航空有限责任公司', '乌鲁木齐航空', '乌鲁木齐', None, 'D', '海航航空集团公开资料'),
    ('9H', 'CGN', '长安航空有限责任公司', '长安航空', '西安', None, 'D', '海航航空集团公开资料'),
    ('Y8', 'YZR', '金鹏航空股份有限公司', '金鹏航空', '上海', None, 'B', '海航航空集团及 OpenSky 静态库'),
    ('CN', 'GDC', '大新华航空有限公司', '大新华航空', '海口', None, 'B', '海航系及 OpenSky 静态库'),
    ('KY', 'KNA', '昆明航空有限公司', '昆明航空', '昆明', None, 'B', '深航系及 OpenSky 静态库'),
    ('BK', 'OKA', '奥凯航空有限公司', '奥凯航空', '天津', None, 'D', '民航公开资料整理'),
    ('DZ', 'EPA', '东海航空有限公司', '东海航空', '深圳', None, 'B', '民航公开资料及 OpenSky 静态库'),
    ('AQ', 'JYH', '九元航空有限公司', '九元航空', '广州', None, 'B', '吉祥航空年报及民航公开资料'),
    ('DR', 'RLH', '苏南瑞丽航空有限公司', '苏南瑞丽航空', '无锡', None, 'B', '民航公开资料及 OpenSky 静态库'),
    ('QW', 'QDA', '青岛航空股份有限公司', '青岛航空', '青岛', None, 'D', '民航公开资料整理'),
    ('GY', 'CGZ', '多彩贵州航空有限公司', '多彩贵州航空', '贵阳', None, 'D', '民航公开资料整理'),
    ('GT', 'CGH', '桂林航空有限公司', '桂林航空', '桂林', None, 'D', '民航公开资料整理'),
    ('A6', 'HTU', '湖南航空股份有限公司', '湖南航空', '长沙', None, 'B', '民航公开资料及 OpenSky 静态库'),
    ('JR', 'JOY', '幸福航空有限责任公司', '幸福航空', '西安', None, 'B', '民航公开资料及 OpenSky 静态库'),
    ('LT', 'SNG', '龙江航空有限公司', '龙江航空', '哈尔滨', None, 'D', '民航公开资料整理'),
    ('O3', 'CSS', '顺丰航空有限公司', '顺丰航空', '深圳', None, 'D', '顺丰控股年报及民航公开资料'),
    ('CF', 'CYZ', '中国邮政航空有限责任公司', '中国邮政航空', '北京', None, 'B', '中国邮政公开资料及 OpenSky 静态库'),
    ('CK', 'CKK', '中国货运航空有限公司', '中国货运航空', '上海', None, 'B', '东航物流年报及 OpenSky 静态库'),
    ('CAO', 'CAO', '中国国际货运航空股份有限公司', '中国国际货运航空', '北京', None, 'B', '国货航公开资料及 OpenSky 静态库'),
    ('YG', 'HYT', '杭州圆通货运航空有限公司', '圆通航空', '杭州', None, 'D', '圆通速递公开资料整理'),
    ('HT', 'CTQ', '天津货运航空有限公司', '天津货运航空', '天津', None, 'D', '海航系货运公开资料整理'),
    ('I9', 'CJT', '中州航空有限责任公司', '中州航空', '海口', None, 'D', '民航货运公开资料整理'),
]


def seed_database(db: Session) -> None:
    """Seed verified 2026H1 data and ensure all domestic airlines exist."""
    existing_codes = {r[0] for r in db.query(Airline.iata_code).all()}
    new_airlines = [
        Airline(
            iata_code=iata,
            icao_code=icao,
            name_zh=name_zh,
            short_name=short_name,
            headquarters=hq,
            avg_age_years=avg_age,
            credibility_grade=grade,
            report_source=source,
            cutoff_date='2026-06-30',
        )
        for iata, icao, name_zh, short_name, hq, avg_age, grade, source in ALL_DOMESTIC_AIRLINES
        if iata not in existing_codes
    ]
    if new_airlines:
        db.add_all(new_airlines)
        db.commit()

    if db.query(AircraftModel).count() > 0:
        return

    models = [
        AircraftModel(id='a350', manufacturer='Airbus', family_name='A350 系列', category='宽体客机'),
        AircraftModel(id='a330', manufacturer='Airbus', family_name='A330 系列', category='宽体客机'),
        AircraftModel(id='a320', manufacturer='Airbus', family_name='A320 系列', category='窄体客机'),
        AircraftModel(id='b747', manufacturer='Boeing', family_name='B747 系列', category='宽体客机'),
        AircraftModel(id='b777', manufacturer='Boeing', family_name='B777 系列', category='宽体客机'),
        AircraftModel(id='b787', manufacturer='Boeing', family_name='B787 系列', category='宽体客机'),
        AircraftModel(id='b737', manufacturer='Boeing', family_name='B737 系列', category='窄体客机'),
        AircraftModel(id='c919', manufacturer='COMAC', family_name='C919', category='窄体客机'),
        AircraftModel(id='c909', manufacturer='COMAC', family_name='C909', category='支线客机'),
    ]
    db.add_all(models)

    engines = [
        EngineModel(id='trent-xwb-84', manufacturer='Rolls-Royce', model_name='Trent XWB-84', thrust_range='374.5 kN'),
        EngineModel(id='genx-2b67', manufacturer='GE Aviation', model_name='GEnx-2B67', thrust_range='296 kN'),
        EngineModel(id='ge90-115b', manufacturer='GE Aviation', model_name='GE90-115B', thrust_range='513 kN'),
        EngineModel(id='leap-1c', manufacturer='CFM International', model_name='LEAP-1C', thrust_range='29,220–30,830 lbf'),
    ]
    db.add_all(engines)

    variants = [
        AircraftVariant(
            id='a350-900',
            model_id='a350',
            engine_id='trent-xwb-84',
            variant_name='Airbus A350-900',
            icao_code='A359',
            range_km=15350,
            cruise_mach='Mach 0.85 - 0.86',
            wingspan_m=64.75,
            length_m=66.8,
            height_m=17.05,
            mtow_kg=280000,
            mlw_label='207,000 kg',
            typical_seats=314,
            cabin_layout='三舱 314 座（28J/24W/262Y）',
            credibility_grade='D',
        ),
        AircraftVariant(
            id='b747-8i',
            model_id='b747',
            engine_id='genx-2b67',
            variant_name='Boeing 747-8I',
            icao_code='B748',
            range_km=14320,
            cruise_mach='Mach 0.855',
            wingspan_m=68.4,
            length_m=76.4,
            height_m=19.35,
            mtow_kg=447700,
            mlw_label='约 295,700 kg',
            typical_seats=365,
            cabin_layout='国航四舱 365 座（12F/54J/66W/233Y）',
            credibility_grade='D',
        ),
        AircraftVariant(
            id='c919',
            model_id='c919',
            engine_id='leap-1c',
            variant_name='COMAC C919',
            icao_code='C919',
            range_km=4815,
            cruise_mach='Mach 0.785',
            wingspan_m=35.8,
            length_m=38.9,
            height_m=11.95,
            mtow_kg=78900,
            mlw_label='67,800 / 70,300 kg',
            typical_seats=164,
            cabin_layout='南航 164 座三舱（8J/18W/138Y）',
            credibility_grade='D',
        ),
    ]
    db.add_all(variants)

    snapshots = [
        FleetSnapshot(airline_code='CZ', period='2026H1', family_name='空客 A320 系列', manufacturer='Airbus', category='窄体客机', total_count=411, owned_count=164, finance_lease_count=104, operating_lease_count=143, source='南航 2026 半年报'),
        FleetSnapshot(airline_code='CZ', period='2026H1', family_name='波音 B737 系列', manufacturer='Boeing', category='窄体客机', total_count=392, owned_count=168, finance_lease_count=59, operating_lease_count=165, source='南航 2026 半年报'),
        FleetSnapshot(airline_code='CZ', period='2026H1', family_name='波音 B787 系列', manufacturer='Boeing', category='宽体客机', total_count=40, owned_count=15, finance_lease_count=16, operating_lease_count=9, source='南航 2026 半年报'),
        FleetSnapshot(airline_code='CZ', period='2026H1', family_name='中国商飞 C909', manufacturer='COMAC', category='支线客机', total_count=40, owned_count=8, finance_lease_count=32, operating_lease_count=0, source='南航 2026 半年报'),
        FleetSnapshot(airline_code='CZ', period='2026H1', family_name='波音 B777 系列', manufacturer='Boeing', category='宽体客机', total_count=34, source='南航 2026 半年报'),
        FleetSnapshot(airline_code='CZ', period='2026H1', family_name='空客 A330 系列', manufacturer='Airbus', category='宽体客机', total_count=25, owned_count=12, finance_lease_count=13, operating_lease_count=0, source='南航 2026 半年报'),
        FleetSnapshot(airline_code='CZ', period='2026H1', family_name='空客 A350 系列', manufacturer='Airbus', category='宽体客机', total_count=20, owned_count=7, finance_lease_count=13, operating_lease_count=0, source='南航 2026 半年报'),
        FleetSnapshot(airline_code='CZ', period='2026H1', family_name='中国商飞 C919', manufacturer='COMAC', category='窄体客机', total_count=11, owned_count=0, finance_lease_count=11, operating_lease_count=0, source='南航 2026 半年报'),
    ]
    db.add_all(snapshots)

    tails = [
        Aircraft(registration='B-919J', airline_code='CZ', manufacturer='COMAC', variant_id='c919', engine_model='CFM LEAP-1C', base_airport='广州白云国际机场', status='active', ownership_type='融资租赁', credibility_grade='D', data_source='公开新闻及民航公告'),
        Aircraft(registration='B-308T', airline_code='CZ', manufacturer='Airbus', variant_id='a350-900', engine_model='Rolls-Royce Trent XWB-84', base_airport='广州白云国际机场', status='active', credibility_grade='D', data_source='公开资料整理'),
        Aircraft(registration='B-919X', airline_code='CA', manufacturer='COMAC', variant_id='c919', engine_model='CFM LEAP-1C', base_airport='北京首都国际机场', status='active', credibility_grade='D', data_source='公开资料整理'),
        Aircraft(registration='B-2485', airline_code='CA', manufacturer='Boeing', variant_id='b747-8i', engine_model='GE GEnx-2B67', base_airport='北京首都国际机场', status='active', credibility_grade='D', data_source='公开资料整理'),
        Aircraft(registration='B-919A', airline_code='MU', manufacturer='COMAC', variant_id='c919', engine_model='CFM LEAP-1C', base_airport='上海虹桥/浦东国际机场', status='active', credibility_grade='D', data_source='公开资料整理'),
    ]
    db.add_all(tails)

    cz_fin = FinancialReport(airline_code='CZ', period='2026H1', period_type='semi_annual', cutoff_date='2026-06-30', report_source='南航 2026 年半年度报告')
    db.add(cz_fin)
    db.flush()
    db.add_all([
        FinancialMetric(report_id=cz_fin.id, metric_key='revenue', metric_name='营业收入', value_text='946.79 亿元', value_numeric=946.79, unit='亿元', credibility_grade='A'),
        FinancialMetric(report_id=cz_fin.id, metric_key='net_profit', metric_name='归母净利润', value_text='-36.96 亿元', value_numeric=-36.96, unit='亿元', credibility_grade='A'),
        FinancialMetric(report_id=cz_fin.id, metric_key='debt_ratio', metric_name='资产负债率', value_text='85.91%', value_numeric=85.91, unit='%', credibility_grade='A'),
        FinancialMetric(report_id=cz_fin.id, metric_key='plf', metric_name='平均客座率', value_text='84.85%', value_numeric=84.85, unit='%', credibility_grade='A'),
    ])

    db.add_all([
        DataSource(id='planespotters', name='Planespotters Photo API', category='A', endpoint='https://api.planespotters.net/pub/photos', auth_mode='免 Key 公开接口', status='active', quality_score=100.0),
        DataSource(id='opensky', name='OpenSky Network REST API', category='B', endpoint='https://opensky-network.org/api', auth_mode='匿名 / OAuth2', status='active', quality_score=95.0),
    ])

    db.commit()
