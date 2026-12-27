/** @OnlyCurrentDoc */
/**
 * 澎湖崇慧青少年志工隊－去個資簡報資料輪詢 API (Google Apps Script)
 *
 * 【安全與隱私設計原則】
 * 1. 本腳本「絕不讀取、也不輸出」姓名、電話、LINE ID、出生年月日、緊急聯絡人、推薦人、引保師等個人資料。
 * 2. 僅讀取《簡報資料來源》與《下拉選單設定》中的去個資分類欄位，並輸出彙整統計 JSON 供線上簡報輪詢。
 * 3. 若原有試算表已有其他 Apps Script 函式，請先依 DEPLOY_GUIDE.md 完整備份原程式碼後，
 *    再將本檔另存為新腳本檔案（例如 BriefingApi.gs）貼入，避免覆蓋既有功能。
 * 4. 第一行的 @OnlyCurrentDoc 會把授權範圍限縮為 spreadsheets.currentonly（僅限目前這份試算表），
 *    避免要求「存取所有試算表」的敏感權限，以免授權時被 Google 以「This app is blocked」封鎖，請勿移除。
 */

const BRIEFING_API_CONFIG = {
  SOURCE_SHEET_NAME: '簡報資料來源',
  CONFIG_SHEET_NAME: '下拉選單設定',
  CACHE_SECONDS: 60, // 伺服器端快取 60 秒，兼顧即時性與配額保護
  TARGET_CORE_MIN: 3,
  TARGET_CORE_MAX: 5,
  DEFAULT_TEMPLES: ['崇慧佛院', '光明壇', '宏道壇', '宏禮壇', '宏義壇', '宏德壇', '宏智壇'],
  FUNCTIONAL_GROUPS: ['道務組', '成全組', '行政總務組', '影音紀錄組'],
  CLASSES_ORDER: [
    '小小天使班', '小天使班', '青少年班',
    '新民', '至善', '培德', '行德', '崇德',
    '講培', '考核', '講師班', '尚未參班'
  ],
  TITLES_ORDER: ['道親', '辦事人員', '講員', '副壇主', '壇主', '講師'],
  CADRE_TIERS: ['核心策劃', '儲備核心', '執行支援', '學員（青少年界）']
};

/**
 * Web App HTTP GET 入口（供前端簡報輪詢呼叫）
 * 支援一般 JSON，也支援 JSONP (?callback=xxx) 以避免特定環境的跨域限制。
 */
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const forceRefresh = params.refresh === '1';
  const callback = params.callback || '';

  const cache = CacheService.getScriptCache();
  const cacheKey = 'penghu_briefing_deidentified_v1';

  let payloadStr = !forceRefresh ? cache.get(cacheKey) : null;
  if (!payloadStr) {
    const data = buildDeidentifiedBriefingPayload_();
    payloadStr = JSON.stringify(data);
    try {
      cache.put(cacheKey, payloadStr, BRIEFING_API_CONFIG.CACHE_SECONDS);
    } catch (err) {
      // 快取容量超限或異常時直接忽略，不影響回應
    }
  }

  if (callback && /^[a-zA-Z_$][0-9a-zA-Z_$.]*$/.test(callback)) {
    return ContentService
      .createTextOutput(callback + '(' + payloadStr + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(payloadStr)
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 核心彙整函式：嚴格只從去個資的《簡報資料來源》與《下拉選單設定》組裝統計結果
 */
function buildDeidentifiedBriefingPayload_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sourceSheet = ss.getSheetByName(BRIEFING_API_CONFIG.SOURCE_SHEET_NAME);
  if (!sourceSheet) {
    throw new Error('找不到工作表：' + BRIEFING_API_CONFIG.SOURCE_SHEET_NAME);
  }

  // 讀取公壇清單（若下拉選單設定存在則動態取得，否則用預設清單）
  const temples = getTempleList_(ss);

  // 讀取《簡報資料來源》A:G（7 個去個資欄位）
  // A:審核與納入狀態, B:身分別, C:所屬公壇, D:實際適用班程, E:目前天職, F:所屬功能組, G:幹部定位
  const lastRow = sourceSheet.getLastRow();
  const rawRows = lastRow >= 2 ? sourceSheet.getRange(2, 1, lastRow - 1, 7).getDisplayValues() : [];

  const records = [];
  for (let i = 0; i < rawRows.length; i++) {
    const r = rawRows[i].map(function (v) { return String(v || '').trim(); });
    if (!r[0] && !r[1] && !r[2]) continue; // 略過空白列
    records.push({
      status: r[0] || '未填寫',
      identity: r[1] || '未填寫',
      sector: mapIdentityToSector_(r[1]),
      temple: r[2] || '未填寫',
      studyClass: r[3] || '尚未參班',
      title: r[4] || '道親',
      functionalGroup: r[5] || '未分組',
      cadreTier: r[6] || '未指定'
    });
  }

  const formal = records.filter(function (x) { return x.status === '已納入正式名冊'; });

  // 1. 狀態統計（含未匹配狀態兜底，確保總數一致）
  const knownStatuses = ['已納入正式名冊', '待聯繫', '已面談', '暫緩／不納入'];
  const statusCounts = {
    formal: countWhere_(records, function (x) { return x.status === '已納入正式名冊'; }),
    pendingContact: countWhere_(records, function (x) { return x.status === '待聯繫'; }),
    interviewed: countWhere_(records, function (x) { return x.status === '已面談'; }),
    deferred: countWhere_(records, function (x) { return x.status === '暫緩／不納入'; }),
    other: countWhere_(records, function (x) { return knownStatuses.indexOf(x.status) === -1; })
  };

  // 2. 三大界別統計（若有未對應身分別，自動補列「其他」）
  const sectorKeys = ['社會界', '學界', '青少年界'];
  const sectors = sectorKeys.map(function (sec) {
    return {
      key: sec,
      total: countWhere_(records, function (x) { return x.sector === sec; }),
      formal: countWhere_(formal, function (x) { return x.sector === sec; }),
      pendingContact: countWhere_(records, function (x) { return x.sector === sec && x.status === '待聯繫'; }),
      interviewed: countWhere_(records, function (x) { return x.sector === sec && x.status === '已面談'; }),
      deferred: countWhere_(records, function (x) { return x.sector === sec && x.status === '暫緩／不納入'; })
    };
  });
  const otherSectorTotal = countWhere_(records, function (x) { return sectorKeys.indexOf(x.sector) === -1; });
  if (otherSectorTotal > 0) {
    sectors.push({
      key: '其他',
      total: otherSectorTotal,
      formal: countWhere_(formal, function (x) { return sectorKeys.indexOf(x.sector) === -1; }),
      pendingContact: countWhere_(records, function (x) { return sectorKeys.indexOf(x.sector) === -1 && x.status === '待聯繫'; }),
      interviewed: countWhere_(records, function (x) { return sectorKeys.indexOf(x.sector) === -1 && x.status === '已面談'; }),
      deferred: countWhere_(records, function (x) { return sectorKeys.indexOf(x.sector) === -1 && x.status === '暫緩／不納入'; })
    });
  }

  // 3. 公壇分佈統計（保留 0 人公壇；若有清單外公壇或未填寫，補列「其他／未填寫」）
  const templeStats = temples.map(function (t) {
    return {
      temple: t,
      total: countWhere_(records, function (x) { return x.temple === t; }),
      formal: countWhere_(formal, function (x) { return x.temple === t; }),
      pending: countWhere_(records, function (x) {
        return x.temple === t && (x.status === '待聯繫' || x.status === '已面談');
      })
    };
  });
  const activeTemplesCount = countWhere_(templeStats, function (x) { return x.total > 0; });
  const otherTempleTotal = countWhere_(records, function (x) { return temples.indexOf(x.temple) === -1; });
  if (otherTempleTotal > 0) {
    templeStats.push({
      temple: '其他／未填寫',
      total: otherTempleTotal,
      formal: countWhere_(formal, function (x) { return temples.indexOf(x.temple) === -1; }),
      pending: countWhere_(records, function (x) {
        return temples.indexOf(x.temple) === -1 && (x.status === '待聯繫' || x.status === '已面談');
      })
    });
  }

  // 4. 四大功能組統計（母數為社會界＋學界正式志工，青少年學員免列組）
  const formalVolunteers = formal.filter(function (x) {
    return x.sector === '社會界' || x.sector === '學界';
  });
  const functionalGroups = BRIEFING_API_CONFIG.FUNCTIONAL_GROUPS.map(function (g) {
    return {
      group: g,
      formal: countWhere_(formalVolunteers, function (x) { return x.functionalGroup === g; })
    };
  });
  const assignedVolunteers = functionalGroups.reduce(function (sum, g) { return sum + g.formal; }, 0);
  const unassignedVolunteers = formalVolunteers.length - assignedVolunteers;

  // 5. 班程進修統計（正式成員，含未匹配兜底）
  const classes = BRIEFING_API_CONFIG.CLASSES_ORDER.map(function (c) {
    return {
      name: c,
      formal: countWhere_(formal, function (x) { return x.studyClass === c; }),
      total: countWhere_(records, function (x) { return x.studyClass === c; })
    };
  });
  const otherClassTotal = countWhere_(records, function (x) { return BRIEFING_API_CONFIG.CLASSES_ORDER.indexOf(x.studyClass) === -1; });
  if (otherClassTotal > 0) {
    classes.push({
      name: '其他',
      formal: countWhere_(formal, function (x) { return BRIEFING_API_CONFIG.CLASSES_ORDER.indexOf(x.studyClass) === -1; }),
      total: otherClassTotal
    });
  }

  // 6. 天職結構統計（正式成員，含未匹配兜底）
  const titles = BRIEFING_API_CONFIG.TITLES_ORDER.map(function (t) {
    return {
      name: t,
      formal: countWhere_(formal, function (x) { return x.title === t; }),
      total: countWhere_(records, function (x) { return x.title === t; })
    };
  });
  const otherTitleTotal = countWhere_(records, function (x) { return BRIEFING_API_CONFIG.TITLES_ORDER.indexOf(x.title) === -1; });
  if (otherTitleTotal > 0) {
    titles.push({
      name: '其他',
      formal: countWhere_(formal, function (x) { return BRIEFING_API_CONFIG.TITLES_ORDER.indexOf(x.title) === -1; }),
      total: otherTitleTotal
    });
  }

  // 7. 幹部梯隊統計（正式成員，含未匹配兜底）
  const cadreTiers = BRIEFING_API_CONFIG.CADRE_TIERS.map(function (tier) {
    return {
      tier: tier,
      formal: countWhere_(formal, function (x) { return x.cadreTier === tier; })
    };
  });
  const otherTierFormal = countWhere_(formal, function (x) { return BRIEFING_API_CONFIG.CADRE_TIERS.indexOf(x.cadreTier) === -1; });
  if (otherTierFormal > 0) {
    cadreTiers.push({
      tier: '未指定／其他',
      formal: otherTierFormal
    });
  }
  const coreCount = countWhere_(formal, function (x) { return x.cadreTier === '核心策劃'; });
  const reserveCount = countWhere_(formal, function (x) { return x.cadreTier === '儲備核心'; });

  return {
    meta: {
      title: '澎湖崇慧青少年志工隊－組織與名冊統計',
      generatedAt: Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss'),
      timezone: 'Asia/Taipei',
      sourceMode: 'live-apps-script',
      deidentified: true,
      piiNotice: '本資料完全排除姓名、電話、LINE ID、出生年月日、緊急聯絡人與推薦人姓名，僅含去個資統計與組織分類。'
    },
    summary: {
      totalRegistered: records.length,
      formalCount: statusCounts.formal,
      pendingContactCount: statusCounts.pendingContact,
      interviewedCount: statusCounts.interviewed,
      deferredCount: statusCounts.deferred,
      otherStatusCount: statusCounts.other,
      conversionRate: records.length > 0 ? Number((statusCounts.formal / records.length).toFixed(4)) : 0,
      totalTemples: temples.length,
      activeTemples: activeTemplesCount,
      formalVolunteersCount: formalVolunteers.length,
      assignedVolunteersCount: assignedVolunteers,
      unassignedVolunteersCount: unassignedVolunteers,
      groupingRate: formalVolunteers.length > 0 ? Number((assignedVolunteers / formalVolunteers.length).toFixed(4)) : 0,
      coreCount: coreCount,
      coreTargetMin: BRIEFING_API_CONFIG.TARGET_CORE_MIN,
      coreTargetMax: BRIEFING_API_CONFIG.TARGET_CORE_MAX,
      coreAchievementRate: Number((coreCount / BRIEFING_API_CONFIG.TARGET_CORE_MIN).toFixed(4)),
      reserveCount: reserveCount
    },
    sectors: sectors,
    temples: templeStats,
    functionalGroups: functionalGroups,
    classes: classes,
    titles: titles,
    cadreTiers: cadreTiers,
    // 僅輸出已納入正式名冊的去個資欄位供前端篩選，不暴露待聯繫／暫緩人員明細以降低反推風險
    deidentifiedRows: formal
  };
}

function getTempleList_(ss) {
  const cfg = ss.getSheetByName(BRIEFING_API_CONFIG.CONFIG_SHEET_NAME);
  if (!cfg) return BRIEFING_API_CONFIG.DEFAULT_TEMPLES.slice();
  const vals = cfg.getRange('A5:A20').getDisplayValues()
    .map(function (r) { return String(r[0] || '').trim(); })
    .filter(function (v) { return v.length > 0; });
  return vals.length > 0 ? vals : BRIEFING_API_CONFIG.DEFAULT_TEMPLES.slice();
}

function mapIdentityToSector_(identity) {
  if (identity === '社會青年') return '社會界';
  if (identity === '大專(學)生' || identity === '高中生') return '學界';
  if (identity === '國中' || identity === '國小') return '青少年界';
  return '其他';
}

function countWhere_(arr, pred) {
  let n = 0;
  for (let i = 0; i < arr.length; i++) {
    if (pred(arr[i])) n++;
  }
  return n;
}

/**
 * 測試函式：可在 Apps Script 編輯器內直接執行，確認輸出完全不含個資
 */
function testBuildPayload() {
  const payload = buildDeidentifiedBriefingPayload_();
  Logger.log(JSON.stringify(payload, null, 2));
}
