(function () {
  const {
    ORIGINAL_PDF_URL,
    PANDA_GREETING,
    CATEGORY_META,
    SHICHEN_DATA,
    getShichenByHour,
  } = window.PandaShichenData;

  const state = {
    selectedMinutes: 600, // default 10:00
    selectedShichenId: 'mi',
    activeCategory: 'all',
  };

  const els = {
    pandaGreeting: document.getElementById('pandaGreeting'),
    headerPdfLink: document.getElementById('headerPdfLink'),
    nowBtn: document.getElementById('nowBtn'),
    liveClockBadge: document.getElementById('liveClockBadge'),
    timeInput: document.getElementById('timeInput'),
    timeSlider: document.getElementById('timeSlider'),
    shichenDial: document.getElementById('shichenDial'),
    shichenPills: document.getElementById('shichenPills'),
    shichenBanner: document.getElementById('shichenBanner'),
    categoryTabs: document.getElementById('categoryTabs'),
    cardsGrid: document.getElementById('cardsGrid'),
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function minutesToTimeString(totalMinutes) {
    const m = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
    const hh = Math.floor(m / 60);
    const mm = m % 60;
    return `${pad2(hh)}:${pad2(mm)}`;
  }

  function getSelectedShichen() {
    return SHICHEN_DATA.find((s) => s.id === state.selectedShichenId) || SHICHEN_DATA[0];
  }

  function setTimeByMinutes(totalMinutes) {
    const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
    state.selectedMinutes = normalized;
    const hour = Math.floor(normalized / 60);
    const shichen = getShichenByHour(hour);
    state.selectedShichenId = shichen.id;
    syncTimeControls();
    renderAll();
  }

  function selectShichenById(id) {
    const shichen = SHICHEN_DATA.find((s) => s.id === id);
    if (!shichen) return;
    state.selectedShichenId = shichen.id;
    // Set representative midpoint time for that Shichen (e.g. 子 -> 00:00, 丑 -> 02:00)
    const midHour = shichen.startHour === 23 ? 0 : shichen.startHour + 1;
    state.selectedMinutes = midHour * 60;
    syncTimeControls();
    renderAll();
  }

  function syncTimeControls() {
    els.timeInput.value = minutesToTimeString(state.selectedMinutes);
    els.timeSlider.value = String(state.selectedMinutes);
  }

  function setToCurrentTime() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    setTimeByMinutes(mins);
  }

  function updateLiveClockBadge() {
    const now = new Date();
    const currentShichen = getShichenByHour(now.getHours());
    els.liveClockBadge.textContent = `現在 ${pad2(now.getHours())}:${pad2(now.getMinutes())}（${currentShichen.name}）`;
  }

  // Geometry helper for SVG annular sector
  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  function describeSector(cx, cy, rInner, rOuter, startDeg, endDeg) {
    const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
    const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
    const p3 = polarToCartesian(cx, cy, rInner, endDeg);
    const p4 = polarToCartesian(cx, cy, rInner, startDeg);
    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      'Z',
    ].join(' ');
  }

  function renderDial() {
    const cx = 160;
    const cy = 160;
    const rOuter = 148;
    const rInner = 76;
    const selected = getSelectedShichen();

    const parts = [];

    // Subtle outer decorative ring
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="154" fill="none" stroke="#e4d9c5" stroke-width="1.5" stroke-dasharray="3 4" />`
    );

    SHICHEN_DATA.forEach((item, index) => {
      // Index 0 (子, 23-1) centered at 0 deg (top = midnight), each segment = 30 deg
      const centerDeg = index * 30;
      const startDeg = centerDeg - 15;
      const endDeg = centerDeg + 15;
      const isSelected = item.id === selected.id;

      let fill = '#f4ecdc';
      if (!item.available) {
        fill = '#ece6db';
      } else if (item.phase === 'night' || item.phase === 'evening') {
        fill = '#eae5dc';
      } else {
        fill = '#f8f0df';
      }
      if (isSelected) {
        fill = item.accentColor;
      }

      const d = describeSector(cx, cy, rInner, rOuter, startDeg, endDeg);
      const kanjiPos = polarToCartesian(cx, cy, 122, centerDeg);
      const timePos = polarToCartesian(cx, cy, 94, centerDeg);

      const textFill = isSelected ? '#ffffff' : item.available ? '#2b241f' : '#9c8f7e';
      const subFill = isSelected ? 'rgba(255,255,255,0.9)' : '#7b6e60';

      parts.push(`
        <g class="dial-slice ${isSelected ? 'is-selected' : ''} ${!item.available ? 'is-unavailable' : ''}"
           data-id="${item.id}" role="button" tabindex="0" aria-label="${item.name} ${item.timeLabel}">
          <path class="slice-path" d="${d}" fill="${fill}" />
          <text class="slice-kanji" x="${kanjiPos.x.toFixed(1)}" y="${kanjiPos.y.toFixed(1)}" fill="${textFill}">${item.kanji}</text>
          <text class="slice-time" x="${timePos.x.toFixed(1)}" y="${timePos.y.toFixed(1)}" fill="${subFill}">${item.shortTime}</text>
        </g>
      `);
    });

    // Time pointer indicator on the inner ring edge
    const angleDeg = (state.selectedMinutes / 1440) * 360;
    const tip = polarToCartesian(cx, cy, rInner + 6, angleDeg);
    const base = polarToCartesian(cx, cy, rInner - 8, angleDeg);
    parts.push(
      `<line x1="${base.x.toFixed(1)}" y1="${base.y.toFixed(1)}" x2="${tip.x.toFixed(1)}" y2="${tip.y.toFixed(1)}" stroke="#c24933" stroke-width="3.5" stroke-linecap="round" />`
    );

    // Center circle
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${rInner - 4}" fill="#fffdf8" stroke="#e4d9c5" stroke-width="2" />`
    );
    parts.push(`<text class="dial-center-title" x="${cx}" y="${cy - 8}">${selected.name}</text>`);
    parts.push(`<text class="dial-center-sub" x="${cx}" y="${cy + 13}">${selected.timeLabel}</text>`);
    parts.push(`<text class="dial-center-organ" x="${cx}" y="${cy + 33}">${selected.organShort}</text>`);

    els.shichenDial.innerHTML = parts.join('');

    els.shichenDial.querySelectorAll('.dial-slice').forEach((node) => {
      node.addEventListener('click', () => selectShichenById(node.dataset.id));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectShichenById(node.dataset.id);
        }
      });
    });
  }

  function renderPills() {
    const selected = getSelectedShichen();
    els.shichenPills.innerHTML = SHICHEN_DATA.map((item) => {
      const isSelected = item.id === selected.id;
      return `
        <button
          type="button"
          class="shichen-pill ${isSelected ? 'is-selected' : ''} ${item.isSupplement ? 'is-supplement' : ''}"
          data-id="${item.id}"
          title="${item.name}（${item.timeLabel}・${item.organShort}${item.isSupplement ? '・PDF未収録の補足' : ''}）"
        >
          <span class="pill-top">${item.kanji}の刻${item.isSupplement ? '<sup class="pill-sup">補</sup>' : ''}</span>
          <span class="pill-sub">${item.organShort}</span>
        </button>
      `;
    }).join('');

    els.shichenPills.querySelectorAll('.shichen-pill').forEach((btn) => {
      btn.addEventListener('click', () => selectShichenById(btn.dataset.id));
    });
  }

  function renderBanner() {
    const s = getSelectedShichen();
    const supplementNotice = s.isSupplement
      ? `
        <div class="supplement-notice" role="note">
          <span aria-hidden="true">📝</span>
          <span><strong>【注記：原稿PDF未収録の補足】</strong>「${s.name}」は元の原稿PDFには収録されていないため、伝統的な十二時辰養生法にもとづき本アプリ用に独自に補足した内容です。</span>
        </div>
      `
      : '';

    els.shichenBanner.innerHTML = `
      <div class="banner-left">
        <div class="zodiac-seal" style="background: ${s.accentColor};">
          <span class="seal-emoji">${s.emoji}</span>
          <span class="seal-kanji">${s.kanji}</span>
        </div>
        <div>
          <div class="banner-title-row">
            <h2><ruby>${s.kanji}<rt>${s.reading}</rt></ruby>の刻</h2>
            <span class="banner-time-tag">${s.timeLabel}</span>
            ${s.isSupplement ? '<span class="supplement-badge">※PDF未収録・補足</span>' : ''}
          </div>
          <div class="banner-meridian-row">
            <span class="meridian-chip">経絡：${s.meridianFlow}</span>
            <a class="source-link-chip" href="${ORIGINAL_PDF_URL}" target="_blank" rel="noopener noreferrer">
              📄 ${s.sourceIssue} / ${s.pdfPages} ↗
            </a>
          </div>
        </div>
      </div>
      ${supplementNotice}
      <div class="panda-tip-box">
        <span aria-hidden="true">🐼</span>
        <span><strong>藩宝（パンバオ）のひとこと：</strong>${s.pandaTip}</span>
      </div>
    `;
  }

  function renderCategoryTabs() {
    const s = getSelectedShichen();
    if (!s.available) {
      els.categoryTabs.innerHTML = '';
      return;
    }

    const tabs = [{ key: 'all', label: 'すべて表示（6項目）', icon: '📚' }, ...CATEGORY_META];
    els.categoryTabs.innerHTML = tabs
      .map(
        (t) => `
        <button
          type="button"
          role="tab"
          aria-selected="${state.activeCategory === t.key}"
          class="cat-tab ${state.activeCategory === t.key ? 'is-active' : ''}"
          data-cat="${t.key}"
        >
          ${t.icon} ${t.label}
        </button>
      `
      )
      .join('');

    els.categoryTabs.querySelectorAll('.cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.cat;
        renderCategoryTabs();
        renderCards();
      });
    });
  }

  function renderCards() {
    const s = getSelectedShichen();

    if (!s.available || !s.sections) {
      els.cardsGrid.className = 'cards-grid is-single';
      els.cardsGrid.innerHTML = `
        <article class="unavailable-card">
          <h3>${s.name}（${s.timeLabel}・${s.organShort}）は原稿PDFに未収録です</h3>
          <p>
            今回の原稿PDFには「子・丑・寅・辰・巳・午・申・酉・戌・亥」の10時辰（全20ページ）が収録されており、「卯の刻」「未の刻」は含まれていません。
            時計盤やボタンから他の時間帯を選んでご覧ください。
          </p>
          <a class="btn btn-pdf" href="${ORIGINAL_PDF_URL}" target="_blank" rel="noopener noreferrer">
            📄 原稿PDFを確認する
          </a>
        </article>
      `;
      return;
    }

    const visibleCats =
      state.activeCategory === 'all'
        ? CATEGORY_META
        : CATEGORY_META.filter((c) => c.key === state.activeCategory);

    els.cardsGrid.className = `cards-grid ${visibleCats.length === 1 ? 'is-single' : ''}`;

    els.cardsGrid.innerHTML = visibleCats
      .map((meta) => {
        const sec = s.sections[meta.key];
        const paragraphs = sec.body.map((line) => `<p>${line}</p>`).join('');

        let extraTags = '';
        if (sec.points && sec.points.length) {
          extraTags = `
            <div class="tag-list">
              ${sec.points.map((pt) => `<span class="tag-pill is-point">ツボ：${pt}</span>`).join('')}
            </div>
          `;
        } else if (sec.foods && sec.foods.length) {
          extraTags = `
            <div class="tag-list">
              ${sec.foods.map((fd) => `<span class="tag-pill is-food">🍽️ ${fd}</span>`).join('')}
            </div>
          `;
        }

        return `
          <article class="info-card" style="--card-accent: ${meta.color};">
            <div class="card-kicker">
              <span aria-hidden="true">${meta.icon}</span>
              <span>${meta.label}</span>
            </div>
            <h3 class="card-title">${sec.title}</h3>
            <div class="card-body">${paragraphs}</div>
            ${extraTags}
          </article>
        `;
      })
      .join('');
  }

  function renderAll() {
    renderDial();
    renderPills();
    renderBanner();
    renderCategoryTabs();
    renderCards();
  }

  function init() {
    els.pandaGreeting.textContent = PANDA_GREETING;
    els.headerPdfLink.href = ORIGINAL_PDF_URL;

    els.timeInput.addEventListener('input', (e) => {
      const [hh, mm] = e.target.value.split(':').map(Number);
      if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
        setTimeByMinutes(hh * 60 + mm);
      }
    });

    els.timeSlider.addEventListener('input', (e) => {
      setTimeByMinutes(Number(e.target.value));
    });

    els.nowBtn.addEventListener('click', () => {
      setToCurrentTime();
    });

    updateLiveClockBadge();
    setInterval(updateLiveClockBadge, 30000);

    // Initialize to current time!
    setToCurrentTime();
  }

  init();
})();
