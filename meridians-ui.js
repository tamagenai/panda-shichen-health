(function () {
  const {
    CLASSIC_VERSES,
    MERIDIANS,
    MOXA_GUIDE,
    FRONT_ATLAS_PINS,
    BACK_ATLAS_PINS,
    MERIDIAN_SVG_LABELS,
  } = window.MeridianStudyData;
  const { OVERVIEW_VERSE: BDJ_VERSE, FORMS: BDJ_FORMS, SCROLL_PAGES: BDJ_SCROLL_PAGES } = window.BaduanjinData;
  const ErhuPlayer = window.ErhuMusicPlayer;
  const PandaDoctor = window.PandaDoctorEngine;
  const MASTERED_KEY = 'panda_meridian_mastered_v1';
  const BDJ_DONE_KEY = 'panda_baduanjin_done_v1';

  const studyState = {
    mode: 'shichen', // shichen | meridians | moxa | baduanjin | doctor
    groupFilter: 'all', // all | twelve | ren | du | extra
    search: '',
    blurVerses: false,
    showAtlasLabels: true,
    speechRate: 0.88,
    bdjSpeechRate: 0.65, // 八段锦专属跟练慢速
    autoErhu: true,
    speakingKey: null,
    guidingBdj: false,
    guidingFormId: null,
    bdjStepTimer: null,
    bdjScrollIndex: 0,
    doctorHistory: PandaDoctor ? [PandaDoctor.consult(PandaDoctor.QUICK_QUESTIONS[0])] : [],
    mastered: loadSet(MASTERED_KEY),
    bdjDone: loadSet(BDJ_DONE_KEY),
  };

  const els = {
    modeNav: document.getElementById('modeNav'),
    shichenWorkspace: document.getElementById('shichenWorkspace'),
    meridiansWorkspace: document.getElementById('meridiansWorkspace'),
    moxaWorkspace: document.getElementById('moxaWorkspace'),
    baduanjinWorkspace: document.getElementById('baduanjinWorkspace'),
    doctorWorkspace: document.getElementById('doctorWorkspace'),
    constitutionWorkspace: document.getElementById('constitutionWorkspace'),
    shichenFooter: document.getElementById('shichenFooter'),
    studyFooter: document.getElementById('studyFooter'),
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

  function stopSpeech(keepErhu) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (studyState.bdjStepTimer) {
      clearTimeout(studyState.bdjStepTimer);
      studyState.bdjStepTimer = null;
    }
    studyState.speakingKey = null;
    studyState.guidingBdj = false;
    studyState.guidingFormId = null;
    if (!keepErhu && ErhuPlayer && ErhuPlayer.getIsPlaying()) {
      ErhuPlayer.stop();
    }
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

  function loadSet(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr);
      }
    } catch (_) {}
    return new Set();
  }

  function saveSet(key, setObj) {
    try {
      localStorage.setItem(key, JSON.stringify(Array.from(setObj)));
    } catch (_) {}
  }

  function saveMastered() {
    saveSet(MASTERED_KEY, studyState.mastered);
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

  function playBaduanjinSequence(queue, key, isFullRoutine) {
    if (!('speechSynthesis' in window)) {
      alert('当前浏览器暂不支持语音带练，建议使用 Chrome / Edge / Safari。');
      return;
    }

    if (studyState.speakingKey === key) {
      stopSpeech(false);
      renderBaduanjinView();
      return;
    }

    stopSpeech(true);
    studyState.speakingKey = key;
    studyState.guidingBdj = Boolean(isFullRoutine);

    if (studyState.autoErhu && ErhuPlayer && !ErhuPlayer.getIsPlaying()) {
      ErhuPlayer.start();
    }

    let idx = 0;
    function speakNext() {
      if (studyState.speakingKey !== key || idx >= queue.length) {
        stopSpeech(false);
        renderBaduanjinView();
        return;
      }

      const step = queue[idx++];
      studyState.guidingFormId = step.formId || null;
      if (step.formId) {
        const pageIdx = BDJ_SCROLL_PAGES.findIndex((p) => p.formIds.includes(step.formId));
        if (pageIdx >= 0) studyState.bdjScrollIndex = pageIdx;
      }
      renderBaduanjinView();

      if (step.formId && isFullRoutine) {
        const card = document.querySelector(`[data-bdj-card="${step.formId}"]`);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      const utter = new SpeechSynthesisUtterance(step.text);
      utter.lang = 'zh-CN';
      utter.rate = studyState.bdjSpeechRate;
      const voice = cachedZhVoice || pickZhVoice();
      if (voice) {
        cachedZhVoice = voice;
        utter.voice = voice;
      }
      utter.onend = () => {
        if (studyState.speakingKey !== key) return;
        const pause = step.pauseMs || 2200;
        studyState.bdjStepTimer = setTimeout(() => {
          if (studyState.speakingKey === key) speakNext();
        }, pause);
      };
      utter.onerror = () => {
        stopSpeech(false);
        renderBaduanjinView();
      };
      window.speechSynthesis.speak(utter);
    }

    speakNext();
  }

  function playSingleBaduanjinForm(form) {
    const steps = (form.voiceSteps || [{ text: form.voiceGuide, pauseMs: 1800 }]).map((s) => ({
      formId: form.id,
      text: s.text,
      pauseMs: s.pauseMs,
    }));
    playBaduanjinSequence(steps, `bdj-${form.id}`, false);
  }

  function startBaduanjinGuidedRoutine() {
    if (studyState.guidingBdj) {
      stopSpeech(false);
      renderBaduanjinView();
      return;
    }

    const queue = [
      { formId: null, text: `八段锦全套慢速语音带练现在开始。${BDJ_VERSE.prep}`, pauseMs: 3200 },
    ];
    BDJ_FORMS.forEach((f) => {
      const steps = f.voiceSteps || [{ text: f.voiceGuide, pauseMs: 2400 }];
      steps.forEach((s) => {
        queue.push({ formId: f.id, text: s.text, pauseMs: s.pauseMs });
      });
    });
    queue.push({
      formId: null,
      text: `${BDJ_VERSE.closing}。八段锦全套练习圆满完成，辛苦啦！`,
      pauseMs: 2500,
    });

    playBaduanjinSequence(queue, 'bdj-full-routine', true);
  }

  function renderBaduanjinView() {
    const doneCount = studyState.bdjDone.size;
    const total = BDJ_FORMS.length;
    const pct = Math.round((doneCount / total) * 100);
    const fullVerseSpeak = `${BDJ_VERSE.title}。${BDJ_VERSE.lines.join('')}`;

    els.baduanjinWorkspace.innerHTML = `
      <section class="moxa-hero-card">
        <div class="atlas-header-row" style="margin-bottom: 8px;">
          <div>
            <h2 style="font-family: var(--font-serif); font-size: 1.35rem; margin-bottom: 4px;">
              🧘 健身气功 · 八段锦全套功法跟练
            </h2>
            <p style="font-size: 0.9rem; color: var(--ink-secondary);">
              八式动作对应调理三焦、肺、脾胃、心肾、肝胆与督脉，动作柔和连绵，适合每天早晚练习 10–15 分钟。
            </p>
          </div>
          <div class="atlas-controls-right">
            <div class="speech-rate-box" title="八段锦专属慢速口令语速">
              <span>🔊 口令语速：</span>
              <button type="button" class="rate-btn ${studyState.bdjSpeechRate === 0.55 ? 'is-active' : ''}" data-bdj-rate="0.55">极慢</button>
              <button type="button" class="rate-btn ${studyState.bdjSpeechRate === 0.65 ? 'is-active' : ''}" data-bdj-rate="0.65">跟练</button>
              <button type="button" class="rate-btn ${studyState.bdjSpeechRate === 0.78 ? 'is-active' : ''}" data-bdj-rate="0.78">舒缓</button>
            </div>
            <div class="erhu-control-box">
              <button type="button" id="erhuToggleBtn" class="btn ${ErhuPlayer && ErhuPlayer.getIsPlaying() ? 'btn-pdf' : 'btn-now'} btn-compact">
                ${ErhuPlayer && ErhuPlayer.getIsPlaying() ? '🎻 二胡伴奏：播放中' : '🎻 二胡轻音乐'}
              </button>
              <input
                type="range"
                id="erhuVolumeSlider"
                class="erhu-volume-slider"
                min="0"
                max="100"
                value="${ErhuPlayer ? Math.round(ErhuPlayer.getVolume() * 100) : 28}"
                title="调节二胡背景音量"
                aria-label="二胡背景音量"
              />
            </div>
            <button type="button" id="bdjGuidedBtn" class="btn btn-pdf btn-compact">
              ${studyState.guidingBdj ? '⏹ 停止语音带练' : '🎧 开始全套语音带练'}
            </button>
            <div class="atlas-progress-box">
              <div class="atlas-progress-label">
                <span>今日练习打卡</span>
                <span>${doneCount} / ${total} 式 (${pct}%)</span>
              </div>
              <div class="atlas-progress-track">
                <div class="atlas-progress-fill" style="width: ${pct}%;"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="bdj-carousel">
          <div class="bdj-carousel-topbar">
            <span class="bdj-page-badge">${BDJ_SCROLL_PAGES[studyState.bdjScrollIndex].title}</span>
            <div class="bdj-carousel-nav">
              <button type="button" id="bdjPrevPageBtn" class="btn btn-now btn-compact" aria-label="上一页">← 上一页</button>
              <div class="bdj-page-dots">
                ${BDJ_SCROLL_PAGES.map(
                  (p, i) => `
                  <button type="button" class="bdj-dot-btn ${i === studyState.bdjScrollIndex ? 'is-active' : ''}" data-bdj-page="${i}">
                    ${p.shortLabel}
                  </button>
                `
                ).join('')}
              </div>
              <button type="button" id="bdjNextPageBtn" class="btn btn-pdf btn-compact" aria-label="下一页">下一页 →</button>
            </div>
          </div>

          <div class="bdj-carousel-stage">
            <button type="button" id="bdjSidePrevBtn" class="bdj-arrow-overlay is-prev" aria-label="上一页">←</button>
            <img
              src="${BDJ_SCROLL_PAGES[studyState.bdjScrollIndex].src}"
              alt="${BDJ_SCROLL_PAGES[studyState.bdjScrollIndex].caption}"
              data-zoom-src="${BDJ_SCROLL_PAGES[studyState.bdjScrollIndex].src}"
              data-zoom-cap="${BDJ_SCROLL_PAGES[studyState.bdjScrollIndex].title} — ${BDJ_SCROLL_PAGES[studyState.bdjScrollIndex].caption}"
            />
            <button type="button" id="bdjSideNextBtn" class="bdj-arrow-overlay is-next" aria-label="下一页">→</button>
          </div>

          <p class="bdj-carousel-caption">
            🔍 ${BDJ_SCROLL_PAGES[studyState.bdjScrollIndex].caption}（点击插图可放大 · 支持键盘 ← / → 翻页）
          </p>
        </div>
      </section>

      <section class="bdj-verse-banner">
        <div class="verse-card-head">
          <h3 style="font-family: var(--font-serif); font-size: 1.12rem; color: var(--seal-red);">📜 ${BDJ_VERSE.title}</h3>
          <div style="display: flex; gap: 8px;">
            <button
              type="button"
              class="speak-btn"
              data-speak-text="${escapeAttr(fullVerseSpeak)}"
              data-speak-key="bdj-overview-verse"
              data-label-idle="🔊 朗读总歌诀"
            >🔊 朗读总歌诀</button>
            ${doneCount > 0 ? '<button type="button" id="resetBdjBtn" class="btn btn-now btn-compact">重置今日打卡</button>' : ''}
          </div>
        </div>
        <div
          class="bdj-verse-lines is-clickable-speak"
          data-speak-text="${escapeAttr(fullVerseSpeak)}"
          data-speak-key="bdj-overview-txt"
          title="点击朗读八段锦总歌诀"
        >
          ${BDJ_VERSE.lines.map((l) => `<div>${l}</div>`).join('')}
        </div>
        <div class="bdj-prep-notes">
          <div class="bdj-prep-box">${BDJ_VERSE.prep}</div>
          <div class="bdj-prep-box">${BDJ_VERSE.closing}</div>
        </div>
      </section>

      <section class="bdj-grid">
        ${BDJ_FORMS.map((f) => {
          const practiced = studyState.bdjDone.has(f.id);
          const guiding = studyState.guidingFormId === f.id;
          return `
            <article class="bdj-card ${practiced ? 'is-practiced' : ''} ${guiding ? 'is-guiding' : ''}" data-bdj-card="${f.id}">
              <div class="bdj-svg-box">
                <svg viewBox="0 0 140 165" role="img" aria-label="${f.num} ${f.name} 动作示意图">
                  ${f.svg}
                </svg>
                <div class="meridian-svg-label">${f.num}${guiding ? ' · 正在带练' : ''}</div>
              </div>
              <div>
                <div class="meridian-head" style="margin-bottom: 6px;">
                  <div class="meridian-title-line">
                    <h3 style="font-size: 1.12rem;">${f.num} · ${f.name}</h3>
                  </div>
                  <div style="display: flex; gap: 6px; align-items: center;">
                    <button
                      type="button"
                      class="speak-btn speak-btn-mini ${studyState.speakingKey === 'bdj-' + f.id ? 'is-speaking' : ''}"
                      data-bdj-play="${f.id}"
                    >${studyState.speakingKey === 'bdj-' + f.id ? '⏹ 停止' : '🔊 听口令'}</button>
                    <button type="button" class="master-btn ${practiced ? 'is-mastered' : ''}" data-bdj-done="${f.id}">
                      ${practiced ? '✅ 已练' : '○ 打卡'}
                    </button>
                  </div>
                </div>

                <div class="bdj-meta"><strong>对应经络：</strong>${f.meridian}（${f.organs}）</div>
                <div class="bdj-meta"><strong>养生功效：</strong>${f.benefit}</div>

                <ol class="bdj-steps">
                  ${f.steps.map((s) => `<li>${s}</li>`).join('')}
                </ol>

                <div class="bdj-breath">🌬️ 呼吸配合：${f.breath}</div>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `;

    els.baduanjinWorkspace.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap));
    });
    els.baduanjinWorkspace.querySelectorAll('[data-bdj-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studyState.bdjSpeechRate = Number(btn.dataset.bdjRate);
        renderBaduanjinView();
      });
    });

    const erhuToggleBtn = document.getElementById('erhuToggleBtn');
    if (erhuToggleBtn && ErhuPlayer) {
      erhuToggleBtn.addEventListener('click', () => {
        const playing = ErhuPlayer.toggle();
        studyState.autoErhu = playing;
        renderBaduanjinView();
      });
    }

    const erhuVol = document.getElementById('erhuVolumeSlider');
    if (erhuVol && ErhuPlayer) {
      erhuVol.addEventListener('input', (e) => {
        ErhuPlayer.setVolume(Number(e.target.value) / 100);
      });
    }

    els.baduanjinWorkspace.querySelectorAll('[data-bdj-play]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const form = BDJ_FORMS.find((x) => x.id === btn.dataset.bdjPlay);
        if (form) playSingleBaduanjinForm(form);
      });
    });
    const goPrev = () => {
      studyState.bdjScrollIndex =
        (studyState.bdjScrollIndex - 1 + BDJ_SCROLL_PAGES.length) % BDJ_SCROLL_PAGES.length;
      renderBaduanjinView();
    };
    const goNext = () => {
      studyState.bdjScrollIndex = (studyState.bdjScrollIndex + 1) % BDJ_SCROLL_PAGES.length;
      renderBaduanjinView();
    };

    const prevBtn = document.getElementById('bdjPrevPageBtn');
    const nextBtn = document.getElementById('bdjNextPageBtn');
    const sidePrev = document.getElementById('bdjSidePrevBtn');
    const sideNext = document.getElementById('bdjSideNextBtn');
    if (prevBtn) prevBtn.addEventListener('click', goPrev);
    if (nextBtn) nextBtn.addEventListener('click', goNext);
    if (sidePrev) sidePrev.addEventListener('click', goPrev);
    if (sideNext) sideNext.addEventListener('click', goNext);

    els.baduanjinWorkspace.querySelectorAll('[data-bdj-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studyState.bdjScrollIndex = Number(btn.dataset.bdjPage);
        renderBaduanjinView();
      });
    });

    const guidedBtn = document.getElementById('bdjGuidedBtn');
    if (guidedBtn) guidedBtn.addEventListener('click', startBaduanjinGuidedRoutine);

    const resetBtn = document.getElementById('resetBdjBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        studyState.bdjDone.clear();
        saveSet(BDJ_DONE_KEY, studyState.bdjDone);
        renderBaduanjinView();
      });
    }

    els.baduanjinWorkspace.querySelectorAll('[data-bdj-done]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bdjDone;
        if (studyState.bdjDone.has(id)) studyState.bdjDone.delete(id);
        else studyState.bdjDone.add(id);
        saveSet(BDJ_DONE_KEY, studyState.bdjDone);
        renderBaduanjinView();
      });
    });

    bindSpeakTriggers(els.baduanjinWorkspace);
    updateSpeakingButtons();
  }

  function buildDoctorReplyHtml(ans, idx) {
    const speakAll = `${ans.intro}。按摩穴位建议：${ans.massage.join('。')}。艾灸建议：${ans.moxa.join('。')}。养生操建议：${ans.exercise.join('。')}。饮食建议：${ans.diet.join('。')}。黄金顺时建议：${ans.shichen}`;
    return `
      <article class="doc-thread-card">
        <div class="doc-user-q">
          <span class="doc-q-badge">我的提问</span>
          <p>${escapeAttr(ans.question)}</p>
        </div>

        <div class="doc-answer-head">
          <div class="doc-answer-title">
            <img src="assets/panda-mascot.jpg" alt="熊猫大医生" class="doc-mini-avatar" />
            <div>
              <strong>熊猫大医生 · 综合养生处方</strong>
              <div class="doc-tags">
                ${ans.tags.map((t) => `<span class="m-badge is-red">${t}</span>`).join('')}
              </div>
            </div>
          </div>
          <button
            type="button"
            class="speak-btn"
            data-speak-text="${escapeAttr(speakAll)}"
            data-speak-key="doc-ans-${idx}"
            data-label-idle="🔊 听熊猫医生讲解"
          >🔊 听熊猫医生讲解</button>
        </div>

        <p class="doc-intro">${ans.intro}</p>

        <div class="doc-rx-grid">
          <div class="doc-rx-box" style="--rx-accent: #6E5A8A;">
            <h4>🖐️ 推荐按摩穴位</h4>
            <ul>${ans.massage.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
          <div class="doc-rx-box" style="--rx-accent: #C24933;">
            <h4>🔥 推荐艾灸部位与时长</h4>
            <ul>${ans.moxa.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
          <div class="doc-rx-box" style="--rx-accent: #4E7A56;">
            <h4>🧘 推荐八段锦 / 养生操</h4>
            <ul>${ans.exercise.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
          <div class="doc-rx-box" style="--rx-accent: #3E7A74;">
            <h4>🍵 饮食食疗建议</h4>
            <ul>${ans.diet.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
        </div>

        <div class="doc-shichen-box">
          <strong>🕒 黄金顺时养生：</strong>${ans.shichen}
        </div>
        <p class="doc-disclaimer">※熊猫大医生建议基于中医传统养生知识整理，仅供参考学习，不替代执业医师诊断与药物治疗。</p>
      </article>
    `;
  }

  function renderDoctorView() {
    if (!PandaDoctor || !els.doctorWorkspace) return;

    els.doctorWorkspace.innerHTML = `
      <section class="doc-hero-card">
        <div class="doc-hero-top">
          <img src="assets/panda-mascot.jpg" alt="熊猫大医生" class="doc-hero-avatar" />
          <div>
            <h2>🩺 咨询熊猫大医生（中医日常养生问答）</h2>
            <p>
              告诉我你最近的身体感受或困扰（如手脚冰凉、失眠多梦、湿气重胃胀、肩颈腰酸、容易感冒上火等），熊猫大医生会结合<strong>按摩穴位、艾灸部位、八段锦动作、食疗与十二时辰</strong>，为你配一份 5 合 1 居家养生建议！
            </p>
          </div>
        </div>

        <form id="doctorForm" class="doc-input-row">
          <input
            type="text"
            id="doctorQuestionInput"
            class="doc-input"
            placeholder="例如：我冬天四肢寒冷，教我按摩哪个穴位，艾灸什么地方，做什么操，饮食吃什么合适？"
            autocomplete="off"
          />
          <button type="submit" class="btn btn-pdf">🐼 提问熊猫大医生</button>
        </form>

        <div class="doc-quick-wrap">
          <span class="doc-quick-label">💡 常见提问（点击直接咨询）：</span>
          <div class="doc-quick-chips">
            ${PandaDoctor.QUICK_QUESTIONS.map(
              (q, i) => `
              <button type="button" class="doc-quick-chip" data-doc-quick="${i}">${q.replace(/，教我.*|，该怎么.*|，怎么.*|，推荐.*|，平时.*/, '')}</button>
            `
            ).join('')}
          </div>
        </div>
      </section>

      <section id="doctorResultsList" class="doc-results-list">
        ${studyState.doctorHistory.map((ans, idx) => buildDoctorReplyHtml(ans, idx)).join('')}
      </section>
    `;

    const form = document.getElementById('doctorForm');
    const input = document.getElementById('doctorQuestionInput');
    const submitQuestion = (qText) => {
      const text = String(qText || '').trim();
      if (!text) return;
      const ans = PandaDoctor.consult(text);
      if (ans) {
        studyState.doctorHistory.unshift(ans);
        if (studyState.doctorHistory.length > 10) studyState.doctorHistory.pop();
        const listEl = document.getElementById('doctorResultsList');
        if (listEl) {
          listEl.innerHTML = studyState.doctorHistory
            .map((a, i) => buildDoctorReplyHtml(a, i))
            .join('');
          bindSpeakTriggers(listEl);
          updateSpeakingButtons();
        }
      }
      if (input) input.value = '';
    };

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (input) submitQuestion(input.value);
      });
    }

    els.doctorWorkspace.querySelectorAll('[data-doc-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = PandaDoctor.QUICK_QUESTIONS[Number(btn.dataset.docQuick)];
        if (q) submitQuestion(q);
      });
    });

    bindSpeakTriggers(els.doctorWorkspace);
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
    els.baduanjinWorkspace.hidden = mode !== 'baduanjin';
    if (els.doctorWorkspace) els.doctorWorkspace.hidden = mode !== 'doctor';
    if (els.constitutionWorkspace) els.constitutionWorkspace.hidden = mode !== 'constitution';
    if (els.shichenFooter) els.shichenFooter.hidden = mode !== 'shichen';
    if (els.studyFooter) els.studyFooter.hidden = mode === 'shichen';

    if (mode === 'meridians') renderMeridiansView();
    if (mode === 'moxa') renderMoxaView();
    if (mode === 'baduanjin') renderBaduanjinView();
    if (mode === 'doctor') renderDoctorView();
    if (mode === 'constitution' && window.ConstitutionUI) {
      window.ConstitutionUI.render(els.constitutionWorkspace);
    }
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
      if (studyState.mode === 'baduanjin' && els.lightbox.hidden) {
        if (e.key === 'ArrowRight') {
          studyState.bdjScrollIndex = (studyState.bdjScrollIndex + 1) % BDJ_SCROLL_PAGES.length;
          renderBaduanjinView();
        } else if (e.key === 'ArrowLeft') {
          studyState.bdjScrollIndex =
            (studyState.bdjScrollIndex - 1 + BDJ_SCROLL_PAGES.length) % BDJ_SCROLL_PAGES.length;
          renderBaduanjinView();
        }
      }
    });
  }

  init();
})();
