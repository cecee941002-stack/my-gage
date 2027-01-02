// =========================================================================
    // 1. PWA ICON & DYNAMIC MANIFEST GENERATOR (Blue Rounded Square + White Wallet)
    // =========================================================================
    function setupPWA() {
      try {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const r = 112;
        ctx.fillStyle = '#2563EB';
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(size - r, 0);
        ctx.quadraticCurveTo(size, 0, size, r);
        ctx.lineTo(size, size - r);
        ctx.quadraticCurveTo(size, size, size - r, size);
        ctx.lineTo(r, size);
        ctx.quadraticCurveTo(0, size, 0, size - r);
        ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 28;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.roundRect(118, 152, 260, 208, 38);
        ctx.stroke();

        ctx.fillStyle = '#2563EB';
        ctx.beginPath();
        ctx.roundRect(288, 214, 114, 84, 22);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(334, 256, 13, 0, Math.PI * 2);
        ctx.fill();

        const pngUrl = canvas.toDataURL('image/png');
        const fav = document.getElementById('dynamic-favicon');
        const apple = document.getElementById('dynamic-apple-icon');
        if (fav) fav.href = pngUrl;
        if (apple) apple.href = pngUrl;

        const manifestObj = {
          name: '나의 가계',
          short_name: '나의 가계',
          description: '현대카드 자동 연동 & 스마트 지출 관리',
          start_url: '.',
          display: 'standalone',
          background_color: '#F4F8FF',
          theme_color: '#2563EB',
          icons: [
            { src: pngUrl, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
          ]
        };
        const blob = new Blob([JSON.stringify(manifestObj)], { type: 'application/manifest+json' });
        const manifestLink = document.getElementById('dynamic-manifest');
        if (manifestLink) manifestLink.href = URL.createObjectURL(blob);
      } catch (e) {
        // Ignore if canvas/manifest is restricted
      }
    }

    // =========================================================================
    // 2. STORAGE KEYS, DEFAULT DATA & CLOUD CONFIG
    // =========================================================================
    const LOCAL_DATA_KEY = 'my_gage_local_data_v1';
    const CLOUD_CONFIG_KEY = 'my_gage_cloud_config';

    const TODAY = new Date();
    const CURRENT_YEAR = TODAY.getFullYear();
    const CURRENT_MONTH = `${CURRENT_YEAR}-${String(TODAY.getMonth() + 1).padStart(2, '0')}`;
    const TODAY_ISO = `${CURRENT_MONTH}-${String(TODAY.getDate()).padStart(2, '0')}`;

    const COLOR_PALETTE = [
      '#F87171', '#FBBF24', '#2563EB', '#10B981',
      '#A78BFA', '#14B8A6', '#0EA5E9', '#F97316', '#64748B'
    ];

    const DEFAULT_SETTINGS = {
      monthlyBudget: 2000000,
      deductFixedAtStart: true,
      dashboardChartType: 'bar',
      merchantAliases: {},
      fixedCosts: [
        { id: 'fc1', name: '휴대폰요금', amount: 55000, category: '통신비', method: '현대카드', day: 25, paidMonths: { [CURRENT_MONTH]: true }, active: true, memo: '3개월 특가(~27.02) 이후 ₩109,000' },
        { id: 'fc2', name: '쿠팡 와우', amount: 8930, category: '생활', method: '현대카드', day: 10, paidMonths: { [CURRENT_MONTH]: true }, active: true, memo: '매달 10일 자동결제' },
        { id: 'fc3', name: 'KB손해보험', amount: 37361, category: '생활', method: '토스뱅크', day: 15, paidMonths: { [CURRENT_MONTH]: true }, active: true, memo: '매달 15일 고정 납부' },
        { id: 'fc4', name: '주택청약', amount: 30000, category: '생활', method: '토스뱅크', day: 20, paidMonths: { [CURRENT_MONTH]: true }, active: true, memo: '매달 20일 자동이체' },
        { id: 'fc5', name: '가스/전기세', amount: 28279, category: '생활', method: '현대카드', day: 25, paidMonths: {}, active: false, memo: '계절별 변동 공과금' }
      ],
      categories: [
        { name: '마트/쇼핑', emoji: '🛒', color: '#F87171', type: 'expense' },
        { name: '외식/카페', emoji: '☕', color: '#10B981', type: 'expense' },
        { name: '통신비', emoji: '📱', color: '#2563EB', type: 'expense' },
        { name: '멍청비용', emoji: '💸', color: '#A78BFA', type: 'expense' },
        { name: '여행/문화', emoji: '✈️', color: '#0EA5E9', type: 'expense' },
        { name: '편의점', emoji: '🏪', color: '#FBBF24', type: 'expense' },
        { name: '교통', emoji: '⛽', color: '#14B8A6', type: 'expense' },
        { name: '생활', emoji: '🏠', color: '#6366F1', type: 'expense' },
        { name: '기타', emoji: '📦', color: '#64748B', type: 'expense' },
        { name: '급여소득', emoji: '💰', color: '#EF4444', type: 'income' },
        { name: '당근/부수입', emoji: '🥕', color: '#F97316', type: 'income' }
      ],
      methods: [
        { id: 'pm1', name: '현대카드', color: '#2563EB' },
        { id: 'pm2', name: '신한카드', color: '#0EA5E9' },
        { id: 'pm3', name: '토스뱅크', color: '#10B981' },
        { id: 'pm4', name: '현금', color: '#64748B' }
      ],
      challenges: [
        { category: '외식/카페', target: 400000 },
        { category: '멍청비용', target: 100000 },
        { category: '여행/문화', target: 300000 },
        { category: '마트/쇼핑', target: 300000 }
      ]
    };

    const SAMPLE_TRANSACTIONS = [
      { id: 's102', date: `${CURRENT_MONTH}-25`, merchant: '주식회사페이오티', amount: 10000, type: 'expense', category: '', method: '현대카드' },
      { id: 's103', date: `${CURRENT_MONTH}-25`, merchant: 'GS25', amount: 4300, type: 'expense', category: '편의점', method: '현대카드' },
      { id: 's104', date: `${CURRENT_MONTH}-25`, merchant: '코스트코', amount: 163570, type: 'expense', category: '마트/쇼핑', method: '현대카드' },
      { id: 's105', date: `${CURRENT_MONTH}-25`, merchant: '당근마켓', amount: 30000, type: 'income', category: '당근/부수입', method: '현금' },
      { id: 's106', date: `${CURRENT_MONTH}-23`, merchant: '수원도시공사', amount: 3500, type: 'expense', category: '', method: '현대카드' },
      { id: 's107', date: `${CURRENT_MONTH}-23`, merchant: '주유소', amount: 50000, type: 'expense', category: '교통', method: '현대카드' },
      { id: 's108', date: `${CURRENT_MONTH}-18`, merchant: '스타벅스', amount: 11900, type: 'expense', category: '외식/카페', method: '토스뱅크' },
      { id: 's109', date: `${CURRENT_MONTH}-16`, merchant: '배달의민족 야식', amount: 26639, type: 'expense', category: '멍청비용', method: '토스뱅크' },
      { id: 's110', date: `${CURRENT_MONTH}-14`, merchant: '뮤지컬 예매', amount: 110000, type: 'expense', category: '여행/문화', method: '신한카드' },
      { id: 's111', date: `${CURRENT_MONTH}-10`, merchant: '급여소득', amount: 4320000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's201', date: `${CURRENT_YEAR}-01-10`, merchant: '1월 급여', amount: 3800000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's202', date: `${CURRENT_YEAR}-01-20`, merchant: '1월 생활비', amount: 2500000, type: 'expense', category: '생활', method: '현대카드' },
      { id: 's203', date: `${CURRENT_YEAR}-02-10`, merchant: '2월 급여', amount: 3450000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's204', date: `${CURRENT_YEAR}-02-18`, merchant: '2월 생활비', amount: 2150000, type: 'expense', category: '생활', method: '현대카드' },
      { id: 's205', date: `${CURRENT_YEAR}-03-10`, merchant: '3월 급여', amount: 3920000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's206', date: `${CURRENT_YEAR}-03-22`, merchant: '3월 생활비', amount: 2480000, type: 'expense', category: '생활', method: '현대카드' },
      { id: 's207', date: `${CURRENT_YEAR}-06-10`, merchant: '6월 급여', amount: 4100000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's208', date: `${CURRENT_YEAR}-06-25`, merchant: '6월 생활비', amount: 2720000, type: 'expense', category: '생활', method: '현대카드' },
      { id: 's209', date: `${CURRENT_YEAR}-10-10`, merchant: '10월 급여', amount: 3900000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's210', date: `${CURRENT_YEAR}-10-21`, merchant: '10월 생활비', amount: 2650000, type: 'expense', category: '생활', method: '현대카드' },
      { id: 's211', date: `${CURRENT_YEAR}-11-10`, merchant: '11월 급여', amount: 4200000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's212', date: `${CURRENT_YEAR}-11-24`, merchant: '11월 생활비', amount: 2700000, type: 'expense', category: '생활', method: '현대카드' },
      { id: 's301', date: `${CURRENT_YEAR - 2}-06-15`, merchant: `${CURRENT_YEAR - 2}년 연소득`, amount: 42000000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's302', date: `${CURRENT_YEAR - 2}-09-20`, merchant: `${CURRENT_YEAR - 2}년 연지출`, amount: 31200000, type: 'expense', category: '생활', method: '현대카드' },
      { id: 's303', date: `${CURRENT_YEAR - 1}-06-15`, merchant: `${CURRENT_YEAR - 1}년 연소득`, amount: 48500000, type: 'income', category: '급여소득', method: '현금' },
      { id: 's304', date: `${CURRENT_YEAR - 1}-09-20`, merchant: `${CURRENT_YEAR - 1}년 연지출`, amount: 34800000, type: 'expense', category: '생활', method: '현대카드' }
    ];

    let cloudConfig = loadCloudConfig();
    let appState = loadLocalState();
    let ui = {
      activeTab: 'home',
      month: CURRENT_MONTH,
      selectedDate: null,
      dashView: 'graph',
      trendMode: 'monthly',
      isSyncing: false,
      modalTxType: 'expense',
      selectedMethodColor: '#2563EB',
      selectedNewCatColor: '#F87171',
      selectedEditCatColor: '#F87171'
    };

    let donutChart = null;
    let trendChart = null;
    let fixedChart = null;

    function deepClone(obj) {
      try {
        return JSON.parse(JSON.stringify(obj));
      } catch (e) {
        return obj;
      }
    }

    function loadCloudConfig() {
      try {
        const raw = localStorage.getItem(CLOUD_CONFIG_KEY);
        if (!raw) return { scriptUrl: '', secretKey: '' };
        const parsed = JSON.parse(raw);
        return { scriptUrl: parsed.scriptUrl || '', secretKey: parsed.secretKey || '' };
      } catch (e) {
        return { scriptUrl: '', secretKey: '' };
      }
    }

    function saveCloudConfig(url, key) {
      cloudConfig = { scriptUrl: url.trim(), secretKey: key.trim() };
      localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(cloudConfig));
    }

    function isCloudConnected() {
      return Boolean(cloudConfig.scriptUrl && cloudConfig.secretKey);
    }

    /**
     * Normalizes a fixed cost item and migrates legacy boolean `paid: true`
     * into `paidMonths: { [CURRENT_MONTH]: true }`.
     * Because paid status is tracked per YYYY-MM key, any new month (e.g. 2027-01)
     * automatically starts unpaid while preserving historical months!
     */
    function normalizeFixedCost(fc) {
      const dayNum = Math.min(31, Math.max(1, Number(fc.day) || 15));
      let paidMonths = {};
      if (fc.paidMonths && typeof fc.paidMonths === 'object' && !Array.isArray(fc.paidMonths)) {
        Object.entries(fc.paidMonths).forEach(([k, v]) => {
          if (v && /^\d{4}-\d{2}$/.test(k)) paidMonths[k] = true;
        });
      } else if (fc.paid === true) {
        // Legacy migration: assign legacy single-boolean paid flag to CURRENT_MONTH
        paidMonths[CURRENT_MONTH] = true;
      }
      return {
        id: String(fc.id || ('fc_' + Date.now())),
        name: String(fc.name || '고정비').trim(),
        amount: Math.abs(Number(fc.amount) || 0),
        category: String(fc.category || '생활').trim() || '생활',
        method: String(fc.method || '현대카드').trim() || '현대카드',
        day: dayNum,
        paidMonths,
        active: fc.active !== false,
        memo: String(fc.memo || '').trim()
      };
    }

    function isFixedPaidForMonth(fc, monthStr = ui.month) {
      return Boolean(fc && fc.paidMonths && fc.paidMonths[monthStr]);
    }

    function setFixedPaidForMonth(fc, monthStr, isPaid) {
      if (!fc.paidMonths || typeof fc.paidMonths !== 'object') {
        fc.paidMonths = {};
      }
      if (isPaid) {
        fc.paidMonths[monthStr] = true;
      } else {
        delete fc.paidMonths[monthStr];
      }
    }

    function normalizeTx(tx) {
      const rawType = String(tx.type || 'expense').trim();
      const type = (rawType === 'income' || rawType === '수입') ? 'income' : 'expense';
      const rawCat = String(tx.category || '').trim();
      const idStr = String(tx.id || ('tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)));
      const rawMerchant = String(tx.merchant || '내역').trim();
      const aliases = (typeof appState !== 'undefined' && appState && appState.settings && appState.settings.merchantAliases) || {};
      const mappedMerchant = aliases[rawMerchant] || rawMerchant;
      const rawDate = String(tx.date || TODAY_ISO).trim().slice(0, 10);
      const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : TODAY_ISO;
      return {
        id: idStr,
        date: safeDate,
        merchant: mappedMerchant,
        amount: Math.abs(Number(String(tx.amount || 0).replace(/[^0-9.-]/g, '')) || 0),
        type,
        category: rawCat === '미분류' ? '' : rawCat,
        method: String(tx.method || '현대카드').trim(),
        isFixed: Boolean(tx.isFixed || idStr.startsWith('fixed_')),
        fixedId: tx.fixedId || (idStr.startsWith('fixed_') ? idStr.split('_')[1] : '')
      };
    }

    function loadLocalState() {
      try {
        const raw = localStorage.getItem(LOCAL_DATA_KEY);
        if (!raw) {
          return {
            transactions: SAMPLE_TRANSACTIONS.map(normalizeTx),
            settings: mergeSettings(DEFAULT_SETTINGS)
          };
        }
        const parsed = JSON.parse(raw);
        return {
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions.map(normalizeTx) : [],
          settings: mergeSettings(parsed.settings)
        };
      } catch (e) {
        return {
          transactions: SAMPLE_TRANSACTIONS.map(normalizeTx),
          settings: mergeSettings(DEFAULT_SETTINGS)
        };
      }
    }

    function mergeSettings(incoming) {
      if (!incoming || typeof incoming !== 'object') return mergeSettings(DEFAULT_SETTINGS);
      const rawFixed = Array.isArray(incoming.fixedCosts) ? incoming.fixedCosts : DEFAULT_SETTINGS.fixedCosts;
      return {
        monthlyBudget: Number(incoming.monthlyBudget) > 0 ? Number(incoming.monthlyBudget) : DEFAULT_SETTINGS.monthlyBudget,
        deductFixedAtStart: typeof incoming.deductFixedAtStart === 'boolean' ? incoming.deductFixedAtStart : DEFAULT_SETTINGS.deductFixedAtStart,
        dashboardChartType: incoming.dashboardChartType === 'line' ? 'line' : 'bar',
        merchantAliases: (incoming.merchantAliases && typeof incoming.merchantAliases === 'object' && !Array.isArray(incoming.merchantAliases)) ? { ...incoming.merchantAliases } : {},
        fixedCosts: rawFixed.map(normalizeFixedCost),
        categories: Array.isArray(incoming.categories) && incoming.categories.length ? incoming.categories : deepClone(DEFAULT_SETTINGS.categories),
        methods: Array.isArray(incoming.methods) && incoming.methods.length ? incoming.methods : deepClone(DEFAULT_SETTINGS.methods),
        challenges: Array.isArray(incoming.challenges) ? incoming.challenges : deepClone(DEFAULT_SETTINGS.challenges)
      };
    }

    function saveLocalState() {
      try {
        localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(appState));
      } catch (e) {
        showToast('로컬 저장 공간이 부족합니다.');
      }
    }

    // =========================================================================
    // 2-1. FIXED COST <-> HOME TRANSACTIONS SYNC ENGINE (PER MONTH)
    // =========================================================================
    function getClampedDateForMonth(monthStr, dayNum) {
      const [y, m] = monthStr.split('-').map(Number);
      const maxDay = new Date(y, m, 0).getDate();
      const d = Math.min(maxDay, Math.max(1, Number(dayNum) || 15));
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }

    /**
     * Synchronizes paid & active fixed costs into Home tab transactions for `monthStr`.
     * Uses deterministic ID `fixed_${fc.id}_${monthStr}` so there are never duplicates.
     */
    function syncFixedCostsToTransactions(monthStr = ui.month, pushCloud = false) {
      const activeIds = new Set(appState.settings.fixedCosts.map((f) => f.id));

      // Remove orphaned fixed transactions for this month whose fixed cost was deleted
      appState.transactions = appState.transactions.filter((tx) => {
        const prefix = 'fixed_';
        if (tx.id.startsWith(prefix) && tx.id.endsWith(`_${monthStr}`)) {
          const extractedId = tx.id.slice(prefix.length, -(monthStr.length + 1));
          if (!activeIds.has(extractedId)) {
            if (pushCloud) postToCloud({ action: 'delete', id: tx.id });
            return false;
          }
        }
        return true;
      });

      appState.settings.fixedCosts.forEach((fc) => {
        const deterministicId = `fixed_${fc.id}_${monthStr}`;
        const existingIdx = appState.transactions.findIndex((t) => t.id === deterministicId);
        const isPaid = isFixedPaidForMonth(fc, monthStr);
        const shouldExist = Boolean(fc.active && isPaid && Number(fc.amount) > 0);

        if (shouldExist) {
          const fixedTx = normalizeTx({
            id: deterministicId,
            date: getClampedDateForMonth(monthStr, fc.day),
            merchant: fc.name,
            amount: fc.amount,
            type: 'expense',
            category: fc.category || '생활',
            method: fc.method || '현대카드',
            isFixed: true,
            fixedId: fc.id
          });

          if (existingIdx > -1) {
            const prev = appState.transactions[existingIdx];
            const changed =
              prev.date !== fixedTx.date ||
              prev.merchant !== fixedTx.merchant ||
              prev.amount !== fixedTx.amount ||
              prev.category !== fixedTx.category ||
              prev.method !== fixedTx.method;
            appState.transactions[existingIdx] = fixedTx;
            if (changed && pushCloud) postToCloud({ action: 'update', tx: fixedTx });
          } else {
            appState.transactions.push(fixedTx);
            if (pushCloud) postToCloud({ action: 'add', tx: fixedTx });
          }
        } else if (existingIdx > -1) {
          appState.transactions.splice(existingIdx, 1);
          if (pushCloud) postToCloud({ action: 'delete', id: deterministicId });
        }
      });

      saveLocalState();
    }

    // =========================================================================
    // 3. GOOGLE SHEETS (APPS SCRIPT) REAL API LAYER
    // =========================================================================
    function setSyncSpinning(spinning) {
      ui.isSyncing = spinning;
      const icon = document.getElementById('syncIcon');
      if (icon) icon.classList.toggle('animate-sync-spin', spinning);
    }

    async function fetchFromCloud(silent = false) {
      if (!isCloudConnected()) return false;
      setSyncSpinning(true);
      try {
        const url = `${cloudConfig.scriptUrl}?key=${encodeURIComponent(cloudConfig.secretKey)}`;
        const res = await fetch(url, { method: 'GET', redirect: 'follow' });
        const data = await res.json();
        if (!data || !data.ok) {
          throw new Error((data && data.error) || '동기화 응답 오류');
        }
        if (data.settings) {
          appState.settings = mergeSettings(data.settings);
        }
        appState.transactions = Array.isArray(data.transactions) ? data.transactions.map(normalizeTx) : [];
        syncFixedCostsToTransactions(ui.month, false);
        saveLocalState();
        renderAll();
        if (!silent) showToast('구글 시트와 동기화되었습니다.');
        return true;
      } catch (err) {
        showToast(`동기화 실패: ${err.message}`);
        return false;
      } finally {
        setSyncSpinning(false);
      }
    }

    async function postToCloud(payload) {
      saveLocalState();
      if (!isCloudConnected()) return;
      setSyncSpinning(true);
      try {
        const res = await fetch(cloudConfig.scriptUrl, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ key: cloudConfig.secretKey, ...payload })
        });
        const data = await res.json();
        if (!data || !data.ok) {
          throw new Error((data && data.error) || '저장 실패');
        }
      } catch (err) {
        showToast(`구글 시트 저장 오류: ${err.message}`);
      } finally {
        setSyncSpinning(false);
      }
    }

    function syncSettingsToCloud() {
      postToCloud({ action: 'saveSettings', settings: appState.settings });
    }

    // =========================================================================
    // 4. UTILITIES ('00만원' ROUNDING HELPER)
    // =========================================================================
    const fmtKRW = (n) => '₩' + Math.round(Number(n || 0)).toLocaleString('ko-KR');
    const fmtNum = (n) => Math.round(Number(n || 0)).toLocaleString('ko-KR');

    function fmtManwon(n, showPlus = false) {
      const raw = Number(n || 0);
      const sign = raw < 0 ? '-' : (showPlus && raw > 0 ? '+' : '');
      const man = Math.round(Math.abs(raw) / 10000);
      return `${sign}${man.toLocaleString('ko-KR')}만원`;
    }

    function getCategoryMeta(catName) {
      if (!catName) return { name: '미분류', emoji: '❓', color: '#F97316' };
      const found = appState.settings.categories.find((c) => c.name === catName);
      return found || { name: catName, emoji: '📦', color: '#64748B' };
    }

    function getMonthTransactions(mStr = ui.month) {
      return (appState.transactions || []).filter((t) => t && typeof t.date === 'string' && t.date.startsWith(mStr));
    }

    function getMonthSpend(mStr = ui.month) {
      return getMonthTransactions(mStr)
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    }

    function getMonthIncome(mStr = ui.month) {
      return getMonthTransactions(mStr)
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    }

    function getActiveFixedTotal() {
      return appState.settings.fixedCosts
        .filter((f) => f.active)
        .reduce((sum, f) => sum + Number(f.amount || 0), 0);
    }

    function getUnpaidActiveFixedTotal(monthStr = ui.month) {
      return appState.settings.fixedCosts
        .filter((f) => f.active && !isFixedPaidForMonth(f, monthStr))
        .reduce((sum, f) => sum + Number(f.amount || 0), 0);
    }

    function showToast(msg) {
      const box = document.getElementById('toastBox');
      document.getElementById('toastText').textContent = msg;
      box.classList.remove('hidden');
      clearTimeout(showToast._timer);
      showToast._timer = setTimeout(() => box.classList.add('hidden'), 2600);
    }

    function renderColorSwatches(containerId, currentColor, onSelect) {
      const el = document.getElementById(containerId);
      el.innerHTML = COLOR_PALETTE.map((c) => {
        const active = c === currentColor;
        return `<button type="button" data-color="${c}" class="w-6 h-6 rounded-full transition ${active ? 'ring-2 ring-offset-2 ring-ink scale-110' : ''}" style="background:${c}"></button>`;
      }).join('');
      el.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          onSelect(btn.dataset.color);
          renderColorSwatches(containerId, btn.dataset.color, onSelect);
        });
      });
    }

    // =========================================================================
    // 5. NAVIGATION & HEADER
    // =========================================================================
    function switchTab(tab) {
      ui.activeTab = tab;
      ['fixed', 'home', 'dashboard', 'challenge'].forEach((t) => {
        document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tab);
      });
      document.querySelectorAll('.nav-btn').forEach((btn) => {
        const active = btn.dataset.tab === tab;
        btn.classList.toggle('text-[#2563EB]', active);
        btn.classList.toggle('font-bold', active);
        btn.classList.toggle('text-muted', !active);
        btn.classList.toggle('font-medium', !active);
      });
      renderCurrentTab();
    }

    function changeMonth(delta) {
      const [y, m] = ui.month.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      ui.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      ui.selectedDate = null;
      syncFixedCostsToTransactions(ui.month, false);
      renderAll();
    }

    function renderHeaderBadges() {
      const [y, m] = ui.month.split('-').map(Number);
      document.querySelectorAll('.month-label').forEach((el) => {
        el.textContent = `${y}년 ${m}월`;
      });
      document.getElementById('fixedSummaryTitle').textContent = `${m}월 고정비 요약`;
      document.getElementById('homeSummaryTitle').textContent = `${m}월 지출 현황`;

      const uncatCount = appState.transactions.filter((t) => !t.category).length;
      document.getElementById('manageDot').classList.toggle('hidden', isCloudConnected() && uncatCount === 0);

      const connected = isCloudConnected();
      document.getElementById('connectCloudBanner').classList.toggle('hidden', connected);
      const pill = document.getElementById('cloudStatusPill');
      pill.textContent = connected ? '☁️ 구글 시트 연동됨' : '로컬 체험 모드';
      pill.className = `px-2 py-0.5 rounded-full text-[10px] font-bold ${connected ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-muted'}`;
    }

    // =========================================================================
    // 6. TAB 1: 고정비 (Per-Month Paid Tracking & Auto-Reset on New Month)
    // =========================================================================
    function renderFixed() {
      const fixedList = appState.settings.fixedCosts;
      const activeList = fixedList.filter((f) => f.active);
      const total = getActiveFixedTotal();
      const paidList = activeList.filter((f) => isFixedPaidForMonth(f, ui.month));
      const unpaidAmt = getUnpaidActiveFixedTotal(ui.month);
      const pct = activeList.length ? Math.round((paidList.length / activeList.length) * 100) : 0;

      const preBtn = document.getElementById('preDeductToggleBtn');
      const isPre = appState.settings.deductFixedAtStart;
      preBtn.className = `px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
        isPre ? 'bg-blue-50 text-[#2563EB] border border-blue-200' : 'bg-slate-100 text-muted border border-slate-200'
      }`;
      preBtn.textContent = isPre ? '🔒 미납 고정비 선차감 ON' : '🔓 미납 고정비 선차감 OFF';

      document.getElementById('fixedTotalAmount').textContent = fmtKRW(total);
      document.getElementById('fixedPreDeductDesc').textContent = isPre
        ? `납부완료 항목은 홈 지출에 즉시 반영되고, 미납 고정비 ${fmtKRW(unpaidAmt)}만 남은 예산에서 선차감됩니다.`
        : '납부완료 체크 시 홈 달력·내역에 자동 기록되며, 새 달이 시작되면 자동으로 미납 상태로 리셋됩니다.';

      document.getElementById('fixedProgressText').textContent = `${activeList.length}건 중 ${paidList.length}건 납부 완료 · 잔여 ${fmtKRW(unpaidAmt)}`;
      document.getElementById('fixedProgressPct').textContent = `${pct}%`;
      document.getElementById('fixedProgressBar').style.width = `${pct}%`;

      const container = document.getElementById('fixedListContainer');
      if (!fixedList.length) {
        container.innerHTML = '<p class="py-6 text-center text-xs text-muted">등록된 고정비가 없어요.</p>';
        return;
      }

      container.innerHTML = fixedList.map((f) => {
        const meta = getCategoryMeta(f.category || '생활');
        const isPaid = isFixedPaidForMonth(f, ui.month);
        const statusBtn = f.active
          ? `<button type="button" data-paid-id="${f.id}" class="fixed-paid-btn px-2 py-0.5 rounded-full text-[10px] font-bold transition ${
              isPaid ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-slate-100 text-slate-500'
            }">${isPaid ? '✓ 납부완료' : '미납'}</button>`
          : '';

        return `
          <div class="py-3 flex items-center justify-between gap-2.5 transition-opacity duration-200 ${f.active ? 'opacity-100' : 'opacity-40'}">
            <div data-edit-fixed="${f.id}" class="fixed-edit-trigger flex-1 min-w-0 cursor-pointer">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-extrabold text-ink truncate">${f.name}</span>
                <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold" style="background:${meta.color}18; color:${meta.color}">${meta.emoji} ${meta.name}</span>
                ${statusBtn}
              </div>
              <div class="flex items-center gap-1.5 mt-1 flex-wrap">
                <span class="text-sm font-extrabold text-ink tabular-nums">${fmtKRW(f.amount)}</span>
                <span class="text-[10px] font-semibold text-muted">· ${f.method || '현대카드'} · 매달 ${f.day || 15}일</span>
              </div>
              ${f.memo ? `<p class="text-[11px] text-muted truncate mt-0.5">${f.memo}</p>` : ''}
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" data-toggle-id="${f.id}" class="fixed-active-btn w-11 h-6 rounded-full p-0.5 transition ${f.active ? 'bg-[#2563EB]' : 'bg-slate-300'}" aria-label="${f.name} ON/OFF">
                <span class="block w-5 h-5 rounded-full bg-white shadow transition-transform ${f.active ? 'translate-x-5' : 'translate-x-0'}"></span>
              </button>
              <button type="button" data-del-id="${f.id}" class="fixed-del-btn w-7 h-7 rounded-lg hover:bg-red-50 text-red-500/80 hover:text-red-600 flex items-center justify-center transition" aria-label="${f.name} 삭제">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        `;
      }).join('');

      document.querySelectorAll('.fixed-edit-trigger').forEach((el) => {
        el.addEventListener('click', () => openFixedModal(el.dataset.editFixed));
      });
      document.querySelectorAll('.fixed-paid-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const item = appState.settings.fixedCosts.find((i) => i.id === btn.dataset.paidId);
          if (item) {
            const nextPaid = !isFixedPaidForMonth(item, ui.month);
            setFixedPaidForMonth(item, ui.month, nextPaid);
            syncFixedCostsToTransactions(ui.month, true);
            syncSettingsToCloud();
            renderAll();
            showToast(nextPaid
              ? `'${item.name}' 납부완료! 홈 내역에 반영되었어요.`
              : `'${item.name}' 미납으로 변경되어 홈 내역에서 제외했어요.`
            );
          }
        });
      });
      document.querySelectorAll('.fixed-active-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const item = appState.settings.fixedCosts.find((i) => i.id === btn.dataset.toggleId);
          if (item) {
            item.active = !item.active;
            syncFixedCostsToTransactions(ui.month, true);
            syncSettingsToCloud();
            renderAll();
          }
        });
      });
      document.querySelectorAll('.fixed-del-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const item = appState.settings.fixedCosts.find((i) => i.id === btn.dataset.delId);
          if (item) {
            appState.settings.fixedCosts = appState.settings.fixedCosts.filter((i) => i.id !== item.id);
            syncFixedCostsToTransactions(ui.month, true);
            syncSettingsToCloud();
            renderAll();
            showToast(`'${item.name}' 고정비를 삭제했어요.`);
          }
        });
      });
    }

    // =========================================================================
    // 7. TAB 2: 홈 (Home)
    // =========================================================================
    function renderHome() {
      const totalSpend = getMonthSpend();
      // Only deduct active UNPAID fixed costs for `ui.month` when pre-deduction is enabled
      const unpaidFixedDeduct = appState.settings.deductFixedAtStart ? getUnpaidActiveFixedTotal(ui.month) : 0;
      const availBudget = Math.max(1, appState.settings.monthlyBudget - unpaidFixedDeduct);
      const remaining = availBudget - totalSpend;

      document.getElementById('homeTotalSpend').textContent = fmtKRW(totalSpend);
      document.getElementById('homeRemainingBudget').textContent = fmtKRW(remaining);
      document.getElementById('homeRemainingBudget').className = `text-[22px] font-extrabold tabular-nums tracking-tight mt-0.5 ${remaining < 0 ? 'text-red-500' : 'text-[#2563EB]'}`;
      document.getElementById('homePreDeductBadge').classList.toggle('hidden', !appState.settings.deductFixedAtStart || unpaidFixedDeduct === 0);

      const [y, m] = ui.month.split('-').map(Number);
      const daysInMonth = new Date(y, m, 0).getDate();
      const elapsedPct = ui.month < CURRENT_MONTH ? 100 : ui.month > CURRENT_MONTH ? 0 : Math.min(100, Math.round((TODAY.getDate() / daysInMonth) * 100));
      const usedPct = Math.min(100, Math.round((totalSpend / availBudget) * 100));

      let status = '여유', pillCls = 'bg-blue-50 text-[#2563EB]', barCls = 'bg-[#2563EB]';
      if (usedPct > elapsedPct + 10 || remaining < 0) {
        status = '주의'; pillCls = 'bg-red-50 text-red-600'; barCls = 'bg-red-500';
      } else if (usedPct > elapsedPct - 10) {
        status = '적정'; pillCls = 'bg-amber-50 text-amber-700'; barCls = 'bg-amber-500';
      }
      const pill = document.getElementById('paceStatusPill');
      pill.textContent = status;
      pill.className = `px-2 py-0.5 rounded-full text-[10px] font-extrabold ${pillCls}`;
      document.getElementById('paceDetailText').textContent = `월 ${elapsedPct}% 경과 · 예산 ${usedPct}% 사용`;
      const bar = document.getElementById('paceUsedBar');
      bar.style.width = `${usedPct}%`;
      bar.className = `h-full rounded-full transition-all duration-300 ${barCls}`;
      document.getElementById('paceMonthMarker').style.left = `${elapsedPct}%`;

      // Unclassified Banner
      const uncatCount = appState.transactions.filter((t) => !t.category).length;
      document.getElementById('uncategorizedBanner').classList.toggle('hidden', uncatCount === 0);
      document.getElementById('uncategorizedBannerText').textContent = `⚡ 미분류 내역 ${uncatCount}건 확인하기`;

      // Large Money Calendar
      const grid = document.getElementById('calendarGrid');
      grid.innerHTML = '';
      const firstDay = new Date(y, m - 1, 1).getDay();
      for (let i = 0; i < firstDay; i++) grid.innerHTML += '<div></div>';

      for (let d = 1; d <= daysInMonth; d++) {
        const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const dayTxs = appState.transactions.filter((t) => t.date === iso);
        const dayExp = dayTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
        const dayInc = dayTxs.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
        const isBilling = d === 25;
        const isSelected = ui.selectedDate === iso;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `min-h-[72px] px-0.5 py-2 rounded-xl flex flex-col items-center justify-start transition ${
          isSelected ? 'bg-[#EFF6FF] ring-1 ring-[#2563EB]/60' : 'hover:bg-slate-50'
        }`;
        btn.innerHTML = `
          <div class="flex flex-col items-center gap-0.5">
            <span class="text-[13px] font-bold tabular-nums leading-none ${isSelected ? 'text-[#2563EB]' : 'text-ink'}">${d}</span>
            ${isBilling ? '<span class="px-1 py-[1px] rounded bg-[#2563EB] text-white text-[8px] font-extrabold leading-none">결제일</span>' : ''}
          </div>
          <div class="mt-2 flex flex-col items-center leading-[1.25] w-full overflow-hidden">
            ${dayExp > 0 ? `<span class="text-[10px] font-bold text-[#2563EB] tabular-nums truncate w-full">-${fmtNum(dayExp)}</span>` : ''}
            ${dayInc > 0 ? `<span class="text-[10px] font-bold text-red-500 tabular-nums truncate w-full">+${fmtNum(dayInc)}</span>` : ''}
          </div>
        `;
        btn.addEventListener('click', () => {
          ui.selectedDate = ui.selectedDate === iso ? null : iso;
          renderHome();
        });
        grid.appendChild(btn);
      }

      // Transaction List
      document.getElementById('clearDateFilterBtn').classList.toggle('hidden', !ui.selectedDate);
      document.getElementById('txListTitle').textContent = ui.selectedDate
        ? `${Number(ui.selectedDate.slice(5, 7))}/${Number(ui.selectedDate.slice(8, 10))} 내역`
        : '이달 전체 내역';

      let list = getMonthTransactions();
      if (ui.selectedDate) list = list.filter((t) => t.date === ui.selectedDate);
      list.sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
      document.getElementById('txListCount').textContent = `${list.length}건`;

      const container = document.getElementById('txListContainer');
      if (!list.length) {
        container.innerHTML = '<p class="py-8 text-center text-xs text-muted">표시할 내역이 없어요.</p>';
        return;
      }

      container.innerHTML = list.map((t) => {
        const meta = getCategoryMeta(t.category);
        const amtCls = t.type === 'income' ? 'text-red-500' : 'text-[#2563EB]';
        const catLabel = t.category || '미분류';
        const isFixedTx = Boolean(t.isFixed || String(t.id).startsWith('fixed_'));

        return `
          <div class="py-3 flex items-center justify-between gap-2.5">
            <div data-edit-tx="${t.id}" class="tx-edit-trigger flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer rounded-xl -mx-1.5 px-1.5 py-0.5 hover:bg-slate-50 active:bg-blue-50/50 transition">
              <div class="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 border border-slate-100" style="background:${meta.color}18">${meta.emoji}</div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <p class="text-sm font-bold text-ink truncate">${t.merchant}</p>
                  ${isFixedTx ? '<span class="px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 text-[9px] font-extrabold shrink-0">고정비</span>' : ''}
                </div>
                <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
                  <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold" style="background:${meta.color}20; color:${meta.color}">${catLabel}</span>
                  <span class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-muted">${t.method}</span>
                  <span class="text-[11px] text-muted tabular-nums">${t.date.slice(5).replace('-', '/')}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <p class="text-sm font-extrabold tabular-nums ${amtCls}">
                ${t.type === 'income' ? '+' : '-'}${fmtKRW(t.amount)}
              </p>
              <button type="button" data-del-tx="${t.id}" class="tx-del-btn w-7 h-7 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition" aria-label="내역 삭제">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        `;
      }).join('');

      document.querySelectorAll('.tx-edit-trigger').forEach((el) => {
        el.addEventListener('click', () => openEditTxModal(el.dataset.editTx));
      });

      document.querySelectorAll('.tx-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = String(btn.dataset.delTx);
          if (id.startsWith('fixed_')) {
            const fixedId = id.slice('fixed_'.length, -(ui.month.length + 1));
            const fc = appState.settings.fixedCosts.find((f) => f.id === fixedId);
            if (fc) {
              setFixedPaidForMonth(fc, ui.month, false);
              syncSettingsToCloud();
            }
          }
          appState.transactions = appState.transactions.filter((t) => String(t.id) !== id);
          postToCloud({ action: 'delete', id });
          renderAll();
          showToast('내역을 삭제했어요.');
        });
      });
    }

    // =========================================================================
    // 8. TAB 3: 대시보드 (Dashboard)
    // =========================================================================
    function renderDashboard() {
      const [yNum, mNum] = ui.month.split('-').map(Number);
      const yearStr = String(yNum);
      const monthTxs = getMonthTransactions();
      const monthExp = monthTxs.filter((t) => t.type === 'expense');
      const monthInc = monthTxs.filter((t) => t.type === 'income');

      const totalSpend = getMonthSpend();
      const totalIncome = getMonthIncome();
      const netAmount = totalIncome - totalSpend;

      const extraIncome = monthInc
        .filter((t) => t.category !== '급여소득')
        .reduce((s, t) => s + Number(t.amount || 0), 0);

      // Card 1: 이달의 가계 요약
      document.getElementById('dashSummaryDateLabel').textContent = `${yNum}년 ${mNum}월 총 요약`;
      document.getElementById('dashSummaryIncome').textContent = fmtManwon(totalIncome);
      const extraBadge = document.getElementById('dashIncomeExtraBadge');
      if (extraIncome > 0) {
        extraBadge.textContent = `부수입 ${fmtManwon(extraIncome, true)}`;
        extraBadge.classList.remove('hidden');
      } else {
        extraBadge.classList.add('hidden');
      }

      document.getElementById('dashSummaryExpense').textContent = fmtManwon(totalSpend);
      const netEl = document.getElementById('dashSummaryNet');
      netEl.textContent = fmtManwon(netAmount, true);
      netEl.className = `text-[18px] font-extrabold tabular-nums tracking-tight mt-1 ${
        netAmount < 0 ? 'text-red-500' : 'text-[#10B981]'
      }`;

      const spendRatioPct = totalIncome > 0
        ? Math.min(100, Math.round((totalSpend / totalIncome) * 100))
        : (totalSpend > 0 ? 100 : 0);
      const remainRatioPct = Math.max(0, 100 - spendRatioPct);
      document.getElementById('dashRatioText').textContent = totalIncome > 0
        ? `수입의 ${spendRatioPct}% 지출 중 (남은 돈 ${remainRatioPct}%)`
        : '이번 달 등록된 수입 내역이 없습니다.';
      document.getElementById('dashRatioPct').textContent = `${spendRatioPct}%`;
      document.getElementById('dashSpendRatioBar').style.width = `${spendRatioPct}%`;

      // Card 2: 수익 · 지출 추이 (월별 / 연도별 Toggle + 150만원~ Y-axis + Bar/Line Support)
      const isMonthly = ui.trendMode === 'monthly';
      const chartType = appState.settings.dashboardChartType === 'line' ? 'line' : 'bar';

      document.getElementById('trendModeMonthlyBtn').className = `px-3 py-1 rounded-full transition ${
        isMonthly ? 'bg-[#1E3A8A] text-white' : 'text-muted'
      }`;
      document.getElementById('trendModeYearlyBtn').className = `px-3 py-1 rounded-full transition ${
        !isMonthly ? 'bg-[#1E3A8A] text-white' : 'text-muted'
      }`;

      let trendLabels = [];
      let rawIncomeSeries = [];
      let rawExpenseSeries = [];

      if (isMonthly) {
        document.getElementById('trendYearLabel').textContent = `${yearStr}년`;
        trendLabels = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
        rawIncomeSeries = trendLabels.map((_, idx) => {
          const mKey = `${yearStr}-${String(idx + 1).padStart(2, '0')}`;
          return getMonthIncome(mKey);
        });
        rawExpenseSeries = trendLabels.map((_, idx) => {
          const mKey = `${yearStr}-${String(idx + 1).padStart(2, '0')}`;
          return getMonthSpend(mKey);
        });
      } else {
        const yearSet = new Set([yNum - 2, yNum - 1, yNum]);
        appState.transactions.forEach((t) => {
          const yr = Number(String(t.date || '').slice(0, 4));
          if (yr >= 2000 && yr <= 2100) yearSet.add(yr);
        });
        const sortedYears = Array.from(yearSet).sort((a, b) => a - b);
        document.getElementById('trendYearLabel').textContent = `${sortedYears[0]}~${sortedYears[sortedYears.length - 1]}년`;
        trendLabels = sortedYears.map((yr) => `${yr}년`);
        rawIncomeSeries = sortedYears.map((yr) =>
          appState.transactions
            .filter((t) => t.date.startsWith(String(yr)) && t.type === 'income')
            .reduce((s, t) => s + Number(t.amount || 0), 0)
        );
        rawExpenseSeries = sortedYears.map((yr) =>
          appState.transactions
            .filter((t) => t.date.startsWith(String(yr)) && t.type === 'expense')
            .reduce((s, t) => s + Number(t.amount || 0), 0)
        );
      }

      const incomeManSeries = rawIncomeSeries.map((v) => Math.round(v / 10000));
      const expenseManSeries = rawExpenseSeries.map((v) => Math.round(v / 10000));

      if (trendChart) {
        trendChart.destroy();
        trendChart = null;
      }

      const yearlyLabelPlugin = {
        id: 'yearlyLabelPlugin',
        afterDatasetsDraw(chart) {
          if (ui.trendMode !== 'yearly') return;
          const { ctx } = chart;
          ctx.save();
          ctx.font = '700 10px Pretendard, sans-serif';
          ctx.textAlign = 'center';
          chart.data.datasets.forEach((dataset, dsIdx) => {
            const meta = chart.getDatasetMeta(dsIdx);
            meta.data.forEach((elem, index) => {
              const val = dataset.data[index];
              if (val >= 150) {
                ctx.fillStyle = dsIdx === 0 ? '#EF4444' : '#2563EB';
                ctx.fillText(`${val.toLocaleString('ko-KR')}만원`, elem.x, elem.y - 7);
              }
            });
          });
          ctx.restore();
        }
      };

      const trendDatasets = chartType === 'line'
        ? [
            {
              label: '수입',
              data: incomeManSeries,
              borderColor: '#EF4444',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              borderWidth: 2.5,
              pointRadius: 3.5,
              pointBackgroundColor: '#EF4444',
              pointBorderColor: '#FFFFFF',
              pointBorderWidth: 1.5,
              fill: true,
              tension: 0.35
            },
            {
              label: '지출',
              data: expenseManSeries,
              borderColor: '#2563EB',
              backgroundColor: 'rgba(37, 99, 235, 0.10)',
              borderWidth: 2.5,
              pointRadius: 3.5,
              pointBackgroundColor: '#2563EB',
              pointBorderColor: '#FFFFFF',
              pointBorderWidth: 1.5,
              fill: true,
              tension: 0.35
            }
          ]
        : [
            {
              label: '수입',
              data: incomeManSeries,
              backgroundColor: '#EF4444',
              borderRadius: 5,
              barPercentage: isMonthly ? 0.72 : 0.55,
              categoryPercentage: isMonthly ? 0.72 : 0.55
            },
            {
              label: '지출',
              data: expenseManSeries,
              backgroundColor: '#2563EB',
              borderRadius: 5,
              barPercentage: isMonthly ? 0.72 : 0.55,
              categoryPercentage: isMonthly ? 0.72 : 0.55
            }
          ];

      const trendCtx = document.getElementById('incomeExpenseTrendChart');
      if (trendCtx) {
        trendChart = new Chart(trendCtx, {
          type: chartType,
          data: {
            labels: trendLabels,
            datasets: trendDatasets
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: isMonthly ? 8 : 22 } },
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.raw || 0).toLocaleString('ko-KR')}만원`
                }
              }
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { font: { size: 10, weight: '600' }, color: '#6B7684' }
              },
              y: {
                beginAtZero: false,
                min: 150,
                grid: { color: '#F1F5F9' },
                ticks: {
                  stepSize: isMonthly ? 50 : undefined,
                  font: { size: 10 },
                  color: '#6B7684',
                  callback: (v) => `${Number(v).toLocaleString('ko-KR')}만원`
                }
              }
            }
          },
          plugins: [yearlyLabelPlugin]
        });
      }

      // Card 3: 월별 고정비 추이 (Purple Bar/Line Chart in 00만원)
      const activeFixedList = appState.settings.fixedCosts.filter((f) => f.active);
      const activeFixedTotal = getActiveFixedTotal();
      const fixedManVal = Math.round(activeFixedTotal / 10000);
      const fixedPctOfSpend = totalSpend > 0 ? Math.round((activeFixedTotal / totalSpend) * 100) : 0;

      document.getElementById('fixedTrendYearLabel').textContent = `${yearStr}년`;
      document.getElementById('fixedTrendSummaryText').innerHTML =
        `이번 달 고정비: <span class="text-ink font-extrabold">${fmtManwon(activeFixedTotal)}</span> (전체 지출의 ${fixedPctOfSpend}%)`;

      const chipsEl = document.getElementById('fixedCategoryChips');
      chipsEl.innerHTML = activeFixedList.slice(0, 4).map((f) => {
        const meta = getCategoryMeta(f.category || '생활');
        return `<span class="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[10px] font-bold">${meta.emoji} ${f.name} ${fmtManwon(f.amount)}</span>`;
      }).join('') || '<span class="text-[10px] text-muted">활성 고정비 없음</span>';

      const monthLabels = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
      const fixedManSeries = monthLabels.map(() => fixedManVal);
      const fixedBarColors = monthLabels.map((_, idx) => (idx + 1 === mNum ? '#8B5CF6' : '#C4B5FD'));

      if (fixedChart) {
        fixedChart.destroy();
        fixedChart = null;
      }

      const fixedDataset = chartType === 'line'
        ? {
            label: '월별 고정비',
            data: fixedManSeries,
            borderColor: '#8B5CF6',
            backgroundColor: 'rgba(139, 92, 246, 0.14)',
            borderWidth: 2.5,
            pointRadius: monthLabels.map((_, idx) => (idx + 1 === mNum ? 5 : 3.5)),
            pointBackgroundColor: fixedBarColors,
            pointBorderColor: '#FFFFFF',
            pointBorderWidth: 1.5,
            fill: true,
            tension: 0.35
          }
        : {
            label: '월별 고정비',
            data: fixedManSeries,
            backgroundColor: fixedBarColors,
            borderRadius: 6,
            barPercentage: 0.58
          };

      const fixedCtx = document.getElementById('monthlyFixedTrendChart');
      if (fixedCtx) {
        fixedChart = new Chart(fixedCtx, {
          type: chartType,
          data: {
            labels: monthLabels,
            datasets: [fixedDataset]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => `고정비: ${Number(ctx.raw || 0).toLocaleString('ko-KR')}만원 (${fmtKRW(activeFixedTotal)})`
                }
              }
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { font: { size: 10, weight: '600' }, color: '#6B7684' }
              },
              y: {
                beginAtZero: true,
                suggestedMax: Math.max(10, Math.ceil(fixedManVal * 1.35)),
                grid: { color: '#F1F5F9' },
                ticks: {
                  font: { size: 10 },
                  color: '#6B7684',
                  callback: (v) => `${Number(v).toLocaleString('ko-KR')}만원`
                }
              }
            }
          }
        });
      }

      // Card 4: Category Spending Donut / List
      const catMap = {};
      monthExp.forEach((t) => {
        const key = t.category || '미분류';
        catMap[key] = (catMap[key] || 0) + Number(t.amount || 0);
      });

      const ranked = Object.entries(catMap)
        .map(([cat, amount]) => ({
          cat,
          amount,
          pct: totalSpend ? ((amount / totalSpend) * 100).toFixed(1) : '0.0',
          meta: getCategoryMeta(cat === '미분류' ? '' : cat)
        }))
        .sort((a, b) => b.amount - a.amount);

      const isGraph = ui.dashView === 'graph';
      document.getElementById('dashViewGraphBtn').className = `px-2.5 py-1 rounded-lg transition ${isGraph ? 'bg-[#2563EB] text-white' : 'text-muted'}`;
      document.getElementById('dashViewListBtn').className = `px-2.5 py-1 rounded-lg transition ${!isGraph ? 'bg-[#2563EB] text-white' : 'text-muted'}`;
      document.getElementById('dashGraphContainer').classList.toggle('hidden', !isGraph);
      document.getElementById('dashListContainer').classList.toggle('hidden', isGraph);

      document.getElementById('donutCenterTotal').textContent = fmtKRW(totalSpend);

      if (isGraph) {
        if (donutChart) {
          donutChart.destroy();
          donutChart = null;
        }
        const ctx = document.getElementById('categoryDonutChart');
        donutChart = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ranked.length ? ranked.map((r) => r.cat) : ['지출 없음'],
            datasets: [{
              data: ranked.length ? ranked.map((r) => r.amount) : [1],
              backgroundColor: ranked.length ? ranked.map((r) => r.meta.color) : ['#E2E8F0'],
              borderWidth: 2,
              borderColor: '#FFFFFF'
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: { legend: { display: false } }
          }
        });

        document.getElementById('categoryLegend').innerHTML = ranked.map((r) => `
          <div class="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-100">
            <span class="flex items-center gap-1.5 font-bold text-ink truncate">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${r.meta.color}"></span>
              <span class="truncate">${r.meta.emoji} ${r.cat}</span>
            </span>
            <span class="tabular-nums font-extrabold text-ink shrink-0 ml-1">${r.pct}%</span>
          </div>
        `).join('') || '<p class="col-span-2 text-center text-muted py-2">이번 달 지출이 없어요.</p>';
      } else {
        document.getElementById('dashListContainer').innerHTML = ranked.map((r) => `
          <div class="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <div class="flex items-center justify-between text-xs mb-1.5">
              <span class="font-extrabold text-ink flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full" style="background:${r.meta.color}"></span>
                <span>${r.meta.emoji} ${r.cat}</span>
                <span class="text-[10px] font-semibold text-muted">${r.pct}%</span>
              </span>
              <span class="font-extrabold text-ink tabular-nums">${fmtKRW(r.amount)}</span>
            </div>
            <div class="w-full h-2 rounded-full bg-white overflow-hidden">
              <div class="h-full rounded-full transition-all duration-300" style="width:${r.pct}%; background:${r.meta.color}"></div>
            </div>
          </div>
        `).join('') || '<p class="text-center text-xs text-muted py-4">이번 달 지출이 없어요.</p>';
      }

      // Card 5: Multi-card Payment Method Breakdown
      const methodTotals = {};
      appState.settings.methods.forEach((pm) => {
        methodTotals[pm.name] = { name: pm.name, color: pm.color, amt: 0 };
      });
      monthExp.forEach((t) => {
        if (!methodTotals[t.method]) {
          methodTotals[t.method] = { name: t.method, color: '#8B5CF6', amt: 0 };
        }
        methodTotals[t.method].amt += Number(t.amount || 0);
      });

      const methodList = Object.values(methodTotals).sort((a, b) => b.amt - a.amt);
      document.getElementById('methodBreakdownList').innerHTML = methodList.map((m) => {
        const pct = totalSpend ? Math.round((m.amt / totalSpend) * 100) : 0;
        return `
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-bold text-ink flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${m.color}"></span>
                <span>${m.name}</span>
              </span>
              <span class="tabular-nums font-extrabold text-ink">${fmtKRW(m.amt)} <span class="text-muted font-semibold">(${pct}%)</span></span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${m.color}"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    // =========================================================================
    // 9. TAB 4: 챌린지 (Challenge & MoneyBot)
    // =========================================================================
    function renderChallenge() {
      const monthExp = getMonthTransactions().filter((t) => t.type === 'expense');
      const challenges = appState.settings.challenges;
      const isPastMonth = ui.month < CURRENT_MONTH;
      const monthNum = Number(ui.month.split('-')[1]);
      let achievedCount = 0;

      const listEl = document.getElementById('challengeCardsList');
      if (!challenges.length) {
        listEl.innerHTML = '<div class="bg-white rounded-2xl border border-slate-100 p-6 text-center text-xs text-muted">등록된 챌린지가 없어요. 위 버튼으로 추가해 보세요!</div>';
      } else {
        listEl.innerHTML = challenges.map((ch) => {
          const actual = monthExp.filter((t) => t.category === ch.category).reduce((s, t) => s + Number(t.amount || 0), 0);
          const pct = Math.round((actual / Math.max(1, ch.target)) * 100);
          const rem = ch.target - actual;
          if (rem >= 0) achievedCount++;
          const meta = getCategoryMeta(ch.category);

          let barCls = 'bg-[#2563EB]', pctCls = 'text-[#2563EB]';
          if (pct > 90) { barCls = 'bg-[#F87171]'; pctCls = 'text-red-500'; }
          else if (pct >= 70) { barCls = 'bg-[#FBBF24]'; pctCls = 'text-amber-600'; }

          const statusText = rem >= 0
            ? `남은 여유 ${fmtKRW(rem)}`
            : `목표 초과 ${fmtKRW(Math.abs(rem))}`;

          return `
            <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-sm font-extrabold text-ink">${meta.emoji} ${ch.category}</span>
                <div class="flex items-center gap-1.5">
                  <span class="text-xs font-extrabold tabular-nums ${pctCls}">${pct}%</span>
                  <button data-edit-ch="${ch.category}" type="button" class="edit-ch-btn px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-[10px] font-bold text-[#2563EB]">수정</button>
                  <button data-del-ch="${ch.category}" type="button" class="del-ch-btn px-1.5 py-0.5 rounded-lg bg-slate-100 hover:bg-red-50 text-[10px] font-bold text-red-500">✕</button>
                </div>
              </div>
              <div class="flex items-center justify-between text-xs text-muted tabular-nums mb-2">
                <span class="font-bold text-ink">${fmtKRW(actual)}</span>
                <span>목표 ${fmtKRW(ch.target)} · <strong class="${rem < 0 ? 'text-red-500' : 'text-[#2563EB]'}">${statusText}</strong></span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full rounded-full ${barCls} transition-all" style="width:${Math.min(100, pct)}%"></div>
              </div>
            </div>
          `;
        }).join('');
      }

      document.getElementById('challengeOverallBadge').textContent = isPastMonth
        ? `${monthNum}월 달성 ${achievedCount}/${challenges.length}`
        : `진행 중 ${achievedCount}/${challenges.length}`;

      const feedbackEl = document.getElementById('moneyBotMonthlyFeedback');
      if (!challenges.length) {
        feedbackEl.textContent = '카테고리별 지출 목표를 추가하면 머니봇이 매달 소비 페이스를 코칭해 드려요!';
      } else if (achievedCount === challenges.length) {
        feedbackEl.textContent = isPastMonth
          ? `${monthNum}월 모든 챌린지를 완벽하게 달성했어요! 아주 훌륭한 소비 습관입니다 🎉`
          : `${monthNum}월 모든 카테고리가 목표 예산 안에서 안정적으로 유지되고 있어요! 👍`;
      } else {
        const overCount = challenges.length - achievedCount;
        feedbackEl.textContent = isPastMonth
          ? `${monthNum}월은 ${overCount}개 카테고리에서 목표를 초과했어요. 다음 달엔 조금만 더 아껴봐요!`
          : `현재 ${overCount}개 카테고리가 목표를 넘겼어요. 남은 기간 지출 속도를 조금 줄여보세요 ⚠️`;
      }

      document.querySelectorAll('.edit-ch-btn').forEach((btn) => {
        btn.addEventListener('click', () => openChallengeModal(btn.dataset.editCh));
      });
      document.querySelectorAll('.del-ch-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cat = btn.dataset.delCh;
          appState.settings.challenges = appState.settings.challenges.filter((c) => c.category !== cat);
          syncSettingsToCloud();
          renderChallenge();
          showToast(`'${cat}' 챌린지를 삭제했어요.`);
        });
      });
    }

    // =========================================================================
    // 10. UNCLASSIFIED ONE-TAP MODAL & SETTINGS MODAL
    // =========================================================================
    function renderUnclassModal() {
      const uncat = appState.transactions.filter((t) => !t.category);
      const expenseCats = appState.settings.categories.filter((c) => c.type !== 'income');
      const listEl = document.getElementById('unclassModalList');

      if (!uncat.length) {
        listEl.innerHTML = '<p class="text-xs text-muted text-center py-6">미분류 내역이 모두 정리되었어요! 🎉</p>';
        return;
      }

      listEl.innerHTML = uncat.map((t) => `
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-extrabold text-ink">${t.merchant}</p>
              <p class="text-[11px] text-muted tabular-nums">${t.date} · ${t.method}</p>
            </div>
            <span class="text-sm font-extrabold text-[#2563EB] tabular-nums">-${fmtKRW(t.amount)}</span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${expenseCats.map((c) => `
              <button data-u-id="${t.id}" data-u-cat="${c.name}" type="button" class="u-chip px-2.5 py-1.5 rounded-full bg-white hover:bg-[#2563EB] hover:text-white border border-slate-200 text-[11px] font-bold text-ink transition">${c.emoji} ${c.name}</button>
            `).join('')}
          </div>
        </div>
      `).join('');

      document.querySelectorAll('.u-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          const tx = appState.transactions.find((t) => String(t.id) === String(chip.dataset.uId));
          if (tx) {
            tx.category = chip.dataset.uCat;
            postToCloud({ action: 'update', tx });
            renderAll();
            renderUnclassModal();
            showToast(`'${tx.merchant}' → ${tx.category} 분류 완료`);
          }
        });
      });
    }

    function renderManageModal() {
      const connected = isCloudConnected();
      document.getElementById('cloudUrlInput').value = cloudConfig.scriptUrl;
      document.getElementById('cloudKeyInput').value = cloudConfig.secretKey;
      document.getElementById('cloudDisconnectBtn').classList.toggle('hidden', !connected);
      const badge = document.getElementById('cloudBadgeManage');
      badge.textContent = connected ? '연동됨' : '미연동';
      badge.className = `px-2 py-0.5 rounded-full text-[10px] font-extrabold ${connected ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-muted'}`;

      document.getElementById('monthlyBudgetInput').value = appState.settings.monthlyBudget;

      // Dashboard Chart Style Toggle State
      const isLine = appState.settings.dashboardChartType === 'line';
      document.getElementById('dashChartStyleStatus').textContent = isLine ? '선그래프' : '막대그래프';
      document.querySelectorAll('.dash-chart-type-btn').forEach((btn) => {
        const active = btn.dataset.dashChartType === appState.settings.dashboardChartType;
        btn.className = `dash-chart-type-btn py-2 rounded-lg transition ${
          active ? 'bg-white text-[#2563EB] shadow-2xs' : 'text-muted'
        }`;
      });

      // Categories List
      document.getElementById('manageCategoriesList').innerHTML = appState.settings.categories.map((c) => `
        <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-3 h-3 rounded-full shrink-0" style="background:${c.color}"></span>
            <span class="text-sm">${c.emoji}</span>
            <span class="font-bold text-ink truncate">${c.name}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button data-edit-cat="${c.name}" type="button" class="edit-cat-btn px-2 py-1 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-[11px] font-bold text-[#2563EB]">수정</button>
            ${c.name !== '기타'
              ? `<button data-del-cat="${c.name}" type="button" class="del-cat-btn px-2 py-1 rounded-lg bg-white hover:bg-red-50 border border-slate-200 text-[11px] font-bold text-red-500">삭제</button>`
              : ''}
          </div>
        </div>
      `).join('');

      document.querySelectorAll('.edit-cat-btn').forEach((b) => {
        b.addEventListener('click', () => openEditCatModal(b.dataset.editCat));
      });
      document.querySelectorAll('.del-cat-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const targetName = b.dataset.delCat;
          if (!targetName || targetName === '기타') return;
          appState.settings.categories = appState.settings.categories.filter((c) => c.name !== targetName);
          appState.settings.challenges = appState.settings.challenges.filter((ch) => ch.category !== targetName);
          appState.transactions.forEach((t) => {
            if (t.category === targetName) {
              t.category = '기타';
              postToCloud({ action: 'update', tx: t });
            }
          });
          syncSettingsToCloud();
          renderAll();
          showToast(`'${targetName}' 카테고리를 삭제했어요.`);
        });
      });

      // Payment Methods List
      document.getElementById('manageMethodsList').innerHTML = appState.settings.methods.map((pm) => `
        <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full shrink-0" style="background:${pm.color}"></span>
            <span class="font-bold text-ink">${pm.name}</span>
          </div>
          ${appState.settings.methods.length > 1
            ? `<button data-del-method="${pm.id}" type="button" class="del-method-btn text-muted hover:text-red-500 font-bold pl-2">✕</button>`
            : '<span class="text-[10px] text-muted">기본</span>'}
        </div>
      `).join('');

      document.querySelectorAll('.del-method-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const target = appState.settings.methods.find((m) => m.id === b.dataset.delMethod);
          if (!target) return;
          appState.settings.methods = appState.settings.methods.filter((m) => m.id !== target.id);
          syncSettingsToCloud();
          renderAll();
          showToast(`'${target.name}' 수단을 삭제했어요.`);
        });
      });
    }

    // =========================================================================
    // 11. SELECT SYNC & MASTER RENDER
    // =========================================================================
    function populateDynamicSelects() {
      const methodOptionsHtml = appState.settings.methods.map((pm) => `<option value="${pm.name}">${pm.name}</option>`).join('');

      const txMethodSel = document.getElementById('txMethod');
      txMethodSel.innerHTML = methodOptionsHtml;

      const fixedMethodSel = document.getElementById('fixedMethod');
      if (fixedMethodSel) {
        fixedMethodSel.innerHTML = methodOptionsHtml;
      }

      const catOptionsHtml = appState.settings.categories
        .map((c) => `<option value="${c.name}">${c.emoji} ${c.name}</option>`)
        .join('');

      const txCatSel = document.getElementById('txCategory');
      txCatSel.innerHTML = catOptionsHtml + '<option value="">❓ 미분류</option>';

      const fixedCatSel = document.getElementById('fixedCategory');
      if (fixedCatSel) {
        const expCatOptions = appState.settings.categories
          .filter((c) => c.type !== 'income')
          .map((c) => `<option value="${c.name}">${c.emoji} ${c.name}</option>`)
          .join('');
        fixedCatSel.innerHTML = expCatOptions || catOptionsHtml;
      }
    }

    function renderCurrentTab() {
      renderHeaderBadges();
      if (ui.activeTab === 'fixed') renderFixed();
      else if (ui.activeTab === 'home') renderHome();
      else if (ui.activeTab === 'dashboard') renderDashboard();
      else if (ui.activeTab === 'challenge') renderChallenge();
    }

    function renderAll() {
      renderHeaderBadges();
      populateDynamicSelects();
      renderFixed();
      renderHome();
      if (ui.activeTab === 'dashboard') renderDashboard();
      renderChallenge();
      renderManageModal();
    }

    // =========================================================================
    // 12. MODALS & EVENT LISTENERS
    // =========================================================================
    function openManageModal(focusCloud = false) {
      renderManageModal();
      document.getElementById('manageModal').classList.remove('hidden');
      if (focusCloud) {
        setTimeout(() => document.getElementById('cloudUrlInput').focus(), 100);
      }
    }

    function openFixedModal(fixedId = null) {
      populateDynamicSelects();
      document.getElementById('fixedForm').reset();
      if (fixedId) {
        const f = appState.settings.fixedCosts.find((i) => i.id === fixedId);
        if (!f) return;
        document.getElementById('fixedModalTitle').textContent = '고정비 수정';
        document.getElementById('fixedId').value = f.id;
        document.getElementById('fixedName').value = f.name;
        document.getElementById('fixedAmount').value = f.amount;
        document.getElementById('fixedCategory').value = f.category || '생활';
        document.getElementById('fixedMethod').value = f.method || (appState.settings.methods[0] ? appState.settings.methods[0].name : '현대카드');
        document.getElementById('fixedDay').value = f.day || 15;
        document.getElementById('fixedMemo').value = f.memo || '';
      } else {
        document.getElementById('fixedModalTitle').textContent = '고정비 추가';
        document.getElementById('fixedId').value = '';
        document.getElementById('fixedCategory').value = '생활';
        document.getElementById('fixedMethod').value = appState.settings.methods[0] ? appState.settings.methods[0].name : '현대카드';
        document.getElementById('fixedDay').value = 15;
      }
      document.getElementById('fixedModal').classList.remove('hidden');
    }

    function openChallengeModal(editCat = null) {
      const sel = document.getElementById('challengeCatSelect');
      const expCats = appState.settings.categories.filter((c) => c.type !== 'income');
      sel.innerHTML = expCats.map((c) => `<option value="${c.name}">${c.emoji} ${c.name}</option>`).join('');
      if (editCat) {
        const ch = appState.settings.challenges.find((c) => c.category === editCat);
        document.getElementById('challengeModalTitle').textContent = '챌린지 목표 수정';
        sel.value = editCat;
        document.getElementById('challengeTargetInput').value = ch ? ch.target : 300000;
      } else {
        document.getElementById('challengeModalTitle').textContent = '챌린지 추가';
        document.getElementById('challengeTargetInput').value = 300000;
      }
      document.getElementById('challengeModal').classList.remove('hidden');
    }

    function openEditCatModal(catName) {
      const cat = appState.settings.categories.find((c) => c.name === catName);
      if (!cat) return;
      document.getElementById('editCatOldName').value = cat.name;
      document.getElementById('editCatEmoji').value = cat.emoji;
      document.getElementById('editCatName').value = cat.name;
      ui.selectedEditCatColor = cat.color;
      renderColorSwatches('editCatColorPicker', ui.selectedEditCatColor, (c) => { ui.selectedEditCatColor = c; });
      document.getElementById('editCatModal').classList.remove('hidden');
    }

    function openMethodModal() {
      document.getElementById('methodForm').reset();
      ui.selectedMethodColor = '#2563EB';
      renderColorSwatches('methodColorPicker', ui.selectedMethodColor, (c) => { ui.selectedMethodColor = c; });
      document.getElementById('methodModal').classList.remove('hidden');
    }

    function setModalTxType(type) {
      ui.modalTxType = type;
      document.querySelectorAll('.tx-type-btn').forEach((b) => {
        const active = b.dataset.txType === type;
        b.className = `tx-type-btn py-1.5 rounded-lg ${active ? (type === 'income' ? 'bg-white text-red-500 shadow-2xs' : 'bg-white text-[#2563EB] shadow-2xs') : 'text-muted'}`;
      });
    }

    function openEditTxModal(txId) {
      const tx = appState.transactions.find((t) => String(t.id) === String(txId));
      if (!tx) return;

      const methodOptionsHtml = appState.settings.methods.map((pm) => `<option value="${pm.name}">${pm.name}</option>`).join('');
      const methodSel = document.getElementById('editTxMethod');
      methodSel.innerHTML = methodOptionsHtml;
      if (!appState.settings.methods.some((m) => m.name === tx.method) && tx.method) {
        methodSel.innerHTML += `<option value="${tx.method}">${tx.method}</option>`;
      }

      const catOptionsHtml = appState.settings.categories
        .map((c) => `<option value="${c.name}">${c.emoji} ${c.name}</option>`)
        .join('') + '<option value="">❓ 미분류</option>';
      const catSel = document.getElementById('editTxCategory');
      catSel.innerHTML = catOptionsHtml;
      if (tx.category && !appState.settings.categories.some((c) => c.name === tx.category)) {
        catSel.innerHTML += `<option value="${tx.category}">📦 ${tx.category}</option>`;
      }

      document.getElementById('editTxId').value = tx.id;
      document.getElementById('editTxOrigMerchant').value = tx.merchant;
      document.getElementById('editTxMerchant').value = tx.merchant;
      catSel.value = tx.category || '';
      methodSel.value = tx.method || '현대카드';
      document.getElementById('editTxAmountDisplay').value = `${tx.type === 'income' ? '+' : '-'}${fmtKRW(tx.amount)}`;

      const isFixedTx = Boolean(tx.isFixed || String(tx.id).startsWith('fixed_'));
      const bulkBox = document.getElementById('editTxBulkBox');
      const bulkCheck = document.getElementById('editTxBulkCheck');
      bulkCheck.checked = false;
      if (isFixedTx) {
        bulkBox.classList.add('hidden');
      } else {
        bulkBox.classList.remove('hidden');
        document.getElementById('editTxBulkLabel').textContent = `앞으로 들어오는 '${tx.merchant}'(및 기존 동일 내역)도 이 이름으로 자동 변환`;
      }

      document.getElementById('editTxModal').classList.remove('hidden');
      setTimeout(() => document.getElementById('editTxMerchant').focus(), 80);
    }

    // Navigation & Header
    document.querySelectorAll('.nav-btn').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.querySelectorAll('.month-nav-btn').forEach((b) => b.addEventListener('click', () => changeMonth(Number(b.dataset.monthDelta))));
    document.getElementById('todayCalBtn').addEventListener('click', () => {
      ui.month = CURRENT_MONTH;
      ui.selectedDate = null;
      syncFixedCostsToTransactions(ui.month, false);
      renderAll();
    });
    document.getElementById('clearDateFilterBtn').addEventListener('click', () => {
      ui.selectedDate = null;
      renderHome();
    });

    document.getElementById('syncBtn').addEventListener('click', () => {
      if (!isCloudConnected()) {
        openManageModal(true);
        showToast('먼저 구글 시트 URL과 비밀번호를 연결해 주세요.');
        return;
      }
      fetchFromCloud(false);
    });
    document.getElementById('openManageBtn').addEventListener('click', () => openManageModal(false));
    document.getElementById('closeManageModal').addEventListener('click', () => document.getElementById('manageModal').classList.add('hidden'));
    document.getElementById('connectCloudBanner').addEventListener('click', () => openManageModal(true));

    // Unclassified Modal
    document.getElementById('uncategorizedBanner').addEventListener('click', () => {
      renderUnclassModal();
      document.getElementById('unclassModal').classList.remove('hidden');
    });
    document.getElementById('closeUnclassModal').addEventListener('click', () => document.getElementById('unclassModal').classList.add('hidden'));

    // Cloud Connect & Disconnect
    document.getElementById('cloudConnectForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const url = document.getElementById('cloudUrlInput').value.trim();
      const key = document.getElementById('cloudKeyInput').value.trim();
      if (!url || !key) return;
      saveCloudConfig(url, key);
      const ok = await fetchFromCloud(false);
      if (ok) {
        document.getElementById('manageModal').classList.add('hidden');
      }
    });

    document.getElementById('cloudDisconnectBtn').addEventListener('click', () => {
      localStorage.removeItem(CLOUD_CONFIG_KEY);
      cloudConfig = { scriptUrl: '', secretKey: '' };
      renderAll();
      showToast('구글 시트 연동을 해제했어요.');
    });

    // Monthly Budget
    document.getElementById('budgetForm').addEventListener('submit', (e) => {
      e.preventDefault();
      appState.settings.monthlyBudget = Number(document.getElementById('monthlyBudgetInput').value) || 2000000;
      syncSettingsToCloud();
      renderAll();
      showToast('월 예산을 저장했어요.');
    });

    // Dashboard Chart Style Toggle (Bar vs Line)
    document.querySelectorAll('.dash-chart-type-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextType = btn.dataset.dashChartType === 'line' ? 'line' : 'bar';
        appState.settings.dashboardChartType = nextType;
        syncSettingsToCloud();
        renderManageModal();
        if (ui.activeTab === 'dashboard') renderDashboard();
        showToast(`대시보드 그래프를 ${nextType === 'line' ? '선그래프' : '막대그래프'}로 변경했어요.`);
      });
    });

    // Fixed Cost Actions
    document.getElementById('preDeductToggleBtn').addEventListener('click', () => {
      appState.settings.deductFixedAtStart = !appState.settings.deductFixedAtStart;
      syncSettingsToCloud();
      renderAll();
    });
    document.getElementById('openAddFixedBtn').addEventListener('click', () => openFixedModal(null));
    document.getElementById('closeFixedModal').addEventListener('click', () => document.getElementById('fixedModal').classList.add('hidden'));
    document.getElementById('fixedForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('fixedId').value;
      const name = document.getElementById('fixedName').value.trim();
      const amount = Number(document.getElementById('fixedAmount').value);
      const category = document.getElementById('fixedCategory').value || '생활';
      const method = document.getElementById('fixedMethod').value || '현대카드';
      const day = Math.min(31, Math.max(1, Number(document.getElementById('fixedDay').value) || 15));
      const memo = document.getElementById('fixedMemo').value.trim();
      if (id) {
        const idx = appState.settings.fixedCosts.findIndex((f) => f.id === id);
        if (idx > -1) {
          appState.settings.fixedCosts[idx] = normalizeFixedCost({
            ...appState.settings.fixedCosts[idx],
            name,
            amount,
            category,
            method,
            day,
            memo
          });
        }
      } else {
        appState.settings.fixedCosts.push(normalizeFixedCost({
          id: 'fc_' + Date.now(),
          name,
          amount,
          category,
          method,
          day,
          paidMonths: {},
          active: true,
          memo
        }));
      }
      syncFixedCostsToTransactions(ui.month, true);
      syncSettingsToCloud();
      document.getElementById('fixedModal').classList.add('hidden');
      renderAll();
      showToast('고정비를 저장했어요.');
    });

    // Dashboard Toggles
    document.getElementById('dashViewGraphBtn').addEventListener('click', () => { ui.dashView = 'graph'; renderDashboard(); });
    document.getElementById('dashViewListBtn').addEventListener('click', () => { ui.dashView = 'list'; renderDashboard(); });
    document.getElementById('trendModeMonthlyBtn').addEventListener('click', () => { ui.trendMode = 'monthly'; renderDashboard(); });
    document.getElementById('trendModeYearlyBtn').addEventListener('click', () => { ui.trendMode = 'yearly'; renderDashboard(); });

    // Category Add & Edit
    document.getElementById('toggleAddCatBtn').addEventListener('click', () => {
      const form = document.getElementById('addCatForm');
      form.classList.toggle('hidden');
      if (!form.classList.contains('hidden')) {
        renderColorSwatches('newCatColorPicker', ui.selectedNewCatColor, (c) => { ui.selectedNewCatColor = c; });
      }
    });
    document.getElementById('addCatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const emoji = document.getElementById('newCatEmoji').value.trim() || '🏷️';
      const name = document.getElementById('newCatName').value.trim();
      if (!name) return;
      if (appState.settings.categories.some((c) => c.name === name)) {
        showToast('이미 같은 이름의 카테고리가 있어요.');
        return;
      }
      appState.settings.categories.push({ name, emoji, color: ui.selectedNewCatColor, type: 'expense' });
      syncSettingsToCloud();
      e.target.reset();
      document.getElementById('newCatEmoji').value = '🏷️';
      document.getElementById('addCatForm').classList.add('hidden');
      renderAll();
      showToast(`'${emoji} ${name}' 카테고리를 추가했어요.`);
    });

    document.getElementById('closeEditCatModal').addEventListener('click', () => document.getElementById('editCatModal').classList.add('hidden'));
    document.getElementById('editCatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const oldName = document.getElementById('editCatOldName').value;
      const newName = document.getElementById('editCatName').value.trim();
      const newEmoji = document.getElementById('editCatEmoji').value.trim() || '🏷️';
      if (!newName) return;
      if (newName !== oldName && appState.settings.categories.some((c) => c.name === newName)) {
        showToast('이미 같은 이름의 카테고리가 있어요.');
        return;
      }
      const cat = appState.settings.categories.find((c) => c.name === oldName);
      if (cat) {
        cat.name = newName;
        cat.emoji = newEmoji;
        cat.color = ui.selectedEditCatColor;
      }
      if (newName !== oldName) {
        appState.transactions.forEach((t) => {
          if (t.category === oldName) {
            t.category = newName;
            postToCloud({ action: 'update', tx: t });
          }
        });
        appState.settings.fixedCosts.forEach((fc) => {
          if (fc.category === oldName) fc.category = newName;
        });
        appState.settings.challenges.forEach((ch) => {
          if (ch.category === oldName) ch.category = newName;
        });
      }
      syncSettingsToCloud();
      document.getElementById('editCatModal').classList.add('hidden');
      renderAll();
      showToast(`카테고리를 '${newEmoji} ${newName}'(으)로 수정했어요.`);
    });

    // Payment Method Modal
    document.getElementById('openAddMethodBtn').addEventListener('click', openMethodModal);
    document.getElementById('manageAddMethodBtn').addEventListener('click', openMethodModal);
    document.getElementById('closeMethodModal').addEventListener('click', () => document.getElementById('methodModal').classList.add('hidden'));
    document.getElementById('methodForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('methodNameInput').value.trim();
      if (!name) return;
      if (appState.settings.methods.some((m) => m.name === name)) {
        showToast('이미 등록된 결제 수단이에요.');
        return;
      }
      appState.settings.methods.push({ id: 'pm_' + Date.now(), name, color: ui.selectedMethodColor });
      syncSettingsToCloud();
      document.getElementById('methodModal').classList.add('hidden');
      renderAll();
      showToast(`'${name}' 수단을 추가했어요.`);
    });

    // Edit Transaction Modal
    document.getElementById('closeEditTxModal').addEventListener('click', () => {
      document.getElementById('editTxModal').classList.add('hidden');
    });

    document.getElementById('clearEditTxMerchantBtn').addEventListener('click', () => {
      const inp = document.getElementById('editTxMerchant');
      inp.value = '';
      inp.focus();
    });

    document.getElementById('editTxForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('editTxId').value;
      const origMerchant = document.getElementById('editTxOrigMerchant').value.trim();
      const newMerchant = document.getElementById('editTxMerchant').value.trim();
      const newCategory = document.getElementById('editTxCategory').value;
      const newMethod = document.getElementById('editTxMethod').value;
      const applyBulk = document.getElementById('editTxBulkCheck').checked;

      if (!newMerchant) return;

      const tx = appState.transactions.find((t) => String(t.id) === String(id));
      if (!tx) return;

      tx.merchant = newMerchant;
      tx.category = newCategory;
      tx.method = newMethod;

      if (String(tx.id).startsWith('fixed_')) {
        const fixedId = String(tx.id).slice('fixed_'.length, -(ui.month.length + 1));
        const fc = appState.settings.fixedCosts.find((f) => f.id === fixedId);
        if (fc) {
          fc.name = newMerchant;
          if (newCategory) fc.category = newCategory;
          if (newMethod) fc.method = newMethod;
          syncSettingsToCloud();
        }
      }

      postToCloud({ action: 'update', tx });

      let bulkCount = 0;
      if (applyBulk && origMerchant && newMerchant !== origMerchant) {
        if (!appState.settings.merchantAliases || typeof appState.settings.merchantAliases !== 'object') {
          appState.settings.merchantAliases = {};
        }
        appState.settings.merchantAliases[origMerchant] = newMerchant;
        Object.keys(appState.settings.merchantAliases).forEach((k) => {
          if (appState.settings.merchantAliases[k] === origMerchant) {
            appState.settings.merchantAliases[k] = newMerchant;
          }
        });

        appState.transactions.forEach((other) => {
          if (String(other.id) !== String(id) && other.merchant === origMerchant) {
            other.merchant = newMerchant;
            if (newCategory) other.category = newCategory;
            bulkCount++;
            postToCloud({ action: 'update', tx: other });
          }
        });
        syncSettingsToCloud();
      }

      saveLocalState();
      document.getElementById('editTxModal').classList.add('hidden');
      renderAll();

      if (bulkCount > 0) {
        showToast(`'${newMerchant}'(으)로 일괄 변경 및 자동 변환 규칙을 저장했어요.`);
      } else if (applyBulk && origMerchant !== newMerchant) {
        showToast(`'${newMerchant}' 수정 및 자동 변환 규칙을 저장했어요.`);
      } else {
        showToast(`'${newMerchant}' 내역을 수정했어요.`);
      }
    });

    // Quick Add Transaction
    document.getElementById('fabAddBtn').addEventListener('click', () => {
      document.getElementById('txForm').reset();
      populateDynamicSelects();
      setModalTxType('expense');
      document.getElementById('txDate').value = ui.selectedDate || TODAY_ISO;
      document.getElementById('txModal').classList.remove('hidden');
    });
    document.getElementById('closeTxModal').addEventListener('click', () => document.getElementById('txModal').classList.add('hidden'));
    document.querySelectorAll('.tx-type-btn').forEach((b) => b.addEventListener('click', () => setModalTxType(b.dataset.txType)));
    document.getElementById('txForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const tx = normalizeTx({
        id: 'tx_' + Date.now(),
        date: document.getElementById('txDate').value,
        merchant: document.getElementById('txMerchant').value.trim(),
        amount: Number(document.getElementById('txAmount').value),
        type: ui.modalTxType,
        category: document.getElementById('txCategory').value,
        method: document.getElementById('txMethod').value
      });
      appState.transactions.push(tx);
      ui.month = tx.date.slice(0, 7);
      syncFixedCostsToTransactions(ui.month, false);
      postToCloud({ action: 'add', tx });
      document.getElementById('txModal').classList.add('hidden');
      renderAll();
      showToast('새 내역을 저장했어요.');
    });

    // Challenge Modal
    document.getElementById('openAddChallengeBtn').addEventListener('click', () => openChallengeModal(null));
    document.getElementById('closeChallengeModal').addEventListener('click', () => document.getElementById('challengeModal').classList.add('hidden'));
    document.getElementById('challengeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const category = document.getElementById('challengeCatSelect').value;
      const target = Number(document.getElementById('challengeTargetInput').value);
      const existing = appState.settings.challenges.find((c) => c.category === category);
      if (existing) existing.target = target;
      else appState.settings.challenges.push({ category, target });
      syncSettingsToCloud();
      document.getElementById('challengeModal').classList.add('hidden');
      renderChallenge();
      showToast(`${category} 챌린지를 저장했어요.`);
    });

    // JSON Backup & Restore
    document.getElementById('exportJsonBtn').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' }));
      a.download = `나의가계_백업_${ui.month}.json`;
      a.click();
      showToast('JSON 백업 파일을 저장했어요.');
    });

    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed.transactions)) {
            appState.transactions = parsed.transactions.map(normalizeTx);
          }
          if (parsed.settings) {
            appState.settings = mergeSettings(parsed.settings);
          }
          syncFixedCostsToTransactions(ui.month, false);
          saveLocalState();
          syncSettingsToCloud();
          renderAll();
          showToast('백업 데이터를 복원했어요.');
        } catch (err) {
          showToast('올바른 JSON 백업 파일이 아닙니다.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // =========================================================================
    // 13. BOOTSTRAP
    // =========================================================================
    window.onload = function () {
      setupPWA();
      populateDynamicSelects();
      syncFixedCostsToTransactions(ui.month, false);
      switchTab('home');
      if (isCloudConnected()) {
        fetchFromCloud(true);
      }
    };
