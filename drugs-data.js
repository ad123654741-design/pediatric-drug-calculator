/**
 * 台灣兒科常用藥品資料庫（純藥品劑量計算用途）
 * 參考台灣各大醫學中心仿單、兒科臨床指引與常見開源計算架構整理
 * 所有計算結果僅供臨床輔助與衛教參考，實際處方請依醫師醫囑與當次藥袋為準。
 */

window.PEDI_CATEGORIES = [
  { id: 'fever', name: '退燒止痛', shortName: '退燒', icon: '🌡️' },
  { id: 'antibiotic', name: '抗生素・抗病毒', shortName: '抗生素', icon: '💊' },
  { id: 'cough', name: '止咳化痰・氣管', shortName: '止咳痰', icon: '🫁' },
  { id: 'allergy', name: '過敏・鼻塞流鼻水', shortName: '過敏鼻', icon: '🤧' },
  { id: 'gi_steroid', name: '腸胃・類固醇', shortName: '腸胃類', icon: '🩺' },
  { id: 'emergency', name: '急診備用', shortName: '急診', icon: '🚑' }
];

window.PEDI_CLASS_WARNINGS = {
  acetaminophen: {
    label: '乙醯胺酚 (Acetaminophen)',
    alert: '處方清單中同時含有多項「乙醯胺酚」成分藥品，請注意總劑量勿超過每日上限（75 mg/kg/日），避免肝毒性與重複給藥。'
  },
  nsaid: {
    label: '非類固醇消炎止痛藥 (NSAID)',
    alert: '處方清單中同時含有多項「NSAID 消炎退燒藥」（如馬蓋先與非炎栓劑），禁止同時併用，以免增加腸胃與腎臟負擔。'
  },
  antihistamine1: {
    label: '第一代抗組織胺',
    alert: '處方清單中含有兩項以上具第一代抗組織胺成分之藥品，合併使用可能加重嗜睡、口乾或煩躁副作用。'
  },
  beta2: {
    label: '支氣管擴張劑 / 交感神經作用劑',
    alert: '併用多重交感神經／支氣管擴張成分，可能增加心悸、心跳加快或手抖風險，請留意劑量。'
  }
};

/**
 * 劑量計算模式 (calcMode):
 * - 'perDose': 依 mg/kg/dose (或 mcg/kg/dose、mL/kg/dose) 計算單次劑量
 * - 'perDay':  依 mg/kg/day 計算每日總劑量，再除以每日次數得單次劑量
 * - 'tierWeight': 依體重區間階梯給藥（如克流感、克敏能）
 * - 'ageWeightFallback': 依體重換算或仿單建議區間（複方止咳止瀉藥水）
 */
window.PEDI_DRUGS = [
  // ==================== 1. 退燒止痛 ====================
  {
    id: 'acetaminophen_syrup',
    category: 'fever',
    name: '安佳熱糖漿',
    shortName: '安佳熱',
    aliases: ['Anti-phen', '普拿疼液', '乙醯胺酚', '退燒藥水', 'Paracetamol', 'Acetaminophen'],
    generic: 'Acetaminophen (乙醯胺酚)',
    form: 'liquid',
    formLabel: '口服懸液／糖漿',
    unitType: 'mg',
    drugClass: 'acetaminophen',
    calcMode: 'perDose',
    doseMin: 10,
    doseMax: 15,
    doseDefault: 12,
    doseStep: 0.5,
    maxSingleDose: 500,
    maxDailyPerKg: 75,
    maxDailyAbs: 4000,
    defaultFreqPerDay: 4,
    maxFreqPerDay: 5,
    freqText: '每 4–6 小時一次（需要時）',
    freqShort: 'Q4-6H PRN',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '24', label: '24 mg/mL（安佳熱 60mL）', value: 24, unit: 'mg/mL', bottleSize: 60 },
      { id: '32', label: '32 mg/mL（160mg/5mL 小兒普拿疼）', value: 32, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '一般退燒 (12 mg/kg)', dose: 12 },
      { label: '高燒建議 (15 mg/kg)', dose: 15 },
      { label: '保守劑量 (10 mg/kg)', dose: 10 }
    ],
    quickRule: '24 mg/mL 濃度簡易口訣：體重 ÷ 2 ＝ 單次約略 mL 數（相當於 12 mg/kg）。',
    storage: '室溫陰涼處保存，不需冷藏；開封後建議依仿單於 1–3 個月內用畢或當次療程結束丟棄。',
    warnings: [
      '3 個月以下嬰兒發燒屬急症警訊，請直接就醫，勿自行餵藥。',
      '24 小時內最多給藥 5 次，每日總量不超過 75 mg/kg（且不高於成人上限）。',
      '避免同時併用含乙醯胺酚的綜合感冒藥水或普拿疼塞劑。'
    ],
    minAgeTag: '3m+ 適用'
  },
  {
    id: 'ibuprofen_syrup',
    category: 'fever',
    name: '馬蓋先／依普芬懸液',
    shortName: '馬蓋先',
    aliases: ['Ibuprofen', '依普芬', '馬蓋先', '速熱寧', '伊普', '布洛芬', '退燒藥水', 'Idofen', 'Macsafe'],
    generic: 'Ibuprofen (布洛芬)',
    form: 'liquid',
    formLabel: '口服懸液劑',
    unitType: 'mg',
    drugClass: 'nsaid',
    calcMode: 'perDose',
    doseMin: 5,
    doseMax: 10,
    doseDefault: 10,
    doseStep: 0.5,
    maxSingleDose: 400,
    maxDailyPerKg: 40,
    maxDailyAbs: 1200,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 4,
    freqText: '每 6–8 小時一次（需要時）',
    freqShort: 'Q6-8H PRN',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '20', label: '20 mg/mL（100mg/5mL 標準瓶）', value: 20, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '高燒消炎 (10 mg/kg)', dose: 10 },
      { label: '溫和退燒 (7.5 mg/kg)', dose: 7.5 },
      { label: '低劑量 (5 mg/kg)', dose: 5 }
    ],
    quickRule: '20 mg/mL 濃度簡易口訣：體重 ÷ 2 ＝ 單次 mL 數（即 10 mg/kg）；若採保守劑量則為體重 × 0.25～0.4 mL。',
    storage: '室溫避光保存，每次倒藥前請上下搖晃均勻；飯後或搭配少量食物服用較不傷胃。',
    warnings: [
      '未滿 6 個月嬰兒不建議使用，腎臟發育尚未完全。',
      '脫水、嘔吐無法進水、疑似登革熱或水痘感染、NSAID 過敏體質請避免使用。',
      '切勿與非炎栓劑（Diclofenac）或其他 NSAID 消炎止痛藥同時併用。'
    ],
    minAgeTag: '限 6m+ 使用',
    warningLevel: 'caution'
  },
  {
    id: 'voren_supp',
    category: 'fever',
    name: '非炎小兒栓劑',
    shortName: '非炎塞劑',
    aliases: ['Voren', 'Diclofenac', '非炎', '退燒塞劑', '肛門栓劑', '塞屁股'],
    generic: 'Diclofenac Sodium',
    form: 'supp',
    formLabel: '肛門栓劑（塞劑）',
    unitType: 'mg',
    drugClass: 'nsaid',
    calcMode: 'perDose',
    doseMin: 0.5,
    doseMax: 1.0,
    doseDefault: 0.8,
    doseStep: 0.1,
    maxSingleDose: 25,
    maxDailyPerKg: 2.0,
    maxDailyAbs: 75,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 3,
    freqText: '每 6–8 小時一次（高燒難退或無法口服時）',
    freqShort: 'Q6-8H PRN',
    defaultDays: 3,
    concentrations: [
      { id: '12.5', label: '12.5 mg / 顆（小兒常用）', value: 12.5, unit: 'mg/顆' },
      { id: '25', label: '25 mg / 顆（大童常用）', value: 25, unit: 'mg/顆' }
    ],
    presets: [
      { label: '標準劑量 (0.8 mg/kg)', dose: 0.8 },
      { label: '保守劑量 (0.5 mg/kg)', dose: 0.5 },
      { label: '高燒上限 (1.0 mg/kg)', dose: 1.0 }
    ],
    quickRule: '實務參考（12.5mg/顆）：12.5kg 以下常切半顆，12.5–25kg 常用 1 顆；切半時務必「縱向直切」保留尖端較好塞入。',
    storage: '請置於陰涼乾燥處或冰箱冷藏（2–8°C）避免軟化；若變軟可先冰鎮幾分鐘定型後再拆封使用。',
    warnings: [
      '屬 NSAID 消炎退燒藥，不可與馬蓋先／依普芬同時併用；6 個月以下不建議使用。',
      '腹瀉時不建議使用塞劑（吸收差且易刺激肛門）。',
      '塞入後請輕夾臀部 1–2 分鐘防滑出；僅作高燒或嘔吐無法口服時備用，不建議當常規退燒。'
    ],
    minAgeTag: '限 6m+・NSAID',
    warningLevel: 'caution'
  },
  {
    id: 'acetaminophen_supp',
    category: 'fever',
    name: '普拿疼小兒栓劑',
    shortName: '普拿疼塞劑',
    aliases: ['Acetaminophen Supp', '退燒塞劑', '乙醯胺酚栓劑', '安佳熱塞劑'],
    generic: 'Acetaminophen (乙醯胺酚)',
    form: 'supp',
    formLabel: '肛門栓劑（塞劑）',
    unitType: 'mg',
    drugClass: 'acetaminophen',
    calcMode: 'perDose',
    doseMin: 10,
    doseMax: 15,
    doseDefault: 15,
    doseStep: 1,
    maxSingleDose: 500,
    maxDailyPerKg: 75,
    maxDailyAbs: 4000,
    defaultFreqPerDay: 4,
    maxFreqPerDay: 5,
    freqText: '每 4–6 小時一次（無法口服時）',
    freqShort: 'Q4-6H PRN',
    defaultDays: 3,
    concentrations: [
      { id: '125', label: '125 mg / 顆', value: 125, unit: 'mg/顆' },
      { id: '250', label: '250 mg / 顆', value: 250, unit: 'mg/顆' }
    ],
    presets: [
      { label: '標準劑量 (15 mg/kg)', dose: 15 },
      { label: '溫和劑量 (10 mg/kg)', dose: 10 }
    ],
    quickRule: '對腸胃與腎臟負擔較非炎塞劑小，適合嘔吐拒吃藥水且有 NSAID 禁忌的孩童。',
    storage: '陰涼處或冰箱冷藏保存；切半時請直向縱切。',
    warnings: [
      '與安佳熱糖漿為相同成分，兩者合計 24 小時勿超過 5 次及每日上限 75 mg/kg。',
      '腹瀉時吸收較差，請優先評估其他退燒方式。'
    ],
    minAgeTag: '3m+ 適用'
  },

  // ==================== 2. 抗生素・抗病毒 ====================
  {
    id: 'augmentin',
    category: 'antibiotic',
    name: '安滅菌糖漿',
    shortName: '安滅菌',
    aliases: ['Augmentin', 'Curam', 'Amoxicillin', 'Clavulanate', '中耳炎', '鼻竇炎', '抗生素', '457', '156'],
    generic: 'Amoxicillin + Clavulanate（依 Amoxicillin 計算）',
    form: 'liquid',
    formLabel: '泡製懸液劑',
    unitType: 'mg',
    drugClass: 'penicillin',
    calcMode: 'perDay',
    doseMin: 25,
    doseMax: 90,
    doseDefault: 45,
    doseStep: 5,
    maxSingleDose: 875,
    maxDailyAbs: 2000,
    defaultFreqPerDay: 2,
    maxFreqPerDay: 2,
    freqText: '每 12 小時一次（一天 2 次，飯前或隨餐）',
    freqShort: 'Q12H (BID)',
    defaultDays: 7,
    bottleSize: 70,
    concentrations: [
      { id: '80', label: '457 mg/5mL（Amox 80 mg/mL，7:1 配方，70mL）', value: 80, unit: 'mg/mL', bottleSize: 70 },
      { id: '25', label: '156 mg/5mL（Amox 25 mg/mL，4:1 配方，60mL）', value: 25, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '一般感染 (45 mg/kg/日)', dose: 45 },
      { label: '中耳炎/鼻竇炎高劑量 (90 mg/kg/日)', dose: 90 },
      { label: '輕度感染 (30 mg/kg/日)', dose: 30 }
    ],
    quickRule: '採 80–90 mg/kg/日高劑量時，務必選用 7:1 配方（457mg/5mL），避免 Clavulanate 過量造成嚴重腹瀉。',
    storage: '乾粉加水泡製後「必須冷藏 (2–8°C)」，效期僅 7 天！每次餵藥前務必大力搖勻。',
    warnings: [
      '盤尼西林（Penicillin）過敏者禁用。',
      '抗生素務必按時吃完完整療程（通常 5–10 天），切勿退燒就自行停藥。',
      '隨餐或飯前服用可減輕腸胃不適與軟便副作用。'
    ],
    minAgeTag: '泡後冷藏 7 天',
    warningLevel: 'info'
  },
  {
    id: 'amoxicillin',
    category: 'antibiotic',
    name: '萬博黴素／安蒙西林懸液',
    shortName: '萬博黴素',
    aliases: ['Amoxicillin', '安蒙西林', '萬博黴素', '中耳炎', '鏈球菌', '扁桃腺炎', '抗生素'],
    generic: 'Amoxicillin',
    form: 'liquid',
    formLabel: '泡製懸液劑',
    unitType: 'mg',
    drugClass: 'penicillin',
    calcMode: 'perDay',
    doseMin: 40,
    doseMax: 90,
    doseDefault: 50,
    doseStep: 5,
    maxSingleDose: 1000,
    maxDailyAbs: 3000,
    defaultFreqPerDay: 2,
    maxFreqPerDay: 3,
    freqOptions: [
      { label: '一天 2 次 (Q12H)', perDay: 2 },
      { label: '一天 3 次 (Q8H)', perDay: 3 }
    ],
    freqText: '一天 2–3 次（可隨餐或空腹）',
    freqShort: 'BID / TID',
    defaultDays: 7,
    bottleSize: 60,
    concentrations: [
      { id: '50', label: '250 mg/5mL（50 mg/mL，60mL）', value: 50, unit: 'mg/mL', bottleSize: 60 },
      { id: '25', label: '125 mg/5mL（25 mg/mL，60mL）', value: 25, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '鏈球菌咽炎/一般 (50 mg/kg/日)', dose: 50 },
      { label: '急性中耳炎高劑量 (90 mg/kg/日)', dose: 90 },
      { label: '輕中度感染 (40 mg/kg/日)', dose: 40 }
    ],
    quickRule: '急性中耳炎或肺炎鏈球菌首選高劑量 80–90 mg/kg/日，分 2 次給藥。',
    storage: '泡製後建議冷藏保存並於 7–14 天內用完（依各廠牌仿單）；服用前搖勻。',
    warnings: [
      '對盤尼西林類過敏者禁用。',
      '鏈球菌咽炎通常需完整服藥 10 天以預防風濕熱。'
    ],
    minAgeTag: '完整療程'
  },
  {
    id: 'azithromycin',
    category: 'antibiotic',
    name: '日舒懸液劑',
    shortName: '日舒',
    aliases: ['Zithromax', 'Azithromycin', '黴漿菌', '披衣菌', '三天抗生素', '巨環類'],
    generic: 'Azithromycin',
    form: 'liquid',
    formLabel: '泡製懸液劑',
    unitType: 'mg',
    drugClass: 'macrolide',
    calcMode: 'perDay',
    doseMin: 5,
    doseMax: 12,
    doseDefault: 10,
    doseStep: 1,
    maxSingleDose: 500,
    maxDailyAbs: 500,
    defaultFreqPerDay: 1,
    maxFreqPerDay: 1,
    freqText: '一天 1 次（連續服用 3 天）',
    freqShort: 'QD × 3 天',
    defaultDays: 3,
    bottleSize: 15,
    concentrations: [
      { id: '40', label: '200 mg/5mL（40 mg/mL，15mL/瓶）', value: 40, unit: 'mg/mL', bottleSize: 15 }
    ],
    presets: [
      { label: '標準 3 天療程 (10 mg/kg/日)', dose: 10 },
      { label: '5 天療程第 2–5 日 (5 mg/kg/日)', dose: 5 },
      { label: '鏈球菌替代 (12 mg/kg/日)', dose: 12 }
    ],
    quickRule: '簡易口訣（40 mg/mL）：體重 ÷ 4 ＝ 每日一次 mL 數（連續 3 天）；每瓶 15 mL 共含 600 mg。',
    storage: '泡製後置於「室溫」陰涼處保存即可（不需冰冰箱！），效期依仿單為 5–10 天；服用前搖勻。',
    warnings: [
      '台灣黴漿菌抗藥性高，若服藥 48–72 小時仍持續高燒不退請回診評估。',
      '切勿與含鋁、鎂之制酸劑（胃藥）同時服用，需間隔至少 2 小時。'
    ],
    minAgeTag: '泡後室溫保存'
  },
  {
    id: 'cephalexin',
    category: 'antibiotic',
    name: '優力黴素／凱復力懸液',
    shortName: '優力黴素',
    aliases: ['Cephalexin', 'Ulexin', 'Keflex', '凱復力', '優力黴素', '頭孢子菌', '皮膚感染', '泌尿道'],
    generic: 'Cephalexin',
    form: 'liquid',
    formLabel: '泡製懸液劑',
    unitType: 'mg',
    drugClass: 'cephalosporin',
    calcMode: 'perDay',
    doseMin: 25,
    doseMax: 100,
    doseDefault: 40,
    doseStep: 5,
    maxSingleDose: 500,
    maxDailyAbs: 2000,
    defaultFreqPerDay: 4,
    maxFreqPerDay: 4,
    freqOptions: [
      { label: '一天 4 次 (Q6H)', perDay: 4 },
      { label: '一天 3 次 (Q8H)', perDay: 3 },
      { label: '一天 2 次 (Q12H)', perDay: 2 }
    ],
    freqText: '每 6–8 小時一次（一天 3–4 次）',
    freqShort: 'Q6H / Q8H',
    defaultDays: 7,
    bottleSize: 60,
    concentrations: [
      { id: '25', label: '125 mg/5mL（25 mg/mL，60mL）', value: 25, unit: 'mg/mL', bottleSize: 60 },
      { id: '50', label: '250 mg/5mL（50 mg/mL，60mL）', value: 50, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '一般感染 (40 mg/kg/日)', dose: 40 },
      { label: '輕度感染 (25 mg/kg/日)', dose: 25 },
      { label: '嚴重/皮膚感染 (75 mg/kg/日)', dose: 75 }
    ],
    quickRule: '常用於皮膚軟組織感染、輕中度泌尿道感染或呼吸道感染；25 mg/mL 以 50 mg/kg/日 QID 計，約為體重 × 0.5 mL/次。',
    storage: '泡製後須冷藏保存（2–8°C），效期約 14 天；每次服用前請搖勻。',
    warnings: [
      '對頭孢子菌類過敏者禁用；對盤尼西林有嚴重過敏史者請留意交叉過敏風險。',
      '請按時完成療程，避免細菌產生抗藥性。'
    ],
    minAgeTag: '泡後冷藏 14 天'
  },
  {
    id: 'cefaclor',
    category: 'antibiotic',
    name: '喜華／賜福樂懸液',
    shortName: '喜華',
    aliases: ['Cefaclor', 'Keflor', '喜華', '賜福樂', '二代頭孢'],
    generic: 'Cefaclor',
    form: 'liquid',
    formLabel: '泡製懸液劑',
    unitType: 'mg',
    drugClass: 'cephalosporin',
    calcMode: 'perDay',
    doseMin: 20,
    doseMax: 40,
    doseDefault: 30,
    doseStep: 5,
    maxSingleDose: 500,
    maxDailyAbs: 1000,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 3,
    freqText: '每 8 小時一次（一天 3 次）',
    freqShort: 'Q8H (TID)',
    defaultDays: 7,
    bottleSize: 60,
    concentrations: [
      { id: '25', label: '125 mg/5mL（25 mg/mL，60mL）', value: 25, unit: 'mg/mL', bottleSize: 60 },
      { id: '50', label: '250 mg/5mL（50 mg/mL，60mL）', value: 50, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '一般感染 (30 mg/kg/日)', dose: 30 },
      { label: '中耳炎/較嚴重 (40 mg/kg/日)', dose: 40 },
      { label: '輕度感染 (20 mg/kg/日)', dose: 20 }
    ],
    quickRule: '每日總量不超過 1000 mg；泡製後需冷藏且使用前搖勻。',
    storage: '泡製後須冷藏（2–8°C），效期 14 天。',
    warnings: [
      '若服藥期間出現關節痛、紅疹等疑似血清病反應，應立即停藥回診。',
      '務必服完完整抗生素療程。'
    ],
    minAgeTag: '泡後冷藏 14 天'
  },
  {
    id: 'baktar',
    category: 'antibiotic',
    name: '欣黴素／菌特制懸液',
    shortName: '欣黴素',
    aliases: ['Baktar', 'TMP-SMX', 'Sulfamethoxazole', 'Trimethoprim', '磺胺藥', '泌尿道', '蠶豆症'],
    generic: 'TMP / SMX（依 TMP 成分計算）',
    form: 'liquid',
    formLabel: '口服懸液劑',
    unitType: 'mg',
    drugClass: 'sulfa',
    calcMode: 'perDay',
    doseMin: 6,
    doseMax: 12,
    doseDefault: 8,
    doseStep: 1,
    maxSingleDose: 160,
    maxDailyAbs: 320,
    defaultFreqPerDay: 2,
    maxFreqPerDay: 2,
    freqText: '每 12 小時一次（一天 2 次，多喝開水）',
    freqShort: 'Q12H (BID)',
    defaultDays: 7,
    bottleSize: 60,
    concentrations: [
      { id: '8', label: 'TMP 8 mg + SMX 40 mg / mL（60mL）', value: 8, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '一般感染 (8 mg TMP/kg/日)', dose: 8 },
      { label: '較嚴重感染 (10 mg TMP/kg/日)', dose: 10 },
      { label: '泌尿道預防 (2 mg TMP/kg 睡前)', dose: 2 }
    ],
    quickRule: '簡易口訣（8 mg/kg/日分 BID）：體重 × 0.5 mL ＝ 單次給藥量。',
    storage: '室溫避光保存，使用前搖勻。',
    warnings: [
      '【重要禁忌】蠶豆症（G6PD 缺乏症）孩童禁止使用，恐引發溶血！',
      '未滿 2 個月嬰兒禁止使用（核黃疸風險）。',
      '磺胺類藥物過敏者禁用；服藥期間請多補充水分，出現皮膚起疹請立即停藥就醫。'
    ],
    minAgeTag: '蠶豆症禁用',
    warningLevel: 'danger'
  },
  {
    id: 'oseltamivir',
    category: 'antibiotic',
    name: '克流感（流感抗病毒）',
    shortName: '克流感',
    aliases: ['Oseltamivir', 'Tamiflu', '流感', 'A流', 'B流', '抗病毒', '克流感泡水'],
    generic: 'Oseltamivir Phosphate',
    form: 'liquid',
    formLabel: '泡製懸液／膠囊',
    unitType: 'mg',
    drugClass: 'antiviral',
    calcMode: 'tierWeight',
    defaultFreqPerDay: 2,
    maxFreqPerDay: 2,
    freqText: '一天 2 次，連續 5 天（共 10 次）',
    freqShort: 'BID × 5 天',
    defaultDays: 5,
    concentrations: [
      { id: '15', label: '15 mg/mL（75mg膠囊＋5mL水）', value: 15, unit: 'mg/mL', isCapsule: false },
      { id: '10', label: '10 mg/mL（75mg膠囊＋7.5mL水）', value: 10, unit: 'mg/mL', isCapsule: false },
      { id: '6', label: '6 mg/mL（原廠懸液標準濃度）', value: 6, unit: 'mg/mL', isCapsule: false },
      { id: '75', label: '75 mg 整顆膠囊（大童／成人）', value: 75, unit: 'mg/顆', isCapsule: true }
    ],
    presets: [
      { label: '1–12歲 標準治療 (BID)', mode: 'standard' },
      { label: '未滿 1 歲嬰兒 (3 mg/kg BID)', mode: 'infant' }
    ],
    tierFn: function (kg, presetMode) {
      if (presetMode === 'infant') {
        const mg = Math.min(kg * 3, 30);
        return { singleMg: mg, ruleText: '未滿 1 歲嬰兒：3 mg/kg/次（一天 2 次）', capped: kg * 3 > 30 };
      }
      if (kg <= 15) return { singleMg: 30, ruleText: '體重 ≤ 15 kg：每次固定 30 mg（BID）', capped: false };
      if (kg <= 23) return { singleMg: 45, ruleText: '體重 > 15–23 kg：每次固定 45 mg（BID）', capped: false };
      if (kg <= 40) return { singleMg: 60, ruleText: '體重 > 23–40 kg：每次固定 60 mg（BID）', capped: false };
      return { singleMg: 75, ruleText: '體重 > 40 kg：每次固定 75 mg（成人劑量，BID）', capped: true };
    },
    quickRule: '1–12歲依體重分四階：≤15kg(30mg)｜15-23kg(45mg)｜23-40kg(60mg)｜>40kg(75mg)。各醫院泡水濃度不同，請務必核對藥袋！',
    storage: '膠囊拆開加水泡製後請依院所藥袋指示保存（多數為現泡現喝或冷藏短期保存）；每次服用前充分搖勻。',
    warnings: [
      '發病 48 小時內開始服藥效果最佳，務必吃滿 5 天（共 10 次）。',
      '不同醫院將 75 mg 膠囊泡水之總水量不同，切勿拿上次或他院的 mL 數直接套用！',
      '隨餐服用可減少噁心嘔吐；服藥期間家長應留意兒童有無異常行為變化。'
    ],
    minAgeTag: '依各院濃度核對',
    warningLevel: 'info'
  },

  // ==================== 3. 止咳化痰・氣管 ====================
  {
    id: 'procaterol',
    category: 'cough',
    name: '喘解液／滅喘淨液',
    shortName: '喘解/滅喘淨',
    aliases: ['Meptin', 'Exdila', 'Procaterol', '支氣管擴張', '喘', '氣管', '咻咻聲'],
    generic: 'Procaterol HCl',
    form: 'liquid',
    formLabel: '口服液劑',
    unitType: 'mcg',
    drugClass: 'beta2',
    calcMode: 'perDose',
    doseMin: 1.0,
    doseMax: 1.25,
    doseDefault: 1.25,
    doseStep: 0.05,
    maxSingleDose: 25,
    maxDailyAbs: 100,
    defaultFreqPerDay: 2,
    maxFreqPerDay: 3,
    freqOptions: [
      { label: '一天 2 次 (早晚)', perDay: 2 },
      { label: '一天 3 次 (TID)', perDay: 3 }
    ],
    freqText: '一天 2–3 次（早晚或早中晚）',
    freqShort: 'BID / TID',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '5', label: '5 mcg/mL（60mL/瓶）', value: 5, unit: 'mcg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '標準劑量 (1.25 mcg/kg)', dose: 1.25 },
      { label: '溫和減量 (1.0 mcg/kg)', dose: 1.0 }
    ],
    quickRule: '未滿 6 歲簡易口訣：體重 ÷ 4 ＝ 單次 mL 數（即 0.25 mL/kg = 1.25 mcg/kg）；6 歲以上每次常用 5 mL（25 mcg）。',
    storage: '室溫避光保存，不需冷藏。',
    warnings: [
      '屬支氣管擴張劑，常見輕微手抖、心跳加快或興奮感；若心跳過快請減量或回診。',
      '請勿與其他含支氣管擴張劑或高劑量麻黃素藥水重複過量使用。'
    ],
    minAgeTag: '留意心悸手抖'
  },
  {
    id: 'secorine',
    category: 'cough',
    name: '息咳寧糖漿',
    shortName: '息咳寧',
    aliases: ['Secorine', '止咳', '化痰', '鼻水', '複方感冒糖漿'],
    generic: 'Methylephedrine 1mg + CPM 0.1mg + Guaifenesin 5mg /mL',
    form: 'liquid',
    formLabel: '複方口服糖漿',
    unitType: 'mL',
    drugClass: 'antihistamine1',
    calcMode: 'perDose',
    doseMin: 0.15,
    doseMax: 0.25,
    doseDefault: 0.2,
    doseStep: 0.05,
    maxSingleDose: 10,
    maxDailyAbs: 40,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 4,
    freqOptions: [
      { label: '一天 3 次 (TID)', perDay: 3 },
      { label: '一天 4 次 (QID)', perDay: 4 }
    ],
    freqText: '一天 3–4 次（飯後及睡前）',
    freqShort: 'TID / QID',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '1', label: '複方原液（60mL/瓶，直接計 mL）', value: 1, unit: 'mL/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '臨床常用 (0.2 mL/kg)', dose: 0.2 },
      { label: '症狀較重 (0.25 mL/kg)', dose: 0.25 },
      { label: '保守劑量 (0.15 mL/kg)', dose: 0.15 }
    ],
    quickRule: '仿單年齡參考：3–6歲 2.5mL｜6–9歲 5mL｜9–12歲 6.7mL｜12歲以上 10mL（一日 3–4 次）。',
    storage: '室溫陰涼處保存，避免陽光直射。',
    warnings: [
      '未滿 3 歲幼兒須由醫師評估使用，不建議家長自行餵食複方感冒糖漿。',
      '含第一代抗組織胺（可能嗜睡）與麻黃素類（可能心悸），避免與希普利敏或鼻福重複併用。'
    ],
    minAgeTag: '3歲以下須醫囑',
    warningLevel: 'caution'
  },
  {
    id: 'sortuss',
    category: 'cough',
    name: '息咳液',
    shortName: '息咳液',
    aliases: ['Sortuss', 'Dextromethorphan', '鎮咳', '乾咳', '止咳藥水'],
    generic: 'Dextromethorphan 1mg + Guaifenesin 10mg /mL',
    form: 'liquid',
    formLabel: '鎮咳祛痰液',
    unitType: 'mL',
    drugClass: 'antitussive',
    calcMode: 'perDose',
    doseMin: 0.2,
    doseMax: 0.3,
    doseDefault: 0.25,
    doseStep: 0.05,
    maxSingleDose: 10,
    maxDailyAbs: 40,
    defaultFreqPerDay: 4,
    maxFreqPerDay: 4,
    freqOptions: [
      { label: '一天 4 次 (QID)', perDay: 4 },
      { label: '一天 3 次 (TID)', perDay: 3 }
    ],
    freqText: '每 4–6 小時一次（一天 3–4 次）',
    freqShort: 'TID / QID',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '1', label: '複方原液（60mL/瓶，直接計 mL）', value: 1, unit: 'mL/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '標準止咳 (0.25 mL/kg)', dose: 0.25 },
      { label: '溫和劑量 (0.2 mL/kg)', dose: 0.2 },
      { label: '較高劑量 (0.3 mL/kg)', dose: 0.3 }
    ],
    quickRule: '仿單年齡參考：2–6歲每次 2–6 mL｜6–12歲每次 6–10 mL；主要針對乾咳與化痰。',
    storage: '室溫保存，使用前請先搖勻。',
    warnings: [
      '未滿 2 歲嬰幼兒不建議使用中樞鎮咳劑。',
      '可能引起輕微嗜睡或腸胃不適，請勿超量使用。'
    ],
    minAgeTag: '2歲以下須醫囑'
  },
  {
    id: 'ambroxol',
    category: 'cough',
    name: '沐舒痰液／舒痰液',
    shortName: '沐舒痰液',
    aliases: ['Ambroxol', 'Mucosolvon', '美舒咳', '化痰藥水', '痰多'],
    generic: 'Ambroxol HCl',
    form: 'liquid',
    formLabel: '口服化痰液',
    unitType: 'mg',
    drugClass: 'mucolytic',
    calcMode: 'perDay',
    doseMin: 1.2,
    doseMax: 1.6,
    doseDefault: 1.5,
    doseStep: 0.1,
    maxSingleDose: 30,
    maxDailyAbs: 90,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 3,
    freqOptions: [
      { label: '一天 3 次 (TID)', perDay: 3 },
      { label: '一天 2 次 (BID)', perDay: 2 }
    ],
    freqText: '一天 2–3 次（飯後服用）',
    freqShort: 'TID / BID',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '3', label: '3 mg/mL（15mg/5mL，60mL）', value: 3, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '標準化痰 (1.5 mg/kg/日)', dose: 1.5 },
      { label: '溫和劑量 (1.2 mg/kg/日)', dose: 1.2 }
    ],
    quickRule: '仿單參考：2歲以下 2.5mL BID｜2–6歲 2.5mL TID｜6–12歲 5mL TID｜12歲以上 10mL TID。',
    storage: '室溫陰涼處保存，飯後服用較佳，服藥期間建議多喝溫開水助痰液稀釋排出。',
    warnings: [
      '2 歲以下幼兒使用化痰劑請遵從醫師指示。',
      '極少數可能發生皮膚紅疹過敏反應，若出現請立即停藥。'
    ],
    minAgeTag: '建議多喝水'
  },
  {
    id: 'acetylcysteine',
    category: 'cough',
    name: '愛克痰顆粒（小鳥粉）',
    shortName: '愛克痰',
    aliases: ['Acetylcysteine', 'Actein', '橘色小鳥', '綠色小鳥', '化痰粉', '發泡錠'],
    generic: 'Acetylcysteine',
    form: 'packet',
    formLabel: '口服細粒粉包',
    unitType: 'mg',
    drugClass: 'mucolytic',
    calcMode: 'perDay',
    doseMin: 10,
    doseMax: 20,
    doseDefault: 15,
    doseStep: 2.5,
    maxSingleDose: 200,
    maxDailyAbs: 600,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 3,
    freqOptions: [
      { label: '一天 3 次 (TID)', perDay: 3 },
      { label: '一天 2 次 (BID)', perDay: 2 }
    ],
    freqText: '一天 2–3 次（泡溫開水喝）',
    freqShort: 'TID / BID',
    defaultDays: 3,
    concentrations: [
      { id: '100', label: '100 mg / 包（橘色小鳥幼兒包）', value: 100, unit: 'mg/包' },
      { id: '200', label: '200 mg / 包（綠色小鳥標準包）', value: 200, unit: 'mg/包' }
    ],
    presets: [
      { label: '標準化痰 (15 mg/kg/日)', dose: 15 },
      { label: '低劑量 (10 mg/kg/日)', dose: 10 },
      { label: '濃痰加強 (20 mg/kg/日)', dose: 20 }
    ],
    quickRule: '100 mg 橘色包（小童）：2–6歲常用 1 包 BID-TID；200 mg 綠色包：6歲以上常用 1/2–1 包 TID。',
    storage: '常溫防潮保存；撕開後建議溶於溫開水（勿用滾燙熱水）攪勻喝完。',
    warnings: [
      '2 歲以下嬰幼兒因排痰力較弱，使用化痰藥務必經醫師評估。',
      '氣喘孩童使用時需留意支氣管收縮；泡開略帶硫磺氣味屬正常現象。'
    ],
    minAgeTag: '溫水沖泡'
  },

  // ==================== 4. 過敏・鼻塞流鼻水 ====================
  {
    id: 'cypromin',
    category: 'allergy',
    name: '希普利敏液',
    shortName: '希普利敏',
    aliases: ['Cypromin', 'Cyproheptadine', '流鼻水', '過敏', '抗組織胺', '開胃', '第一代'],
    generic: 'Cyproheptadine HCl',
    form: 'liquid',
    formLabel: '口服液劑',
    unitType: 'mg',
    drugClass: 'antihistamine1',
    calcMode: 'perDay',
    doseMin: 0.2,
    doseMax: 0.3,
    doseDefault: 0.25,
    doseStep: 0.05,
    maxSingleDose: 4,
    maxDailyAbs: 12,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 3,
    freqOptions: [
      { label: '一天 3 次 (TID)', perDay: 3 },
      { label: '一天 2 次 (BID)', perDay: 2 }
    ],
    freqText: '一天 2–3 次（流鼻水、蕁麻疹）',
    freqShort: 'TID / BID',
    defaultDays: 3,
    bottleSize: 120,
    concentrations: [
      { id: '0.4', label: '0.4 mg/mL（2mg/5mL，120mL）', value: 0.4, unit: 'mg/mL', bottleSize: 120 }
    ],
    presets: [
      { label: '標準劑量 (0.25 mg/kg/日)', dose: 0.25 },
      { label: '保守減量 (0.2 mg/kg/日)', dose: 0.2 }
    ],
    quickRule: '簡易口訣（0.4 mg/mL，TID）：體重 × 0.2 ＝ 單次 mL 數；2–6歲每日上限 12mg (30mL)，一般不超過 8mg (20mL)。',
    storage: '室溫避光保存，不需冷藏。',
    warnings: [
      '屬第一代抗組織胺，較容易引起嗜睡、想睡覺（部分幼童可能反常躁動）與食慾增加。',
      '2 歲以下幼兒須經醫師評估後方可使用。',
      '避免與息咳寧或其他第一代抗組織胺同時併用。'
    ],
    minAgeTag: '較易嗜睡'
  },
  {
    id: 'cetirizine',
    category: 'allergy',
    name: '勝克敏液',
    shortName: '勝克敏',
    aliases: ['Cetirizine', 'Zyrtec', '驅異樂', '過敏性鼻炎', '蕁麻疹', '第二代抗組織胺', '鼻水'],
    generic: 'Cetirizine HCl',
    form: 'liquid',
    formLabel: '口服液劑',
    unitType: 'mg',
    drugClass: 'antihistamine2',
    calcMode: 'perDay',
    doseMin: 0.2,
    doseMax: 0.3,
    doseDefault: 0.25,
    doseStep: 0.05,
    maxSingleDose: 10,
    maxDailyAbs: 10,
    defaultFreqPerDay: 1,
    maxFreqPerDay: 2,
    freqOptions: [
      { label: '一天 1 次 (睡前 QD)', perDay: 1 },
      { label: '一天 2 次 (早晚 BID)', perDay: 2 }
    ],
    freqText: '一天 1 次（通常睡前服用）',
    freqShort: 'QD 睡前',
    defaultDays: 7,
    bottleSize: 60,
    concentrations: [
      { id: '1', label: '1 mg/mL（60mL/瓶）', value: 1, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '標準劑量 (0.25 mg/kg/日)', dose: 0.25 },
      { label: '低劑量 (0.2 mg/kg/日)', dose: 0.2 }
    ],
    quickRule: '簡易口訣（1 mg/mL）：體重 × 0.25 ＝ 每日總 mL 數；一般 2–6歲每日 2.5–5 mL，6歲以上每日 5–10 mL（上限 10 mL/日）。',
    storage: '室溫保存，不需冷藏。',
    warnings: [
      '屬第二代長效抗組織胺，較不易嗜睡，但少數孩童仍可能略感倦怠，建議睡前服用。',
      '腎功能不全患童需依肌酸酐清除率調降劑量。'
    ],
    minAgeTag: '長效・較不嗜睡'
  },
  {
    id: 'peace_syrup',
    category: 'allergy',
    name: '鼻福糖漿',
    shortName: '鼻福',
    aliases: ['Peace', '鼻舒液', 'Pseudoephedrine', 'Triprolidine', '鼻塞', '流鼻水'],
    generic: 'Pseudoephedrine 6mg + Triprolidine 0.25mg /mL',
    form: 'liquid',
    formLabel: '複方鼻塞糖漿',
    unitType: 'mL',
    drugClass: 'antihistamine1',
    calcMode: 'perDose',
    doseMin: 0.15,
    doseMax: 0.25,
    doseDefault: 0.2,
    doseStep: 0.05,
    maxSingleDose: 10,
    maxDailyAbs: 40,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 4,
    freqOptions: [
      { label: '一天 3 次 (TID)', perDay: 3 },
      { label: '一天 4 次 (QID)', perDay: 4 }
    ],
    freqText: '一天 3–4 次（緩解鼻塞、流鼻水）',
    freqShort: 'TID / QID',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '1', label: '複方原液（60mL/瓶，直接計 mL）', value: 1, unit: 'mL/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '標準劑量 (0.2 mL/kg)', dose: 0.2 },
      { label: '鼻塞較明顯 (0.25 mL/kg)', dose: 0.25 },
      { label: '保守劑量 (0.15 mL/kg)', dose: 0.15 }
    ],
    quickRule: '仿單年齡參考：2–5歲 2.5mL｜6–12歲 5mL｜12歲以上 10mL（每 6–8 小時一次）；臨床快速估算約體重 × 0.2–0.25 mL。',
    storage: '室溫避光保存。',
    warnings: [
      '含血管收縮劑（Pseudoephedrine），少數孩童可能出現心跳加快、不易入睡或躁動。',
      '2 歲以下嬰幼兒須由醫師評估，勿自行服用。',
      '含抗組織胺成分，避免與希普利敏或息咳寧重複使用。'
    ],
    minAgeTag: '緩解鼻塞',
    warningLevel: 'caution'
  },
  {
    id: 'loratadine',
    category: 'allergy',
    name: '克敏能／柔他益糖漿',
    shortName: '克敏能',
    aliases: ['Loratadine', 'Claritin', '柔他益', '克敏能', '過敏', '不嗜睡抗組織胺'],
    generic: 'Loratadine',
    form: 'liquid',
    formLabel: '口服糖漿',
    unitType: 'mg',
    drugClass: 'antihistamine2',
    calcMode: 'tierWeight',
    defaultFreqPerDay: 1,
    maxFreqPerDay: 1,
    freqText: '一天 1 次（不嗜睡過敏藥水）',
    freqShort: 'QD',
    defaultDays: 7,
    bottleSize: 60,
    concentrations: [
      { id: '1', label: '1 mg/mL（60mL/瓶）', value: 1, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '標準體重分階 (2歲以上)', mode: 'standard' }
    ],
    tierFn: function (kg) {
      if (kg < 12) return { singleMg: 2.5, ruleText: '體重 < 12 kg（小童醫師酌減參考）：每次 2.5 mg (QD)', capped: false };
      if (kg <= 30) return { singleMg: 5, ruleText: '體重 ≤ 30 kg（2–5歲或30kg以下）：每次 5 mg (5 mL) QD', capped: false };
      return { singleMg: 10, ruleText: '體重 > 30 kg（6歲以上或>30kg）：每次 10 mg (10 mL) 成人劑量 QD', capped: true };
    },
    quickRule: '2 歲以上且體重 ≤ 30 kg 每日一次 5 mL；體重 > 30 kg 每日一次 10 mL。',
    storage: '室溫保存，不需冷藏。',
    warnings: [
      '屬第二代非嗜睡型抗組織胺，適合白天上學怕愛睏的過敏孩童。',
      '2 歲以下安全性尚未確立，請由醫師評估。'
    ],
    minAgeTag: '2歲+・不嗜睡'
  },

  // ==================== 5. 腸胃・類固醇 ====================
  {
    id: 'prednisolone',
    category: 'gi_steroid',
    name: '必爾生／培禮克口服液',
    shortName: '必爾生(類固醇)',
    aliases: ['Prednisolone', 'Kidsolone', '普力多寧', '培禮克', '類固醇藥水', '氣喘', '哮吼', '蕁麻疹'],
    generic: 'Prednisolone',
    form: 'liquid',
    formLabel: '類固醇口服液',
    unitType: 'mg',
    drugClass: 'steroid',
    calcMode: 'perDay',
    doseMin: 0.5,
    doseMax: 2.0,
    doseDefault: 1.0,
    doseStep: 0.25,
    maxSingleDose: 40,
    maxDailyAbs: 60,
    defaultFreqPerDay: 2,
    maxFreqPerDay: 3,
    freqOptions: [
      { label: '一天 2 次 (BID)', perDay: 2 },
      { label: '一天 1 次 (早餐後 QD)', perDay: 1 },
      { label: '一天 3 次 (TID)', perDay: 3 }
    ],
    freqText: '一天 1–2 次（建議飯後服用）',
    freqShort: 'QD / BID',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '1', label: '1 mg/mL（必爾生口服液 60mL）', value: 1, unit: 'mg/mL', bottleSize: 60 },
      { id: '3', label: '3 mg/mL（高濃度口服液）', value: 3, unit: 'mg/mL', bottleSize: 60 },
      { id: '5', label: '5 mg / 錠（磨粉或剝半）', value: 5, unit: 'mg/顆', isCapsule: true }
    ],
    presets: [
      { label: '一般抗發炎 (1 mg/kg/日)', dose: 1.0 },
      { label: '急性氣喘發作 (2 mg/kg/日)', dose: 2.0 },
      { label: '低劑量維持 (0.5 mg/kg/日)', dose: 0.5 }
    ],
    quickRule: '急性氣喘常用 1–2 mg/kg/日（每日上限 40–60 mg），短期 3–5 天療程即可安全停藥，飯後服用減少胃部刺激。',
    storage: '室溫避光保存，不需冷藏；略帶微苦可搭配少量開水或果汁。',
    warnings: [
      '短期（3–5 天）依醫囑使用不會影響生長發育，家長不必過度恐慌；但切勿自行長期服用。',
      '若需連續使用超過 1–2 週，不可突然停藥，須由醫師指導逐步減量。'
    ],
    minAgeTag: '飯後服用'
  },
  {
    id: 'domperidone',
    category: 'gi_steroid',
    name: '摩舒胃清／止吐懸液',
    shortName: '止吐藥水',
    aliases: ['Domperidone', 'Motilium', '胃利空', '止吐', '腸胃炎', '脹氣'],
    generic: 'Domperidone',
    form: 'liquid',
    formLabel: '止吐口服懸液',
    unitType: 'mg',
    drugClass: 'antiemetic',
    calcMode: 'perDose',
    doseMin: 0.2,
    doseMax: 0.25,
    doseDefault: 0.25,
    doseStep: 0.05,
    maxSingleDose: 10,
    maxDailyPerKg: 0.75,
    maxDailyAbs: 30,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 3,
    freqText: '一天最多 3 次（飯前 15–30 分鐘）',
    freqShort: 'TID AC',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '1', label: '1 mg/mL（60mL/瓶）', value: 1, unit: 'mg/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '標準止吐 (0.25 mg/kg/次)', dose: 0.25 },
      { label: '保守劑量 (0.2 mg/kg/次)', dose: 0.2 }
    ],
    quickRule: '簡易口訣（1 mg/mL）：體重 ÷ 4 ＝ 單次 mL 數，一天最多 3 次，單次上限 10 mL。',
    storage: '室溫保存，使用前搖勻；飯前 15–30 分鐘服用效果較佳。',
    warnings: [
      '請以最低有效劑量與最短療程使用，勿超過每日 0.75 mg/kg（且每日不超過 30 mg）。',
      '有心律不整（QT 延長）病史或併用巨環類抗生素（如紅黴素/克拉黴素）者請審慎評估。'
    ],
    minAgeTag: '飯前服用・勿過量',
    warningLevel: 'caution'
  },
  {
    id: 'metoclopramide',
    category: 'gi_steroid',
    name: '胃明朗（止吐）',
    shortName: '胃明朗',
    aliases: ['Metoclopramide', 'Promeran', 'Primperan', '胃明朗', '止吐藥', 'EPS'],
    generic: 'Metoclopramide',
    form: 'liquid',
    formLabel: '口服液／錠劑',
    unitType: 'mg',
    drugClass: 'antiemetic',
    calcMode: 'perDose',
    doseMin: 0.1,
    doseMax: 0.15,
    doseDefault: 0.1,
    doseStep: 0.05,
    maxSingleDose: 10,
    maxDailyPerKg: 0.5,
    maxDailyAbs: 30,
    defaultFreqPerDay: 3,
    maxFreqPerDay: 3,
    freqText: '每 8 小時一次（一天最多 3 次，短期使用）',
    freqShort: 'Q8H PRN',
    defaultDays: 2,
    concentrations: [
      { id: '1', label: '1 mg/mL 口服液', value: 1, unit: 'mg/mL', bottleSize: 60 },
      { id: '3.84', label: '3.84 mg / 錠（胃明朗膜衣錠）', value: 3.84, unit: 'mg/顆', isCapsule: true }
    ],
    presets: [
      { label: '安全起始 (0.1 mg/kg/次)', dose: 0.1 },
      { label: '單次上限 (0.15 mg/kg/次)', dose: 0.15 }
    ],
    quickRule: '兒童單次 0.1–0.15 mg/kg（上限 10 mg），每日不超過 0.5 mg/kg；須嚴格防範錐體外徑副作用 (EPS)。',
    storage: '室溫避光保存。',
    warnings: [
      '【重要警語】兒童較易發生錐體外徑症狀 (EPS)：眼球上吊、歪脖子、肌肉僵硬、舌頭伸出，一旦出現請立即停藥就醫！',
      '1 歲以下嬰兒禁止使用；18 歲以下僅限第二線短期止吐，不建議超過 5 天。'
    ],
    minAgeTag: '1歲以下禁用・警語',
    warningLevel: 'danger'
  },
  {
    id: 'pecolin',
    category: 'gi_steroid',
    name: '高克痢懸浮液',
    shortName: '高克痢',
    aliases: ['Pecolin', 'Kaolin', 'Pectin', '止瀉藥水', '拉肚子', '腸胃炎', '白藥水'],
    generic: 'Kaolin 200mg + Pectin 10mg /mL',
    form: 'liquid',
    formLabel: '吸附型止瀉懸液',
    unitType: 'mL',
    drugClass: 'antidiarrheal',
    calcMode: 'tierWeight',
    defaultFreqPerDay: 3,
    maxFreqPerDay: 4,
    freqText: '每次腹瀉後服用，間隔至少 4 小時（一日不超過 4 次）',
    freqShort: 'Q4-6H PRN',
    defaultDays: 3,
    bottleSize: 60,
    concentrations: [
      { id: '1', label: '懸浮原液（60mL/瓶，直接計 mL）', value: 1, unit: 'mL/mL', bottleSize: 60 }
    ],
    presets: [
      { label: '仿單體重區間估算', mode: 'standard' }
    ],
    tierFn: function (kg) {
      if (kg < 14) return { singleMg: 5, ruleText: '體重 < 14 kg（3歲以下須醫師評估）：參考每次 5 mL（視醫囑）', capped: false };
      if (kg < 20) return { singleMg: 7.5, ruleText: '約 3–6 歲（14–20 kg）：每次 7.5 mL，一日最多 4 次', capped: false };
      if (kg < 40) return { singleMg: 15, ruleText: '約 6–12 歲（20–40 kg）：每次 15 mL，一日最多 4 次', capped: false };
      return { singleMg: 30, ruleText: '12 歲以上／≥40 kg：每次 30 mL（成人劑量）', capped: true };
    },
    quickRule: '具強力吸附作用，僅在解水便／腹瀉時服用，止瀉後即可停用以免便祕。',
    storage: '室溫保存，使用前必須用力搖晃均勻。',
    warnings: [
      '【重要交互作用】會吸附其他口服藥品影響吸收，務必與其他藥物間隔至少 2–3 小時服用！',
      '3 歲以下幼兒腹瀉請先補充口服電解質液並由醫師診治；若高燒或解血便請勿自行止瀉。'
    ],
    minAgeTag: '與他藥隔 2–3 小時',
    warningLevel: 'caution'
  },

  // ==================== 6. 急診備用 ====================
  {
    id: 'epinephrine_im',
    category: 'emergency',
    name: '腎上腺素（過敏性休克 IM）',
    shortName: 'Epinephrine IM',
    aliases: ['Epinephrine', 'Adrenaline', 'Anaphylaxis', '過敏性休克', '急救', '1:1000', 'BOSMIN'],
    generic: 'Epinephrine 1:1000 (1 mg/mL) — 大腿前外側肌注',
    form: 'injection',
    formLabel: '急診肌注 (IM)',
    unitType: 'mg',
    drugClass: 'emergency',
    calcMode: 'perDose',
    doseMin: 0.01,
    doseMax: 0.01,
    doseDefault: 0.01,
    doseStep: 0.005,
    maxSingleDose: 0.5,
    maxDailyAbs: 1.5,
    defaultFreqPerDay: 1,
    maxFreqPerDay: 3,
    freqText: '立即大腿前外側肌注 (IM)，必要時每 5–15 分鐘重複',
    freqShort: 'STAT IM (q5-15m)',
    defaultDays: 1,
    concentrations: [
      { id: '1', label: '1:1000 原液（1 mg/mL）肌注專用', value: 1, unit: 'mg/mL' }
    ],
    presets: [
      { label: '過敏性休克標準 (0.01 mg/kg IM)', dose: 0.01 }
    ],
    quickRule: '1:1000 肌注速算：體重 × 0.01 mL（如 15kg ＝ 0.15 mL）；單次兒童上限 0.3 mg（青少年/成人 0.5 mg）。',
    storage: '急診專責醫護人員使用；注射部位首選大腿前外側肌肉（Vastus lateralis）。',
    warnings: [
      '【醫療專業專用】切勿將 1:1000 未稀釋直接靜脈推注 (IV push)！',
      '若需 IV 心肺復甦急救，請改稀釋為 1:10,000（0.1 mg/mL），劑量為 0.01 mg/kg（0.1 mL/kg，上限 1 mg）。'
    ],
    minAgeTag: '醫護急救專用',
    warningLevel: 'danger'
  },
  {
    id: 'dexamethasone_croup',
    category: 'emergency',
    name: '哮吼類固醇 (Dexamethasone)',
    shortName: 'Dexamethasone',
    aliases: ['Dexamethasone', 'Croup', '哮吼', '狗吠咳', '類固醇', 'Decadron'],
    generic: 'Dexamethasone',
    form: 'injection',
    formLabel: '口服／肌注／靜注',
    unitType: 'mg',
    drugClass: 'steroid',
    calcMode: 'perDose',
    doseMin: 0.15,
    doseMax: 0.6,
    doseDefault: 0.6,
    doseStep: 0.05,
    maxSingleDose: 10,
    maxDailyAbs: 16,
    defaultFreqPerDay: 1,
    maxFreqPerDay: 1,
    freqText: '單次給予（PO / IM / IV 皆可，藥效長達 36–72 小時）',
    freqShort: 'STAT 單次',
    defaultDays: 1,
    concentrations: [
      { id: '4', label: '4 mg/mL 針劑（常見規格）', value: 4, unit: 'mg/mL' },
      { id: '5', label: '5 mg/mL 針劑（台灣常見 5mg/1mL amp）', value: 5, unit: 'mg/mL' },
      { id: '0.5', label: '0.5 mg / 錠（口服錠劑）', value: 0.5, unit: 'mg/顆', isCapsule: true }
    ],
    presets: [
      { label: '中重度哮吼標準 (0.6 mg/kg)', dose: 0.6 },
      { label: '輕度哮吼 (0.15 mg/kg)', dose: 0.15 }
    ],
    quickRule: '哮吼標準單次劑量 0.6 mg/kg（常用上限 10 mg，部分指引上限 16 mg），一次即可顯著消腫。',
    storage: '避光室溫保存。',
    warnings: [
      '若孩童靜止時即有明顯喘鳴（Stridor）或胸凹呼吸窘迫，須立即急診處理並搭配霧化腎上腺素。',
      '此劑量僅供醫療人員急診與門診臨床參考。'
    ],
    minAgeTag: '哮吼單次標準',
    warningLevel: 'info'
  },
  {
    id: 'midazolam_seizure',
    category: 'emergency',
    name: '抗抽搐鎮靜 (Midazolam)',
    shortName: 'Midazolam',
    aliases: ['Midazolam', 'Dormicum', '癲癇', '熱痙攣', '抽搐', '鎮靜', 'Status Epilepticus'],
    generic: 'Midazolam HCl',
    form: 'injection',
    formLabel: '急診針劑 (IV/IM/IN)',
    unitType: 'mg',
    drugClass: 'emergency',
    calcMode: 'perDose',
    doseMin: 0.1,
    doseMax: 0.2,
    doseDefault: 0.2,
    doseStep: 0.05,
    maxSingleDose: 10,
    maxDailyAbs: 10,
    defaultFreqPerDay: 1,
    maxFreqPerDay: 2,
    freqText: '抽搐持續 > 5 分鐘急診給藥（IM/鼻噴 0.2 mg/kg；IV 0.1 mg/kg）',
    freqShort: 'STAT 急診',
    defaultDays: 1,
    concentrations: [
      { id: '5', label: '5 mg/mL（15mg/3mL 高濃度，適合 IM/IN）', value: 5, unit: 'mg/mL' },
      { id: '1', label: '1 mg/mL（5mg/5mL 稀釋液，適合 IV）', value: 1, unit: 'mg/mL' }
    ],
    presets: [
      { label: 'IM / 鼻噴 / 頰黏膜 (0.2 mg/kg)', dose: 0.2 },
      { label: 'IV 靜脈緩推 (0.1 mg/kg)', dose: 0.1 }
    ],
    quickRule: 'IV 常用 0.1 mg/kg（單次上限 5 mg）；IM/鼻噴/頰黏膜常用 0.2 mg/kg（單次上限 10 mg）。',
    storage: '管制藥品，由急診醫療人員依規範專責管理。',
    warnings: [
      '【醫療專業專用】給藥時務必監測血氧、呼吸與呼吸道通暢，備妥抽吸與甦醒球（呼吸抑制風險）。',
      'IV 給藥請緩慢推注（至少 1–2 分鐘）。'
    ],
    minAgeTag: '醫護急救專用',
    warningLevel: 'danger'
  }
];

/**
 * 依年齡快速估算體重（純供忘記體重時輔助估算劑量，非生長曲線圖）
 * 參考 APLS / Broselow / 台灣小兒急診常用估重公式
 */
window.PEDI_AGE_ESTIMATES = [
  { label: '3 個月', kg: 6 },
  { label: '6 個月', kg: 8 },
  { label: '1 歲', kg: 10 },
  { label: '2 歲', kg: 12 },
  { label: '3 歲', kg: 14 },
  { label: '4 歲', kg: 16 },
  { label: '5 歲', kg: 18 },
  { label: '6 歲', kg: 20 },
  { label: '8 歲', kg: 26 },
  { label: '10 歲', kg: 32 },
  { label: '12 歲', kg: 40 }
];
