(function (global) {
  'use strict';

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  }

  function describeArc(cx, cy, rOuter, rInner, startAngle, endAngle) {
    const startOuter = polarToCartesian(cx, cy, rOuter, endAngle);
    const endOuter = polarToCartesian(cx, cy, rOuter, startAngle);
    const startInner = polarToCartesian(cx, cy, rInner, endAngle);
    const endInner = polarToCartesian(cx, cy, rInner, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      'M', startOuter.x.toFixed(2), startOuter.y.toFixed(2),
      'A', rOuter, rOuter, 0, largeArc, 0, endOuter.x.toFixed(2), endOuter.y.toFixed(2),
      'L', endInner.x.toFixed(2), endInner.y.toFixed(2),
      'A', rInner, rInner, 0, largeArc, 1, startInner.x.toFixed(2), startInner.y.toFixed(2),
      'Z'
    ].join(' ');
  }

  function renderDonutChart(container, breakdownEl, items, totalAmount, currencySymbol, formatAmount, centerLabel = 'إجمالي الشهر', onEditItem = null, onViewItem = null) {
    container.innerHTML = '';
    breakdownEl.innerHTML = '';

    if (!items.length || totalAmount <= 0) return;

    const svgNS = 'http://www.w3.org/2000/svg';
    const size = 240;
    const cx = size / 2;
    const cy = size / 2;
    const rOuter = 104;
    const rInner = 68;

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'رسم بياني يوضح توزيع المصروفات حسب القسم');

    const centerTitle = document.createElementNS(svgNS, 'text');
    centerTitle.setAttribute('x', cx);
    centerTitle.setAttribute('y', cy - 14);
    centerTitle.setAttribute('text-anchor', 'middle');
    centerTitle.setAttribute('class', 'donut-center-title');
    centerTitle.textContent = centerLabel;

    const centerValue = document.createElementNS(svgNS, 'text');
    centerValue.setAttribute('x', cx);
    centerValue.setAttribute('y', cy + 12);
    centerValue.setAttribute('text-anchor', 'middle');
    centerValue.setAttribute('class', 'donut-center-value');
    centerValue.textContent = formatAmount(totalAmount);

    const centerSub = document.createElementNS(svgNS, 'text');
    centerSub.setAttribute('x', cx);
    centerSub.setAttribute('y', cy + 31);
    centerSub.setAttribute('text-anchor', 'middle');
    centerSub.setAttribute('class', 'donut-center-sub');
    centerSub.textContent = currencySymbol;

    const slices = [];
    const rows = [];

    function highlightCategory(activeId) {
      if (!activeId) {
        centerTitle.textContent = centerLabel;
        centerValue.textContent = formatAmount(totalAmount);
        centerSub.textContent = currencySymbol;
        slices.forEach((s) => {
          s.el.classList.remove('active');
          s.el.style.opacity = '1';
        });
        rows.forEach((r) => r.el.classList.remove('active'));
        return;
      }

      const found = items.find((i) => i.category.id === activeId);
      if (!found) return;

      centerTitle.textContent = found.category.name;
      centerValue.textContent = formatAmount(found.total);
      centerSub.textContent = `${found.percent.toFixed(1)}% (${currencySymbol})`;

      slices.forEach((s) => {
        const match = s.id === activeId;
        s.el.classList.toggle('active', match);
        s.el.style.opacity = match ? '1' : '0.45';
      });

      rows.forEach((r) => {
        r.el.classList.toggle('active', r.id === activeId);
      });
    }

    if (items.length === 1) {
      const only = items[0];
      const ring = document.createElementNS(svgNS, 'circle');
      ring.setAttribute('cx', cx);
      ring.setAttribute('cy', cy);
      ring.setAttribute('r', (rOuter + rInner) / 2);
      ring.setAttribute('fill', 'none');
      ring.setAttribute('stroke', only.category.color);
      ring.setAttribute('stroke-width', rOuter - rInner);
      ring.setAttribute('class', 'donut-slice');
      ring.addEventListener('mouseenter', () => highlightCategory(only.category.id));
      ring.addEventListener('mouseleave', () => highlightCategory(null));
      svg.appendChild(ring);
      slices.push({ id: only.category.id, el: ring });
    } else {
      let currentAngle = 0;
      const gapDeg = 1.6;
      items.forEach((item) => {
        const sweep = (item.total / totalAmount) * 360;
        const startAngle = currentAngle + gapDeg / 2;
        const endAngle = currentAngle + sweep - gapDeg / 2;
        currentAngle += sweep;

        if (endAngle <= startAngle) return;

        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', describeArc(cx, cy, rOuter, rInner, startAngle, endAngle));
        path.setAttribute('fill', item.category.color);
        path.setAttribute('class', 'donut-slice');

        const titleEl = document.createElementNS(svgNS, 'title');
        titleEl.textContent = `${item.category.name}: ${formatAmount(item.total)} ${currencySymbol} (${item.percent.toFixed(1)}%)`;
        path.appendChild(titleEl);

        path.addEventListener('mouseenter', () => highlightCategory(item.category.id));
        path.addEventListener('mouseleave', () => highlightCategory(null));
        path.addEventListener('click', () => highlightCategory(item.category.id));

        svg.appendChild(path);
        slices.push({ id: item.category.id, el: path });
      });
    }

    svg.appendChild(centerTitle);
    svg.appendChild(centerValue);
    svg.appendChild(centerSub);
    container.appendChild(svg);

    // قائمة تفصيل الأقسام
    items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'breakdown-item';
      row.innerHTML = `
        <div class="breakdown-top">
          <span class="breakdown-name">
            <span class="breakdown-dot" style="background:${item.category.color}"></span>
            <span>${item.category.icon}</span>
            <span>${escapeHtml(item.category.name)}</span>
          </span>
          <span class="breakdown-numbers">
            <span class="breakdown-pct">${item.percent.toFixed(1)}%</span>
            <span>${formatAmount(item.total)} ${currencySymbol}</span>
            ${onViewItem ? '<button type="button" class="breakdown-edit-btn view-btn" title="عرض تفاصيل العمليات" aria-label="عرض عمليات القسم">العمليات</button>' : ''}
            ${onEditItem ? '<button type="button" class="breakdown-edit-btn edit-btn" title="تعديل بالزيادة أو النقصان" aria-label="تعديل إجمالي القسم">تعديل ✎</button>' : ''}
          </span>
        </div>
        <div class="breakdown-bar-track">
          <div class="breakdown-bar-fill" style="width:${Math.max(2, item.percent)}%;background:${item.category.color}"></div>
        </div>
      `;
      if (onViewItem) {
        row.querySelector('.view-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          onViewItem(item);
        });
      }
      if (onEditItem) {
        row.querySelector('.edit-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          onEditItem(item);
        });
      }
      row.addEventListener('mouseenter', () => highlightCategory(item.category.id));
      row.addEventListener('mouseleave', () => highlightCategory(null));
      row.addEventListener('click', () => highlightCategory(item.category.id));
      breakdownEl.appendChild(row);
      rows.push({ id: item.category.id, el: row });
    });
  }

  function renderDailyChart(container, dailyTotals, daysInMonth, currencySymbol, formatAmount) {
    container.innerHTML = '';
    const maxVal = Math.max(...dailyTotals, 0);

    if (maxVal <= 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-illustration" aria-hidden="true">📅</div>
          <h3>لا يوجد إنفاق يومي لعرضه</h3>
          <p>عند تسجيل مصروفات في هذا الشهر سيظهر توزيعها اليومي هنا.</p>
        </div>
      `;
      return;
    }

    const svgNS = 'http://www.w3.org/2000/svg';
    const width = 620;
    const height = 260;
    const padLeft = 52;
    const padRight = 14;
    const padTop = 20;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('direction', 'ltr');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'رسم بياني للإنفاق اليومي خلال الشهر');

    // خطوط شبكة أفقية
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const ratio = i / ticks;
      const y = padTop + plotH - ratio * plotH;
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', padLeft);
      line.setAttribute('x2', width - padRight);
      line.setAttribute('y1', y);
      line.setAttribute('y2', y);
      line.setAttribute('stroke', 'var(--border)');
      line.setAttribute('stroke-dasharray', i === 0 ? 'none' : '3 4');
      svg.appendChild(line);

      const labelVal = Math.round(maxVal * ratio);
      const label = document.createElementNS(svgNS, 'text');
      label.setAttribute('x', padLeft - 8);
      label.setAttribute('y', y + 4);
      label.setAttribute('text-anchor', 'end');
      label.setAttribute('font-size', '11');
      label.setAttribute('fill', 'var(--text-muted)');
      label.textContent = formatAmount(labelVal);
      svg.appendChild(label);
    }

    const slotW = plotW / daysInMonth;
    const barW = Math.max(6, Math.min(16, slotW * 0.65));

    for (let d = 0; d < daysInMonth; d++) {
      const val = dailyTotals[d] || 0;
      const x = padLeft + d * slotW + (slotW - barW) / 2;

      if (val > 0) {
        const barH = Math.max(4, (val / maxVal) * plotH);
        const y = padTop + plotH - barH;
        const rect = document.createElementNS(svgNS, 'rect');
        rect.setAttribute('x', x.toFixed(2));
        rect.setAttribute('y', y.toFixed(2));
        rect.setAttribute('width', barW.toFixed(2));
        rect.setAttribute('height', barH.toFixed(2));
        rect.setAttribute('rx', '4');
        rect.setAttribute('fill', 'var(--primary)');
        rect.setAttribute('class', 'daily-bar');

        const title = document.createElementNS(svgNS, 'title');
        title.textContent = `يوم ${d + 1}: ${formatAmount(val)} ${currencySymbol}`;
        rect.appendChild(title);
        svg.appendChild(rect);
      }

      const dayNum = d + 1;
      if (dayNum === 1 || (dayNum % 5 === 0 && daysInMonth - dayNum >= 2) || dayNum === daysInMonth) {
        const text = document.createElementNS(svgNS, 'text');
        text.setAttribute('x', (x + barW / 2).toFixed(2));
        text.setAttribute('y', height - 10);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', '11');
        text.setAttribute('fill', 'var(--text-muted)');
        text.textContent = String(dayNum);
        svg.appendChild(text);
      }
    }

    container.appendChild(svg);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  global.Masarifi = global.Masarifi || {};
  global.Masarifi.Charts = {
    renderDonutChart,
    renderDailyChart
  };
})(window);
