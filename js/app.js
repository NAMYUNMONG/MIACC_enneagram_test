(() => {
  const STORAGE_KEY = "miacc_enneagram_pilot_v1_state";
  const QUESTIONS_PER_PAGE = 9;
  const TOTAL_PAGES = Math.ceil(QUESTIONS.length / QUESTIONS_PER_PAGE);

  const SHORT_LABELS = {
    1: "전혀\n아니다",
    2: "그렇지\n않다",
    3: "보통",
    4: "그렇다",
    5: "매우\n그렇다"
  };

  // 고유 문항 번호(id: 1~81)로 빠르게 조회하기 위한 맵
  const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

  let state = {
    order: [], // 섞인 문항의 고유 번호(id) 배열
    answers: {}, // { [questionId]: 1..5 }
    currentPage: 0,
    completed: false
  };

  let sortByScore = true;
  let lastResult = null;

  // DOM 요소
  const screens = {
    intro: document.getElementById("screen-intro"),
    quiz: document.getElementById("screen-quiz"),
    result: document.getElementById("screen-result")
  };

  const btnStart = document.getElementById("btn-start");
  const btnResume = document.getElementById("btn-resume");
  const resumeCountEl = document.getElementById("resume-count");

  const pageIndicatorEl = document.getElementById("page-indicator");
  const answeredIndicatorEl = document.getElementById("answered-indicator");
  const progressFillEl = document.getElementById("progress-fill");
  const questionsContainerEl = document.getElementById("questions-container");
  const validationMsgEl = document.getElementById("validation-msg");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");

  const top3CardsEl = document.getElementById("top3-cards");
  const detailTabsEl = document.getElementById("detail-tabs");
  const detailPanelEl = document.getElementById("detail-panel");
  const scoreChartEl = document.getElementById("score-chart");
  const btnToggleSort = document.getElementById("btn-toggle-sort");
  const sharingQuestionsEl = document.getElementById("sharing-questions");
  const btnCopy = document.getElementById("btn-copy");
  const btnRestart = document.getElementById("btn-restart");
  const copyToastEl = document.getElementById("copy-toast");

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * 유의사항 반영:
   * - 유형별 문항을 섞어서 제시하되, 각 문항의 고유 번호(id: 1~81)를 유지한다.
   * - 각 9문항 페이지에 1~9번 유형 문항이 1개씩 고르게 섞이도록 배치하고,
   *   연속된 문항이 같은 유형이 되지 않도록 조정한다.
   */
  function createBalancedShuffledOrder() {
    const byType = {};
    for (let t = 1; t <= 9; t++) {
      byType[t] = shuffleArray(QUESTIONS.filter((q) => q.type === t).map((q) => q.id));
    }

    const order = [];
    for (let page = 0; page < TOTAL_PAGES; page++) {
      let pageIds = [];
      for (let t = 1; t <= 9; t++) {
        pageIds.push(byType[t][page]);
      }
      pageIds = shuffleArray(pageIds);

      // 직전 페이지 마지막 문항과 현재 페이지 첫 문항의 유형이 겹치지 않도록 조정
      if (order.length > 0) {
        const prevType = QUESTION_MAP.get(order[order.length - 1]).type;
        if (QUESTION_MAP.get(pageIds[0]).type === prevType) {
          const swapIdx = pageIds.findIndex((id) => QUESTION_MAP.get(id).type !== prevType);
          if (swapIdx > 0) {
            [pageIds[0], pageIds[swapIdx]] = [pageIds[swapIdx], pageIds[0]];
          }
        }
      }
      order.push(...pageIds);
    }
    return order;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // 프라이빗 모드 등에서 storage 접근 불가 시 무시
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        !Array.isArray(parsed.order) ||
        parsed.order.length !== QUESTIONS.length ||
        typeof parsed.answers !== "object"
      ) {
        return null;
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateIntroResumeButton() {
    const saved = loadState();
    const answeredCount = saved ? Object.keys(saved.answers).length : 0;
    if (saved && answeredCount > 0) {
      btnResume.classList.remove("hidden");
      resumeCountEl.textContent = String(answeredCount);
      btnStart.textContent = "새로 검사 시작하기";
    } else {
      btnResume.classList.add("hidden");
      btnStart.textContent = "검사 시작하기";
    }
  }

  function startNewQuiz() {
    state = {
      order: createBalancedShuffledOrder(),
      answers: {},
      currentPage: 0,
      completed: false
    };
    saveState();
    renderQuizPage();
    showScreen("quiz");
  }

  function resumeQuiz() {
    const saved = loadState();
    if (!saved) {
      startNewQuiz();
      return;
    }
    state = saved;
    if (state.completed && Object.keys(state.answers).length === QUESTIONS.length) {
      renderResult();
      showScreen("result");
      return;
    }
    renderQuizPage();
    showScreen("quiz");
  }

  function updateProgress() {
    const answeredCount = Object.keys(state.answers).length;
    pageIndicatorEl.textContent = `${state.currentPage + 1} / ${TOTAL_PAGES} 단계`;
    answeredIndicatorEl.textContent = `${answeredCount} / ${QUESTIONS.length} 완료`;
    const pct = Math.round((answeredCount / QUESTIONS.length) * 100);
    progressFillEl.style.width = `${pct}%`;
  }

  function renderQuizPage() {
    validationMsgEl.classList.add("hidden");
    const startIdx = state.currentPage * QUESTIONS_PER_PAGE;
    const endIdx = Math.min(startIdx + QUESTIONS_PER_PAGE, state.order.length);
    const pageIds = state.order.slice(startIdx, endIdx);

    questionsContainerEl.innerHTML = "";

    pageIds.forEach((qid, localIdx) => {
      const q = QUESTION_MAP.get(qid);
      const displayNum = startIdx + localIdx + 1;
      const selectedScore = state.answers[qid];

      const card = document.createElement("article");
      card.className = `question-card${selectedScore ? " answered" : ""}`;
      card.dataset.qid = String(qid);

      const header = document.createElement("div");
      header.className = "question-header";

      const numBadge = document.createElement("span");
      numBadge.className = "q-num";
      numBadge.textContent = `Q${displayNum}`;

      const textEl = document.createElement("p");
      textEl.className = "q-text";
      textEl.textContent = q.text;

      header.appendChild(numBadge);
      header.appendChild(textEl);

      const optionsRow = document.createElement("div");
      optionsRow.className = "options-row";
      optionsRow.setAttribute("role", "radiogroup");
      optionsRow.setAttribute("aria-label", `문항 ${displayNum}`);

      for (let score = 1; score <= 5; score++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `option-btn${selectedScore === score ? " selected" : ""}`;
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", selectedScore === score ? "true" : "false");

        const scoreSpan = document.createElement("span");
        scoreSpan.className = "option-score";
        scoreSpan.textContent = String(score);

        const labelSpan = document.createElement("span");
        labelSpan.className = "option-label";
        labelSpan.textContent = SHORT_LABELS[score];

        btn.appendChild(scoreSpan);
        btn.appendChild(labelSpan);

        btn.addEventListener("click", () => {
          state.answers[qid] = score;
          saveState();
          card.classList.add("answered");
          card.classList.remove("missing");
          Array.from(optionsRow.children).forEach((child, idx) => {
            const isSelected = idx + 1 === score;
            child.classList.toggle("selected", isSelected);
            child.setAttribute("aria-checked", isSelected ? "true" : "false");
          });
          updateProgress();
          if (questionsContainerEl.querySelectorAll(".question-card.missing").length === 0) {
            validationMsgEl.classList.add("hidden");
          }
        });

        optionsRow.appendChild(btn);
      }

      card.appendChild(header);
      card.appendChild(optionsRow);
      questionsContainerEl.appendChild(card);
    });

    btnPrev.disabled = state.currentPage === 0;
    btnNext.textContent = state.currentPage === TOTAL_PAGES - 1 ? "결과 확인하기" : "다음 단계";
    updateProgress();
  }

  function validateCurrentPage() {
    const startIdx = state.currentPage * QUESTIONS_PER_PAGE;
    const endIdx = Math.min(startIdx + QUESTIONS_PER_PAGE, state.order.length);
    const pageIds = state.order.slice(startIdx, endIdx);

    let firstMissingCard = null;
    pageIds.forEach((qid) => {
      const card = questionsContainerEl.querySelector(`.question-card[data-qid="${qid}"]`);
      if (!state.answers[qid]) {
        card.classList.add("missing");
        if (!firstMissingCard) firstMissingCard = card;
      } else {
        card.classList.remove("missing");
      }
    });

    if (firstMissingCard) {
      validationMsgEl.classList.remove("hidden");
      firstMissingCard.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  }

  /**
   * 유의사항 기반 채점 로직:
   * - 모든 문항 동일 가중치 (1~5점), 역채점 없음
   * - 전체 81문항 총점은 판정에 사용하지 않음
   * - 유형별 9문항 합산 점수(9~45점)를 기준으로 상위 3개 유형 산출 (공동 순위 지원)
   */
  function calculateResult() {
    const scores = {};
    for (let t = 1; t <= 9; t++) {
      scores[t] = 0;
    }

    QUESTIONS.forEach((q) => {
      const val = Number(state.answers[q.id]) || 0;
      scores[q.type] += val;
    });

    const ranked = Object.entries(scores)
      .map(([typeStr, score]) => ({
        type: Number(typeStr),
        score
      }))
      .sort((a, b) => b.score - a.score || a.type - b.type);

    // 표준 경쟁 순위(1, 1, 3...) 부여
    let prevScore = null;
    let currentRank = 0;
    ranked.forEach((item, idx) => {
      if (item.score !== prevScore) {
        currentRank = idx + 1;
        prevScore = item.score;
      }
      item.rank = currentRank;
    });

    // 상위 3개 유형 산출 (3위 동점자가 있는 경우 함께 포함하되, 기본 3개)
    const top3 = ranked.filter((item) => item.rank <= 3);

    return { scores, ranked, top3 };
  }

  function renderDetailPanel(typeId, rankItem) {
    const info = ENNEAGRAM_TYPES[typeId];
    const leftWing = typeId === 1 ? 9 : typeId - 1;
    const rightWing = typeId === 9 ? 1 : typeId + 1;
    const leftScore = lastResult.scores[leftWing];
    const rightScore = lastResult.scores[rightWing];
    let wingText = "";
    if (leftScore > rightScore) {
      wingText = `${typeId}w${leftWing} 경향 (${leftWing}번 ${ENNEAGRAM_TYPES[leftWing].name} ${leftScore}점 > ${rightWing}번 ${rightScore}점)`;
    } else if (rightScore > leftScore) {
      wingText = `${typeId}w${rightWing} 경향 (${rightWing}번 ${ENNEAGRAM_TYPES[rightWing].name} ${rightScore}점 > ${leftWing}번 ${leftScore}점)`;
    } else {
      wingText = `${leftWing}번·${rightWing}번 양쪽 날개 균형 (각 ${leftScore}점)`;
    }

    detailPanelEl.innerHTML = `
      <div class="detail-summary">
        <strong>${rankItem.rank}위 · ${info.id}번 ${info.name} (${info.subtitle})</strong><br />
        ${info.summary}
      </div>
      <div class="detail-meta-grid">
        <div class="info-box">
          <span class="info-box-label">핵심 욕구</span>
          <p>${info.coreDesire}</p>
        </div>
        <div class="info-box">
          <span class="info-box-label">핵심 두려움</span>
          <p>${info.coreFear}</p>
        </div>
        <div class="info-box">
          <span class="info-box-label">힘의 중심 &amp; 인접 날개 참고</span>
          <p>${info.center}<br />${wingText}</p>
        </div>
        <div class="info-box">
          <span class="info-box-label">주요 강점</span>
          <div class="strength-tags">
            ${info.strengths.map((s) => `<span>${s}</span>`).join("")}
          </div>
        </div>
        <div class="info-box">
          <span class="info-box-label">건강할 때 (성장 방향 → ${info.growth.to}번)</span>
          <p>${info.growth.text}</p>
        </div>
        <div class="info-box">
          <span class="info-box-label">지칠 때 (스트레스 방향 → ${info.stress.to}번)</span>
          <p>${info.stress.text}</p>
        </div>
      </div>
      <div class="manual-box">
        <strong>나를 위한 한 줄 사용설명서</strong>
        ${info.manual}
      </div>
    `;
  }

  function renderScoreChart() {
    const items = sortByScore
      ? lastResult.ranked.slice()
      : lastResult.ranked.slice().sort((a, b) => a.type - b.type);

    const topSet = new Set(lastResult.top3.map((item) => item.type));
    scoreChartEl.innerHTML = "";

    items.forEach((item) => {
      const info = ENNEAGRAM_TYPES[item.type];
      const isTop = topSet.has(item.type);
      const pct = Math.round((item.score / 45) * 100);

      const row = document.createElement("div");
      row.className = `bar-row${isTop ? " is-top" : ""}`;
      row.innerHTML = `
        <span class="bar-label">${item.type}번 ${info.name}</span>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${pct}%; background-color: ${isTop ? info.color : "#c9bfb2"};"></div>
        </div>
        <span class="bar-value">${item.score}점</span>
      `;
      scoreChartEl.appendChild(row);
    });

    btnToggleSort.textContent = sortByScore ? "1~9번 순으로 보기" : "높은 점수 순으로 보기";
  }

  function renderResult() {
    lastResult = calculateResult();
    const { top3 } = lastResult;

    // 상위 3개 유형 카드
    top3CardsEl.innerHTML = "";
    detailTabsEl.innerHTML = "";

    top3.forEach((item, idx) => {
      const info = ENNEAGRAM_TYPES[item.type];
      const isFirst = item.rank === 1;

      const card = document.createElement("div");
      card.className = `rank-card${isFirst ? " rank-1" : ""}`;
      card.innerHTML = `
        <span class="rank-pill">${item.rank}위</span>
        <div class="rank-type-title">${info.id}번 ${info.name}</div>
        <div class="rank-subtitle">${info.subtitle}</div>
        <div class="rank-score">${item.score} / 45점</div>
      `;
      card.addEventListener("click", () => selectDetailTab(idx));
      top3CardsEl.appendChild(card);

      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = `detail-tab${idx === 0 ? " active" : ""}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      tab.textContent = `${item.rank}위 · ${info.id}번 ${info.name}`;
      tab.addEventListener("click", () => selectDetailTab(idx));
      detailTabsEl.appendChild(tab);
    });

    function selectDetailTab(selectedIdx) {
      Array.from(detailTabsEl.children).forEach((tabEl, idx) => {
        const active = idx === selectedIdx;
        tabEl.classList.toggle("active", active);
        tabEl.setAttribute("aria-selected", active ? "true" : "false");
      });
      const target = top3[selectedIdx];
      renderDetailPanel(target.type, target);
    }

    selectDetailTab(0);
    renderScoreChart();

    // 연말 나눔 질문 (1위 유형 기준 + 공동 1위 시 각 1개씩 조합)
    const firstTypes = top3.filter((item) => item.rank === 1);
    const questionsToShow = [];
    if (firstTypes.length === 1) {
      questionsToShow.push(...ENNEAGRAM_TYPES[firstTypes[0].type].sharingQuestions);
    } else {
      firstTypes.forEach((item) => {
        questionsToShow.push(ENNEAGRAM_TYPES[item.type].sharingQuestions[0]);
      });
    }
    questionsToShow.push("상위 3개 유형 중에서 내 평소 모습과 가장 닮은 부분과 의외였던 부분은 무엇인가요?");

    sharingQuestionsEl.innerHTML = questionsToShow.map((q) => `<li>${q}</li>`).join("");
  }

  function copyResultSummary() {
    if (!lastResult) return;
    const topLines = lastResult.top3.map((item) => {
      const info = ENNEAGRAM_TYPES[item.type];
      return `${item.rank}위: ${info.id}번 ${info.name} (${info.subtitle}) - ${item.score}/45점`;
    });

    const summaryText = [
      "[에니어그램 성격유형검사 결과]",
      ...topLines,
      "",
      "※ 9개 유형 점수 (유형당 최대 45점):",
      lastResult.ranked
        .slice()
        .sort((a, b) => a.type - b.type)
        .map((item) => `${item.type}번(${ENNEAGRAM_TYPES[item.type].name}) ${item.score}점`)
        .join(" / ")
    ].join("\n");

    const showToast = () => {
      copyToastEl.classList.remove("hidden");
      setTimeout(() => copyToastEl.classList.add("hidden"), 2500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summaryText).then(showToast).catch(() => {
        fallbackCopy(summaryText);
        showToast();
      });
    } else {
      fallbackCopy(summaryText);
      showToast();
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  // 이벤트 바인딩
  btnStart.addEventListener("click", startNewQuiz);
  btnResume.addEventListener("click", resumeQuiz);

  btnPrev.addEventListener("click", () => {
    if (state.currentPage > 0) {
      state.currentPage -= 1;
      saveState();
      renderQuizPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  btnNext.addEventListener("click", () => {
    if (!validateCurrentPage()) return;

    if (state.currentPage < TOTAL_PAGES - 1) {
      state.currentPage += 1;
      saveState();
      renderQuizPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      state.completed = true;
      saveState();
      renderResult();
      showScreen("result");
    }
  });

  btnToggleSort.addEventListener("click", () => {
    sortByScore = !sortByScore;
    renderScoreChart();
  });

  btnCopy.addEventListener("click", copyResultSummary);

  btnRestart.addEventListener("click", () => {
    if (confirm("현재 결과를 초기화하고 처음부터 다시 검사할까요?")) {
      clearState();
      updateIntroResumeButton();
      showScreen("intro");
    }
  });

  // 초기화
  updateIntroResumeButton();
})();
