// Pre-seeded Vietnamese university subjects & starter workspaces
// Users can also import any NotebookLM study guide, Gemini notes, or Markdown/TXT files.

window.ASTRA_SEED = {
  workspaces: [
    {
      id: "ws-owner",
      name: "Không gian của tôi (Admin)",
      role: "owner",
      email: "admin@santaclaude.vn",
      plan: "pro",
      streakDays: 5,
      createdAt: "2026-12-01T08:00:00.000Z"
    },
    {
      id: "ws-customer-demo",
      name: "Khách hàng mẫu — Sinh viên K64",
      role: "customer",
      email: "sinhvien.k64@example.com",
      plan: "free",
      streakDays: 2,
      createdAt: "2026-12-02T09:30:00.000Z"
    }
  ],

  subjects: [
    {
      id: "sub-thong-ke",
      workspaceId: "ws-owner",
      title: "Thống kê trong kinh tế và kinh doanh",
      code: "STAT201",
      category: "Kinh tế & Dữ liệu",
      accentColor: "#6366f1",
      icon: "📊",
      description: "Thống kê mô tả, xác suất, ước lượng tham số, kiểm định giả thuyết, ANOVA và hồi quy tương quan ứng dụng trong kinh doanh.",
      examDate: "2026-12-20",
      sourceOrigin: "notebooklm",
      lessons: [
        {
          id: "tk-l1",
          orderIndex: 1,
          title: "Chương 1: Thống kê mô tả & Đo lường xu hướng trung tâm",
          summary: "Phân biệt tổng thể (Population) và mẫu (Sample), các thang đo dữ liệu (Nominal, Ordinal, Interval, Ratio) và các chỉ tiêu đo lường vị trí, độ phân tán.",
          keyPoints: [
            "Trung bình cộng (Mean) nhạy cảm với giá trị ngoại lai (outliers); Trung vị (Median) bền vững hơn khi dữ liệu lệch.",
            "Phương sai mẫu hiệu chỉnh chia cho (n - 1) để đảm bảo là ước lượng không chệch của phương sai tổng thể.",
            "Hệ số biến thiên CV = (s / x̄) × 100% dùng để so sánh mức độ phân tán giữa hai tập dữ liệu có đơn vị hoặc trung bình khác nhau."
          ],
          formulasOrArticles: [
            "Trung bình mẫu: x̄ = (Σ xᵢ) / n",
            "Độ lệch chuẩn mẫu: s = √[ Σ(xᵢ - x̄)² / (n - 1) ]",
            "Hệ số biến thiên: CV = (s / x̄) × 100%"
          ],
          userNotes: "",
          isRevised: true,
          lastRevisedAt: "2026-12-02T14:00:00.000Z"
        },
        {
          id: "tk-l2",
          orderIndex: 2,
          title: "Chương 2: Phân phối xác suất & Định lý giới hạn trung tâm",
          summary: "Quy tắc cộng/nhân xác suất, định lý Bayes, phân phối Nhị thức, Poisson và phân phối Chuẩn chuẩn hóa Z.",
          keyPoints: [
            "Phân phối chuẩn N(μ, σ²): khoảng [μ ± 1σ] chứa ~68.26%, [μ ± 2σ] chứa ~95.44%, [μ ± 3σ] chứa ~99.73% dữ liệu.",
            "Định lý giới hạn trung tâm (CLT): Khi cỡ mẫu n ≥ 30, phân phối của trung bình mẫu x̄ xấp xỉ phân phối chuẩn N(μ, σ²/n) bất kể phân phối gốc.",
            "Biến chuẩn hóa Z = (X - μ) / σ cho phép tra bảng phân phối chuẩn tắc N(0, 1)."
          ],
          formulasOrArticles: [
            "Chuẩn hóa Z: Z = (x̄ - μ) / (σ / √n)",
            "Kỳ vọng nhị thức: E(X) = n·p, Phương sai: Var(X) = n·p·(1 - p)"
          ],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        },
        {
          id: "tk-l3",
          orderIndex: 3,
          title: "Chương 3: Ước lượng khoảng & Kiểm định giả thuyết",
          summary: "Xây dựng khoảng tin cậy cho trung bình và tỷ lệ; quy trình 5 bước kiểm định giả thuyết H₀ / H₁ và diễn giải p-value.",
          keyPoints: [
            "Dùng phân phối Z khi đã biết σ (hoặc n lớn với tỷ lệ); dùng phân phối Student t với (n - 1) bậc tự do khi chưa biết σ.",
            "Sai lầm loại I (α): bác bỏ H₀ khi H₀ đúng. Sai lầm loại II (β): không bác bỏ H₀ khi H₀ sai.",
            "Quy tắc p-value: Nếu p-value ≤ α thì bác bỏ H₀ (có ý nghĩa thống kê ở mức α)."
          ],
          formulasOrArticles: [
            "KTC trung bình (chưa biết σ): x̄ ± t_(α/2, n-1) · (s / √n)",
            "Thống kê kiểm định trung bình: t = (x̄ - μ₀) / (s / √n)"
          ],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        },
        {
          id: "tk-l4",
          orderIndex: 4,
          title: "Chương 4: Tương quan & Hồi quy tuyến tính đơn",
          summary: "Đánh giá mối liên hệ tuyến tính qua hệ số tương quan r, phương pháp bình phương nhỏ nhất (OLS) và hệ số xác định R².",
          keyPoints: [
            "Hệ số tương quan Pearson r ∈ [-1, 1]; |r| càng gần 1, quan hệ tuyến tính càng chặt.",
            "Hệ số xác định R² cho biết bao nhiêu % biến thiên của biến phụ thuộc Y được giải thích bởi biến độc lập X.",
            "Tương quan không đồng nghĩa với quan hệ nhân quả (Correlation ≠ Causation)."
          ],
          formulasOrArticles: [
            "Phương trình hồi quy mẫu: Ŷ = b₀ + b₁X",
            "Hệ số góc OLS: b₁ = Σ(xᵢ - x̄)(yᵢ - ȳ) / Σ(xᵢ - x̄)²"
          ],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        }
      ],
      flashcards: [
        {
          id: "tk-fc1",
          lessonId: "tk-l1",
          front: "Khi nào nên dùng Trung vị (Median) thay cho Trung bình (Mean)?",
          back: "Khi phân phối dữ liệu bị lệch mạnh hoặc có giá trị ngoại lai (outliers) như thu nhập, giá nhà, vì Median không bị kéo lệch bởi giá trị cực đoan.",
          tag: "Thống kê mô tả"
        },
        {
          id: "tk-fc2",
          lessonId: "tk-l1",
          front: "Hệ số biến thiên (CV) dùng để làm gì?",
          back: "Dùng để so sánh mức độ phân tán tương đối giữa các tập dữ liệu có đơn vị đo khác nhau hoặc giá trị trung bình chênh lệch lớn: CV = (s / x̄) × 100%.",
          tag: "Công thức"
        },
        {
          id: "tk-fc3",
          lessonId: "tk-l2",
          front: "Điều kiện áp dụng Định lý giới hạn trung tâm (CLT)?",
          back: "Mẫu ngẫu nhiên độc lập có kích thước đủ lớn (thường n ≥ 30). Khi đó phân phối của trung bình mẫu x̄ tiệm cận phân phối chuẩn.",
          tag: "Xác suất"
        },
        {
          id: "tk-fc4",
          lessonId: "tk-l3",
          front: "Sai lầm loại I (α) trong kiểm định giả thuyết là gì?",
          back: "Là việc bác bỏ giả thuyết không (H₀) trong khi thực tế H₀ đúng (báo động giả / dương tính giả).",
          tag: "Kiểm định"
        },
        {
          id: "tk-fc5",
          lessonId: "tk-l3",
          front: "Diễn giải nhanh khi p-value = 0.018 với mức ý nghĩa α = 0.05?",
          back: "Vì p-value = 0.018 < α = 0.05 nên ta bác bỏ H₀: kết quả có ý nghĩa thống kê ở mức 5%.",
          tag: "Kiểm định"
        },
        {
          id: "tk-fc6",
          lessonId: "tk-l4",
          front: "Ý nghĩa của hệ số xác định R² = 0.72 trong hồi quy đơn?",
          back: "72% sự biến thiên của biến phụ thuộc Y được giải thích bởi biến độc lập X trong mô hình; 28% còn lại do các yếu tố khác và sai số ngẫu nhiên.",
          tag: "Hồi quy"
        }
      ],
      quizQuestions: [
        {
          id: "tk-q1",
          lessonId: "tk-l1",
          question: "Trong một khảo sát mức lương nhân viên có 1 giám đốc nhận lương cao gấp 20 lần nhân viên, thước đo xu hướng trung tâm nào phản ánh sát thực tế đa số nhân viên nhất?",
          options: ["Trung bình cộng (Mean)", "Trung vị (Median)", "Khoảng biến thiên (Range)", "Phương sai (Variance)"],
          correctIndex: 1,
          explanation: "Trung vị (Median) không bị ảnh hưởng bởi giá trị ngoại lai (mức lương quá cao của giám đốc), nên đại diện tốt hơn cho phân phối lệch."
        },
        {
          id: "tk-q2",
          lessonId: "tk-l2",
          question: "Theo quy tắc thực nghiệm của phân phối chuẩn, tỷ lệ quan sát nằm trong khoảng [μ - 2σ, μ + 2σ] xấp xỉ bao nhiêu?",
          options: ["68.3%", "90.0%", "95.4%", "99.7%"],
          correctIndex: 2,
          explanation: "Quy tắc 68 - 95 - 99.7: trong phạm vi ±1σ là ~68.3%, ±2σ là ~95.4%, và ±3σ là ~99.7%."
        },
        {
          id: "tk-q3",
          lessonId: "tk-l3",
          question: "Khi tăng cỡ mẫu n lên 4 lần (giữ nguyên độ tin cậy và độ lệch chuẩn), độ rộng của khoảng tin cậy cho trung bình sẽ thay đổi thế nào?",
          options: ["Giảm đi 4 lần", "Giảm đi 2 lần", "Tăng lên 2 lần", "Không thay đổi"],
          correctIndex: 1,
          explanation: "Sai số chuẩn tỉ lệ nghịch với √n. Khi n tăng 4 lần thì √n tăng 2 lần, nên biên sai số và độ rộng khoảng tin cậy giảm đi 2 lần."
        },
        {
          id: "tk-q4",
          lessonId: "tk-l4",
          question: "Nếu hệ số tương quan r = -0.85 giữa giá bán và sản lượng tiêu thụ, nhận xét nào đúng?",
          options: [
            "Hai biến gần như không có liên hệ tuyến tính",
            "Có mối liên hệ tuyến tính nghịch khá chặt giữa giá và sản lượng",
            "85% biến thiên sản lượng do giá giải thích",
            "Phương trình hồi quy có hệ số góc dương"
          ],
          correctIndex: 1,
          explanation: "r = -0.85 có dấu âm (tương quan nghịch) và |r| = 0.85 rất gần 1 (mối liên hệ tuyến tính chặt). Tỷ lệ giải thích là R² = (-0.85)² = 72.25%."
        }
      ]
    },

    {
      id: "sub-quan-ly-hoc",
      workspaceId: "ws-owner",
      title: "Quản lý học",
      code: "MGT101",
      category: "Quản trị & Kinh doanh",
      accentColor: "#0ea5e9",
      icon: "🧭",
      description: "Các chức năng quản trị (Hoạch định, Tổ chức, Lãnh đạo, Kiểm soát), môi trường kinh doanh, ra quyết định và động lực làm việc.",
      examDate: "2026-12-23",
      sourceOrigin: "notebooklm",
      lessons: [
        {
          id: "ql-l1",
          orderIndex: 1,
          title: "Chương 1: Tổng quan về Quản trị & 4 chức năng POLC",
          summary: "Khái niệm hiệu quả (Efficiency) vs kết quả (Effectiveness), cấp bậc nhà quản trị, kỹ năng quản trị của Robert Katz và chu trình POLC.",
          keyPoints: [
            "Efficiency (Hiệu suất): làm đúng cách (tối ưu đầu vào/chi phí). Effectiveness (Hiệu quả/Kết quả): làm đúng việc (đạt mục tiêu đề ra).",
            "3 nhóm kỹ năng (Katz): Kỹ năng chuyên môn (cấp cơ sở cần nhất), Kỹ năng nhân sự (mọi cấp đều cần), Kỹ năng tư duy/nhận thức (cấp cao cần nhất).",
            "4 chức năng quản trị: Hoạch định (Planning), Tổ chức (Organizing), Lãnh đạo (Leading), Kiểm soát (Controlling)."
          ],
          formulasOrArticles: [
            "Hiệu suất = Kết quả đầu ra / Nguồn lực đầu vào",
            "10 vai trò quản trị của Mintzberg: Liên kết con người, Thông tin, Ra quyết định"
          ],
          userNotes: "",
          isRevised: true,
          lastRevisedAt: "2026-12-03T10:15:00.000Z"
        },
        {
          id: "ql-l2",
          orderIndex: 2,
          title: "Chương 2: Môi trường tổ chức & Hoạch định chiến lược",
          summary: "Phân tích môi trường vĩ mô (PESTEL), vi mô (5 áp lực cạnh tranh của Michael Porter), ma trận SWOT và mục tiêu SMART.",
          keyPoints: [
            "PESTEL: Chính trị (Political), Kinh tế (Economic), Xã hội (Social), Công nghệ (Technological), Môi trường (Environmental), Pháp lý (Legal).",
            "5 áp lực cạnh tranh (Porter): Đối thủ hiện tại, Đối thủ tiềm ẩn, Sản phẩm thay thế, Quyền lực nhà cung cấp, Quyền lực khách hàng.",
            "Mục tiêu SMART: Specific (Cụ thể), Measurable (Đo lường được), Achievable (Khả thi), Relevant (Thực tế/Phù hợp), Time-bound (Có thời hạn)."
          ],
          formulasOrArticles: [
            "SWOT: Strengths & Weaknesses (nội bộ) — Opportunities & Threats (bên ngoài)",
            "Chiến lược cạnh tranh chung (Porter): Chi phí thấp, Khác biệt hóa, Tập trung"
          ],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        },
        {
          id: "ql-l3",
          orderIndex: 3,
          title: "Chương 3: Cơ cấu tổ chức, Lãnh đạo & Tạo động lực",
          summary: "Thiết kế cơ cấu tổ chức, tầm hạn quản trị, phân quyền; thuyết nhu cầu Maslow, thuyết hai nhân tố Herzberg và phong cách lãnh đạo.",
          keyPoints: [
            "Tầm hạn quản trị (Span of Control): số nhân viên báo cáo trực tiếp cho một nhà quản trị. Tầm hạn rộng tạo cơ cấu phẳng, giảm cấp trung gian.",
            "Tháp nhu cầu Maslow (5 bậc): Sinh lý → An toàn → Xã hội → Được tôn trọng → Tự khẳng định.",
            "Thuyết Herzberg: Yếu tố duy trì (lương, điều kiện làm việc) giúp tránh bất mãn; Yếu tố động viên (thành tựu, công nhận, thăng tiến) mới tạo động lực thực sự."
          ],
          formulasOrArticles: [
            "Quyền hạn (Authority) đi đôi với Trách nhiệm (Responsibility)",
            "Thuyết X (lười biếng, cần giám sát chặt) vs Thuyết Y (chủ động, thích sáng tạo)"
          ],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        }
      ],
      flashcards: [
        {
          id: "ql-fc1",
          lessonId: "ql-l1",
          front: "Phân biệt Efficiency (Hiệu suất) và Effectiveness (Kết quả/Hiệu lực)?",
          back: "Efficiency là 'làm đúng cách' (giảm lãng phí nguồn lực đầu vào); Effectiveness là 'làm đúng việc' (hoàn thành đúng mục tiêu đã đặt ra).",
          tag: "Khái niệm cốt lõi"
        },
        {
          id: "ql-fc2",
          lessonId: "ql-l1",
          front: "Theo Robert Katz, kỹ năng nào quan trọng nhất đối với nhà quản trị cấp cao?",
          back: "Kỹ năng tư duy / nhận thức (Conceptual skills) — khả năng nhìn nhận tổ chức như một tổng thể và hoạch định chiến lược dài hạn.",
          tag: "Kỹ năng quản trị"
        },
        {
          id: "ql-fc3",
          lessonId: "ql-l2",
          front: "Kể tên 5 áp lực cạnh tranh trong mô hình Michael Porter?",
          back: "1) Cạnh tranh nội bộ ngành, 2) Đe dọa từ đối thủ mới gia nhập, 3) Đe dọa từ sản phẩm thay thế, 4) Quyền lực thương lượng của khách hàng, 5) Quyền lực thương lượng của nhà cung cấp.",
          tag: "Chiến lược"
        },
        {
          id: "ql-fc4",
          lessonId: "ql-l3",
          front: "Điểm khác biệt cốt lõi giữa Yếu tố duy trì và Yếu tố động viên trong thuyết Herzberg?",
          back: "Yếu tố duy trì (lương, chính sách, môi trường) nếu thiếu sẽ gây bất mãn nhưng đủ chưa chắc tạo động lực; yếu tố động viên (công nhận, trách nhiệm, phát triển) trực tiếp thúc đẩy sự hài lòng và nỗ lực.",
          tag: "Động lực"
        }
      ],
      quizQuestions: [
        {
          id: "ql-q1",
          lessonId: "ql-l1",
          question: "Một công ty sản xuất sản phẩm với chi phí rất thấp nhưng sản phẩm đó không bán được vì không đáp ứng nhu cầu thị trường. Công ty này đang ở trạng thái nào?",
          options: [
            "Hiệu suất cao, hiệu quả (kết quả) cao",
            "Hiệu suất cao, hiệu quả (kết quả) thấp",
            "Hiệu suất thấp, hiệu quả (kết quả) cao",
            "Hiệu suất thấp, hiệu quả (kết quả) thấp"
          ],
          correctIndex: 1,
          explanation: "Tiết kiệm chi phí thể hiện làm đúng cách (Efficiency cao), nhưng không đạt mục tiêu bán hàng/đáp ứng khách hàng nghĩa là Effectiveness thấp."
        },
        {
          id: "ql-q2",
          lessonId: "ql-l2",
          question: "Trong ma trận SWOT, việc tận dụng điểm mạnh bên trong để nắm bắt cơ hội bên ngoài thuộc chiến lược nào?",
          options: ["Chiến lược WO", "Chiến lược ST", "Chiến lược SO", "Chiến lược WT"],
          correctIndex: 2,
          explanation: "Chiến lược SO (Strengths - Opportunities) là chiến lược phát triển, dùng thế mạnh nội bộ để khai thác cơ hội từ môi trường."
        },
        {
          id: "ql-q3",
          lessonId: "ql-l3",
          question: "Theo thuyết hai nhân tố của Herzberg, yếu tố nào dưới đây thuộc nhóm 'Yếu tố động viên'?",
          options: [
            "Điều kiện ánh sáng nơi làm việc",
            "Chính sách bảo hiểm y tế cơ bản",
            "Cơ hội thăng tiến và sự công nhận thành tích",
            "Mức độ giám sát của quản lý trực tiếp"
          ],
          correctIndex: 2,
          explanation: "Cơ hội thăng tiến, công việc thách thức và sự công nhận thuộc nhóm yếu tố động viên (Motivators); các phương án còn lại thuộc yếu tố duy trì (Hygiene factors)."
        }
      ]
    },

    {
      id: "sub-phap-luat",
      workspaceId: "ws-owner",
      title: "Pháp luật đại cương",
      code: "LAW101",
      category: "Pháp lý & Xã hội",
      accentColor: "#10b981",
      icon: "⚖️",
      description: "Lý luận chung về Nhà nước và Pháp luật, Hiến pháp, Luật Dân sự (hợp đồng, thừa kế), Luật Lao động và Pháp luật phòng chống tham nhũng.",
      examDate: "2026-12-27",
      sourceOrigin: "gemini",
      lessons: [
        {
          id: "pl-l1",
          orderIndex: 1,
          title: "Chương 1: Nguồn gốc Nhà nước & Quy phạm pháp luật",
          summary: "Bản chất nhà nước, hình thức chính thể/cấu trúc, cấu trúc 3 bộ phận của quy phạm pháp luật (Giả định - Quy định - Chế tài) và văn bản QPPL.",
          keyPoints: [
            "Quy phạm pháp luật gồm 3 bộ phận: Giả định (ai, hoàn cảnh nào?), Quy định (được làm/phải làm/cấm làm gì?), Chế tài (hậu quả pháp lý nếu vi phạm).",
            "Thứ bậc văn bản quy phạm pháp luật cao nhất là Hiến pháp (do Quốc hội ban hành), tiếp theo là Bộ luật/Luật, Nghị quyết của Quốc hội, Pháp lệnh, Nghị định Chính phủ...",
            "Quan hệ pháp luật phát sinh, thay đổi, chấm dứt dựa trên 3 yếu tố: Chủ thể, Khách thể và Nội dung (quyền & nghĩa vụ), thông qua sự kiện pháp lý."
          ],
          formulasOrArticles: [
            "Cấu trúc QPPL: [Giả định] + [Quy định] + [Chế tài]",
            "Năng lực chủ thể = Năng lực pháp luật + Năng lực hành vi"
          ],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        },
        {
          id: "pl-l2",
          orderIndex: 2,
          title: "Chương 2: Vi phạm pháp luật & Trách nhiệm pháp lý",
          summary: "4 dấu hiệu của vi phạm pháp luật, cấu thành 4 mặt của VPPL (khách quan, chủ quan, chủ thể, khách thể) và 4 loại trách nhiệm pháp lý.",
          keyPoints: [
            "4 dấu hiệu VPPL: Hành vi xác định của con người + Trái pháp luật + Có lỗi (cố ý/vô ý) + Chủ thể có năng lực trách nhiệm pháp lý.",
            "Cấu thành lỗi: Cố ý trực tiếp, Cố ý gián tiếp, Vô ý vì quá tự tin, Vô ý do cẩu thả.",
            "4 loại trách nhiệm pháp lý: Hình sự, Dân sự, Hành chính, Kỷ luật."
          ],
          formulasOrArticles: [
            "Cấu thành VPPL: Mặt khách quan + Mặt chủ quan (Lỗi, Động cơ, Mục đích) + Chủ thể + Khách thể"
          ],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        },
        {
          id: "pl-l3",
          orderIndex: 3,
          title: "Chương 3: Pháp luật Dân sự, Hợp đồng & Thừa kế",
          summary: "Giao dịch dân sự vô hiệu, nguyên tắc giao kết hợp đồng, thừa kế theo di chúc và theo pháp luật (3 hàng thừa kế).",
          keyPoints: [
            "Thừa kế theo pháp luật gồm 3 hàng: Hàng 1 (vợ/chồng, cha đẻ/mẹ đẻ/cha nuôi/mẹ nuôi, con đẻ/con nuôi của người chết).",
            "Người thừa kế không phụ thuộc nội dung di chúc (Điều 644 BLDS 2015): con chưa thành niên, cha, mẹ, vợ, chồng, con thành niên không có khả năng lao động được hưởng ít nhất 2/3 suất thừa kế theo pháp luật.",
            "Thừa kế thế vị (Điều 652): cháu hưởng phần di sản mà cha/mẹ (con của người để lại di sản) đáng lẽ được hưởng nếu còn sống."
          ],
          formulasOrArticles: [
            "Điều 644 BLDS 2015: Kỷ phần bắt buộc = 2/3 × (1 suất thừa kế theo pháp luật)",
            "Điều 651 BLDS 2015: 3 hàng thừa kế theo pháp luật"
          ],
          userNotes: "",
          isRevised: false,
          lastRevisedAt: null
        }
      ],
      flashcards: [
        {
          id: "pl-fc1",
          lessonId: "pl-l1",
          front: "Ba bộ phận cấu thành một quy phạm pháp luật đầy đủ là gì?",
          back: "1) Giả định (xác định chủ thể và hoàn cảnh), 2) Quy định (quy tắc xử sự: được làm, phải làm, cấm làm), 3) Chế tài (biện pháp xử lý khi vi phạm).",
          tag: "Lý luận chung"
        },
        {
          id: "pl-fc2",
          lessonId: "pl-l2",
          front: "Bốn loại trách nhiệm pháp lý phổ biến tại Việt Nam?",
          back: "Trách nhiệm hình sự, Trách nhiệm dân sự, Trách nhiệm hành chính, và Trách nhiệm kỷ luật.",
          tag: "Vi phạm PL"
        },
        {
          id: "pl-fc3",
          lessonId: "pl-l3",
          front: "Hàng thừa kế thứ nhất theo Điều 651 Bộ luật Dân sự 2015 gồm những ai?",
          back: "Vợ, chồng, cha đẻ, mẹ đẻ, cha nuôi, mẹ nuôi, con đẻ, con nuôi của người chết.",
          tag: "Dân sự"
        },
        {
          id: "pl-fc4",
          lessonId: "pl-l3",
          front: "Mức hưởng tối thiểu của người thừa kế không phụ thuộc vào nội dung di chúc (Điều 644)?",
          back: "Bằng 2/3 suất của một người thừa kế theo pháp luật (áp dụng cho con chưa thành niên, cha, mẹ, vợ, chồng, và con thành niên mất khả năng lao động).",
          tag: "Thừa kế"
        }
      ],
      quizQuestions: [
        {
          id: "pl-q1",
          lessonId: "pl-l1",
          question: "Trong câu: 'Người nào điều khiển xe mô tô mà không đội mũ bảo hiểm thì bị phạt tiền từ 400.000 đồng đến 600.000 đồng', phần 'thì bị phạt tiền từ 400.000 đồng đến 600.000 đồng' là bộ phận nào của QPPL?",
          options: ["Giả định", "Quy định", "Chế tài", "Khách thể"],
          correctIndex: 2,
          explanation: "Phần nêu hậu quả pháp lý bất lợi áp dụng cho chủ thể vi phạm chính là bộ phận Chế tài."
        },
        {
          id: "pl-q2",
          lessonId: "pl-l2",
          question: "Hành vi nào sau đây KHÔNG bị coi là vi phạm pháp luật?",
          options: [
            "Vượt đèn đỏ gây tai nạn giao thông",
            "Người mất hoàn toàn năng lực hành vi tâm thần làm vỡ tài sản người khác",
            "Cố ý không giao hàng theo hợp đồng đã ký",
            "Đi làm muộn liên tục vi phạm nội quy cơ quan"
          ],
          correctIndex: 1,
          explanation: "Chủ thể vi phạm pháp luật bắt buộc phải có năng lực trách nhiệm pháp lý và có yếu tố lỗi; người mất hoàn toàn năng lực hành vi không có năng lực này."
        },
        {
          id: "pl-q3",
          lessonId: "pl-l3",
          question: "Ông A mất không để lại di chúc, di sản là 900 triệu đồng. Hàng thừa kế thứ nhất gồm vợ ông A và 2 người con ruột. Mỗi người nhận được bao nhiêu?",
          options: ["450 triệu đồng", "300 triệu đồng", "225 triệu đồng", "900 triệu đồng cho vợ"],
          correctIndex: 1,
          explanation: "Theo Điều 651 BLDS 2015, những người thừa kế cùng hàng được hưởng phần di sản bằng nhau: 900 triệu / 3 người = 300 triệu đồng/người."
        }
      ]
    }
  ]
};
