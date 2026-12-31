(function () {
  const {
    CLASSIC_VERSES,
    MERIDIANS,
    MOXA_GUIDE,
    FRONT_ATLAS_PINS,
    BACK_ATLAS_PINS,
    MERIDIAN_SVG_LABELS,
  } = window.MeridianStudyData;
  const MASTERED_KEY = 'panda_meridian_mastered_v1';

  const studyState = {
    mode: 'shichen', // shichen | meridians | moxa
    groupFilter: 'all', // all | twelve | ren | du | extra
    search: '',
    blurVerses: false,
    showAtlasLabels: true,
    speechRate: 0.88,
    speakingKey: null,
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

  // ===== Chinese TTS (Web Speech API) =====
  let cachedZhVoice = null;

  function pickZhVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => v.lang === 'zh-CN' && /Microsoft|Google|Ting|Xiaoxiao|Yunxi/i.test(v.name)) ||
      voices.find((v) => v.lang === 'zh-CN') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh')) ||
      null
    );
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      cachedZhVoice = pickZhVoice();
    };
  }

  function updateSpeakingButtons() {
    document.querySelectorAll('[data-speak-key]').forEach((btn) => {
      const active = studyState.speakingKey && btn.dataset.speakKey === studyState.speakingKey;
      btn.classList.toggle('is-speaking', Boolean(active));
      if (btn.dataset.labelIdle) {
        btn.textContent = active ? '⏹ 停止' : btn.dataset.labelIdle;
      }
    });
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    studyState.speakingKey = null;
    updateSpeakingButtons();
  }

  function speakZh(text, key) {
    if (!('speechSynthesis' in window)) {
      alert('当前浏览器暂不支持语音朗读功能，建议使用 Chrome / Edge / Safari。');
      return;
    }

    if (key && studyState.speakingKey === key) {
      stopSpeech();
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = String(text || '').replace(/<[^>]+>/g, '').trim();
    if (!cleanText) return;

    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = 'zh-CN';
    utter.rate = studyState.speechRate;
    const voice = cachedZhVoice || pickZhVoice();
    if (voice) {
      cachedZhVoice = voice;
      utter.voice = voice;
    }

    studyState.speakingKey = key || '__inline__';
    updateSpeakingButtons();

    utter.onend = () => {
      studyState.speakingKey = null;
      updateSpeakingButtons();
    };
    utter.onerror = () => {
      studyState.speakingKey = null;
      updateSpeakingButtons();
    };

    window.speechSynthesis.speak(utter);
  }

  function escapeAttr(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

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

  function buildAtlasPinsHtml(pins) {
    if (!studyState.showAtlasLabels) return '';
    return `
      <div class="atlas-pins-layer" aria-label="穴位标注层">
        ${pins
          .map(
            (p) => `
          <button
            type="button"
            class="atlas-pin ${p.side === 'left' ? 'is-left' : 'is-right'}"
            style="left: ${p.x}%; top: ${p.y}%;"
            data-speak-text="${escapeAttr(p.name + '穴')}"
            data-speak-key="pin-${escapeAttr(p.name)}"
            title="点击听「${escapeAttr(p.name)}」发音"
          >
            <span class="atlas-pin-dot"></span>
            <span class="atlas-pin-label">${p.name}</span>
          </button>
        `
          )
          .join('')}
      </div>
    `;
  }

  function buildBodySvg(m) {
    const viewLabel =
      m.bodyView === 'back' ? '背面示意' : m.bodyView === 'side' ? '侧面示意' : '正面示意';

    const labeledPts = MERIDIAN_SVG_LABELS[m.id] || [];
    const labeledSvg = labeledPts
      .map((pt) => {
        const isLeft = pt.side === 'left';
        const lineEndX = isLeft ? pt.x - 16 : pt.x + 16;
        const textX = isLeft ? lineEndX - 3 : lineEndX + 3;
        const anchor = isLeft ? 'end' : 'start';
        const labelLen = pt.name.length;
        const rectW = Math.max(30, labelLen * 10.5 + 8);
        const rectX = isLeft ? lineEndX - rectW - 1 : lineEndX + 1;

        return `
          <g class="svg-point-tag" data-speak-text="${escapeAttr(pt.name + '穴')}" data-speak-key="svg-${m.id}-${escapeAttr(pt.name)}" role="button" tabindex="0">
            <line x1="${pt.x}" y1="${pt.y}" x2="${lineEndX}" y2="${pt.y}" stroke="#c24933" stroke-width="1" stroke-dasharray="2 1.5" />
            <circle cx="${pt.x}" cy="${pt.y}" r="3.6" fill="#c24933" stroke="#fffdf8" stroke-width="1.3" />
            <rect x="${rectX}" y="${pt.y - 8}" width="${rectW}" height="16" rx="8" fill="#fffdf8" stroke="#d9c6a5" stroke-width="1" />
            <text x="${textX}" y="${pt.y + 3.5}" text-anchor="${anchor}" font-size="9.5" font-weight="700" fill="#2b241f">${pt.name}</text>
          </g>
        `;
      })
      .join('');

    return `
      <div class="meridian-svg-box">
        <svg viewBox="0 0 210 250" role="img" aria-label="${m.name}穴位循行示意图">
          <!-- Soft human silhouette centered at x=105 (shifted +35 from 70) -->
          <g transform="translate(35, 0)" fill="#f1e7d5" stroke="#cbbba1" stroke-width="1.4" stroke-linejoin="round">
            <circle cx="70" cy="22" r="13" />
            <path d="M 64 35 L 76 35 L 78 44 L 98 52 L 116 128 L 106 132 L 90 74 L 88 134 L 90 228 L 76 228 L 72 152 L 68 152 L 64 228 L 50 228 L 52 134 L 50 74 L 34 132 L 24 128 L 42 52 L 62 44 Z" />
          </g>
          <!-- Center reference line -->
          <line x1="105" y1="36" x2="105" y2="146" stroke="#e2d4bc" stroke-width="1" stroke-dasharray="3 3" />
          <!-- Highlighted Meridian Pathway -->
          <g transform="translate(35, 0)">
            <path d="${m.svgPath}" fill="none" stroke="#c24933" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />
          </g>
          <!-- Labeled clickable acupoints -->
          ${labeledSvg}
        </svg>
        <div class="meridian-svg-label">${viewLabel} · ${m.code}（点击穴位名发音）</div>
      </div>
    `;
  }

  function getFilteredMeridians() {
    const q = studyState.search.trim().toLowerCase();
    return MERIDIANS.filter((m) => {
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
  }

  function buildMeridianCardsHtml(filtered) {
    if (!filtered.length) {
      return `<div class="unavailable-card"><h3>未找到匹配的经络或穴位</h3><p>试试清空搜索关键词或切换到「全部」。</p></div>`;
    }
    return filtered
      .map((m) => {
        const isMastered = studyState.mastered.has(m.id);
        const verseSpeak = `${m.verseTitle}。${m.verse.join('')}`;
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
                <div style="display: flex; gap: 6px; align-items: center;">
                  <button
                    type="button"
                    class="speak-btn"
                    data-speak-text="${escapeAttr(m.name + '，' + m.shichen + '。' + m.route)}"
                    data-speak-key="route-${m.id}"
                    data-label-idle="🔊 听循行"
                  >🔊 听循行</button>
                  <button type="button" class="master-btn ${isMastered ? 'is-mastered' : ''}" data-master="${m.id}">
                    ${isMastered ? '✅ 已掌握' : '○ 标记已掌握'}
                  </button>
                </div>
              </div>

              <p class="meridian-route">
                <strong>循行与特点：</strong>${m.route}（${m.pair}）
              </p>

              <div class="meridian-verse-box">
                <div class="verse-box-head">
                  <strong>📜 ${m.verseTitle}</strong>
                  <button
                    type="button"
                    class="speak-btn"
                    data-speak-text="${escapeAttr(verseSpeak)}"
                    data-speak-key="verse-${m.id}"
                    data-label-idle="🔊 朗读歌诀"
                  >🔊 朗读歌诀</button>
                </div>
                <p
                  class="is-clickable-speak ${studyState.blurVerses ? 'verse-lines is-blurred' : ''}"
                  data-speak-text="${escapeAttr(verseSpeak)}"
                  data-speak-key="verse-txt-${m.id}"
                  title="点击朗读分经歌诀"
                >
                  ${m.verse.join('<br />')}
                </p>
              </div>

              <div class="points-grid">
                ${m.keyPoints
                  .map((p, idx) => {
                    const ptSpeak = `${p.name}穴。定位：${p.location}。主治：${p.effect}。艾灸或手法：${p.moxa}`;
                    return `
                  <div class="point-item">
                    <div class="point-item-head">
                      <span class="point-item-name">● ${p.name}</span>
                      <button
                        type="button"
                        class="speak-btn speak-btn-mini"
                        data-speak-text="${escapeAttr(ptSpeak)}"
                        data-speak-key="pt-${m.id}-${idx}"
                        data-label-idle="🔊 听"
                      >🔊 听</button>
                    </div>
                    <p><strong>定位：</strong>${p.location}</p>
                    <p><strong>主治：</strong>${p.effect}</p>
                    <p class="point-moxa">🔥 艾灸/手法：${p.moxa}</p>
                  </div>
                `;
                  })
                  .join('')}
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function updateMeridianResultsOnly() {
    const listEl = document.getElementById('meridianResultsList');
    if (!listEl) return;
    listEl.innerHTML = buildMeridianCardsHtml(getFilteredMeridians());
    bindSpeakTriggers(listEl);
    listEl.querySelectorAll('[data-master]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.master;
        if (studyState.mastered.has(id)) studyState.mastered.delete(id);
        else studyState.mastered.add(id);
        saveMastered();
        renderMeridiansView();
      });
    });
    updateSpeakingButtons();
  }

  function renderMeridiansView() {
    const masteredCount = studyState.mastered.size;
    const totalCount = MERIDIANS.length;
    const pct = Math.round((masteredCount / totalCount) * 100);
    const filtered = getFilteredMeridians();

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
              点击图上任意<strong>中文穴位标注</strong>或<strong>🔊 朗读按钮</strong>即可听中文发音；点击插图空白处可放大查看。
            </p>
          </div>
          <div class="atlas-controls-right">
            <div class="speech-rate-box" aria-label="中文朗读语速">
              <span>🔊 语速：</span>
              <button type="button" class="rate-btn ${studyState.speechRate === 0.72 ? 'is-active' : ''}" data-rate="0.72">慢</button>
              <button type="button" class="rate-btn ${studyState.speechRate === 0.88 ? 'is-active' : ''}" data-rate="0.88">中</button>
              <button type="button" class="rate-btn ${studyState.speechRate === 1.08 ? 'is-active' : ''}" data-rate="1.08">快</button>
            </div>
            <button type="button" id="toggleAtlasLabelsBtn" class="btn btn-now btn-compact">
              ${studyState.showAtlasLabels ? '🏷️ 隐藏大图穴位标注' : '🏷️ 显示大图穴位标注'}
            </button>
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
        </div>
        <div class="atlas-figures">
          <figure class="atlas-figure-card">
            <div class="atlas-img-stage">
              <img
                src="assets/meridian-front.jpg"
                alt="正面经络与任脉循行插图"
                data-zoom-src="assets/meridian-front.jpg"
                data-zoom-cap="正面人体经络与任脉（中线红线）循行示意图"
              />
              ${buildAtlasPinsHtml(FRONT_ATLAS_PINS)}
            </div>
            <figcaption>🔍 正面经络与任脉穴位图（点穴位发音 · 点图放大）</figcaption>
          </figure>
          <figure class="atlas-figure-card">
            <div class="atlas-img-stage">
              <img
                src="assets/meridian-back.jpg"
                alt="背面经络与督脉循行插图"
                data-zoom-src="assets/meridian-back.jpg"
                data-zoom-cap="背面人体经络、督脉（脊柱红线）与足太阳膀胱经循行示意图"
              />
              ${buildAtlasPinsHtml(BACK_ATLAS_PINS)}
            </div>
            <figcaption>🔍 背面经络与督脉・膀胱经穴位图（点穴位发音 · 点图放大）</figcaption>
          </figure>
        </div>
      </section>

      <section class="verses-panel">
        <div class="verses-top">
          <h3>📜 必背经穴总歌诀（点击歌诀或 🔊 按钮即可跟读）</h3>
          <button type="button" id="toggleBlurBtn" class="btn btn-now btn-compact">
            ${studyState.blurVerses ? '👁️ 显示歌诀原文' : '🧠 开启默背遮罩（悬停查看）'}
          </button>
        </div>
        <div class="verses-grid">
          ${CLASSIC_VERSES.map((v) => {
            const fullSpeak = `${v.title}。${v.lines.join('')}`;
            return `
            <article class="verse-card">
              <div class="verse-card-head">
                <h4>${v.title}</h4>
                <button
                  type="button"
                  class="speak-btn"
                  data-speak-text="${escapeAttr(fullSpeak)}"
                  data-speak-key="classic-${v.id}"
                  data-label-idle="🔊 朗读"
                >🔊 朗读</button>
              </div>
              <p class="verse-sub">${v.subtitle}</p>
              <div
                class="verse-lines is-clickable-speak ${studyState.blurVerses ? 'is-blurred' : ''}"
                data-speak-text="${escapeAttr(fullSpeak)}"
                data-speak-key="classic-txt-${v.id}"
                title="点击朗读这段歌诀"
              >
                ${v.lines.map((l) => `<div>${l}</div>`).join('')}
              </div>
              <p class="verse-tip">💡 ${v.tip}</p>
            </article>
          `;
          }).join('')}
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
          value="${escapeAttr(studyState.search)}"
        />
      </section>

      <section class="meridian-list" id="meridianResultsList">
        ${buildMeridianCardsHtml(filtered)}
      </section>
    `;

    bindMeridianEvents();
    updateSpeakingButtons();
  }

  function bindSpeakTriggers(root) {
    root.querySelectorAll('[data-speak-text]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        speakZh(el.dataset.speakText, el.dataset.speakKey);
      });
      if (el.tagName === 'g') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            speakZh(el.dataset.speakText, el.dataset.speakKey);
          }
        });
      }
    });
  }

  function bindMeridianEvents() {
    els.meridiansWorkspace.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap));
    });

    bindSpeakTriggers(els.meridiansWorkspace);

    els.meridiansWorkspace.querySelectorAll('[data-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studyState.speechRate = Number(btn.dataset.rate);
        renderMeridiansView();
      });
    });

    const toggleLabelsBtn = document.getElementById('toggleAtlasLabelsBtn');
    if (toggleLabelsBtn) {
      toggleLabelsBtn.addEventListener('click', () => {
        studyState.showAtlasLabels = !studyState.showAtlasLabels;
        renderMeridiansView();
      });
    }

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
      let isComposing = false;
      searchInput.addEventListener('compositionstart', () => {
        isComposing = true;
      });
      searchInput.addEventListener('compositionend', (e) => {
        isComposing = false;
        studyState.search = e.target.value;
        updateMeridianResultsOnly();
      });
      searchInput.addEventListener('input', (e) => {
        if (isComposing || e.isComposing) return;
        studyState.search = e.target.value;
        updateMeridianResultsOnly();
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
        <div class="atlas-header-row" style="margin-bottom: 6px;">
          <div>
            <h2 style="font-family: var(--font-serif); font-size: 1.35rem; margin-bottom: 4px;">
              🔥 居家艾灸技能系统自学指南
            </h2>
            <p style="font-size: 0.9rem; color: var(--ink-secondary);">
              从选艾条、辨手法、记顺序到安全禁忌与常见居家配穴，每项均支持点击 <strong>🔊 朗读</strong> 边听边学。
            </p>
          </div>
          <div class="speech-rate-box">
            <span>🔊 语速：</span>
            <button type="button" class="rate-btn ${studyState.speechRate === 0.72 ? 'is-active' : ''}" data-moxa-rate="0.72">慢</button>
            <button type="button" class="rate-btn ${studyState.speechRate === 0.88 ? 'is-active' : ''}" data-moxa-rate="0.88">中</button>
            <button type="button" class="rate-btn ${studyState.speechRate === 1.08 ? 'is-active' : ''}" data-moxa-rate="1.08">快</button>
          </div>
        </div>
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
          .map((b, idx) => {
            const plain = `${b.title}。${b.items.map((x) => x.replace(/<[^>]+>/g, '')).join('。')}`;
            return `
          <article class="moxa-card">
            <div class="verse-card-head" style="margin-bottom: 10px;">
              <h3 style="margin-bottom: 0;">${b.title}</h3>
              <button
                type="button"
                class="speak-btn"
                data-speak-text="${escapeAttr(plain)}"
                data-speak-key="moxa-basic-${idx}"
                data-label-idle="🔊 朗读"
              >🔊 朗读</button>
            </div>
            <ul>
              ${b.items.map((it) => `<li>${it}</li>`).join('')}
            </ul>
          </article>
        `;
          })
          .join('')}
      </section>

      <section class="atlas-banner">
        <h3 style="font-family: var(--font-serif); font-size: 1.18rem; margin-bottom: 12px;">
          🌿 常见居家艾灸配穴处方（6大实用场景）
        </h3>
        <div class="recipe-grid">
          ${MOXA_GUIDE.recipes
            .map((r, idx) => {
              const rSpeak = `${r.name}。${r.target}。推荐穴位：${r.points.join('、')}。${r.duration}`;
              return `
            <article class="recipe-card">
              <div class="verse-card-head">
                <h4>${r.name}</h4>
                <button
                  type="button"
                  class="speak-btn speak-btn-mini"
                  data-speak-text="${escapeAttr(rSpeak)}"
                  data-speak-key="recipe-${idx}"
                  data-label-idle="🔊 听"
                >🔊 听</button>
              </div>
              <p class="recipe-target">${r.target}</p>
              <div class="tag-list">
                ${r.points
                  .map(
                    (pt) =>
                      `<button type="button" class="tag-pill is-point is-clickable-speak" data-speak-text="${escapeAttr(pt + '穴')}" data-speak-key="rpt-${idx}-${escapeAttr(pt)}">🔥 ${pt}</button>`
                  )
                  .join('')}
              </div>
              <p class="recipe-duration">⏱️ ${r.duration}</p>
            </article>
          `;
            })
            .join('')}
        </div>
      </section>
    `;

    els.moxaWorkspace.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap));
    });
    els.moxaWorkspace.querySelectorAll('[data-moxa-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studyState.speechRate = Number(btn.dataset.moxaRate);
        renderMoxaView();
      });
    });
    bindSpeakTriggers(els.moxaWorkspace);
    updateSpeakingButtons();
  }

  function switchMode(mode) {
    stopSpeech();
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
