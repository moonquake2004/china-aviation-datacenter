from fastapi.testclient import TestClient
from app.main import app


def test_health_and_airlines():
    with TestClient(app) as client:
        res = client.get('/api/v1/health')
        assert res.status_code == 200
        assert res.json()['status'] == 'ok'

        airlines = client.get('/api/v1/airlines')
        assert airlines.status_code == 200
        codes = {a['iata_code'] for a in airlines.json()['data']}
        assert {'CZ', 'CA', 'MU', 'HU'}.issubset(codes)


def test_fleet_snapshots_and_aircraft_search():
    with TestClient(app) as client:
        snap = client.get('/api/v1/airlines/CZ/fleet-snapshots?period=2026H1')
        assert snap.status_code == 200
        assert len(snap.json()['data']) == 8

        ac = client.get('/api/v1/aircraft?registration=B-919J')
        assert ac.status_code == 200
        assert ac.json()['total'] == 1
        assert ac.json()['data'][0]['airline_code'] == 'CZ'


def test_variant_financials_and_quality():
    with TestClient(app) as client:
        var_res = client.get('/api/v1/aircraft-variants/a350-900')
        assert var_res.status_code == 200
        assert var_res.json()['data']['length_m'] == 66.8

        fin_res = client.get('/api/v1/financials/CZ')
        assert fin_res.status_code == 200
        assert len(fin_res.json()['metrics']) == 4

        qual_res = client.get('/api/v1/data-quality')
        assert qual_res.status_code == 200
        assert all(item['passed'] is True for item in qual_res.json()['data'])

        analyst_res = client.post('/api/v1/analyst/query', json={'question': '各航司收录多少架单机？'})
        assert analyst_res.status_code == 200
        assert analyst_res.json()['credibility_grade'] == 'B'

        sched_res = client.get('/api/v1/scheduler/status')
        assert sched_res.status_code == 200
        body = sched_res.json()
        assert body['scheduler']['running'] is True
        assert body['scheduler']['run_count'] >= 1
        assert 'entries' in body['cache']
