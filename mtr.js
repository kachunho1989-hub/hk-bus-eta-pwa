// Hong Kong MTR Real-Time Delay & Next Train API Client
// Official DATA.GOV.HK MTR Open Data API + Transport Department Special Traffic News

const MTR_SCHEDULE_URL = 'https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php';
const TD_NEWS_XML_URL = 'https://resource.data.one.gov.hk/td/tc/specialtrafficnews.xml';

export const MTR_STATIONS = {
  // Tsuen Wan Line / Island Line / Kwun Tong Line / etc.
  CEN: { tc: '中環', en: 'Central' },
  ADM: { tc: '金鐘', en: 'Admiralty' },
  TST: { tc: '尖沙咀', en: 'Tsim Sha Tsui' },
  JOR: { tc: '佐敦', en: 'Jordan' },
  YMT: { tc: '油麻地', en: 'Yau Ma Tei' },
  MOK: { tc: '旺角', en: 'Mong Kok' },
  PRE: { tc: '太子', en: 'Prince Edward' },
  SSP: { tc: '深水埗', en: 'Sham Shui Po' },
  CSW: { tc: '長沙灣', en: 'Cheung Sha Wan' },
  LCK: { tc: '荔枝角', en: 'Lai Chi Kok' },
  MEF: { tc: '美孚', en: 'Mei Foo' },
  LAK: { tc: '荔景', en: 'Lai King' },
  KWF: { tc: '葵芳', en: 'Kwai Fong' },
  KWH: { tc: '葵興', en: 'Kwai Hing' },
  TWH: { tc: '大窩口', en: 'Tai Wo Hau' },
  TSW: { tc: '荃灣', en: 'Tsuen Wan' },

  WHA: { tc: '黃埔', en: 'Whampoa' },
  HOM: { tc: '何文田', en: 'Ho Man Tin' },
  SKM: { tc: '石硤尾', en: 'Shek Kip Mei' },
  KOT: { tc: '九龍塘', en: 'Kowloon Tong' },
  LOF: { tc: '樂富', en: 'Lok Fu' },
  WTS: { tc: '黃大仙', en: 'Wong Tai Sin' },
  DIH: { tc: '鑽石山', en: 'Diamond Hill' },
  CHH: { tc: '彩虹', en: 'Choi Hung' },
  KOB: { tc: '九龍灣', en: 'Kowloon Bay' },
  NTK: { tc: '牛頭角', en: 'Ngau Tau Kok' },
  KWT: { tc: '觀塘', en: 'Kwun Tong' },
  LAT: { tc: '藍田', en: 'Lam Tin' },
  YAT: { tc: '油塘', en: 'Yau Tong' },
  TIK: { tc: '調景嶺', en: 'Tiu Keng Leng' },

  KET: { tc: '堅尼地城', en: 'Kennedy Town' },
  HKU: { tc: '香港大學', en: 'HKU' },
  SYP: { tc: '西營盤', en: 'Sai Ying Pun' },
  SHW: { tc: '上環', en: 'Sheung Wan' },
  WAC: { tc: '灣仔', en: 'Wan Chai' },
  CAB: { tc: '銅鑼灣', en: 'Causeway Bay' },
  TIH: { tc: '天后', en: 'Tin Hau' },
  FOH: { tc: '炮台山', en: 'Fortress Hill' },
  NOP: { tc: '北角', en: 'North Point' },
  QUB: { tc: '鰂魚涌', en: 'Quarry Bay' },
  TAK: { tc: '太古', en: 'Tai Koo' },
  SWH: { tc: '西灣河', en: 'Sai Wan Ho' },
  SKW: { tc: '筲箕灣', en: 'Shau Kei Wan' },
  HFC: { tc: '杏花邨', en: 'Heng Fa Chuen' },
  CHW: { tc: '柴灣', en: 'Chai Wan' },

  OCP: { tc: '海洋公園', en: 'Ocean Park' },
  WCH: { tc: '黃竹坑', en: 'Wong Chuk Hang' },
  LET: { tc: '利東', en: 'Lei Tung' },
  SOH: { tc: '海怡半島', en: 'South Horizons' },

  TKO: { tc: '將軍澳', en: 'Tseung Kwan O' },
  LHP: { tc: '康城', en: 'LOHAS Park' },
  HAH: { tc: '坑口', en: 'Hang Hau' },
  POA: { tc: '寶琳', en: 'Po Lam' },

  HOK: { tc: '香港', en: 'Hong Kong' },
  KOW: { tc: '九龍', en: 'Kowloon' },
  OLY: { tc: '奧運', en: 'Olympic' },
  NAC: { tc: '南昌', en: 'Nam Cheong' },
  TSY: { tc: '青衣', en: 'Tsing Yi' },
  SUN: { tc: '欣澳', en: 'Sunny Bay' },
  TUC: { tc: '東涌', en: 'Tung Chung' },

  EXC: { tc: '會展', en: 'Exhibition Centre' },
  HUH: { tc: '紅磡', en: 'Hung Hom' },
  MKK: { tc: '旺角東', en: 'Mong Kok East' },
  TAW: { tc: '大圍', en: 'Tai Wai' },
  SHT: { tc: '沙田', en: 'Sha Tin' },
  FOT: { tc: '火炭', en: 'Fo Tan' },
  RAC: { tc: '馬場', en: 'Racecourse' },
  UNI: { tc: '大學', en: 'University' },
  TAP: { tc: '大埔墟', en: 'Tai Po Market' },
  TWO: { tc: '太和', en: 'Tai Wo' },
  FAN: { tc: '粉嶺', en: 'Fanling' },
  SHS: { tc: '上水', en: 'Sheung Shui' },
  LOW: { tc: '羅湖', en: 'Lo Wu' },
  LMC: { tc: '落馬洲', en: 'Lok Ma Chau' },

  WKS: { tc: '烏溪沙', en: 'Wu Kai Sha' },
  MOS: { tc: '馬鞍山', en: 'Ma On Shan' },
  HEO: { tc: '恆安', en: 'Heng On' },
  TSH: { tc: '大水坑', en: 'Tai Shui Hang' },
  SHM: { tc: '石門', en: 'Shek Mun' },
  CIO: { tc: '第一城', en: 'City One' },
  STW: { tc: '沙田圍', en: 'Sha Tin Wai' },
  CKT: { tc: '車公廟', en: 'Che Kung Temple' },
  HIK: { tc: '顯徑', en: 'Hin Keng' },
  KAT: { tc: '啟德', en: 'Kai Tak' },
  SUW: { tc: '宋皇臺', en: 'Sung Wong Toi' },
  TKW: { tc: '土瓜灣', en: 'To Kwa Wan' },
  ETS: { tc: '尖東', en: 'East Tsim Sha Tsui' },
  AUS: { tc: '柯士甸', en: 'Austin' },
  TWW: { tc: '荃灣西', en: 'Tsuen Wan West' },
  KSR: { tc: '錦上路', en: 'Kam Sheung Road' },
  YUL: { tc: '元朗', en: 'Yuen Long' },
  LOP: { tc: '朗屏', en: 'Long Ping' },
  TIS: { tc: '天水圍', en: 'Tin Shui Wai' },
  SIH: { tc: '兆康', en: 'Siu Hong' },
  TUM: { tc: '屯門', en: 'Tuen Mun' },

  AIR: { tc: '機場', en: 'Airport' },
  AWE: { tc: '博覽館', en: 'AsiaWorld-Expo' },
  DIS: { tc: '迪士尼', en: 'Disneyland Resort' },
};

export const MTR_LINES = [
  {
    code: 'TWL',
    nameTc: '荃灣綫',
    nameEn: 'Tsuen Wan Line',
    color: '#E2231A',
    fg: '#FFFFFF',
    terminiTc: '中環 ↔ 荃灣',
    terminiEn: 'Central ↔ Tsuen Wan',
    probeSta: 'MOK',
    stations: ['CEN', 'ADM', 'TST', 'JOR', 'YMT', 'MOK', 'PRE', 'SSP', 'CSW', 'LCK', 'MEF', 'LAK', 'KWF', 'KWH', 'TWH', 'TSW'],
    altBuses: ['1A', '2', '6', '30X', '234X', '905'],
  },
  {
    code: 'KTL',
    nameTc: '觀塘綫',
    nameEn: 'Kwun Tong Line',
    color: '#00AB4E',
    fg: '#FFFFFF',
    terminiTc: '黃埔 ↔ 調景嶺',
    terminiEn: 'Whampoa ↔ Tiu Keng Leng',
    probeSta: 'MOK',
    stations: ['WHA', 'HOM', 'YMT', 'MOK', 'PRE', 'SKM', 'KOT', 'LOF', 'WTS', 'DIH', 'CHH', 'KOB', 'NTK', 'KWT', 'LAT', 'YAT', 'TIK'],
    altBuses: ['1A', '2A', '11B', '13X', '40', '215X'],
  },
  {
    code: 'ISL',
    nameTc: '港島綫',
    nameEn: 'Island Line',
    color: '#007DC5',
    fg: '#FFFFFF',
    terminiTc: '堅尼地城 ↔ 柴灣',
    terminiEn: 'Kennedy Town ↔ Chai Wan',
    probeSta: 'ADM',
    stations: ['KET', 'HKU', 'SYP', 'SHW', 'CEN', 'ADM', 'WAC', 'CAB', 'TIH', 'FOH', 'NOP', 'QUB', 'TAK', 'SWH', 'SKW', 'HFC', 'CHW'],
    altBuses: ['2', '8P', '10', '720', '788'],
  },
  {
    code: 'TML',
    nameTc: '屯馬綫',
    nameEn: 'Tuen Ma Line',
    color: '#9A3B26',
    fg: '#FFFFFF',
    terminiTc: '烏溪沙 ↔ 屯門',
    terminiEn: 'Wu Kai Sha ↔ Tuen Mun',
    probeSta: 'HUH',
    stations: ['WKS', 'MOS', 'HEO', 'TSH', 'SHM', 'CIO', 'STW', 'CKT', 'TAW', 'HIK', 'DIH', 'KAT', 'SUW', 'TKW', 'HOM', 'HUH', 'ETS', 'AUS', 'NAC', 'MEF', 'TWW', 'KSR', 'YUL', 'LOP', 'TIS', 'SIH', 'TUM'],
    altBuses: ['58M', '60X', '85X', '260X', '268X', '269D'],
  },
  {
    code: 'EAL',
    nameTc: '東鐵綫',
    nameEn: 'East Rail Line',
    color: '#53B7E8',
    fg: '#0B2545',
    terminiTc: '金鐘 ↔ 羅湖／落馬洲',
    terminiEn: 'Admiralty ↔ Lo Wu / Lok Ma Chau',
    probeSta: 'MKK',
    stations: ['ADM', 'EXC', 'HUH', 'MKK', 'KOT', 'TAW', 'SHT', 'FOT', 'RAC', 'UNI', 'TAP', 'TWO', 'FAN', 'SHS', 'LOW', 'LMC'],
    altBuses: ['81', '87D', '89', '270A', '271'],
  },
  {
    code: 'TKL',
    nameTc: '將軍澳綫',
    nameEn: 'Tseung Kwan O Line',
    color: '#7D499D',
    fg: '#FFFFFF',
    terminiTc: '北角 ↔ 寶琳／康城',
    terminiEn: 'North Point ↔ Po Lam / LOHAS Park',
    probeSta: 'QUB',
    stations: ['NOP', 'QUB', 'YAT', 'TIK', 'TKO', 'LHP', 'HAH', 'POA'],
    altBuses: ['98D', '296D', '690', '796X'],
  },
  {
    code: 'TCL',
    nameTc: '東涌綫',
    nameEn: 'Tung Chung Line',
    color: '#F7943E',
    fg: '#0B2545',
    terminiTc: '香港 ↔ 東涌',
    terminiEn: 'Hong Kong ↔ Tung Chung',
    probeSta: 'HOK',
    stations: ['HOK', 'KOW', 'OLY', 'NAC', 'LAK', 'TSY', 'SUN', 'TUC'],
    altBuses: ['E21A', 'E31', '905', '914'],
  },
  {
    code: 'SIL',
    nameTc: '南港島綫',
    nameEn: 'South Island Line',
    color: '#BAC429',
    fg: '#0B2545',
    terminiTc: '金鐘 ↔ 海怡半島',
    terminiEn: 'Admiralty ↔ South Horizons',
    probeSta: 'ADM',
    stations: ['ADM', 'OCP', 'WCH', 'LET', 'SOH'],
    altBuses: ['70', '90', '97', '590'],
  },
  {
    code: 'AEL',
    nameTc: '機場快綫',
    nameEn: 'Airport Express',
    color: '#00888A',
    fg: '#FFFFFF',
    terminiTc: '香港 ↔ 博覽館',
    terminiEn: 'Hong Kong ↔ AsiaWorld-Expo',
    probeSta: 'HOK',
    stations: ['HOK', 'KOW', 'TSY', 'AIR', 'AWE'],
    altBuses: ['A11', 'A21', 'A22', 'A31'],
  },
  {
    code: 'DRL',
    nameTc: '迪士尼綫',
    nameEn: 'Disneyland Resort Line',
    color: '#F173AC',
    fg: '#FFFFFF',
    terminiTc: '欣澳 ↔ 迪士尼',
    terminiEn: 'Sunny Bay ↔ Disneyland Resort',
    probeSta: 'SUN',
    stations: ['SUN', 'DIS'],
    altBuses: ['R8'],
  },
];

export const MTR_LINE_MAP = new Map(MTR_LINES.map((l) => [l.code, l]));

export function getStationName(staCode, lang = 'tc') {
  const s = MTR_STATIONS[staCode];
  if (!s) return staCode;
  return lang === 'en' ? s.en : s.tc;
}

async function fetchWithTimeout(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchMtrSchedule(line, sta, lang = 'TC') {
  const url = `${MTR_SCHEDULE_URL}?line=${encodeURIComponent(line)}&sta=${encodeURIComponent(sta)}&lang=${lang === 'en' ? 'EN' : 'TC'}`;
  try {
    const res = await fetchWithTimeout(url, 12000);
    const json = await res.json();
    const key = `${line}-${sta}`;
    const staData = json?.data?.[key] || {};
    const status = Number(json?.status ?? 1);
    const isDelay = String(json?.isdelay || 'N').toUpperCase() === 'Y';
    const message = json?.message || '';
    const noticeUrl = json?.url || '';

    const normalizeTrains = (arr) => {
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((item) => item && item.valid !== 'N')
        .slice(0, 4)
        .map((item) => ({
          seq: item.seq,
          dest: item.dest,
          plat: item.plat || '',
          time: item.time || '',
          ttnt: item.ttnt !== undefined && item.ttnt !== '' ? Number(item.ttnt) : null,
          timetype: item.timetype || '',
          route: item.route || '',
        }));
    };

    return {
      line,
      sta,
      status, // 1 = normal/delay, 0 = special incident/suspended
      isDelay, // true when isdelay === 'Y'
      message,
      noticeUrl,
      currTime: json?.curr_time || staData?.curr_time || '',
      sysTime: json?.sys_time || staData?.sys_time || '',
      up: normalizeTrains(staData.UP),
      down: normalizeTrains(staData.DOWN),
      error: null,
    };
  } catch (err) {
    return {
      line,
      sta,
      status: -1,
      isDelay: false,
      message: '',
      noticeUrl: '',
      currTime: '',
      sysTime: '',
      up: [],
      down: [],
      error: err?.message || 'Network error',
    };
  }
}

export async function scanAllMtrLines(lang = 'tc', preferredStations = new Map()) {
  const results = await Promise.all(
    MTR_LINES.map((lineObj) => {
      const sta = preferredStations.get(lineObj.code) || lineObj.probeSta;
      return fetchMtrSchedule(lineObj.code, sta, lang);
    })
  );

  const byLine = new Map();
  const delayedLines = [];
  const disruptedLines = [];
  const errorLines = [];

  for (const r of results) {
    byLine.set(r.line, r);
    if (r.status === 0) {
      disruptedLines.push(r.line);
    } else if (r.status === -1) {
      errorLines.push(r.line);
    } else if (r.isDelay) {
      delayedLines.push(r.line);
    }
  }

  return {
    byLine,
    delayedLines,
    disruptedLines,
    errorLines,
    hasAlert: delayedLines.length > 0 || disruptedLines.length > 0,
    checkedAt: new Date(),
  };
}

const MTR_NEWS_REGEX = /港鐵|地鐵|輕鐵|高鐵|列車|荃灣綫|觀塘綫|港島綫|南港島綫|將軍澳綫|東涌綫|東鐵綫|屯馬綫|機場快綫|迪士尼綫|港鐵接駁巴士|\bMTR\b|Light Rail|High Speed Rail|Tsuen Wan Line|Kwun Tong Line|Island Line|East Rail|Tuen Ma|Tseung Kwan O|Tung Chung|Airport Express|South Island|Disneyland Resort Line/i;

export async function fetchSpecialTrafficNews() {
  try {
    const res = await fetchWithTimeout(TD_NEWS_XML_URL, 12000);
    const xmlText = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'application/xml');
    const nodes = Array.from(doc.getElementsByTagName('message'));

    const items = nodes
      .map((node) => {
        const getText = (tag) => (node.getElementsByTagName(tag)[0]?.textContent || '').trim();
        const id = getText('msgID');
        const tc = getText('ChinText') || getText('ChinShort');
        const en = getText('EngText') || getText('EngShort');
        const refDate = getText('ReferenceDate');
        const currentStatus = getText('CurrentStatus');
        const combined = `${tc} ${en}`;
        return {
          id,
          tc,
          en,
          refDate,
          currentStatus,
          isMtr: MTR_NEWS_REGEX.test(combined),
        };
      })
      .filter((item) => item.tc || item.en);

    // Put MTR-related notices first
    items.sort((a, b) => Number(b.isMtr) - Number(a.isMtr));
    return items;
  } catch {
    return [];
  }
}
