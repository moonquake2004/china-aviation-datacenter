from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from .database import Base


class Airline(Base):
    __tablename__ = 'airlines'

    id = Column(Integer, primary_key=True, index=True)
    iata_code = Column(String(4), unique=True, nullable=False, index=True)
    icao_code = Column(String(4), unique=True, nullable=False, index=True)
    name_zh = Column(String(128), nullable=False)
    short_name = Column(String(64), nullable=False)
    headquarters = Column(String(128), nullable=True)
    avg_age_years = Column(Float, nullable=True)
    credibility_grade = Column(String(2), default='A', nullable=False)
    report_source = Column(String(256), nullable=False)
    cutoff_date = Column(String(32), nullable=False)

    fleet_snapshots = relationship('FleetSnapshot', back_populates='airline')
    financial_reports = relationship('FinancialReport', back_populates='airline')
    aircraft = relationship('Aircraft', back_populates='airline')


class AircraftModel(Base):
    __tablename__ = 'aircraft_models'

    id = Column(String(64), primary_key=True)
    manufacturer = Column(String(32), nullable=False, index=True)
    family_name = Column(String(64), nullable=False)
    category = Column(String(32), nullable=False)

    variants = relationship('AircraftVariant', back_populates='model')


class EngineModel(Base):
    __tablename__ = 'engine_models'

    id = Column(String(64), primary_key=True)
    manufacturer = Column(String(64), nullable=False)
    model_name = Column(String(128), nullable=False)
    thrust_range = Column(String(64), nullable=True)


class AircraftVariant(Base):
    __tablename__ = 'aircraft_variants'

    id = Column(String(64), primary_key=True)
    model_id = Column(String(64), ForeignKey('aircraft_models.id'), nullable=False)
    engine_id = Column(String(64), ForeignKey('engine_models.id'), nullable=True)
    variant_name = Column(String(128), nullable=False)
    icao_code = Column(String(8), nullable=False, index=True)
    range_km = Column(Integer, nullable=False)
    cruise_mach = Column(String(32), nullable=False)
    wingspan_m = Column(Float, nullable=False)
    length_m = Column(Float, nullable=True)
    height_m = Column(Float, nullable=True)
    mtow_kg = Column(Integer, nullable=False)
    mlw_label = Column(String(64), nullable=True)
    typical_seats = Column(Integer, nullable=True)
    cabin_layout = Column(Text, nullable=True)
    credibility_grade = Column(String(2), default='D', nullable=False)

    model = relationship('AircraftModel', back_populates='variants')


class Aircraft(Base):
    __tablename__ = 'aircraft'
    __table_args__ = (
        UniqueConstraint('manufacturer', 'msn', name='uq_manufacturer_msn'),
    )

    id = Column(Integer, primary_key=True, index=True)
    registration = Column(String(16), unique=True, nullable=False, index=True)
    msn = Column(String(32), nullable=True, index=True)
    icao24 = Column(String(12), nullable=True, index=True)
    airline_code = Column(String(4), ForeignKey('airlines.iata_code'), nullable=False, index=True)
    manufacturer = Column(String(32), nullable=False)
    variant_id = Column(String(64), ForeignKey('aircraft_variants.id'), nullable=True)
    engine_model = Column(String(128), nullable=True)
    delivery_date = Column(String(32), nullable=True)
    age_years = Column(Float, nullable=True)
    base_airport = Column(String(128), nullable=True)
    status = Column(String(32), default='active', nullable=False)
    ownership_type = Column(String(32), nullable=True)
    credibility_grade = Column(String(2), default='D', nullable=False)
    data_source = Column(String(256), nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    airline = relationship('Airline', back_populates='aircraft')


class AircraftHistory(Base):
    __tablename__ = 'aircraft_history'

    id = Column(Integer, primary_key=True, index=True)
    aircraft_id = Column(Integer, ForeignKey('aircraft.id'), nullable=False, index=True)
    event_type = Column(String(32), nullable=False)  # registration / ownership / status / delivery
    previous_value = Column(String(128), nullable=True)
    new_value = Column(String(128), nullable=False)
    event_date = Column(String(32), nullable=True)
    source = Column(String(256), nullable=False)


class FleetSnapshot(Base):
    __tablename__ = 'fleet_snapshots'

    id = Column(Integer, primary_key=True, index=True)
    airline_code = Column(String(4), ForeignKey('airlines.iata_code'), nullable=False, index=True)
    period = Column(String(16), nullable=False, index=True)
    family_name = Column(String(64), nullable=False)
    manufacturer = Column(String(32), nullable=False)
    category = Column(String(32), nullable=False)
    total_count = Column(Integer, nullable=False)
    owned_count = Column(Integer, nullable=True)
    finance_lease_count = Column(Integer, nullable=True)
    operating_lease_count = Column(Integer, nullable=True)
    credibility_grade = Column(String(2), default='A', nullable=False)
    source = Column(String(256), nullable=False)

    airline = relationship('Airline', back_populates='fleet_snapshots')


class FinancialReport(Base):
    __tablename__ = 'financial_reports'

    id = Column(Integer, primary_key=True, index=True)
    airline_code = Column(String(4), ForeignKey('airlines.iata_code'), nullable=False, index=True)
    period = Column(String(16), nullable=False)
    period_type = Column(String(24), nullable=False)  # annual / semi_annual
    cutoff_date = Column(String(32), nullable=False)
    report_source = Column(String(256), nullable=False)

    airline = relationship('Airline', back_populates='financial_reports')
    metrics = relationship('FinancialMetric', back_populates='report')


class FinancialMetric(Base):
    __tablename__ = 'financial_metrics'

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey('financial_reports.id'), nullable=False, index=True)
    metric_key = Column(String(64), nullable=False)
    metric_name = Column(String(128), nullable=False)
    value_text = Column(String(64), nullable=True)
    value_numeric = Column(Float, nullable=True)
    unit = Column(String(32), nullable=False)
    formula = Column(String(256), nullable=True)
    credibility_grade = Column(String(2), default='A', nullable=False)

    report = relationship('FinancialReport', back_populates='metrics')


class FlightPosition(Base):
    __tablename__ = 'flight_positions'

    id = Column(Integer, primary_key=True, index=True)
    icao24 = Column(String(12), nullable=False, index=True)
    callsign = Column(String(16), nullable=True, index=True)
    longitude = Column(Float, nullable=False)
    latitude = Column(Float, nullable=False)
    baro_altitude_m = Column(Float, nullable=True)
    velocity_ms = Column(Float, nullable=True)
    vertical_rate_ms = Column(Float, nullable=True)
    on_ground = Column(Boolean, default=False)
    observed_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class DataSource(Base):
    __tablename__ = 'data_sources'

    id = Column(String(64), primary_key=True)
    name = Column(String(128), nullable=False)
    category = Column(String(16), nullable=False)  # A / B / C / D
    endpoint = Column(String(256), nullable=True)
    auth_mode = Column(String(64), nullable=False)
    status = Column(String(32), default='active', nullable=False)
    quality_score = Column(Float, default=100.0, nullable=False)


class ApiLog(Base):
    __tablename__ = 'api_logs'

    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(String(64), ForeignKey('data_sources.id'), nullable=False)
    http_status = Column(Integer, nullable=True)
    latency_ms = Column(Integer, nullable=True)
    success = Column(Boolean, nullable=False)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class DataQualityRecord(Base):
    __tablename__ = 'data_quality_records'

    id = Column(Integer, primary_key=True, index=True)
    check_name = Column(String(128), nullable=False)
    passed = Column(Boolean, nullable=False)
    issue_count = Column(Integer, default=0, nullable=False)
    details = Column(Text, nullable=True)
    checked_at = Column(DateTime, default=datetime.utcnow, nullable=False)
