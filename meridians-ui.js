(function () {
  const { CLASSIC_VERSES, MERIDIANS, MOXA_GUIDE } = window.MeridianStudyData;
  const MASTERED_KEY = 'panda_meridian_mastered_v1';

  const studyState = {
    mode: 'shichen', // shichen | meridians | moxa
    groupFilter: 'all', // all | twelve | ren | du | extra
    search: '',
    blurVerses: false,
    mastered: loadMastered(),
  };

  const els = {
    modeNav: document.getElementById('modeNav'),
    shichenWorkspace: document.getElementById('shichenWorkspace'),
    meridiansWorkspace: document.getElementById('meridiansWorkspace'),
    moxaWorkspace: document.getElementById('moxaWorkspace'),
    lightbox: document.getElementById('atlasLightbox'),
    lightboxImg: document.getElementById('lightboxImg'),
    lightboxCaption: document.getElementById('lightboxCaption'),
    closeLightboxBtn: document.getElementById('closeLightboxBtn'),
  };

  function loadMastered() {
    try {
      const raw = localStorage.getItem(MASTERED_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr);
      }
    } catch (_) {}
    return new Set();
  }

  function saveMastered() {
    try {
      localStorage.setItem(MASTERED_KEY, JSON.stringify(Array.from(studyState.mastered)));
    } catch (_) {}
  }

  function openLightbox(src, caption) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = caption;
    els.lightboxCaption.textContent = caption;
    els.lightbox.hidden = false;
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
  }

  function buildBodySvg(m) {
    const viewLabel =
      m.bodyView === 'back' ? '背面示意' : m.bodyView === 'side' ? '侧面示意' : '正面示意';
    const dots = (m.svgDots || [])
      .map(
        ([cx, cy]) =>
          `<circle cx="${cx}" cy="${cy}" r="3.6" fill="#c24933" stroke="#fffdf8" stroke-width="1.2" />`
      )
      .join('');

    return `
      <div class="meridian-svg-box">
        <svg viewBox="0 0 140 245" role="img" aria-label="${m.name}循行示意图">
          <!-- Soft human silhouette -->
          <g fill="#f1e7d5" stroke="#cbbba1" stroke-width="1.4" stroke-linejoin="round">
            <circle cx="70" cy="22" r="13" />
            <path d="M 64 35 L 76 35 L 78 44 L 98 52 L 116 128 L 106 132 L 90 74 L 88 134 L 90 228 L 76 228 L 72 152 L 68 152 L 64 228 L 50 228 L 52 134 L 50 74 L 34 132 L 24 128 L 42 52 L 62 44 Z" />
          </g>
          <!-- Center reference line -->
          <line x1="70" y1="36" x2="70" y2="146" stroke="#e2d4bc" stroke-width="1" stroke-dasharray="3 3" />
          <!-- Highlighted Meridian Pathway -->
          <path d="${m.svgPath}" fill="none" stroke="#c24933" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          ${dots}
        </svg>
        <div class="meridian-svg-label">${viewLabel} · ${m.code}</div>
      </div>
    `;
  }

  function renderMeridiansView() {
    const masteredCount = studyState.mastered.size;
    const totalCount = MERIDIANS.length;
    const pct = Math.round((masteredCount / totalCount) * 100);

    const q = studyState.search.trim().toLowerCase();
    const filtered = MERIDIANS.filter((m) => {
      if (studyState.groupFilter !== 'all' && m.group !== studyState.groupFilter) return false;
      if (!q) return true;
      const hay = [
        m.name,
        m.shortName,
        m.shichen,
        m.route,
        m.verse.join(' '),
        m.keyPoints.map((p) => `${p.name} ${p.location} ${p.effect} ${p.moxa}`).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    const groups = [
      { key: 'all', label: `全部（${MERIDIANS.length}）` },
      { key: 'twelve', label: '十二正经（12）' },
      { key: 'ren', label: '任脉（24穴）' },
      { key: 'du', label: '督脉（28穴）' },
      { key: 'extra', label: '经外奇穴（头/躯干/四肢）' },
    ];

    els.meridiansWorkspace.innerHTML = `
      <section class="atlas-banner">
        <div class="atlas-header-row">
          <div>
            <h2>🧭 人体经络穴位自学图谱（十二正经 · 任脉 · 督脉 · 经外奇穴）</h2>
            <p style="font-size: 0.88rem; color: var(--ink-secondary);">
              点击下方插图可放大查看全身经络循行；每条经络均配有《分经歌诀》、重点穴位定位与艾灸/点按建议。
            </p>
          </div>
          <div class="atlas-progress-box">
            <div class="atlas-progress-label">
              <span>自学掌握进度</span>
              <span>${masteredCount} / ${totalCount} 项 (${pct}%)</span>
            </div>
            <div class="atlas-progress-track">
              <div class="atlas-progress-fill" style="width: ${pct}%;"></div>
            </div>
          </div>
        </div>
        <div class="atlas-figures">
          <figure class="atlas-figure-card" data-zoom-src="assets/meridian-front.jpg" data-zoom-cap="正面人体经络与任脉（中线红线）循行示意图">
            <img src="assets/meridian-front.jpg" alt="正面经络与任脉循行插图" />
            <figcaption>🔍 正面经络与任脉循行插图（点击放大）</figcaption>
          </figure>
          <figure class="atlas-figure-card" data-zoom-src="assets/meridian-back.jpg" data-zoom-cap="背面人体经络、督脉（脊柱红线）与足太阳膀胱经循行示意图">
            <img src="assets/meridian-back.jpg" alt="背面经络与督脉循行插图" />
            <figcaption>🔍 背面经络与督脉・膀胱经插图（点击放大）</figcaption>
          </figure>
        </div>
      </section>

      <section class="verses-panel">
        <div class="verses-top">
          <h3>📜 必背经穴总歌诀（自学核心口诀）</h3>
          <button type="button" id="toggleBlurBtn" class="btn btn-now" style="padding: 6px 14px; font-size: 0.8rem;">
            ${studyState.blurVerses ? '👁️ 显示歌诀原文' : '🧠 开启默背遮罩（悬停查看）'}
          </button>
        </div>
        <div class="verses-grid">
          ${CLASSIC_VERSES.map(
            (v) => `
            <article class="verse-card">
              <h4>${v.title}</h4>
              <p class="verse-sub">${v.subtitle}</p>
              <div class="verse-lines ${studyState.blurVerses ? 'is-blurred' : ''}">
                ${v.lines.map((l) => `<div>${l}</div>`).join('')}
              </div>
              <p class="verse-tip">💡 ${v.tip}</p>
            </article>
          `
          ).join('')}
        </div>
      </section>

      <section class="study-toolbar">
        <div class="category-tabs">
          ${groups
            .map(
              (g) => `
            <button type="button" class="cat-tab ${studyState.groupFilter === g.key ? 'is-active' : ''}" data-mgroup="${g.key}">
              ${g.label}
            </button>
          `
            )
            .join('')}
        </div>
        <input
          type="search"
          id="meridianSearchInput"
          class="study-search"
          placeholder="搜索经络、穴位（如：足三里、关元、安眠）或症状（失眠、腰痛、祛湿）..."
          value="${studyState.search.replace(/"/g, '&quot;')}"
        />
      </section>

      <section class="meridian-list">
        ${
          filtered.length
            ? filtered
                .map((m) => {
                  const isMastered = studyState.mastered.has(m.id);
                  return `
                    <article class="meridian-card ${isMastered ? 'is-mastered' : ''}">
                      ${buildBodySvg(m)}
                      <div>
                        <div class="meridian-head">
                          <div class="meridian-title-line">
                            <h3>${m.name}</h3>
                            <span class="m-badge is-red">${m.shichen}</span>
                            <span class="m-badge is-green">共 ${m.pointCount} 穴</span>
                            <span class="m-badge">${m.element}</span>
                          </div>
                          <button type="button" class="master-btn ${isMastered ? 'is-mastered' : ''}" data-master="${m.id}">
                            ${isMastered ? '✅ 已掌握' : '○ 标记已掌握'}
                          </button>
                        </div>

                        <p class="meridian-route">
                          <strong>循行与特点：</strong>${m.route}（${m.pair}）
                        </p>

                        <div class="meridian-verse-box">
                          <strong>📜 ${m.verseTitle}</strong>
                          <p class="${studyState.blurVerses ? 'verse-lines is-blurred' : ''}">
                            ${m.verse.join('<br />')}
                          </p>
                        </div>

                        <div class="points-grid">
                          ${m.keyPoints
                            .map(
                              (p) => `
                            <div class="point-item">
                              <div class="point-item-name">● ${p.name}</div>
                              <p><strong>定位：</strong>${p.location}</p>
                              <p><strong>主治：</strong>${p.effect}</p>
                              <p class="point-moxa">🔥 艾灸/手法：${p.moxa}</p>
                            </div>
                          `
                            )
                            .join('')}
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join('')
            : `<div class="unavailable-card"><h3>未找到匹配的经络或穴位</h3><p>试试清空搜索关键词或切换到「全部」。</p></div>`
        }
      </section>
    `;

    bindMeridianEvents();
  }

  function bindMeridianEvents() {
    els.meridiansWorkspace.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap));
    });

    const blurBtn = document.getElementById('toggleBlurBtn');
    if (blurBtn) {
      blurBtn.addEventListener('click', () => {
        studyState.blurVerses = !studyState.blurVerses;
        renderMeridiansView();
      });
    }

    els.meridiansWorkspace.querySelectorAll('[data-mgroup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studyState.groupFilter = btn.dataset.mgroup;
        renderMeridiansView();
      });
    });

    const searchInput = document.getElementById('meridianSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        studyState.search = e.target.value;
        renderMeridiansView();
        const next = document.getElementById('meridianSearchInput');
        if (next) {
          next.focus();
          next.setSelectionRange(next.value.length, next.value.length);
        }
      });
    }

    els.meridiansWorkspace.querySelectorAll('[data-master]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.master;
        if (studyState.mastered.has(id)) studyState.mastered.delete(id);
        else studyState.mastered.add(id);
        saveMastered();
        renderMeridiansView();
      });
    });
  }

  function renderMoxaView() {
    els.moxaWorkspace.innerHTML = `
      <section class="moxa-hero-card">
        <h2 style="font-family: var(--font-serif); font-size: 1.35rem; margin-bottom: 4px;">
          🔥 居家艾灸技能系统自学指南
        </h2>
        <p style="font-size: 0.9rem; color: var(--ink-secondary);">
          从选艾条、辨手法、记顺序到安全禁忌与常见居家配穴，零基础也能安全上手传统艾灸保健。
        </p>
        <img
          src="assets/moxibustion-guide.jpg"
          alt="温和灸（悬灸）与隔姜灸实操插图"
          data-zoom-src="assets/moxibustion-guide.jpg"
          data-zoom-cap="左：温和灸/悬灸（艾条距皮肤2–3厘米）；右：隔姜灸（鲜姜片扎孔置艾柱）"
        />
        <p style="font-size: 0.8rem; color: var(--ink-muted); text-align: center;">
          🔍 左：温和灸（悬灸，距皮肤 2–3cm）｜ 右：隔姜灸（鲜姜片扎孔） — 点击插图可放大查看
        </p>
      </section>

      <section class="moxa-grid">
        ${MOXA_GUIDE.basics
          .map(
            (b) => `
          <article class="moxa-card">
            <h3>${b.title}</h3>
            <ul>
              ${b.items.map((it) => `<li>${it}</li>`).join('')}
            </ul>
          </article>
        `
          )
          .join('')}
      </section>

      <section class="atlas-banner">
        <h3 style="font-family: var(--font-serif); font-size: 1.18rem; margin-bottom: 12px;">
          🌿 常见居家艾灸配穴处方（6大实用场景）
        </h3>
        <div class="recipe-grid">
          ${MOXA_GUIDE.recipes
            .map(
              (r) => `
            <article class="recipe-card">
              <h4>${r.name}</h4>
              <p class="recipe-target">${r.target}</p>
              <div class="tag-list">
                ${r.points.map((pt) => `<span class="tag-pill is-point">🔥 ${pt}</span>`).join('')}
              </div>
              <p class="recipe-duration">⏱️ ${r.duration}</p>
            </article>
          `
            )
            .join('')}
        </div>
      </section>
    `;

    els.moxaWorkspace.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap));
    });
  }

  function switchMode(mode) {
    studyState.mode = mode;
    els.modeNav.querySelectorAll('.mode-tab').forEach((t) => {
      const active = t.dataset.mode === mode;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });

    els.shichenWorkspace.hidden = mode !== 'shichen';
    els.meridiansWorkspace.hidden = mode !== 'meridians';
    els.moxaWorkspace.hidden = mode !== 'moxa';

    if (mode === 'meridians') renderMeridiansView();
    if (mode === 'moxa') renderMoxaView();
  }

  function init() {
    els.modeNav.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchMode(tab.dataset.mode));
    });

    els.closeLightboxBtn.addEventListener('click', closeLightbox);
    els.lightbox.addEventListener('click', (e) => {
      if (e.target === els.lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.lightbox.hidden) closeLightbox();
    });
  }

  init();
})();
