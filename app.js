/**
 * 兒科藥品計算機｜核心計算引擎與跨裝置互動控制器
 * 支援功能：
 * 1. 即時雙單位（mL/顆/包 ＋ mg/mcg）計算與成人安全天花板檢核
 * 2. 療程總量與台灣常見標準瓶數試算（3 / 5 / 7 / 10 天）
 * 3. 處方清單 ＋ 同類／重複成分自動偵測警示 ＋ LINE 衛教單一鍵複製
 * 4. 萬用自訂藥品計算機（藥水 mL 與 錠劑／磨粉分包）
 * 5. 退燒藥安全間隔與交替給藥時間推算
 */

(function () {
  'use strict';

  const CATEGORIES = window.PEDI_CATEGORIES || [];
  const DRUGS = window.PEDI_DRUGS || [];
  const CLASS_WARNINGS = window.PEDI_CLASS_WARNINGS || {};
  const AGE_ESTIMATES = window.PEDI_AGE_ESTIMATES || [];

  // ==================== 應用程式狀態 ====================
  const state = {
    weightKg: 12,
    activeCategory: 'fever',
    selectedDrugId: 'acetaminophen_syrup',
    searchQuery: '',
    // 個別藥品暫存設定（濃度、劑量、次數、情境模式、天數）
    drugOverrides: {},
    courseDays: 3,
    // 右欄 / 手機版分頁
    desktopToolTab: 'regimen',
    mobileTab: 'calc',
    // 處方清單
    regimen: [],
    regimenDefaultDays: 3,
    // 自訂計算機狀態
    customForm: 'liquid', // 'liquid' | 'tablet'
    // 退燒排程狀態
    feverType: 'acet',
    feverLastTime: ''
  };

  // ==================== DOM 參照 ====================
  const el = {
    weightInput: document.getElementById('weightInput'),
    weightStatusPill: document.getElementById('weightStatusPill'),
    weightAlertBanner: document.getElementById('weightAlertBanner'),
    quickWeights: document.getElementById('quickWeights'),
    btnWeightMinus: document.getElementById('btnWeightMinus'),
    btnWeightPlus: document.getElementById('btnWeightPlus'),
    btnOpenAgeEst: document.getElementById('btnOpenAgeEst'),

    desktopSearchInput: document.getElementById('desktopSearchInput'),
    btnClearDesktopSearch: document.getElementById('btnClearDesktopSearch'),
    categoryBar: document.getElementById('categoryBar'),
    mobileDrugStrip: document.getElementById('mobileDrugStrip'),
    desktopDrugList: document.getElementById('desktopDrugList'),

    heroDrugName: document.getElementById('heroDrugName'),
    heroFormBadge: document.getElementById('heroFormBadge'),
    heroAgeBadge: document.getElementById('heroAgeBadge'),
    heroDrugGeneric: document.getElementById('heroDrugGeneric'),
    concSelectorGroup: document.getElementById('concSelectorGroup'),
    concSelect: document.getElementById('concSelect'),
    freqSelectorGroup: document.getElementById('freqSelectorGroup'),
    freqSelect: document.getElementById('freqSelect'),
    presetPills: document.getElementById('presetPills'),

    doseHeroBox: document.getElementById('doseHeroBox'),
    resPrimaryVal: document.getElementById('resPrimaryVal'),
    resPrimaryUnit: document.getElementById('resPrimaryUnit'),
    resCapTag: document.getElementById('resCapTag'),
    resSingleMg: document.getElementById('resSingleMg'),
    resDailyTotal: document.getElementById('resDailyTotal'),

    resFreqShort: document.getElementById('resFreqShort'),
    resFreqDetail: document.getElementById('resFreqDetail'),
    resMaxRef: document.getElementById('resMaxRef'),
    resMaxDailyRef: document.getElementById('resMaxDailyRef'),
    resCourseLabel: document.getElementById('resCourseLabel'),
    resCourseTotal: document.getElementById('resCourseTotal'),
    resCourseHint: document.getElementById('resCourseHint'),

    tunerLabel: document.getElementById('tunerLabel'),
    tunerReadout: document.getElementById('tunerReadout'),
    tunerSliderWrap: document.getElementById('tunerSliderWrap'),
    doseSlider: document.getElementById('doseSlider'),
    rangeMin: document.getElementById('rangeMin'),
    rangeMax: document.getElementById('rangeMax'),
    btnResetDose: document.getElementById('btnResetDose'),
    tierRuleNote: document.getElementById('tierRuleNote'),

    desktopDayPills: document.getElementById('desktopDayPills'),
    mobileDayPills: document.getElementById('mobileDayPills'),
    desktopFormulaBox: document.getElementById('desktopFormulaBox'),
    desktopQuickRule: document.getElementById('desktopQuickRule'),
    desktopStorageText: document.getElementById('desktopStorageText'),
    desktopWarningList: document.getElementById('desktopWarningList'),

    sheetDrugTitle: document.getElementById('sheetDrugTitle'),
    sheetDrugSub: document.getElementById('sheetDrugSub'),
    mobileFormulaBox: document.getElementById('mobileFormulaBox'),
    mobileQuickRule: document.getElementById('mobileQuickRule'),
    mobileStorageText: document.getElementById('mobileStorageText'),
    mobileWarningList: document.getElementById('mobileWarningList'),

    btnAddRegimenDesktop: document.getElementById('btnAddRegimenDesktop'),
    btnAddRegimenMobile: document.getElementById('btnAddRegimenMobile'),
    btnOpenDetailSheet: document.getElementById('btnOpenDetailSheet'),

    desktopCartBadge: document.getElementById('desktopCartBadge'),
    mobileCartBadge: document.getElementById('mobileCartBadge'),
    regimenWeightMeta: document.getElementById('regimenWeightMeta'),
    regimenDaysSelect: document.getElementById('regimenDaysSelect'),
    dupAlerts: document.getElementById('dupAlerts'),
    regimenList: document.getElementById('regimenList'),
    btnCopyCounseling: document.getElementById('btnCopyCounseling'),
    btnClearRegimen: document.getElementById('btnClearRegimen'),

    customWtBadge: document.getElementById('customWtBadge'),
    customDose: document.getElementById('customDose'),
    customBasis: document.getElementById('customBasis'),
    customFreq: document.getElementById('customFreq'),
    customStrength: document.getElementById('customStrength'),
    customStrengthLabel: document.getElementById('customStrengthLabel'),
    customStrengthUnit: document.getElementById('customStrengthUnit'),
    customDays: document.getElementById('customDays'),
    customMaxSingle: document.getElementById('customMaxSingle'),
    customOutSingle: document.getElementById('customOutSingle'),
    customOutUnit: document.getElementById('customOutUnit'),
    customOutSingleMg: document.getElementById('customOutSingleMg'),
    customOutDailyMg: document.getElementById('customOutDailyMg'),
    customOutTotalLabel: document.getElementById('customOutTotalLabel'),
    customOutTotalVol: document.getElementById('customOutTotalVol'),
    customCapNote: document.getElementById('customCapNote'),
    btnAddCustomToRegimen: document.getElementById('btnAddCustomToRegimen'),

    feverTypePills: document.getElementById('feverTypePills'),
    feverLastTime: document.getElementById('feverLastTime'),
    btnFeverMinus30: document.getElementById('btnFeverMinus30'),
    btnFeverNow: document.getElementById('btnFeverNow'),
    feverTimeline: document.getElementById('feverTimeline'),

    btnOpenSearch: document.getElementById('btnOpenSearch'),
    btnPrintSummary: document.getElementById('btnPrintSummary'),
    btnDisclaimer: document.getElementById('btnDisclaimer'),
    modalSearchInput: document.getElementById('modalSearchInput'),
    modalSearchResults: document.getElementById('modalSearchResults'),
    ageEstGrid: document.getElementById('ageEstGrid'),
    toast: document.getElementById('toast')
  };

  // ==================== 工具函式 ====================
  function clampWeight(val) {
    const n = parseFloat(val);
    if (isNaN(n) || n <= 0) return 0;
    return Math.min(120, Math.max(0.5, Math.round(n * 10) / 10));
  }

  function formatNum(num, decimals) {
    if (!isFinite(num)) return '0';
    const d = typeof decimals === 'number' ? decimals : (num < 1 ? 2 : 1);
    const fixed = Number(num.toFixed(d));
    return String(fixed);
  }

  function roundQuarter(num) {
    return Math.round(num * 4) / 4;
  }

  function getDrugById(id) {
    return DRUGS.find(d => d.id === id) || DRUGS[0];
  }

  function getDrugConfig(drug) {
    if (!state.drugOverrides[drug.id]) {
      state.drugOverrides[drug.id] = {
        concId: drug.concentrations[0].id,
        dose: drug.doseDefault || 0,
        freqPerDay: drug.defaultFreqPerDay || 1,
        presetMode: drug.presets && drug.presets[0] && drug.presets[0].mode ? drug.presets[0].mode : 'standard'
      };
    }
    return state.drugOverrides[drug.id];
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.toast.classList.remove('show');
    }, 2300);
  }

  // ==================== 核心劑量計算引擎 ====================
  function calculateDrug(drug, kg, overrideConfig, daysOverride) {
    const cfg = overrideConfig || getDrugConfig(drug);
    const conc = drug.concentrations.find(c => c.id === cfg.concId) || drug.concentrations[0];
    const freqPerDay = cfg.freqPerDay || drug.defaultFreqPerDay || 1;
    const days = daysOverride || state.courseDays || drug.defaultDays || 3;

    let singleAmount = 0; // mg / mcg / mL
    let dailyAmount = 0;
    let capped = false;
    let capReason = '';
    let tierRuleText = '';
    let formulaLines = [];

    if (kg <= 0) {
      return {
        valid: false,
        primaryValStr: '—',
        primaryUnit: 'mL',
        singleDoseStr: '—',
        dailyDoseStr: '—',
        courseTotalStr: '—',
        capped: false,
        formulaLines: ['請先輸入有效孩童體重（公斤）。'],
        conc,
        freqPerDay,
        days
      };
    }

    if (drug.calcMode === 'tierWeight') {
      const tier = drug.tierFn(kg, cfg.presetMode);
      singleAmount = tier.singleMg;
      dailyAmount = singleAmount * freqPerDay;
      capped = !!tier.capped;
      tierRuleText = tier.ruleText;
      if (capped) capReason = '已達成人／高體重上限分階';
      formulaLines.push(`分階規則：${tier.ruleText}`);
      formulaLines.push(`單次劑量：${formatNum(singleAmount, singleAmount < 1 ? 2 : 1)} ${drug.unitType} × 每日 ${freqPerDay} 次 ＝ 每日 ${formatNum(dailyAmount, 1)} ${drug.unitType}`);
    } else if (drug.calcMode === 'perDose') {
      const rawSingle = kg * cfg.dose;
      singleAmount = rawSingle;
      if (drug.maxSingleDose && singleAmount > drug.maxSingleDose) {
        singleAmount = drug.maxSingleDose;
        capped = true;
        capReason = `已達單次安全上限（${drug.maxSingleDose} ${drug.unitType}）`;
      }
      dailyAmount = singleAmount * freqPerDay;
      // 每日每公斤或絕對上限檢查
      const maxDailyLimit = Math.min(
        drug.maxDailyPerKg ? kg * drug.maxDailyPerKg : Infinity,
        drug.maxDailyAbs ? drug.maxDailyAbs : Infinity
      );
      if (dailyAmount > maxDailyLimit) {
        dailyAmount = maxDailyLimit;
        if (!capped) {
          capped = true;
          capReason = `每日總量達上限（${formatNum(maxDailyLimit, 1)} ${drug.unitType}/日）`;
        }
      }
      formulaLines.push(`單次計算：${kg} kg × ${cfg.dose} ${drug.unitType}/kg ＝ ${formatNum(rawSingle, rawSingle < 1 ? 3 : 1)} ${drug.unitType}${capped ? ` → 依上限調整為 ${formatNum(singleAmount, singleAmount < 1 ? 2 : 1)} ${drug.unitType}` : ''}`);
      formulaLines.push(`每日估算：${formatNum(singleAmount, singleAmount < 1 ? 2 : 1)} ${drug.unitType} × ${freqPerDay} 次 ＝ ${formatNum(dailyAmount, 1)} ${drug.unitType}/日`);
    } else {
      // perDay
      const rawDaily = kg * cfg.dose;
      dailyAmount = rawDaily;
      if (drug.maxDailyAbs && dailyAmount > drug.maxDailyAbs) {
        dailyAmount = drug.maxDailyAbs;
        capped = true;
        capReason = `已達每日最高上限（${drug.maxDailyAbs} ${drug.unitType}/日）`;
      }
      singleAmount = dailyAmount / freqPerDay;
      if (drug.maxSingleDose && singleAmount > drug.maxSingleDose) {
        singleAmount = drug.maxSingleDose;
        dailyAmount = singleAmount * freqPerDay;
        capped = true;
        capReason = `已達單次安全上限（${drug.maxSingleDose} ${drug.unitType}/次）`;
      }
      formulaLines.push(`每日總量：${kg} kg × ${cfg.dose} ${drug.unitType}/kg/日 ＝ ${formatNum(rawDaily, 1)} ${drug.unitType}/日${rawDaily > dailyAmount ? ` → 上限 ${formatNum(dailyAmount, 1)} ${drug.unitType}/日` : ''}`);
      formulaLines.push(`每次劑量：${formatNum(dailyAmount, 1)} ÷ ${freqPerDay} 次 ＝ ${formatNum(singleAmount, 1)} ${drug.unitType}/次`);
    }

    // 換算成實際給藥量（mL / 顆 / 包）
    let primaryVal = 0;
    let primaryUnit = 'mL';
    let isLiquid = false;

    if (drug.unitType === 'mL') {
      primaryVal = singleAmount;
      primaryUnit = 'mL';
      isLiquid = true;
    } else if (conc.isCapsule || drug.form === 'supp') {
      primaryVal = singleAmount / conc.value;
      primaryUnit = '顆';
      isLiquid = false;
    } else if (drug.form === 'packet') {
      primaryVal = singleAmount / conc.value;
      primaryUnit = '包';
      isLiquid = false;
    } else {
      primaryVal = singleAmount / conc.value;
      primaryUnit = 'mL';
      isLiquid = true;
    }

    // 精準進位顯示策略
    let primaryValStr = '';
    if (isLiquid) {
      const dec = (drug.form === 'injection' || primaryVal < 1) ? 2 : 1;
      primaryValStr = formatNum(primaryVal, dec);
      if (drug.unitType !== 'mL') {
        formulaLines.push(`體積換算：${formatNum(singleAmount, singleAmount < 1 ? 2 : 1)} ${drug.unitType} ÷ ${conc.value} ${conc.unit} ＝ ${primaryValStr} mL`);
      }
    } else {
      const qVal = Math.max(0.25, roundQuarter(primaryVal));
      primaryValStr = formatNum(qVal, qVal % 1 === 0 ? 0 : (qVal * 2 % 1 === 0 ? 1 : 2));
      formulaLines.push(`劑型換算：${formatNum(singleAmount, 1)} ${drug.unitType} ÷ ${conc.value} ${conc.unit} ＝ ${formatNum(primaryVal, 2)} ${primaryUnit}（實務建議約 ${primaryValStr} ${primaryUnit}）`);
    }

    // 療程總量與瓶數試算
    const totalUnits = (isLiquid ? primaryVal : Math.max(0.25, roundQuarter(primaryVal))) * freqPerDay * days;
    const bottleSize = conc.bottleSize || drug.bottleSize || null;
    let courseTotalStr = '';
    let courseHint = '';

    if (isLiquid && bottleSize) {
      const bottles = Math.ceil(totalUnits / bottleSize);
      courseTotalStr = `${formatNum(totalUnits, 1)} mL（${bottles} 瓶）`;
      courseHint = `每瓶 ${bottleSize} mL・每日 ${freqPerDay} 次 × ${days} 天`;
    } else if (isLiquid) {
      courseTotalStr = `${formatNum(totalUnits, totalUnits < 1 ? 2 : 1)} mL`;
      courseHint = `每日 ${freqPerDay} 次 × ${days} 天`;
    } else {
      const totalRounded = Math.ceil(totalUnits * 2) / 2;
      courseTotalStr = `約 ${formatNum(totalRounded, totalRounded % 1 === 0 ? 0 : 1)} ${primaryUnit}`;
      courseHint = `每日 ${freqPerDay} 次 × ${days} 天`;
    }

    const singleDoseStr = drug.unitType === 'mL'
      ? `${primaryValStr} mL（複方原液）`
      : `${formatNum(singleAmount, singleAmount < 1 ? 2 : 1)} ${drug.unitType}`;

    const dailyDoseStr = drug.unitType === 'mL'
      ? `${formatNum(dailyAmount, 1)} mL / 日`
      : `${formatNum(dailyAmount, dailyAmount < 1 ? 2 : 1)} ${drug.unitType} / 日`;

    return {
      valid: true,
      primaryVal,
      primaryValStr,
      primaryUnit,
      isLiquid,
      singleAmount,
      dailyAmount,
      singleDoseStr,
      dailyDoseStr,
      courseTotalStr,
      courseHint,
      capped,
      capReason,
      tierRuleText,
      formulaLines,
      conc,
      freqPerDay,
      days
    };
  }

  // ==================== UI 渲染函式 ====================
  function renderWeightStatus() {
    const kg = state.weightKg;
    // 更新快捷按鈕高亮
    el.quickWeights.querySelectorAll('.qw-chip').forEach(btn => {
      btn.classList.toggle('active', parseFloat(btn.dataset.kg) === kg);
    });

    el.customWtBadge.textContent = `${kg} kg`;
    el.regimenWeightMeta.textContent = `體重 ${kg} kg・自動偵測重複成分`;

    if (kg < 3.5) {
      el.weightStatusPill.textContent = '新生兒／低體重';
      el.weightStatusPill.classList.add('warn');
      el.weightAlertBanner.hidden = false;
      el.weightAlertBanner.textContent = '⚠️ 體重低於 3.5 kg（新生兒／早產兒）：許多兒科常備藥水不適用，請務必由小兒專科醫師個別評估。';
    } else if (kg >= 45) {
      el.weightStatusPill.textContent = '接近成人上限';
      el.weightStatusPill.classList.add('warn');
      el.weightAlertBanner.hidden = false;
      el.weightAlertBanner.textContent = 'ℹ️ 體重達 45 kg 以上：部分藥品已啟動「成人最高劑量天花板機制」，若體重偏重請留意是否改以理想體重評估。';
    } else {
      el.weightStatusPill.textContent = '標準兒童範圍';
      el.weightStatusPill.classList.remove('warn');
      el.weightAlertBanner.hidden = true;
    }
  }

  function renderCategories() {
    el.categoryBar.innerHTML = CATEGORIES.map(cat => `
      <button
        type="button"
        class="cat-btn ${cat.id === state.activeCategory && !state.searchQuery ? 'active' : ''}"
        data-cat="${cat.id}"
        role="tab"
        aria-selected="${cat.id === state.activeCategory}"
      >
        <span class="cat-icon" aria-hidden="true">${cat.icon}</span>
        <span class="cat-label-full">${cat.shortName}</span>
      </button>
    `).join('');
  }

  function getVisibleDrugs() {
    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      return DRUGS.filter(d => {
        const hay = [d.name, d.shortName, d.generic, ...(d.aliases || [])].join(' ').toLowerCase();
        return hay.includes(q);
      });
    }
    return DRUGS.filter(d => d.category === state.activeCategory);
  }

  function renderDrugLists() {
    const visible = getVisibleDrugs();
    // 桌機清單
    if (visible.length === 0) {
      el.desktopDrugList.innerHTML = `<div class="regimen-empty">找不到符合「${state.searchQuery}」的藥品<br/>可改用右側「自訂計算」輸入任意劑量</div>`;
    } else {
      el.desktopDrugList.innerHTML = visible.map(drug => {
        const c = calculateDrug(drug, state.weightKg);
        const isSel = drug.id === state.selectedDrugId;
        return `
          <button type="button" class="drug-list-item ${isSel ? 'active' : ''}" data-drug-id="${drug.id}" role="option" aria-selected="${isSel}">
            <div class="dli-left">
              <span class="dli-name">${drug.name}</span>
              <span class="dli-sub">${drug.generic}</span>
            </div>
            <div class="dli-right">
              <span class="dli-dose">${c.primaryValStr} ${c.primaryUnit}</span>
              <span class="dli-freq">${drug.freqShort}</span>
            </div>
          </button>
        `;
      }).join('');
    }

    // 手機分類藥品快選橫條（只顯示目前分類）
    const catDrugs = DRUGS.filter(d => d.category === state.activeCategory);
    el.mobileDrugStrip.innerHTML = catDrugs.map(drug => {
      const isSel = drug.id === state.selectedDrugId;
      return `
        <button type="button" class="mdrug-pill ${isSel ? 'active' : ''}" data-drug-id="${drug.id}" role="option" aria-selected="${isSel}">
          ${drug.shortName}
        </button>
      `;
    }).join('');
  }

  function renderMainDrugCard() {
    const drug = getDrugById(state.selectedDrugId);
    const cfg = getDrugConfig(drug);
    const calc = calculateDrug(drug, state.weightKg, cfg, state.courseDays);

    // 標題與徽章
    el.heroDrugName.textContent = drug.name;
    el.heroFormBadge.textContent = drug.formLabel;
    el.heroDrugGeneric.textContent = drug.generic;

    el.heroAgeBadge.textContent = drug.minAgeTag || '兒童參考';
    el.heroAgeBadge.className = 'badge ' + (
      drug.warningLevel === 'danger' ? 'badge-danger' :
      drug.warningLevel === 'caution' ? 'badge-caution' :
      drug.warningLevel === 'info' ? 'badge-info' : 'badge-age'
    );

    // 濃度選單
    el.concSelect.innerHTML = drug.concentrations.map(c =>
      `<option value="${c.id}" ${c.id === cfg.concId ? 'selected' : ''}>${c.label}</option>`
    ).join('');

    // 頻率選單（若藥品支援多重頻率切換）
    if (drug.freqOptions && drug.freqOptions.length > 1) {
      el.freqSelectorGroup.hidden = false;
      el.freqSelect.innerHTML = drug.freqOptions.map(f =>
        `<option value="${f.perDay}" ${f.perDay === cfg.freqPerDay ? 'selected' : ''}>${f.label}</option>`
      ).join('');
    } else {
      el.freqSelectorGroup.hidden = true;
    }

    // 情境預設按鈕
    if (drug.presets && drug.presets.length > 0) {
      el.presetPills.innerHTML = drug.presets.map((p, idx) => {
        const isActive = drug.calcMode === 'tierWeight'
          ? (cfg.presetMode === p.mode)
          : (Math.abs(cfg.dose - p.dose) < 0.001);
        return `<button type="button" class="preset-pill ${isActive ? 'active' : ''}" data-preset-idx="${idx}">${p.label}</button>`;
      }).join('');
    } else {
      el.presetPills.innerHTML = '';
    }

    // 核心大數字與雙單位
    el.resPrimaryVal.textContent = calc.primaryValStr;
    el.resPrimaryUnit.textContent = calc.primaryUnit;
    el.resSingleMg.textContent = calc.singleDoseStr;
    el.resDailyTotal.textContent = calc.dailyDoseStr;

    el.doseHeroBox.classList.toggle('is-capped', calc.capped);
    el.resCapTag.hidden = !calc.capped;
    if (calc.capped) {
      el.resCapTag.textContent = calc.capReason || '已達單次安全上限';
    }

    // 三格摘要
    el.resFreqShort.textContent = drug.freqShort;
    el.resFreqDetail.textContent = drug.freqText;

    if (drug.maxSingleDose) {
      el.resMaxRef.textContent = `單次 ≤ ${drug.maxSingleDose} ${drug.unitType}`;
    } else if (drug.maxDailyAbs) {
      el.resMaxRef.textContent = `每日 ≤ ${drug.maxDailyAbs} ${drug.unitType}`;
    } else {
      el.resMaxRef.textContent = '依體重分階上限';
    }

    el.resMaxDailyRef.textContent = drug.maxDailyPerKg
      ? `每日 ≤ ${drug.maxDailyPerKg} ${drug.unitType}/kg`
      : (drug.maxDailyAbs ? `每日上限 ${drug.maxDailyAbs} ${drug.unitType}` : '請核對當次藥袋標示');

    el.resCourseLabel.textContent = `${state.courseDays} 天總量`;
    el.resCourseTotal.textContent = calc.courseTotalStr;
    el.resCourseHint.textContent = calc.courseHint;

    // 劑量微調滑桿 OR 階梯式分階說明
    if (drug.calcMode === 'tierWeight') {
      el.tunerSliderWrap.hidden = true;
      el.btnResetDose.hidden = true;
      el.tierRuleNote.hidden = false;
      el.tunerLabel.textContent = '體重分階給藥';
      el.tunerReadout.textContent = calc.singleDoseStr;

      // 若有多個模式（例如克流感 1-12歲 vs 未滿1歲），在手機與桌機都提供一鍵切換按鈕！
      let modeToggleHtml = '';
      if (drug.presets && drug.presets.length > 1) {
        modeToggleHtml = `<div style="display:flex;gap:6px;margin-top:4px;">` +
          drug.presets.map((p, idx) => `
            <button type="button" class="day-pill ${cfg.presetMode === p.mode ? 'active' : ''}" data-inline-preset="${idx}" style="height:24px;">
              ${p.label}
            </button>
          `).join('') + `</div>`;
      }
      el.tierRuleNote.innerHTML = `<div>${calc.tierRuleText}</div>${modeToggleHtml}`;
    } else {
      el.tunerSliderWrap.hidden = false;
      el.btnResetDose.hidden = false;
      el.tierRuleNote.hidden = true;

      const basisSuffix = drug.calcMode === 'perDay' ? '/kg/日' : '/kg/次';
      el.tunerLabel.textContent = drug.calcMode === 'perDay' ? '每日劑量微調' : '單次劑量微調';
      el.tunerReadout.textContent = `${cfg.dose} ${drug.unitType}${basisSuffix}`;
      el.doseSlider.min = drug.doseMin;
      el.doseSlider.max = drug.doseMax;
      el.doseSlider.step = drug.doseStep || 0.5;
      el.doseSlider.value = cfg.dose;
      el.rangeMin.textContent = drug.doseMin;
      el.rangeMax.textContent = drug.doseMax;

      // 若最大等於最小（如腎上腺素固定 0.01 mg/kg）禁用滑桿避免誤觸
      el.doseSlider.disabled = (drug.doseMin === drug.doseMax);
    }

    // 同步更新桌機詳細區 & 手機 Bottom Sheet 內容
    const formulaHtml = calc.formulaLines.map(line => `<div>• ${line}</div>`).join('');
    const warningsHtml = (drug.warnings || []).map(w => `<li>${w}</li>`).join('');

    el.desktopFormulaBox.innerHTML = formulaHtml;
    el.desktopQuickRule.textContent = `臨床速記：${drug.quickRule}`;
    el.desktopStorageText.textContent = drug.storage;
    el.desktopWarningList.innerHTML = warningsHtml;

    el.sheetDrugTitle.textContent = drug.name;
    el.sheetDrugSub.textContent = `${drug.generic}｜${calc.conc.label}`;
    el.mobileFormulaBox.innerHTML = formulaHtml;
    el.mobileQuickRule.textContent = `臨床速記：${drug.quickRule}`;
    el.mobileStorageText.textContent = drug.storage;
    el.mobileWarningList.innerHTML = warningsHtml;

    // 天數按鈕狀態同步
    [el.desktopDayPills, el.mobileDayPills].forEach(container => {
      container.querySelectorAll('.day-pill').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.days, 10) === state.courseDays);
      });
    });
  }

  // ==================== 處方清單與重複用藥檢查 ====================
  function addCurrentDrugToRegimen() {
    const drug = getDrugById(state.selectedDrugId);
    const cfg = { ...getDrugConfig(drug) };
    const calc = calculateDrug(drug, state.weightKg, cfg, state.courseDays);
    if (!calc.valid) return;

    const existingIdx = state.regimen.findIndex(item => item.drugId === drug.id && !item.isCustom);
    const entry = {
      uid: Date.now() + Math.random(),
      isCustom: false,
      drugId: drug.id,
      name: drug.name,
      drugClass: drug.drugClass,
      concLabel: calc.conc.label,
      config: cfg,
      days: state.courseDays,
      freqText: drug.freqShort
    };

    if (existingIdx >= 0) {
      state.regimen[existingIdx] = entry;
      showToast(`已更新「${drug.shortName}」至處方清單`);
    } else {
      state.regimen.push(entry);
      showToast(`已加入「${drug.shortName}」至處方清單`);
    }

    renderRegimen();
    saveState();
  }

  function addCustomToRegimen() {
    const res = computeCustom();
    if (!res.valid) {
      showToast('請確認自訂劑量與濃度皆為正數');
      return;
    }
    const label = state.customForm === 'liquid'
      ? `自訂藥水（${res.strength} mg/mL）`
      : `自訂磨粉／錠劑（${res.strength} mg/顆）`;

    state.regimen.push({
      uid: Date.now() + Math.random(),
      isCustom: true,
      name: label,
      drugClass: 'custom',
      customSnapshot: res
    });
    showToast('已將自訂藥品加入處方清單');
    renderRegimen();
    saveState();
  }

  function renderRegimen() {
    const count = state.regimen.length;
    el.desktopCartBadge.textContent = count;
    el.mobileCartBadge.textContent = count;
    el.mobileCartBadge.hidden = count === 0;

    // 檢查重複用藥分類
    const classCounts = {};
    state.regimen.forEach(item => {
      if (item.drugClass && CLASS_WARNINGS[item.drugClass]) {
        classCounts[item.drugClass] = (classCounts[item.drugClass] || 0) + 1;
      }
    });

    const triggeredAlerts = Object.keys(classCounts)
      .filter(cls => classCounts[cls] >= 2)
      .map(cls => `
        <div class="dup-alert-item">
          ⚠️ <strong>重複成分提醒（${CLASS_WARNINGS[cls].label}）：</strong>${CLASS_WARNINGS[cls].alert}
        </div>
      `);

    if (triggeredAlerts.length > 0) {
      el.dupAlerts.hidden = false;
      el.dupAlerts.innerHTML = triggeredAlerts.join('');
    } else {
      el.dupAlerts.hidden = true;
      el.dupAlerts.innerHTML = '';
    }

    if (count === 0) {
      el.regimenList.innerHTML = `
        <div class="regimen-empty">
          <strong>目前尚未加入藥品</strong>
          <span>選擇藥品後點選「＋ 加入處方清單」，系統會自動隨體重重算、檢查重複成分，並一鍵產生 LINE 給藥衛教單。</span>
        </div>
      `;
      return;
    }

    el.regimenList.innerHTML = state.regimen.map(item => {
      if (item.isCustom) {
        const s = item.customSnapshot;
        return `
          <div class="regimen-item">
            <div class="reg-item-top">
              <span class="reg-item-title">${item.name}</span>
              <button type="button" class="reg-remove-btn" data-remove-uid="${item.uid}" aria-label="移除">✕</button>
            </div>
            <div class="reg-item-dose">每次 ${s.singleOutStr} ${s.outUnit}（${formatNum(s.singleMg, 1)} mg）</div>
            <div class="reg-item-meta">
              <span>每日 ${s.freq} 次・共 ${s.days} 天</span>
              <span>總計 ${s.totalOutStr}</span>
            </div>
          </div>
        `;
      }

      const drug = getDrugById(item.drugId);
      const calc = calculateDrug(drug, state.weightKg, item.config, item.days);
      return `
        <div class="regimen-item">
          <div class="reg-item-top">
            <span class="reg-item-title">${drug.name}</span>
            <button type="button" class="reg-remove-btn" data-remove-uid="${item.uid}" aria-label="移除">✕</button>
          </div>
          <div class="reg-item-dose">每次 ${calc.primaryValStr} ${calc.primaryUnit}（${calc.singleDoseStr}）${calc.capped ? ' ⚠️上限' : ''}</div>
          <div class="reg-item-meta">
            <span>${drug.freqShort}・${item.days} 天：${calc.courseTotalStr}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function copyCounselingText() {
    if (state.regimen.length === 0) {
      // 若清單為空，直接複製目前顯示的單一藥品
      const drug = getDrugById(state.selectedDrugId);
      const calc = calculateDrug(drug, state.weightKg, getDrugConfig(drug), state.courseDays);
      const singleText = [
        `【兒科用藥劑量參考｜體重 ${state.weightKg} kg】`,
        `• 藥品：${drug.name}（${calc.conc.label}）`,
        `• 每次給藥：${calc.primaryValStr} ${calc.primaryUnit}（${calc.singleDoseStr}）`,
        `• 用法頻率：${drug.freqText}`,
        `• ${state.courseDays} 天預估總量：${calc.courseTotalStr}`,
        `• 保存提醒：${drug.storage}`,
        `※ 本紀錄僅供衛教輔助，實際用藥請以當次醫師處方及藥袋為準。`
      ].join('\n');
      copyToClipboard(singleText, '已複製目前藥品衛教摘要（可直接貼至 LINE）');
      return;
    }

    const lines = [
      `【兒科處方給藥衛教單｜孩童體重 ${state.weightKg} kg】`,
      `────────────────`
    ];

    state.regimen.forEach((item, idx) => {
      if (item.isCustom) {
        const s = item.customSnapshot;
        lines.push(`${idx + 1}. ${item.name}`);
        lines.push(`   每次：${s.singleOutStr} ${s.outUnit}（${formatNum(s.singleMg, 1)} mg）｜一天 ${s.freq} 次`);
        lines.push(`   ${s.days} 天總量：${s.totalOutStr}`);
      } else {
        const drug = getDrugById(item.drugId);
        const calc = calculateDrug(drug, state.weightKg, item.config, item.days);
        lines.push(`${idx + 1}. ${drug.name}（${calc.conc.label}）`);
        lines.push(`   每次：${calc.primaryValStr} ${calc.primaryUnit}（${calc.singleDoseStr}）`);
        lines.push(`   用法：${drug.freqText}`);
        lines.push(`   ${item.days} 天預估：${calc.courseTotalStr}`);
      }
    });

    lines.push(`────────────────`);
    lines.push(`※ 餵藥請使用附刻度口服針筒或量杯；實際給藥請務必核對醫院藥袋與醫師醫囑。`);
    copyToClipboard(lines.join('\n'), '已複製完整處方衛教單（可直接貼至 LINE）');
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(successMsg))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (e) {
      showToast('瀏覽器不支援自動複製，請手動選取');
    }
    document.body.removeChild(ta);
  }

  // ==================== 萬用自訂計算機 ====================
  function computeCustom() {
    const kg = state.weightKg;
    const dose = parseFloat(el.customDose.value);
    const basis = el.customBasis.value; // perDay | perDose
    const freq = parseInt(el.customFreq.value, 10) || 1;
    const strength = parseFloat(el.customStrength.value);
    const days = parseInt(el.customDays.value, 10) || 1;
    const maxSingle = parseFloat(el.customMaxSingle.value);

    if (!kg || isNaN(dose) || dose <= 0 || isNaN(strength) || strength <= 0) {
      return { valid: false };
    }

    let singleMg = basis === 'perDay' ? (kg * dose) / freq : (kg * dose);
    let capped = false;
    if (!isNaN(maxSingle) && maxSingle > 0 && singleMg > maxSingle) {
      singleMg = maxSingle;
      capped = true;
    }
    const dailyMg = singleMg * freq;
    const singleOut = singleMg / strength;
    const totalOut = singleOut * freq * days;

    const isLiquid = state.customForm === 'liquid';
    const outUnit = isLiquid ? 'mL' : '顆';
    const singleOutStr = isLiquid
      ? formatNum(singleOut, singleOut < 1 ? 2 : 1)
      : formatNum(singleOut, 2);
    const totalOutStr = isLiquid
      ? `${formatNum(totalOut, 1)} mL`
      : `${formatNum(Math.ceil(totalOut * 2) / 2, 1)} 顆（磨粉 ${freq * days} 包）`;

    return {
      valid: true,
      singleMg,
      dailyMg,
      singleOutStr,
      totalOutStr,
      outUnit,
      strength,
      freq,
      days,
      capped
    };
  }

  function renderCustomCalc() {
    const isLiquid = state.customForm === 'liquid';
    el.customStrengthLabel.textContent = isLiquid ? '藥水濃度' : '每顆含量';
    el.customStrengthUnit.textContent = isLiquid ? 'mg/mL' : 'mg/顆';

    const res = computeCustom();
    if (!res.valid) {
      el.customOutSingle.textContent = '—';
      el.customOutUnit.textContent = isLiquid ? 'mL' : '顆';
      el.customOutSingleMg.textContent = '—';
      el.customOutDailyMg.textContent = '—';
      el.customOutTotalVol.textContent = '—';
      el.customCapNote.hidden = true;
      return;
    }

    el.customOutSingle.textContent = res.singleOutStr;
    el.customOutUnit.textContent = res.outUnit;
    el.customOutSingleMg.textContent = `${formatNum(res.singleMg, 1)} mg`;
    el.customOutDailyMg.textContent = `${formatNum(res.dailyMg, 1)} mg/日`;
    el.customOutTotalLabel.textContent = `${res.days} 天總量`;
    el.customOutTotalVol.textContent = res.totalOutStr;
    el.customCapNote.hidden = !res.capped;
  }

  // ==================== 退燒藥安全間隔排程 ====================
  function setFeverTimeToNow(offsetMinutes) {
    const d = new Date(Date.now() + (offsetMinutes || 0) * 60000);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    state.feverLastTime = `${hh}:${mm}`;
    el.feverLastTime.value = state.feverLastTime;
    renderFeverTimeline();
  }

  function addHoursToHHMM(hhmm, hours) {
    if (!hhmm || !hhmm.includes(':')) return '--:--';
    const [h, m] = hhmm.split(':').map(Number);
    const totalMin = (h * 60 + m + Math.round(hours * 60)) % 1440;
    const nh = String(Math.floor(totalMin / 60)).padStart(2, '0');
    const nm = String(totalMin % 60).padStart(2, '0');
    const nextDay = (h * 60 + m + Math.round(hours * 60)) >= 1440 ? ' (翌日)' : '';
    return `${nh}:${nm}${nextDay}`;
  }

  function renderFeverTimeline() {
    const t = el.feverLastTime.value || state.feverLastTime;
    const type = state.feverType;
    let cards = [];

    if (type === 'acet') {
      cards = [
        {
          cls: 'safe-primary',
          title: '同類再給：安佳熱／普拿疼',
          desc: '安全間隔 4–6 小時（24 小時內最多 5 次）',
          time: `${addHoursToHHMM(t, 4)} 起`
        },
        {
          cls: 'safe-alt',
          title: '跨機轉交替：馬蓋先／非炎 (6m+)',
          desc: '若高燒不適，觀察 1–2 小時後依醫囑評估交替',
          time: `${addHoursToHHMM(t, 2)} 後`
        },
        {
          cls: 'avoid-card',
          title: '避免重複：普拿疼塞劑／綜合感冒藥',
          desc: '含相同乙醯胺酚成分，間隔 4 小時內不可重複',
          time: '不可併用'
        }
      ];
    } else if (type === 'ibu') {
      cards = [
        {
          cls: 'safe-primary',
          title: '同類再給：馬蓋先／依普芬',
          desc: '安全間隔 6–8 小時（24 小時內最多 4 次）',
          time: `${addHoursToHHMM(t, 6)} 起`
        },
        {
          cls: 'safe-alt',
          title: '跨機轉交替：安佳熱／普拿疼',
          desc: '不同作用機轉，若持續高燒可依醫囑觀察後給藥',
          time: `${addHoursToHHMM(t, 2)} 後`
        },
        {
          cls: 'avoid-card',
          title: '禁止併用：非炎栓劑 (Voren)',
          desc: '同屬 NSAID 消炎退燒藥，至少需間隔 6 小時以上',
          time: '禁止併用'
        }
      ];
    } else {
      cards = [
        {
          cls: 'safe-primary',
          title: '同類再給：非炎栓劑 (Voren)',
          desc: '安全間隔 6–8 小時（每日上限 ≤ 2 mg/kg）',
          time: `${addHoursToHHMM(t, 6)} 起`
        },
        {
          cls: 'safe-alt',
          title: '跨機轉交替：安佳熱糖漿',
          desc: '不同作用機轉，若高燒不退可於觀察後評估',
          time: `${addHoursToHHMM(t, 2)} 後`
        },
        {
          cls: 'avoid-card',
          title: '禁止併用：馬蓋先／依普芬藥水',
          desc: '同屬 NSAID，6 小時內不可重複使用以免傷腎傷胃',
          time: '禁止併用'
        }
      ];
    }

    el.feverTimeline.innerHTML = cards.map(c => `
      <div class="ft-card ${c.cls}">
        <div class="ft-left">
          <span class="ft-title">${c.title}</span>
          <span class="ft-desc">${c.desc}</span>
        </div>
        <span class="ft-time">${c.time}</span>
      </div>
    `).join('');
  }

  // ==================== 搜尋與年齡估重彈窗 ====================
  function renderModalSearch(query) {
    const q = (query || '').trim().toLowerCase();
    const list = q
      ? DRUGS.filter(d => [d.name, d.shortName, d.generic, ...(d.aliases || [])].join(' ').toLowerCase().includes(q))
      : DRUGS;

    if (list.length === 0) {
      el.modalSearchResults.innerHTML = `<div class="regimen-empty">查無符合「${query}」的藥品</div>`;
      return;
    }

    el.modalSearchResults.innerHTML = list.map(drug => {
      const c = calculateDrug(drug, state.weightKg);
      return `
        <button type="button" class="drug-list-item ${drug.id === state.selectedDrugId ? 'active' : ''}" data-pick-drug="${drug.id}">
          <div class="dli-left">
            <span class="dli-name">${drug.name}</span>
            <span class="dli-sub">${drug.generic}</span>
          </div>
          <div class="dli-right">
            <span class="dli-dose">${c.primaryValStr} ${c.primaryUnit}</span>
            <span class="dli-freq">${drug.freqShort}</span>
          </div>
        </button>
      `;
    }).join('');
  }

  function renderAgeEstimateGrid() {
    el.ageEstGrid.innerHTML = AGE_ESTIMATES.map(a => `
      <button type="button" class="age-btn" data-est-kg="${a.kg}">
        <span>${a.label}</span>
        <strong>約 ${a.kg} kg</strong>
      </button>
    `).join('');
  }

  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = false;
    if (id === 'searchModal') {
      el.modalSearchInput.value = '';
      renderModalSearch('');
      setTimeout(() => el.modalSearchInput.focus(), 40);
    }
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.hidden = true;
  }

  // ==================== 全域更新與持久化 ====================
  function updateAll() {
    renderWeightStatus();
    renderCategories();
    renderDrugLists();
    renderMainDrugCard();
    renderRegimen();
    renderCustomCalc();
  }

  function setWeight(newKg) {
    const valid = clampWeight(newKg);
    if (valid > 0) {
      state.weightKg = valid;
      if (document.activeElement !== el.weightInput) {
        el.weightInput.value = valid;
      }
      updateAll();
      saveState();
    }
  }

  function selectDrug(drugId) {
    const drug = getDrugById(drugId);
    state.selectedDrugId = drug.id;
    state.activeCategory = drug.category;
    state.courseDays = drug.defaultDays || 3;
    updateAll();
    // 切換手機分頁回速算
    switchMobileTab('calc');
    saveState();
  }

  function switchDesktopTool(toolName) {
    state.desktopToolTab = toolName;
    document.querySelectorAll('.tool-tab').forEach(btn => {
      const active = btn.dataset.tool === toolName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tool-pane').forEach(pane => {
      pane.classList.toggle('active', pane.dataset.pane === toolName);
    });
  }

  function switchMobileTab(tabName) {
    state.mobileTab = tabName;
    document.body.setAttribute('data-mobile-tab', tabName);
    document.querySelectorAll('.mnav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mtab === tabName);
    });
    if (tabName === 'custom' || tabName === 'regimen' || tabName === 'fever') {
      switchDesktopTool(tabName);
    }
  }

  function saveState() {
    try {
      localStorage.setItem('tw_pedi_calc_v1', JSON.stringify({
        weightKg: state.weightKg,
        selectedDrugId: state.selectedDrugId,
        activeCategory: state.activeCategory,
        regimen: state.regimen
      }));
    } catch (e) { /* 忽略私密瀏覽限制 */ }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem('tw_pedi_calc_v1');
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.weightKg && saved.weightKg >= 0.5 && saved.weightKg <= 120) {
        state.weightKg = saved.weightKg;
        el.weightInput.value = saved.weightKg;
      }
      if (saved.selectedDrugId && DRUGS.some(d => d.id === saved.selectedDrugId)) {
        state.selectedDrugId = saved.selectedDrugId;
        state.activeCategory = getDrugById(saved.selectedDrugId).category;
      }
      if (Array.isArray(saved.regimen)) {
        state.regimen = saved.regimen.filter(item => item.isCustom || DRUGS.some(d => d.id === item.drugId));
      }
    } catch (e) { /* 忽略解析錯誤 */ }
  }

  // ==================== 事件綁定 ====================
  function bindEvents() {
    // 體重輸入與微調
    el.weightInput.addEventListener('input', () => {
      const v = parseFloat(el.weightInput.value);
      if (!isNaN(v) && v >= 0.5 && v <= 120) {
        state.weightKg = Math.round(v * 10) / 10;
        updateAll();
        saveState();
      }
    });

    el.weightInput.addEventListener('blur', () => {
      const clamped = clampWeight(el.weightInput.value || state.weightKg || 12);
      state.weightKg = clamped;
      el.weightInput.value = clamped;
      updateAll();
    });

    el.btnWeightMinus.addEventListener('click', () => {
      const step = state.weightKg <= 10 ? 0.5 : 1;
      setWeight(Math.max(1, state.weightKg - step));
    });

    el.btnWeightPlus.addEventListener('click', () => {
      const step = state.weightKg < 10 ? 0.5 : 1;
      setWeight(Math.min(100, state.weightKg + step));
    });

    el.quickWeights.addEventListener('click', e => {
      const btn = e.target.closest('.qw-chip');
      if (!btn) return;
      setWeight(parseFloat(btn.dataset.kg));
    });

    // 年齡估重彈窗
    el.btnOpenAgeEst.addEventListener('click', () => openModal('ageEstModal'));
    el.ageEstGrid.addEventListener('click', e => {
      const btn = e.target.closest('.age-btn');
      if (!btn) return;
      const kg = parseFloat(btn.dataset.estKg);
      setWeight(kg);
      closeModal('ageEstModal');
      showToast(`已套用年齡估算體重：${kg} kg（建議以實測體重微調）`);
    });

    // 分類切換
    el.categoryBar.addEventListener('click', e => {
      const btn = e.target.closest('.cat-btn');
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      state.searchQuery = '';
      el.desktopSearchInput.value = '';
      el.btnClearDesktopSearch.hidden = true;
      const firstInCat = DRUGS.find(d => d.category === state.activeCategory);
      if (firstInCat) {
        state.selectedDrugId = firstInCat.id;
        state.courseDays = firstInCat.defaultDays || 3;
      }
      updateAll();
      saveState();
    });

    // 桌機搜尋
    el.desktopSearchInput.addEventListener('input', () => {
      state.searchQuery = el.desktopSearchInput.value;
      el.btnClearDesktopSearch.hidden = !state.searchQuery;
      renderCategories();
      renderDrugLists();
    });

    el.btnClearDesktopSearch.addEventListener('click', () => {
      state.searchQuery = '';
      el.desktopSearchInput.value = '';
      el.btnClearDesktopSearch.hidden = true;
      renderCategories();
      renderDrugLists();
    });

    // 選擇藥品（桌機清單 ＋ 手機快選列）
    el.desktopDrugList.addEventListener('click', e => {
      const btn = e.target.closest('[data-drug-id]');
      if (btn) selectDrug(btn.dataset.drugId);
    });

    el.mobileDrugStrip.addEventListener('click', e => {
      const btn = e.target.closest('[data-drug-id]');
      if (btn) selectDrug(btn.dataset.drugId);
    });

    // 濃度與次數切換
    el.concSelect.addEventListener('change', () => {
      const drug = getDrugById(state.selectedDrugId);
      const cfg = getDrugConfig(drug);
      cfg.concId = el.concSelect.value;
      renderMainDrugCard();
      renderDrugLists();
    });

    el.freqSelect.addEventListener('change', () => {
      const drug = getDrugById(state.selectedDrugId);
      const cfg = getDrugConfig(drug);
      cfg.freqPerDay = parseInt(el.freqSelect.value, 10) || drug.defaultFreqPerDay;
      renderMainDrugCard();
      renderDrugLists();
    });

    // 情境預設按鈕（桌機橫列 ＋ 階梯內嵌按鈕）
    el.presetPills.addEventListener('click', e => {
      const btn = e.target.closest('.preset-pill');
      if (!btn) return;
      applyPresetByIndex(parseInt(btn.dataset.presetIdx, 10));
    });

    el.tierRuleNote.addEventListener('click', e => {
      const btn = e.target.closest('[data-inline-preset]');
      if (!btn) return;
      applyPresetByIndex(parseInt(btn.dataset.inlinePreset, 10));
    });

    function applyPresetByIndex(idx) {
      const drug = getDrugById(state.selectedDrugId);
      const preset = drug.presets && drug.presets[idx];
      if (!preset) return;
      const cfg = getDrugConfig(drug);
      if (drug.calcMode === 'tierWeight') {
        cfg.presetMode = preset.mode;
      } else {
        cfg.dose = preset.dose;
      }
      renderMainDrugCard();
      renderDrugLists();
    }

    // 劑量微調滑桿
    el.doseSlider.addEventListener('input', () => {
      const drug = getDrugById(state.selectedDrugId);
      const cfg = getDrugConfig(drug);
      cfg.dose = parseFloat(el.doseSlider.value);
      renderMainDrugCard();
      renderDrugLists();
    });

    el.btnResetDose.addEventListener('click', () => {
      const drug = getDrugById(state.selectedDrugId);
      const cfg = getDrugConfig(drug);
      cfg.dose = drug.doseDefault;
      cfg.freqPerDay = drug.defaultFreqPerDay;
      renderMainDrugCard();
      renderDrugLists();
      showToast('已恢復建議預設劑量');
    });

    // 療程天數切換（桌機 ＋ 手機 Bottom Sheet）
    [el.desktopDayPills, el.mobileDayPills].forEach(container => {
      container.addEventListener('click', e => {
        const btn = e.target.closest('.day-pill');
        if (!btn) return;
        state.courseDays = parseInt(btn.dataset.days, 10) || 3;
        renderMainDrugCard();
      });
    });

    // 加入處方清單 & 開啟手機衛教抽屜
    el.btnAddRegimenDesktop.addEventListener('click', addCurrentDrugToRegimen);
    el.btnAddRegimenMobile.addEventListener('click', addCurrentDrugToRegimen);
    el.btnOpenDetailSheet.addEventListener('click', () => openModal('detailSheetModal'));

    // 處方清單操作
    el.regimenList.addEventListener('click', e => {
      const btn = e.target.closest('[data-remove-uid]');
      if (!btn) return;
      const uid = parseFloat(btn.dataset.removeUid);
      state.regimen = state.regimen.filter(i => i.uid !== uid);
      renderRegimen();
      saveState();
    });

    el.regimenDaysSelect.addEventListener('change', () => {
      const d = parseInt(el.regimenDaysSelect.value, 10) || 3;
      state.regimenDefaultDays = d;
      state.regimen.forEach(item => {
        if (!item.isCustom) item.days = d;
      });
      renderRegimen();
      saveState();
      showToast(`已將處方清單藥品統一調整為 ${d} 天試算`);
    });

    el.btnCopyCounseling.addEventListener('click', copyCounselingText);
    el.btnClearRegimen.addEventListener('click', () => {
      if (state.regimen.length === 0) return;
      state.regimen = [];
      renderRegimen();
      saveState();
      showToast('已清空處方清單');
    });

    // 桌機右側工具切換
    document.querySelectorAll('.tool-tab').forEach(btn => {
      btn.addEventListener('click', () => switchDesktopTool(btn.dataset.tool));
    });

    // 手機底部四分頁切換
    document.querySelectorAll('.mnav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchMobileTab(btn.dataset.mtab));
    });

    // 萬用自訂計算機事件
    document.querySelectorAll('[data-custom-form]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.customForm = btn.dataset.customForm;
        document.querySelectorAll('[data-custom-form]').forEach(b => b.classList.toggle('active', b === btn));
        // 切換劑型時給予直覺範例值
        if (state.customForm === 'tablet' && parseFloat(el.customStrength.value) === 50) {
          el.customStrength.value = 250;
        } else if (state.customForm === 'liquid' && parseFloat(el.customStrength.value) === 250) {
          el.customStrength.value = 50;
        }
        renderCustomCalc();
      });
    });

    [el.customDose, el.customBasis, el.customFreq, el.customStrength, el.customDays, el.customMaxSingle].forEach(inp => {
      inp.addEventListener('input', renderCustomCalc);
      inp.addEventListener('change', renderCustomCalc);
    });

    el.btnAddCustomToRegimen.addEventListener('click', addCustomToRegimen);

    // 退燒排程事件
    el.feverTypePills.addEventListener('click', e => {
      const btn = e.target.closest('.ft-pill');
      if (!btn) return;
      state.feverType = btn.dataset.ftype;
      el.feverTypePills.querySelectorAll('.ft-pill').forEach(b => b.classList.toggle('active', b === btn));
      renderFeverTimeline();
    });

    el.feverLastTime.addEventListener('input', renderFeverTimeline);
    el.btnFeverNow.addEventListener('click', () => setFeverTimeToNow(0));
    el.btnFeverMinus30.addEventListener('click', () => setFeverTimeToNow(-30));

    // 頂部工具與彈窗
    el.btnOpenSearch.addEventListener('click', () => openModal('searchModal'));
    el.btnDisclaimer.addEventListener('click', () => openModal('disclaimerModal'));
    el.btnPrintSummary.addEventListener('click', () => window.print());

    el.modalSearchInput.addEventListener('input', () => renderModalSearch(el.modalSearchInput.value));
    el.modalSearchResults.addEventListener('click', e => {
      const btn = e.target.closest('[data-pick-drug]');
      if (!btn) return;
      selectDrug(btn.dataset.pickDrug);
      closeModal('searchModal');
    });

    // 關閉彈窗（點擊叉叉或遮罩或按 ESC）
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });

    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openModal('searchModal');
      } else if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach(m => (m.hidden = true));
      }
    });
  }

  // ==================== 初始化 ====================
  function init() {
    loadState();
    renderAgeEstimateGrid();
    setFeverTimeToNow(0);
    bindEvents();
    updateAll();
  }

  init();
})();
