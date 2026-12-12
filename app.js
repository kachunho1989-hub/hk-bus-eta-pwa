import {
  loadAllRoutes,
  getRouteStops,
  getKmbRouteAllETAs,
  getStopETA,
  getNearbyKmbStops,
  getKmbStopAllETAs,
  clearApiCache,
  formatMinutes,
  formatClock,
} from './api.js';

// ============================================================================
// Constants & I18N
// ============================================================================
const STORAGE_KEYS = {
  BOOKMARKS: 'hkbus_bookmarks_v1',
  RECENT: 'hkbus_recent_v1',
  SETTINGS: 'hkbus_settings_v1',
};

const CO_LABELS = {
  tc: { KMB: '九巴', LWB: '龍運', CTB: '城巴', NLB: '嶼巴' },
  en: { KMB: 'KMB', LWB: 'LWB', CTB: 'CTB', NLB: 'NLB' },
};

const POPULAR_ROUTES = [
  { apiCo: 'KMB', route: '1A', bound: 'O', labelTc: '尖沙咀碼頭', labelEn: 'Star Ferry', co: 'KMB' },
  { apiCo: 'KMB', route: '968', bound: 'O', labelTc: '銅鑼灣', labelEn: 'Causeway Bay', co: 'KMB' },
  { apiCo: 'CTB', route: 'A21', bound: 'O', labelTc: '機場', labelEn: 'Airport', co: 'CTB' },
  { apiCo: 'CTB', route: '720', bound: 'O', labelTc: '中環', labelEn: 'Central', co: 'CTB' },
  { apiCo: 'KMB', route: 'A31', bound: 'O', labelTc: '機場', labelEn: 'Airport', co: 'LWB' },
  { apiCo: 'NLB', route: '1', bound: 'O', labelTc: '大澳', labelEn: 'Tai O', co: 'NLB' },
];

const I18N = {
  tc: {
    appTitle: '香港巴士即時',
    appSubtitle: '九巴・龍運・城巴・嶼巴',
    tabBookmarks: '常用',
    tabSearch: '搜尋',
    tabNearby: '附近',
    tabSettings: '設定',
    installTitle: '加入 iPhone 主畫面',
    installDesc: '按下方「分享」按鈕，選擇「加入主畫面」，即可像原生 App 一樣全螢幕使用。',
    noBookmarksTitle: '未有常用車站',
    noBookmarksDesc: '搜尋路線並在車站旁按 ★ 收藏，以後一打開即可即時睇到下班車時間。',
    goSearch: '立即搜尋路線',
    popularRoutes: '熱門路線快速試用',
    searchPlaceholder: '輸入路線號碼或目的地（如 1A、968、中環）',
    recentSearches: '最近搜尋',
    clear: '清除',
    nearbyHint: '顯示你附近 450 米內九巴／龍運車站及實時到站班次',
    locateMe: '重新定位',
    displaySettings: '顯示與更新',
    language: '語言 Language',
    theme: '外觀主題',
    autoRefresh: '自動更新',
    dataCache: '路線資料庫',
    cachedRoutes: '已載入路線',
    refreshDb: '重新下載',
    iphoneGuideTitle: 'iPhone 安裝教學',
    flipDir: '調轉方向',
    to: '往',
    from: '由',
    arriving: '即將到達',
    min: '分鐘',
    noEta: '暫無班次資料',
    scheduled: '預定班次',
    live: '實時',
    wheelchair: '輪椅',
    special: '特別班',
    normalService: '正常班次',
    loadingRoutes: '正在載入九巴、城巴及嶼巴路線資料...',
    loadingStops: '正在載入車站...',
    loadingEta: '更新中...',
    addedBookmark: '已加入常用車站',
    removedBookmark: '已移除常用車站',
    noOppositeDir: '此路線為循環線或單向路線',
    cacheCleared: '已重新載入最新路線資料',
    locating: '正在取得 GPS 位置...',
    geoDenied: '未能取得位置權限，請在 iPhone 設定允許 Safari 定位。',
    geoEmpty: '附近 450 米內未找到九巴／龍運車站',
    routesCount: (n) => `共 ${n} 條路線`,
    showingCount: (s, t) => `顯示 ${s} / ${t} 條路線`,
    noMatch: '找不到符合的路線',
    farePrefix: '車費',
  },
  en: {
    appTitle: 'HK Bus Live ETA',
    appSubtitle: 'KMB · LWB · Citybus · NLB',
    tabBookmarks: 'Saved',
    tabSearch: 'Search',
    tabNearby: 'Nearby',
    tabSettings: 'Settings',
    installTitle: 'Add to iPhone Home Screen',
    installDesc: 'Tap Share below and choose "Add to Home Screen" for a native full-screen app experience.',
    noBookmarksTitle: 'No Saved Stops Yet',
    noBookmarksDesc: 'Search a route and tap ★ next to your stop to see live arrival times instantly.',
    goSearch: 'Search Routes',
    popularRoutes: 'Popular Routes',
    searchPlaceholder: 'Route no. or destination (e.g. 1A, 968, Central)',
    recentSearches: 'Recent',
    clear: 'Clear',
    nearbyHint: 'KMB / LWB stops within 450m with real-time departures',
    locateMe: 'Locate',
    displaySettings: 'Display & Refresh',
    language: 'Language 語言',
    theme: 'Appearance',
    autoRefresh: 'Auto Refresh',
    dataCache: 'Route Database',
    cachedRoutes: 'Loaded Routes',
    refreshDb: 'Reload DB',
    iphoneGuideTitle: 'iPhone Install Guide',
    flipDir: 'Reverse',
    to: 'To',
    from: 'From',
    arriving: 'Arriving',
    min: 'min',
    noEta: 'No ETA available',
    scheduled: 'Scheduled',
    live: 'Live',
    wheelchair: 'Wheelchair',
    special: 'Special',
    normalService: 'Regular',
    loadingRoutes: 'Loading KMB, Citybus & NLB routes...',
    loadingStops: 'Loading stops...',
    loadingEta: 'Updating...',
    addedBookmark: 'Saved to bookmarks',
    removedBookmark: 'Removed from bookmarks',
    noOppositeDir: 'Circular or one-way route',
    cacheCleared: 'Route database refreshed',
    locating: 'Getting GPS location...',
    geoDenied: 'Location permission denied. Enable Location for Safari in iOS Settings.',
    geoEmpty: 'No KMB / LWB stops found within 450m',
    routesCount: (n) => `${n} routes loaded`,
    showingCount: (s, t) => `Showing ${s} of ${t} routes`,
    noMatch: 'No matching routes found',
    farePrefix: 'Fare',
  },
};

// ============================================================================
// State
// ============================================================================
const state = {
  routes: [],
  routesLoaded: false,
  activeTab: 'bookmarks',
  prevTab: 'bookmarks',
  filterCo: 'ALL',
  searchQuery: '',
  keypadOpen: false,

  // Active Route Detail
  currentRoute: null,
  currentStops: [],
  expandedStopKey: null, // `${stopId}:${seq}`
  kmbRouteEtaMap: null, // Map<seq, ETA[]>
  stopEtaCache: new Map(), // `${routeId}:${stopId}:${seq}` -> ETA[]

  // Bookmarks ETA map
  bookmarkEtas: new Map(), // bookmark.key -> ETA[] | 'loading' | 'error'

  // Persisted
  bookmarks: loadJSON(STORAGE_KEYS.BOOKMARKS, []),
  recentRoutes: loadJSON(STORAGE_KEYS.RECENT, []),
  settings: {
    lang: 'tc',
    theme: 'auto',
    refreshSec: 30,
    dismissInstall: false,
    ...loadJSON(STORAGE_KEYS.SETTINGS, {}),
  },

  // Timers
  countdown: 30,
  countdownTimer: null,
  nearbyLoaded: false,
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

function t(key, ...args) {
  const dict = I18N[state.settings.lang] || I18N.tc;
  const val = dict[key];
  return typeof val === 'function' ? val(...args) : val ?? key;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function coLabel(co) {
  return (CO_LABELS[state.settings.lang] || CO_LABELS.tc)[co] || co;
}

function pickName(tc, en) {
  return state.settings.lang === 'en' ? en || tc : tc || en;
}

// ============================================================================
// DOM References
// ============================================================================
const $ = (id) => document.getElementById(id);
const els = {
  offlineBanner: $('offline-banner'),
  btnBack: $('btn-back'),
  headerTitle: $('header-title'),
  headerSubtitle: $('header-subtitle'),
  refreshCountdown: $('refresh-countdown'),
  btnRefresh: $('btn-refresh'),
  refreshIcon: $('refresh-icon'),
  mainContent: $('main-content'),

  // Views
  viewBookmarks: $('view-bookmarks'),
  viewSearch: $('view-search'),
  viewNearby: $('view-nearby'),
  viewSettings: $('view-settings'),
  viewRoute: $('view-route'),

  // Bookmarks
  iosInstallBanner: $('ios-install-banner'),
  btnDismissInstall: $('btn-dismiss-install'),
  bookmarksList: $('bookmarks-list'),
  bookmarksEmpty: $('bookmarks-empty'),
  btnGoSearch: $('btn-go-search'),
  popularRoutesGrid: $('popular-routes-grid'),

  // Search
  searchInput: $('route-search-input'),
  btnClearSearch: $('btn-clear-search'),
  btnToggleKeypad: $('btn-toggle-keypad'),
  operatorFilters: $('operator-filters'),
  recentWrap: $('recent-searches-wrap'),
  recentList: $('recent-searches-list'),
  btnClearRecent: $('btn-clear-recent'),
  searchStatus: $('search-status'),
  routeResults: $('route-results'),
  busKeypad: $('bus-keypad'),

  // Nearby
  btnLocate: $('btn-locate'),
  nearbyContent: $('nearby-content'),

  // Settings
  segLang: $('seg-lang'),
  segTheme: $('seg-theme'),
  segRefresh: $('seg-refresh'),
  cacheStats: $('cache-stats'),
  btnClearCache: $('btn-clear-cache'),

  // Route detail
  detailCoBadge: $('detail-co-badge'),
  detailRouteNo: $('detail-route-no'),
  btnFlipDir: $('btn-flip-dir'),
  detailDestName: $('detail-dest-name'),
  detailOrigName: $('detail-orig-name'),
  detailServiceTabs: $('detail-service-tabs'),
  routeStopsList: $('route-stops-list'),

  tabBar: $('tab-bar'),
  toast: $('toast'),
};

// ============================================================================
// Toast & Theme & Language
// ============================================================================
let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2200);
}

function applyTheme() {
  const theme = state.settings.theme;
  if (theme === 'auto') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
  updateSegmented(els.segTheme, theme);
}

function applyLanguage() {
  document.documentElement.lang = state.settings.lang === 'en' ? 'en' : 'zh-HK';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  els.searchInput.placeholder = t('searchPlaceholder');
  updateSegmented(els.segLang, state.settings.lang);
  updateHeader();
  renderPopularRoutes();
  renderBookmarks();
  renderRecentSearches();
  renderSearchResults();
  if (state.currentRoute) renderRouteDetail();
  updateCacheStats();
}

function updateSegmented(container, val) {
  container.querySelectorAll('button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.val === String(val));
  });
}

// ============================================================================
// Navigation & Header
// ============================================================================
function switchTab(tabName) {
  state.activeTab = tabName;
  state.currentRoute = null;
  state.expandedStopKey = null;
  setKeypadOpen(false);

  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  $(`view-${tabName}`).classList.add('active');

  els.tabBar.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  els.btnBack.classList.add('hidden');
  els.mainContent.scrollTop = 0;
  updateHeader();

  if (tabName === 'bookmarks') {
    renderBookmarks();
    refreshAllBookmarkETAs();
  } else if (tabName === 'search') {
    renderRecentSearches();
    renderSearchResults();
  } else if (tabName === 'nearby' && !state.nearbyLoaded) {
    loadNearbyStops();
  } else if (tabName === 'settings') {
    updateCacheStats();
  }
  resetCountdown();
}

function updateHeader() {
  if (state.currentRoute) {
    els.headerTitle.textContent = `${coLabel(state.currentRoute.co)} ${state.currentRoute.route}`;
    els.headerSubtitle.textContent = `${t('to')} ${pickName(state.currentRoute.destTc, state.currentRoute.destEn)}`;
    els.btnBack.classList.remove('hidden');
    return;
  }
  els.btnBack.classList.add('hidden');
  if (state.activeTab === 'bookmarks') {
    els.headerTitle.textContent = t('appTitle');
    els.headerSubtitle.textContent = t('appSubtitle');
  } else if (state.activeTab === 'search') {
    els.headerTitle.textContent = t('tabSearch');
    els.headerSubtitle.textContent = t('appSubtitle');
  } else if (state.activeTab === 'nearby') {
    els.headerTitle.textContent = t('tabNearby');
    els.headerSubtitle.textContent = t('appSubtitle');
  } else {
    els.headerTitle.textContent = t('tabSettings');
    els.headerSubtitle.textContent = t('appSubtitle');
  }
}

// ============================================================================
// ETA Formatting Helpers
// ============================================================================
function renderEtaChipText(eta) {
  if (!eta) return { main: t('noEta'), unit: '', clock: '', soon: false, textOnly: true };
  if (!eta.etaDate) {
    const rmk = pickName(eta.rmkTc, eta.rmkEn);
    return { main: rmk || t('noEta'), unit: '', clock: '', soon: false, textOnly: true };
  }
  const mins = formatMinutes(eta.etaDate);
  const clock = formatClock(eta.etaDate);
  if (mins <= 0) {
    return { main: t('arriving'), unit: '', clock, soon: true, textOnly: false };
  }
  return {
    main: String(mins),
    unit: t('min'),
    clock,
    soon: mins <= 5,
    textOnly: false,
  };
}

// ============================================================================
// Bookmarks (常用車站)
// ============================================================================
function makeBookmarkKey(routeObj, stopId, seq) {
  return `${routeObj.id}::${stopId}::${seq}`;
}

function isBookmarked(routeObj, stopId, seq) {
  const key = makeBookmarkKey(routeObj, stopId, seq);
  return state.bookmarks.some((b) => b.key === key);
}

function toggleBookmark(routeObj, stop) {
  const key = makeBookmarkKey(routeObj, stop.stopId, stop.seq);
  const idx = state.bookmarks.findIndex((b) => b.key === key);
  if (idx >= 0) {
    state.bookmarks.splice(idx, 1);
    showToast(t('removedBookmark'));
  } else {
    state.bookmarks.unshift({
      key,
      routeObj: { ...routeObj },
      stopId: stop.stopId,
      seq: stop.seq,
      stopNameTc: stop.nameTc,
      stopNameEn: stop.nameEn,
    });
    showToast(t('addedBookmark'));
  }
  saveJSON(STORAGE_KEYS.BOOKMARKS, state.bookmarks);
  renderBookmarks();
  if (state.currentRoute) renderStopsList();
}

function renderPopularRoutes() {
  els.popularRoutesGrid.innerHTML = POPULAR_ROUTES.map(
    (p, idx) => `
      <button class="popular-item" data-pop-idx="${idx}">
        <span class="co-badge co-${p.co}">${esc(coLabel(p.co))}</span>
        <span class="popular-route-no">${esc(p.route)}</span>
        <span class="popular-route-dest">${esc(pickName(p.labelTc, p.labelEn))}</span>
      </button>
    `
  ).join('');
}

function renderBookmarks() {
  // Show iOS install hint only when on iOS Safari and not already installed as PWA
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const showBanner = isIOS && !isStandalone && !state.settings.dismissInstall;
  els.iosInstallBanner.classList.toggle('hidden', !showBanner);

  if (state.bookmarks.length === 0) {
    els.bookmarksList.innerHTML = '';
    els.bookmarksEmpty.classList.remove('hidden');
    return;
  }

  els.bookmarksEmpty.classList.add('hidden');
  els.bookmarksList.innerHTML = state.bookmarks
    .map((bm) => {
      const etas = state.bookmarkEtas.get(bm.key);
      const r = bm.routeObj;
      let primaryHtml = `<div class="eta-mins text-only">${esc(t('loadingEta'))}</div>`;
      let subHtml = '';

      if (Array.isArray(etas)) {
        if (etas.length === 0) {
          primaryHtml = `<div class="eta-mins text-only">${esc(t('noEta'))}</div>`;
        } else {
          const first = renderEtaChipText(etas[0]);
          const minsCls = first.textOnly ? 'eta-mins text-only' : first.soon ? 'eta-mins soon' : 'eta-mins';
          primaryHtml = `
            <div class="${minsCls}">${esc(first.main)}${first.unit ? `<span class="eta-unit">${esc(first.unit)}</span>` : ''}</div>
            ${first.clock ? `<div class="eta-clock">${esc(first.clock)}</div>` : ''}
          `;

          const restPills = etas.slice(1).map((e) => {
            const info = renderEtaChipText(e);
            return `<span class="eta-mini-pill">${esc(info.main)}${info.unit ? ' ' + esc(info.unit) : ''}${info.clock ? ` (${esc(info.clock)})` : ''}</span>`;
          });
          const rmk = pickName(etas[0].rmkTc, etas[0].rmkEn);
          if (restPills.length > 0 || rmk) {
            subHtml = `
              <div class="eta-sub-row">
                <div class="eta-next-pills">${restPills.join('')}</div>
                ${rmk ? `<span class="eta-rmk-tag">${esc(rmk)}</span>` : ''}
              </div>
            `;
          }
        }
      }

      return `
        <article class="eta-card" data-bm-key="${esc(bm.key)}">
          <div class="eta-card-top">
            <div class="eta-card-left" data-open-bm="${esc(bm.key)}">
              <div class="route-num-col">
                <span class="co-badge co-${esc(r.co)}">${esc(coLabel(r.co))}</span>
                <span class="route-num">${esc(r.route)}</span>
              </div>
              <div class="route-meta-col">
                <div class="stop-title">${esc(pickName(bm.stopNameTc, bm.stopNameEn))}</div>
                <div class="dest-sub">${esc(t('to'))} ${esc(pickName(r.destTc, r.destEn))}</div>
              </div>
            </div>
            <div class="eta-card-right">
              <div class="eta-primary-box">${primaryHtml}</div>
              <button class="star-btn starred" data-unstar-bm="${esc(bm.key)}" aria-label="移除收藏">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </button>
            </div>
          </div>
          ${subHtml}
        </article>
      `;
    })
    .join('');
}

async function refreshAllBookmarkETAs() {
  if (state.bookmarks.length === 0) return;
  spinRefreshIcon(true);
  await Promise.allSettled(
    state.bookmarks.map(async (bm) => {
      try {
        const etas = await getStopETA(bm.routeObj, bm.stopId, bm.seq, state.settings.lang);
        state.bookmarkEtas.set(bm.key, etas);
      } catch {
        if (!state.bookmarkEtas.has(bm.key)) {
          state.bookmarkEtas.set(bm.key, []);
        }
      }
    })
  );
  spinRefreshIcon(false);
  if (state.activeTab === 'bookmarks' && !state.currentRoute) {
    renderBookmarks();
  }
}

// ============================================================================
// Search & Custom Bus Keypad
// ============================================================================
function setKeypadOpen(open) {
  state.keypadOpen = open;
  els.busKeypad.classList.toggle('hidden', !open);
  els.btnToggleKeypad.classList.toggle('active', open);
  els.mainContent.classList.toggle('keypad-open', open);
}

function addRecentRoute(routeObj) {
  state.recentRoutes = [
    routeObj,
    ...state.recentRoutes.filter((r) => r.id !== routeObj.id),
  ].slice(0, 8);
  saveJSON(STORAGE_KEYS.RECENT, state.recentRoutes);
}

function renderRecentSearches() {
  if (state.recentRoutes.length === 0 || state.searchQuery.trim() !== '') {
    els.recentWrap.classList.add('hidden');
    return;
  }
  els.recentWrap.classList.remove('hidden');
  els.recentList.innerHTML = state.recentRoutes
    .map(
      (r) => `
        <button class="recent-chip" data-route-id="${esc(r.id)}">
          <span class="dot dot-${r.apiCo.toLowerCase()}"></span>
          <span>${esc(r.route)}</span>
        </button>
      `
    )
    .join('');
}

function getFilteredRoutes() {
  const q = state.searchQuery.trim().toUpperCase();
  const co = state.filterCo;
  let list = state.routes;

  if (co !== 'ALL') {
    list = list.filter((r) => r.apiCo === co);
  }

  if (q) {
    const exactPrefix = [];
    const others = [];
    for (const r of list) {
      const rUp = r.route.toUpperCase();
      if (rUp.startsWith(q)) {
        exactPrefix.push(r);
      } else if (
        rUp.includes(q) ||
        r.destTc.toUpperCase().includes(q) ||
        r.destEn.toUpperCase().includes(q) ||
        r.origTc.toUpperCase().includes(q) ||
        r.origEn.toUpperCase().includes(q)
      ) {
        others.push(r);
      }
    }
    list = [...exactPrefix, ...others];
  }
  return list;
}

function renderSearchResults() {
  if (!state.routesLoaded) {
    els.searchStatus.textContent = t('loadingRoutes');
    els.routeResults.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`;
    return;
  }

  const matches = getFilteredRoutes();
  const maxShow = state.searchQuery.trim() ? 80 : 50;
  const slice = matches.slice(0, maxShow);

  if (matches.length === 0) {
    els.searchStatus.textContent = t('noMatch');
    els.routeResults.innerHTML = '';
    return;
  }

  els.searchStatus.textContent =
    matches.length > maxShow
      ? t('showingCount', slice.length, matches.length)
      : t('routesCount', matches.length);

  els.routeResults.innerHTML = slice
    .map((r) => {
      const dest = pickName(r.destTc, r.destEn);
      const orig = pickName(r.origTc, r.origEn);
      const spec = r.special ? `<span class="special-tag">${esc(t('special'))}</span>` : '';
      return `
        <button class="route-row" data-route-id="${esc(r.id)}">
          <div class="route-row-no">
            <span class="co-badge co-${esc(r.co)}">${esc(coLabel(r.co))}</span>
            <span class="route-num">${esc(r.route)}</span>
          </div>
          <div class="route-row-info">
            <div class="route-row-dest">${esc(t('to'))} ${esc(dest)}${spec}</div>
            <div class="route-row-orig">${esc(t('from'))} ${esc(orig)}</div>
          </div>
        </button>
      `;
    })
    .join('');
}

// ============================================================================
// Route Detail View
// ============================================================================
async function openRoute(routeObj, focusStopKey = null) {
  if (!state.currentRoute) {
    state.prevTab = state.activeTab;
  }
  state.currentRoute = routeObj;
  state.currentStops = [];
  state.kmbRouteEtaMap = null;
  state.expandedStopKey = focusStopKey;
  setKeypadOpen(false);
  addRecentRoute(routeObj);

  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  els.viewRoute.classList.add('active');
  els.mainContent.scrollTop = 0;

  updateHeader();
  renderRouteDetail();

  els.routeStopsList.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`;

  try {
    const stopsPromise = getRouteStops(routeObj);
    const kmbEtaPromise = routeObj.apiCo === 'KMB' ? getKmbRouteAllETAs(routeObj).catch(() => null) : Promise.resolve(null);

    const [stops, kmbEtaMap] = await Promise.all([stopsPromise, kmbEtaPromise]);
    // Guard against user navigating away mid-load
    if (!state.currentRoute || state.currentRoute.id !== routeObj.id) return;

    state.currentStops = stops;
    state.kmbRouteEtaMap = kmbEtaMap;

    // Auto-expand first stop if none focused and stops exist (or fetch focused stop)
    if (focusStopKey) {
      const target = stops.find((s) => `${s.stopId}:${s.seq}` === focusStopKey);
      if (target) {
        await fetchExpandedStopETA(target);
      }
    }
    renderStopsList();
    if (focusStopKey) {
      const el = els.routeStopsList.querySelector(`[data-stop-key="${CSS.escape(focusStopKey)}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    resetCountdown();
  } catch (err) {
    els.routeStopsList.innerHTML = `<div class="empty-state"><p>${esc(t('noEta'))}</p></div>`;
  }
}

function closeRouteDetail() {
  state.currentRoute = null;
  state.expandedStopKey = null;
  switchTab(state.prevTab || 'bookmarks');
}

function renderRouteDetail() {
  const r = state.currentRoute;
  if (!r) return;

  els.detailCoBadge.className = `co-badge co-${r.co}`;
  els.detailCoBadge.textContent = coLabel(r.co);
  els.detailRouteNo.textContent = r.route;
  els.detailDestName.textContent = pickName(r.destTc, r.destEn);
  els.detailOrigName.textContent = `${t('from')} ${pickName(r.origTc, r.origEn)}`;

  // Check if KMB route has multiple service types for same route + bound
  const variants =
    r.apiCo === 'KMB'
      ? state.routes.filter((x) => x.apiCo === 'KMB' && x.route === r.route && x.bound === r.bound)
      : [];

  if (variants.length > 1) {
    els.detailServiceTabs.classList.remove('hidden');
    els.detailServiceTabs.innerHTML = variants
      .map(
        (v) => `
          <button class="service-tab ${v.id === r.id ? 'active' : ''}" data-variant-id="${esc(v.id)}">
            ${v.serviceType === '1' ? esc(t('normalService')) : `${esc(t('special'))} #${esc(v.serviceType)}`}
          </button>
        `
      )
      .join('');
  } else {
    els.detailServiceTabs.classList.add('hidden');
  }
}

function renderStopsList() {
  const r = state.currentRoute;
  if (!r) return;

  if (state.currentStops.length === 0) {
    els.routeStopsList.innerHTML = `<div class="empty-state"><p>${esc(t('noEta'))}</p></div>`;
    return;
  }

  els.routeStopsList.innerHTML = state.currentStops
    .map((s) => {
      const stopKey = `${s.stopId}:${s.seq}`;
      const isExpanded = state.expandedStopKey === stopKey;
      const starred = isBookmarked(r, s.stopId, s.seq);

      // Get ETAs from KMB route-eta or per-stop cache
      const cacheKey = `${r.id}:${stopKey}`;
      let etas = state.stopEtaCache.get(cacheKey);
      if (!etas && r.apiCo === 'KMB' && state.kmbRouteEtaMap) {
        etas = state.kmbRouteEtaMap.get(s.seq) || [];
      }

      // Inline ETA badge (shown for KMB immediately or for any fetched stop)
      let inlinePill = '';
      if (Array.isArray(etas) && etas.length > 0) {
        const first = renderEtaChipText(etas[0]);
        if (!first.textOnly) {
          inlinePill = `<span class="stop-inline-eta">${esc(first.main)}${first.unit ? ' ' + esc(first.unit) : ''}</span>`;
        } else {
          inlinePill = `<span class="stop-inline-eta muted">${esc(first.main)}</span>`;
        }
      }

      const subParts = [];
      if (state.settings.lang === 'tc' && s.nameEn) subParts.push(s.nameEn);
      if (state.settings.lang === 'en' && s.nameTc) subParts.push(s.nameTc);
      if (s.fare) subParts.push(`${t('farePrefix')} ${s.fare}`);

      let etaPanelHtml = '';
      if (isExpanded) {
        if (!Array.isArray(etas)) {
          etaPanelHtml = `<div class="stop-eta-panel"><div class="eta-row-clock">${esc(t('loadingEta'))}</div></div>`;
        } else if (etas.length === 0) {
          etaPanelHtml = `<div class="stop-eta-panel"><div class="eta-row-clock">${esc(t('noEta'))}</div></div>`;
        } else {
          etaPanelHtml = `
            <div class="stop-eta-panel">
              ${etas
                .map((e) => {
                  const info = renderEtaChipText(e);
                  const rmk = pickName(e.rmkTc, e.rmkEn);
                  const tags = [];
                  if (!e.scheduled && e.etaDate) {
                    tags.push(`<span class="eta-tag live">${esc(t('live'))}</span>`);
                  }
                  if (rmk) {
                    tags.push(`<span class="eta-tag">${esc(rmk)}</span>`);
                  }
                  if (e.wheelChair) {
                    tags.push(`<span class="eta-tag">♿ ${esc(t('wheelchair'))}</span>`);
                  }
                  return `
                    <div class="eta-row">
                      <div class="eta-row-left">
                        <span class="eta-row-num ${info.soon ? 'soon' : ''}">${esc(info.main)}${info.unit ? `<span class="eta-unit">${esc(info.unit)}</span>` : ''}</span>
                        ${info.clock ? `<span class="eta-row-clock">${esc(info.clock)}</span>` : ''}
                      </div>
                      <div class="eta-row-tags">${tags.join('')}</div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          `;
        }
      }

      return `
        <div class="stop-item ${isExpanded ? 'expanded' : ''}" data-stop-key="${esc(stopKey)}">
          <div class="stop-header" data-toggle-stop="${esc(stopKey)}">
            <div class="stop-seq">${s.seq}</div>
            <div class="stop-name-col">
              <div class="stop-name-main">${esc(pickName(s.nameTc, s.nameEn))}</div>
              ${subParts.length ? `<div class="stop-name-sub">${esc(subParts.join(' · '))}</div>` : ''}
            </div>
            ${inlinePill}
            <button class="star-btn ${starred ? 'starred' : ''}" data-star-stop="${esc(stopKey)}" aria-label="收藏車站">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="${starred ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.9"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </button>
          </div>
          ${etaPanelHtml}
        </div>
      `;
    })
    .join('');
}

async function fetchExpandedStopETA(stop) {
  const r = state.currentRoute;
  if (!r || !stop) return;
  const cacheKey = `${r.id}:${stop.stopId}:${stop.seq}`;
  try {
    const etas = await getStopETA(r, stop.stopId, stop.seq, state.settings.lang);
    state.stopEtaCache.set(cacheKey, etas);
  } catch {
    state.stopEtaCache.set(cacheKey, []);
  }
}

async function refreshActiveRouteETAs() {
  const r = state.currentRoute;
  if (!r) return;
  spinRefreshIcon(true);
  try {
    if (r.apiCo === 'KMB') {
      const map = await getKmbRouteAllETAs(r);
      if (state.currentRoute?.id === r.id) {
        state.kmbRouteEtaMap = map;
      }
    }
    if (state.expandedStopKey) {
      const stop = state.currentStops.find((s) => `${s.stopId}:${s.seq}` === state.expandedStopKey);
      if (stop) await fetchExpandedStopETA(stop);
    }
    if (state.currentRoute?.id === r.id) {
      renderStopsList();
    }
  } finally {
    spinRefreshIcon(false);
  }
}

async function flipDirection() {
  const r = state.currentRoute;
  if (!r) return;

  let opposite = null;
  if (r.apiCo === 'NLB') {
    opposite = state.routes.find((x) => x.apiCo === 'NLB' && x.route === r.route && x.routeId !== r.routeId);
  } else {
    const targetBound = r.bound === 'O' ? 'I' : 'O';
    opposite =
      state.routes.find(
        (x) => x.apiCo === r.apiCo && x.route === r.route && x.bound === targetBound && x.serviceType === r.serviceType
      ) ||
      state.routes.find((x) => x.apiCo === r.apiCo && x.route === r.route && x.bound === targetBound);
  }

  if (!opposite) {
    showToast(t('noOppositeDir'));
    return;
  }

  // For CTB, verify opposite direction actually has stops (some circular routes have 0 inbound stops)
  if (opposite.apiCo === 'CTB') {
    const stops = await getRouteStops(opposite);
    if (stops.length === 0) {
      showToast(t('noOppositeDir'));
      return;
    }
  }

  openRoute(opposite);
}

// ============================================================================
// Nearby Stops (附近車站)
// ============================================================================
async function loadNearbyStops() {
  els.nearbyContent.innerHTML = `<div class="status-line">${esc(t('locating'))}</div><div class="skeleton"></div><div class="skeleton"></div>`;

  if (!('geolocation' in navigator)) {
    els.nearbyContent.innerHTML = `<div class="empty-state"><p>${esc(t('geoDenied'))}</p></div>`;
    return;
  }

  try {
    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      });
    });

    const { latitude, longitude } = pos.coords;
    const stops = await getNearbyKmbStops(latitude, longitude, 450, 10);
    state.nearbyLoaded = true;

    if (stops.length === 0) {
      els.nearbyContent.innerHTML = `<div class="empty-state"><p>${esc(t('geoEmpty'))}</p></div>`;
      return;
    }

    // Fetch live ETAs for closest 6 stops in parallel
    const topStops = stops.slice(0, 6);
    const stopEtasList = await Promise.all(
      topStops.map((s) => getKmbStopAllETAs(s.id).catch(() => []))
    );

    els.nearbyContent.innerHTML = topStops
      .map((s, idx) => {
        const routes = stopEtasList[idx].slice(0, 8);
        const routesHtml =
          routes.length === 0
            ? `<div class="setting-sub">${esc(t('noEta'))}</div>`
            : routes
                .map((rt) => {
                  const first = renderEtaChipText(rt.etas[0]);
                  const routeId = `KMB:${rt.route}:${rt.bound}:${rt.serviceType}`;
                  return `
                    <div class="nearby-route-item" data-nearby-route="${esc(routeId)}" data-nearby-stop="${esc(s.id)}:${rt.seq}">
                      <div class="nearby-route-left">
                        <span class="co-badge co-${esc(rt.co)}">${esc(coLabel(rt.co))}</span>
                        <span class="nearby-route-no">${esc(rt.route)}</span>
                        <span class="nearby-route-dest">${esc(t('to'))} ${esc(pickName(rt.destTc, rt.destEn))}</span>
                      </div>
                      <span class="stop-inline-eta ${first.textOnly ? 'muted' : ''}">${esc(first.main)}${first.unit ? ' ' + esc(first.unit) : ''}</span>
                    </div>
                  `;
                })
                .join('');

        return `
          <article class="nearby-stop-card">
            <div class="nearby-stop-head">
              <div>
                <div class="stop-title">${esc(pickName(s.nameTc, s.nameEn))}</div>
                <div class="stop-name-sub">${esc(state.settings.lang === 'tc' ? s.nameEn : s.nameTc)}</div>
              </div>
              <span class="dist-badge">${s.dist} m</span>
            </div>
            <div class="nearby-routes-list">${routesHtml}</div>
          </article>
        `;
      })
      .join('');
  } catch {
    els.nearbyContent.innerHTML = `<div class="empty-state"><p>${esc(t('geoDenied'))}</p></div>`;
  }
}

// ============================================================================
// Auto-Refresh & Settings
// ============================================================================
function spinRefreshIcon(spinning) {
  els.refreshIcon.classList.toggle('spin', spinning);
}

function resetCountdown() {
  clearInterval(state.countdownTimer);
  const sec = Number(state.settings.refreshSec);
  if (!sec || sec <= 0) {
    els.refreshCountdown.classList.add('hidden');
    return;
  }
  state.countdown = sec;
  els.refreshCountdown.textContent = `${state.countdown}s`;
  els.refreshCountdown.classList.remove('hidden');

  state.countdownTimer = setInterval(() => {
    if (document.hidden) return;
    state.countdown -= 1;
    if (state.countdown <= 0) {
      state.countdown = sec;
      triggerManualRefresh();
    }
    els.refreshCountdown.textContent = `${state.countdown}s`;
  }, 1000);
}

async function triggerManualRefresh() {
  if (state.currentRoute) {
    await refreshActiveRouteETAs();
  } else if (state.activeTab === 'bookmarks') {
    await refreshAllBookmarkETAs();
  } else if (state.activeTab === 'nearby') {
    await loadNearbyStops();
  }
  resetCountdown();
}

function updateCacheStats() {
  if (!state.routesLoaded) {
    els.cacheStats.textContent = t('loadingRoutes');
    return;
  }
  const kmb = state.routes.filter((r) => r.apiCo === 'KMB').length;
  const ctb = state.routes.filter((r) => r.apiCo === 'CTB').length;
  const nlb = state.routes.filter((r) => r.apiCo === 'NLB').length;
  els.cacheStats.textContent =
    state.settings.lang === 'en'
      ? `KMB/LWB ${kmb} · CTB ${ctb} · NLB ${nlb}`
      : `九巴/龍運 ${kmb} · 城巴 ${ctb} · 嶼巴 ${nlb}`;
}

// ============================================================================
// Event Listeners
// ============================================================================
function bindEvents() {
  // Bottom tab bar
  els.tabBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });

  // Back & Refresh
  els.btnBack.addEventListener('click', closeRouteDetail);
  els.btnRefresh.addEventListener('click', triggerManualRefresh);

  // Dismiss iOS install banner
  els.btnDismissInstall.addEventListener('click', () => {
    state.settings.dismissInstall = true;
    saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
    els.iosInstallBanner.classList.add('hidden');
  });

  // Empty state -> Go search
  els.btnGoSearch.addEventListener('click', () => {
    switchTab('search');
    setTimeout(() => els.searchInput.focus(), 100);
  });

  // Popular routes click
  els.popularRoutesGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pop-idx]');
    if (!btn) return;
    const pop = POPULAR_ROUTES[Number(btn.dataset.popIdx)];
    const found = state.routes.find(
      (r) => r.apiCo === pop.apiCo && r.route === pop.route && r.bound === pop.bound
    );
    if (found) {
      openRoute(found);
    } else {
      switchTab('search');
      els.searchInput.value = pop.route;
      state.searchQuery = pop.route;
      renderSearchResults();
    }
  });

  // Bookmarks list delegation
  els.bookmarksList.addEventListener('click', (e) => {
    const unstar = e.target.closest('[data-unstar-bm]');
    if (unstar) {
      e.stopPropagation();
      const key = unstar.dataset.unstarBm;
      state.bookmarks = state.bookmarks.filter((b) => b.key !== key);
      saveJSON(STORAGE_KEYS.BOOKMARKS, state.bookmarks);
      showToast(t('removedBookmark'));
      renderBookmarks();
      return;
    }
    const open = e.target.closest('[data-open-bm]');
    if (open) {
      const bm = state.bookmarks.find((b) => b.key === open.dataset.openBm);
      if (bm) {
        openRoute(bm.routeObj, `${bm.stopId}:${bm.seq}`);
      }
    }
  });

  // Search input
  els.searchInput.addEventListener('input', () => {
    state.searchQuery = els.searchInput.value;
    els.btnClearSearch.classList.toggle('hidden', state.searchQuery === '');
    renderRecentSearches();
    renderSearchResults();
  });

  els.btnClearSearch.addEventListener('click', () => {
    els.searchInput.value = '';
    state.searchQuery = '';
    els.btnClearSearch.classList.add('hidden');
    renderRecentSearches();
    renderSearchResults();
  });

  // Toggle custom one-handed bus keypad
  els.btnToggleKeypad.addEventListener('click', () => {
    if (!state.keypadOpen) {
      els.searchInput.blur();
      setKeypadOpen(true);
    } else {
      setKeypadOpen(false);
    }
  });

  els.busKeypad.addEventListener('click', (e) => {
    const keyBtn = e.target.closest('[data-key]');
    if (!keyBtn) return;
    const key = keyBtn.dataset.key;
    if (key === 'CLEAR') {
      state.searchQuery = '';
    } else if (key === 'BACK') {
      state.searchQuery = state.searchQuery.slice(0, -1);
    } else {
      state.searchQuery += key;
    }
    els.searchInput.value = state.searchQuery;
    els.btnClearSearch.classList.toggle('hidden', state.searchQuery === '');
    renderRecentSearches();
    renderSearchResults();
  });

  // Operator filter chips
  els.operatorFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    state.filterCo = chip.dataset.co;
    els.operatorFilters.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
    renderSearchResults();
  });

  // Recent searches click & clear
  els.recentList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-route-id]');
    if (!btn) return;
    const found = state.routes.find((r) => r.id === btn.dataset.routeId) ||
      state.recentRoutes.find((r) => r.id === btn.dataset.routeId);
    if (found) openRoute(found);
  });

  els.btnClearRecent.addEventListener('click', () => {
    state.recentRoutes = [];
    saveJSON(STORAGE_KEYS.RECENT, []);
    renderRecentSearches();
  });

  // Route search results click
  els.routeResults.addEventListener('click', (e) => {
    const row = e.target.closest('[data-route-id]');
    if (!row) return;
    const found = state.routes.find((r) => r.id === row.dataset.routeId);
    if (found) openRoute(found);
  });

  // Route detail: flip direction & service type tabs
  els.btnFlipDir.addEventListener('click', flipDirection);
  els.detailServiceTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-variant-id]');
    if (!tab) return;
    const found = state.routes.find((r) => r.id === tab.dataset.variantId);
    if (found) openRoute(found);
  });

  // Stop list click (expand ETA or star)
  els.routeStopsList.addEventListener('click', async (e) => {
    const starBtn = e.target.closest('[data-star-stop]');
    if (starBtn) {
      e.stopPropagation();
      const key = starBtn.dataset.starStop;
      const stop = state.currentStops.find((s) => `${s.stopId}:${s.seq}` === key);
      if (stop && state.currentRoute) toggleBookmark(state.currentRoute, stop);
      return;
    }

    const header = e.target.closest('[data-toggle-stop]');
    if (header) {
      const key = header.dataset.toggleStop;
      if (state.expandedStopKey === key) {
        state.expandedStopKey = null;
        renderStopsList();
        return;
      }
      state.expandedStopKey = key;
      renderStopsList();
      const stop = state.currentStops.find((s) => `${s.stopId}:${s.seq}` === key);
      if (stop) {
        await fetchExpandedStopETA(stop);
        if (state.expandedStopKey === key) renderStopsList();
      }
    }
  });

  // Nearby stops
  els.btnLocate.addEventListener('click', loadNearbyStops);
  els.nearbyContent.addEventListener('click', (e) => {
    const item = e.target.closest('[data-nearby-route]');
    if (!item) return;
    const routeId = item.dataset.nearbyRoute;
    const stopKey = item.dataset.nearbyStop;
    const found = state.routes.find((r) => r.id === routeId);
    if (found) openRoute(found, stopKey);
  });

  // Settings segmented controls
  els.segLang.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    state.settings.lang = btn.dataset.val;
    saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
    applyLanguage();
  });

  els.segTheme.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    state.settings.theme = btn.dataset.val;
    saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
    applyTheme();
  });

  els.segRefresh.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    state.settings.refreshSec = Number(btn.dataset.val);
    saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
    updateSegmented(els.segRefresh, state.settings.refreshSec);
    resetCountdown();
  });

  els.btnClearCache.addEventListener('click', async () => {
    els.btnClearCache.disabled = true;
    await clearApiCache();
    state.routesLoaded = false;
    state.routes = await loadAllRoutes(true);
    state.routesLoaded = true;
    updateCacheStats();
    renderSearchResults();
    els.btnClearCache.disabled = false;
    if (state.routes.length > 0) {
      showToast(t('cacheCleared'));
    } else {
      showToast(state.settings.lang === 'en' ? 'Failed to load routes. Check network.' : '載入失敗，請檢查網絡連線');
    }
  });

  // Online / Offline & Visibility
  window.addEventListener('online', () => {
    els.offlineBanner.classList.add('hidden');
    triggerManualRefresh();
  });
  window.addEventListener('offline', () => {
    els.offlineBanner.classList.remove('hidden');
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      triggerManualRefresh();
    }
  });
}

// ============================================================================
// Bootstrap
// ============================================================================
async function init() {
  applyTheme();
  updateSegmented(els.segRefresh, state.settings.refreshSec);
  bindEvents();
  applyLanguage();

  if (!navigator.onLine) {
    els.offlineBanner.classList.remove('hidden');
  }

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Start bookmark ETA refresh immediately if user has bookmarks
  if (state.bookmarks.length > 0) {
    refreshAllBookmarkETAs();
  }
  resetCountdown();

  // Load all routes (KMB/LWB + Citybus + NLB)
  try {
    state.routes = await loadAllRoutes(false);
    state.routesLoaded = true;
    updateCacheStats();
    if (state.activeTab === 'search') {
      renderSearchResults();
    }
  } catch {
    els.searchStatus.textContent = t('noEta');
  }
}

init();
