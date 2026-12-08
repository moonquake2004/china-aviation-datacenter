import type {
  AirlineBenchmark,
  AirlineCode,
  AirlineDataset,
  AircraftCategory,
  FleetFamilySummary,
  Manufacturer,
  TailSample,
} from './fleetData';
import openskyFleetRaw from './openskyDomesticFleet.json';

interface OpenSkyRecord {
  registration: string;
  msn: string | null;
  icao24: string;
  airline_code: string;
  manufacturer: string | null;
  variant_id: string | null;
}

export type AirlineGroup =
  | '三大航'
  | '民营与上市'
  | '三大航控股系'
  | '海航航空系'
  | '地方骨干与支线'
  | '全货运航司';

export interface ExtraAirlineMeta {
  code: AirlineCode;
  icao: string;
  name: string;
  shortName: string;
  group: AirlineGroup;
  hq: string;
  branches: string[];
  subsidiaries: string[];
  reportSource: string;
  note: string;
  isFreighter?: boolean;
  defaultSpecIds: string[];
}

export const EXTRA_DOMESTIC_AIRLINES: ExtraAirlineMeta[] = [
  {
    code: 'ZH',
    icao: 'CSZ',
    name: '深圳航空有限责任公司',
    shortName: '深圳航空',
    group: '三大航控股系',
    hq: '深圳宝安 (SZX)',
    branches: ['广州', '无锡', '南京', '沈阳', '南宁', '西安'],
    subsidiaries: ['昆明航空 (KY)'],
    reportSource: 'OpenSky 静态库及国航集团合并口径',
    note: '国航控股华南骨干航司，机队以 A320 与 B737 系列为主并运营 A330 宽体机',
    defaultSpecIds: ['a330-300', 'a320neo', 'b737-800', 'b737-max8'],
  },
  {
    code: 'MF',
    icao: 'CXA',
    name: '厦门航空有限公司',
    shortName: '厦门航空',
    group: '三大航控股系',
    hq: '厦门高崎 (XMN)',
    branches: ['福州', '杭州', '长沙', '北京大兴', '天津', '重庆'],
    subsidiaries: ['河北航空 (NS)', '江西航空 (RY)'],
    reportSource: 'OpenSky 静态库及南航集团合并口径',
    note: '南航控股骨干航司，纯波音与空客新机队并行运营，拥有 B787-9 洲际机队',
    defaultSpecIds: ['b787-9', 'b737-800', 'b737-max8', 'a321neo'],
  },
  {
    code: 'SC',
    icao: 'CDG',
    name: '山东航空股份有限公司',
    shortName: '山东航空',
    group: '三大航控股系',
    hq: '济南遥墙 (TNA)',
    branches: ['青岛', '烟台', '厦门', '重庆', '乌鲁木齐'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及国航集团合并口径',
    note: '国航控股全波音 737 系列干线航司，国内最早规模化部署 HUD 的航司之一',
    defaultSpecIds: ['b737-800', 'b737-max8'],
  },
  {
    code: 'FM',
    icao: 'CSH',
    name: '上海航空有限公司',
    shortName: '上海航空',
    group: '三大航控股系',
    hq: '上海虹桥/浦东 (SHA/PVG)',
    branches: ['上海基地'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及东航集团合并口径',
    note: '东航全资子公司，主力运营 B737 系列与 B787-9 梦想客机',
    defaultSpecIds: ['b787-9', 'b737-800', 'b737-max8', 'a330-300'],
  },
  {
    code: 'KN',
    icao: 'CUA',
    name: '中国联合航空有限公司',
    shortName: '中国联合航空',
    group: '三大航控股系',
    hq: '北京大兴 (PKX)',
    branches: ['佛山', '石家庄', '温州', '鄂尔多斯'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及东航集团合并口径',
    note: '东航旗下创新经济型航司，主基地北京大兴，全波音 737 机队',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'OQ',
    icao: 'CQN',
    name: '重庆航空有限责任公司',
    shortName: '重庆航空',
    group: '三大航控股系',
    hq: '重庆江北 (CKG)',
    branches: ['重庆主基地'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及南航集团合并口径',
    note: '南航与重庆合资骨干航司，全空客 A320 系列机队',
    defaultSpecIds: ['a320neo', 'a321neo'],
  },
  {
    code: 'NS',
    icao: 'HBH',
    name: '河北航空有限公司',
    shortName: '河北航空',
    group: '三大航控股系',
    hq: '石家庄正定 (SJW)',
    branches: ['北京大兴'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及厦航集团口径',
    note: '厦航全资子公司，主力运营 B737-800 干线客机',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'RY',
    icao: 'CJX',
    name: '江西航空有限公司',
    shortName: '江西航空',
    group: '三大航控股系',
    hq: '南昌昌北 (KHN)',
    branches: ['井冈山', '赣州'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '厦航与江西省合资航司，运营 B737-800 与国产 C909 支线机队',
    defaultSpecIds: ['b737-800', 'c909'],
  },
  {
    code: 'GS',
    icao: 'GCR',
    name: '天津航空有限责任公司',
    shortName: '天津航空',
    group: '海航航空系',
    hq: '天津滨海 (TSN)',
    branches: ['西安', '呼和浩特', '乌鲁木齐', '贵阳', '重庆'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及海航航空集团口径',
    note: '海航系干支结合骨干航司，运营 A320、A330 及 E190/E195 支线机队',
    defaultSpecIds: ['a330-200', 'a330-300', 'a320neo'],
  },
  {
    code: 'JD',
    icao: 'CBJ',
    name: '北京首都航空有限公司',
    shortName: '首都航空',
    group: '海航航空系',
    hq: '北京大兴 (PKX)',
    branches: ['海口', '杭州', '西安', '三亚', '青岛', '南京'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及海航航空集团口径',
    note: '海航系全空客机队航司，运营 A320 系列及 A330 洲际宽体机',
    defaultSpecIds: ['a330-200', 'a330-300', 'a320neo', 'a321neo'],
  },
  {
    code: '8L',
    icao: 'LKE',
    name: '云南祥鹏航空有限责任公司',
    shortName: '祥鹏航空',
    group: '海航航空系',
    hq: '昆明长水 (KMG)',
    branches: ['成都', '丽江', '西双版纳', '郑州'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及海航航空集团口径',
    note: '海航系西南高高原与低成本骨干航司，运营 B737 与 A320/A330 系列',
    defaultSpecIds: ['b737-800', 'a330-300', 'a320neo'],
  },
  {
    code: 'PN',
    icao: 'CHB',
    name: '西部航空有限责任公司',
    shortName: '西部航空',
    group: '海航航空系',
    hq: '重庆江北 (CKG)',
    branches: ['郑州', '合肥', '泉州'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及海航航空集团口径',
    note: '海航系低成本航司代表，全空客 A319/A320/A321 单通道机队',
    defaultSpecIds: ['a320neo', 'a321neo', 'a319neo'],
  },
  {
    code: 'GX',
    icao: 'CBG',
    name: '广西北部湾航空有限责任公司',
    shortName: '北部湾航空',
    group: '海航航空系',
    hq: '南宁吴圩 (NNG)',
    branches: ['海口', '济南', '榆林'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及海航航空集团口径',
    note: '海航系广西本土航司，运营 A320 与 E190 干支结合机队',
    defaultSpecIds: ['a320neo'],
  },
  {
    code: 'FU',
    icao: 'FZA',
    name: '福州航空有限责任公司',
    shortName: '福州航空',
    group: '海航航空系',
    hq: '福州长乐 (FOC)',
    branches: ['哈尔滨', '宜昌'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及海航航空集团口径',
    note: '海航系福建本土航司，主力运营 B737-800 客机',
    defaultSpecIds: ['b737-800', 'b737-max8'],
  },
  {
    code: 'UQ',
    icao: 'CUH',
    name: '乌鲁木齐航空有限责任公司',
    shortName: '乌鲁木齐航空',
    group: '海航航空系',
    hq: '乌鲁木齐地窝堡 (URC)',
    branches: ['郑州', '湛江'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '海航系新疆本土航司，运营 B737-800 机队',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: '9H',
    icao: 'CGN',
    name: '长安航空有限责任公司',
    shortName: '长安航空',
    group: '海航航空系',
    hq: '西安咸阳 (XIY)',
    branches: ['西安主基地'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '海航系陕西本土航司，运营 B737-800 机队',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'Y8',
    icao: 'YZR',
    name: '金鹏航空股份有限公司',
    shortName: '金鹏航空',
    group: '海航航空系',
    hq: '上海浦东 (PVG)',
    branches: ['深圳', '南京', '郑州'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及海航航空集团口径',
    note: '海航系客货兼营航司，运营 B737-800 客机及 B747 全货机',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'CN',
    icao: 'GDC',
    name: '大新华航空有限公司',
    shortName: '大新华航空',
    group: '海航航空系',
    hq: '海口美兰 (HAK)',
    branches: ['北京首都'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及海航系口径',
    note: '海航控股母公司关联航司，运营 B737-800 客机',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'GJ',
    icao: 'CDC',
    name: '浙江长龙航空有限公司',
    shortName: '长龙航空',
    group: '地方骨干与支线',
    hq: '杭州萧山 (HGH)',
    branches: ['西安', '广州', '成都'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '浙江本土唯一本土客货运干线航司，全空客 A320/A321neo 机队',
    defaultSpecIds: ['a320neo', 'a321neo'],
  },
  {
    code: 'TV',
    icao: 'TBA',
    name: '西藏航空有限公司',
    shortName: '西藏航空',
    group: '地方骨干与支线',
    hq: '拉萨贡嘎 (LXA)',
    branches: ['成都', '西安', '昆明'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '全球首家以高高原机场为主基地的航司，运营高原型 A319/A320/A330',
    defaultSpecIds: ['a319neo', 'a320neo', 'a330-200'],
  },
  {
    code: 'EU',
    icao: 'UEA',
    name: '成都航空有限公司',
    shortName: '成都航空',
    group: '地方骨干与支线',
    hq: '成都双流/天府 (CTU/TFU)',
    branches: ['长沙', '哈尔滨', '威海'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及民航公开资料',
    note: '国产 C909 (ARJ21) 全球首家用户，并行运营空客 A320 系列',
    defaultSpecIds: ['c909', 'a320neo'],
  },
  {
    code: 'KY',
    icao: 'KNA',
    name: '昆明航空有限公司',
    shortName: '昆明航空',
    group: '三大航控股系',
    hq: '昆明长水 (KMG)',
    branches: ['西双版纳', '腾冲', '芒市'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及深航系口径',
    note: '深航控股云南本土航司，主力运营 B737 系列客机',
    defaultSpecIds: ['b737-800', 'b737-max8'],
  },
  {
    code: 'BK',
    icao: 'OKA',
    name: '奥凯航空有限公司',
    shortName: '奥凯航空',
    group: '地方骨干与支线',
    hq: '天津滨海 (TSN)',
    branches: ['长沙', '西安', '南宁'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '中国大陆首家开飞的民营干线航司，运营 B737 系列客机',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'DZ',
    icao: 'EPA',
    name: '东海航空有限公司',
    shortName: '东海航空',
    group: '地方骨干与支线',
    hq: '深圳宝安 (SZX)',
    branches: ['珠海', '南通', '郑州'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及民航公开资料',
    note: '深圳本土民营干线航司，运营 B737-800 客机',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'AQ',
    icao: 'JYH',
    name: '九元航空有限公司',
    shortName: '九元航空',
    group: '民营与上市',
    hq: '广州白云 (CAN)',
    branches: ['贵阳', '长沙'],
    subsidiaries: [],
    reportSource: '吉祥航空年报及民航公开资料',
    note: '吉祥航空控股低成本航司，主基地广州，全波音 737 机队',
    defaultSpecIds: ['b737-800', 'b737-max8'],
  },
  {
    code: 'DR',
    icao: 'RLH',
    name: '苏南瑞丽航空有限公司',
    shortName: '瑞丽航空',
    group: '地方骨干与支线',
    hq: '无锡硕放 / 昆明长水',
    branches: ['昆明', '沈阳', '芒市'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及民航公开资料',
    note: '无锡交通产业集团控股航司，运营 B737 系列客机',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'QW',
    icao: 'QDA',
    name: '青岛航空股份有限公司',
    shortName: '青岛航空',
    group: '地方骨干与支线',
    hq: '青岛胶东 (TAO)',
    branches: ['长春', '成都'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '青岛城投控股全空客 A320/A321neo 机队航司',
    defaultSpecIds: ['a320neo', 'a321neo'],
  },
  {
    code: 'GY',
    icao: 'CGZ',
    name: '多彩贵州航空有限公司',
    shortName: '多彩贵州航空',
    group: '地方骨干与支线',
    hq: '贵阳龙洞堡 (KWE)',
    branches: ['遵义', '毕节'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '贵州省本土国有航司，运营 A320neo 与 E190 机队',
    defaultSpecIds: ['a320neo'],
  },
  {
    code: 'GT',
    icao: 'CGH',
    name: '桂林航空有限公司',
    shortName: '桂林航空',
    group: '地方骨干与支线',
    hq: '桂林两江 (KWL)',
    branches: ['南宁', '海口'],
    subsidiaries: [],
    reportSource: '民航公开资料整理（OpenSky 静态库暂未匹配）',
    note: '广西桂林旅游门户航司，运营 A319/A320 机队',
    defaultSpecIds: ['a320neo'],
  },
  {
    code: 'A6',
    icao: 'HTU',
    name: '湖南航空股份有限公司',
    shortName: '湖南航空',
    group: '地方骨干与支线',
    hq: '长沙黄花 (CSX)',
    branches: ['昆明', '无锡', '南京'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及民航公开资料',
    note: '湖南本土互联网+精品航司，全空客 A320 系列机队',
    defaultSpecIds: ['a320neo'],
  },
  {
    code: 'JR',
    icao: 'JOY',
    name: '幸福航空有限责任公司',
    shortName: '幸福航空',
    group: '地方骨干与支线',
    hq: '西安咸阳 (XIY)',
    branches: ['哈尔滨', '烟台', '长沙'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及民航公开资料',
    note: '国产支线客机运营先行者，运营新舟60与 B737-800',
    defaultSpecIds: ['b737-800'],
  },
  {
    code: 'LT',
    icao: 'SNG',
    name: '龙江航空有限公司',
    shortName: '龙江航空',
    group: '地方骨干与支线',
    hq: '哈尔滨太平 (HRB)',
    branches: ['南京'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及民航公开资料',
    note: '黑龙江省本土航司，运营 A320/A321 机队',
    defaultSpecIds: ['a320neo'],
  },
  {
    code: 'O3',
    icao: 'CSS',
    name: '顺丰航空有限公司',
    shortName: '顺丰航空',
    group: '全货运航司',
    hq: '鄂州花湖 / 深圳宝安',
    branches: ['深圳', '杭州', '鄂州', '北京'],
    subsidiaries: [],
    reportSource: '顺丰控股年报及民航公开资料',
    note: '中国机队规模最大的全货运航空公司，运营 B747F/B767F/B757F/B737F',
    isFreighter: true,
    defaultSpecIds: ['b777f'],
  },
  {
    code: 'CF',
    icao: 'CYZ',
    name: '中国邮政航空有限责任公司',
    shortName: '中国邮政航空',
    group: '全货运航司',
    hq: '南京禄口 (NKG)',
    branches: ['北京', '上海', '广州', '武汉'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及中国邮政公开资料',
    note: '中国邮政速递专属全货运航司，运营 B737F/B757F/B777F 机队',
    isFreighter: true,
    defaultSpecIds: ['b777f'],
  },
  {
    code: 'CK',
    icao: 'CKK',
    name: '中国货运航空有限公司',
    shortName: '中国货运航空',
    group: '全货运航司',
    hq: '上海浦东 (PVG)',
    branches: ['上海虹桥', '深圳'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及东航物流年报',
    note: '东航物流核心全货运承运人，运营 B777F 远程洲际货机',
    isFreighter: true,
    defaultSpecIds: ['b777f'],
  },
  {
    code: 'CAO',
    icao: 'CAO',
    name: '中国国际货运航空股份有限公司',
    shortName: '中国国际货运航空',
    group: '全货运航司',
    hq: '北京首都 (PEK)',
    branches: ['上海浦东', '成都', '杭州'],
    subsidiaries: [],
    reportSource: 'OpenSky 静态库及国货航公开资料',
    note: '中航集团旗下全货运上市航司，运营 B777F/B747F/A330F 货机',
    isFreighter: true,
    defaultSpecIds: ['b777f'],
  },
  {
    code: 'YG',
    icao: 'HYT',
    name: '杭州圆通货运航空有限公司',
    shortName: '圆通航空',
    group: '全货运航司',
    hq: '杭州萧山 / 嘉兴南湖',
    branches: ['杭州', '嘉兴', '昆明'],
    subsidiaries: [],
    reportSource: '圆通速递公开资料整理（OpenSky 静态库暂未匹配）',
    note: '圆通速递旗下全货运航司，运营 B757F/B767F/ARJ21F 货机',
    isFreighter: true,
    defaultSpecIds: ['b777f'],
  },
  {
    code: 'HT',
    icao: 'CTQ',
    name: '天津货运航空有限公司',
    shortName: '天津货运航空',
    group: '全货运航司',
    hq: '天津滨海 (TSN)',
    branches: ['郑州', '南宁'],
    subsidiaries: [],
    reportSource: '海航系货运公开资料整理（OpenSky 静态库暂未匹配）',
    note: '海航系全货运航司，运营 B737F 货运机队',
    isFreighter: true,
    defaultSpecIds: [],
  },
  {
    code: 'I9',
    icao: 'CJT',
    name: '中州航空有限责任公司',
    shortName: '中州航空',
    group: '全货运航司',
    hq: '海口美兰 / 郑州新郑',
    branches: ['深圳', '郑州'],
    subsidiaries: [],
    reportSource: '民航货运公开资料整理（OpenSky 静态库暂未匹配）',
    note: '专注国内与东南亚快件干线的全货运航司，运营 B737F/B777F',
    isFreighter: true,
    defaultSpecIds: ['b777f'],
  },
];

const recordsByAirline = new Map<string, OpenSkyRecord[]>();
for (const rec of openskyFleetRaw as OpenSkyRecord[]) {
  const list = recordsByAirline.get(rec.airline_code) ?? [];
  list.push(rec);
  recordsByAirline.set(rec.airline_code, list);
}

function toManufacturer(raw: string | null): Manufacturer {
  const s = (raw ?? '').toLowerCase();
  if (s.includes('airbus')) return 'Airbus';
  if (s.includes('boeing')) return 'Boeing';
  if (s.includes('comac')) return 'COMAC';
  if (s.includes('bombardier')) return 'Bombardier';
  return 'Boeing';
}

export function buildExtraAirlineDataset(meta: ExtraAirlineMeta): AirlineDataset {
  const records = recordsByAirline.get(meta.code) ?? [];
  const total = records.length;

  const byMfr = new Map<Manufacturer, number>();
  const specSet = new Set<string>(meta.defaultSpecIds);
  for (const r of records) {
    const mfr = toManufacturer(r.manufacturer);
    byMfr.set(mfr, (byMfr.get(mfr) ?? 0) + 1);
    if (r.variant_id) specSet.add(r.variant_id);
  }

  const families: FleetFamilySummary[] = Array.from(byMfr.entries()).map(([mfr, count]) => {
    const category: AircraftCategory = meta.isFreighter ? '全货机' : '窄体客机';
    return {
      id: `${meta.code.toLowerCase()}-${mfr.toLowerCase()}`,
      familyName: `${mfr} OpenSky 在册机型`,
      manufacturer: mfr,
      category,
      count2026H1: count,
      note: '来源于 OpenSky Network aircraftDatabase.csv 静态匹配统计',
      subModels: [],
    };
  });

  const tailSamples: TailSample[] = records.slice(0, 8).map((r) => ({
    registration: r.registration,
    queryReg: r.registration,
    model: r.variant_id ? r.variant_id.toUpperCase() : `${r.manufacturer ?? '未知'} 在册机型`,
    icaoCode: r.icao24,
    prefixRule: 'OpenSky 静态库实采',
    baseOrBranch: meta.hq,
    roleNote: r.msn ? `MSN ${r.msn} · ICAO24 ${r.icao24}` : `ICAO24 ${r.icao24}`,
  }));

  return {
    code: meta.code,
    icao: meta.icao,
    name: meta.name,
    shortName: meta.shortName,
    reportSource: meta.reportSource,
    cutoffDate: '2026-12-08',
    totalFleet2026H1: total,
    avgAgeYears: null,
    widebodyTotal: 0,
    freighterNote: meta.isFreighter
      ? `全货运航司（OpenSky 静态库匹配 ${total} 架）`
      : '客运为主，具体宽体/货机细目待接入官方年报',
    narrowAndRegionalTotal: meta.isFreighter ? 0 : total,
    comacTotal: 0,
    comacNote: meta.code === 'EU' ? '国产 C909 (ARJ21) 全球首家商业运营商' : '待接入官方披露明细',
    otherNote:
      total > 0
        ? `当前展示 OpenSky 静态库匹配到的 ${total} 架在册飞机；财务与完整机队年报口径待进一步接入。`
        : 'OpenSky 静态库暂未匹配到该航司 operatoricao 记录，已保留航司档案与实时雷达检索入口。',
    families,
    tailSamples,
    network: {
      hubs: [meta.hq],
      branches: meta.branches,
      subsidiaries: meta.subsidiaries,
    },
    activeSpecIds: Array.from(specSet),
  };
}

export function buildExtraAirlineBenchmarks(): AirlineBenchmark[] {
  return EXTRA_DOMESTIC_AIRLINES.map((meta) => {
    const records = recordsByAirline.get(meta.code) ?? [];
    return {
      code: meta.code,
      name: meta.name,
      shortName: meta.shortName,
      fleet2026H1: records.length,
      avgAgeYears: null,
      reportPeriod: records.length > 0 ? 'OpenSky 静态库' : '待接入',
      note: meta.note,
      group: meta.group,
    };
  });
}
