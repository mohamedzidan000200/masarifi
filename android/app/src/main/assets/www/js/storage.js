(function (global) {
  'use strict';

  const STORAGE_KEY = 'masarifi_app_data_v1';

  const CURRENCIES = {
    EGP: { code: 'EGP', symbol: 'ج.م', name: 'الجنيه المصري' },
    SAR: { code: 'SAR', symbol: 'ر.س', name: 'الريال السعودي' }
  };

  const DEFAULT_CATEGORIES = [
    { id: 'food', name: 'أكل', icon: '🍽️', color: '#0f766e', isDefault: true },
    { id: 'transport', name: 'مواصلات', icon: '🚌', color: '#0284c7', isDefault: true },
    { id: 'car', name: 'مصروفات سيارة', icon: '🚗', color: '#7c3aed', isDefault: true },
    { id: 'bills', name: 'فواتير', icon: '🧾', color: '#d97706', isDefault: true },
    { id: 'schools', name: 'مدارس', icon: '🎓', color: '#2563eb', isDefault: true },
    { id: 'outings', name: 'خروجات', icon: '☕', color: '#db2777', isDefault: true }
  ];

  const EXTRA_ICONS = [
    '💊', '👕', '🏠', '🎁', '🛒', '👶', '🏋️',
    '📱', '✈️', '🔧', '📚', '💇', '🩺', '🐾'
  ];

  const EXTRA_COLORS = [
    '#0f766e', '#0284c7', '#2563eb', '#7c3aed',
    '#db2777', '#e11d48', '#d97706', '#059669',
    '#4f46e5', '#0891b2'
  ];

  const DEFAULT_SAVING_POTS = [
    { id: 'pot_emergency', name: 'صندوق الطوارئ', kind: 'savings', icon: '🛡️', color: '#059669', goal: 0, isDefault: true },
    { id: 'pot_house', name: 'مدخرات البيت', kind: 'savings', icon: '🏦', color: '#0284c7', goal: 0, isDefault: true },
    { id: 'pot_invest', name: 'استثمار (ذهب / شهادات)', kind: 'investment', icon: '📈', color: '#7c3aed', goal: 0, isDefault: true }
  ];

  const SAVING_ICONS = [
    '🛡️', '🏦', '📈', '🪙', '💎', '🏠', '🚗', '🎓', '✈️', '💼', '🌱', '🎯'
  ];

  const DEFAULT_INCOME_SOURCES = [
    { id: 'inc_salary', name: 'الراتب', icon: '💼', color: '#0f766e', isDefault: true },
    { id: 'inc_extra', name: 'عمل إضافي', icon: '🛠️', color: '#0284c7', isDefault: true },
    { id: 'inc_bonus', name: 'مكافأة / حوافز', icon: '🎁', color: '#7c3aed', isDefault: true },
    { id: 'inc_other', name: 'دخل آخر', icon: '💰', color: '#d97706', isDefault: true }
  ];

  const INCOME_ICONS = [
    '💼', '🛠️', '🎁', '💰', '📈', '🏪', '🏠', '🚗', '🎓', '🪙', '💳', '🌟'
  ];

  const DEFAULT_DEBT_CATEGORIES = [
    { id: 'debt_installments', name: 'أقساط', icon: '🛒', color: '#2563eb', isDefault: true },
    { id: 'debt_bank', name: 'بنوك / قروض', icon: '🏦', color: '#7c3aed', isDefault: true },
    { id: 'debt_people', name: 'أشخاص / عائلة', icon: '🤝', color: '#0f766e', isDefault: true },
    { id: 'debt_cards', name: 'بطاقات ائتمان', icon: '💳', color: '#db2777', isDefault: true },
    { id: 'debt_bills', name: 'فواتير متأخرة', icon: '🧾', color: '#d97706', isDefault: true }
  ];

  const DEBT_ICONS = [
    '💳', '🏦', '🤝', '🛒', '🧾', '🏠', '🚗', '📱', '🏥', '🎓', '⚖️', '📌'
  ];

  const GENERAL_TX_TYPES = new Set([
    'fund',
    'to_budget',
    'from_budget',
    'to_investment',
    'from_investment',
    'loan_received',
    'pay_debt'
  ]);

  function sanitizeCategoryList(rawList, fallbackList, defaultIcon, defaultColor) {
    if (!Array.isArray(rawList) || rawList.length === 0) {
      return fallbackList.map((c) => ({ ...c }));
    }
    const valid = rawList.filter(
      (c) => c && typeof c.id === 'string' && typeof c.name === 'string' && c.name.trim()
    );
    if (valid.length === 0) {
      return fallbackList.map((c) => ({ ...c }));
    }
    return valid.map((c) => ({
      id: c.id,
      name: c.name.trim(),
      icon: c.icon || defaultIcon,
      color: c.color || defaultColor,
      isDefault: Boolean(c.isDefault)
    }));
  }

  function createDefaultState() {
    return {
      version: 4,
      currency: 'EGP',
      monthlyBudget: 0,
      alertThreshold: 80,
      theme: 'light',
      resetPin: '1234',
      categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
      expenses: [],
      savingsPots: DEFAULT_SAVING_POTS.map((p) => ({ ...p })),
      savingsTransactions: [],
      incomeSources: DEFAULT_INCOME_SOURCES.map((s) => ({ ...s })),
      generalTransactions: [],
      debtCategories: DEFAULT_DEBT_CATEGORIES.map((d) => ({ ...d })),
      debts: []
    };
  }

  function sanitizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    const currency = CURRENCIES[raw.currency] ? raw.currency : 'EGP';
    const monthlyBudget =
      typeof raw.monthlyBudget === 'number' && raw.monthlyBudget >= 0
        ? raw.monthlyBudget
        : 0;
    const alertThreshold =
      typeof raw.alertThreshold === 'number' &&
      raw.alertThreshold >= 50 &&
      raw.alertThreshold <= 95
        ? raw.alertThreshold
        : 80;
    const theme = raw.theme === 'dark' ? 'dark' : 'light';
    const resetPin =
      typeof raw.resetPin === 'string' && raw.resetPin.trim().length >= 4
        ? raw.resetPin.trim()
        : '1234';

    const categories = sanitizeCategoryList(raw.categories, base.categories, '📌', '#0f766e');
    const incomeSources = sanitizeCategoryList(raw.incomeSources, base.incomeSources, '💼', '#0f766e');
    const debtCategories = sanitizeCategoryList(raw.debtCategories, base.debtCategories, '💳', '#2563eb');

    const categoryIds = new Set(categories.map((c) => c.id));
    const expenses = Array.isArray(raw.expenses)
      ? raw.expenses
          .filter(
            (tx) =>
              tx &&
              typeof tx.id === 'string' &&
              typeof tx.amount === 'number' &&
              tx.amount > 0 &&
              typeof tx.categoryId === 'string' &&
              typeof tx.date === 'string'
          )
          .map((tx) => ({
            id: tx.id,
            amount: Math.round(tx.amount * 100) / 100,
            categoryId: categoryIds.has(tx.categoryId) ? tx.categoryId : categories[0].id,
            note: typeof tx.note === 'string' ? tx.note.trim() : '',
            details: typeof tx.details === 'string' ? tx.details.trim() : '',
            date: tx.date,
            createdAt: typeof tx.createdAt === 'number' ? tx.createdAt : Date.now()
          }))
      : [];

    let savingsPots = base.savingsPots;
    if (Array.isArray(raw.savingsPots) && raw.savingsPots.length > 0) {
      const validPots = raw.savingsPots.filter(
        (p) => p && typeof p.id === 'string' && typeof p.name === 'string' && p.name.trim()
      );
      if (validPots.length > 0) {
        savingsPots = validPots.map((p) => ({
          id: p.id,
          name: p.name.trim(),
          kind: p.kind === 'investment' ? 'investment' : 'savings',
          icon: p.icon || '🏦',
          color: p.color || '#059669',
          goal: typeof p.goal === 'number' && p.goal > 0 ? Math.round(p.goal * 100) / 100 : 0,
          isDefault: Boolean(p.isDefault)
        }));
      }
    }

    const potIds = new Set(savingsPots.map((p) => p.id));
    const savingsTransactions = Array.isArray(raw.savingsTransactions)
      ? raw.savingsTransactions
          .filter(
            (tx) =>
              tx &&
              typeof tx.id === 'string' &&
              (tx.type === 'deposit' || tx.type === 'withdraw') &&
              typeof tx.amount === 'number' &&
              tx.amount > 0 &&
              typeof tx.potId === 'string' &&
              potIds.has(tx.potId) &&
              typeof tx.date === 'string'
          )
          .map((tx) => ({
            id: tx.id,
            potId: tx.potId,
            type: tx.type,
            amount: Math.round(tx.amount * 100) / 100,
            note: typeof tx.note === 'string' ? tx.note.trim() : '',
            date: tx.date,
            createdAt: typeof tx.createdAt === 'number' ? tx.createdAt : Date.now()
          }))
      : [];

    const incomeSourceIds = new Set(incomeSources.map((s) => s.id));
    const generalTransactions = Array.isArray(raw.generalTransactions)
      ? raw.generalTransactions
          .filter(
            (tx) =>
              tx &&
              typeof tx.id === 'string' &&
              GENERAL_TX_TYPES.has(tx.type) &&
              typeof tx.amount === 'number' &&
              tx.amount > 0 &&
              typeof tx.date === 'string'
          )
          .map((tx) => ({
            id: tx.id,
            type: tx.type,
            amount: Math.round(tx.amount * 100) / 100,
            incomeSourceId:
              tx.type === 'fund' && typeof tx.incomeSourceId === 'string' && incomeSourceIds.has(tx.incomeSourceId)
                ? tx.incomeSourceId
                : tx.type === 'fund'
                  ? incomeSources[0].id
                  : '',
            note: typeof tx.note === 'string' ? tx.note.trim() : '',
            date: tx.date,
            linkedId: typeof tx.linkedId === 'string' ? tx.linkedId : '',
            createdAt: typeof tx.createdAt === 'number' ? tx.createdAt : Date.now()
          }))
      : [];

    const debtCatIds = new Set(debtCategories.map((d) => d.id));
    const debts = Array.isArray(raw.debts)
      ? raw.debts
          .filter(
            (d) =>
              d &&
              typeof d.id === 'string' &&
              typeof d.title === 'string' &&
              d.title.trim() &&
              typeof d.totalAmount === 'number' &&
              d.totalAmount > 0 &&
              typeof d.date === 'string'
          )
          .map((d) => ({
            id: d.id,
            title: d.title.trim(),
            totalAmount: Math.round(d.totalAmount * 100) / 100,
            categoryId: typeof d.categoryId === 'string' && debtCatIds.has(d.categoryId) ? d.categoryId : debtCategories[0].id,
            date: d.date,
            dueDate: typeof d.dueDate === 'string' ? d.dueDate : '',
            note: typeof d.note === 'string' ? d.note.trim() : '',
            createdAt: typeof d.createdAt === 'number' ? d.createdAt : Date.now(),
            payments: Array.isArray(d.payments)
              ? d.payments
                  .filter(
                    (p) =>
                      p &&
                      typeof p.id === 'string' &&
                      typeof p.amount === 'number' &&
                      p.amount > 0 &&
                      typeof p.date === 'string'
                  )
                  .map((p) => ({
                    id: p.id,
                    amount: Math.round(p.amount * 100) / 100,
                    date: p.date,
                    note: typeof p.note === 'string' ? p.note.trim() : '',
                    createdAt: typeof p.createdAt === 'number' ? p.createdAt : Date.now()
                  }))
              : []
          }))
      : [];

    return {
      version: 4,
      currency,
      monthlyBudget,
      alertThreshold,
      theme,
      resetPin,
      categories,
      expenses,
      savingsPots,
      savingsTransactions,
      incomeSources,
      generalTransactions,
      debtCategories,
      debts
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return sanitizeState(JSON.parse(raw));
    } catch (err) {
      console.warn('تعذر قراءة البيانات المحلية، سيتم استخدام الإعدادات الافتراضية:', err);
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.error('تعذر حفظ البيانات محلياً:', err);
      return false;
    }
  }

  function resetState(keepPin = '', keepTheme = 'light', keepCurrency = 'EGP') {
    const fresh = createDefaultState();
    if (typeof keepPin === 'string' && keepPin.trim().length >= 4) {
      fresh.resetPin = keepPin.trim();
    }
    fresh.theme = keepTheme === 'dark' ? 'dark' : 'light';
    fresh.currency = CURRENCIES[keepCurrency] ? keepCurrency : 'EGP';
    saveState(fresh);
    return fresh;
  }

  global.Masarifi = global.Masarifi || {};
  global.Masarifi.Storage = {
    CURRENCIES,
    DEFAULT_CATEGORIES,
    EXTRA_ICONS,
    EXTRA_COLORS,
    DEFAULT_SAVING_POTS,
    SAVING_ICONS,
    DEFAULT_INCOME_SOURCES,
    INCOME_ICONS,
    DEFAULT_DEBT_CATEGORIES,
    DEBT_ICONS,
    loadState,
    saveState,
    resetState,
    sanitizeState
  };
})(window);
