// SantaClaude — Local IndexedDB + Optional Supabase REST Sync + JSON Export/Import

(function () {
  const DB_NAME = "SantaClaude_DB";
  const DB_VERSION = 1;
  const STORES = [
    "workspaces",
    "subjects",
    "flashcardProgress",
    "quizAttempts",
    "mistakeBank",
    "revisionLogs",
    "tutorMessages",
    "settings"
  ];

  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        STORES.forEach((name) => {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: "id" });
          }
        });
      };
      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function getAll(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function getById(storeName, id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function putItem(storeName, item) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const req = tx.objectStore(storeName).put(item);
      req.onsuccess = () => resolve(item);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteItem(storeName, id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const req = tx.objectStore(storeName).delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  async function clearStore(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const req = tx.objectStore(storeName).clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  async function seedIfEmpty() {
    const existingWorkspaces = await getAll("workspaces");
    if (existingWorkspaces.length === 0 && window.ASTRA_SEED) {
      for (const ws of window.ASTRA_SEED.workspaces) {
        await putItem("workspaces", ws);
      }
      for (const sub of window.ASTRA_SEED.subjects) {
        await putItem("subjects", sub);
      }
      await putItem("settings", {
        id: "app-config",
        activeWorkspaceId: "ws-owner",
        geminiApiKey: "",
        supabaseUrl: "",
        supabaseAnonKey: "",
        lastSyncAt: null
      });
      await logRevision({
        workspaceId: "ws-owner",
        subjectId: "sub-thong-ke",
        activityType: "import",
        detail: "Khởi tạo 3 môn học mẫu: Thống kê, Quản lý học, Pháp luật đại cương",
        minutesSpent: 5
      });
    }
  }

  async function getConfig() {
    const cfg = await getById("settings", "app-config");
    return (
      cfg || {
        id: "app-config",
        activeWorkspaceId: "ws-owner",
        geminiApiKey: "",
        supabaseUrl: "",
        supabaseAnonKey: "",
        lastSyncAt: null
      }
    );
  }

  async function saveConfig(partial) {
    const current = await getConfig();
    const updated = { ...current, ...partial, id: "app-config" };
    await putItem("settings", updated);
    return updated;
  }

  async function logRevision({ workspaceId, subjectId, activityType, detail, minutesSpent = 5 }) {
    const entry = {
      id: "log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      workspaceId,
      subjectId,
      activityType,
      detail,
      minutesSpent,
      createdAt: new Date().toISOString()
    };
    await putItem("revisionLogs", entry);
    return entry;
  }

  // SM-2 Spaced Repetition calculation
  async function rateFlashcard(cardId, subjectId, workspaceId, rating) {
    // rating: 'again' (1), 'hard' (2), 'good' (3), 'easy' (4)
    const key = `${workspaceId}::${cardId}`;
    const prev = (await getById("flashcardProgress", key)) || {
      id: key,
      workspaceId,
      subjectId,
      cardId,
      easeFactor: 2.5,
      intervalDays: 0,
      repetitions: 0
    };

    let { easeFactor, intervalDays, repetitions } = prev;
    const qMap = { again: 1, hard: 3, good: 4, easy: 5 };
    const q = qMap[rating] || 4;

    if (q < 3) {
      repetitions = 0;
      intervalDays = 0;
    } else {
      if (repetitions === 0) intervalDays = 1;
      else if (repetitions === 1) intervalDays = 3;
      else intervalDays = Math.round(intervalDays * easeFactor);
      repetitions += 1;
    }

    easeFactor = Math.max(
      1.3,
      Number((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2))
    );

    const nextDate = new Date();
    if (rating === "again") {
      nextDate.setMinutes(nextDate.getMinutes() + 10);
    } else {
      nextDate.setDate(nextDate.getDate() + intervalDays);
    }

    const updated = {
      ...prev,
      easeFactor,
      intervalDays,
      repetitions,
      lastRating: rating,
      lastReviewedAt: new Date().toISOString(),
      nextReviewAt: nextDate.toISOString()
    };

    await putItem("flashcardProgress", updated);
    return updated;
  }

  async function recordWrongQuestion(workspaceId, subjectId, questionObj) {
    const key = `${workspaceId}::${questionObj.id}`;
    await putItem("mistakeBank", {
      id: key,
      workspaceId,
      subjectId,
      questionId: questionObj.id,
      question: questionObj.question,
      options: questionObj.options,
      correctIndex: questionObj.correctIndex,
      explanation: questionObj.explanation,
      recordedAt: new Date().toISOString(),
      resolved: false
    });
  }

  async function exportAllData() {
    const dump = { exportedAt: new Date().toISOString(), app: "SantaClaude", stores: {} };
    for (const store of STORES) {
      const items = await getAll(store);
      // Never export user's private API keys in shared dumps
      if (store === "settings") {
        dump.stores[store] = items.map((s) => ({
          ...s,
          geminiApiKey: "",
          supabaseAnonKey: ""
        }));
      } else {
        dump.stores[store] = items;
      }
    }
    return dump;
  }

  async function importAllData(dump) {
    if (!dump || !dump.stores) throw new Error("Định dạng tệp sao lưu không hợp lệ.");
    for (const store of Object.keys(dump.stores)) {
      if (!STORES.includes(store) || store === "settings") continue;
      const items = dump.stores[store];
      if (Array.isArray(items)) {
        for (const item of items) {
          await putItem(store, item);
        }
      }
    }
  }

  async function resetToSeed() {
    for (const store of STORES) {
      await clearStore(store);
    }
    await seedIfEmpty();
  }

  // Optional Supabase REST sync (for cloud persistence & potential customers)
  async function syncToSupabase() {
    const cfg = await getConfig();
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
      throw new Error("Chưa cấu hình Supabase URL và Anon Key trong Cài đặt.");
    }
    const baseUrl = cfg.supabaseUrl.replace(/\/$/, "");
    const headers = {
      apikey: cfg.supabaseAnonKey,
      Authorization: `Bearer ${cfg.supabaseAnonKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates"
    };

    const subjects = await getAll("subjects");
    const subjectPayload = subjects.map((s) => ({
      id: s.id,
      title: s.title,
      code: s.code || "",
      category: s.category || "",
      accent_color: s.accentColor || "#6366f1",
      description: s.description || "",
      exam_date: s.examDate || null,
      source_origin: s.sourceOrigin || "manual"
    }));

    const res = await fetch(`${baseUrl}/rest/v1/subjects`, {
      method: "POST",
      headers,
      body: JSON.stringify(subjectPayload)
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Supabase sync lỗi (${res.status}): ${txt.slice(0, 180)}`);
    }

    await saveConfig({ lastSyncAt: new Date().toISOString() });
    return { syncedSubjects: subjectPayload.length };
  }

  window.StudyDB = {
    openDB,
    seedIfEmpty,
    getAll,
    getById,
    putItem,
    deleteItem,
    getConfig,
    saveConfig,
    logRevision,
    rateFlashcard,
    recordWrongQuestion,
    exportAllData,
    importAllData,
    resetToSeed,
    syncToSupabase
  };
})();
