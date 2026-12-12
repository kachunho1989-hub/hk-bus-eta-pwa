// Unified Hong Kong Real-Time Bus API Client
// Supports KMB / LWB (data.etabus.gov.hk), Citybus CTB & NLB (rt.data.gov.hk)

const KMB_BASE = 'https://data.etabus.gov.hk/v1/transport/kmb';
const CTB_BASE = 'https://rt.data.gov.hk/v2/transport/citybus';
const NLB_BASE = 'https://rt.data.gov.hk/v2/transport/nlb';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours for static route/stop metadata
const LWB_REGEX = /^(A3|A4|E3|E4|S1|S64|S65|N30|N31|N42|N64|NA3|NA4|R8|R33|R42|X3|X4)/i;

// Lightweight IndexedDB wrapper for caching large route & stop lists (works great on iOS Safari PWA)
const DB_NAME = 'hk_bus_eta_db';
const DB_STORE = 'cache';

function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

async function idbGet(key) {
  try {
    const db = await openDB();
    if (!db) return null;
    return await new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function idbSet(key, value) {
  try {
    const db = await openDB();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore storage quota errors
  }
}

export async function clearApiCache() {
  mem.routes = null;
  mem.kmbStops = null;
  mem.ctbStops.clear();
  try {
    const db = await openDB();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

const mem = {
  routes: null,
  kmbStops: null, // Map<stopId, { id, nameTc, nameEn, lat, lng }>
  ctbStops: new Map(), // Map<stopId, { id, nameTc, nameEn, lat, lng }>
};

async function fetchJSON(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// iOS Safari safe timestamp parser
export function parseHKTimestamp(str) {
  if (!str) return null;
  // NLB format: "2026-12-12 15:30:00" (HKT UTC+8)
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)) {
    const iso = str.replace(' ', 'T') + '+08:00';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatMinutes(date) {
  if (!date) return null;
  const diffMs = date.getTime() - Date.now();
  return Math.floor(diffMs / 60000);
}

export function formatClock(date) {
  if (!date) return '';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

// Route natural sort: numeric prefix ascending, then letter suffix
export function compareRoutes(a, b) {
  const rx = /^([A-Z]*)(\d+)([A-Z]*)$/i;
  const ma = a.route.match(rx);
  const mb = b.route.match(rx);
  if (ma && mb) {
    // Pure numeric routes first, then letter-prefixed
    if ((ma[1] === '') !== (mb[1] === '')) return ma[1] === '' ? -1 : 1;
    if (ma[1] !== mb[1]) return ma[1].localeCompare(mb[1]);
    const na = parseInt(ma[2], 10);
    const nb = parseInt(mb[2], 10);
    if (na !== nb) return na - nb;
    if (ma[3] !== mb[3]) return ma[3].localeCompare(mb[3]);
  }
  const cmp = a.route.localeCompare(b.route, undefined, { numeric: true });
  if (cmp !== 0) return cmp;
  const order = { KMB: 0, LWB: 1, CTB: 2, NLB: 3 };
  if (order[a.co] !== order[b.co]) return order[a.co] - order[b.co];
  if (a.bound !== b.bound) return a.bound === 'O' ? -1 : 1;
  return Number(a.serviceType || 1) - Number(b.serviceType || 1);
}

export async function loadAllRoutes(forceRefresh = false) {
  if (mem.routes && !forceRefresh) return mem.routes;

  if (!forceRefresh) {
    const cached = await idbGet('all_routes_v1');
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS && Array.isArray(cached.data) && cached.data.length > 0) {
      mem.routes = cached.data;
      return mem.routes;
    }
  }

  const [kmbRes, ctbRes, nlbRes] = await Promise.allSettled([
    fetchJSON(`${KMB_BASE}/route/`),
    fetchJSON(`${CTB_BASE}/route/CTB`),
    fetchJSON(`${NLB_BASE}/route.php?action=list`),
  ]);

  const list = [];

  // 1. KMB & LWB
  if (kmbRes.status === 'fulfilled' && Array.isArray(kmbRes.value?.data)) {
    for (const r of kmbRes.value.data) {
      const isLwb = LWB_REGEX.test(r.route);
      list.push({
        id: `KMB:${r.route}:${r.bound}:${r.service_type}`,
        co: isLwb ? 'LWB' : 'KMB',
        apiCo: 'KMB',
        route: r.route,
        bound: r.bound, // 'O' or 'I'
        serviceType: String(r.service_type || '1'),
        routeId: null,
        origTc: r.orig_tc || '',
        origEn: r.orig_en || '',
        destTc: r.dest_tc || '',
        destEn: r.dest_en || '',
        special: String(r.service_type) !== '1',
      });
    }
  }

  // 2. Citybus (CTB) - generate outbound & inbound entries
  if (ctbRes.status === 'fulfilled' && Array.isArray(ctbRes.value?.data)) {
    for (const r of ctbRes.value.data) {
      list.push({
        id: `CTB:${r.route}:O`,
        co: 'CTB',
        apiCo: 'CTB',
        route: r.route,
        bound: 'O',
        serviceType: '1',
        routeId: null,
        origTc: r.orig_tc || '',
        origEn: r.orig_en || '',
        destTc: r.dest_tc || '',
        destEn: r.dest_en || '',
        special: false,
      });
      list.push({
        id: `CTB:${r.route}:I`,
        co: 'CTB',
        apiCo: 'CTB',
        route: r.route,
        bound: 'I',
        serviceType: '1',
        routeId: null,
        origTc: r.dest_tc || '',
        origEn: r.dest_en || '',
        destTc: r.orig_tc || '',
        destEn: r.orig_en || '',
        special: false,
      });
    }
  }

  // 3. NLB (嶼巴)
  if (nlbRes.status === 'fulfilled' && Array.isArray(nlbRes.value?.routes)) {
    for (const r of nlbRes.value.routes) {
      const [origTc, destTc] = (r.routeName_c || '').split(/\s*>\s*/);
      const [origEn, destEn] = (r.routeName_e || '').split(/\s*>\s*/);
      list.push({
        id: `NLB:${r.routeId}`,
        co: 'NLB',
        apiCo: 'NLB',
        route: String(r.routeNo),
        bound: 'O',
        serviceType: '1',
        routeId: String(r.routeId),
        origTc: (origTc || r.routeName_c || '').trim(),
        origEn: (origEn || r.routeName_e || '').trim(),
        destTc: (destTc || r.routeName_c || '').trim(),
        destEn: (destEn || r.routeName_e || '').trim(),
        special: Boolean(r.specialRoute),
      });
    }
  }

  list.sort(compareRoutes);
  if (list.length > 0) {
    mem.routes = list;
    await idbSet('all_routes_v1', { ts: Date.now(), data: list });
  }
  return list;
}

export async function loadKmbStopMap(forceRefresh = false) {
  if (mem.kmbStops && !forceRefresh) return mem.kmbStops;

  if (!forceRefresh) {
    const cached = await idbGet('kmb_stops_v1');
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS && Array.isArray(cached.data)) {
      const map = new Map();
      for (const s of cached.data) map.set(s.id, s);
      mem.kmbStops = map;
      return map;
    }
  }

  const res = await fetchJSON(`${KMB_BASE}/stop`, 20000);
  const stops = (res?.data || []).map((s) => ({
    id: s.stop,
    nameTc: s.name_tc || '',
    nameEn: s.name_en || '',
    lat: parseFloat(s.lat),
    lng: parseFloat(s.long),
  }));

  const map = new Map();
  for (const s of stops) map.set(s.id, s);
  mem.kmbStops = map;
  await idbSet('kmb_stops_v1', { ts: Date.now(), data: stops });
  return map;
}

async function getCtbStopInfo(stopId) {
  if (mem.ctbStops.has(stopId)) return mem.ctbStops.get(stopId);

  const cached = await idbGet(`ctb_stop_${stopId}`);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    mem.ctbStops.set(stopId, cached.data);
    return cached.data;
  }

  try {
    const res = await fetchJSON(`${CTB_BASE}/stop/${stopId}`);
    const d = res?.data;
    if (!d) return { id: stopId, nameTc: stopId, nameEn: stopId, lat: NaN, lng: NaN };
    const info = {
      id: d.stop || stopId,
      nameTc: d.name_tc || stopId,
      nameEn: d.name_en || stopId,
      lat: parseFloat(d.lat),
      lng: parseFloat(d.long),
    };
    mem.ctbStops.set(stopId, info);
    idbSet(`ctb_stop_${stopId}`, { ts: Date.now(), data: info });
    return info;
  } catch {
    return { id: stopId, nameTc: stopId, nameEn: stopId, lat: NaN, lng: NaN };
  }
}

async function mapWithConcurrency(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await fn(items[current], current);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export async function getRouteStops(routeObj) {
  if (routeObj.apiCo === 'KMB') {
    const dir = routeObj.bound === 'O' ? 'outbound' : 'inbound';
    const [stopMap, rsRes] = await Promise.all([
      loadKmbStopMap(),
      fetchJSON(`${KMB_BASE}/route-stop/${encodeURIComponent(routeObj.route)}/${dir}/${encodeURIComponent(routeObj.serviceType || '1')}`),
    ]);
    const list = (rsRes?.data || []).sort((a, b) => Number(a.seq) - Number(b.seq));
    return list.map((item) => {
      const info = stopMap.get(item.stop) || { id: item.stop, nameTc: item.stop, nameEn: item.stop, lat: NaN, lng: NaN };
      return {
        seq: Number(item.seq),
        stopId: item.stop,
        nameTc: info.nameTc,
        nameEn: info.nameEn,
        lat: info.lat,
        lng: info.lng,
        fare: null,
      };
    });
  }

  if (routeObj.apiCo === 'CTB') {
    const dir = routeObj.bound === 'O' ? 'outbound' : 'inbound';
    const rsRes = await fetchJSON(`${CTB_BASE}/route-stop/CTB/${encodeURIComponent(routeObj.route)}/${dir}`);
    const list = (rsRes?.data || []).sort((a, b) => Number(a.seq) - Number(b.seq));
    const infos = await mapWithConcurrency(list, 8, (item) => getCtbStopInfo(item.stop));
    return list.map((item, i) => ({
      seq: Number(item.seq),
      stopId: item.stop,
      nameTc: infos[i].nameTc,
      nameEn: infos[i].nameEn,
      lat: infos[i].lat,
      lng: infos[i].lng,
      fare: null,
    }));
  }

  if (routeObj.apiCo === 'NLB') {
    const res = await fetchJSON(`${NLB_BASE}/stop.php?action=list&routeId=${encodeURIComponent(routeObj.routeId)}`);
    const stops = res?.stops || [];
    return stops.map((s, idx) => ({
      seq: idx + 1,
      stopId: String(s.stopId),
      nameTc: s.stopName_c || '',
      nameEn: s.stopName_e || '',
      locationTc: s.stopLocation_c || '',
      locationEn: s.stopLocation_e || '',
      lat: parseFloat(s.latitude),
      lng: parseFloat(s.longitude),
      fare: s.fare ? `$${s.fare}` : null,
      fareHoliday: s.fareHoliday ? `$${s.fareHoliday}` : null,
    }));
  }

  return [];
}

// Fetch ALL stops' ETAs for a KMB route in a single API call!
export async function getKmbRouteAllETAs(routeObj) {
  if (routeObj.apiCo !== 'KMB') return null;
  const res = await fetchJSON(`${KMB_BASE}/route-eta/${encodeURIComponent(routeObj.route)}/${encodeURIComponent(routeObj.serviceType || '1')}`);
  const bySeq = new Map();
  for (const item of res?.data || []) {
    if (item.dir !== routeObj.bound) continue;
    const seq = Number(item.seq);
    if (!bySeq.has(seq)) bySeq.set(seq, []);
    bySeq.get(seq).push({
      etaDate: parseHKTimestamp(item.eta),
      rmkTc: item.rmk_tc || '',
      rmkEn: item.rmk_en || '',
      destTc: item.dest_tc || '',
      destEn: item.dest_en || '',
      etaSeq: item.eta_seq,
      scheduled: (item.rmk_tc || '').includes('原定') || (item.rmk_en || '').toLowerCase().includes('scheduled'),
      wheelChair: false,
    });
  }
  for (const arr of bySeq.values()) {
    arr.sort((a, b) => (a.etaSeq || 0) - (b.etaSeq || 0));
  }
  return bySeq;
}

// Fetch ETA for a single route + stop
export async function getStopETA(routeObj, stopId, seq = null, lang = 'tc') {
  if (routeObj.apiCo === 'KMB') {
    const res = await fetchJSON(
      `${KMB_BASE}/eta/${encodeURIComponent(stopId)}/${encodeURIComponent(routeObj.route)}/${encodeURIComponent(routeObj.serviceType || '1')}`
    );
    let items = (res?.data || []).filter((item) => item.dir === routeObj.bound);
    if (seq !== null) {
      const exactSeq = items.filter((item) => Number(item.seq) === Number(seq));
      if (exactSeq.length > 0) items = exactSeq;
    }
    return items
      .sort((a, b) => (a.eta_seq || 0) - (b.eta_seq || 0))
      .slice(0, 3)
      .map((item) => ({
        etaDate: parseHKTimestamp(item.eta),
        rmkTc: item.rmk_tc || '',
        rmkEn: item.rmk_en || '',
        destTc: item.dest_tc || routeObj.destTc,
        destEn: item.dest_en || routeObj.destEn,
        scheduled: (item.rmk_tc || '').includes('原定') || (item.rmk_en || '').toLowerCase().includes('scheduled'),
        wheelChair: false,
      }));
  }

  if (routeObj.apiCo === 'CTB') {
    const res = await fetchJSON(
      `${CTB_BASE}/eta/CTB/${encodeURIComponent(stopId)}/${encodeURIComponent(routeObj.route)}`
    );
    let items = (res?.data || []).filter((item) => item.dir === routeObj.bound);
    if (seq !== null) {
      const exactSeq = items.filter((item) => Number(item.seq) === Number(seq));
      if (exactSeq.length > 0) items = exactSeq;
    }
    return items
      .sort((a, b) => (a.eta_seq || 0) - (b.eta_seq || 0))
      .slice(0, 3)
      .map((item) => ({
        etaDate: parseHKTimestamp(item.eta),
        rmkTc: item.rmk_tc || '',
        rmkEn: item.rmk_en || '',
        destTc: item.dest_tc || routeObj.destTc,
        destEn: item.dest_en || routeObj.destEn,
        scheduled: (item.rmk_tc || '').includes('預定') || (item.rmk_en || '').toLowerCase().includes('scheduled'),
        wheelChair: false,
      }));
  }

  if (routeObj.apiCo === 'NLB') {
    const nlbLang = lang === 'en' ? 'en' : 'zh';
    const res = await fetchJSON(
      `${NLB_BASE}/stop.php?action=estimatedArrivals&routeId=${encodeURIComponent(routeObj.routeId)}&stopId=${encodeURIComponent(stopId)}&language=${nlbLang}`
    );
    const items = res?.estimatedArrivals || [];
    return items.slice(0, 3).map((item) => {
      const remarks = [];
      if (item.routeVariantName) remarks.push(item.routeVariantName);
      if (item.noGPS === 1) remarks.push(lang === 'en' ? 'Scheduled' : '預定班次');
      else if (item.departed === 0) remarks.push(lang === 'en' ? 'Not departed' : '未開出');
      return {
        etaDate: parseHKTimestamp(item.estimatedArrivalTime),
        rmkTc: remarks.join(' · '),
        rmkEn: remarks.join(' · '),
        destTc: routeObj.destTc,
        destEn: routeObj.destEn,
        scheduled: item.noGPS === 1,
        wheelChair: item.wheelChair === 1,
      };
    });
  }

  return [];
}

// Haversine distance in metres
export function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export async function getNearbyKmbStops(lat, lng, radiusMeters = 450, limit = 15) {
  const stopMap = await loadKmbStopMap();
  const nearby = [];
  for (const s of stopMap.values()) {
    if (Number.isNaN(s.lat) || Number.isNaN(s.lng)) continue;
    // Fast bounding box pre-filter (~0.006 deg ~ 650m)
    if (Math.abs(s.lat - lat) > 0.008 || Math.abs(s.lng - lng) > 0.008) continue;
    const dist = haversineMeters(lat, lng, s.lat, s.lng);
    if (dist <= radiusMeters) {
      nearby.push({ ...s, dist });
    }
  }
  nearby.sort((a, b) => a.dist - b.dist);
  return nearby.slice(0, limit);
}

export async function getKmbStopAllETAs(stopId) {
  const res = await fetchJSON(`${KMB_BASE}/stop-eta/${encodeURIComponent(stopId)}`);
  const grouped = new Map();
  for (const item of res?.data || []) {
    const key = `${item.route}:${item.dir}:${item.service_type}`;
    if (!grouped.has(key)) {
      grouped.set(key, {
        co: LWB_REGEX.test(item.route) ? 'LWB' : 'KMB',
        apiCo: 'KMB',
        route: item.route,
        bound: item.dir,
        serviceType: String(item.service_type || '1'),
        destTc: item.dest_tc || '',
        destEn: item.dest_en || '',
        seq: Number(item.seq),
        etas: [],
      });
    }
    grouped.get(key).etas.push({
      etaDate: parseHKTimestamp(item.eta),
      rmkTc: item.rmk_tc || '',
      rmkEn: item.rmk_en || '',
      etaSeq: item.eta_seq,
      scheduled: (item.rmk_tc || '').includes('原定'),
    });
  }
  const result = Array.from(grouped.values()).map((g) => {
    g.etas.sort((a, b) => (a.etaSeq || 0) - (b.etaSeq || 0));
    g.etas = g.etas.slice(0, 3);
    return g;
  });
  result.sort(compareRoutes);
  return result;
}
