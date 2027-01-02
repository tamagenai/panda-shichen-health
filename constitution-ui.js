// 中医体质检测 UI（全面改善原版体質チェックアプリ，含快速18题/完整60题、准确体脂计算、SVG雷达图、今日症状对策与食材性味分组）

window.ConstitutionUI = (function () {
  const {
    CONSTITUTIONS,
    QUESTIONS,
    DAILY_CONDITIONS,
    FOOD_PROPERTIES,
    DAILY_TIPS,
    calcBodyStats,
    evaluateResult,
  } = window.ConstitutionData;

  const SAVE_KEY = 'panda_constitution_state_v1';

  const cState = loadSavedState();

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            stage: parsed.lastResult ? 'result' : 'setup',
            profile: parsed.profile || { name: '', gender: 'female', age: '35', height: '', weight: '', waist: '' },
            quizMode: parsed.quizMode || 'quick',
            autoAdvance: parsed.autoAdvance !== false,
            currentIndex: parsed.currentIndex || 0,
            answers: parsed.answers || {},
            lastResult: parsed.lastResult || null,
            selectedDaily: [],
            showDailyResult: false,
            showFoodGroups: false,
            foodQuery: '',
          };
        }
      }
    } catch (_) {}
    return {
      stage: 'setup', // setup | quiz | result
      profile: { name: '', gender: 'female', age: '35', height: '', weight: '', waist: '' },
      quizMode: 'quick', // quick (18) | full (60/57)
      autoAdvance: true,
      currentIndex: 0,
      answers: {},
      lastResult: null,
      selectedDaily: [],
      showDailyResult: false,
      showFoodGroups: false,
      foodQuery: '',
    };
  }

  function persistState() {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          profile: cState.profile,
          quizMode: cState.quizMode,
          autoAdvance: cState.autoAdvance,
          currentIndex: cState.currentIndex,
          answers: cState.answers,
          lastResult: cState.lastResult,
        })
      );
    } catch (_) {}
  }

  function getActiveQuestions() {
    const byGender = QUESTIONS.filter((q) => !(q.femaleOnly && cState.profile.gender === 'male'));
    return cState.quizMode === 'quick' ? byGender.filter((q) => q.quick) : byGender;
  }

  function buildRadarSvg(radar) {
    const cx = 150;
    const cy = 145;
    const maxR = 92;
    const n = radar.length;

    const pt = (idx, ratio) => {
      const angle = ((idx * 360) / n - 90) * (Math.PI / 180);
      return {
        x: cx + maxR * ratio * Math.cos(angle),
        y: cy + maxR * ratio * Math.sin(angle),
      };
    };

    const rings = [0.25, 0.5, 0.75, 1]
      .map((r) => {
        const pts = radar.map((_, i) => {
          const p = pt(i, r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        });
        return `<polygon points="${pts.join(' ')}" fill="none" stroke="#e2d6c0" stroke-width="1" />`;
      })
      .join('');

    const axes = radar
      .map((item, i) => {
        const end = pt(i, 1);
        const lbl = pt(i, 1.24);
        return `
          <line x1="${cx}" y1="${cy}" x2="${end.x.toFixed(1)}" y2="${end.y.toFixed(1)}" stroke="#dfd2bc" stroke-width="1" />
          <text x="${lbl.x.toFixed(1)}" y="${lbl.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="#4f453b">${item.label}</text>
        `;
      })
      .join('');

    const dataPts = radar
      .map((item, i) => {
        const p = pt(i, item.score / 100);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

    const dots = radar
      .map((item, i) => {
        const p = pt(i, item.score / 100);
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#c24933" stroke="#fff" stroke-width="1.5" />`;
      })
      .join('');

    return `
      <svg viewBox="0 0 300 290" class="const-radar-svg" role="img" aria-label="六维健康平衡雷达图">
        ${rings}
        ${axes}
        <polygon points="${dataPts}" fill="rgba(194, 73, 51, 0.22)" stroke="#c24933" stroke-width="2.4" />
        ${dots}
      </svg>
    `;
  }

  function renderBodyStatsHtml() {
    const stats = calcBodyStats(cState.profile);
    if (!stats) {
      return `<p class="const-stats-hint">填写身高和体重后，将自动计算 BMI、标准体重、估算体脂率与肌肉量。</p>`;
    }
    return `
      <div class="const-stats-grid">
        <div class="const-stat-item"><span>BMI</span><strong>${stats.bmi}（${stats.bmiLabel}）</strong></div>
        <div class="const-stat-item"><span>标准体重</span><strong>${stats.stdWeight} kg</strong></div>
        <div class="const-stat-item"><span>估算体脂率</span><strong>${stats.bodyFat} %</strong></div>
        <div class="const-stat-item"><span>估算肌肉量</span><strong>${stats.muscleMass} kg</strong></div>
      </div>
    `;
  }

  function getFoodAdvice(food, primaryId) {
    if (primaryId === 'yangxu' && food.nature === '凉') {
      return `您当前偏向阳虚怕冷，建议少吃「${food.name}」，或搭配生姜、肉桂同煮以中和寒性。`;
    }
    if ((primaryId === 'yinxu' || primaryId === 'shire') && food.nature === '温') {
      return `您当前偏向内热/阴虚，「${food.name}」偏温，建议少量食用并多搭配清爽蔬果。`;
    }
    if (food.nature === '平') {
      return `「${food.name}」性味平和，非常温和百搭，适合您的体质日常食用。`;
    }
    return `「${food.name}」性味偏${food.nature}，可结合季节与身体状态适量搭配食用。`;
  }

  function render(container) {
    if (!container) return;
    if (cState.stage === 'quiz') renderQuiz(container);
    else if (cState.stage === 'result' && cState.lastResult) renderResult(container);
    else renderSetup(container);
  }

  function renderSetup(container) {
    const fullCount = cState.profile.gender === 'male' ? 57 : 60;
    const savedAnswered = Object.keys(cState.answers || {}).length;

    container.innerHTML = `
      <section class="const-card">
        <div class="const-head">
          <h2>🧪 中医体质检测（体質チェック · 改善升级版）</h2>
          <p>
            完整保留您的原版 60 题体质量表，并新增 <strong>18 题快速自测模式</strong>、修正体脂算法与全部工具按钮，完成后直接生成 <strong>六维平衡雷达图 + 穴位/艾灸/八段锦/食疗专属处方</strong>！
          </p>
        </div>

        ${
          savedAnswered > 0 || cState.lastResult
            ? `
          <div class="const-resume-bar">
            <span>💾 已自动保存记录${savedAnswered > 0 ? `（已答 ${savedAnswered} 题）` : ''}</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${savedAnswered > 0 ? '<button type="button" id="constResumeBtn" class="btn btn-pdf btn-compact">继续上次答题</button>' : ''}
              ${cState.lastResult ? '<button type="button" id="constViewLastBtn" class="btn btn-now btn-compact">查看上次体质报告</button>' : ''}
              <button type="button" id="constClearSavedBtn" class="btn btn-now btn-compact">清除进度</button>
            </div>
          </div>
        `
            : ''
        }

        <div class="const-setup-grid">
          <div class="const-form-box">
            <h3>1. 基本资料（用于精准估算体脂与分流男女题目）</h3>
            <div class="const-fields">
              <div class="const-field">
                <label for="constName">昵称（选填）</label>
                <input type="text" id="constName" value="${cState.profile.name.replace(/"/g, '&quot;')}" placeholder="例如：小潘" />
              </div>
              <div class="const-field">
                <label for="constGender">性别 *</label>
                <select id="constGender">
                  <option value="female" ${cState.profile.gender === 'female' ? 'selected' : ''}>女性（完整版60题）</option>
                  <option value="male" ${cState.profile.gender === 'male' ? 'selected' : ''}>男性（完整版57题）</option>
                </select>
              </div>
              <div class="const-field">
                <label for="constAge">年龄</label>
                <input type="number" id="constAge" min="10" max="120" value="${cState.profile.age}" />
              </div>
              <div class="const-field">
                <label for="constHeight">身高 cm（选填）</label>
                <input type="number" id="constHeight" min="100" max="230" value="${cState.profile.height}" placeholder="如 165" />
              </div>
              <div class="const-field">
                <label for="constWeight">体重 kg（选填）</label>
                <input type="number" id="constWeight" min="25" max="200" step="0.1" value="${cState.profile.weight}" placeholder="如 55" />
              </div>
              <div class="const-field">
                <label for="constWaist">腰围 cm（选填）</label>
                <input type="number" id="constWaist" min="45" max="160" value="${cState.profile.waist}" placeholder="如 75" />
              </div>
            </div>
            <div id="constBodyStatsBox" class="const-stats-box">
              ${renderBodyStatsHtml()}
            </div>
          </div>

          <div class="const-form-box">
            <h3>2. 选择检测模式</h3>
            <div class="const-mode-cards">
              <label class="const-mode-opt ${cState.quizMode === 'quick' ? 'is-selected' : ''}">
                <input type="radio" name="constQuizMode" value="quick" ${cState.quizMode === 'quick' ? 'checked' : ''} />
                <div>
                  <strong>⚡ 快速自测（18 题 · 约 2 分钟）</strong>
                  <p>精选覆盖九种体质与六大维度的核心题，轻松快速出报告。</p>
                </div>
              </label>
              <label class="const-mode-opt ${cState.quizMode === 'full' ? 'is-selected' : ''}">
                <input type="radio" name="constQuizMode" value="full" ${cState.quizMode === 'full' ? 'checked' : ''} />
                <div>
                  <strong>📋 完整检测（<span id="constFullCountLabel">${fullCount}</span> 题 · 原版全量）</strong>
                  <p>保留您原版 App 全部细项提问，评估维度更细腻全面。</p>
                </div>
              </label>
            </div>

            <label class="const-auto-toggle">
              <input type="checkbox" id="constAutoAdvance" ${cState.autoAdvance ? 'checked' : ''} />
              <span>选择答案后自动跳到下一题（减少一半点击次数）</span>
            </label>

            <button type="button" id="constStartBtn" class="btn btn-pdf" style="width: 100%; padding: 12px; font-size: 1rem; margin-top: 8px;">
              🐼 开始体质检测
            </button>
          </div>
        </div>
      </section>
    `;

    const updateProfileField = (key, val) => {
      cState.profile[key] = val;
      persistState();
      const box = document.getElementById('constBodyStatsBox');
      if (box) box.innerHTML = renderBodyStatsHtml();
      const lbl = document.getElementById('constFullCountLabel');
      if (lbl) lbl.textContent = cState.profile.gender === 'male' ? '57' : '60';
    };

    document.getElementById('constName').addEventListener('input', (e) => {
      cState.profile.name = e.target.value;
      persistState();
    });
    document.getElementById('constGender').addEventListener('change', (e) => updateProfileField('gender', e.target.value));
    document.getElementById('constAge').addEventListener('input', (e) => updateProfileField('age', e.target.value));
    document.getElementById('constHeight').addEventListener('input', (e) => updateProfileField('height', e.target.value));
    document.getElementById('constWeight').addEventListener('input', (e) => updateProfileField('weight', e.target.value));
    document.getElementById('constWaist').addEventListener('input', (e) => updateProfileField('waist', e.target.value));

    container.querySelectorAll('input[name="constQuizMode"]').forEach((r) => {
      r.addEventListener('change', (e) => {
        cState.quizMode = e.target.value;
        persistState();
        renderSetup(container);
      });
    });

    document.getElementById('constAutoAdvance').addEventListener('change', (e) => {
      cState.autoAdvance = e.target.checked;
      persistState();
    });

    document.getElementById('constStartBtn').addEventListener('click', () => {
      cState.answers = {};
      cState.currentIndex = 0;
      cState.stage = 'quiz';
      persistState();
      render(container);
    });

    const resumeBtn = document.getElementById('constResumeBtn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        cState.stage = 'quiz';
        render(container);
      });
    }

    const viewLastBtn = document.getElementById('constViewLastBtn');
    if (viewLastBtn) {
      viewLastBtn.addEventListener('click', () => {
        cState.stage = 'result';
        render(container);
      });
    }

    const clearBtn = document.getElementById('constClearSavedBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        cState.answers = {};
        cState.currentIndex = 0;
        cState.lastResult = null;
        persistState();
        renderSetup(container);
      });
    }
  }

  function renderQuiz(container) {
    const questions = getActiveQuestions();
    if (cState.currentIndex >= questions.length) cState.currentIndex = questions.length - 1;
    if (cState.currentIndex < 0) cState.currentIndex = 0;

    const q = questions[cState.currentIndex];
    const currentAns = cState.answers[q.id] || '';
    const pct = Math.round(((cState.currentIndex + 1) / questions.length) * 100);

    container.innerHTML = `
      <section class="const-card const-quiz-shell">
        <div class="const-quiz-top">
          <span class="m-badge is-red">问题 ${cState.currentIndex + 1} / ${questions.length}</span>
          <span class="m-badge is-green">💾 回答自动保存</span>
          <button type="button" id="constPauseBtn" class="btn btn-now btn-compact" style="margin-left:auto;">暂停并返回</button>
        </div>

        <div class="atlas-progress-track" style="height: 10px; margin: 10px 0 18px;">
          <div class="atlas-progress-fill" style="width: ${pct}%;"></div>
        </div>

        <h3 class="const-q-text">${q.text}</h3>

        <div class="const-options">
          <button type="button" class="const-opt-btn ${currentAns === 'A' ? 'is-picked' : ''}" data-ans="A">
            <span class="const-opt-key">A</span>
            <span>${q.optA}</span>
          </button>
          <button type="button" class="const-opt-btn ${currentAns === 'B' ? 'is-picked' : ''}" data-ans="B">
            <span class="const-opt-key">B</span>
            <span>${q.optB}</span>
          </button>
          <button type="button" class="const-opt-btn ${currentAns === 'C' ? 'is-picked' : ''}" data-ans="C">
            <span class="const-opt-key">C</span>
            <span>居中 / 不确定（どちらでもない）</span>
          </button>
        </div>

        <div class="const-quiz-nav">
          <button type="button" id="constPrevBtn" class="btn btn-now" ${cState.currentIndex === 0 ? 'disabled' : ''}>◀ 上一题</button>
          <button type="button" id="constNextBtn" class="btn btn-pdf">
            ${cState.currentIndex === questions.length - 1 ? '✨ 生成体质报告' : '下一题 ▶'}
          </button>
        </div>
      </section>
    `;

    const finishOrNext = () => {
      if (cState.currentIndex < questions.length - 1) {
        cState.currentIndex++;
        persistState();
        renderQuiz(container);
      } else {
        cState.lastResult = evaluateResult(questions, cState.answers);
        cState.stage = 'result';
        persistState();
        renderResult(container);
      }
    };

    container.querySelectorAll('[data-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cState.answers[q.id] = btn.dataset.ans;
        persistState();
        if (cState.autoAdvance) {
          finishOrNext();
        } else {
          renderQuiz(container);
        }
      });
    });

    document.getElementById('constPrevBtn').addEventListener('click', () => {
      if (cState.currentIndex > 0) {
        cState.currentIndex--;
        persistState();
        renderQuiz(container);
      }
    });

    document.getElementById('constNextBtn').addEventListener('click', () => {
      if (!cState.answers[q.id]) {
        alert('请先选择一个选项后再继续哦！');
        return;
      }
      finishOrNext();
    });

    document.getElementById('constPauseBtn').addEventListener('click', () => {
      cState.stage = 'setup';
      renderSetup(container);
    });
  }

  function renderResult(container) {
    const res = cState.lastResult;
    const p = res.primary;
    const stats = calcBodyStats(cState.profile);
    const tipOfDay = DAILY_TIPS[new Date().getDate() % DAILY_TIPS.length];
    const userLabel = cState.profile.name ? `${cState.profile.name}的` : '您的';

    const speakSummary = `${userLabel}体质检测结果为${p.name}。${p.summary}。饮食原则：${p.dietPrinciple}。推荐食材：${p.goodFoods.join('、')}。推荐穴位：${p.acupoints.join('、')}。艾灸建议：${p.moxa}。推荐八段锦：${p.baduanjin}`;

    container.innerHTML = `
      <section class="const-card const-result-hero" style="border-top: 4px solid ${p.color};">
        <div class="const-result-top">
          <div>
            <span class="m-badge is-red">${userLabel}中医体质诊断结果（共完成 ${res.answeredCount} 题）</span>
            <h2 style="font-family: var(--font-serif); font-size: 1.65rem; margin: 6px 0 4px; color: ${p.color};">
              ${p.name}
            </h2>
            <p style="font-weight: 700; color: var(--ink-secondary); margin-bottom: 6px;">
              ${p.badge}${res.secondary ? ` ｜ 兼夹倾向：${res.secondary.name}` : ''}
            </p>
            <p style="font-size: 0.92rem; color: var(--ink-secondary);">${p.summary}</p>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-end;">
            <button type="button" id="constSpeakReportBtn" class="btn btn-pdf btn-compact">🔊 语音朗读报告</button>
            <button type="button" id="constPrintBtn" class="btn btn-now btn-compact">🖨️ 打印 / 保存PDF</button>
            <button type="button" id="constRetryBtn" class="btn btn-now btn-compact">🔄 重新检测</button>
          </div>
        </div>

        ${stats ? `<div class="const-stats-box" style="margin-top: 12px;">${renderBodyStatsHtml()}</div>` : ''}
      </section>

      <!-- Six-Axis Radar Chart + Exact Percentage Bars -->
      <section class="const-card">
        <h3 style="font-family: var(--font-serif); font-size: 1.15rem; margin-bottom: 12px;">📈 六维健康平衡雷达图（分数越高越平衡，偏低维度需重点保养）</h3>
        <div class="const-radar-layout">
          <div class="const-radar-wrap">
            ${buildRadarSvg(res.radar)}
          </div>
          <div class="const-bars-wrap">
            ${res.radar
              .map(
                (item) => `
              <div class="const-bar-row">
                <div class="const-bar-head"><span>${item.label}</span><strong>${item.score}%</strong></div>
                <div class="atlas-progress-track">
                  <div class="atlas-progress-fill" style="width:${item.score}%; background:${item.score < 60 ? '#c24933' : '#4e7a56'};"></div>
                </div>
              </div>
            `
              )
              .join('')}
            <div class="const-daily-tip">${tipOfDay}</div>
          </div>
        </div>
      </section>

      <!-- 5-in-1 Personalized TCM Plan -->
      <section class="const-card">
        <h3 style="font-family: var(--font-serif); font-size: 1.15rem; margin-bottom: 12px;">🐼 熊猫专属体质调理方案（食疗 · 穴位 · 艾灸 · 八段锦 · 时辰）</h3>
        <div class="doc-rx-grid">
          <div class="doc-rx-box" style="--rx-accent: #3E7A74;">
            <h4>🍵 饮食调理原则</h4>
            <p style="font-size:0.86rem; color:var(--ink-secondary); margin-bottom:6px;">${p.dietPrinciple}</p>
            <p style="font-size:0.84rem;"><strong>宜食：</strong>${p.goodFoods.join('、')}</p>
            <p style="font-size:0.84rem;"><strong>少食：</strong>${p.avoidFoods.join('、')}</p>
            <p style="font-size:0.84rem;"><strong>茶饮：</strong>${p.drinks.join('、')}</p>
          </div>
          <div class="doc-rx-box" style="--rx-accent: #6E5A8A;">
            <h4>🖐️ 推荐按摩穴位 &amp; 🔥 艾灸</h4>
            <div class="tag-list" style="margin-bottom:8px;">
              ${p.acupoints.map((a) => `<span class="tag-pill is-point">${a}</span>`).join('')}
            </div>
            <p style="font-size:0.85rem; color:var(--ink-secondary);"><strong>艾灸建议：</strong>${p.moxa}</p>
          </div>
          <div class="doc-rx-box" style="--rx-accent: #4E7A56;">
            <h4>🧘 推荐八段锦功法</h4>
            <p style="font-size:0.86rem; color:var(--ink-secondary);">${p.baduanjin}</p>
          </div>
          <div class="doc-rx-box" style="--rx-accent: #C8923B;">
            <h4>🕒 黄金顺时作息</h4>
            <p style="font-size:0.86rem; color:var(--ink-secondary);">${p.shichen}</p>
          </div>
        </div>
      </section>

      <!-- Fixed Tool 1: Today's Condition Check -->
      <section class="const-card">
        <h3 style="font-family: var(--font-serif); font-size: 1.12rem; margin-bottom: 6px;">🌡️ 今日即时症状对策（勾选您今天的感觉）</h3>
        <div class="const-check-grid">
          ${DAILY_CONDITIONS.map(
            (c) => `
            <label class="const-check-chip ${cState.selectedDaily.includes(c.id) ? 'is-checked' : ''}">
              <input type="checkbox" data-daily-id="${c.id}" ${cState.selectedDaily.includes(c.id) ? 'checked' : ''} />
              <span>${c.label}</span>
            </label>
          `
          ).join('')}
        </div>
        <button type="button" id="constDailyBtn" class="btn btn-pdf btn-compact" style="margin-top: 10px;">✨ 查看今日专属对策</button>
        <div id="constDailyOutput" style="margin-top: 12px;">
          ${cState.showDailyResult ? buildDailyOutputHtml() : ''}
        </div>
      </section>

      <!-- Fixed Tool 2: Food Property Lookup & Warm/Neutral/Cool Grouping -->
      <section class="const-card">
        <h3 style="font-family: var(--font-serif); font-size: 1.12rem; margin-bottom: 6px;">🔍 食材性味查询 &amp; 温 / 平 / 凉 分类表</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <input
            type="search"
            id="constFoodSearchInput"
            class="study-search"
            placeholder="输入食材名（如：生姜、苦瓜、山药、绿豆、苹果）查询寒热性质与体质建议..."
            value="${cState.foodQuery.replace(/"/g, '&quot;')}"
          />
          <button type="button" id="constGroupFoodsBtn" class="btn btn-now btn-compact">
            ${cState.showFoodGroups ? '📂 收起全部性味分组' : '📂 按 温 / 平 / 凉 分组显示全部食材'}
          </button>
        </div>
        <div id="constFoodSearchResults">
          ${buildFoodSearchHtml(cState.foodQuery, p.id)}
        </div>
        <div id="constFoodGroupsBox">
          ${cState.showFoodGroups ? buildFoodGroupsHtml() : ''}
        </div>
      </section>
    `;

    // Events
    document.getElementById('constSpeakReportBtn').addEventListener('click', () => {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(speakSummary);
      u.lang = 'zh-CN';
      u.rate = 0.88;
      window.speechSynthesis.speak(u);
    });

    document.getElementById('constPrintBtn').addEventListener('click', () => window.print());

    document.getElementById('constRetryBtn').addEventListener('click', () => {
      cState.stage = 'setup';
      renderSetup(container);
    });

    // Daily condition checkboxes (fixed!)
    container.querySelectorAll('[data-daily-id]').forEach((cb) => {
      cb.addEventListener('change', (e) => {
        const id = e.target.dataset.dailyId;
        if (e.target.checked) {
          if (!cState.selectedDaily.includes(id)) cState.selectedDaily.push(id);
        } else {
          cState.selectedDaily = cState.selectedDaily.filter((x) => x !== id);
        }
        e.target.closest('.const-check-chip').classList.toggle('is-checked', e.target.checked);
      });
    });

    document.getElementById('constDailyBtn').addEventListener('click', () => {
      cState.showDailyResult = true;
      document.getElementById('constDailyOutput').innerHTML = buildDailyOutputHtml();
    });

    // IME-safe food search
    const foodInput = document.getElementById('constFoodSearchInput');
    let foodComposing = false;
    foodInput.addEventListener('compositionstart', () => (foodComposing = true));
    foodInput.addEventListener('compositionend', (e) => {
      foodComposing = false;
      cState.foodQuery = e.target.value;
      document.getElementById('constFoodSearchResults').innerHTML = buildFoodSearchHtml(cState.foodQuery, p.id);
    });
    foodInput.addEventListener('input', (e) => {
      if (foodComposing || e.isComposing) return;
      cState.foodQuery = e.target.value;
      document.getElementById('constFoodSearchResults').innerHTML = buildFoodSearchHtml(cState.foodQuery, p.id);
    });

    // Working Food Grouping button (fixed!)
    document.getElementById('constGroupFoodsBtn').addEventListener('click', () => {
      cState.showFoodGroups = !cState.showFoodGroups;
      document.getElementById('constGroupFoodsBtn').textContent = cState.showFoodGroups
        ? '📂 收起全部性味分组'
        : '📂 按 温 / 平 / 凉 分组显示全部食材';
      document.getElementById('constFoodGroupsBox').innerHTML = cState.showFoodGroups ? buildFoodGroupsHtml() : '';
    });
  }

  function buildDailyOutputHtml() {
    if (!cState.selectedDaily.length) {
      return `<div class="const-daily-tip">今天状态不错，暂无明显不适症状！继续保持规律作息与温和饮食即可。</div>`;
    }
    const items = DAILY_CONDITIONS.filter((c) => cState.selectedDaily.includes(c.id));
    return `
      <div class="doc-rx-grid">
        <div class="doc-rx-box" style="--rx-accent: #4E7A56;">
          <h4>🧘 今日推荐行动</h4>
          <ul>${items.map((x) => `<li><strong>${x.label}：</strong>${x.action}</li>`).join('')}</ul>
        </div>
        <div class="doc-rx-box" style="--rx-accent: #6E5A8A;">
          <h4>🖐️ 简易按摩穴位 &amp; 🍵 饮食注意</h4>
          <ul>${items.map((x) => `<li>${x.acupoint}（${x.diet}）</li>`).join('')}</ul>
        </div>
      </div>
    `;
  }

  function buildFoodSearchHtml(query, primaryId) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return '';
    const hits = FOOD_PROPERTIES.filter(
      (f) => f.name.toLowerCase().includes(q) || f.note.toLowerCase().includes(q) || f.nature.includes(q)
    );
    if (!hits.length) {
      return `<p style="font-size:0.85rem; color:var(--ink-muted);">未找到「${query}」，可点右侧按钮展开查看全部 ${FOOD_PROPERTIES.length} 种常见食材。</p>`;
    }
    return `
      <div class="const-food-hits">
        ${hits
          .slice(0, 8)
          .map(
            (f) => `
          <div class="const-food-row">
            <span class="const-nature-tag is-${f.nature === '温' ? 'warm' : f.nature === '凉' ? 'cool' : 'neutral'}">${f.nature}性</span>
            <div>
              <strong>${f.name}</strong> — ${f.note}
              <div class="const-food-advice">🐼 ${getFoodAdvice(f, primaryId)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function buildFoodGroupsHtml() {
    const groups = [
      { key: '温', title: '🔥 温热性食材（暖身散寒 · 阳虚适用）', cls: 'warm' },
      { key: '平', title: '🌿 平性食材（温和百搭 · 诸质皆宜）', cls: 'neutral' },
      { key: '凉', title: '💧 寒凉性食材（清热降火 · 阴虚/湿热适用）', cls: 'cool' },
    ];
    return `
      <div class="recipe-grid" style="margin-top: 12px;">
        ${groups
          .map((g) => {
            const list = FOOD_PROPERTIES.filter((f) => f.nature === g.key);
            return `
            <div class="recipe-card">
              <h4>${g.title}</h4>
              <div class="tag-list">
                ${list.map((f) => `<span class="const-nature-tag is-${g.cls}" title="${f.note}">${f.name}</span>`).join('')}
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }

  return { render };
})();
