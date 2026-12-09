import { useEffect, useMemo, useState } from 'react';
import * as echarts from 'echarts';
import { motion } from 'framer-motion';
import {
  Activity,
  Camera,
  Compass,
  ExternalLink,
  MapPin,
  Plane,
  Radio,
  RefreshCw,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react';
import { EChartBox } from './EChartBox';
import { AnimatedNumber } from './AnimatedNumber';
import { LiquidGlassCard } from './LiquidGlassCard';

interface LiveAircraftState {
  icao24: string;
  callsign: string;
  airlineCode: string;
  isDomestic: boolean;
  originCountry: string;
  longitude: number;
  latitude: number;
  baroAltitudeM: number | null;
  onGround: boolean;
  velocityMs: number | null;
  trueTrack: number | null;
  verticalRateMs: number | null;
  squawk: string | null;
}

const AIRCRAFT_SVG_PATH =
  'path://M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z';

// Fallback simplified China outline GeoJSON in case DataV CDN is unreachable
const FALLBACK_CHINA_GEOJSON = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: '中国' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [73.5, 39.5], [75.0, 37.0], [79.0, 34.0], [82.0, 30.5], [88.0, 27.8],
            [92.0, 27.5], [97.5, 28.0], [99.0, 24.0], [102.0, 22.5], [106.5, 21.5],
            [109.5, 20.0], [110.5, 18.2], [114.0, 22.3], [117.5, 23.8], [120.5, 27.0],
            [122.0, 31.0], [120.2, 34.5], [122.5, 37.5], [119.5, 39.5], [124.0, 40.0],
            [128.0, 42.0], [134.5, 48.0], [130.0, 49.0], [125.0, 53.3], [120.0, 53.0],
            [115.0, 48.0], [111.0, 45.0], [105.0, 42.0], [96.0, 44.0], [88.0, 49.0],
            [82.0, 47.0], [80.0, 43.0], [74.0, 40.5], [73.5, 39.5],
          ],
        ],
      },
    },
  ],
};

interface PlanespotterPhoto {
  id: string;
  thumbnail_large: { src: string };
  link: string;
  photographer: string;
}

interface FlightLeg {
  icao24: string;
  firstSeen: number;
  estDepartureAirport: string | null;
  lastSeen: number;
  estArrivalAirport: string | null;
  callsign: string | null;
}

interface AirspacePreset {
  id: string;
  name: string;
  code: string;
  lamin: number;
  lomin: number;
  lamax: number;
  lomax: number;
}

const AIRSPACE_PRESETS: AirspacePreset[] = [
  {
    id: 'china',
    name: '中国全域空域',
    code: 'CN-ALL',
    lamin: 15.0,
    lomin: 72.0,
    lamax: 54.0,
    lomax: 135.5,
  },
  {
    id: 'zggg',
    name: '广州白云枢纽空域',
    code: 'ZGGG',
    lamin: 22.3,
    lomin: 112.2,
    lamax: 24.5,
    lomax: 114.4,
  },
  {
    id: 'beijing',
    name: '北京双枢纽空域',
    code: 'ZBAA/ZBAD',
    lamin: 38.8,
    lomin: 115.3,
    lamax: 41.2,
    lomax: 117.7,
  },
  {
    id: 'shanghai',
    name: '上海双场枢纽空域',
    code: 'ZSPD/ZSSS',
    lamin: 30.3,
    lomin: 120.5,
    lamax: 32.1,
    lomax: 122.6,
  },
];

const HUB_MARKERS = [
  { code: 'PEK/PKX', name: '北京', lat: 40.08, lon: 116.58 },
  { code: 'PVG/SHA', name: '上海', lat: 31.14, lon: 121.8 },
  { code: 'CAN', name: '广州', lat: 23.39, lon: 113.3 },
  { code: 'SZX', name: '深圳', lat: 22.64, lon: 113.81 },
  { code: 'TFU/CTU', name: '成都', lat: 30.57, lon: 103.95 },
  { code: 'CKG', name: '重庆', lat: 29.72, lon: 106.64 },
  { code: 'KMG', name: '昆明', lat: 25.1, lon: 102.93 },
  { code: 'XIY', name: '西安', lat: 34.45, lon: 108.75 },
  { code: 'HGH', name: '杭州', lat: 30.23, lon: 120.43 },
  { code: 'NKG', name: '南京', lat: 31.74, lon: 118.86 },
  { code: 'WUH', name: '武汉', lat: 30.78, lon: 114.21 },
  { code: 'CSX', name: '长沙', lat: 28.19, lon: 113.22 },
  { code: 'XMN', name: '厦门', lat: 24.54, lon: 118.13 },
  { code: 'TAO', name: '青岛', lat: 36.37, lon: 120.1 },
  { code: 'HRB', name: '哈尔滨', lat: 45.62, lon: 126.25 },
  { code: 'URC', name: '乌鲁木齐', lat: 43.91, lon: 87.47 },
  { code: 'EHU', name: '鄂州花湖', lat: 30.34, lon: 115.04 },
];

const AIRLINE_STYLE: Record<string, { label: string; dot: string; badge: string }> = {
  CZ: {
    label: '南航 CSN',
    dot: '#38BDF8',
    badge: 'bg-sky-500/15 text-sky-700 ring-sky-500/30 dark:text-sky-300',
  },
  CA: {
    label: '国航 CCA',
    dot: '#FB7185',
    badge: 'bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300',
  },
  MU: {
    label: '东航 CES',
    dot: '#818CF8',
    badge: 'bg-indigo-500/15 text-indigo-700 ring-indigo-500/30 dark:text-indigo-300',
  },
  OTHER: {
    label: '其他国内航司',
    dot: '#34D399',
    badge: 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300',
  },
  INTL: {
    label: '外航 / 其他',
    dot: '#94A3B8',
    badge: 'bg-slate-500/15 text-slate-700 ring-slate-500/30 dark:text-slate-300',
  },
};

const CALLSIGN_PREFIX_TO_AIRLINE: Record<string, string> = {
  CSN: 'CZ', CCA: 'CA', CES: 'MU', CHH: 'HU', CQH: '9C', DKH: 'HO', CSC: '3U', HXA: 'G5',
  CSZ: 'ZH', CXA: 'MF', CDG: 'SC', CSH: 'FM', CUA: 'KN', CQN: 'OQ', HBH: 'NS', CJX: 'RY',
  TBA: 'TV', CDC: 'GJ', UEA: 'EU', GCR: 'GS', CBJ: 'JD', CPD: 'JD', LKE: '8L', CHB: 'PN',
  CBG: 'GX', FZA: 'FU', CUH: 'UQ', CGN: '9H', YZR: 'Y8', GDC: 'CN', KNA: 'KY', OKA: 'BK',
  EPA: 'DZ', JYH: 'AQ', RLH: 'DR', QDA: 'QW', CGZ: 'GY', CGH: 'GT', HTU: 'A6', JOY: 'JR',
  SNG: 'LT', CSS: 'O3', CYZ: 'CF', CKK: 'CK', CAO: 'CAO', HYT: 'YG', CTQ: 'HT', CJT: 'I9',
};

function parseAirlineFromCallsign(callsign: string): string | null {
  const prefix = callsign.slice(0, 3).toUpperCase();
  return CALLSIGN_PREFIX_TO_AIRLINE[prefix] ?? null;
}

export function LiveRadarView() {
  const [preset, setPreset] = useState<AirspacePreset>(AIRSPACE_PRESETS[0]);
  const [airlineFilter, setAirlineFilter] = useState<'ALL' | 'BIG3' | 'CZ' | 'CA' | 'MU' | 'DOM_OTHER' | 'INTL'>('ALL');
  const [mapReady, setMapReady] = useState(false);
  const [aircraftList, setAircraftList] = useState<LiveAircraftState[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const [selectedPlane, setSelectedPlane] = useState<LiveAircraftState | null>(null);
  const [hexPhoto, setHexPhoto] = useState<PlanespotterPhoto | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoNote, setPhotoNote] = useState<string | null>(null);

  const [flightLegs, setFlightLegs] = useState<FlightLeg[] | null>(null);
  const [legsLoading, setLegsLoading] = useState(false);
  const [legsNote, setLegsNote] = useState<string | null>(null);

  const fetchOpenSkyWithFallback = async (pathAndQuery: string): Promise<Response> => {
    if (pathAndQuery.startsWith('/states/all')) {
      try {
        const qs = pathAndQuery.slice('/states/all'.length);
        const backendRes = await fetch(`/api/v1/live/opensky/states${qs}`);
        if (backendRes.ok || backendRes.status === 429) {
          return backendRes;
        }
      } catch {
        // Backend offline; fall through to Vite proxy
      }
    }
    try {
      const proxyRes = await fetch(`/api/opensky${pathAndQuery}`);
      if (proxyRes.status < 500) {
        return proxyRes;
      }
    } catch {
      // Fall through to direct browser fetch
    }
    return fetch(`https://opensky-network.org/api${pathAndQuery}`);
  };

  const fetchOpenSkyStates = async (targetPreset: AirspacePreset) => {
    setLoading(true);
    setError(null);
    try {
      const pathAndQuery = `/states/all?lamin=${targetPreset.lamin}&lomin=${targetPreset.lomin}&lamax=${targetPreset.lamax}&lomax=${targetPreset.lomax}`;
      const res = await fetchOpenSkyWithFallback(pathAndQuery);
      if (!res.ok) {
        if (res.status === 429) {
          throw new Error('OpenSky 匿名接口当前请求频次受限（HTTP 429），请等待 10–30 秒后重试。');
        }
        throw new Error(`OpenSky 接口返回 HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        time: number;
        states: Array<Array<string | number | boolean | null>> | null;
      };
      const rows = data.states ?? [];
      const parsed: LiveAircraftState[] = [];
      for (const s of rows) {
        const icao24 = typeof s[0] === 'string' ? s[0].trim().toLowerCase() : '';
        const callsign = typeof s[1] === 'string' ? s[1].trim().toUpperCase() : '';
        const matchedDomestic = parseAirlineFromCallsign(callsign);
        const airlineCode = matchedDomestic ?? (callsign.slice(0, 3) || '未知');
        const lon = typeof s[5] === 'number' ? s[5] : null;
        const lat = typeof s[6] === 'number' ? s[6] : null;
        if (!icao24 || lon === null || lat === null) continue;
        parsed.push({
          icao24,
          callsign: callsign || icao24.toUpperCase(),
          airlineCode,
          isDomestic: Boolean(matchedDomestic),
          originCountry: typeof s[2] === 'string' ? s[2] : '',
          longitude: lon,
          latitude: lat,
          baroAltitudeM: typeof s[7] === 'number' ? Math.round(s[7]) : null,
          onGround: Boolean(s[8]),
          velocityMs: typeof s[9] === 'number' ? s[9] : null,
          trueTrack: typeof s[10] === 'number' ? s[10] : null,
          verticalRateMs: typeof s[11] === 'number' ? s[11] : null,
          squawk: typeof s[14] === 'string' ? s[14] : null,
        });
      }
      setAircraftList(parsed);
      setLastUpdated(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
      if (parsed.length > 0 && !selectedPlane) {
        setSelectedPlane(parsed[0]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : '无法连接 OpenSky Network 实时接口，请检查网络连通性。'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    if (!echarts.getMap('china')) {
      echarts.registerMap('china', FALLBACK_CHINA_GEOJSON as never);
    }
    setMapReady(true);

    fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((geo) => {
        if (active && geo) {
          echarts.registerMap('china', geo);
          setMapReady((prev) => !prev ? true : true);
          // Force option refresh by toggling a state or re-triggering memo
          setGeoVersion((v) => v + 1);
        }
      })
      .catch(() => {
        // Keep fallback map silently
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void fetchOpenSkyStates(preset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset.id]);

  // Fetch Planespotters photo by ICAO24 hex when a plane is selected
  useEffect(() => {
    if (!selectedPlane) {
      setHexPhoto(null);
      setPhotoNote(null);
      setFlightLegs(null);
      setLegsNote(null);
      return;
    }

    let cancelled = false;
    const loadHexPhoto = async () => {
      setPhotoLoading(true);
      setPhotoNote(null);
      setHexPhoto(null);
      setFlightLegs(null);
      setLegsNote(null);
      try {
        const res = await fetch(
          `https://api.planespotters.net/pub/photos/hex/${encodeURIComponent(selectedPlane.icao24)}`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as { photos?: PlanespotterPhoto[] };
        if (!cancelled) {
          if (json.photos && json.photos.length > 0) {
            setHexPhoto(json.photos[0]);
          } else {
            setPhotoNote(`Planespotters 暂未收录 icao24=${selectedPlane.icao24} 的公开照片。`);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setPhotoNote(
            err instanceof Error ? `实拍图拉取失败（${err.message}）` : '实拍图拉取失败'
          );
        }
      } finally {
        if (!cancelled) setPhotoLoading(false);
      }
    };
    void loadHexPhoto();
    return () => {
      cancelled = true;
    };
  }, [selectedPlane]);

  const fetchRecentLegs = async (icao24: string) => {
    setLegsLoading(true);
    setLegsNote(null);
    setFlightLegs(null);
    try {
      const nowSec = Math.floor(Date.now() / 1000);
      const beginSec = nowSec - 48 * 3600;
      const res = await fetchOpenSkyWithFallback(
        `/flights/aircraft?icao24=${encodeURIComponent(icao24)}&begin=${beginSec}&end=${nowSec}`
      );
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          throw new Error('OpenSky 历史航段接口（/flights/aircraft）需登录 OAuth2 账号后访问。');
        }
        if (res.status === 404) {
          throw new Error('近 48 小时暂无已归档的批量航段记录。');
        }
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as FlightLeg[];
      setFlightLegs(data);
      if (data.length === 0) {
        setLegsNote('近 48 小时暂无已归档航段记录。');
      }
    } catch (err) {
      setLegsNote(err instanceof Error ? err.message : '历史航段查询失败');
    } finally {
      setLegsLoading(false);
    }
  };

  const [geoVersion, setGeoVersion] = useState(0);

  const filteredList = useMemo(() => {
    if (airlineFilter === 'ALL') return aircraftList;
    if (airlineFilter === 'BIG3') {
      return aircraftList.filter((a) => ['CZ', 'CA', 'MU'].includes(a.airlineCode));
    }
    if (airlineFilter === 'DOM_OTHER') {
      return aircraftList.filter((a) => a.isDomestic && !['CZ', 'CA', 'MU'].includes(a.airlineCode));
    }
    if (airlineFilter === 'INTL') {
      return aircraftList.filter((a) => !a.isDomestic);
    }
    return aircraftList.filter((a) => a.airlineCode === airlineFilter);
  }, [aircraftList, airlineFilter]);

  const counts = useMemo(() => {
    const cz = aircraftList.filter((a) => a.airlineCode === 'CZ').length;
    const ca = aircraftList.filter((a) => a.airlineCode === 'CA').length;
    const mu = aircraftList.filter((a) => a.airlineCode === 'MU').length;
    const otherDom = aircraftList.filter((a) => a.isDomestic && !['CZ', 'CA', 'MU'].includes(a.airlineCode)).length;
    const intl = aircraftList.filter((a) => !a.isDomestic).length;
    const climbing = filteredList.filter((a) => (a.verticalRateMs ?? 0) > 1.5).length;
    const descending = filteredList.filter((a) => (a.verticalRateMs ?? 0) < -1.5).length;
    const cruising = filteredList.length - climbing - descending;
    return { cz, ca, mu, otherDom, intl, climbing, descending, cruising };
  }, [aircraftList, filteredList]);

  const radarOption = useMemo<echarts.EChartsCoreOption>(() => {
    const centerByPreset: Record<string, { center: [number, number]; zoom: number }> = {
      china: { center: [104.5, 35.5], zoom: 1.25 },
      zggg: { center: [113.3, 23.39], zoom: 8.5 },
      beijing: { center: [116.58, 40.08], zoom: 7.5 },
      shanghai: { center: [121.6, 31.2], zoom: 8.5 },
    };
    const view = centerByPreset[preset.id] ?? centerByPreset.china;

    const planePoints = filteredList.map((plane) => {
      const style = plane.isDomestic
        ? (AIRLINE_STYLE[plane.airlineCode] ?? AIRLINE_STYLE.OTHER)
        : AIRLINE_STYLE.INTL;
      const isSel = selectedPlane?.icao24 === plane.icao24;
      const speedKmh = plane.velocityMs !== null ? Math.round(plane.velocityMs * 3.6) : null;
      return {
        name: plane.callsign || plane.icao24,
        value: [plane.longitude, plane.latitude, plane.baroAltitudeM ?? 0],
        icao24: plane.icao24,
        airlineCode: plane.airlineCode,
        speedKmh,
        heading: plane.trueTrack !== null ? Math.round(plane.trueTrack) : null,
        vrate: plane.verticalRateMs,
        squawk: plane.squawk,
        symbol: AIRCRAFT_SVG_PATH,
        symbolSize: isSel ? 22 : preset.id === 'china' ? 14 : 18,
        symbolRotate: -(plane.trueTrack ?? 0),
        itemStyle: {
          color: isSel ? '#FACC15' : style.dot,
          shadowBlur: isSel ? 14 : 6,
          shadowColor: isSel ? 'rgba(250, 204, 21, 0.9)' : style.dot,
        },
      };
    });

    const selectedPoints = selectedPlane
      ? [
          {
            name: selectedPlane.callsign || selectedPlane.icao24,
            value: [selectedPlane.longitude, selectedPlane.latitude],
          },
        ]
      : [];

    const hubPoints = HUB_MARKERS.map((h) => ({
      name: `${h.name} ${h.code}`,
      value: [h.lon, h.lat],
    }));

    return {
      backgroundColor: '#060B16',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        borderWidth: 1,
        textStyle: { color: '#E2E8F0', fontSize: 12 },
        formatter: (params: unknown) => {
          const p = params as {
            seriesName?: string;
            name?: string;
            data?: {
              icao24?: string;
              airlineCode?: string;
              value?: number[];
              speedKmh?: number | null;
              heading?: number | null;
              vrate?: number | null;
              squawk?: string | null;
            };
          };
          if (p.seriesName === '枢纽机场') {
            return `<div style="font-weight:600;color:#38BDF8">${p.name}</div><div style="font-size:11px;color:#94A3B8">国内干线枢纽信标</div>`;
          }
          const d = p.data;
          if (!d || !d.icao24) return p.name ?? '';
          const alt = d.value?.[2] ? `${d.value[2].toLocaleString()} m` : '--';
          const spd = d.speedKmh !== null && d.speedKmh !== undefined ? `${d.speedKmh} km/h` : '--';
          const hdg = d.heading !== null && d.heading !== undefined ? `${d.heading}°` : '--';
          const vr =
            d.vrate !== null && d.vrate !== undefined
              ? `${d.vrate > 0 ? '+' : ''}${d.vrate.toFixed(1)} m/s`
              : '--';
          return [
            `<div style="font-weight:700;font-family:monospace;font-size:13px;color:#F8FAFC">${p.name} <span style="color:#38BDF8">(${d.airlineCode})</span></div>`,
            `<div style="font-size:11px;color:#94A3B8;margin-bottom:4px">ICAO24: ${d.icao24} · Squawk: ${d.squawk ?? 'N/A'}</div>`,
            `<div>气压高度：<b>${alt}</b></div>`,
            `<div>实时地速：<b>${spd}</b> · 航向：<b>${hdg}</b></div>`,
            `<div>垂直速率：<b>${vr}</b></div>`,
          ].join('');
        },
      },
      geo: {
        map: 'china',
        roam: true,
        center: view.center,
        zoom: view.zoom,
        scaleLimit: { min: 1, max: 18 },
        itemStyle: {
          areaColor: '#0D1526',
          borderColor: '#1E3A5F',
          borderWidth: 1,
        },
        emphasis: {
          label: { show: false },
          itemStyle: {
            areaColor: '#13213B',
            borderColor: '#38BDF8',
          },
        },
      },
      series: [
        {
          name: '枢纽机场',
          type: 'scatter',
          coordinateSystem: 'geo',
          symbol: 'diamond',
          symbolSize: 8,
          itemStyle: {
            color: '#94A3B8',
            borderColor: '#38BDF8',
            borderWidth: 1,
          },
          label: {
            show: true,
            position: 'right',
            distance: 5,
            formatter: '{b}',
            color: 'rgba(148, 163, 184, 0.85)',
            fontSize: 10,
          },
          data: hubPoints,
          zlevel: 1,
        },
        {
          name: '选中航迹',
          type: 'effectScatter',
          coordinateSystem: 'geo',
          symbolSize: 28,
          rippleEffect: { brushType: 'stroke', scale: 2.8, period: 3 },
          itemStyle: { color: '#FACC15' },
          data: selectedPoints,
          zlevel: 2,
        },
        {
          name: '实时航班',
          type: 'scatter',
          coordinateSystem: 'geo',
          data: planePoints,
          zlevel: 3,
        },
      ],
    };
  }, [filteredList, preset.id, selectedPlane, geoVersion, mapReady]);

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <LiquidGlassCard className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {AIRSPACE_PRESETS.map((p) => {
            const active = preset.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setPreset(p)}
                className="relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="radar-preset-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-sky-500/20 ring-1 ring-sky-500/40"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    active
                      ? 'text-sky-700 dark:text-sky-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <span className="mr-1.5 font-mono text-[10px] opacity-75">{p.code}</span>
                  <span>{p.name}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              最近更新：{lastUpdated}
            </span>
          )}
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => void fetchOpenSkyStates(preset)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-sky-400 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? '扫描空域...' : '刷新实时雷达'}</span>
          </motion.button>
        </div>
      </LiquidGlassCard>

      {error && (
        <LiquidGlassCard className="border-amber-500/35 p-4">
          <div className="flex items-start gap-2.5 text-xs text-amber-700 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">OpenSky 实时空域接口提示</p>
              <p className="mt-0.5 opacity-90">{error}</p>
            </div>
          </div>
        </LiquidGlassCard>
      )}

      {/* Live Telemetry KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <LiquidGlassCard tilt className="p-4" interactive>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>当前空域实时在飞</span>
            <Radio className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            <AnimatedNumber value={aircraftList.length} />
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">架</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            南航 {counts.cz} · 国航 {counts.ca} · 东航 {counts.mu} · 其他国内 {counts.otherDom} · 外航 {counts.intl}
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard tilt className="p-4" interactive>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>枢纽波次姿态分布</span>
            <Activity className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            <AnimatedNumber value={counts.climbing} />
            <span className="text-slate-400">/</span>
            <AnimatedNumber value={counts.descending} />
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            爬升离港 {counts.climbing} · 下降进港 {counts.descending} · 平飞 {counts.cruising}
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard tilt className="p-4" interactive>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>平均巡航气压高度</span>
            <Compass className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {filteredList.length > 0 ? (
              <span className="inline-flex items-baseline gap-1">
                <AnimatedNumber
                  value={Math.round(
                    filteredList.reduce((s, a) => s + (a.baroAltitudeM ?? 0), 0) /
                      filteredList.length
                  )}
                />
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">m</span>
              </span>
            ) : (
              '--'
            )}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            来自 OpenSky baro_altitude
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard tilt className="p-4" interactive>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>平均实时地速</span>
            <Plane className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {filteredList.length > 0
              ? `${Math.round(
                  (filteredList.reduce((s, a) => s + (a.velocityMs ?? 0), 0) /
                    filteredList.length) *
                    3.6
                )} km/h`
              : '--'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            由 OpenSky velocity (m/s) 换算
          </div>
        </LiquidGlassCard>
      </div>

      {/* Radar Canvas + Selected Aircraft Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <LiquidGlassCard className="p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {preset.name} · 专业 ADS-B 实时航迹雷达
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                支持滚轮缩放与拖拽漫游 · 矢量飞机按航向实时旋转 · 点击飞机调取实拍图与详情
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-white/50 p-1 dark:border-white/10 dark:bg-white/5">
              {(
                [
                  ['ALL', '全部'],
                  ['BIG3', '三大航'],
                  ['CZ', 'CZ'],
                  ['CA', 'CA'],
                  ['MU', 'MU'],
                  ['DOM_OTHER', '其他国内'],
                  ['INTL', '外航/其他'],
                ] as const
              ).map(([code, label]) => (
                <button
                  key={code}
                  onClick={() => setAirlineFilter(code)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                    airlineFilter === code
                      ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mt-4 h-[460px] w-full overflow-hidden rounded-2xl border border-slate-200/70 bg-[#060B16] dark:border-white/10">
            {mapReady && (
              <EChartBox
                option={radarOption}
                className="h-full w-full"
                onChartClick={(params) => {
                  const p = params as { seriesName?: string; data?: { icao24?: string } };
                  if (p.seriesName === '实时航班' && p.data?.icao24) {
                    const hit = filteredList.find((item) => item.icao24 === p.data?.icao24);
                    if (hit) setSelectedPlane(hit);
                  }
                }}
              />
            )}

            <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8]" /> 南航 CZ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#FB7185]" /> 国航 CA
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#818CF8]" /> 东航 MU
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#34D399]" /> 其他国内航司
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#94A3B8]" /> 外航 / 其他
              </span>
            </div>

            {filteredList.length === 0 && !loading && (
              <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center text-xs text-slate-400">
                当前空域暂无匹配的实时信号
              </div>
            )}
          </div>
        </LiquidGlassCard>

        {/* Live Aircraft Inspector */}
        <LiquidGlassCard className="flex flex-col justify-between p-5">
          {selectedPlane ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ${
                      (AIRLINE_STYLE[selectedPlane.airlineCode] ?? AIRLINE_STYLE.OTHER).badge
                    }`}
                  >
                    {(AIRLINE_STYLE[selectedPlane.airlineCode] ?? { label: selectedPlane.airlineCode }).label}
                  </span>
                  <h3 className="mt-2 font-mono text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedPlane.callsign}
                  </h3>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    ICAO24: {selectedPlane.icao24} · Squawk: {selectedPlane.squawk ?? 'N/A'}
                  </p>
                </div>
                <MapPin className="h-5 w-5 text-sky-500" />
              </div>

              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200/70 bg-white/50 p-3 text-xs dark:border-white/10 dark:bg-white/5">
                <div>
                  <span className="text-slate-400">气压高度</span>
                  <div className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {selectedPlane.baroAltitudeM !== null
                      ? `${selectedPlane.baroAltitudeM.toLocaleString()} m`
                      : '地面/未知'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">地速</span>
                  <div className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {selectedPlane.velocityMs !== null
                      ? `${Math.round(selectedPlane.velocityMs * 3.6)} km/h`
                      : '--'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">垂直速率</span>
                  <div className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {selectedPlane.verticalRateMs !== null
                      ? `${selectedPlane.verticalRateMs.toFixed(1)} m/s`
                      : '--'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">航向</span>
                  <div className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {selectedPlane.trueTrack !== null
                      ? `${Math.round(selectedPlane.trueTrack)}°`
                      : '--'}
                  </div>
                </div>
              </div>

              {/* Planespotters Hex Photo */}
              <div className="rounded-xl border border-slate-200/70 bg-white/45 p-3 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                  <Camera className="h-3.5 w-3.5 text-sky-500" />
                  <span>Planespotters Hex 实拍图</span>
                </div>
                {photoLoading && (
                  <p className="mt-2 text-xs text-slate-400">正在拉取实机照片...</p>
                )}
                {hexPhoto && (
                  <div className="mt-2.5 space-y-1.5">
                    <img
                      src={hexPhoto.thumbnail_large.src}
                      alt={selectedPlane.callsign}
                      className="h-32 w-full rounded-lg object-cover"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>摄影：{hexPhoto.photographer}</span>
                      <a
                        href={hexPhoto.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-sky-600 hover:underline dark:text-sky-400"
                      >
                        原图 <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                )}
                {photoNote && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{photoNote}</p>
                )}
              </div>

              {/* 48h Flight Legs */}
              <div>
                <button
                  type="button"
                  onClick={() => void fetchRecentLegs(selectedPlane.icao24)}
                  disabled={legsLoading}
                  className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  {legsLoading ? '查询近 48 小时航段中...' : '查询该机近 48 小时起降航段'}
                </button>
                {legsNote && (
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">{legsNote}</p>
                )}
                {flightLegs && flightLegs.length > 0 && (
                  <div className="mt-2 max-h-32 space-y-1.5 overflow-y-auto text-xs">
                    {flightLegs.slice(0, 5).map((leg, i) => (
                      <div
                        key={`${leg.firstSeen}-${i}`}
                        className="flex items-center justify-between rounded-lg bg-white/50 px-2.5 py-1.5 dark:bg-white/5"
                      >
                        <span className="font-mono text-slate-800 dark:text-slate-200">
                          {leg.estDepartureAirport ?? '????'} → {leg.estArrivalAirport ?? '????'}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {Math.round((leg.lastSeen - leg.firstSeen) / 60)} min
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              请在左侧雷达或下方列表中选择一架在飞飞机
            </div>
          )}
        </LiquidGlassCard>
      </div>

      {/* Live Flights Table */}
      <LiquidGlassCard className="overflow-hidden">
        <div className="border-b border-slate-200/70 px-6 py-4 dark:border-white/10">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            实时在飞目标明细（前 30 条）
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/60 text-slate-500 dark:bg-slate-950/40 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3 font-medium">呼号</th>
                <th className="px-4 py-3 font-medium">航司</th>
                <th className="px-4 py-3 font-medium">ICAO24</th>
                <th className="px-4 py-3 text-right font-medium">气压高度</th>
                <th className="px-4 py-3 text-right font-medium">地速</th>
                <th className="px-4 py-3 font-medium">飞行阶段</th>
                <th className="px-6 py-3 text-right font-medium">坐标</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
              {filteredList.slice(0, 30).map((plane) => {
                const vr = plane.verticalRateMs ?? 0;
                return (
                  <tr
                    key={plane.icao24}
                    onClick={() => setSelectedPlane(plane)}
                    className={`cursor-pointer transition-colors hover:bg-white/40 dark:hover:bg-white/5 ${
                      selectedPlane?.icao24 === plane.icao24 ? 'bg-sky-500/10' : ''
                    }`}
                  >
                    <td className="px-6 py-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {plane.callsign}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ${
                          (AIRLINE_STYLE[plane.airlineCode] ?? AIRLINE_STYLE.OTHER).badge
                        }`}
                      >
                        {(AIRLINE_STYLE[plane.airlineCode] ?? { label: plane.airlineCode }).label}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">
                      {plane.icao24}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-800 dark:text-slate-200">
                      {plane.baroAltitudeM !== null
                        ? `${plane.baroAltitudeM.toLocaleString()} m`
                        : '--'}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-800 dark:text-slate-200">
                      {plane.velocityMs !== null
                        ? `${Math.round(plane.velocityMs * 3.6)} km/h`
                        : '--'}
                    </td>
                    <td className="px-4 py-3">
                      {vr > 1.5 ? (
                        <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
                          <ArrowUpRight className="h-3.5 w-3.5" /> 爬升
                        </span>
                      ) : vr < -1.5 ? (
                        <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                          <ArrowDownRight className="h-3.5 w-3.5" /> 下降
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-slate-500 dark:text-slate-400">
                          <Minus className="h-3.5 w-3.5" /> 平飞
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-right font-mono text-slate-500 tabular-nums dark:text-slate-400">
                      {plane.latitude.toFixed(2)}, {plane.longitude.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </LiquidGlassCard>
    </div>
  );
}
