// SantaClaude — Main Application Controller

(function () {
  const state = {
    view: "dashboard", // dashboard | subject | import | mistakes | customers | settings
    activeSubjectId: null,
    subjectTab: "lessons", // lessons | tutor | flashcards | quiz | plan
    importMode: "single", // single | batch
    config: null,
    workspaces: [],
    subjects: [],
    flashcardProgress: [],
    quizAttempts: [],
    mistakeBank: [],
    revisionLogs: [],
    tutorMessages: [],
    // ephemeral UI state
    flashcardIdx: 0,
    flashcardFlipped: false,
    quizAnswers: {},
    quizSubmitted: false,
    tutorMode: "tutor",
    tutorSending: false
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderSimpleMarkdown(text) {
    return esc(text)
      .replace(/^###\s+(.+)$/gm, '<div style="font-weight:700;font-size:15px;color:#fff;margin-bottom:4px;">$1</div>')
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.09);padding:2px 6px;border-radius:6px;color:#fee685;font-family:monospace;font-size:12.5px;">$1</code>');
  }

  function showToast(msg) {
    const c = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function daysUntil(dateStr) {
    if (!dateStr) return null;
    const diff = new Date(dateStr + "T23:59:59").getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  async function refreshState() {
    state.config = await StudyDB.getConfig();
    state.workspaces = await StudyDB.getAll("workspaces");
    const allSubjects = await StudyDB.getAll("subjects");
    const wsId = state.config.activeWorkspaceId;
    // Owner subjects are also accessible as starter catalog if customer hasn't cloned yet,
    // or filter per workspace; here we show subjects belonging to active workspace.
    state.subjects = allSubjects.filter((s) => !s.workspaceId || s.workspaceId === wsId);
    state.flashcardProgress = (await StudyDB.getAll("flashcardProgress")).filter((f) => f.workspaceId === wsId);
    state.quizAttempts = (await StudyDB.getAll("quizAttempts")).filter((q) => q.workspaceId === wsId);
    state.mistakeBank = (await StudyDB.getAll("mistakeBank")).filter((m) => m.workspaceId === wsId);
    state.revisionLogs = (await StudyDB.getAll("revisionLogs"))
      .filter((l) => l.workspaceId === wsId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    state.tutorMessages = await StudyDB.getAll("tutorMessages");
  }

  function getActiveSubject() {
    return state.subjects.find((s) => s.id === state.activeSubjectId) || null;
  }

  function getSubjectStats(sub) {
    const totalLessons = sub.lessons.length;
    const revisedLessons = sub.lessons.filter((l) => l.isRevised).length;
    const pct = totalLessons ? Math.round((revisedLessons / totalLessons) * 100) : 0;

    const now = Date.now();
    const dueCards = sub.flashcards.filter((fc) => {
      const prog = state.flashcardProgress.find((p) => p.cardId === fc.id);
      if (!prog) return true;
      return new Date(prog.nextReviewAt).getTime() <= now;
    }).length;

    return { totalLessons, revisedLessons, pct, dueCards };
  }

  function renderSidebar() {
    const wsSelect = document.getElementById("workspaceSelect");
    wsSelect.innerHTML = state.workspaces
      .map(
        (w) =>
          `<option value="${esc(w.id)}" ${w.id === state.config.activeWorkspaceId ? "selected" : ""}>${esc(w.name)} (${w.role === "owner" ? "Admin" : "Khách"})</option>`
      )
      .join("");

    document.querySelectorAll(".nav-btn[data-view]").forEach((btn) => {
      btn.classList.toggle("active", state.view === btn.dataset.view);
    });

    const sbSubjects = document.getElementById("sidebarSubjects");
    if (state.subjects.length === 0) {
      sbSubjects.innerHTML = `<div style="padding:8px 12px;font-size:12.5px;color:#94a3b8;">Chưa có môn nào trong không gian này.</div>`;
    } else {
      sbSubjects.innerHTML = state.subjects
        .map((sub) => {
          const isActive = state.view === "subject" && state.activeSubjectId === sub.id;
          return `<button class="nav-btn ${isActive ? "active" : ""}" data-subject-id="${esc(sub.id)}">
            <span class="subject-pill-dot" style="background:${esc(sub.accentColor || "#6366f1")}"></span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(sub.title)}</span>
          </button>`;
        })
        .join("");
    }

    const aiStatus = document.getElementById("sidebarAiStatus");
    aiStatus.textContent = state.config.geminiApiKey ? "🤖 Gia sư: Gemini AI Live" : "🤖 Gia sư: Offline Smart (0đ)";
  }

  function renderDashboard() {
    const totalLessons = state.subjects.reduce((acc, s) => acc + s.lessons.length, 0);
    const revisedLessons = state.subjects.reduce((acc, s) => acc + s.lessons.filter((l) => l.isRevised).length, 0);
    const totalDue = state.subjects.reduce((acc, s) => acc + getSubjectStats(s).dueCards, 0);
    const openMistakes = state.mistakeBank.filter((m) => !m.resolved).length;

    const avgQuiz =
      state.quizAttempts.length > 0
        ? Math.round(
            (state.quizAttempts.reduce((a, q) => a + q.score / Math.max(1, q.totalQuestions), 0) /
              state.quizAttempts.length) *
              100
          )
        : 0;

    return `
      <div class="topbar">
        <div>
          <h1 class="page-title">Tổng quan học tập & Ôn thi</h1>
          <p class="page-subtitle">Theo dõi tiến độ các môn học, thẻ ghi nhớ SM-2 và lịch sử ôn tập của bạn.</p>
        </div>
        <div class="actions-row">
          <button class="btn" id="btnGoImportBatch">⚡ Tạo nhiều môn cùng lúc</button>
          <button class="btn btn-primary" id="btnGoImportSingle">+ Nhập từ NotebookLM / Gemini</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Môn học đang theo</div>
          <div class="stat-value">${state.subjects.length}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Bài học đã ôn</div>
          <div class="stat-value">${revisedLessons} / ${totalLessons}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Flashcard cần ôn hôm nay</div>
          <div class="stat-value" style="color:var(--primary)">${totalDue}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Điểm TB đề thi thử / Lỗi sai</div>
          <div class="stat-value">${avgQuiz}% <span style="font-size:14px;color:var(--muted);">(${openMistakes} lỗi)</span></div>
        </div>
      </div>

      ${
        state.subjects.length === 0
          ? `<div class="card" style="text-align:center;padding:42px;">
              <h3>Chưa có môn học nào trong hồ sơ này</h3>
              <p style="color:var(--muted);">Hãy tạo hàng loạt môn học mới hoặc sao chép gói môn học từ Admin sang cho khách hàng.</p>
              <button class="btn btn-primary" id="btnCloneStarter">📋 Nạp 3 môn mẫu (Thống kê, Quản lý học, Pháp luật)</button>
            </div>`
          : `<div class="cards-grid">
              ${state.subjects
                .map((sub) => {
                  const st = getSubjectStats(sub);
                  const dLeft = daysUntil(sub.examDate);
                  const examBadge =
                    dLeft === null
                      ? `<span class="badge badge-muted">Chưa đặt ngày thi</span>`
                      : dLeft >= 0
                        ? `<span class="badge badge-warning">Còn ${dLeft} ngày thi</span>`
                        : `<span class="badge badge-muted">Đã qua ngày thi</span>`;
                  return `
                  <div class="card subject-card" data-open-subject="${esc(sub.id)}">
                    <div class="subject-card-head">
                      <div style="display:flex;gap:12px;align-items:center;">
                        <div class="subject-icon" style="background:${esc(sub.accentColor)}20;color:${esc(sub.accentColor)}">${esc(sub.icon || "📘")}</div>
                        <div>
                          <div style="font-weight:700;font-size:16px;">${esc(sub.title)}</div>
                          <div style="font-size:12.5px;color:var(--muted);">${esc(sub.code)} • ${esc(sub.category)}</div>
                        </div>
                      </div>
                    </div>
                    <p style="margin:0;font-size:13.5px;color:var(--muted);">${esc(sub.description)}</p>
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:5px;">
                        <span>Tiến độ ôn bài (${st.revisedLessons}/${st.totalLessons})</span>
                        <strong>${st.pct}%</strong>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill" style="width:${st.pct}%;background:${esc(sub.accentColor)}"></div>
                      </div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-top:auto;">
                      ${examBadge}
                      <span class="badge">${st.dueCards} thẻ cần ôn</span>
                    </div>
                  </div>`;
                })
                .join("")}
            </div>`
      }
    `;
  }

  function renderSubjectView() {
    const sub = getActiveSubject();
    if (!sub) return renderDashboard();
    const st = getSubjectStats(sub);

    let tabBody = "";
    if (state.subjectTab === "lessons") {
      tabBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
          <div style="font-size:14px;color:var(--muted);">Đã ôn <strong>${st.revisedLessons}/${st.totalLessons}</strong> chương/bài. Ghi chú của bạn tự động lưu vào Database.</div>
          <button class="btn btn-sm btn-primary" id="btnAddLessonModal">+ Thêm bài học mới</button>
        </div>
        ${sub.lessons
          .map(
            (lsn) => `
          <div class="lesson-item">
            <div class="lesson-header">
              <div>
                <h3 style="margin:0;font-size:16px;">${esc(lsn.title)}</h3>
                <div style="font-size:12.5px;color:var(--muted);margin-top:2px;">
                  ${lsn.isRevised ? `✅ Đã ôn (${lsn.lastRevisedAt ? new Date(lsn.lastRevisedAt).toLocaleString("vi-VN") : "xong"})` : "⏳ Chưa ôn"}
                </div>
              </div>
              <button class="btn btn-sm ${lsn.isRevised ? "btn-success" : ""}" data-toggle-revised="${esc(lsn.id)}">
                ${lsn.isRevised ? "✓ Đã ôn tập" : "Đánh dấu đã ôn"}
              </button>
            </div>
            <p style="margin:10px 0;font-size:14px;">${esc(lsn.summary)}</p>
            ${
              lsn.keyPoints?.length
                ? `<ul style="margin:8px 0;padding-left:20px;font-size:13.5px;">
                    ${lsn.keyPoints.map((kp) => `<li style="margin-bottom:4px;">${esc(kp)}</li>`).join("")}
                   </ul>`
                : ""
            }
            ${
              lsn.formulasOrArticles?.length
                ? lsn.formulasOrArticles.map((f) => `<div class="formula-box">${esc(f)}</div>`).join("")
                : ""
            }
            <div class="field" style="margin-top:12px;margin-bottom:0;">
              <label style="font-size:12.5px;color:var(--muted);">📝 Ghi chú ôn tập cá nhân (tự lưu):</label>
              <textarea class="textarea" style="min-height:68px;" data-lesson-note="${esc(lsn.id)}" placeholder="Ghi lại ví dụ thầy cô dặn, mẹo nhớ hoặc phần cần xem lại...">${esc(lsn.userNotes || "")}</textarea>
            </div>
          </div>`
          )
          .join("")}
      `;
    } else if (state.subjectTab === "tutor") {
      const msgs = state.tutorMessages.filter((m) => m.subjectId === sub.id);
      const quickPrompts = [
        `Tóm tắt công thức / ý trọng tâm nhất của ${sub.title}`,
        `Giải thích dễ hiểu nội dung ${sub.lessons[0]?.title || "Chương 1"} kèm ví dụ thực tế`,
        `Cho tôi 1 bài tập tình huống ôn thi môn ${sub.title} và hướng dẫn từng bước`
      ];
      tabBody = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px;">
            <div>
              <strong>Gia sư AI SantaClaude — ${esc(sub.title)}</strong>
              <div style="font-size:12.5px;color:var(--muted);">
                ${state.config.geminiApiKey ? "Đang kết nối Gemini 2.5 Flash" : "Chế độ Offline Smart (tra cứu từ bài học & thẻ ghi nhớ đã lưu, 0 tốn token)"}
              </div>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-sm ${state.tutorMode === "tutor" ? "btn-primary" : ""}" data-tutor-mode="tutor">💬 Gia sư gợi mở</button>
              <button class="btn btn-sm ${state.tutorMode === "solver" ? "btn-primary" : ""}" data-tutor-mode="solver">🧮 Giải bài từng bước</button>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            ${quickPrompts.map((p) => `<button class="btn btn-sm" data-quick-ask="${esc(p)}">⚡ ${esc(p)}</button>`).join("")}
          </div>

          <div class="chat-box" id="tutorChatBox">
            ${
              msgs.length === 0
                ? `<div class="chat-msg bot">Xin chào! Mình là gia sư AI môn <strong>${esc(sub.title)}</strong>. Hãy dán đề bài, câu hỏi trắc nghiệm hoặc khái niệm bạn chưa hiểu để mình hướng dẫn từng bước nhé!</div>`
                : msgs
                    .map(
                      (m) =>
                        `<div class="chat-msg ${m.role === "user" ? "user" : "bot"}">${m.role === "user" ? esc(m.text) : renderSimpleMarkdown(m.text)}</div>`
                    )
                    .join("")
            }
          </div>

          <form id="tutorForm" style="display:flex;gap:10px;">
            <input id="tutorInput" class="input" placeholder="Nhập câu hỏi hoặc dán bài tập cần giải..." required />
            <button class="btn btn-primary" type="submit" ${state.tutorSending ? "disabled" : ""}>${state.tutorSending ? "Đang trả lời..." : "Gửi"}</button>
          </form>
        </div>
      `;
    } else if (state.subjectTab === "flashcards") {
      const cards = sub.flashcards;
      const safeIdx = cards.length ? state.flashcardIdx % cards.length : 0;
      const card = cards[safeIdx];

      tabBody = `
        <div class="flashcard-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <span class="badge">Thẻ ${cards.length ? safeIdx + 1 : 0} / ${cards.length} (${st.dueCards} thẻ đến hạn)</span>
            <button class="btn btn-sm btn-primary" id="btnAddFlashcard">+ Thêm Flashcard</button>
          </div>
          ${
            !card
              ? `<div class="card" style="text-align:center;">Chưa có flashcard nào. Hãy thêm thẻ mới hoặc nhập từ NotebookLM!</div>`
              : `
                <div class="flashcard-box ${state.flashcardFlipped ? "flipped" : ""}" id="flashcardBox">
                  <span class="badge badge-muted" style="margin-bottom:12px;">${esc(card.tag || "Khái niệm")} • ${state.flashcardFlipped ? "Đáp án" : "Câu hỏi (nhấn để lật)"}</span>
                  <div style="font-size:18px;font-weight:600;">${esc(state.flashcardFlipped ? card.back : card.front)}</div>
                </div>
                <div class="rating-row">
                  <button class="btn btn-danger" data-rate-card="again">1. Lại (10p)</button>
                  <button class="btn" data-rate-card="hard">2. Khó (1d)</button>
                  <button class="btn btn-primary" data-rate-card="good">3. Tốt (3d)</button>
                  <button class="btn btn-success" data-rate-card="easy">4. Dễ (7d+)</button>
                </div>
              `
          }
        </div>
      `;
    } else if (state.subjectTab === "quiz") {
      const qs = sub.quizQuestions;
      let correctCount = 0;
      if (state.quizSubmitted) {
        qs.forEach((q) => {
          if (state.quizAnswers[q.id] === q.correctIndex) correctCount++;
        });
      }
      tabBody = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
          <div>
            <strong>Đề thi thử (${qs.length} câu)</strong>
            ${state.quizSubmitted ? `<span class="badge badge-success" style="margin-left:8px;">Kết quả: ${correctCount}/${qs.length} câu đúng</span>` : ""}
          </div>
          <div class="actions-row">
            <button class="btn btn-sm" id="btnResetQuiz">Làm lại đề</button>
            <button class="btn btn-sm btn-primary" id="btnAddQuizQ">+ Thêm câu hỏi</button>
          </div>
        </div>
        ${
          qs.length === 0
            ? `<div class="card">Chưa có câu hỏi trắc nghiệm nào cho môn này.</div>`
            : qs
                .map(
                  (q, idx) => `
              <div class="card" style="margin-bottom:14px;">
                <div style="font-weight:600;margin-bottom:10px;">Câu ${idx + 1}: ${esc(q.question)}</div>
                ${q.options
                  .map((opt, oIdx) => {
                    let cls = "quiz-option";
                    const picked = state.quizAnswers[q.id] === oIdx;
                    if (!state.quizSubmitted && picked) cls += " selected";
                    if (state.quizSubmitted) {
                      if (oIdx === q.correctIndex) cls += " correct";
                      else if (picked && oIdx !== q.correctIndex) cls += " wrong";
                    }
                    return `<button class="${cls}" data-quiz-qid="${esc(q.id)}" data-quiz-oidx="${oIdx}">${String.fromCharCode(65 + oIdx)}. ${esc(opt)}</button>`;
                  })
                  .join("")}
                ${
                  state.quizSubmitted
                    ? `<div style="margin-top:8px;padding:10px;border-radius:8px;background:var(--surface-2);font-size:13.5px;">
                        <strong>Giải thích:</strong> ${esc(q.explanation)}
                       </div>`
                    : ""
                }
              </div>`
                )
                .join("")
        }
        ${
          qs.length > 0 && !state.quizSubmitted
            ? `<button class="btn btn-primary" id="btnSubmitQuiz" style="width:100%;padding:13px;">Nộp bài & Lưu kết quả vào Database</button>`
            : ""
        }
      `;
    } else if (state.subjectTab === "plan") {
      const dLeft = daysUntil(sub.examDate);
      const pendingLessons = sub.lessons.filter((l) => !l.isRevised);
      const days = Math.max(1, Math.min(14, dLeft || 5));
      const schedule = [];
      for (let d = 0; d < days; d++) {
        const dt = new Date();
        dt.setDate(dt.getDate() + d);
        const lessonForDay = pendingLessons[d % Math.max(1, pendingLessons.length)];
        schedule.push({
          dayLabel: dt.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit" }),
          task: lessonForDay
            ? `Ôn ${lessonForDay.title} + ${Math.ceil(sub.flashcards.length / days)} Flashcard`
            : `Tổng ôn đề thi thử & rà soát Sổ tay lỗi sai`
        });
      }
      tabBody = `
        <div class="card">
          <div class="two-col" style="align-items:end;">
            <div class="field" style="margin-bottom:0;">
              <label>📅 Ngày thi dự kiến môn ${esc(sub.title)}</label>
              <input type="date" id="examDateInput" class="input" value="${esc(sub.examDate || "")}" />
            </div>
            <button class="btn btn-primary" id="btnSaveExamDate">Cập nhật lộ trình ôn thi</button>
          </div>
          <hr style="border:none;border-top:1px solid var(--border);margin:18px 0;" />
          <h4 style="margin:0 0 12px;">Lộ trình đề xuất (${schedule.length} ngày tới)</h4>
          ${schedule
            .map(
              (item) => `
            <div style="display:flex;gap:14px;padding:10px 0;border-bottom:1px solid var(--border);font-size:14px;">
              <span class="badge" style="min-width:95px;justify-content:center;">${esc(item.dayLabel)}</span>
              <span>${esc(item.task)}</span>
            </div>`
            )
            .join("")}
        </div>
      `;
    }

    return `
      <div class="topbar">
        <div>
          <button class="btn btn-sm" id="btnBackDash" style="margin-bottom:8px;">← Quay lại tổng quan</button>
          <h1 class="page-title">${esc(sub.icon || "📘")} ${esc(sub.title)}</h1>
          <p class="page-subtitle">${esc(sub.code)} • Nguồn: ${esc(sub.sourceOrigin || "manual")} • ${st.revisedLessons}/${st.totalLessons} bài đã ôn</p>
        </div>
        <div class="actions-row">
          <button class="btn" id="btnExportSubjectPack">📦 Xuất gói môn học (JSON)</button>
          <button class="btn btn-danger" id="btnDeleteSubject">🗑 Xóa môn</button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${state.subjectTab === "lessons" ? "active" : ""}" data-tab="lessons">📚 Bài học & Ghi chú</button>
        <button class="tab-btn ${state.subjectTab === "tutor" ? "active" : ""}" data-tab="tutor">🤖 Gia sư AI & Giải bài</button>
        <button class="tab-btn ${state.subjectTab === "flashcards" ? "active" : ""}" data-tab="flashcards">🗂️ Flashcards (${st.dueCards})</button>
        <button class="tab-btn ${state.subjectTab === "quiz" ? "active" : ""}" data-tab="quiz">📝 Đề thi thử (${sub.quizQuestions.length})</button>
        <button class="tab-btn ${state.subjectTab === "plan" ? "active" : ""}" data-tab="plan">📅 Lộ trình ôn thi</button>
      </div>

      ${tabBody}
    `;
  }

  function renderImportView() {
    return `
      <div class="topbar">
        <div>
          <h1 class="page-title">Nhập môn học từ NotebookLM, Slide & Gemini</h1>
          <p class="page-subtitle">Tạo nhanh 1 môn chi tiết hoặc tạo hàng loạt nhiều môn học cùng lúc từ tài liệu đã lưu.</p>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;background:var(--primary-soft);border-color:#c7d2fe;">
        <strong>💡 Mẹo chuyển tài liệu từ NotebookLM & Gemini Memories trong 30 giây:</strong>
        <div style="font-size:13.5px;margin-top:6px;">
          1. Mở NotebookLM của từng môn → bấm <em>Study Guide / Briefing Doc</em> hoặc copy tóm tắt các slide.<br/>
          2. Hoặc mở Gemini → hỏi <em>"Liệt kê toàn bộ ghi nhớ / môn học tôi đã lưu"</em> rồi dán danh sách đó vào tab <strong>Tạo hàng loạt nhiều môn</strong> bên dưới.
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${state.importMode === "single" ? "active" : ""}" data-import-mode="single">📘 Nhập 1 môn từ tài liệu / Slide</button>
        <button class="tab-btn ${state.importMode === "batch" ? "active" : ""}" data-import-mode="batch">⚡ Tạo hàng loạt nhiều môn cùng lúc</button>
      </div>

      ${
        state.importMode === "single"
          ? `<div class="card">
              <form id="singleImportForm">
                <div class="two-col">
                  <div class="field">
                    <label>Tên môn học *</label>
                    <input name="title" class="input" placeholder="VD: Kinh tế lượng / Marketing căn bản" required />
                  </div>
                  <div class="field">
                    <label>Mã môn & Ngày thi</label>
                    <div style="display:flex;gap:8px;">
                      <input name="code" class="input" placeholder="ECO301" style="width:45%;" />
                      <input name="examDate" type="date" class="input" style="width:55%;" />
                    </div>
                  </div>
                </div>
                <div class="two-col">
                  <div class="field">
                    <label>Nguồn tài liệu</label>
                    <select name="sourceOrigin" class="select">
                      <option value="notebooklm">NotebookLM (Slide / PDF / Study Guide)</option>
                      <option value="gemini">Gemini Memories / Tóm tắt</option>
                      <option value="manual">Tự soạn / Đề cương trường</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Tải lên tệp .txt / .md (tùy chọn)</label>
                    <input type="file" id="importFileInput" class="input" accept=".txt,.md,.csv" />
                  </div>
                </div>
                <div class="field">
                  <label>Dán nội dung Study Guide / Slide / Ghi chú từ NotebookLM hoặc Gemini *</label>
                  <textarea name="rawText" id="singleImportText" class="textarea" style="min-height:200px;" placeholder="# Chương 1: Khái niệm cơ bản&#10;- Định nghĩa A: Giải thích...&#10;Q: Câu hỏi ôn tập? | A: Đáp án ngắn gọn" required></textarea>
                </div>
                <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
                  <button class="btn btn-primary" type="submit">✨ Phân tích & Tạo môn học ngay</button>
                  ${
                    state.config.geminiApiKey
                      ? `<label style="font-size:13.5px;display:flex;align-items:center;gap:6px;"><input type="checkbox" id="useGeminiEnhance" checked /> Dùng Gemini AI tự động sinh thêm Flashcards & Trắc nghiệm</label>`
                      : `<span style="font-size:13px;color:var(--muted);">Chế độ tách chương/thẻ Offline tự động (nhập Gemini API Key ở Cài đặt để AI tự sinh thêm đề thi).</span>`
                  }
                </div>
              </form>
            </div>`
          : `<div class="card">
              <form id="batchImportForm">
                <div class="field">
                  <label>Danh sách các môn học hoặc khối tài liệu nhiều môn *</label>
                  <p style="font-size:13px;color:var(--muted);margin:0 0 8px;">
                    Cách 1: Nhập mỗi môn một dòng (VD: <code>Kinh tế vi mô</code>, <code>Kế toán tài chính</code>).<br/>
                    Cách 2: Dán nhiều môn kèm nội dung theo mẫu <code>=== Tên môn ===</code> để tách thẳng thành nhiều app môn học cùng lúc.
                  </p>
                  <textarea name="batchText" class="textarea" style="min-height:220px;" placeholder="=== Kinh tế vi mô ===&#10;# Chương 1: Cung và Cầu&#10;- Quy luật cầu: Giá tăng thì lượng cầu giảm...&#10;&#10;=== Kế toán tài chính ===&#10;# Chương 1: Bảng cân đối kế toán&#10;- Tài sản = Nợ phải trả + Vốn chủ sở hữu" required></textarea>
                </div>
                <button class="btn btn-primary" type="submit">⚡ Tạo hàng loạt môn học ngay</button>
              </form>
            </div>`
      }
    `;
  }

  function renderMistakesView() {
    return `
      <div class="topbar">
        <div>
          <h1 class="page-title">Sổ tay lỗi sai & Lịch sử ôn tập</h1>
          <p class="page-subtitle">Toàn bộ câu làm sai khi thi thử và nhật ký các phiên học đã được lưu lại.</p>
        </div>
      </div>
      <div class="two-col">
        <div class="card">
          <h3 style="margin-top:0;">📌 Câu hỏi làm sai (${state.mistakeBank.filter((m) => !m.resolved).length} chưa xử lý)</h3>
          ${
            state.mistakeBank.length === 0
              ? `<p style="color:var(--muted);">Tuyệt vời! Bạn chưa có câu sai nào được ghi nhận.</p>`
              : state.mistakeBank
                  .map(
                    (m) => `
                <div style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:10px;${m.resolved ? "opacity:0.6;" : ""}">
                  <div style="font-weight:600;font-size:14px;">${esc(m.question)}</div>
                  <div style="font-size:13px;color:#047857;margin:6px 0;">✓ Đáp án đúng: ${esc(m.options?.[m.correctIndex] || "")}</div>
                  <div style="font-size:12.5px;color:var(--muted);">${esc(m.explanation)}</div>
                  <button class="btn btn-sm" style="margin-top:8px;" data-resolve-mistake="${esc(m.id)}">
                    ${m.resolved ? "Đã nắm vững ✓" : "Đánh dấu đã hiểu"}
                  </button>
                </div>`
                  )
                  .join("")
          }
        </div>
        <div class="card">
          <h3 style="margin-top:0;">🕒 Lịch sử ôn tập gần đây</h3>
          ${
            state.revisionLogs.length === 0
              ? `<p style="color:var(--muted);">Chưa có nhật ký hoạt động nào.</p>`
              : state.revisionLogs
                  .slice(0, 20)
                  .map(
                    (l) => `
                <div style="padding:9px 0;border-bottom:1px solid var(--border);font-size:13.5px;">
                  <div><strong>${esc(l.detail)}</strong></div>
                  <div style="font-size:12px;color:var(--muted);">${new Date(l.createdAt).toLocaleString("vi-VN")} • ${esc(l.activityType)}</div>
                </div>`
                  )
                  .join("")
          }
        </div>
      </div>
    `;
  }

  function renderCustomersView() {
    return `
      <div class="topbar">
        <div>
          <h1 class="page-title">Quản lý Khách hàng & Đóng gói môn học</h1>
          <p class="page-subtitle">Tạo hồ sơ cho học viên/khách hàng tiềm năng, theo dõi dữ liệu ôn tập và xuất gói khóa học.</p>
        </div>
        <button class="btn btn-primary" id="btnNewCustomerTop">+ Thêm khách hàng mới</button>
      </div>

      <div class="cards-grid">
        ${state.workspaces
          .map(
            (w) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${esc(w.name)}</strong>
              <span class="badge ${w.plan === "pro" ? "badge-success" : "badge-muted"}">${esc(w.plan.toUpperCase())}</span>
            </div>
            <div style="font-size:13px;color:var(--muted);margin:6px 0 12px;">${esc(w.email || "Chưa có email")} • Vai trò: ${w.role === "owner" ? "Chủ sở hữu" : "Khách hàng"}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-sm btn-primary" data-switch-ws="${esc(w.id)}">Chuyển sang hồ sơ này</button>
              <button class="btn btn-sm" data-clone-to-ws="${esc(w.id)}">📋 Cấp bộ môn từ Admin</button>
            </div>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  function renderSettingsView() {
    return `
      <div class="topbar">
        <div>
          <h1 class="page-title">Cài đặt Database & Gemini AI</h1>
          <p class="page-subtitle">Lưu trữ an toàn trên máy (IndexedDB), sao lưu JSON hoặc đồng bộ đám mây Supabase cho khách hàng.</p>
        </div>
      </div>

      <div class="two-col">
        <div class="card">
          <h3 style="margin-top:0;">🤖 Kết nối Gemini AI (tùy chọn)</h3>
          <p style="font-size:13.5px;color:var(--muted);">Nếu để trống, app vẫn hoạt động đầy đủ ở chế độ Offline Smart (0 tốn token). Khi nhập Gemini API Key, bạn mở khóa sinh Flashcard/Quiz tự động và Gia sư AI giải bài tự do.</p>
          <div class="field">
            <label>Gemini API Key</label>
            <input id="cfgGeminiKey" type="password" class="input" value="${esc(state.config.geminiApiKey || "")}" placeholder="AIza..." />
          </div>
          <h3 style="margin-top:18px;">☁️ Đồng bộ Cloud Database (Supabase)</h3>
          <div class="field">
            <label>Supabase Project URL</label>
            <input id="cfgSupaUrl" class="input" value="${esc(state.config.supabaseUrl || "")}" placeholder="https://xyzcompany.supabase.co" />
          </div>
          <div class="field">
            <label>Supabase Anon Key</label>
            <input id="cfgSupaKey" type="password" class="input" value="${esc(state.config.supabaseAnonKey || "")}" placeholder="eyJhbGci..." />
          </div>
          <div class="actions-row">
            <button class="btn btn-primary" id="btnSaveSettings">Lưu cấu hình</button>
            <button class="btn" id="btnSyncSupabase">☁️ Đồng bộ lên Supabase</button>
          </div>
          ${state.config.lastSyncAt ? `<div style="font-size:12.5px;color:var(--muted);margin-top:8px;">Đồng bộ lần cuối: ${new Date(state.config.lastSyncAt).toLocaleString("vi-VN")}</div>` : ""}
        </div>

        <div class="card">
          <h3 style="margin-top:0;">💾 Sao lưu & Khôi phục Database</h3>
          <p style="font-size:13.5px;color:var(--muted);">Xuất toàn bộ môn học, bài đã ôn, lịch sử làm bài và hồ sơ khách hàng thành 1 tệp JSON để sao lưu hoặc chuyển sang máy khác.</p>
          <div class="actions-row" style="margin-bottom:16px;">
            <button class="btn btn-primary" id="btnExportAll">⬇️ Xuất toàn bộ Database (.json)</button>
          </div>
          <div class="field">
            <label>Nhập lại từ tệp sao lưu (.json)</label>
            <input type="file" id="importJsonFile" class="input" accept=".json" />
          </div>
          <hr style="border:none;border-top:1px solid var(--border);margin:16px 0;" />
          <button class="btn btn-danger" id="btnResetSeed">⚠️ Khôi phục dữ liệu mẫu ban đầu</button>
        </div>
      </div>
    `;
  }

  function render() {
    renderSidebar();
    const main = document.getElementById("mainContent");
    if (state.view === "dashboard") main.innerHTML = renderDashboard();
    else if (state.view === "subject") main.innerHTML = renderSubjectView();
    else if (state.view === "import") main.innerHTML = renderImportView();
    else if (state.view === "mistakes") main.innerHTML = renderMistakesView();
    else if (state.view === "customers") main.innerHTML = renderCustomersView();
    else if (state.view === "settings") main.innerHTML = renderSettingsView();

    bindDynamicEvents();
  }

  function bindDynamicEvents() {
    // Sidebar subject buttons
    document.querySelectorAll("[data-subject-id]").forEach((el) => {
      el.onclick = () => {
        state.view = "subject";
        state.activeSubjectId = el.dataset.subjectId;
        state.subjectTab = "lessons";
        state.flashcardIdx = 0;
        state.flashcardFlipped = false;
        state.quizAnswers = {};
        state.quizSubmitted = false;
        render();
      };
    });

    // Dashboard actions
    document.querySelectorAll("[data-open-subject]").forEach((el) => {
      el.onclick = () => {
        state.view = "subject";
        state.activeSubjectId = el.dataset.openSubject;
        state.subjectTab = "lessons";
        render();
      };
    });

    const btnGoImportSingle = document.getElementById("btnGoImportSingle");
    if (btnGoImportSingle) {
      btnGoImportSingle.onclick = () => {
        state.view = "import";
        state.importMode = "single";
        render();
      };
    }

    const btnGoImportBatch = document.getElementById("btnGoImportBatch");
    if (btnGoImportBatch) {
      btnGoImportBatch.onclick = () => {
        state.view = "import";
        state.importMode = "batch";
        render();
      };
    }

    const btnCloneStarter = document.getElementById("btnCloneStarter");
    if (btnCloneStarter) {
      btnCloneStarter.onclick = async () => {
        await cloneAdminSubjectsToWorkspace(state.config.activeWorkspaceId);
      };
    }

    // Subject view
    const btnBackDash = document.getElementById("btnBackDash");
    if (btnBackDash) btnBackDash.onclick = () => { state.view = "dashboard"; render(); };

    document.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.subjectTab = btn.dataset.tab;
        render();
      };
    });

    const sub = getActiveSubject();
    if (sub) {
      // Toggle lesson revised
      document.querySelectorAll("[data-toggle-revised]").forEach((btn) => {
        btn.onclick = async () => {
          const lsn = sub.lessons.find((l) => l.id === btn.dataset.toggleRevised);
          if (!lsn) return;
          lsn.isRevised = !lsn.isRevised;
          lsn.lastRevisedAt = lsn.isRevised ? new Date().toISOString() : null;
          await StudyDB.putItem("subjects", sub);
          if (lsn.isRevised) {
            await StudyDB.logRevision({
              workspaceId: state.config.activeWorkspaceId,
              subjectId: sub.id,
              activityType: "lesson_revised",
              detail: `Đã ôn: ${sub.title} — ${lsn.title}`,
              minutesSpent: 15
            });
          }
          await refreshState();
          render();
          showToast(lsn.isRevised ? "Đã lưu trạng thái Đã ôn!" : "Đã bỏ đánh dấu ôn.");
        };
      });

      // Auto-save lesson notes on blur
      document.querySelectorAll("[data-lesson-note]").forEach((ta) => {
        ta.onchange = async () => {
          const lsn = sub.lessons.find((l) => l.id === ta.dataset.lessonNote);
          if (!lsn) return;
          lsn.userNotes = ta.value;
          await StudyDB.putItem("subjects", sub);
          showToast("Đã lưu ghi chú vào Database.");
        };
      });

      // Add new lesson
      const btnAddLesson = document.getElementById("btnAddLessonModal");
      if (btnAddLesson) {
        btnAddLesson.onclick = async () => {
          const title = prompt("Tên chương / bài học mới:");
          if (!title) return;
          const summary = prompt("Tóm tắt ngắn nội dung bài học:") || "Nội dung đang cập nhật.";
          sub.lessons.push({
            id: "lsn-" + Date.now(),
            orderIndex: sub.lessons.length + 1,
            title: title.trim(),
            summary: summary.trim(),
            keyPoints: [],
            formulasOrArticles: [],
            userNotes: "",
            isRevised: false,
            lastRevisedAt: null
          });
          await StudyDB.putItem("subjects", sub);
          await refreshState();
          render();
          showToast("Đã thêm bài học mới.");
        };
      }

      // Tutor
      document.querySelectorAll("[data-tutor-mode]").forEach((b) => {
        b.onclick = () => { state.tutorMode = b.dataset.tutorMode; render(); };
      });
      document.querySelectorAll("[data-quick-ask]").forEach((b) => {
        b.onclick = () => handleTutorQuestion(sub, b.dataset.quickAsk);
      });
      const tutorForm = document.getElementById("tutorForm");
      if (tutorForm) {
        tutorForm.onsubmit = (e) => {
          e.preventDefault();
          const inp = document.getElementById("tutorInput");
          if (inp && inp.value.trim()) {
            handleTutorQuestion(sub, inp.value.trim());
          }
        };
      }

      // Flashcards
      const fcBox = document.getElementById("flashcardBox");
      if (fcBox) {
        fcBox.onclick = () => { state.flashcardFlipped = !state.flashcardFlipped; render(); };
      }
      document.querySelectorAll("[data-rate-card]").forEach((b) => {
        b.onclick = async () => {
          const cards = sub.flashcards;
          if (!cards.length) return;
          const card = cards[state.flashcardIdx % cards.length];
          await StudyDB.rateFlashcard(card.id, sub.id, state.config.activeWorkspaceId, b.dataset.rateCard);
          await StudyDB.logRevision({
            workspaceId: state.config.activeWorkspaceId,
            subjectId: sub.id,
            activityType: "flashcard_session",
            detail: `Ôn thẻ "${card.front.slice(0, 45)}..." (${b.dataset.rateCard})`,
            minutesSpent: 2
          });
          state.flashcardIdx = (state.flashcardIdx + 1) % cards.length;
          state.flashcardFlipped = false;
          await refreshState();
          render();
        };
      });

      const btnAddFc = document.getElementById("btnAddFlashcard");
      if (btnAddFc) {
        btnAddFc.onclick = async () => {
          const front = prompt("Mặt trước (Câu hỏi / Thuật ngữ):");
          if (!front) return;
          const back = prompt("Mặt sau (Đáp án / Giải thích):");
          if (!back) return;
          sub.flashcards.push({ id: "fc-" + Date.now(), lessonId: null, front: front.trim(), back: back.trim(), tag: "Tự tạo" });
          await StudyDB.putItem("subjects", sub);
          await refreshState();
          render();
          showToast("Đã thêm Flashcard mới.");
        };
      }

      // Quiz
      document.querySelectorAll("[data-quiz-qid]").forEach((btn) => {
        btn.onclick = () => {
          if (state.quizSubmitted) return;
          state.quizAnswers[btn.dataset.quizQid] = Number(btn.dataset.quizOidx);
          render();
        };
      });

      const btnSubmitQuiz = document.getElementById("btnSubmitQuiz");
      if (btnSubmitQuiz) {
        btnSubmitQuiz.onclick = async () => {
          state.quizSubmitted = true;
          let score = 0;
          const wrongIds = [];
          for (const q of sub.quizQuestions) {
            if (state.quizAnswers[q.id] === q.correctIndex) score++;
            else {
              wrongIds.push(q.id);
              await StudyDB.recordWrongQuestion(state.config.activeWorkspaceId, sub.id, q);
            }
          }
          await StudyDB.putItem("quizAttempts", {
            id: "qa-" + Date.now(),
            workspaceId: state.config.activeWorkspaceId,
            subjectId: sub.id,
            score,
            totalQuestions: sub.quizQuestions.length,
            wrongQuestionIds: wrongIds,
            createdAt: new Date().toISOString()
          });
          await StudyDB.logRevision({
            workspaceId: state.config.activeWorkspaceId,
            subjectId: sub.id,
            activityType: "quiz_completed",
            detail: `Làm đề ${sub.title}: ${score}/${sub.quizQuestions.length} câu đúng`,
            minutesSpent: 10
          });
          await refreshState();
          render();
          showToast(`Hoàn thành: ${score}/${sub.quizQuestions.length} câu đúng!`);
        };
      }

      const btnResetQuiz = document.getElementById("btnResetQuiz");
      if (btnResetQuiz) {
        btnResetQuiz.onclick = () => {
          state.quizAnswers = {};
          state.quizSubmitted = false;
          render();
        };
      }

      const btnAddQuizQ = document.getElementById("btnAddQuizQ");
      if (btnAddQuizQ) {
        btnAddQuizQ.onclick = async () => {
          const question = prompt("Nội dung câu hỏi trắc nghiệm:");
          if (!question) return;
          const optA = prompt("Đáp án A:");
          const optB = prompt("Đáp án B:");
          const optC = prompt("Đáp án C:");
          const optD = prompt("Đáp án D:");
          const correct = Number(prompt("Đáp án đúng là số mấy? (0=A, 1=B, 2=C, 3=D)", "0")) || 0;
          const explanation = prompt("Giải thích đáp án:") || "";
          sub.quizQuestions.push({
            id: "qz-" + Date.now(),
            lessonId: null,
            question: question.trim(),
            options: [optA || "A", optB || "B", optC || "C", optD || "D"],
            correctIndex: Math.min(3, Math.max(0, correct)),
            explanation
          });
          await StudyDB.putItem("subjects", sub);
          await refreshState();
          render();
          showToast("Đã thêm câu hỏi mới.");
        };
      }

      // Exam date
      const btnSaveExam = document.getElementById("btnSaveExamDate");
      if (btnSaveExam) {
        btnSaveExam.onclick = async () => {
          const dt = document.getElementById("examDateInput").value;
          sub.examDate = dt;
          await StudyDB.putItem("subjects", sub);
          await refreshState();
          render();
          showToast("Đã cập nhật ngày thi & lộ trình!");
        };
      }

      // Export single subject pack (for potential customers)
      const btnExportPack = document.getElementById("btnExportSubjectPack");
      if (btnExportPack) {
        btnExportPack.onclick = () => {
          downloadJson(`${sub.code || "subject"}-pack.json`, {
            exportedAt: new Date().toISOString(),
            app: "SantaClaude",
            stores: { subjects: [sub] }
          });
          showToast("Đã xuất gói môn học JSON cho khách hàng!");
        };
      }

      const btnDeleteSub = document.getElementById("btnDeleteSubject");
      if (btnDeleteSub) {
        btnDeleteSub.onclick = async () => {
          if (!confirm(`Xóa môn "${sub.title}" khỏi hồ sơ hiện tại?`)) return;
          await StudyDB.deleteItem("subjects", sub.id);
          state.view = "dashboard";
          state.activeSubjectId = null;
          await refreshState();
          render();
          showToast("Đã xóa môn học.");
        };
      }
    }

    // Import view
    document.querySelectorAll("[data-import-mode]").forEach((b) => {
      b.onclick = () => { state.importMode = b.dataset.importMode; render(); };
    });

    const fileInput = document.getElementById("importFileInput");
    if (fileInput) {
      fileInput.onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const txt = await f.text();
        document.getElementById("singleImportText").value = txt;
        showToast(`Đã đọc tệp ${f.name}`);
      };
    }

    const singleForm = document.getElementById("singleImportForm");
    if (singleForm) {
      singleForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(singleForm);
        const title = fd.get("title");
        const rawText = fd.get("rawText");
        let subject = StudyAI.parseNotesToSubject({
          title,
          code: fd.get("code"),
          examDate: fd.get("examDate"),
          sourceOrigin: fd.get("sourceOrigin"),
          rawText
        });
        subject.workspaceId = state.config.activeWorkspaceId;

        const useGemini = document.getElementById("useGeminiEnhance")?.checked;
        if (useGemini && state.config.geminiApiKey) {
          try {
            showToast("Đang dùng Gemini AI tách bài học, flashcard & đề thi...");
            const aiData = await StudyAI.generateWithGemini(state.config.geminiApiKey, title, rawText);
            if (aiData.lessons.length) subject.lessons = aiData.lessons;
            if (aiData.flashcards.length) subject.flashcards = aiData.flashcards;
            if (aiData.quizQuestions.length) subject.quizQuestions = aiData.quizQuestions;
          } catch (err) {
            showToast(err.message + " — dùng trình tách nội bộ.");
          }
        }

        await StudyDB.putItem("subjects", subject);
        await StudyDB.logRevision({
          workspaceId: state.config.activeWorkspaceId,
          subjectId: subject.id,
          activityType: "import",
          detail: `Nhập môn "${subject.title}" (${subject.lessons.length} bài, ${subject.flashcards.length} thẻ)`,
          minutesSpent: 5
        });
        await refreshState();
        state.view = "subject";
        state.activeSubjectId = subject.id;
        state.subjectTab = "lessons";
        render();
        showToast(`Đã tạo môn "${subject.title}"!`);
      };
    }

    const batchForm = document.getElementById("batchImportForm");
    if (batchForm) {
      batchForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(batchForm);
        const subjects = StudyAI.parseBatchSubjects(fd.get("batchText"), "notebooklm");
        for (const s of subjects) {
          s.workspaceId = state.config.activeWorkspaceId;
          await StudyDB.putItem("subjects", s);
        }
        await StudyDB.logRevision({
          workspaceId: state.config.activeWorkspaceId,
          subjectId: subjects[0]?.id || null,
          activityType: "import",
          detail: `Tạo hàng loạt ${subjects.length} môn học`,
          minutesSpent: 5
        });
        await refreshState();
        state.view = "dashboard";
        render();
        showToast(`Đã tạo thành công ${subjects.length} môn học!`);
      };
    }

    // Mistakes
    document.querySelectorAll("[data-resolve-mistake]").forEach((b) => {
      b.onclick = async () => {
        const m = state.mistakeBank.find((x) => x.id === b.dataset.resolveMistake);
        if (!m) return;
        m.resolved = !m.resolved;
        await StudyDB.putItem("mistakeBank", m);
        await refreshState();
        render();
      };
    });

    // Customers
    const btnNewCustTop = document.getElementById("btnNewCustomerTop");
    if (btnNewCustTop) btnNewCustTop.onclick = createNewCustomerPrompt;

    document.querySelectorAll("[data-switch-ws]").forEach((b) => {
      b.onclick = async () => {
        await StudyDB.saveConfig({ activeWorkspaceId: b.dataset.switchWs });
        await refreshState();
        state.view = "dashboard";
        state.activeSubjectId = null;
        render();
        showToast("Đã chuyển hồ sơ học viên / khách hàng.");
      };
    });

    document.querySelectorAll("[data-clone-to-ws]").forEach((b) => {
      b.onclick = () => cloneAdminSubjectsToWorkspace(b.dataset.cloneToWs);
    });

    // Settings
    const btnSaveSettings = document.getElementById("btnSaveSettings");
    if (btnSaveSettings) {
      btnSaveSettings.onclick = async () => {
        await StudyDB.saveConfig({
          geminiApiKey: document.getElementById("cfgGeminiKey").value.trim(),
          supabaseUrl: document.getElementById("cfgSupaUrl").value.trim(),
          supabaseAnonKey: document.getElementById("cfgSupaKey").value.trim()
        });
        await refreshState();
        render();
        showToast("Đã lưu cấu hình API & Database.");
      };
    }

    const btnSyncSupa = document.getElementById("btnSyncSupabase");
    if (btnSyncSupa) {
      btnSyncSupa.onclick = async () => {
        try {
          const res = await StudyDB.syncToSupabase();
          await refreshState();
          render();
          showToast(`Đã đồng bộ ${res.syncedSubjects} môn học lên Supabase!`);
        } catch (err) {
          showToast(err.message);
        }
      };
    }

    const btnExportAll = document.getElementById("btnExportAll");
    if (btnExportAll) {
      btnExportAll.onclick = async () => {
        const dump = await StudyDB.exportAllData();
        downloadJson(`santaclaude-backup-${new Date().toISOString().slice(0, 10)}.json`, dump);
        showToast("Đã xuất toàn bộ Database JSON!");
      };
    }

    const importJsonFile = document.getElementById("importJsonFile");
    if (importJsonFile) {
      importJsonFile.onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          const parsed = JSON.parse(await f.text());
          await StudyDB.importAllData(parsed);
          await refreshState();
          render();
          showToast("Đã khôi phục dữ liệu từ JSON!");
        } catch (err) {
          showToast("Lỗi nhập JSON: " + err.message);
        }
      };
    }

    const btnResetSeed = document.getElementById("btnResetSeed");
    if (btnResetSeed) {
      btnResetSeed.onclick = async () => {
        if (!confirm("Khôi phục lại 3 môn mẫu ban đầu? Dữ liệu thêm mới sẽ bị xóa.")) return;
        await StudyDB.resetToSeed();
        await refreshState();
        state.view = "dashboard";
        render();
        showToast("Đã khôi phục dữ liệu mẫu.");
      };
    }
  }

  async function handleTutorQuestion(sub, question) {
    state.tutorSending = true;
    await StudyDB.putItem("tutorMessages", {
      id: "tm-" + Date.now() + "-u",
      subjectId: sub.id,
      role: "user",
      text: question,
      createdAt: new Date().toISOString()
    });
    await refreshState();
    render();

    try {
      const res = await StudyAI.askTutor({
        subject: sub,
        question,
        mode: state.tutorMode,
        apiKey: state.config.geminiApiKey
      });
      await StudyDB.putItem("tutorMessages", {
        id: "tm-" + Date.now() + "-b",
        subjectId: sub.id,
        role: "bot",
        text: res.reply,
        createdAt: new Date().toISOString()
      });
      await StudyDB.logRevision({
        workspaceId: state.config.activeWorkspaceId,
        subjectId: sub.id,
        activityType: "tutor_chat",
        detail: `Hỏi gia sư (${res.source}): "${question.slice(0, 40)}..."`,
        minutesSpent: 5
      });
    } catch (err) {
      const fallback = await StudyAI.askTutor({
        subject: sub,
        question,
        mode: state.tutorMode,
        apiKey: ""
      });
      await StudyDB.putItem("tutorMessages", {
        id: "tm-" + Date.now() + "-b",
        subjectId: sub.id,
        role: "bot",
        text: `⚠️ ${err.message}\n\n${fallback.reply}`,
        createdAt: new Date().toISOString()
      });
    } finally {
      state.tutorSending = false;
      await refreshState();
      render();
      const chatBox = document.getElementById("tutorChatBox");
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
    }
  }

  async function createNewCustomerPrompt() {
    const name = prompt("Tên học viên / khách hàng mới:");
    if (!name) return;
    const email = prompt("Email khách hàng (tùy chọn):") || "";
    const ws = {
      id: "ws-" + Date.now(),
      name: name.trim(),
      role: "customer",
      email: email.trim(),
      plan: "free",
      streakDays: 0,
      createdAt: new Date().toISOString()
    };
    await StudyDB.putItem("workspaces", ws);
    await StudyDB.saveConfig({ activeWorkspaceId: ws.id });
    await refreshState();
    state.view = "dashboard";
    state.activeSubjectId = null;
    render();
    showToast(`Đã tạo hồ sơ "${ws.name}"!`);
  }

  async function cloneAdminSubjectsToWorkspace(targetWsId) {
    const allSubjects = await StudyDB.getAll("subjects");
    const adminSubjects = allSubjects.filter((s) => s.workspaceId === "ws-owner");
    let count = 0;
    for (const s of adminSubjects) {
      const copy = JSON.parse(JSON.stringify(s));
      copy.id = `${s.id}-${targetWsId}-${Date.now().toString(36).slice(-4)}`;
      copy.workspaceId = targetWsId;
      copy.lessons.forEach((l) => {
        l.isRevised = false;
        l.lastRevisedAt = null;
        l.userNotes = "";
      });
      await StudyDB.putItem("subjects", copy);
      count++;
    }
    await refreshState();
    render();
    showToast(`Đã cấp ${count} môn học sang hồ sơ khách hàng!`);
  }

  function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function init() {
    await StudyDB.seedIfEmpty();
    await refreshState();

    document.querySelectorAll(".nav-btn[data-view]").forEach((btn) => {
      btn.onclick = () => {
        state.view = btn.dataset.view;
        render();
      };
    });

    document.getElementById("workspaceSelect").onchange = async (e) => {
      await StudyDB.saveConfig({ activeWorkspaceId: e.target.value });
      await refreshState();
      state.view = "dashboard";
      state.activeSubjectId = null;
      render();
      showToast("Đã chuyển không gian làm việc.");
    };

    document.getElementById("addWorkspaceBtn").onclick = createNewCustomerPrompt;

    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
