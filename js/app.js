(function (global) {
  'use strict';

  const { Storage, Charts } = global.Masarifi;

  const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  let state = Storage.loadState();
  const now = new Date();
  let viewYear = now.getFullYear();
  let viewMonth = now.getMonth(); // 0-11
  let activeMainView = 'expenses';
  let selectedCategoryId = state.categories[0]?.id || 'food';
  let activeChartTab = 'categories';
  let editingExpenseId = null;
  let newCatIcon = Storage.EXTRA_ICONS[0];
  let newCatColor = Storage.EXTRA_COLORS[0];

  let savingsOp = 'deposit';
  let selectedPotId = state.savingsPots[0]?.id || 'pot_emergency';
  let newPotKind = 'savings';
  let newPotIcon = Storage.SAVING_ICONS[0];
  let newPotColor = Storage.EXTRA_COLORS[7];

  let generalOp = 'fund';
  let budgetOp = 'add';
  let selectedIncomeSourceId = state.incomeSources[0]?.id || 'inc_salary';

  let debtOp = 'new';
  let selectedDebtCategoryId = state.debtCategories[0]?.id || 'debt_installments';
  let activeDetailExpenseId = null;
  let activeDetailDebtId = null;
  let activeDetailCategoryId = null;
  let categoryManagerMode = 'expense';
  let adjustContext = { type: 'expense_category', id: '', currentAmount: 0, minAmount: 0, mode: 'set' };

  // عناصر DOM
  const els = {
    mainNavTabs: document.querySelectorAll('.main-nav-tab'),
    navGeneralBadge: document.getElementById('navGeneralBadge'),
    navSavingsBadge: document.getElementById('navSavingsBadge'),
    navDebtsBadge: document.getElementById('navDebtsBadge'),
    expensesView: document.getElementById('expensesView'),
    generalView: document.getElementById('generalView'),
    savingsView: document.getElementById('savingsView'),
    debtsView: document.getElementById('debtsView'),

    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIconSun: document.getElementById('themeIconSun'),
    themeIconMoon: document.getElementById('themeIconMoon'),
    prevMonthBtn: document.getElementById('prevMonthBtn'),
    nextMonthBtn: document.getElementById('nextMonthBtn'),
    currentMonthLabel: document.getElementById('currentMonthLabel'),
    currencyBtns: document.querySelectorAll('.currency-btn'),
    openBudgetBtn: document.getElementById('openBudgetBtn'),
    editBudgetInlineBtn: document.getElementById('editBudgetInlineBtn'),
    openDataBtn: document.getElementById('openDataBtn'),
    openResetPinBtn: document.getElementById('openResetPinBtn'),
    budgetAlertBanner: document.getElementById('budgetAlertBanner'),

    monthlyTotalValue: document.getElementById('monthlyTotalValue'),
    txCountBadge: document.getElementById('txCountBadge'),
    dailyAvgText: document.getElementById('dailyAvgText'),
    budgetRemainingValue: document.getElementById('budgetRemainingValue'),
    budgetProgressFill: document.getElementById('budgetProgressFill'),
    budgetPercentLabel: document.getElementById('budgetPercentLabel'),
    budgetCapLabel: document.getElementById('budgetCapLabel'),
    topCategoryName: document.getElementById('topCategoryName'),
    topCategoryDetail: document.getElementById('topCategoryDetail'),
    topCatDot: document.getElementById('topCatDot'),

    expenseForm: document.getElementById('expenseForm'),
    amountInput: document.getElementById('amountInput'),
    formCurrencyLabel: document.getElementById('formCurrencyLabel'),
    quickAmountChips: document.querySelectorAll('.chip-amount:not(.savings-chip):not(.general-chip)'),
    categoryGrid: document.getElementById('categoryGrid'),
    manageCategoriesBtn: document.getElementById('manageCategoriesBtn'),
    noteInput: document.getElementById('noteInput'),
    detailsInput: document.getElementById('detailsInput'),
    dateInput: document.getElementById('dateInput'),
    formErrorMsg: document.getElementById('formErrorMsg'),
    submitExpenseBtn: document.getElementById('submitExpenseBtn'),
    cancelExpenseEditBtn: document.getElementById('cancelExpenseEditBtn'),

    chartTabBtns: document.querySelectorAll('.tab-btn'),
    chartSubtitle: document.getElementById('chartSubtitle'),
    chartCategoriesView: document.getElementById('chartCategoriesView'),
    chartDailyView: document.getElementById('chartDailyView'),
    chartEmptyState: document.getElementById('chartEmptyState'),
    donutContainer: document.getElementById('donutContainer'),
    donutSvgWrap: document.getElementById('donutSvgWrap'),
    categoryBreakdownList: document.getElementById('categoryBreakdownList'),
    dailyChartWrap: document.getElementById('dailyChartWrap'),
    loadDemoBtn: document.getElementById('loadDemoBtn'),

    transactionsSummaryText: document.getElementById('transactionsSummaryText'),
    searchTxInput: document.getElementById('searchTxInput'),
    filterCategorySelect: document.getElementById('filterCategorySelect'),
    transactionsList: document.getElementById('transactionsList'),

    categoryModal: document.getElementById('categoryModal'),
    categoryModalTitle: document.getElementById('categoryModalTitle'),
    newCategoryForm: document.getElementById('newCategoryForm'),
    newCatNameLabel: document.querySelector('label[for="newCatNameInput"]'),
    newCatNameInput: document.getElementById('newCatNameInput'),
    iconPicker: document.getElementById('iconPicker'),
    colorPicker: document.getElementById('colorPicker'),
    categoryFormError: document.getElementById('categoryFormError'),
    customCategoriesManager: document.getElementById('customCategoriesManager'),
    customCategoriesTitle: document.querySelector('#customCategoriesManager h4'),
    customCategoriesList: document.getElementById('customCategoriesList'),

    budgetModal: document.getElementById('budgetModal'),
    budgetForm: document.getElementById('budgetForm'),
    budgetModalGeneralBalance: document.getElementById('budgetModalGeneralBalance'),
    budgetModalCurrentBudget: document.getElementById('budgetModalCurrentBudget'),
    budgetOpBtns: document.querySelectorAll('.budget-op-btn'),
    budgetDeltaLabel: document.getElementById('budgetDeltaLabel'),
    monthlyBudgetInput: document.getElementById('monthlyBudgetInput'),
    alertThresholdRange: document.getElementById('alertThresholdRange'),
    thresholdPercentValue: document.getElementById('thresholdPercentValue'),
    budgetFormError: document.getElementById('budgetFormError'),

    dataModal: document.getElementById('dataModal'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    openChangePinBtn: document.getElementById('openChangePinBtn'),
    clearAllDataBtn: document.getElementById('clearAllDataBtn'),

    // عناصر الادخار والاستثمار
    savingsPotsCountBadge: document.getElementById('savingsPotsCountBadge'),
    savingsTotalBalanceValue: document.getElementById('savingsTotalBalanceValue'),
    savingsTxCountText: document.getElementById('savingsTxCountText'),
    savingsSplitRatioBadge: document.getElementById('savingsSplitRatioBadge'),
    totalSavingsKindValue: document.getElementById('totalSavingsKindValue'),
    totalInvestmentKindValue: document.getElementById('totalInvestmentKindValue'),
    savingsSplitBar: document.getElementById('savingsSplitBar'),
    totalDepositsValue: document.getElementById('totalDepositsValue'),
    totalWithdrawalsValue: document.getElementById('totalWithdrawalsValue'),
    openNewPotBtn: document.getElementById('openNewPotBtn'),
    potsGrid: document.getElementById('potsGrid'),

    savingsForm: document.getElementById('savingsForm'),
    savingsOpBtns: document.querySelectorAll('.op-btn:not(.budget-op-btn):not(.debt-op-btn):not(.reset-pin-tab)'),
    savingsAmountInput: document.getElementById('savingsAmountInput'),
    savingsFormCurrencyLabel: document.getElementById('savingsFormCurrencyLabel'),
    savingsQuickChips: document.querySelectorAll('.savings-chip'),
    savingsPotSelect: document.getElementById('savingsPotSelect'),
    selectedPotBalanceHint: document.getElementById('selectedPotBalanceHint'),
    savingsSourceHintText: document.getElementById('savingsSourceHintText'),
    goToGeneralFromSavingsBtn: document.getElementById('goToGeneralFromSavingsBtn'),
    savingsNoteInput: document.getElementById('savingsNoteInput'),
    savingsDateInput: document.getElementById('savingsDateInput'),
    linkExpenseBox: document.getElementById('linkExpenseBox'),
    recordAsExpenseCheck: document.getElementById('recordAsExpenseCheck'),
    linkExpenseCategoryWrap: document.getElementById('linkExpenseCategoryWrap'),
    linkExpenseCategorySelect: document.getElementById('linkExpenseCategorySelect'),
    savingsFormError: document.getElementById('savingsFormError'),
    submitSavingsBtn: document.getElementById('submitSavingsBtn'),

    savingsChartEmpty: document.getElementById('savingsChartEmpty'),
    savingsDonutContainer: document.getElementById('savingsDonutContainer'),
    savingsDonutSvgWrap: document.getElementById('savingsDonutSvgWrap'),
    savingsBreakdownList: document.getElementById('savingsBreakdownList'),
    savingsHistorySummary: document.getElementById('savingsHistorySummary'),
    filterSavingsPotSelect: document.getElementById('filterSavingsPotSelect'),
    filterSavingsTypeSelect: document.getElementById('filterSavingsTypeSelect'),
    savingsTransactionsList: document.getElementById('savingsTransactionsList'),

    potModal: document.getElementById('potModal'),
    potForm: document.getElementById('potForm'),
    potNameInput: document.getElementById('potNameInput'),
    potKindBtns: document.querySelectorAll('.kind-btn'),
    potGoalInput: document.getElementById('potGoalInput'),
    potInitialInput: document.getElementById('potInitialInput'),
    potIconPicker: document.getElementById('potIconPicker'),
    potColorPicker: document.getElementById('potColorPicker'),
    potFormError: document.getElementById('potFormError'),

    // عناصر الوضع المالي العام
    generalTxCountBadge: document.getElementById('generalTxCountBadge'),
    generalBalanceValue: document.getElementById('generalBalanceValue'),
    generalFundedSub: document.getElementById('generalFundedSub'),
    generalQuickBudgetBtn: document.getElementById('generalQuickBudgetBtn'),
    generalBudgetAllocatedValue: document.getElementById('generalBudgetAllocatedValue'),
    generalBudgetSub: document.getElementById('generalBudgetSub'),
    generalSavingsValue: document.getElementById('generalSavingsValue'),
    generalCombinedAssetsSub: document.getElementById('generalCombinedAssetsSub'),
    generalDebtsValue: document.getElementById('generalDebtsValue'),
    generalGoToDebtsBtn: document.getElementById('generalGoToDebtsBtn'),
    generalNetWorthSub: document.getElementById('generalNetWorthSub'),
    generalForm: document.getElementById('generalForm'),
    generalOpBtns: document.querySelectorAll('.gen-op-btn'),
    generalAmountInput: document.getElementById('generalAmountInput'),
    generalFormCurrencyLabel: document.getElementById('generalFormCurrencyLabel'),
    generalQuickChips: document.querySelectorAll('.general-chip'),
    generalIncomeSourceGroup: document.getElementById('generalIncomeSourceGroup'),
    manageIncomeSourcesBtn: document.getElementById('manageIncomeSourcesBtn'),
    incomeSourceGrid: document.getElementById('incomeSourceGrid'),
    generalTargetPotGroup: document.getElementById('generalTargetPotGroup'),
    generalPotSelect: document.getElementById('generalPotSelect'),
    generalNoteInput: document.getElementById('generalNoteInput'),
    generalDateInput: document.getElementById('generalDateInput'),
    generalFormError: document.getElementById('generalFormError'),
    submitGeneralBtn: document.getElementById('submitGeneralBtn'),
    generalChartEmpty: document.getElementById('generalChartEmpty'),
    generalDonutContainer: document.getElementById('generalDonutContainer'),
    generalDonutSvgWrap: document.getElementById('generalDonutSvgWrap'),
    generalBreakdownList: document.getElementById('generalBreakdownList'),
    generalHistorySummary: document.getElementById('generalHistorySummary'),
    filterGeneralTypeSelect: document.getElementById('filterGeneralTypeSelect'),
    generalTransactionsList: document.getElementById('generalTransactionsList'),

    // عناصر الديون الخارجية
    debtsActiveCountBadge: document.getElementById('debtsActiveCountBadge'),
    debtsRemainingTotalValue: document.getElementById('debtsRemainingTotalValue'),
    debtsProgressBadge: document.getElementById('debtsProgressBadge'),
    debtsPaidTotalValue: document.getElementById('debtsPaidTotalValue'),
    debtsOriginalTotalSub: document.getElementById('debtsOriginalTotalSub'),
    topDebtCatDot: document.getElementById('topDebtCatDot'),
    topDebtCatName: document.getElementById('topDebtCatName'),
    topDebtCatDetail: document.getElementById('topDebtCatDetail'),
    debtOpBtns: document.querySelectorAll('.debt-op-btn'),
    newDebtForm: document.getElementById('newDebtForm'),
    debtTitleInput: document.getElementById('debtTitleInput'),
    debtAmountInput: document.getElementById('debtAmountInput'),
    debtFormCurrencyLabel: document.getElementById('debtFormCurrencyLabel'),
    manageDebtCategoriesBtn: document.getElementById('manageDebtCategoriesBtn'),
    debtCategoryGrid: document.getElementById('debtCategoryGrid'),
    debtDateInput: document.getElementById('debtDateInput'),
    debtDueDateInput: document.getElementById('debtDueDateInput'),
    debtNoteInput: document.getElementById('debtNoteInput'),
    debtAddToMainCheck: document.getElementById('debtAddToMainCheck'),
    debtFormError: document.getElementById('debtFormError'),
    payDebtForm: document.getElementById('payDebtForm'),
    payDebtSelect: document.getElementById('payDebtSelect'),
    payDebtRemainingHint: document.getElementById('payDebtRemainingHint'),
    payFullDebtChipBtn: document.getElementById('payFullDebtChipBtn'),
    payDebtAmountInput: document.getElementById('payDebtAmountInput'),
    payDebtCurrencyLabel: document.getElementById('payDebtCurrencyLabel'),
    debtPaySourceHintText: document.getElementById('debtPaySourceHintText'),
    goToGeneralFromDebtBtn: document.getElementById('goToGeneralFromDebtBtn'),
    payDebtNoteInput: document.getElementById('payDebtNoteInput'),
    payDebtDateInput: document.getElementById('payDebtDateInput'),
    payDebtFormError: document.getElementById('payDebtFormError'),
    debtsChartEmpty: document.getElementById('debtsChartEmpty'),
    debtsDonutContainer: document.getElementById('debtsDonutContainer'),
    debtsDonutSvgWrap: document.getElementById('debtsDonutSvgWrap'),
    debtsBreakdownList: document.getElementById('debtsBreakdownList'),
    debtsListSummary: document.getElementById('debtsListSummary'),
    filterDebtCategorySelect: document.getElementById('filterDebtCategorySelect'),
    filterDebtStatusSelect: document.getElementById('filterDebtStatusSelect'),
    debtsList: document.getElementById('debtsList'),

    // نوافذ التفاصيل
    expenseDetailsModal: document.getElementById('expenseDetailsModal'),
    expenseDetailsBody: document.getElementById('expenseDetailsBody'),
    detailEditExpenseBtn: document.getElementById('detailEditExpenseBtn'),
    detailDeleteExpenseBtn: document.getElementById('detailDeleteExpenseBtn'),
    debtDetailsModal: document.getElementById('debtDetailsModal'),
    debtDetailsBody: document.getElementById('debtDetailsBody'),
    detailPayDebtBtn: document.getElementById('detailPayDebtBtn'),
    detailEditDebtAmountBtn: document.getElementById('detailEditDebtAmountBtn'),
    detailDeleteDebtBtn: document.getElementById('detailDeleteDebtBtn'),

    adjustModal: document.getElementById('adjustModal'),
    adjustModalTitle: document.getElementById('adjustModalTitle'),
    adjustForm: document.getElementById('adjustForm'),
    adjustTargetLabel: document.getElementById('adjustTargetLabel'),
    adjustTargetName: document.getElementById('adjustTargetName'),
    adjustCurrentLabel: document.getElementById('adjustCurrentLabel'),
    adjustCurrentAmount: document.getElementById('adjustCurrentAmount'),
    adjustModeBtns: document.querySelectorAll('.adjust-mode-btn'),
    adjustInputLabel: document.getElementById('adjustInputLabel'),
    adjustAmountInput: document.getElementById('adjustAmountInput'),
    adjustCurrencyLabel: document.getElementById('adjustCurrencyLabel'),
    adjustPreviewText: document.getElementById('adjustPreviewText'),
    adjustNoteGroup: document.getElementById('adjustNoteGroup'),
    adjustNoteInput: document.getElementById('adjustNoteInput'),
    adjustFormError: document.getElementById('adjustFormError'),

    categoryDetailsModal: document.getElementById('categoryDetailsModal'),
    categoryDetailsTitle: document.getElementById('categoryDetailsTitle'),
    categoryDetailsBody: document.getElementById('categoryDetailsBody'),
    catDetailAdjustBtn: document.getElementById('catDetailAdjustBtn'),

    resetPinModal: document.getElementById('resetPinModal'),
    resetPinTabs: document.querySelectorAll('.reset-pin-tab'),
    resetConfirmForm: document.getElementById('resetConfirmForm'),
    defaultPinHint: document.getElementById('defaultPinHint'),
    resetPinInput: document.getElementById('resetPinInput'),
    resetPinError: document.getElementById('resetPinError'),
    changePinForm: document.getElementById('changePinForm'),
    currentPinInput: document.getElementById('currentPinInput'),
    newPinInput: document.getElementById('newPinInput'),
    confirmNewPinInput: document.getElementById('confirmNewPinInput'),
    changePinError: document.getElementById('changePinError'),

    toastContainer: document.getElementById('toastContainer')
  };

  function getCurrency() {
    return Storage.CURRENCIES[state.currency] || Storage.CURRENCIES.EGP;
  }

  function formatAmount(num) {
    const val = Number(num) || 0;
    const hasFraction = Math.abs(val - Math.round(val)) > 0.001;
    return val.toLocaleString('en-US', {
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: 2
    });
  }

  function toLocalDateInputValue(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getViewMonthKey() {
    return `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  }

  function getMonthExpenses() {
    const prefix = getViewMonthKey();
    return state.expenses
      .filter((tx) => tx.date.startsWith(prefix))
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }

  function getCategoryById(id) {
    return (
      state.categories.find((c) => c.id === id) || {
        id: 'other',
        name: 'أخرى',
        icon: '📌',
        color: '#64748b'
      }
    );
  }

  function formatArabicDate(isoDate) {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3) return isoDate;
    const [y, m, d] = parts;
    const todayStr = toLocalDateInputValue(new Date());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = toLocalDateInputValue(yesterday);

    if (isoDate === todayStr) return 'اليوم';
    if (isoDate === yesterdayStr) return 'أمس';
    return `${d} ${ARABIC_MONTHS[m - 1]} ${y}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 3200);
  }

  function applyTheme() {
    const isDark = state.theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    els.themeIconSun.classList.toggle('hidden', !isDark);
    els.themeIconMoon.classList.toggle('hidden', isDark);
  }

  function renderHeader() {
    els.currentMonthLabel.textContent = `${ARABIC_MONTHS[viewMonth]} ${viewYear}`;
    const curr = getCurrency();
    els.currencyBtns.forEach((btn) => {
      const isActive = btn.dataset.currency === state.currency;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    els.formCurrencyLabel.textContent = curr.symbol;
    document.querySelectorAll('.modal-currency-unit').forEach((el) => {
      el.textContent = curr.symbol;
    });
  }

  function renderCategoryPillGrid({
    container,
    items,
    selectedId,
    addLabel,
    onSelect,
    onAdd
  }) {
    container.innerHTML = '';
    items.forEach((item) => {
      const isSelected = item.id === selectedId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `category-pill ${isSelected ? 'selected' : ''}`;
      btn.style.setProperty('--cat-color', item.color);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(isSelected));
      btn.innerHTML = `
        <span class="category-pill-icon">${item.icon}</span>
        <span class="category-pill-name">${escapeHtml(item.name)}</span>
      `;
      btn.addEventListener('click', () => onSelect(item.id));
      container.appendChild(btn);
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'category-pill add-new';
    addBtn.innerHTML = `
      <span class="category-pill-icon">＋</span>
      <span class="category-pill-name">${addLabel}</span>
    `;
    addBtn.addEventListener('click', onAdd);
    container.appendChild(addBtn);
  }

  function renderCategoryGrid() {
    if (!state.categories.some((c) => c.id === selectedCategoryId)) {
      selectedCategoryId = state.categories[0]?.id || '';
    }

    renderCategoryPillGrid({
      container: els.categoryGrid,
      items: state.categories,
      selectedId: selectedCategoryId,
      addLabel: 'قسم جديد',
      onSelect: (id) => {
        selectedCategoryId = id;
        renderCategoryGrid();
      },
      onAdd: () => openCategoryManager('expense')
    });

    // تحديث فلتر الأقسام في سجل المصروفات
    const prevFilter = els.filterCategorySelect.value;
    els.filterCategorySelect.innerHTML = '<option value="all">كل الأقسام</option>';
    state.categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `${cat.icon} ${cat.name}`;
      els.filterCategorySelect.appendChild(opt);
    });
    if ([...els.filterCategorySelect.options].some((o) => o.value === prevFilter)) {
      els.filterCategorySelect.value = prevFilter;
    }
  }

  function renderSummaryAndAlert(monthExpenses) {
    const curr = getCurrency();
    const total = monthExpenses.reduce((sum, tx) => sum + tx.amount, 0);
    const count = monthExpenses.length;

    els.monthlyTotalValue.innerHTML = `${formatAmount(total)} <span class="currency-unit">${curr.symbol}</span>`;
    els.txCountBadge.textContent = count === 1 ? 'مصروف واحد' : `${count} مصروف`;

    const isCurrentMonth = viewYear === now.getFullYear() && viewMonth === now.getMonth();
    const daysElapsed = isCurrentMonth
      ? Math.max(1, now.getDate())
      : new Date(viewYear, viewMonth + 1, 0).getDate();
    const dailyAvg = total / daysElapsed;
    els.dailyAvgText.textContent = `متوسط يومي: ${formatAmount(dailyAvg)} ${curr.symbol}`;

    // حساب حالة الميزانية
    const budget = state.monthlyBudget;
    const threshold = state.alertThreshold;
    els.budgetAlertBanner.className = 'alert-banner hidden';
    els.budgetAlertBanner.removeAttribute('role');
    els.budgetAlertBanner.innerHTML = '';

    if (budget > 0) {
      const remaining = budget - total;
      const rawPct = (total / budget) * 100;
      const clampedPct = Math.min(100, rawPct);

      els.budgetProgressFill.style.width = `${clampedPct.toFixed(1)}%`;
      els.budgetProgressFill.classList.remove('warning', 'danger');
      els.budgetPercentLabel.textContent = `${Math.round(rawPct)}% مستهلك`;
      els.budgetCapLabel.textContent = `الحد: ${formatAmount(budget)} ${curr.symbol}`;

      if (remaining >= 0) {
        els.budgetRemainingValue.innerHTML = `متبقي ${formatAmount(remaining)} <span class="currency-unit">${curr.symbol}</span>`;
      } else {
        els.budgetRemainingValue.innerHTML = `<span style="color:var(--danger)">زيادة ${formatAmount(Math.abs(remaining))}</span> <span class="currency-unit">${curr.symbol}</span>`;
      }

      if (rawPct >= 100) {
        els.budgetProgressFill.classList.add('danger');
        els.budgetAlertBanner.className = 'alert-banner danger';
        els.budgetAlertBanner.setAttribute('role', 'alert');
        els.budgetAlertBanner.innerHTML = `
          <div class="alert-banner-content">
            <div class="alert-icon" aria-hidden="true">🚨</div>
            <div>
              <strong>تنبيه: تجاوزت الميزانية الشهرية!</strong>
              <p>وصل إنفاقك إلى ${Math.round(rawPct)}% من الميزانية (بزيادة ${formatAmount(Math.abs(remaining))} ${curr.symbol} عن الحد المحدد).</p>
            </div>
          </div>
          <button type="button" class="btn btn-soft" id="bannerBudgetAdjustBtn">مراجعة الميزانية</button>
        `;
      } else if (rawPct >= threshold) {
        els.budgetProgressFill.classList.add('warning');
        els.budgetAlertBanner.className = 'alert-banner warning';
        els.budgetAlertBanner.setAttribute('role', 'alert');
        els.budgetAlertBanner.innerHTML = `
          <div class="alert-banner-content">
            <div class="alert-icon" aria-hidden="true">⚠️</div>
            <div>
              <strong>تنبيه: اقتربت من حد الميزانية (${Math.round(rawPct)}%)</strong>
              <p>متبقي لك ${formatAmount(remaining)} ${curr.symbol} فقط حتى نهاية ${ARABIC_MONTHS[viewMonth]}.</p>
            </div>
          </div>
          <button type="button" class="btn btn-soft" id="bannerBudgetAdjustBtn">تعديل الحد</button>
        `;
      }

      const adjustBtn = document.getElementById('bannerBudgetAdjustBtn');
      if (adjustBtn) {
        adjustBtn.addEventListener('click', openBudgetModal);
      }
    } else {
      els.budgetRemainingValue.textContent = 'غير محددة';
      els.budgetProgressFill.style.width = '0%';
      els.budgetProgressFill.classList.remove('warning', 'danger');
      els.budgetPercentLabel.textContent = 'اضبط ميزانية لتفعيل التنبيهات';
      els.budgetCapLabel.textContent = 'الحد: غير محدد';
    }

    // أعلى قسم إنفاقاً
    const totalsByCat = aggregateByCategory(monthExpenses, total);
    if (totalsByCat.length > 0) {
      const top = totalsByCat[0];
      els.topCatDot.style.background = top.category.color;
      els.topCategoryName.textContent = `${top.category.icon} ${top.category.name}`;
      els.topCategoryDetail.textContent = `${formatAmount(top.total)} ${curr.symbol} (${top.percent.toFixed(1)}% من الشهر)`;
    } else {
      els.topCatDot.style.background = 'var(--border-strong)';
      els.topCategoryName.textContent = 'لا توجد بيانات بعد';
      els.topCategoryDetail.textContent = 'سجّل أول مصروف لتظهر الإحصائيات';
    }

    return { total, totalsByCat };
  }

  function aggregateByCategory(monthExpenses, total) {
    const map = new Map();
    monthExpenses.forEach((tx) => {
      map.set(tx.categoryId, (map.get(tx.categoryId) || 0) + tx.amount);
    });

    const result = [];
    map.forEach((catTotal, catId) => {
      result.push({
        category: getCategoryById(catId),
        total: catTotal,
        percent: total > 0 ? (catTotal / total) * 100 : 0
      });
    });

    result.sort((a, b) => b.total - a.total);
    return result;
  }

  function renderCharts(monthExpenses, total, totalsByCat) {
    const curr = getCurrency();

    if (activeChartTab === 'categories') {
      els.chartSubtitle.textContent = `توزيع مصروفات ${ARABIC_MONTHS[viewMonth]} حسب القسم`;
      els.chartCategoriesView.classList.remove('hidden');
      els.chartDailyView.classList.add('hidden');

      if (monthExpenses.length === 0 || total <= 0) {
        els.chartEmptyState.classList.remove('hidden');
        els.donutContainer.classList.add('hidden');
      } else {
        els.chartEmptyState.classList.add('hidden');
        els.donutContainer.classList.remove('hidden');
        Charts.renderDonutChart(
          els.donutSvgWrap,
          els.categoryBreakdownList,
          totalsByCat,
          total,
          curr.symbol,
          formatAmount,
          'إجمالي الشهر',
          (item) => openAdjustModal('expense_category', item.category.id),
          (item) => openCategoryDetails(item.category.id)
        );
      }
    } else {
      els.chartSubtitle.textContent = `الإنفاق اليومي خلال ${ARABIC_MONTHS[viewMonth]} ${viewYear}`;
      els.chartCategoriesView.classList.add('hidden');
      els.chartDailyView.classList.remove('hidden');

      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const dailyTotals = new Array(daysInMonth).fill(0);
      monthExpenses.forEach((tx) => {
        const day = Number(tx.date.split('-')[2]);
        if (day >= 1 && day <= daysInMonth) {
          dailyTotals[day - 1] += tx.amount;
        }
      });

      Charts.renderDailyChart(
        els.dailyChartWrap,
        dailyTotals,
        daysInMonth,
        curr.symbol,
        formatAmount
      );
    }
  }

  function renderTransactions(monthExpenses) {
    const curr = getCurrency();
    const query = els.searchTxInput.value.trim().toLowerCase();
    const catFilter = els.filterCategorySelect.value;

    const filtered = monthExpenses.filter((tx) => {
      if (catFilter !== 'all' && tx.categoryId !== catFilter) return false;
      if (!query) return true;
      const cat = getCategoryById(tx.categoryId);
      const haystack = `${cat.name} ${tx.note} ${tx.details || ''} ${tx.amount}`.toLowerCase();
      return haystack.includes(query);
    });

    const filteredTotal = filtered.reduce((s, tx) => s + tx.amount, 0);
    els.transactionsSummaryText.textContent =
      filtered.length > 0
        ? `عرض ${filtered.length} مصروف بإجمالي ${formatAmount(filteredTotal)} ${curr.symbol}`
        : `لا توجد مصروفات مطابقة في ${ARABIC_MONTHS[viewMonth]}`;

    els.transactionsList.innerHTML = '';
    if (filtered.length === 0) {
      els.transactionsList.innerHTML = `
        <div class="empty-state" style="padding: 26px 12px;">
          <p>${monthExpenses.length === 0 ? 'لم تسجل أي مصروفات في هذا الشهر بعد.' : 'لا توجد نتائج تطابق بحثك.'}</p>
        </div>
      `;
      return;
    }

    filtered.forEach((tx) => {
      const cat = getCategoryById(tx.categoryId);
      const row = document.createElement('div');
      row.className = 'tx-row clickable';
      const titleText = tx.note ? escapeHtml(tx.note) : escapeHtml(cat.name);
      row.innerHTML = `
        <div class="tx-main">
          <div class="tx-icon" style="background:${cat.color}22">${cat.icon}</div>
          <div class="tx-info">
            <div class="tx-title">
              <span>${titleText}</span>
              <span class="tx-cat-tag" style="background:${cat.color}1c;color:${cat.color}">${escapeHtml(cat.name)}</span>
            </div>
            ${tx.details ? `<div class="tx-date" style="color:var(--text-secondary)">${escapeHtml(tx.details)}</div>` : ''}
            <div class="tx-date">التاريخ: ${formatArabicDate(tx.date)} · أُضيف: ${formatFullTimestamp(tx.createdAt)}</div>
          </div>
        </div>
        <div class="tx-side">
          <span class="tx-amount">${formatAmount(tx.amount)} ${curr.symbol}</span>
          <div class="tx-actions">
            <button type="button" class="tx-action-btn details" title="عرض التفاصيل" aria-label="عرض تفاصيل المصروف">التفاصيل</button>
            <button type="button" class="tx-action-btn edit" title="تعديل" aria-label="تعديل المصروف">✎</button>
            <button type="button" class="tx-action-btn delete" title="حذف" aria-label="حذف المصروف">🗑</button>
          </div>
        </div>
      `;

      row.addEventListener('click', () => openExpenseDetails(tx));
      row.querySelector('.details').addEventListener('click', (e) => {
        e.stopPropagation();
        openExpenseDetails(tx);
      });
      row.querySelector('.edit').addEventListener('click', (e) => {
        e.stopPropagation();
        startEditExpense(tx);
      });
      row.querySelector('.delete').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteExpense(tx.id);
      });
      els.transactionsList.appendChild(row);
    });
  }

  function formatFullArabicDate(isoDate) {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3) return isoDate;
    const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const weekdays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    return `${weekdays[dObj.getDay()]}، ${parts[2]} ${ARABIC_MONTHS[parts[1] - 1]} ${parts[0]}`;
  }

  function formatTimestamp(ts) {
    if (!ts) return 'غير مسجل';
    const d = new Date(ts);
    const h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const period = h >= 12 ? 'م' : 'ص';
    const h12 = h % 12 || 12;
    return `${h12}:${m} ${period}`;
  }

  function formatFullTimestamp(ts) {
    if (!ts) return 'غير مسجل';
    const d = new Date(ts);
    const datePart = `${d.getDate()} ${ARABIC_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    return `${datePart} · ${formatTimestamp(ts)}`;
  }

  function openCategoryDetails(catId) {
    activeDetailCategoryId = catId;
    const curr = getCurrency();
    const cat = getCategoryById(catId);
    const monthCatExpenses = getMonthExpenses().filter((tx) => tx.categoryId === catId);
    const total = monthCatExpenses.reduce((s, tx) => s + tx.amount, 0);

    els.categoryDetailsTitle.textContent = `تفاصيل عمليات قسم "${cat.name}"`;
    els.categoryDetailsBody.innerHTML = `
      <div class="details-hero">
        <div class="tx-main">
          <div class="tx-icon" style="background:${cat.color}22">${cat.icon}</div>
          <div>
            <div style="font-weight:800;font-size:1.02rem">${escapeHtml(cat.name)}</div>
            <div class="tx-date">${ARABIC_MONTHS[viewMonth]} ${viewYear} · ${monthCatExpenses.length} عملية</div>
          </div>
        </div>
        <div class="details-hero-amount">${formatAmount(total)} <span class="currency-unit">${curr.symbol}</span></div>
      </div>

      <div>
        <span class="field-label">جميع العمليات داخل القسم</span>
        <div class="cat-tx-list" id="catDetailsTxContainer">
          ${monthCatExpenses.length === 0 ? '<p style="margin:6px 0;font-size:0.86rem;color:var(--text-muted)">لا توجد عمليات مسجلة في هذا القسم خلال هذا الشهر.</p>' : ''}
        </div>
      </div>
    `;

    const listEl = document.getElementById('catDetailsTxContainer');
    monthCatExpenses.forEach((tx) => {
      const card = document.createElement('div');
      card.className = 'cat-tx-card';
      card.innerHTML = `
        <div class="cat-tx-top">
          <span class="cat-tx-reason">${tx.note ? escapeHtml(tx.note) : `مصروف ${escapeHtml(cat.name)} (بدون سبب محدد)`}</span>
          <strong style="font-size:0.98rem;font-variant-numeric:tabular-nums">${formatAmount(tx.amount)} ${curr.symbol}</strong>
        </div>
        ${tx.details ? `<div class="cat-tx-extra">${escapeHtml(tx.details)}</div>` : ''}
        <div class="cat-tx-meta">
          <span>تاريخ المصروف: ${formatFullArabicDate(tx.date)}</span>
          <span>تاريخ الإضافة: ${formatFullTimestamp(tx.createdAt)}</span>
        </div>
        <div class="tx-actions" style="justify-content:flex-end">
          <button type="button" class="tx-action-btn edit" title="تعديل" aria-label="تعديل العملية">✎</button>
          <button type="button" class="tx-action-btn delete" title="حذف" aria-label="حذف العملية">🗑</button>
        </div>
      `;

      card.querySelector('.edit').addEventListener('click', () => {
        closeModal('categoryDetailsModal');
        startEditExpense(tx);
      });
      card.querySelector('.delete').addEventListener('click', () => {
        deleteExpense(tx.id);
        openCategoryDetails(catId);
      });
      listEl.appendChild(card);
    });

    els.categoryDetailsModal.classList.remove('hidden');
  }

  function openExpenseDetails(tx) {
    activeDetailExpenseId = tx.id;
    const curr = getCurrency();
    const cat = getCategoryById(tx.categoryId);
    const txMonthPrefix = tx.date.slice(0, 7);
    const monthTotal = state.expenses
      .filter((e) => e.date.startsWith(txMonthPrefix))
      .reduce((s, e) => s + e.amount, 0);
    const catMonthTotal = state.expenses
      .filter((e) => e.date.startsWith(txMonthPrefix) && e.categoryId === tx.categoryId)
      .reduce((s, e) => s + e.amount, 0);
    const monthPct = monthTotal > 0 ? ((tx.amount / monthTotal) * 100).toFixed(1) : '0.0';
    const catPct = catMonthTotal > 0 ? ((tx.amount / catMonthTotal) * 100).toFixed(1) : '0.0';

    els.expenseDetailsBody.innerHTML = `
      <div class="details-hero">
        <div class="tx-main">
          <div class="tx-icon" style="background:${cat.color}22">${cat.icon}</div>
          <div>
            <div style="font-weight:800;font-size:1rem">${escapeHtml(cat.name)}</div>
            <div class="tx-date">${formatFullArabicDate(tx.date)}</div>
          </div>
        </div>
        <div class="details-hero-amount">${formatAmount(tx.amount)} <span class="currency-unit">${curr.symbol}</span></div>
      </div>

      <div class="details-grid">
        <div class="details-item full">
          <span>سبب المصروف</span>
          <strong>${tx.note ? escapeHtml(tx.note) : 'لم يُحدد سبب'}</strong>
        </div>
        ${
          tx.details
            ? `<div class="details-item full">
                <span>تفاصيل إضافية</span>
                <strong>${escapeHtml(tx.details)}</strong>
              </div>`
            : ''
        }
        <div class="details-item">
          <span>تاريخ المصروف</span>
          <strong>${formatFullArabicDate(tx.date)}</strong>
        </div>
        <div class="details-item">
          <span>تاريخ ووقت الإضافة</span>
          <strong>${formatFullTimestamp(tx.createdAt)}</strong>
        </div>
        <div class="details-item">
          <span>النسبة من مصاريف الشهر</span>
          <strong>${monthPct}% (من ${formatAmount(monthTotal)} ${curr.symbol})</strong>
        </div>
        <div class="details-item">
          <span>النسبة من قسم ${escapeHtml(cat.name)}</span>
          <strong>${catPct}% (من ${formatAmount(catMonthTotal)} ${curr.symbol})</strong>
        </div>
      </div>
    `;

    els.expenseDetailsModal.classList.remove('hidden');
  }

  function renderAll() {
    applyTheme();
    renderHeader();
    renderCategoryGrid();
    const monthExpenses = getMonthExpenses();
    const { total, totalsByCat } = renderSummaryAndAlert(monthExpenses);
    renderCharts(monthExpenses, total, totalsByCat);
    renderTransactions(monthExpenses);
    renderGeneralView(monthExpenses);
    renderSavingsView();
    renderDebtsView();
  }

  /* ================= منطق الوضع المالي العام ================= */

  const GENERAL_OP_META = {
    fund: { label: '＋ إضافة للرئيسية', icon: '💼', color: '#0284c7', sign: 1 },
    to_budget: { label: '− خصم لميزانية المصاريف', icon: '🧾', color: '#d97706', sign: -1 },
    from_budget: { label: '＋ إرجاع من الميزانية', icon: '↩️', color: '#059669', sign: 1 },
    to_investment: { label: '− خصم للاستثمار والادخار', icon: '📈', color: '#7c3aed', sign: -1 },
    from_investment: { label: '＋ عائد من الاستثمار', icon: '🏦', color: '#059669', sign: 1 },
    loan_received: { label: '＋ استلام نقدي من دين', icon: '🤝', color: '#0284c7', sign: 1 },
    pay_debt: { label: '− سداد دين خارجي', icon: '💳', color: '#dc2626', sign: -1 }
  };

  function getIncomeSourceById(id) {
    return (
      state.incomeSources.find((s) => s.id === id) ||
      state.incomeSources[0] || {
        id: 'inc_other',
        name: 'دخل',
        icon: '💼',
        color: '#0f766e'
      }
    );
  }

  function getGeneralBalance() {
    let bal = 0;
    state.generalTransactions.forEach((tx) => {
      const meta = GENERAL_OP_META[tx.type];
      if (!meta) return;
      bal += meta.sign * tx.amount;
    });
    return Math.round(bal * 100) / 100;
  }

  function getGeneralMetrics() {
    let totalFunded = 0;
    state.generalTransactions.forEach((tx) => {
      if (tx.type === 'fund') totalFunded += tx.amount;
    });
    const balance = getGeneralBalance();
    const savingsTotal = getSavingsMetrics().totalBalance;
    const debtsRemaining = getDebtsMetrics().totalRemaining;
    const combinedAssets = Math.round((balance + savingsTotal) * 100) / 100;
    const netWorth = Math.round((combinedAssets - debtsRemaining) * 100) / 100;
    return {
      balance,
      totalFunded: Math.round(totalFunded * 100) / 100,
      savingsTotal,
      debtsRemaining,
      combinedAssets,
      netWorth
    };
  }

  function recordGeneralTransaction(type, amount, note, date, linkedId = '', incomeSourceId = '') {
    const id = `gtx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.generalTransactions.push({
      id,
      type,
      amount: Math.round(amount * 100) / 100,
      incomeSourceId: type === 'fund' ? (incomeSourceId || state.incomeSources[0]?.id || '') : '',
      note: (note || '').trim(),
      date: date || toLocalDateInputValue(new Date()),
      linkedId,
      createdAt: Date.now()
    });
    return id;
  }

  function renderIncomeSourceGrid() {
    if (!state.incomeSources.some((s) => s.id === selectedIncomeSourceId)) {
      selectedIncomeSourceId = state.incomeSources[0]?.id || '';
    }
    renderCategoryPillGrid({
      container: els.incomeSourceGrid,
      items: state.incomeSources,
      selectedId: selectedIncomeSourceId,
      addLabel: 'مصدر جديد',
      onSelect: (id) => {
        selectedIncomeSourceId = id;
        renderIncomeSourceGrid();
      },
      onAdd: () => openCategoryManager('income')
    });
  }

  function setGeneralOperation(op) {
    generalOp = ['fund', 'to_budget', 'to_investment'].includes(op) ? op : 'fund';
    els.generalOpBtns.forEach((btn) => {
      const isMatch = btn.dataset.genOp === generalOp;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    els.generalIncomeSourceGroup.classList.toggle('hidden', generalOp !== 'fund');
    els.generalTargetPotGroup.classList.toggle('hidden', generalOp !== 'to_investment');
    els.generalFormError.classList.add('hidden');

    const submitSpan = els.submitGeneralBtn.querySelector('span');
    if (generalOp === 'fund') submitSpan.textContent = 'إضافة للميزانية الرئيسية';
    else if (generalOp === 'to_budget') submitSpan.textContent = 'تحويل لميزانية المصاريف (خصم من الرئيسي)';
    else submitSpan.textContent = 'تحويل للاستثمار والادخار (خصم من الرئيسي)';
  }

  function resetGeneralForm() {
    els.generalAmountInput.value = '';
    els.generalNoteInput.value = '';
    els.generalDateInput.value = toLocalDateInputValue(new Date());
    els.generalFormError.classList.add('hidden');
  }

  function renderGeneralView(monthExpenses) {
    const curr = getCurrency();
    const gMetrics = getGeneralMetrics();
    const monthSpent = monthExpenses.reduce((s, tx) => s + tx.amount, 0);

    els.navGeneralBadge.textContent = `${formatAmount(gMetrics.balance)} ${curr.symbol}`;
    els.generalFormCurrencyLabel.textContent = curr.symbol;

    const txCount = state.generalTransactions.length;
    els.generalTxCountBadge.textContent = txCount === 1 ? 'حركة واحدة' : `${txCount} حركة`;
    els.generalBalanceValue.innerHTML = `${formatAmount(gMetrics.balance)} <span class="currency-unit">${curr.symbol}</span>`;
    els.generalFundedSub.textContent = `إجمالي ما أُضيف للرئيسية: ${formatAmount(gMetrics.totalFunded)} ${curr.symbol}`;

    els.generalBudgetAllocatedValue.innerHTML = `${formatAmount(state.monthlyBudget)} <span class="currency-unit">${curr.symbol}</span>`;
    els.generalBudgetSub.textContent = `المصروفات هذا الشهر: ${formatAmount(monthSpent)} ${curr.symbol}`;

    els.generalSavingsValue.innerHTML = `${formatAmount(gMetrics.savingsTotal)} <span class="currency-unit">${curr.symbol}</span>`;
    els.generalCombinedAssetsSub.textContent = `إجمالي الرئيسي + الاستثمار: ${formatAmount(gMetrics.combinedAssets)} ${curr.symbol}`;

    els.generalDebtsValue.innerHTML = `${formatAmount(gMetrics.debtsRemaining)} <span class="currency-unit">${curr.symbol}</span>`;
    els.generalNetWorthSub.innerHTML = `صافي الوضع المالي: <strong style="color:${gMetrics.netWorth >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatAmount(gMetrics.netWorth)} ${curr.symbol}</strong>`;

    renderIncomeSourceGrid();

    // تعبئة قائمة الأوعية في نموذج الوضع العام
    const prevPot = els.generalPotSelect.value;
    els.generalPotSelect.innerHTML = '';
    state.savingsPots.forEach((pot) => {
      const opt = document.createElement('option');
      opt.value = pot.id;
      opt.textContent = `${pot.icon} ${pot.name} (${formatAmount(getPotBalance(pot.id))} ${curr.symbol})`;
      els.generalPotSelect.appendChild(opt);
    });
    if ([...els.generalPotSelect.options].some((o) => o.value === prevPot)) {
      els.generalPotSelect.value = prevPot;
    }

    // رسم بياني لتوزيع الوضع المالي العام
    const distItems = [
      {
        category: { id: 'gen_main', name: 'المتاح في الميزانية الرئيسية', icon: '💼', color: '#0284c7' },
        total: Math.max(0, gMetrics.balance)
      },
      {
        category: { id: 'gen_budget', name: 'ميزانية المصروفات الشهرية', icon: '🧾', color: '#d97706' },
        total: Math.max(0, state.monthlyBudget)
      },
      {
        category: { id: 'gen_invest', name: 'الادخار والاستثمار', icon: '📈', color: '#059669' },
        total: Math.max(0, gMetrics.savingsTotal)
      },
      {
        category: { id: 'gen_debts', name: 'الديون الخارجية المتبقية', icon: '💳', color: '#dc2626' },
        total: Math.max(0, gMetrics.debtsRemaining)
      }
    ].filter((i) => i.total > 0);

    const distTotal = distItems.reduce((s, i) => s + i.total, 0);
    if (distTotal <= 0) {
      els.generalChartEmpty.classList.remove('hidden');
      els.generalDonutContainer.classList.add('hidden');
    } else {
      els.generalChartEmpty.classList.add('hidden');
      els.generalDonutContainer.classList.remove('hidden');
      const withPct = distItems.map((i) => ({ ...i, percent: (i.total / distTotal) * 100 }));
      Charts.renderDonutChart(
        els.generalDonutSvgWrap,
        els.generalBreakdownList,
        withPct,
        distTotal,
        curr.symbol,
        formatAmount,
        'الوضع العام'
      );
    }

    renderGeneralHistory(curr);
  }

  function renderGeneralHistory(curr) {
    const typeFilter = els.filterGeneralTypeSelect.value;
    const filtered = state.generalTransactions
      .filter((tx) => typeFilter === 'all' || tx.type === typeFilter)
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

    els.generalHistorySummary.textContent =
      filtered.length > 0
        ? `عرض ${filtered.length} حركة في الوضع المالي العام`
        : 'لا توجد حركات مسجلة في الوضع المالي العام';

    els.generalTransactionsList.innerHTML = '';
    if (filtered.length === 0) {
      els.generalTransactionsList.innerHTML = `
        <div class="empty-state" style="padding: 24px 12px;">
          <p>لم تسجل حركات في الوضع المالي العام بعد.</p>
        </div>
      `;
      return;
    }

    filtered.forEach((tx) => {
      const meta = GENERAL_OP_META[tx.type] || GENERAL_OP_META.fund;
      const isPositive = meta.sign > 0;
      const source = tx.type === 'fund' ? getIncomeSourceById(tx.incomeSourceId) : null;
      const titleText = tx.note ? escapeHtml(tx.note) : source ? escapeHtml(source.name) : meta.label;

      const row = document.createElement('div');
      row.className = 'tx-row';
      row.innerHTML = `
        <div class="tx-main">
          <div class="tx-icon" style="background:${(source ? source.color : meta.color)}22">${source ? source.icon : meta.icon}</div>
          <div class="tx-info">
            <div class="tx-title">
              <span>${titleText}</span>
              <span class="tx-cat-tag" style="background:${meta.color}1c;color:${meta.color}">${meta.label}</span>
              ${source ? `<span class="tx-cat-tag" style="background:${source.color}1c;color:${source.color}">${source.icon} ${escapeHtml(source.name)}</span>` : ''}
            </div>
            <div class="tx-date">${formatArabicDate(tx.date)}</div>
          </div>
        </div>
        <div class="tx-side">
          <span class="tx-amount ${isPositive ? 'deposit' : 'withdraw'}">${isPositive ? '+' : '-'}${formatAmount(tx.amount)} ${curr.symbol}</span>
          ${
            tx.type === 'fund'
              ? '<div class="tx-actions"><button type="button" class="tx-action-btn delete" title="حذف الإيداع" aria-label="حذف الإيداع">🗑</button></div>'
              : ''
          }
        </div>
      `;

      const delBtn = row.querySelector('.delete');
      if (delBtn) {
        delBtn.addEventListener('click', () => deleteGeneralTransaction(tx));
      }
      els.generalTransactionsList.appendChild(row);
    });
  }

  function deleteGeneralTransaction(tx) {
    if (tx.type !== 'fund') return;
    if (getGeneralBalance() - tx.amount < -0.001) {
      showToast('لا يمكن حذف هذا الإيداع لأن جزءاً منه تم تخصيصه بالفعل', 'warning');
      return;
    }
    state.generalTransactions = state.generalTransactions.filter((t) => t.id !== tx.id);
    Storage.saveState(state);
    renderAll();
    showToast('تم حذف الإيداع من الوضع المالي العام');
  }

  function handleGeneralSubmit(e) {
    e.preventDefault();
    const curr = getCurrency();
    const rawAmount = parseFloat(els.generalAmountInput.value);
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      els.generalFormError.textContent = 'يرجى إدخال مبلغ صحيح أكبر من صفر.';
      els.generalFormError.classList.remove('hidden');
      els.generalAmountInput.focus();
      return;
    }

    const amount = Math.round(rawAmount * 100) / 100;
    const dateVal = els.generalDateInput.value || toLocalDateInputValue(new Date());
    const note = els.generalNoteInput.value.trim();
    const mainAvailable = getGeneralBalance();

    if (generalOp !== 'fund' && amount > mainAvailable) {
      els.generalFormError.textContent = `الرصيد المتاح في الميزانية الرئيسية هو ${formatAmount(mainAvailable)} ${curr.symbol} فقط.`;
      els.generalFormError.classList.remove('hidden');
      els.generalAmountInput.focus();
      return;
    }

    if (generalOp === 'fund') {
      const src = getIncomeSourceById(selectedIncomeSourceId);
      recordGeneralTransaction('fund', amount, note || src.name, dateVal, '', src.id);
      showToast(`تمت إضافة ${formatAmount(amount)} ${curr.symbol} (${src.name}) للميزانية الرئيسية`, 'success');
    } else if (generalOp === 'to_budget') {
      state.monthlyBudget = Math.round((state.monthlyBudget + amount) * 100) / 100;
      recordGeneralTransaction('to_budget', amount, note || 'إضافة لميزانية المصروفات', dateVal);
      showToast(`تم تحويل ${formatAmount(amount)} ${curr.symbol} لميزانية المصروفات`, 'success');
    } else if (generalOp === 'to_investment') {
      const potId = els.generalPotSelect.value || state.savingsPots[0]?.id;
      const pot = getPotById(potId);
      const stxId = `stx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      state.savingsTransactions.push({
        id: stxId,
        potId,
        type: 'deposit',
        amount,
        note: note || `تحويل من الميزانية الرئيسية`,
        date: dateVal,
        createdAt: Date.now()
      });
      recordGeneralTransaction('to_investment', amount, note || `إضافة إلى ${pot.name}`, dateVal, stxId);
      selectedPotId = potId;
      showToast(`تم تحويل ${formatAmount(amount)} ${curr.symbol} إلى "${pot.name}"`, 'success');
    }

    Storage.saveState(state);
    resetGeneralForm();
    renderAll();
    els.generalAmountInput.focus();
  }

  /* ================= منطق الادخار والاستثمار ================= */

  function getPotById(potId) {
    return (
      state.savingsPots.find((p) => p.id === potId) ||
      state.savingsPots[0] || {
        id: 'pot_default',
        name: 'ادخار',
        kind: 'savings',
        icon: '🏦',
        color: '#059669',
        goal: 0
      }
    );
  }

  function getPotBalance(potId) {
    let bal = 0;
    state.savingsTransactions.forEach((tx) => {
      if (tx.potId !== potId) return;
      bal += tx.type === 'deposit' ? tx.amount : -tx.amount;
    });
    return Math.round(bal * 100) / 100;
  }

  function getSavingsMetrics() {
    let totalBalance = 0;
    let totalSavingsKind = 0;
    let totalInvestmentKind = 0;
    let totalDeposits = 0;
    let totalWithdrawals = 0;

    state.savingsTransactions.forEach((tx) => {
      if (tx.type === 'deposit') totalDeposits += tx.amount;
      else totalWithdrawals += tx.amount;
    });

    const potItems = state.savingsPots.map((pot) => {
      const balance = getPotBalance(pot.id);
      totalBalance += balance;
      if (pot.kind === 'investment') totalInvestmentKind += balance;
      else totalSavingsKind += balance;
      return { pot, balance };
    });

    return {
      totalBalance: Math.round(totalBalance * 100) / 100,
      totalSavingsKind: Math.round(totalSavingsKind * 100) / 100,
      totalInvestmentKind: Math.round(totalInvestmentKind * 100) / 100,
      totalDeposits: Math.round(totalDeposits * 100) / 100,
      totalWithdrawals: Math.round(totalWithdrawals * 100) / 100,
      potItems
    };
  }

  function setActiveMainView(view) {
    activeMainView = ['expenses', 'general', 'savings', 'debts'].includes(view) ? view : 'expenses';
    els.expensesView.classList.toggle('hidden', activeMainView !== 'expenses');
    els.generalView.classList.toggle('hidden', activeMainView !== 'general');
    els.savingsView.classList.toggle('hidden', activeMainView !== 'savings');
    els.debtsView.classList.toggle('hidden', activeMainView !== 'debts');
    els.mainNavTabs.forEach((tab) => {
      const isMatch = tab.dataset.mainView === activeMainView;
      tab.classList.toggle('active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
  }

  /* ================= منطق الديون الخارجية ================= */

  function getDebtCategoryById(id) {
    return (
      state.debtCategories.find((c) => c.id === id) ||
      state.debtCategories[0] || {
        id: 'debt_other',
        name: 'ديون',
        icon: '💳',
        color: '#2563eb'
      }
    );
  }

  function getDebtPaid(debt) {
    const sum = (debt.payments || []).reduce((s, p) => s + p.amount, 0);
    return Math.round(sum * 100) / 100;
  }

  function getDebtRemaining(debt) {
    return Math.max(0, Math.round((debt.totalAmount - getDebtPaid(debt)) * 100) / 100);
  }

  function getDebtsMetrics() {
    let totalOriginal = 0;
    let totalPaid = 0;
    let totalRemaining = 0;
    let activeCount = 0;

    state.debts.forEach((d) => {
      const paid = getDebtPaid(d);
      const rem = getDebtRemaining(d);
      totalOriginal += d.totalAmount;
      totalPaid += Math.min(d.totalAmount, paid);
      totalRemaining += rem;
      if (rem > 0) activeCount += 1;
    });

    return {
      totalOriginal: Math.round(totalOriginal * 100) / 100,
      totalPaid: Math.round(totalPaid * 100) / 100,
      totalRemaining: Math.round(totalRemaining * 100) / 100,
      activeCount
    };
  }

  function setDebtOp(op) {
    debtOp = op === 'pay' ? 'pay' : 'new';
    els.debtOpBtns.forEach((btn) => {
      const isMatch = btn.dataset.debtOp === debtOp;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    els.newDebtForm.classList.toggle('hidden', debtOp !== 'new');
    els.payDebtForm.classList.toggle('hidden', debtOp !== 'pay');
    els.debtFormError.classList.add('hidden');
    els.payDebtFormError.classList.add('hidden');
  }

  function resetDebtForms() {
    const todayStr = toLocalDateInputValue(new Date());
    els.debtTitleInput.value = '';
    els.debtAmountInput.value = '';
    els.debtDateInput.value = todayStr;
    els.debtDueDateInput.value = '';
    els.debtNoteInput.value = '';
    els.debtAddToMainCheck.checked = false;
    els.debtFormError.classList.add('hidden');

    els.payDebtAmountInput.value = '';
    els.payDebtNoteInput.value = '';
    els.payDebtDateInput.value = todayStr;
    els.payDebtFormError.classList.add('hidden');
  }

  function renderDebtsView() {
    const curr = getCurrency();
    const metrics = getDebtsMetrics();
    const mainBal = getGeneralBalance();

    els.navDebtsBadge.textContent = `${formatAmount(metrics.totalRemaining)} ${curr.symbol}`;
    els.debtFormCurrencyLabel.textContent = curr.symbol;
    els.payDebtCurrencyLabel.textContent = curr.symbol;

    els.debtsActiveCountBadge.textContent =
      metrics.activeCount === 1 ? 'دين واحد نشط' : `${metrics.activeCount} ديون نشطة`;
    els.debtsRemainingTotalValue.innerHTML = `${formatAmount(metrics.totalRemaining)} <span class="currency-unit">${curr.symbol}</span>`;
    els.debtsPaidTotalValue.innerHTML = `${formatAmount(metrics.totalPaid)} <span class="currency-unit">${curr.symbol}</span>`;
    els.debtsOriginalTotalSub.textContent = `من أصل ${formatAmount(metrics.totalOriginal)} ${curr.symbol} إجمالي الديون`;
    const paidPct = metrics.totalOriginal > 0 ? Math.round((metrics.totalPaid / metrics.totalOriginal) * 100) : 0;
    els.debtsProgressBadge.textContent = `${paidPct}% مسدد`;

    // تجميع الديون المتبقية حسب القسم
    const catMap = new Map();
    state.debts.forEach((d) => {
      const rem = getDebtRemaining(d);
      if (rem > 0) {
        catMap.set(d.categoryId, (catMap.get(d.categoryId) || 0) + rem);
      }
    });
    const catItems = [];
    catMap.forEach((total, catId) => {
      catItems.push({
        category: getDebtCategoryById(catId),
        total: Math.round(total * 100) / 100,
        percent: metrics.totalRemaining > 0 ? (total / metrics.totalRemaining) * 100 : 0
      });
    });
    catItems.sort((a, b) => b.total - a.total);

    if (catItems.length > 0) {
      const top = catItems[0];
      els.topDebtCatDot.style.background = top.category.color;
      els.topDebtCatName.textContent = `${top.category.icon} ${top.category.name}`;
      els.topDebtCatDetail.textContent = `${formatAmount(top.total)} ${curr.symbol} (${top.percent.toFixed(1)}% من المتبقي)`;
    } else {
      els.topDebtCatDot.style.background = 'var(--border-strong)';
      els.topDebtCatName.textContent = 'لا توجد ديون نشطة';
      els.topDebtCatDetail.textContent = 'سجّل ديونك الخارجية لمتابعة سدادها';
    }

    // شبكة أقسام الديون
    if (!state.debtCategories.some((c) => c.id === selectedDebtCategoryId)) {
      selectedDebtCategoryId = state.debtCategories[0]?.id || '';
    }
    renderCategoryPillGrid({
      container: els.debtCategoryGrid,
      items: state.debtCategories,
      selectedId: selectedDebtCategoryId,
      addLabel: 'قسم جديد',
      onSelect: (id) => {
        selectedDebtCategoryId = id;
        renderDebtsView();
      },
      onAdd: () => openCategoryManager('debt')
    });

    // قائمة الديون النشطة في نموذج السداد
    const activeDebts = state.debts.filter((d) => getDebtRemaining(d) > 0);
    const prevPayDebt = els.payDebtSelect.value;
    els.payDebtSelect.innerHTML = '';
    if (activeDebts.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'لا توجد ديون نشطة للسداد';
      els.payDebtSelect.appendChild(opt);
      els.payDebtRemainingHint.textContent = 'المتبقي للسداد: 0 ' + curr.symbol;
    } else {
      activeDebts.forEach((d) => {
        const rem = getDebtRemaining(d);
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = `${d.title} (متبقي ${formatAmount(rem)} ${curr.symbol})`;
        els.payDebtSelect.appendChild(opt);
      });
      if ([...els.payDebtSelect.options].some((o) => o.value === prevPayDebt)) {
        els.payDebtSelect.value = prevPayDebt;
      }
      const chosen = activeDebts.find((d) => d.id === els.payDebtSelect.value) || activeDebts[0];
      els.payDebtRemainingHint.textContent = `المتبقي للسداد: ${formatAmount(getDebtRemaining(chosen))} ${curr.symbol}`;
    }

    els.debtPaySourceHintText.textContent = `سيُخصم السداد من الميزانية الرئيسية (المتاح: ${formatAmount(mainBal)} ${curr.symbol})`;

    // تحديث فلتر أقسام الديون
    const prevDebtCatFilter = els.filterDebtCategorySelect.value;
    els.filterDebtCategorySelect.innerHTML = '<option value="all">كل الأقسام</option>';
    state.debtCategories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `${cat.icon} ${cat.name}`;
      els.filterDebtCategorySelect.appendChild(opt);
    });
    if ([...els.filterDebtCategorySelect.options].some((o) => o.value === prevDebtCatFilter)) {
      els.filterDebtCategorySelect.value = prevDebtCatFilter;
    }

    // الرسم البياني للديون
    if (catItems.length === 0 || metrics.totalRemaining <= 0) {
      els.debtsChartEmpty.classList.remove('hidden');
      els.debtsDonutContainer.classList.add('hidden');
    } else {
      els.debtsChartEmpty.classList.add('hidden');
      els.debtsDonutContainer.classList.remove('hidden');
      Charts.renderDonutChart(
        els.debtsDonutSvgWrap,
        els.debtsBreakdownList,
        catItems,
        metrics.totalRemaining,
        curr.symbol,
        formatAmount,
        'إجمالي الديون'
      );
    }

    renderDebtsList(curr);
  }

  function renderDebtsList(curr) {
    const catFilter = els.filterDebtCategorySelect.value;
    const statusFilter = els.filterDebtStatusSelect.value;

    const filtered = state.debts
      .filter((d) => {
        if (catFilter !== 'all' && d.categoryId !== catFilter) return false;
        const rem = getDebtRemaining(d);
        if (statusFilter === 'active' && rem <= 0) return false;
        if (statusFilter === 'paid' && rem > 0) return false;
        return true;
      })
      .sort((a, b) => {
        const remA = getDebtRemaining(a);
        const remB = getDebtRemaining(b);
        if ((remA > 0) !== (remB > 0)) return remA > 0 ? -1 : 1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

    els.debtsListSummary.textContent =
      filtered.length > 0
        ? `عرض ${filtered.length} دين — اضغط على أي دين لعرض تفاصيله ودفعاته`
        : 'لا توجد ديون مسجلة مطابقة';

    els.debtsList.innerHTML = '';
    if (filtered.length === 0) {
      els.debtsList.innerHTML = `
        <div class="empty-state" style="padding: 24px 12px;">
          <p>لا توجد ديون خارجية مطابقة حالياً.</p>
        </div>
      `;
      return;
    }

    filtered.forEach((debt) => {
      const cat = getDebtCategoryById(debt.categoryId);
      const paid = getDebtPaid(debt);
      const rem = getDebtRemaining(debt);
      const isPaid = rem <= 0;
      const pct = debt.totalAmount > 0 ? Math.min(100, Math.round((paid / debt.totalAmount) * 100)) : 0;

      const row = document.createElement('div');
      row.className = 'tx-row clickable';
      row.innerHTML = `
        <div class="tx-main" style="flex:1">
          <div class="tx-icon" style="background:${cat.color}22">${cat.icon}</div>
          <div class="tx-info" style="flex:1">
            <div class="tx-title">
              <span>${escapeHtml(debt.title)}</span>
              <span class="tx-cat-tag" style="background:${cat.color}1c;color:${cat.color}">${escapeHtml(cat.name)}</span>
              <span class="tx-cat-tag" style="background:${isPaid ? 'var(--success-soft)' : 'var(--danger-soft)'};color:${isPaid ? 'var(--success)' : 'var(--danger)'}">${isPaid ? 'مسدد بالكامل ✓' : `متبقي ${formatAmount(rem)} ${curr.symbol}`}</span>
            </div>
            <div class="tx-date">تاريخ الدين: ${formatArabicDate(debt.date)}${debt.dueDate ? ` · الاستحقاق: ${formatArabicDate(debt.dueDate)}` : ''}</div>
            <div class="debt-row-progress">
              <div class="budget-progress-bar">
                <div class="budget-progress-fill" style="width:${pct}%;background:${isPaid ? 'var(--success)' : cat.color}"></div>
              </div>
              <span>${pct}% مسدد (${formatAmount(paid)} / ${formatAmount(debt.totalAmount)})</span>
            </div>
          </div>
        </div>
        <div class="tx-side">
          <div class="tx-actions">
            <button type="button" class="tx-action-btn details" title="تفاصيل الدين" aria-label="تفاصيل الدين">التفاصيل</button>
            ${!isPaid ? '<button type="button" class="tx-action-btn pay-quick" title="سداد دفعة" aria-label="سداد دفعة" style="color:var(--success)">💸</button>' : ''}
            <button type="button" class="tx-action-btn delete" title="حذف الدين" aria-label="حذف الدين">🗑</button>
          </div>
        </div>
      `;

      row.addEventListener('click', () => openDebtDetails(debt));
      row.querySelector('.details').addEventListener('click', (e) => {
        e.stopPropagation();
        openDebtDetails(debt);
      });
      const payBtn = row.querySelector('.pay-quick');
      if (payBtn) {
        payBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          setDebtOp('pay');
          els.payDebtSelect.value = debt.id;
          els.payDebtRemainingHint.textContent = `المتبقي للسداد: ${formatAmount(rem)} ${curr.symbol}`;
          els.payDebtAmountInput.focus();
        });
      }
      row.querySelector('.delete').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteDebt(debt);
      });
      els.debtsList.appendChild(row);
    });
  }

  function handleNewDebtSubmit(e) {
    e.preventDefault();
    const curr = getCurrency();
    const title = els.debtTitleInput.value.trim();
    const rawAmount = parseFloat(els.debtAmountInput.value);

    if (!title) {
      els.debtFormError.textContent = 'يرجى كتابة اسم الدين أو الجهة الدائنة.';
      els.debtFormError.classList.remove('hidden');
      els.debtTitleInput.focus();
      return;
    }
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      els.debtFormError.textContent = 'يرجى إدخال مبلغ دين صحيح أكبر من صفر.';
      els.debtFormError.classList.remove('hidden');
      els.debtAmountInput.focus();
      return;
    }

    const totalAmount = Math.round(rawAmount * 100) / 100;
    const dateVal = els.debtDateInput.value || toLocalDateInputValue(new Date());
    const dueDate = els.debtDueDateInput.value || '';
    const note = els.debtNoteInput.value.trim();
    const debtId = `debt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    state.debts.push({
      id: debtId,
      title,
      totalAmount,
      categoryId: selectedDebtCategoryId || state.debtCategories[0].id,
      date: dateVal,
      dueDate,
      note,
      createdAt: Date.now(),
      payments: []
    });

    if (els.debtAddToMainCheck.checked) {
      recordGeneralTransaction('loan_received', totalAmount, `استلام نقدي من دين: ${title}`, dateVal, debtId);
    }

    Storage.saveState(state);
    resetDebtForms();
    renderAll();
    showToast(`تم تسجيل دين "${title}" (${formatAmount(totalAmount)} ${curr.symbol})`, 'success');
  }

  function handlePayDebtSubmit(e) {
    e.preventDefault();
    const curr = getCurrency();
    const debtId = els.payDebtSelect.value;
    const debt = state.debts.find((d) => d.id === debtId);
    if (!debt) {
      els.payDebtFormError.textContent = 'لا يوجد دين محدد للسداد.';
      els.payDebtFormError.classList.remove('hidden');
      return;
    }

    const rawAmount = parseFloat(els.payDebtAmountInput.value);
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      els.payDebtFormError.textContent = 'يرجى إدخال مبلغ سداد صحيح أكبر من صفر.';
      els.payDebtFormError.classList.remove('hidden');
      els.payDebtAmountInput.focus();
      return;
    }

    const amount = Math.round(rawAmount * 100) / 100;
    const remaining = getDebtRemaining(debt);
    if (amount > remaining + 0.001) {
      els.payDebtFormError.textContent = `المبلغ المتبقي لهذا الدين هو ${formatAmount(remaining)} ${curr.symbol} فقط.`;
      els.payDebtFormError.classList.remove('hidden');
      els.payDebtAmountInput.focus();
      return;
    }

    const mainAvailable = getGeneralBalance();
    if (amount > mainAvailable + 0.001) {
      els.payDebtFormError.textContent = `الرصيد المتاح في الميزانية الرئيسية هو ${formatAmount(mainAvailable)} ${curr.symbol} فقط. قم بتغذيتها أولاً من "الوضع المالي العام".`;
      els.payDebtFormError.classList.remove('hidden');
      els.payDebtAmountInput.focus();
      return;
    }

    const dateVal = els.payDebtDateInput.value || toLocalDateInputValue(new Date());
    const note = els.payDebtNoteInput.value.trim();
    const paymentId = `dpay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    debt.payments = debt.payments || [];
    debt.payments.push({
      id: paymentId,
      amount,
      date: dateVal,
      note,
      createdAt: Date.now()
    });

    recordGeneralTransaction('pay_debt', amount, note || `سداد دين: ${debt.title}`, dateVal, paymentId);

    Storage.saveState(state);
    resetDebtForms();
    renderAll();
    showToast(`تم سداد ${formatAmount(amount)} ${curr.symbol} من "${debt.title}"`, 'success');
  }

  function deleteDebtPayment(debt, payment) {
    debt.payments = (debt.payments || []).filter((p) => p.id !== payment.id);
    state.generalTransactions = state.generalTransactions.filter((g) => g.linkedId !== payment.id);
    Storage.saveState(state);
    renderAll();
    if (!els.debtDetailsModal.classList.contains('hidden') && activeDetailDebtId === debt.id) {
      openDebtDetails(debt);
    }
    showToast('تم حذف دفعة السداد وإرجاع المبلغ للميزانية الرئيسية');
  }

  function deleteDebt(debt) {
    const ok = global.confirm(`هل أنت متأكد من حذف دين "${debt.title}"؟`);
    if (!ok) return;
    state.debts = state.debts.filter((d) => d.id !== debt.id);
    if (activeDetailDebtId === debt.id) closeModal('debtDetailsModal');
    Storage.saveState(state);
    renderAll();
    showToast(`تم حذف دين "${debt.title}"`);
  }

  function openDebtDetails(debt) {
    activeDetailDebtId = debt.id;
    const curr = getCurrency();
    const cat = getDebtCategoryById(debt.categoryId);
    const paid = getDebtPaid(debt);
    const rem = getDebtRemaining(debt);
    const isPaid = rem <= 0;
    const pct = debt.totalAmount > 0 ? Math.min(100, Math.round((paid / debt.totalAmount) * 100)) : 0;

    els.detailPayDebtBtn.classList.toggle('hidden', isPaid);

    const payments = (debt.payments || []).slice().sort((a, b) => b.date.localeCompare(a.date));

    els.debtDetailsBody.innerHTML = `
      <div class="details-hero">
        <div class="tx-main">
          <div class="tx-icon" style="background:${cat.color}22">${cat.icon}</div>
          <div>
            <div style="font-weight:800;font-size:1.02rem">${escapeHtml(debt.title)}</div>
            <span class="tx-cat-tag" style="background:${cat.color}1c;color:${cat.color}">${escapeHtml(cat.name)}</span>
          </div>
        </div>
        <div style="text-align:end">
          <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">المتبقي</div>
          <div class="details-hero-amount" style="color:${isPaid ? 'var(--success)' : 'var(--danger)'}">${formatAmount(rem)} <span class="currency-unit">${curr.symbol}</span></div>
        </div>
      </div>

      <div class="budget-progress-wrap">
        <div class="budget-progress-bar">
          <div class="budget-progress-fill" style="width:${pct}%;background:${isPaid ? 'var(--success)' : cat.color}"></div>
        </div>
        <div class="budget-progress-meta">
          <span>${pct}% مسدد (${formatAmount(paid)} ${curr.symbol})</span>
          <span>الأصل: ${formatAmount(debt.totalAmount)} ${curr.symbol}</span>
        </div>
      </div>

      <div class="details-grid">
        <div class="details-item">
          <span>تاريخ تسجيل الدين</span>
          <strong>${formatFullArabicDate(debt.date)}</strong>
        </div>
        <div class="details-item">
          <span>تاريخ الاستحقاق</span>
          <strong>${debt.dueDate ? formatFullArabicDate(debt.dueDate) : 'غير محدد'}</strong>
        </div>
        <div class="details-item full">
          <span>ملاحظات وتفاصيل</span>
          <strong>${debt.note ? escapeHtml(debt.note) : 'لا توجد ملاحظات إضافية'}</strong>
        </div>
      </div>

      <div>
        <span class="field-label">سجل دفعات السداد (${payments.length})</span>
        <div class="debt-payments-list" id="debtPaymentsHistoryContainer">
          ${payments.length === 0 ? '<p style="margin:4px 0;font-size:0.84rem;color:var(--text-muted)">لم يتم تسجيل أي دفعات سداد بعد.</p>' : ''}
        </div>
      </div>
    `;

    const payContainer = document.getElementById('debtPaymentsHistoryContainer');
    payments.forEach((p) => {
      const item = document.createElement('div');
      item.className = 'debt-payment-item';
      item.innerHTML = `
        <div>
          <strong>${formatAmount(p.amount)} ${curr.symbol}</strong>
          <span style="color:var(--text-muted);margin-inline-start:6px">${formatArabicDate(p.date)}</span>
          ${p.note ? `<div style="font-size:0.78rem;color:var(--text-secondary)">${escapeHtml(p.note)}</div>` : ''}
        </div>
        <button type="button" class="tx-action-btn delete" title="حذف الدفعة" aria-label="حذف الدفعة">🗑</button>
      `;
      item.querySelector('.delete').addEventListener('click', () => deleteDebtPayment(debt, p));
      payContainer.appendChild(item);
    });

    els.debtDetailsModal.classList.remove('hidden');
  }

  function renderSavingsView() {
    const curr = getCurrency();
    const metrics = getSavingsMetrics();

    if (!state.savingsPots.some((p) => p.id === selectedPotId)) {
      selectedPotId = state.savingsPots[0]?.id || '';
    }

    // شارة الرصيد في شريط التنقل العلوي
    els.navSavingsBadge.textContent = `${formatAmount(metrics.totalBalance)} ${curr.symbol}`;

    // بطاقات الملخص
    els.savingsPotsCountBadge.textContent = `${state.savingsPots.length} أوعية`;
    els.savingsTotalBalanceValue.innerHTML = `${formatAmount(metrics.totalBalance)} <span class="currency-unit">${curr.symbol}</span>`;
    const txCount = state.savingsTransactions.length;
    els.savingsTxCountText.textContent = txCount === 1 ? 'حركة واحدة مسجلة' : `${txCount} حركة مسجلة`;

    els.totalSavingsKindValue.textContent = `${formatAmount(metrics.totalSavingsKind)} ${curr.symbol}`;
    els.totalInvestmentKindValue.textContent = `${formatAmount(metrics.totalInvestmentKind)} ${curr.symbol}`;
    if (metrics.totalBalance > 0) {
      const savingsPct = Math.round((metrics.totalSavingsKind / metrics.totalBalance) * 100);
      const investPct = 100 - savingsPct;
      els.savingsSplitRatioBadge.textContent = `${savingsPct}% ادخار · ${investPct}% استثمار`;
      els.savingsSplitBar.parentElement.style.background = '#7c3aed';
      els.savingsSplitBar.style.width = `${savingsPct}%`;
    } else {
      els.savingsSplitRatioBadge.textContent = 'ادخار / استثمار';
      els.savingsSplitBar.parentElement.style.background = 'var(--surface-muted)';
      els.savingsSplitBar.style.width = '0%';
    }

    els.totalDepositsValue.textContent = `+${formatAmount(metrics.totalDeposits)} ${curr.symbol}`;
    els.totalWithdrawalsValue.textContent = `-${formatAmount(metrics.totalWithdrawals)} ${curr.symbol}`;

    renderPotsGrid(metrics.potItems, curr);
    renderSavingsFormControls(metrics.potItems, curr);
    renderSavingsChart(metrics.potItems, metrics.totalBalance, curr);
    renderSavingsHistory(curr);
  }

  function renderPotsGrid(potItems, curr) {
    els.potsGrid.innerHTML = '';
    potItems.forEach(({ pot, balance }) => {
      const card = document.createElement('article');
      card.className = `pot-card ${pot.id === selectedPotId ? 'selected' : ''}`;
      card.style.setProperty('--pot-color', pot.color);

      const kindLabel = pot.kind === 'investment' ? 'استثمار' : 'ادخار';
      const goalPct = pot.goal > 0 ? Math.min(100, Math.round((balance / pot.goal) * 100)) : 0;

      card.innerHTML = `
        <div class="pot-top">
          <div class="pot-title-wrap">
            <div class="pot-icon" style="background:${pot.color}20">${pot.icon}</div>
            <div>
              <div class="pot-name">${escapeHtml(pot.name)}</div>
              <span class="pot-kind-badge" style="background:${pot.color}1a;color:${pot.color}">${kindLabel}</span>
            </div>
          </div>
          ${state.savingsPots.length > 1 ? '<button type="button" class="tx-action-btn delete-pot" title="حذف الوعاء" aria-label="حذف الوعاء">✕</button>' : ''}
        </div>
        <div class="pot-balance">${formatAmount(balance)} <span class="currency-unit">${curr.symbol}</span></div>
        ${
          pot.goal > 0
            ? `<div class="pot-goal-wrap">
                <div class="budget-progress-bar">
                  <div class="budget-progress-fill" style="width:${goalPct}%;background:${pot.color}"></div>
                </div>
                <div class="pot-goal-meta">
                  <span>${goalPct}% من الهدف</span>
                  <span>الهدف: ${formatAmount(pot.goal)} ${curr.symbol}</span>
                </div>
              </div>`
            : ''
        }
        <div class="pot-actions">
          <button type="button" class="pot-op-btn deposit">＋ إضافة</button>
          <button type="button" class="pot-op-btn withdraw">− سحب</button>
        </div>
      `;

      card.querySelector('.pot-op-btn.deposit').addEventListener('click', () => {
        selectedPotId = pot.id;
        setSavingsOperation('deposit');
        renderSavingsView();
        els.savingsAmountInput.focus();
      });

      card.querySelector('.pot-op-btn.withdraw').addEventListener('click', () => {
        selectedPotId = pot.id;
        setSavingsOperation('withdraw');
        renderSavingsView();
        els.savingsAmountInput.focus();
      });

      const delBtn = card.querySelector('.delete-pot');
      if (delBtn) {
        delBtn.addEventListener('click', () => deletePot(pot));
      }

      els.potsGrid.appendChild(card);
    });
  }

  function setSavingsOperation(op) {
    savingsOp = op === 'withdraw' ? 'withdraw' : 'deposit';
    els.savingsOpBtns.forEach((btn) => {
      const isMatch = btn.dataset.op === savingsOp;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    els.linkExpenseBox.classList.toggle('hidden', savingsOp !== 'withdraw');
    els.submitSavingsBtn.querySelector('span').textContent =
      savingsOp === 'withdraw' ? 'تأكيد السحب' : 'تأكيد الإضافة';
    els.savingsFormError.classList.add('hidden');
    updateSavingsSourceHint();
  }

  function updateSavingsSourceHint() {
    const curr = getCurrency();
    const mainBal = getGeneralBalance();
    if (savingsOp === 'deposit') {
      els.savingsSourceHintText.textContent = `سيُخصم من الميزانية الرئيسية (المتاح: ${formatAmount(mainBal)} ${curr.symbol})`;
      els.goToGeneralFromSavingsBtn.classList.remove('hidden');
    } else {
      els.savingsSourceHintText.textContent = `عند السحب يرجع المبلغ إلى الميزانية الرئيسية (الحالي: ${formatAmount(mainBal)} ${curr.symbol})`;
      els.goToGeneralFromSavingsBtn.classList.add('hidden');
    }
  }

  function renderSavingsFormControls(potItems, curr) {
    els.savingsFormCurrencyLabel.textContent = curr.symbol;

    els.savingsPotSelect.innerHTML = '';
    potItems.forEach(({ pot, balance }) => {
      const opt = document.createElement('option');
      opt.value = pot.id;
      opt.textContent = `${pot.icon} ${pot.name} (${formatAmount(balance)} ${curr.symbol})`;
      els.savingsPotSelect.appendChild(opt);
    });
    els.savingsPotSelect.value = selectedPotId;

    const currentBal = getPotBalance(selectedPotId);
    els.selectedPotBalanceHint.textContent = `الرصيد المتاح في هذا الوعاء: ${formatAmount(currentBal)} ${curr.symbol}`;
    updateSavingsSourceHint();

    // تحديث قائمة أقسام المصاريف المرتبطة بالسحب
    const prevLinkedCat = els.linkExpenseCategorySelect.value;
    els.linkExpenseCategorySelect.innerHTML = '';
    state.categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `${cat.icon} ${cat.name}`;
      els.linkExpenseCategorySelect.appendChild(opt);
    });
    if ([...els.linkExpenseCategorySelect.options].some((o) => o.value === prevLinkedCat)) {
      els.linkExpenseCategorySelect.value = prevLinkedCat;
    }

    // تحديث فلتر سجل الادخار
    const prevPotFilter = els.filterSavingsPotSelect.value;
    els.filterSavingsPotSelect.innerHTML = '<option value="all">كل الأوعية</option>';
    state.savingsPots.forEach((pot) => {
      const opt = document.createElement('option');
      opt.value = pot.id;
      opt.textContent = `${pot.icon} ${pot.name}`;
      els.filterSavingsPotSelect.appendChild(opt);
    });
    if ([...els.filterSavingsPotSelect.options].some((o) => o.value === prevPotFilter)) {
      els.filterSavingsPotSelect.value = prevPotFilter;
    }
  }

  function renderSavingsChart(potItems, totalBalance, curr) {
    const positiveItems = potItems
      .filter((item) => item.balance > 0)
      .sort((a, b) => b.balance - a.balance)
      .map((item) => ({
        category: {
          id: item.pot.id,
          name: item.pot.name,
          icon: item.pot.icon,
          color: item.pot.color
        },
        total: item.balance,
        percent: totalBalance > 0 ? (item.balance / totalBalance) * 100 : 0
      }));

    if (positiveItems.length === 0 || totalBalance <= 0) {
      els.savingsChartEmpty.classList.remove('hidden');
      els.savingsDonutContainer.classList.add('hidden');
    } else {
      els.savingsChartEmpty.classList.add('hidden');
      els.savingsDonutContainer.classList.remove('hidden');
      Charts.renderDonutChart(
        els.savingsDonutSvgWrap,
        els.savingsBreakdownList,
        positiveItems,
        totalBalance,
        curr.symbol,
        formatAmount,
        'إجمالي المحفظة'
      );
    }
  }

  function renderSavingsHistory(curr) {
    const potFilter = els.filterSavingsPotSelect.value;
    const typeFilter = els.filterSavingsTypeSelect.value;

    const filtered = state.savingsTransactions
      .filter((tx) => {
        if (potFilter !== 'all' && tx.potId !== potFilter) return false;
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

    els.savingsHistorySummary.textContent =
      filtered.length > 0
        ? `عرض ${filtered.length} حركة في المحفظة`
        : 'لا توجد حركات مسجلة مطابقة';

    els.savingsTransactionsList.innerHTML = '';
    if (filtered.length === 0) {
      els.savingsTransactionsList.innerHTML = `
        <div class="empty-state" style="padding: 24px 12px;">
          <p>لا توجد عمليات إضافة أو سحب مطابقة حتى الآن.</p>
        </div>
      `;
      return;
    }

    filtered.forEach((tx) => {
      const pot = getPotById(tx.potId);
      const isDeposit = tx.type === 'deposit';
      const opLabel = isDeposit ? '＋ إضافة' : '− سحب';
      const titleText = tx.note ? escapeHtml(tx.note) : escapeHtml(pot.name);

      const row = document.createElement('div');
      row.className = 'tx-row';
      row.innerHTML = `
        <div class="tx-main">
          <div class="tx-icon" style="background:${pot.color}22">${pot.icon}</div>
          <div class="tx-info">
            <div class="tx-title">
              <span>${titleText}</span>
              <span class="tx-cat-tag" style="background:${pot.color}1c;color:${pot.color}">${escapeHtml(pot.name)}</span>
              <span class="tx-cat-tag" style="background:${isDeposit ? 'var(--success-soft)' : 'var(--danger-soft)'};color:${isDeposit ? 'var(--success)' : 'var(--danger)'}">${opLabel}</span>
            </div>
            <div class="tx-date">${formatArabicDate(tx.date)}</div>
          </div>
        </div>
        <div class="tx-side">
          <span class="tx-amount ${tx.type}">${isDeposit ? '+' : '-'}${formatAmount(tx.amount)} ${curr.symbol}</span>
          <div class="tx-actions">
            <button type="button" class="tx-action-btn delete" title="حذف الحركة" aria-label="حذف الحركة">🗑</button>
          </div>
        </div>
      `;

      row.querySelector('.delete').addEventListener('click', () => deleteSavingsTransaction(tx));
      els.savingsTransactionsList.appendChild(row);
    });
  }

  function resetSavingsForm() {
    els.savingsAmountInput.value = '';
    els.savingsNoteInput.value = '';
    els.savingsDateInput.value = toLocalDateInputValue(new Date());
    els.recordAsExpenseCheck.checked = false;
    els.linkExpenseCategoryWrap.classList.add('hidden');
    els.savingsFormError.classList.add('hidden');
  }

  function handleSavingsSubmit(e) {
    e.preventDefault();
    const curr = getCurrency();
    const rawAmount = parseFloat(els.savingsAmountInput.value);
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      els.savingsFormError.textContent = 'يرجى إدخال مبلغ صحيح أكبر من صفر.';
      els.savingsFormError.classList.remove('hidden');
      els.savingsAmountInput.focus();
      return;
    }

    const amount = Math.round(rawAmount * 100) / 100;
    const potId = els.savingsPotSelect.value || selectedPotId;
    const pot = getPotById(potId);
    const available = getPotBalance(potId);
    const mainAvailable = getGeneralBalance();

    if (savingsOp === 'deposit' && amount > mainAvailable) {
      els.savingsFormError.textContent = `الرصيد المتاح في الميزانية الرئيسية هو ${formatAmount(mainAvailable)} ${curr.symbol} فقط. قم بتغذية الميزانية الرئيسية أولاً من "الوضع المالي العام".`;
      els.savingsFormError.classList.remove('hidden');
      els.savingsAmountInput.focus();
      return;
    }

    if (savingsOp === 'withdraw' && amount > available) {
      els.savingsFormError.textContent = `الرصيد المتاح في "${pot.name}" هو ${formatAmount(available)} ${curr.symbol} فقط.`;
      els.savingsFormError.classList.remove('hidden');
      els.savingsAmountInput.focus();
      return;
    }

    const dateVal = els.savingsDateInput.value || toLocalDateInputValue(new Date());
    const note = els.savingsNoteInput.value.trim();

    const stxId = `stx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.savingsTransactions.push({
      id: stxId,
      potId,
      type: savingsOp,
      amount,
      note,
      date: dateVal,
      createdAt: Date.now()
    });

    if (savingsOp === 'deposit') {
      recordGeneralTransaction('to_investment', amount, note || `إضافة إلى ${pot.name}`, dateVal, stxId);
    } else {
      recordGeneralTransaction('from_investment', amount, note || `سحب من ${pot.name}`, dateVal, stxId);
    }

    let crossedAlert = null;
    if (savingsOp === 'withdraw' && els.recordAsExpenseCheck.checked) {
      const expenseCatId = els.linkExpenseCategorySelect.value || state.categories[0].id;
      const prevMonthTotal = getMonthExpenses().reduce((s, t) => s + t.amount, 0);
      state.expenses.push({
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        amount,
        categoryId: expenseCatId,
        note: note || `سحب من ${pot.name}`,
        date: dateVal,
        createdAt: Date.now()
      });
      crossedAlert = prevMonthTotal;
    }

    selectedPotId = potId;
    Storage.saveState(state);
    resetSavingsForm();
    renderAll();

    if (crossedAlert !== null) {
      const updatedTotal = getMonthExpenses().reduce((s, t) => s + t.amount, 0);
      checkBudgetNotificationAfterAdd(crossedAlert, updatedTotal);
    }

    showToast(
      savingsOp === 'deposit'
        ? `تمت إضافة ${formatAmount(amount)} ${curr.symbol} إلى "${pot.name}"`
        : `تم سحب ${formatAmount(amount)} ${curr.symbol} من "${pot.name}"`,
      'success'
    );
    els.savingsAmountInput.focus();
  }

  function deleteSavingsTransaction(tx) {
    const currentBal = getPotBalance(tx.potId);
    if (tx.type === 'deposit' && currentBal - tx.amount < -0.001) {
      showToast('لا يمكن حذف هذا الإيداع لأن جزءاً منه قد تم سحبه بالفعل', 'warning');
      return;
    }
    if (tx.type === 'withdraw') {
      const hasLinked = state.generalTransactions.some((g) => g.linkedId === tx.id);
      if (hasLinked && getGeneralBalance() - tx.amount < -0.001) {
        showToast('لا يمكن حذف السحب لأن المبلغ العائد للميزانية الرئيسية تم استخدامه بالفعل', 'warning');
        return;
      }
    }
    state.savingsTransactions = state.savingsTransactions.filter((t) => t.id !== tx.id);
    state.generalTransactions = state.generalTransactions.filter((g) => g.linkedId !== tx.id);
    Storage.saveState(state);
    renderAll();
    showToast('تم حذف الحركة من سجل الادخار');
  }

  function deletePot(pot) {
    const bal = getPotBalance(pot.id);
    const hasTx = state.savingsTransactions.some((t) => t.potId === pot.id);
    if (hasTx || bal > 0) {
      const curr = getCurrency();
      const confirmed = global.confirm(
        `حذف "${pot.name}" سيحذف سجل حركاته${bal > 0 ? ` ويُرجع رصيده (${formatAmount(bal)} ${curr.symbol}) إلى الميزانية الرئيسية` : ''}. هل تريد المتابعة؟`
      );
      if (!confirmed) return;
    }
    if (bal > 0) {
      recordGeneralTransaction('from_investment', bal, `إغلاق وعاء ${pot.name}`, toLocalDateInputValue(new Date()));
    }
    state.savingsTransactions = state.savingsTransactions.filter((t) => t.potId !== pot.id);
    state.savingsPots = state.savingsPots.filter((p) => p.id !== pot.id);
    if (selectedPotId === pot.id) selectedPotId = state.savingsPots[0]?.id || '';
    Storage.saveState(state);
    renderAll();
    showToast(`تم حذف "${pot.name}"`);
  }

  function openPotModal() {
    els.potNameInput.value = '';
    els.potGoalInput.value = '';
    els.potInitialInput.value = '';
    els.potFormError.classList.add('hidden');
    newPotKind = 'savings';
    newPotIcon = Storage.SAVING_ICONS[0];
    newPotColor = Storage.EXTRA_COLORS[7];
    updatePotKindButtons();
    renderPotPickers();
    els.potModal.classList.remove('hidden');
    setTimeout(() => els.potNameInput.focus(), 50);
  }

  function updatePotKindButtons() {
    els.potKindBtns.forEach((btn) => {
      const isActive = btn.dataset.kind === newPotKind;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  function renderPotPickers() {
    renderIconColorPickers(
      els.potIconPicker,
      els.potColorPicker,
      Storage.SAVING_ICONS,
      Storage.EXTRA_COLORS,
      newPotIcon,
      newPotColor,
      (icon) => {
        newPotIcon = icon;
        renderPotPickers();
      },
      (color) => {
        newPotColor = color;
        renderPotPickers();
      }
    );
  }

  function handlePotSubmit(e) {
    e.preventDefault();
    const name = els.potNameInput.value.trim();
    if (!name) {
      els.potFormError.textContent = 'اكتب اسم الوعاء أولاً.';
      els.potFormError.classList.remove('hidden');
      return;
    }

    const exists = state.savingsPots.some((p) => p.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      els.potFormError.textContent = 'يوجد وعاء بهذا الاسم بالفعل.';
      els.potFormError.classList.remove('hidden');
      return;
    }

    const goalVal = parseFloat(els.potGoalInput.value);
    const goal = Number.isFinite(goalVal) && goalVal > 0 ? Math.round(goalVal * 100) / 100 : 0;
    const initialVal = parseFloat(els.potInitialInput.value);
    const initialAmount = Number.isFinite(initialVal) && initialVal > 0 ? Math.round(initialVal * 100) / 100 : 0;

    if (initialAmount > 0) {
      const curr = getCurrency();
      const mainAvailable = getGeneralBalance();
      if (initialAmount > mainAvailable) {
        els.potFormError.textContent = `الرصيد المتاح في الميزانية الرئيسية هو ${formatAmount(mainAvailable)} ${curr.symbol} فقط.`;
        els.potFormError.classList.remove('hidden');
        return;
      }
    }

    const potId = `pot_${Date.now()}`;
    state.savingsPots.push({
      id: potId,
      name,
      kind: newPotKind,
      icon: newPotIcon,
      color: newPotColor,
      goal,
      isDefault: false
    });

    if (initialAmount > 0) {
      const stxId = `stx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const todayStr = toLocalDateInputValue(new Date());
      state.savingsTransactions.push({
        id: stxId,
        potId,
        type: 'deposit',
        amount: initialAmount,
        note: 'رصيد مبدئي',
        date: todayStr,
        createdAt: Date.now()
      });
      recordGeneralTransaction('to_investment', initialAmount, `رصيد مبدئي لـ ${name}`, todayStr, stxId);
    }

    selectedPotId = potId;
    Storage.saveState(state);
    closeModal('potModal');
    renderAll();
    showToast(`تم إنشاء "${name}" بنجاح`, 'success');
  }

  function startEditExpense(tx) {
    editingExpenseId = tx.id;
    els.amountInput.value = tx.amount;
    selectedCategoryId = tx.categoryId;
    els.noteInput.value = tx.note || '';
    els.detailsInput.value = tx.details || '';
    els.dateInput.value = tx.date;
    els.submitExpenseBtn.querySelector('span').textContent = 'حفظ التعديل';
    els.cancelExpenseEditBtn.classList.remove('hidden');
    renderCategoryGrid();
    els.amountInput.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetExpenseForm() {
    editingExpenseId = null;
    els.amountInput.value = '';
    els.noteInput.value = '';
    els.detailsInput.value = '';
    els.formErrorMsg.classList.add('hidden');
    els.submitExpenseBtn.querySelector('span').textContent = 'تسجيل المصروف';
    els.cancelExpenseEditBtn.classList.add('hidden');

    const today = new Date();
    if (viewYear === today.getFullYear() && viewMonth === today.getMonth()) {
      els.dateInput.value = toLocalDateInputValue(today);
    } else {
      els.dateInput.value = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`;
    }
  }

  function deleteExpense(id) {
    state.expenses = state.expenses.filter((tx) => tx.id !== id);
    if (editingExpenseId === id) resetExpenseForm();
    Storage.saveState(state);
    renderAll();
    showToast('تم حذف المصروف');
  }

  function checkBudgetNotificationAfterAdd(prevTotal, newTotal) {
    const budget = state.monthlyBudget;
    if (budget <= 0) return;
    const prevPct = (prevTotal / budget) * 100;
    const newPct = (newTotal / budget) * 100;
    if (prevPct < 100 && newPct >= 100) {
      showToast('تنبيه: تجاوزت حد الميزانية الشهرية!', 'danger');
    } else if (prevPct < state.alertThreshold && newPct >= state.alertThreshold) {
      showToast(`تنبيه: وصلت إلى ${Math.round(newPct)}% من ميزانية الشهر`, 'warning');
    }
  }

  function handleExpenseSubmit(e) {
    e.preventDefault();
    const rawAmount = parseFloat(els.amountInput.value);
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      els.formErrorMsg.textContent = 'يرجى إدخال مبلغ صحيح أكبر من صفر.';
      els.formErrorMsg.classList.remove('hidden');
      els.amountInput.focus();
      return;
    }

    const dateVal = els.dateInput.value || toLocalDateInputValue(new Date());
    const amount = Math.round(rawAmount * 100) / 100;
    const note = els.noteInput.value.trim();
    const details = els.detailsInput.value.trim();

    els.formErrorMsg.classList.add('hidden');

    const [txYear, txMonth] = dateVal.split('-').map(Number);
    const prevMonthTotal = getMonthExpenses().reduce((s, t) => s + t.amount, 0);

    if (editingExpenseId) {
      const idx = state.expenses.findIndex((tx) => tx.id === editingExpenseId);
      if (idx !== -1) {
        state.expenses[idx] = {
          ...state.expenses[idx],
          amount,
          categoryId: selectedCategoryId,
          note,
          details,
          date: dateVal
        };
      }
      showToast('تم تعديل المصروف بنجاح', 'success');
    } else {
      state.expenses.push({
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        amount,
        categoryId: selectedCategoryId,
        note,
        details,
        date: dateVal,
        createdAt: Date.now()
      });
      showToast('تم تسجيل المصروف بنجاح', 'success');
    }

    if (txYear && txMonth) {
      viewYear = txYear;
      viewMonth = txMonth - 1;
    }

    Storage.saveState(state);
    resetExpenseForm();
    renderAll();

    const updatedTotal = getMonthExpenses().reduce((s, t) => s + t.amount, 0);
    checkBudgetNotificationAfterAdd(prevMonthTotal, updatedTotal);
    els.amountInput.focus();
  }

  // نافذة إدارة وإضافة الأقسام (مشتركة لأقسام المصروفات ومصادر الدخل وأقسام الديون)
  const CATEGORY_MANAGERS = {
    expense: {
      title: 'إدارة وإضافة أقسام المصروفات',
      label: 'اسم القسم',
      placeholder: 'مثلاً: صيدلية، ملابس، هدايا...',
      listTitle: 'الأقسام الحالية',
      itemWord: 'مصروف',
      emptyWord: 'بدون مصروفات',
      icons: Storage.EXTRA_ICONS,
      getList: () => state.categories,
      setList: (list) => { state.categories = list; },
      getSelected: () => selectedCategoryId,
      setSelected: (id) => { selectedCategoryId = id; },
      getLinked: () => state.expenses,
      linkField: 'categoryId'
    },
    income: {
      title: 'إدارة وإضافة مصادر الدخل',
      label: 'اسم مصدر الدخل',
      placeholder: 'مثلاً: إيجار، أرباح، استشارات...',
      listTitle: 'مصادر الدخل الحالية',
      itemWord: 'إيداع',
      emptyWord: 'بدون إيداعات',
      icons: Storage.INCOME_ICONS,
      getList: () => state.incomeSources,
      setList: (list) => { state.incomeSources = list; },
      getSelected: () => selectedIncomeSourceId,
      setSelected: (id) => { selectedIncomeSourceId = id; },
      getLinked: () => state.generalTransactions.filter((t) => t.type === 'fund'),
      linkField: 'incomeSourceId'
    },
    debt: {
      title: 'إدارة وإضافة أقسام الديون',
      label: 'اسم قسم الدين',
      placeholder: 'مثلاً: تمويل عقاري، جمعية، التزامات...',
      listTitle: 'أقسام الديون الحالية',
      itemWord: 'دين',
      emptyWord: 'بدون ديون',
      icons: Storage.DEBT_ICONS,
      getList: () => state.debtCategories,
      setList: (list) => { state.debtCategories = list; },
      getSelected: () => selectedDebtCategoryId,
      setSelected: (id) => { selectedDebtCategoryId = id; },
      getLinked: () => state.debts,
      linkField: 'categoryId'
    }
  };

  function openCategoryManager(mode = 'expense') {
    categoryManagerMode = CATEGORY_MANAGERS[mode] ? mode : 'expense';
    const cfg = CATEGORY_MANAGERS[categoryManagerMode];
    els.categoryModalTitle.textContent = cfg.title;
    els.newCatNameLabel.textContent = cfg.label;
    els.newCatNameInput.placeholder = cfg.placeholder;
    els.customCategoriesTitle.textContent = cfg.listTitle;
    els.newCatNameInput.value = '';
    els.categoryFormError.classList.add('hidden');
    newCatIcon = cfg.icons[0];
    newCatColor = Storage.EXTRA_COLORS[0];
    renderPickers();
    renderCustomCategoriesManager();
    els.categoryModal.classList.remove('hidden');
    setTimeout(() => els.newCatNameInput.focus(), 50);
  }

  function renderIconColorPickers(
    iconContainer,
    colorContainer,
    icons,
    colors,
    selectedIcon,
    selectedColor,
    onSelectIcon,
    onSelectColor
  ) {
    iconContainer.innerHTML = '';
    icons.forEach((icon) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `icon-choice ${icon === selectedIcon ? 'selected' : ''}`;
      btn.textContent = icon;
      btn.addEventListener('click', () => onSelectIcon(icon));
      iconContainer.appendChild(btn);
    });

    colorContainer.innerHTML = '';
    colors.forEach((color) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-choice ${color === selectedColor ? 'selected' : ''}`;
      btn.style.background = color;
      btn.setAttribute('aria-label', color);
      btn.addEventListener('click', () => onSelectColor(color));
      colorContainer.appendChild(btn);
    });
  }

  function renderPickers() {
    const cfg = CATEGORY_MANAGERS[categoryManagerMode];
    renderIconColorPickers(
      els.iconPicker,
      els.colorPicker,
      cfg.icons,
      Storage.EXTRA_COLORS,
      newCatIcon,
      newCatColor,
      (icon) => {
        newCatIcon = icon;
        renderPickers();
      },
      (color) => {
        newCatColor = color;
        renderPickers();
      }
    );
  }

  function renderCustomCategoriesManager() {
    const cfg = CATEGORY_MANAGERS[categoryManagerMode];
    const list = cfg.getList();
    if (list.length === 0) {
      els.customCategoriesManager.classList.add('hidden');
      return;
    }

    els.customCategoriesManager.classList.remove('hidden');
    els.customCategoriesList.innerHTML = '';
    const canDelete = list.length > 1;
    const linkedItems = cfg.getLinked();

    list.forEach((cat) => {
      const linkedCount = linkedItems.filter((tx) => tx[cfg.linkField] === cat.id).length;
      const countText = linkedCount > 0 ? `${linkedCount} ${cfg.itemWord}` : cfg.emptyWord;

      const row = document.createElement('div');
      row.className = 'custom-cat-row';
      row.innerHTML = `
        <span class="custom-cat-meta">
          <span style="width:10px;height:10px;border-radius:50%;background:${cat.color};display:inline-block"></span>
          <span>${cat.icon}</span>
          <span>${escapeHtml(cat.name)}</span>
          <span class="breakdown-pct">${countText}</span>
        </span>
        <span style="display:inline-flex;align-items:center;gap:8px">
          ${categoryManagerMode === 'expense' ? '<button type="button" class="text-link view-cat-btn">العمليات</button><button type="button" class="text-link adjust-cat-btn">تعديل المبلغ</button>' : ''}
          ${
            canDelete
              ? '<button type="button" class="text-link delete-cat-btn" style="color:var(--danger)">حذف</button>'
              : '<span style="font-size:0.78rem;color:var(--text-muted)">العنصر الوحيد</span>'
          }
        </span>
      `;

      const viewBtn = row.querySelector('.view-cat-btn');
      if (viewBtn) {
        viewBtn.addEventListener('click', () => {
          closeModal('categoryModal');
          openCategoryDetails(cat.id);
        });
      }

      const adjBtn = row.querySelector('.adjust-cat-btn');
      if (adjBtn) {
        adjBtn.addEventListener('click', () => {
          closeModal('categoryModal');
          openAdjustModal('expense_category', cat.id);
        });
      }

      const delBtn = row.querySelector('.delete-cat-btn');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          const remaining = list.filter((c) => c.id !== cat.id);
          if (remaining.length === 0) return;
          const fallbackCat = remaining[0];

          if (linkedCount > 0) {
            const ok = global.confirm(
              `حذف "${cat.name}" سينقل ${linkedCount} ${cfg.itemWord} مرتبط به إلى "${fallbackCat.name}". هل تريد المتابعة؟`
            );
            if (!ok) return;
          }

          linkedItems.forEach((tx) => {
            if (tx[cfg.linkField] === cat.id) tx[cfg.linkField] = fallbackCat.id;
          });
          cfg.setList(remaining);
          if (cfg.getSelected() === cat.id) cfg.setSelected(fallbackCat.id);
          Storage.saveState(state);
          renderCustomCategoriesManager();
          renderAll();
          showToast(`تم حذف "${cat.name}"`);
        });
      }

      els.customCategoriesList.appendChild(row);
    });
  }

  function handleNewCategorySubmit(e) {
    e.preventDefault();
    const cfg = CATEGORY_MANAGERS[categoryManagerMode];
    const list = cfg.getList();
    const name = els.newCatNameInput.value.trim();
    if (!name) {
      els.categoryFormError.textContent = 'اكتب الاسم أولاً.';
      els.categoryFormError.classList.remove('hidden');
      return;
    }

    const exists = list.some((c) => c.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      els.categoryFormError.textContent = 'هذا الاسم موجود بالفعل.';
      els.categoryFormError.classList.remove('hidden');
      return;
    }

    const newCat = {
      id: `${categoryManagerMode}_${Date.now()}`,
      name,
      icon: newCatIcon,
      color: newCatColor,
      isDefault: false
    };
    list.push(newCat);
    cfg.setSelected(newCat.id);
    Storage.saveState(state);
    closeModal('categoryModal');
    renderAll();
    showToast(`تمت إضافة "${name}" بنجاح`, 'success');
  }

  /* ================= نافذة تعديل القسم / المبلغ بالزيادة أو النقصان ================= */

  function openAdjustModal(type, id) {
    const curr = getCurrency();
    adjustContext.type = type;
    adjustContext.id = id;

    if (type === 'expense_category') {
      const cat = getCategoryById(id);
      const currentTotal = getMonthExpenses()
        .filter((tx) => tx.categoryId === id)
        .reduce((s, tx) => s + tx.amount, 0);
      adjustContext.currentAmount = Math.round(currentTotal * 100) / 100;
      adjustContext.minAmount = 0;

      els.adjustModalTitle.textContent = `تعديل مصاريف قسم "${cat.name}"`;
      els.adjustTargetLabel.textContent = 'القسم';
      els.adjustTargetName.textContent = `${cat.icon} ${cat.name}`;
      els.adjustCurrentLabel.textContent = `إجمالي ${ARABIC_MONTHS[viewMonth]}`;
      els.adjustNoteGroup.classList.remove('hidden');
    } else {
      const debt = state.debts.find((d) => d.id === id);
      if (!debt) return;
      adjustContext.currentAmount = debt.totalAmount;
      adjustContext.minAmount = getDebtPaid(debt);

      els.adjustModalTitle.textContent = `تعديل مبلغ دين "${debt.title}"`;
      els.adjustTargetLabel.textContent = 'الدين';
      els.adjustTargetName.textContent = debt.title;
      els.adjustCurrentLabel.textContent = 'المبلغ الأصلي الحالي';
      els.adjustNoteGroup.classList.add('hidden');
    }

    els.adjustCurrentAmount.textContent = `${formatAmount(adjustContext.currentAmount)} ${curr.symbol}`;
    els.adjustCurrencyLabel.textContent = curr.symbol;
    els.adjustNoteInput.value = '';
    els.adjustFormError.classList.add('hidden');
    setAdjustMode('set');
    els.adjustAmountInput.value = adjustContext.currentAmount;
    updateAdjustPreview();
    els.adjustModal.classList.remove('hidden');
    setTimeout(() => {
      els.adjustAmountInput.focus();
      els.adjustAmountInput.select();
    }, 50);
  }

  function setAdjustMode(mode) {
    adjustContext.mode = ['set', 'increase', 'decrease'].includes(mode) ? mode : 'set';
    els.adjustModeBtns.forEach((btn) => {
      const isMatch = btn.dataset.adjustMode === adjustContext.mode;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    if (adjustContext.mode === 'set') {
      els.adjustInputLabel.textContent = 'الإجمالي الجديد';
      els.adjustAmountInput.value = adjustContext.currentAmount;
    } else if (adjustContext.mode === 'increase') {
      els.adjustInputLabel.textContent = 'مقدار الزيادة (＋)';
      els.adjustAmountInput.value = '';
    } else {
      els.adjustInputLabel.textContent = 'مقدار الإنقاص / التراجع (−)';
      els.adjustAmountInput.value = '';
    }
    els.adjustFormError.classList.add('hidden');
    updateAdjustPreview();
  }

  function computeAdjustTarget() {
    const raw = parseFloat(els.adjustAmountInput.value);
    if (!Number.isFinite(raw) || raw < 0) return null;
    const val = Math.round(raw * 100) / 100;
    const curr = adjustContext.currentAmount;
    if (adjustContext.mode === 'set') return val;
    if (adjustContext.mode === 'increase') return Math.round((curr + val) * 100) / 100;
    return Math.round((curr - val) * 100) / 100;
  }

  function updateAdjustPreview() {
    const curr = getCurrency();
    const target = computeAdjustTarget();
    if (target === null) {
      els.adjustPreviewText.textContent = 'أدخل المبلغ لمعاينة التغيير';
      return;
    }
    const diff = Math.round((target - adjustContext.currentAmount) * 100) / 100;
    if (target < adjustContext.minAmount) {
      els.adjustPreviewText.textContent = `لا يمكن أن يقل الإجمالي عن ${formatAmount(adjustContext.minAmount)} ${curr.symbol}`;
      return;
    }
    if (diff === 0) {
      els.adjustPreviewText.textContent = `لن يتغير الإجمالي (${formatAmount(target)} ${curr.symbol})`;
    } else if (diff > 0) {
      els.adjustPreviewText.textContent = `الإجمالي الجديد: ${formatAmount(target)} ${curr.symbol} (زيادة +${formatAmount(diff)} ${curr.symbol})`;
    } else {
      els.adjustPreviewText.textContent = `الإجمالي الجديد: ${formatAmount(target)} ${curr.symbol} (تراجع −${formatAmount(Math.abs(diff))} ${curr.symbol})`;
    }
  }

  function applyExpenseCategoryAdjustment(catId, targetTotal, note) {
    const cat = getCategoryById(catId);
    const prefix = getViewMonthKey();
    const monthCatExpenses = state.expenses
      .filter((tx) => tx.categoryId === catId && tx.date.startsWith(prefix))
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

    const currentTotal = monthCatExpenses.reduce((s, tx) => s + tx.amount, 0);
    const diff = Math.round((targetTotal - currentTotal) * 100) / 100;
    if (Math.abs(diff) < 0.001) return;

    if (diff > 0) {
      const today = new Date();
      const isViewCurrent = viewYear === today.getFullYear() && viewMonth === today.getMonth();
      const dateStr = isViewCurrent
        ? toLocalDateInputValue(today)
        : `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`;
      state.expenses.push({
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        amount: diff,
        categoryId: catId,
        note: note || `تعديل بالزيادة على قسم ${cat.name}`,
        date: dateStr,
        createdAt: Date.now()
      });
    } else {
      let toReduce = Math.abs(diff);
      const idsToRemove = new Set();

      monthCatExpenses.forEach((tx) => {
        if (toReduce <= 0.001) return;
        if (tx.amount <= toReduce + 0.001) {
          toReduce = Math.round((toReduce - tx.amount) * 100) / 100;
          idsToRemove.add(tx.id);
        } else {
          tx.amount = Math.round((tx.amount - toReduce) * 100) / 100;
          if (note) tx.note = note;
          toReduce = 0;
        }
      });

      if (idsToRemove.size > 0) {
        state.expenses = state.expenses.filter((tx) => !idsToRemove.has(tx.id));
        if (editingExpenseId && idsToRemove.has(editingExpenseId)) {
          resetExpenseForm();
        }
      }
    }
  }

  function handleAdjustSubmit(e) {
    e.preventDefault();
    const curr = getCurrency();
    const target = computeAdjustTarget();
    if (target === null) {
      els.adjustFormError.textContent = 'يرجى إدخال رقم صحيح.';
      els.adjustFormError.classList.remove('hidden');
      return;
    }

    if (target < adjustContext.minAmount) {
      els.adjustFormError.textContent = `لا يمكن أن يقل المبلغ عن ${formatAmount(adjustContext.minAmount)} ${curr.symbol}.`;
      els.adjustFormError.classList.remove('hidden');
      return;
    }

    const diff = Math.round((target - adjustContext.currentAmount) * 100) / 100;
    if (Math.abs(diff) < 0.001) {
      closeModal('adjustModal');
      return;
    }

    if (adjustContext.type === 'expense_category') {
      const prevMonthTotal = getMonthExpenses().reduce((s, t) => s + t.amount, 0);
      const note = els.adjustNoteInput.value.trim();
      applyExpenseCategoryAdjustment(adjustContext.id, target, note);
      Storage.saveState(state);
      closeModal('adjustModal');
      renderAll();
      const updatedTotal = getMonthExpenses().reduce((s, t) => s + t.amount, 0);
      checkBudgetNotificationAfterAdd(prevMonthTotal, updatedTotal);
      const cat = getCategoryById(adjustContext.id);
      showToast(`تم تعديل إجمالي "${cat.name}" إلى ${formatAmount(target)} ${curr.symbol}`, 'success');
    } else if (adjustContext.type === 'debt_amount') {
      const debt = state.debts.find((d) => d.id === adjustContext.id);
      if (!debt) return;
      debt.totalAmount = target;
      Storage.saveState(state);
      closeModal('adjustModal');
      renderAll();
      if (!els.debtDetailsModal.classList.contains('hidden') && activeDetailDebtId === debt.id) {
        openDebtDetails(debt);
      }
      showToast(`تم تعديل مبلغ دين "${debt.title}" إلى ${formatAmount(target)} ${curr.symbol}`, 'success');
    }
  }

  // نافذة الميزانية
  function setBudgetOp(op) {
    budgetOp = op === 'return' ? 'return' : 'add';
    const curr = getCurrency();
    els.budgetOpBtns.forEach((btn) => {
      const isMatch = btn.dataset.budgetOp === budgetOp;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    els.budgetDeltaLabel.innerHTML =
      budgetOp === 'add'
        ? `المبلغ المراد إضافته للميزانية (<span class="modal-currency-unit">${curr.symbol}</span>)`
        : `المبلغ المراد إرجاعه للميزانية الرئيسية (<span class="modal-currency-unit">${curr.symbol}</span>)`;
    els.budgetFormError.classList.add('hidden');
  }

  function openBudgetModal() {
    const curr = getCurrency();
    els.budgetModalGeneralBalance.textContent = `${formatAmount(getGeneralBalance())} ${curr.symbol}`;
    els.budgetModalCurrentBudget.textContent = `${formatAmount(state.monthlyBudget)} ${curr.symbol}`;
    els.monthlyBudgetInput.value = '';
    els.alertThresholdRange.value = state.alertThreshold;
    els.thresholdPercentValue.textContent = `${state.alertThreshold}%`;
    setBudgetOp('add');
    els.budgetModal.classList.remove('hidden');
    setTimeout(() => els.monthlyBudgetInput.focus(), 50);
  }

  function handleBudgetSubmit(e) {
    e.preventDefault();
    const curr = getCurrency();
    const rawVal = parseFloat(els.monthlyBudgetInput.value);
    const delta = Number.isFinite(rawVal) && rawVal > 0 ? Math.round(rawVal * 100) / 100 : 0;

    if (delta > 0) {
      if (budgetOp === 'add') {
        const mainAvailable = getGeneralBalance();
        if (delta > mainAvailable) {
          els.budgetFormError.textContent = `الرصيد المتاح في الميزانية الرئيسية هو ${formatAmount(mainAvailable)} ${curr.symbol} فقط. قم بتغذيتها أولاً من "الوضع المالي العام".`;
          els.budgetFormError.classList.remove('hidden');
          return;
        }
        state.monthlyBudget = Math.round((state.monthlyBudget + delta) * 100) / 100;
        recordGeneralTransaction('to_budget', delta, 'إضافة لميزانية المصروفات', toLocalDateInputValue(new Date()));
      } else {
        if (delta > state.monthlyBudget) {
          els.budgetFormError.textContent = `ميزانية الشهر الحالية هي ${formatAmount(state.monthlyBudget)} ${curr.symbol} فقط.`;
          els.budgetFormError.classList.remove('hidden');
          return;
        }
        state.monthlyBudget = Math.round((state.monthlyBudget - delta) * 100) / 100;
        recordGeneralTransaction('from_budget', delta, 'إرجاع فائض من ميزانية المصروفات', toLocalDateInputValue(new Date()));
      }
    }

    state.alertThreshold = parseInt(els.alertThresholdRange.value, 10) || 80;
    Storage.saveState(state);
    closeModal('budgetModal');
    renderAll();

    if (delta > 0) {
      showToast(
        budgetOp === 'add'
          ? `تمت إضافة ${formatAmount(delta)} ${curr.symbol} للميزانية (خُصمت من الرئيسي)`
          : `تم إرجاع ${formatAmount(delta)} ${curr.symbol} للميزانية الرئيسية`,
        'success'
      );
    } else {
      showToast('تم تحديث إعدادات التنبيه', 'success');
    }
  }

  // البيانات والنسخ الاحتياطي
  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const payload = JSON.stringify(state, null, 2);
    downloadFile(payload, `masarifi-backup-${toLocalDateInputValue(new Date())}.json`, 'application/json');
    showToast('تم تنزيل النسخة الاحتياطية (JSON)', 'success');
  }

  function exportCsv() {
    const curr = getCurrency();
    const header = ['التاريخ', 'القسم', 'المبلغ', 'العملة', 'ملاحظة'];
    const rows = state.expenses
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((tx) => {
        const cat = getCategoryById(tx.categoryId);
        return [
          tx.date,
          cat.name,
          tx.amount,
          curr.symbol,
          `"${(tx.note || '').replace(/"/g, '""')}"`
        ].join(',');
      });
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    downloadFile(csv, `masarifi-expenses-${toLocalDateInputValue(new Date())}.csv`, 'text/csv;charset=utf-8');
    showToast('تم تصدير ملف إكسل (CSV)', 'success');
  }

  function handleImportJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        state = Storage.sanitizeState(parsed);
        Storage.saveState(state);
        closeModal('dataModal');
        renderAll();
        showToast('تم استيراد البيانات بنجاح', 'success');
      } catch {
        showToast('ملف النسخة الاحتياطية غير صالح', 'danger');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  }

  function loadDemoData() {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const maxDay = Math.max(1, today.getDate());
    const d = (offset) => `${y}-${m}-${String(Math.max(1, maxDay - offset)).padStart(2, '0')}`;

    const isSar = state.currency === 'SAR';
    const mult = isSar ? 0.25 : 1;

    state.monthlyBudget = Math.round(12000 * mult);
    state.alertThreshold = 80;
    if (state.generalTransactions.length === 0) {
      const todayStr = toLocalDateInputValue(today);
      recordGeneralTransaction('fund', Math.round(25000 * mult), 'رصيد رئيسي تجريبي', todayStr);
      recordGeneralTransaction('to_budget', state.monthlyBudget, 'تخصيص لميزانية الشهر', todayStr);
    }
    state.expenses = [
      { id: 'demo_1', amount: Math.round(1450 * mult), categoryId: 'food', note: 'مقاضي الشهر والسوبر ماركت', date: d(0), createdAt: 6 },
      { id: 'demo_2', amount: Math.round(620 * mult), categoryId: 'car', note: 'تفويلة بنزين وصيانة سريعة', date: d(1), createdAt: 5 },
      { id: 'demo_3', amount: Math.round(1850 * mult), categoryId: 'bills', note: 'فاتورة الكهرباء والإنترنت', date: d(2), createdAt: 4 },
      { id: 'demo_4', amount: Math.round(3200 * mult), categoryId: 'schools', note: 'قسط المدرسة والكتب', date: d(3), createdAt: 3 },
      { id: 'demo_5', amount: Math.round(480 * mult), categoryId: 'transport', note: 'مشاوير ومواصلات الأسبوع', date: d(4), createdAt: 2 },
      { id: 'demo_6', amount: Math.round(950 * mult), categoryId: 'outings', note: 'خروجة العائلة يوم الجمعة', date: d(5), createdAt: 1 },
      { id: 'demo_7', amount: Math.round(1350 * mult), categoryId: 'food', note: 'خضار وفاكهة ولحوم', date: d(6), createdAt: 0 }
    ];

    viewYear = y;
    viewMonth = today.getMonth();
    Storage.saveState(state);
    renderAll();
    showToast('تمت إضافة بيانات تجريبية للمعاينة', 'success');
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
  }

  /* ================= تصفير البرنامج والرقم السري ================= */

  function setResetPinTab(tab) {
    const mode = tab === 'change' ? 'change' : 'reset';
    els.resetPinTabs.forEach((btn) => {
      const isMatch = btn.dataset.pinTab === mode;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    els.resetConfirmForm.classList.toggle('hidden', mode !== 'reset');
    els.changePinForm.classList.toggle('hidden', mode !== 'change');
    els.resetPinError.classList.add('hidden');
    els.changePinError.classList.add('hidden');

    if (mode === 'reset') {
      els.defaultPinHint.classList.toggle('hidden', state.resetPin !== '1234');
      setTimeout(() => els.resetPinInput.focus(), 50);
    } else {
      els.currentPinInput.placeholder = state.resetPin === '1234' ? 'الافتراضي: 1234' : 'أدخل الرقم السري الحالي';
      setTimeout(() => els.currentPinInput.focus(), 50);
    }
  }

  function openResetPinModal(tab = 'reset') {
    els.resetPinInput.value = '';
    els.currentPinInput.value = '';
    els.newPinInput.value = '';
    els.confirmNewPinInput.value = '';
    els.resetPinError.classList.add('hidden');
    els.changePinError.classList.add('hidden');
    setResetPinTab(tab);
    els.resetPinModal.classList.remove('hidden');
  }

  function executeFullReset() {
    const keepPin = state.resetPin;
    const keepTheme = state.theme;
    const keepCurrency = state.currency;
    state = Storage.resetState(keepPin, keepTheme, keepCurrency);

    const today = new Date();
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();

    selectedCategoryId = state.categories[0].id;
    selectedPotId = state.savingsPots[0].id;
    selectedIncomeSourceId = state.incomeSources[0].id;
    selectedDebtCategoryId = state.debtCategories[0].id;
    els.searchTxInput.value = '';
    els.filterCategorySelect.value = 'all';
    els.filterGeneralTypeSelect.value = 'all';
    els.filterSavingsPotSelect.value = 'all';
    els.filterSavingsTypeSelect.value = 'all';
    els.filterDebtCategorySelect.value = 'all';
    els.filterDebtStatusSelect.value = 'all';

    closeModal('resetPinModal');
    closeModal('dataModal');
    resetExpenseForm();
    resetGeneralForm();
    setGeneralOperation('fund');
    resetSavingsForm();
    setSavingsOperation('deposit');
    resetDebtForms();
    setDebtOp('new');
    renderAll();
    showToast('تم تصفير البرنامج ومسح جميع العمليات بنجاح', 'success');
  }

  function handleResetConfirmSubmit(e) {
    e.preventDefault();
    const entered = els.resetPinInput.value.trim();
    if (!entered) {
      els.resetPinError.textContent = 'يرجى إدخال الرقم السري أولاً.';
      els.resetPinError.classList.remove('hidden');
      els.resetPinInput.focus();
      return;
    }
    if (entered !== state.resetPin) {
      els.resetPinError.textContent = 'الرقم السري غير صحيح! لم يتم مسح أي بيانات.';
      els.resetPinError.classList.remove('hidden');
      els.resetPinInput.select();
      return;
    }
    executeFullReset();
  }

  function handleChangePinSubmit(e) {
    e.preventDefault();
    const currEntered = els.currentPinInput.value.trim();
    const nextPin = els.newPinInput.value.trim();
    const confirmPin = els.confirmNewPinInput.value.trim();

    if (currEntered !== state.resetPin) {
      els.changePinError.textContent = 'الرقم السري الحالي غير صحيح.';
      els.changePinError.classList.remove('hidden');
      els.currentPinInput.focus();
      return;
    }
    if (nextPin.length < 4) {
      els.changePinError.textContent = 'الرقم السري الجديد يجب أن يكون 4 أرقام أو أحرف على الأقل.';
      els.changePinError.classList.remove('hidden');
      els.newPinInput.focus();
      return;
    }
    if (nextPin !== confirmPin) {
      els.changePinError.textContent = 'الرقم السري الجديد وتأكيده غير متطابقين.';
      els.changePinError.classList.remove('hidden');
      els.confirmNewPinInput.focus();
      return;
    }

    state.resetPin = nextPin;
    Storage.saveState(state);
    els.currentPinInput.value = '';
    els.newPinInput.value = '';
    els.confirmNewPinInput.value = '';
    setResetPinTab('reset');
    showToast('تم تحديث الرقم السري بنجاح', 'success');
  }

  function bindEvents() {
    els.themeToggleBtn.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      Storage.saveState(state);
      applyTheme();
    });

    els.prevMonthBtn.addEventListener('click', () => {
      viewMonth -= 1;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear -= 1;
      }
      resetExpenseForm();
      renderAll();
    });

    els.nextMonthBtn.addEventListener('click', () => {
      viewMonth += 1;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear += 1;
      }
      resetExpenseForm();
      renderAll();
    });

    els.currentMonthLabel.addEventListener('click', () => {
      const today = new Date();
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
      resetExpenseForm();
      renderAll();
    });

    els.currencyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCurr = btn.dataset.currency;
        if (nextCurr && nextCurr !== state.currency) {
          state.currency = nextCurr;
          Storage.saveState(state);
          renderAll();
          showToast(`تم تغيير العملة إلى ${getCurrency().name}`);
        }
      });
    });

    els.quickAmountChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const addVal = parseFloat(chip.dataset.add) || 0;
        const currVal = parseFloat(els.amountInput.value) || 0;
        els.amountInput.value = currVal + addVal;
        els.amountInput.focus();
      });
    });

    els.amountInput.addEventListener('input', () => els.formErrorMsg.classList.add('hidden'));
    els.expenseForm.addEventListener('submit', handleExpenseSubmit);
    els.cancelExpenseEditBtn.addEventListener('click', () => {
      resetExpenseForm();
      showToast('تم إلغاء تعديل المصروف');
    });
    els.manageCategoriesBtn.addEventListener('click', () => openCategoryManager('expense'));
    els.newCategoryForm.addEventListener('submit', handleNewCategorySubmit);

    // أزرار نافذة تفاصيل المصروف
    els.detailEditExpenseBtn.addEventListener('click', () => {
      const tx = state.expenses.find((e) => e.id === activeDetailExpenseId);
      closeModal('expenseDetailsModal');
      if (tx) startEditExpense(tx);
    });
    els.detailDeleteExpenseBtn.addEventListener('click', () => {
      const id = activeDetailExpenseId;
      closeModal('expenseDetailsModal');
      if (id) deleteExpense(id);
    });

    els.openBudgetBtn.addEventListener('click', openBudgetModal);
    els.editBudgetInlineBtn.addEventListener('click', openBudgetModal);
    els.budgetOpBtns.forEach((btn) => {
      btn.addEventListener('click', () => setBudgetOp(btn.dataset.budgetOp));
    });
    els.monthlyBudgetInput.addEventListener('input', () => els.budgetFormError.classList.add('hidden'));
    els.budgetForm.addEventListener('submit', handleBudgetSubmit);
    els.alertThresholdRange.addEventListener('input', () => {
      els.thresholdPercentValue.textContent = `${els.alertThresholdRange.value}%`;
    });

    els.chartTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChartTab = btn.dataset.chartTab;
        els.chartTabBtns.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });
        const monthExpenses = getMonthExpenses();
        const total = monthExpenses.reduce((s, tx) => s + tx.amount, 0);
        const totalsByCat = aggregateByCategory(monthExpenses, total);
        renderCharts(monthExpenses, total, totalsByCat);
      });
    });

    els.searchTxInput.addEventListener('input', () => renderTransactions(getMonthExpenses()));
    els.filterCategorySelect.addEventListener('change', () => renderTransactions(getMonthExpenses()));

    els.openDataBtn.addEventListener('click', () => els.dataModal.classList.remove('hidden'));
    els.openResetPinBtn.addEventListener('click', () => openResetPinModal('reset'));
    els.openChangePinBtn.addEventListener('click', () => {
      closeModal('dataModal');
      openResetPinModal('change');
    });
    els.exportJsonBtn.addEventListener('click', exportJson);
    els.exportCsvBtn.addEventListener('click', exportCsv);
    els.importJsonInput.addEventListener('change', handleImportJson);
    els.clearAllDataBtn.addEventListener('click', () => {
      closeModal('dataModal');
      openResetPinModal('reset');
    });

    els.resetPinTabs.forEach((btn) => {
      btn.addEventListener('click', () => setResetPinTab(btn.dataset.pinTab));
    });
    els.resetPinInput.addEventListener('input', () => els.resetPinError.classList.add('hidden'));
    els.resetConfirmForm.addEventListener('submit', handleResetConfirmSubmit);
    els.currentPinInput.addEventListener('input', () => els.changePinError.classList.add('hidden'));
    els.newPinInput.addEventListener('input', () => els.changePinError.classList.add('hidden'));
    els.confirmNewPinInput.addEventListener('input', () => els.changePinError.classList.add('hidden'));
    els.changePinForm.addEventListener('submit', handleChangePinSubmit);

    // أحداث الوضع المالي العام ومصادر الدخل
    els.manageIncomeSourcesBtn.addEventListener('click', () => openCategoryManager('income'));
    els.generalGoToDebtsBtn.addEventListener('click', () => setActiveMainView('debts'));
    els.generalOpBtns.forEach((btn) => {
      btn.addEventListener('click', () => setGeneralOperation(btn.dataset.genOp));
    });

    els.generalQuickChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const addVal = parseFloat(chip.dataset.addGeneral) || 0;
        const currVal = parseFloat(els.generalAmountInput.value) || 0;
        els.generalAmountInput.value = currVal + addVal;
        els.generalAmountInput.focus();
      });
    });

    els.generalAmountInput.addEventListener('input', () => els.generalFormError.classList.add('hidden'));
    els.generalForm.addEventListener('submit', handleGeneralSubmit);
    els.filterGeneralTypeSelect.addEventListener('change', () => renderGeneralHistory(getCurrency()));
    els.generalQuickBudgetBtn.addEventListener('click', () => {
      setGeneralOperation('to_budget');
      els.generalAmountInput.focus();
    });

    els.goToGeneralFromSavingsBtn.addEventListener('click', () => {
      setActiveMainView('general');
      setGeneralOperation('fund');
      els.generalAmountInput.focus();
    });

    // أحداث التنقل الرئيسي والادخار والاستثمار
    els.mainNavTabs.forEach((tab) => {
      tab.addEventListener('click', () => setActiveMainView(tab.dataset.mainView));
    });

    els.savingsOpBtns.forEach((btn) => {
      btn.addEventListener('click', () => setSavingsOperation(btn.dataset.op));
    });

    els.savingsQuickChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const addVal = parseFloat(chip.dataset.addSaving) || 0;
        const currVal = parseFloat(els.savingsAmountInput.value) || 0;
        els.savingsAmountInput.value = currVal + addVal;
        els.savingsAmountInput.focus();
      });
    });

    els.savingsAmountInput.addEventListener('input', () => els.savingsFormError.classList.add('hidden'));
    els.savingsPotSelect.addEventListener('change', () => {
      selectedPotId = els.savingsPotSelect.value;
      els.savingsFormError.classList.add('hidden');
      renderSavingsView();
    });

    els.recordAsExpenseCheck.addEventListener('change', () => {
      els.linkExpenseCategoryWrap.classList.toggle('hidden', !els.recordAsExpenseCheck.checked);
    });

    els.savingsForm.addEventListener('submit', handleSavingsSubmit);
    els.filterSavingsPotSelect.addEventListener('change', () => renderSavingsHistory(getCurrency()));
    els.filterSavingsTypeSelect.addEventListener('change', () => renderSavingsHistory(getCurrency()));

    els.openNewPotBtn.addEventListener('click', openPotModal);
    els.potKindBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        newPotKind = btn.dataset.kind === 'investment' ? 'investment' : 'savings';
        updatePotKindButtons();
      });
    });
    els.potForm.addEventListener('submit', handlePotSubmit);

    // أحداث الديون الخارجية
    els.debtOpBtns.forEach((btn) => {
      btn.addEventListener('click', () => setDebtOp(btn.dataset.debtOp));
    });
    els.manageDebtCategoriesBtn.addEventListener('click', () => openCategoryManager('debt'));
    els.debtTitleInput.addEventListener('input', () => els.debtFormError.classList.add('hidden'));
    els.debtAmountInput.addEventListener('input', () => els.debtFormError.classList.add('hidden'));
    els.newDebtForm.addEventListener('submit', handleNewDebtSubmit);

    els.payDebtSelect.addEventListener('change', () => {
      const curr = getCurrency();
      const chosen = state.debts.find((d) => d.id === els.payDebtSelect.value);
      els.payDebtRemainingHint.textContent = chosen
        ? `المتبقي للسداد: ${formatAmount(getDebtRemaining(chosen))} ${curr.symbol}`
        : `المتبقي للسداد: 0 ${curr.symbol}`;
      els.payDebtFormError.classList.add('hidden');
    });
    els.payFullDebtChipBtn.addEventListener('click', () => {
      const chosen = state.debts.find((d) => d.id === els.payDebtSelect.value);
      if (chosen) {
        els.payDebtAmountInput.value = getDebtRemaining(chosen);
        els.payDebtFormError.classList.add('hidden');
        els.payDebtAmountInput.focus();
      }
    });
    els.payDebtAmountInput.addEventListener('input', () => els.payDebtFormError.classList.add('hidden'));
    els.goToGeneralFromDebtBtn.addEventListener('click', () => {
      setActiveMainView('general');
      setGeneralOperation('fund');
      els.generalAmountInput.focus();
    });
    els.payDebtForm.addEventListener('submit', handlePayDebtSubmit);
    els.filterDebtCategorySelect.addEventListener('change', () => renderDebtsList(getCurrency()));
    els.filterDebtStatusSelect.addEventListener('change', () => renderDebtsList(getCurrency()));

    els.detailPayDebtBtn.addEventListener('click', () => {
      const debt = state.debts.find((d) => d.id === activeDetailDebtId);
      closeModal('debtDetailsModal');
      if (debt) {
        const curr = getCurrency();
        setDebtOp('pay');
        els.payDebtSelect.value = debt.id;
        els.payDebtRemainingHint.textContent = `المتبقي للسداد: ${formatAmount(getDebtRemaining(debt))} ${curr.symbol}`;
        els.payDebtAmountInput.focus();
      }
    });
    els.detailDeleteDebtBtn.addEventListener('click', () => {
      const debt = state.debts.find((d) => d.id === activeDetailDebtId);
      if (debt) deleteDebt(debt);
    });
    els.detailEditDebtAmountBtn.addEventListener('click', () => {
      const debt = state.debts.find((d) => d.id === activeDetailDebtId);
      if (debt) openAdjustModal('debt_amount', debt.id);
    });

    // نافذة تعديل القسم / المبلغ
    els.adjustModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => setAdjustMode(btn.dataset.adjustMode));
    });
    els.adjustAmountInput.addEventListener('input', () => {
      els.adjustFormError.classList.add('hidden');
      updateAdjustPreview();
    });
    els.adjustForm.addEventListener('submit', handleAdjustSubmit);

    els.catDetailAdjustBtn.addEventListener('click', () => {
      const catId = activeDetailCategoryId;
      closeModal('categoryDetailsModal');
      if (catId) openAdjustModal('expense_category', catId);
    });

    els.loadDemoBtn.addEventListener('click', loadDemoData);

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
      }
    });
  }

  function init() {
    resetExpenseForm();
    resetGeneralForm();
    setGeneralOperation('fund');
    resetSavingsForm();
    setSavingsOperation('deposit');
    resetDebtForms();
    setDebtOp('new');
    bindEvents();
    renderAll();

    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})(window);
