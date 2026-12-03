// AstraStudy VN — Smart Importer (NotebookLM / Gemini / Slides) & AI Tutor Service

(function () {
  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function normalizeText(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
  }

  // Parse pasted NotebookLM Study Guide, Gemini notes, or slide text into a structured Subject
  function parseNotesToSubject({ title, code, category, examDate, sourceOrigin, rawText, accentColor, icon }) {
    const lines = (rawText || "").split(/\r?\n/);
    const lessons = [];
    const flashcards = [];
    const quizQuestions = [];

    let currentLesson = null;
    const ensureLesson = (fallbackTitle) => {
      if (!currentLesson) {
        currentLesson = {
          id: uid("lsn"),
          orderIndex: lessons.length + 1,
          title: fallbackTitle || `Bài ${lessons.length + 1}: Nội dung trọng tâm`,
          summary: "",
          keyPoints: [],
          formulasOrArticles: [],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        };
        lessons.push(currentLesson);
      }
      return currentLesson;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Heading detection: #, ##, Chương X, Bài X, Phần X
      if (/^(#{1,3}\s+|(chương|bài|phần|module|unit)\s+\d+)/i.test(line)) {
        const cleanTitle = line.replace(/^#{1,3}\s+/, "").trim();
        currentLesson = {
          id: uid("lsn"),
          orderIndex: lessons.length + 1,
          title: cleanTitle,
          summary: "",
          keyPoints: [],
          formulasOrArticles: [],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        };
        lessons.push(currentLesson);
        continue;
      }

      // Q&A or Flashcard pair detection: "Q: ... | A: ..." or "Hỏi: ... Đáp: ..." or "Thuật ngữ: Định nghĩa"
      const qaInline = line.match(/^(?:Q|Hỏi)\s*[:\-]\s*(.+?)\s*(?:\||->|=>)\s*(?:A|Đáp)\s*[:\-]\s*(.+)$/i);
      if (qaInline) {
        const lsn = ensureLesson();
        flashcards.push({
          id: uid("fc"),
          lessonId: lsn.id,
          front: qaInline[1].trim(),
          back: qaInline[2].trim(),
          tag: "Nhập từ tài liệu"
        });
        continue;
      }

      // Formula / Law article detection
      if (/^(điều\s+\d+|công thức|ct|formula)\b/i.test(line) || /[=≈±√Σ]/.test(line)) {
        const lsn = ensureLesson();
        lsn.formulasOrArticles.push(line.replace(/^[-*•]\s*/, ""));
      }

      // Bullet point detection -> keyPoints + potential flashcard if "Term: Definition"
      if (/^[-*•]\s+/.test(line)) {
        const clean = line.replace(/^[-*•]\s+/, "").trim();
        const lsn = ensureLesson();
        lsn.keyPoints.push(clean);

        const colonIdx = clean.indexOf(":");
        if (colonIdx > 3 && colonIdx < 65 && clean.length - colonIdx > 12) {
          const term = clean.slice(0, colonIdx).replace(/\*\*/g, "").trim();
          const def = clean.slice(colonIdx + 1).trim();
          flashcards.push({
            id: uid("fc"),
            lessonId: lsn.id,
            front: `${term} là gì / có ý nghĩa gì?`,
            back: def,
            tag: lsn.title.slice(0, 24)
          });
        }
        continue;
      }

      // Regular paragraph -> summary of current lesson
      const lsn = ensureLesson();
      lsn.summary = lsn.summary ? `${lsn.summary} ${line}` : line;
    }

    // Ensure at least 1 lesson exists
    if (lessons.length === 0) {
      lessons.push({
        id: uid("lsn"),
        orderIndex: 1,
        title: "Bài 1: Tổng hợp tài liệu ôn tập",
        summary: rawText ? rawText.slice(0, 320) : `Tổng hợp kiến thức trọng tâm môn ${title}.`,
        keyPoints: ["Đã nhập khung môn học. Bạn có thể dán thêm slide/ghi chú từ NotebookLM vào từng bài."],
        formulasOrArticles: [],
        userNotes: "",
        isRevised: false,
        lastRevisedAt: null
      });
    }

    // Fill missing summaries & generate fallback flashcards / quizzes
    lessons.forEach((lsn) => {
      if (!lsn.summary) {
        lsn.summary = lsn.keyPoints.slice(0, 2).join(" • ") || `Nội dung ôn tập trọng tâm của ${lsn.title}.`;
      }
      if (flashcards.length < 8 && lsn.keyPoints.length > 0) {
        flashcards.push({
          id: uid("fc"),
          lessonId: lsn.id,
          front: `Ý trọng tâm cần nhớ trong "${lsn.title}"?`,
          back: lsn.keyPoints[0],
          tag: "Trọng tâm"
        });
      }
    });

    // Generate quick self-check MCQs from lessons when user imports raw text
    if (lessons.length >= 2) {
      lessons.slice(0, 4).forEach((lsn, idx) => {
        const correctText = (lsn.keyPoints[0] || lsn.summary).slice(0, 140);
        const distractors = lessons
          .filter((_, j) => j !== idx)
          .slice(0, 3)
          .map((other) => (other.keyPoints[0] || other.summary).slice(0, 140));
        while (distractors.length < 3) {
          distractors.push("Không thuộc phạm vi nội dung chương này.");
        }
        const options = [correctText, ...distractors];
        // Rotate correct answer position deterministically
        const shift = idx % 4;
        const rotated = options.map((_, k) => options[(k - shift + 4) % 4]);
        quizQuestions.push({
          id: uid("qz"),
          lessonId: lsn.id,
          question: `Nhận định nào sau đây phản ánh đúng nội dung trọng tâm của "${lsn.title}"?`,
          options: rotated,
          correctIndex: shift,
          explanation: `Theo tài liệu đã nhập ở "${lsn.title}": ${correctText}`
        });
      });
    }

    return {
      id: uid("sub"),
      title: title.trim(),
      code: (code || "COURSE").trim().toUpperCase(),
      category: (category || "Môn học đại học").trim(),
      accentColor: accentColor || "#6366f1",
      icon: icon || "📘",
      description: lessons[0].summary.slice(0, 160),
      examDate: examDate || "",
      sourceOrigin: sourceOrigin || "notebooklm",
      lessons,
      flashcards,
      quizQuestions
    };
  }

  // Batch create multiple subjects from comma/newline list OR "=== Subject ===" blocks
  function parseBatchSubjects(batchText, sourceOrigin = "notebooklm") {
    const trimmed = (batchText || "").trim();
    if (!trimmed) return [];

    const palette = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];
    const icons = ["📘", "📊", "🧭", "⚖️", "💡", "🧠"];

    if (trimmed.includes("===")) {
      const blocks = trimmed.split(/^===\s*/m).filter(Boolean);
      return blocks.map((block, idx) => {
        const firstNewline = block.indexOf("\n");
        const header = (firstNewline === -1 ? block : block.slice(0, firstNewline)).replace(/===\s*$/, "").trim();
        const body = firstNewline === -1 ? "" : block.slice(firstNewline + 1);
        return parseNotesToSubject({
          title: header || `Môn học ${idx + 1}`,
          code: `SUB${idx + 101}`,
          category: "Nhập hàng loạt",
          sourceOrigin,
          rawText: body,
          accentColor: palette[idx % palette.length],
          icon: icons[idx % icons.length]
        });
      });
    }

    // Simple line/comma separated list of subject names
    const names = trimmed
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    return names.map((name, idx) =>
      parseNotesToSubject({
        title: name,
        code: `SUB${idx + 101}`,
        category: "Tạo hàng loạt",
        sourceOrigin,
        rawText: `# Chương 1: Khái niệm nền tảng ${name}\n- Nắm vững mục tiêu, đối tượng nghiên cứu và thuật ngữ cốt lõi của ${name}.\n- Dán nội dung tóm tắt từ NotebookLM hoặc Gemini vào nút "Nhập thêm tài liệu" để sinh Flashcard & Đề thi thử.`,
        accentColor: palette[idx % palette.length],
        icon: icons[idx % icons.length]
      })
    );
  }

  // Optional Gemini API enhancement for pasted NotebookLM / slides text
  async function generateWithGemini(apiKey, subjectTitle, rawText) {
    const prompt = `Bạn là chuyên gia sư phạm đại học tại Việt Nam. Từ tài liệu môn "${subjectTitle}" dưới đây, hãy trích xuất thành JSON thuần (không markdown backticks) theo cấu trúc:
{
  "lessons": [{"title": "...", "summary": "...", "keyPoints": ["..."], "formulasOrArticles": ["..."]}],
  "flashcards": [{"front": "...", "back": "...", "tag": "..."}],
  "quizQuestions": [{"question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "..."}]
}
Tài liệu:\n${rawText.slice(0, 14000)}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3, responseMimeType: "application/json" }
        })
      }
    );

    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`Gemini API lỗi (${res.status}): ${errTxt.slice(0, 160)}`);
    }

    const data = await res.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawJson);

    const lessons = (parsed.lessons || []).map((l, idx) => ({
      id: uid("lsn"),
      orderIndex: idx + 1,
      title: l.title || `Bài ${idx + 1}`,
      summary: l.summary || "",
      keyPoints: Array.isArray(l.keyPoints) ? l.keyPoints : [],
      formulasOrArticles: Array.isArray(l.formulasOrArticles) ? l.formulasOrArticles : [],
      userNotes: "",
      isRevised: false,
      lastRevisedAt: null
    }));

    const firstLessonId = lessons[0]?.id || null;

    return {
      lessons,
      flashcards: (parsed.flashcards || []).map((f) => ({
        id: uid("fc"),
        lessonId: firstLessonId,
        front: f.front,
        back: f.back,
        tag: f.tag || "Gemini AI"
      })),
      quizQuestions: (parsed.quizQuestions || []).map((q) => ({
        id: uid("qz"),
        lessonId: firstLessonId,
        question: q.question,
        options: Array.isArray(q.options) && q.options.length === 4 ? q.options : ["A", "B", "C", "D"],
        correctIndex: typeof q.correctIndex === "number" ? q.correctIndex : 0,
        explanation: q.explanation || ""
      }))
    };
  }

  // AI Tutor (Live Gemini if key configured, otherwise smart offline grounded tutor)
  async function askTutor({ subject, question, mode, apiKey }) {
    const contextSnippet = subject.lessons
      .map(
        (l) =>
          `[${l.title}]\nTóm tắt: ${l.summary}\nÝ chính: ${l.keyPoints.join(" | ")}\nCông thức/Điều luật: ${l.formulasOrArticles.join(" | ")}`
      )
      .join("\n\n");

    if (apiKey) {
      const modeInstruction =
        mode === "solver"
          ? "Hãy hướng dẫn giải từng bước rõ ràng (Step-by-step), nêu công thức/căn cứ áp dụng trước rồi mới tính/kết luận."
          : "Hãy đóng vai gia sư Astra AI giải thích dễ hiểu bằng tiếng Việt, gợi mở tư duy và kèm 1 câu hỏi kiểm tra nhanh ở cuối.";

      const prompt = `Môn học: ${subject.title}\n${modeInstruction}\n\nNgữ cảnh bài học:\n${contextSnippet.slice(0, 9000)}\n\nCâu hỏi của sinh viên: ${question}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.4 }
          })
        }
      );

      if (!res.ok) {
        throw new Error(`Gemini API lỗi (${res.status}). Đã chuyển về chế độ tra cứu nội bộ.`);
      }

      const data = await res.json();
      return {
        source: "gemini",
        reply: data?.candidates?.[0]?.content?.parts?.[0]?.text || "Không nhận được phản hồi."
      };
    }

    // Offline Grounded Smart Tutor (0 API tokens)
    const tokens = normalizeText(question)
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2);

    const scoredLessons = subject.lessons.map((l) => {
      const hay = normalizeText(
        `${l.title} ${l.summary} ${l.keyPoints.join(" ")} ${l.formulasOrArticles.join(" ")} ${l.userNotes}`
      );
      let score = 0;
      tokens.forEach((t) => {
        if (hay.includes(t)) score += 1;
      });
      return { lesson: l, score };
    });

    scoredLessons.sort((a, b) => b.score - a.score);
    const best = scoredLessons[0];

    const matchedCards = subject.flashcards.filter((fc) => {
      const hay = normalizeText(`${fc.front} ${fc.back}`);
      return tokens.some((t) => hay.includes(t));
    });

    if (!best || best.score === 0) {
      return {
        source: "offline",
        reply:
          `Mình chưa thấy từ khóa khớp trực tiếp trong tài liệu hiện tại của môn **${subject.title}**.\n\n` +
          `💡 **Gợi ý ôn nhanh:**\n` +
          subject.lessons.map((l) => `• ${l.title}`).join("\n") +
          `\n\nBạn có thể dán thêm slide/ghi chú từ NotebookLM vào mục **"Nhập tài liệu"** hoặc nhập **Gemini API Key** trong **Cài đặt** để mở khóa gia sư AI giải bài tự do.`
      };
    }

    const l = best.lesson;
    let out = `### 📚 Gợi ý theo ${l.title}\n\n`;
    out += `**1. Tóm tắt trọng tâm:**\n${l.summary}\n\n`;
    if (l.formulasOrArticles.length > 0) {
      out += `**2. Công thức / Căn cứ cần dùng:**\n${l.formulasOrArticles.map((f) => `• \`${f}\``).join("\n")}\n\n`;
    }
    if (l.keyPoints.length > 0) {
      out += `**3. Các bước phân tích / Điểm lưu ý:**\n${l.keyPoints.map((k, i) => `${i + 1}. ${k}`).join("\n")}\n\n`;
    }
    if (matchedCards.length > 0) {
      out += `**4. Flashcard liên quan:**\n• *${matchedCards[0].front}* → ${matchedCards[0].back}`;
    }
    return { source: "offline", reply: out };
  }

  window.StudyAI = {
    parseNotesToSubject,
    parseBatchSubjects,
    generateWithGemini,
    askTutor
  };
})();
