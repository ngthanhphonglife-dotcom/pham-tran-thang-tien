// Phàm Trần Thăng Tiên: Mortal Ascension — Bilingual (VI/EN) & Interactive Logic
(function () {
  const I18N = {
    vi: {
      pageTitle: 'Phàm Trần Thăng Tiên — Game Idle Tu Tiên Chibi',
      pageDesc: 'Game idle tu tiên phong cách chibi ấm áp. Đồng hành cùng Diệp Vân Sinh và hạt giống kỳ lạ trên con đường thăng tiên.',
      brandName: 'Phàm Trần Thăng Tiên',
      navFeatures: 'Tính năng',
      navGallery: 'Hình ảnh',
      navGuide: 'Hướng dẫn chơi',
      navUpdates: 'Cập nhật',
      navSupport: 'Góp ý & hỗ trợ',
      navDonate: 'Ủng hộ tác giả',
      navPrivacy: 'Quyền riêng tư',

      heroMeta: 'Game Idle Tu Tiên Chibi · iOS',
      heroTitle: 'Phàm Trần Thăng Tiên',
      heroSub: 'Một thiếu niên làng quê, một hạt giống kỳ lạ và hành trình tĩnh tâm tích lũy linh khí từ phàm nhân bước lên tiên đạo.',
      ctaPrimary: 'TestFlight iOS (Đang thử nghiệm)',
      ctaSecondary: 'Xem hướng dẫn chơi',
      heroTag1: 'Chơi offline tự tích linh khí',
      heroTag2: 'Nguyên tác gốc 100%',
      heroTag3: 'Không quảng cáo làm phiền',
      heroHint: 'Chạm vào Diệp Vân Sinh để đổi biểu cảm',

      featEyebrow: 'Điểm nổi bật',
      featTitle: 'Tính năng cốt lõi',
      featDesc: 'Nhịp chơi chậm rãi, ấm áp, phù hợp mở vài phút mỗi ngày để chăm chút hành trình tu luyện.',
      feat1Title: 'Tu luyện nhàn rỗi (Offline)',
      feat1Desc: 'Nhắm mắt thiền định, linh khí vẫn tự động tụ về ngay cả khi bạn thoát game (tối đa 8 giờ tích lũy mỗi phiên).',
      feat2Title: 'Đột phá cảnh giới',
      feat2Desc: 'Đi từ Phàm Nhân qua các tầng Luyện Khí đến Trúc Cơ và xa hơn. Mỗi lần đột phá nhân đôi tốc độ hấp thu linh khí.',
      feat3Title: 'Hạt giống kỳ ngộ',
      feat3Desc: 'Câu chuyện nguyên tác xoay quanh hạt giống lạ Diệp Vân Sinh nhặt được, mở khóa dần các bí mật và sự kiện nhỏ.',
      feat4Title: 'Đồ họa chibi ấm áp',
      feat4Desc: 'Tông giấy cổ và nét vẽ nâu trầm dịu mắt, biểu cảm nhân vật sinh động, không hiệu ứng chói gắt.',

      galEyebrow: 'Nghệ thuật & Nhân vật',
      galTitle: 'Hình ảnh trong game',
      galDesc: 'Khám phá tạo hình nhân vật chính Diệp Vân Sinh cùng bối cảnh sơn thôn yên bình.',
      tabChar: 'Nhân vật Diệp Vân Sinh',
      tabWorld: 'Bối cảnh & Giao diện',
      charName: 'Diệp Vân Sinh',
      charBio: 'Thiếu niên 16 tuổi sống ở một ngôi làng nhỏ ven núi. Tính tình điềm tĩnh, hơi hay ngại nhưng kiên trì. Một ngày em nhặt được hạt giống kỳ lạ và bắt đầu con đường tu tiên.',
      traitAgeLabel: 'Tuổi:',
      traitAgeVal: '16 tuổi · Thiếu niên làng quê',
      traitLookLabel: 'Trang phục:',
      traitLookVal: 'Áo trắng ngà nhiều miếng vá, dây buộc tóc xanh ngọc',
      traitItemLabel: 'Vật bất ly thân:',
      traitItemVal: 'Cây quạt lá cọ nhỏ và hạt giống kỳ lạ',
      worldCap1: 'Bối cảnh sơn thôn lúc bình minh — nơi hành trình tu luyện của Diệp Vân Sinh bắt đầu (nhấn để phóng to).',
      worldCap2: 'Bố cục màn hình dọc trên iOS: tối giản, dễ thao tác bằng một tay.',
      mockRealm: 'Luyện Khí Tầng 1',
      mockQi: 'Linh khí: 42  (+2/giây)',
      mockBtn1: 'Thiền định (+1 linh khí)',
      mockBtn2: 'Đột phá (cần 50 linh khí)',

      guideEyebrow: 'Nhập môn tu đạo',
      guideTitle: 'Hướng dẫn chơi',
      guideDesc: 'Chỉ mất chưa tới một phút để làm quen với vòng lặp tu luyện của Phàm Trần Thăng Tiên.',
      step1Title: 'Tích lũy linh khí',
      step1Desc: 'Chạm nút Thiền định để chủ động dẫn khí, hoặc để nhân vật tự hấp thu linh khí theo từng giây.',
      step2Title: 'Tận dụng thời gian offline',
      step2Desc: 'Khi bạn bận việc và đóng ứng dụng, Diệp Vân Sinh vẫn tiếp tục thiền định tối đa 8 giờ rồi cộng dồn khi bạn quay lại.',
      step3Title: 'Đột phá cảnh giới',
      step3Desc: 'Khi đủ linh khí yêu cầu, nhấn Đột phá để thăng cấp cảnh giới mới và nhân đôi tốc độ thu nạp linh khí.',
      step4Title: 'Chăm sóc hạt giống (Sắp ra mắt)',
      step4Desc: 'Các bản cập nhật tiếp theo sẽ mở khóa hệ thống tưới linh khí cho hạt giống kỳ lạ và các sự kiện kỳ ngộ.',
      tableTitle: 'Lộ trình cảnh giới (Bản thử nghiệm)',
      thRealm: 'Cảnh giới',
      thNeed: 'Linh khí đột phá',
      thRate: 'Tốc độ',
      r0: 'Phàm Nhân',
      r1: 'Luyện Khí Tầng 1',
      r2: 'Luyện Khí Tầng 2',
      r3: 'Luyện Khí Tầng 3',
      r4: 'Trúc Cơ',
      rMax: 'Đỉnh bản thử',

      updEyebrow: 'Nhật ký phát triển',
      updTitle: 'Cập nhật mới nhất',
      updDesc: 'Mỗi phiên bản hoàn thiện đều được ghi chép rõ ràng và đẩy lên TestFlight để người chơi trải nghiệm sớm.',
      v01Tag: 'v0.1.0 · Bản thử nghiệm đầu tiên',
      v01Date: '12/2026',
      v01Li1: 'Hoàn thiện tạo hình chibi Diệp Vân Sinh với 12 biểu cảm và động tác.',
      v01Li2: 'Xây dựng vòng lặp idle cốt lõi trên Godot 4: thiền định, 5 cảnh giới, lưu tiến trình và tích linh khí offline (tối đa 8 giờ).',
      v01Li3: 'Ra mắt trang giới thiệu chính thức song ngữ Việt / Anh theo phong cách game.',
      v02Tag: 'v0.2.0 · Đang phát triển',
      v02Date: 'Dự kiến sắp tới',
      v02Li1: 'Mở khóa tính năng Hạt giống kỳ ngộ và hiệu ứng chuyển cảnh đột phá.',
      v02Li2: 'Bổ sung nhạc nền thiền dịu nhẹ và âm thanh tương tác.',
      v02Li3: 'Phát hành bản dựng TestFlight iOS đầu tiên cho người dùng thử nghiệm.',

      supEyebrow: 'Đồng hành cùng người chơi',
      supTitle: 'Góp ý & hỗ trợ',
      supDesc: 'Gặp lỗi khi chơi hoặc có ý tưởng mới cho Diệp Vân Sinh? Mọi góp ý đều giúp trò chơi hoàn thiện hơn.',
      supCardTitle: 'Kênh liên hệ trực tiếp',
      supCardDesc: 'Bạn có thể gửi báo lỗi, đề xuất tính năng hoặc yêu cầu hỗ trợ tài khoản qua các kênh dưới đây:',
      supBtnMail: 'Gửi email hỗ trợ',
      supBtnGithub: 'Trang dự án GitHub',
      supNote: 'Thời gian phản hồi dự kiến: trong vòng 24–48 giờ.',
      faq1Q: 'Game có cần kết nối mạng khi chơi không?',
      faq1A: 'Không. Phàm Trần Thăng Tiên hoạt động hoàn toàn offline và tự tính linh khí dựa trên thời gian thực của thiết bị.',
      faq2Q: 'Dữ liệu nhân vật của mình được lưu ở đâu?',
      faq2A: 'Tiến trình chơi được lưu trực tiếp trên thiết bị của bạn (tệp lưu cục bộ). Chúng mình không thu thập dữ liệu lên máy chủ bên ngoài.',
      faq3Q: 'Khi nào có thể tải game trên iOS?',
      faq3A: 'Game đang ở giai đoạn hoàn thiện bản thử nghiệm đầu tiên trên TestFlight trước khi gửi duyệt chính thức lên App Store.',

      donEyebrow: 'Dự án độc lập',
      donTitle: 'Ủng hộ tác giả',
      donDesc: 'Phàm Trần Thăng Tiên là dự án game indie phát triển độc lập, không nhồi quảng cáo và tập trung vào trải nghiệm thư giãn. Nếu bạn yêu thích hành trình của Diệp Vân Sinh, bạn có thể tiếp thêm động lực cho tác giả bằng nhiều cách:',
      donBtn1: 'Chia sẻ trang web',
      donBtn2: 'Mời tác giả ly trà (Sắp mở)',
      donCopied: 'Đã sao chép đường dẫn trang web!',
      donSoon: 'Cổng ủng hộ sẽ được mở sau khi bản TestFlight đầu tiên ra mắt.',

      privEyebrow: 'Minh bạch dữ liệu',
      privTitle: 'Chính sách Quyền riêng tư',
      privDesc: 'Chúng mình tôn trọng quyền riêng tư của người chơi và tuân thủ đầy đủ tiêu chuẩn bảo mật của Apple App Store.',
      priv1Title: 'Không thu thập dữ liệu cá nhân',
      priv1Desc: 'Ứng dụng không yêu cầu đăng ký tài khoản, không thu thập tên, email, vị trí hay danh bạ.',
      priv2Title: 'Lưu trữ cục bộ trên thiết bị',
      priv2Desc: 'Mọi tiến trình tu luyện chỉ lưu trong bộ nhớ máy của bạn và tự động xóa khi gỡ ứng dụng.',
      priv3Title: 'Không theo dõi quảng cáo',
      priv3Desc: 'Không tích hợp SDK quảng cáo hay công cụ theo dõi hành vi người dùng từ bên thứ ba.',
      privFullBtn: 'Đọc toàn văn Chính sách Quyền riêng tư',

      footerCopy: '© 2026 Phàm Trần Thăng Tiên (Mortal Ascension). Nguyên tác gốc.',
      footerPrivacy: 'Chính sách Quyền riêng tư'
    },
    en: {
      pageTitle: 'Mortal Ascension — Cozy Chibi Idle Cultivation Game',
      pageDesc: 'A warm chibi idle cultivation game. Join Diep Van Sinh and his mysterious seed on a peaceful journey to immortality.',
      brandName: 'Mortal Ascension',
      navFeatures: 'Features',
      navGallery: 'Gallery',
      navGuide: 'How to Play',
      navUpdates: 'Updates',
      navSupport: 'Feedback & Support',
      navDonate: 'Support Author',
      navPrivacy: 'Privacy Policy',

      heroMeta: 'Cozy Chibi Idle Cultivation · iOS',
      heroTitle: 'Mortal Ascension',
      heroSub: 'A shy village boy, a mysterious seed, and a calm journey of gathering spirit qi from mortal roots toward immortality.',
      ctaPrimary: 'iOS TestFlight (In Testing)',
      ctaSecondary: 'How to Play',
      heroTag1: 'Offline qi meditation',
      heroTag2: '100% Original IP',
      heroTag3: 'No intrusive ads',
      heroHint: 'Tap Diep Van Sinh to change expression',

      featEyebrow: 'Highlights',
      featTitle: 'Core Features',
      featDesc: 'A gentle, unhurried idle experience designed for a few peaceful minutes each day.',
      feat1Title: 'Offline Meditation',
      feat1Desc: 'Close your eyes and cultivate — spirit qi keeps accumulating automatically while the app is closed (up to 8 hours per session).',
      feat2Title: 'Realm Breakthroughs',
      feat2Desc: 'Ascend from Mortal through Qi Condensation stages to Foundation Establishment and beyond, doubling your qi rate each breakthrough.',
      feat3Title: 'The Mysterious Seed',
      feat3Desc: 'An original story centered on the strange seed Diep Van Sinh discovers, gradually unlocking quiet encounters and secrets.',
      feat4Title: 'Warm Chibi Art Style',
      feat4Desc: 'Cozy parchment palette, soft dark-brown outlines, and expressive chibi animations that stay easy on the eyes.',

      galEyebrow: 'Art & Character',
      galTitle: 'Game Gallery',
      galDesc: 'Meet our protagonist Diep Van Sinh and explore his peaceful mountain village.',
      tabChar: 'Diep Van Sinh',
      tabWorld: 'World & UI Preview',
      charName: 'Diep Van Sinh',
      charBio: 'A calm, shy 16-year-old boy from a quiet mountain village. One day he stumbles upon a mysterious seed, awakening a steady path toward cultivation.',
      traitAgeLabel: 'Age:',
      traitAgeVal: '16 · Mountain village youth',
      traitLookLabel: 'Attire:',
      traitLookVal: 'Patched ivory robe, jade-green hair tie',
      traitItemLabel: 'Keepsakes:',
      traitItemVal: 'Small palm-leaf fan & the mysterious seed',
      worldCap1: 'Sunrise over the mountain village where Diep Van Sinh begins his journey (click to enlarge).',
      worldCap2: 'Portrait iOS layout: clean, readable, and effortless to play one-handed.',
      mockRealm: 'Qi Condensation I',
      mockQi: 'Spirit Qi: 42  (+2/sec)',
      mockBtn1: 'Meditate (+1 Qi)',
      mockBtn2: 'Breakthrough (Need 50 Qi)',

      guideEyebrow: 'Beginner Guide',
      guideTitle: 'How to Play',
      guideDesc: 'Learn the relaxing cultivation loop of Mortal Ascension in under a minute.',
      step1Title: 'Gather Spirit Qi',
      step1Desc: 'Tap Meditate to draw qi actively, or simply relax as Diep Van Sinh absorbs qi every second.',
      step2Title: 'Cultivate While Away',
      step2Desc: 'Close the game anytime — offline meditation stores up to 8 hours of spirit qi waiting for your return.',
      step3Title: 'Break Through Realms',
      step3Desc: 'Once you meet the qi threshold, trigger a Breakthrough to reach a higher realm and double your cultivation speed.',
      step4Title: 'Nurture the Seed (Upcoming)',
      step4Desc: 'Upcoming updates will introduce nurturing the mysterious seed and unlocking cozy story encounters.',
      tableTitle: 'Realm Progression (Prototype)',
      thRealm: 'Realm',
      thNeed: 'Qi Required',
      thRate: 'Qi Rate',
      r0: 'Mortal',
      r1: 'Qi Condensation I',
      r2: 'Qi Condensation II',
      r3: 'Qi Condensation III',
      r4: 'Foundation Establishment',
      rMax: 'Prototype cap',

      updEyebrow: 'Devlog',
      updTitle: 'Latest Updates',
      updDesc: 'Every milestone is documented clearly and shipped to TestFlight for early testers.',
      v01Tag: 'v0.1.0 · Initial Prototype',
      v01Date: 'Dec 2026',
      v01Li1: 'Completed Diep Van Sinh chibi sprite set with 12 expressions and poses.',
      v01Li2: 'Built core Godot 4 idle loop: meditation, 5 realms, local save, and 8-hour offline qi cap.',
      v01Li3: 'Launched the official bilingual (VI / EN) game website.',
      v02Tag: 'v0.2.0 · In Development',
      v02Date: 'Coming Soon',
      v02Li1: 'Add the Mysterious Seed mechanic and breakthrough visual effects.',
      v02Li2: 'Add calm ambient soundtrack and tactile sound effects.',
      v02Li3: 'Ship the first iOS TestFlight build for early testers.',

      supEyebrow: 'Community & Help',
      supTitle: 'Feedback & Support',
      supDesc: 'Found a bug or have an idea for Diep Van Sinh? Every message helps shape the game.',
      supCardTitle: 'Direct Support Channels',
      supCardDesc: 'Reach out anytime for bug reports, feature suggestions, or TestFlight assistance:',
      supBtnMail: 'Email Support',
      supBtnGithub: 'GitHub Project',
      supNote: 'Typical response time: within 24–48 hours.',
      faq1Q: 'Can I play completely offline?',
      faq1A: 'Yes. Mortal Ascension runs fully offline and calculates idle qi locally using your device clock.',
      faq2Q: 'Where is my save progress stored?',
      faq2A: 'Your progress is stored locally on your device. We do not upload your personal data to external servers.',
      faq3Q: 'When will the iOS version be available?',
      faq3A: 'We are preparing the first TestFlight preview build before submitting the official release to the App Store.',

      donEyebrow: 'Independent Project',
      donTitle: 'Support the Author',
      donDesc: 'Mortal Ascension is a solo-crafted indie game with zero intrusive ads, built around a calm daily ritual. If you enjoy Diep Van Sinh’s journey, here is how you can cheer the project on:',
      donBtn1: 'Share Website Link',
      donBtn2: 'Buy Me a Tea (Opening Soon)',
      donCopied: 'Website link copied to clipboard!',
      donSoon: 'Optional tip jar will open once the first TestFlight build goes live.',

      privEyebrow: 'Data Transparency',
      privTitle: 'Privacy Policy',
      privDesc: 'We respect your privacy and adhere strictly to Apple App Store privacy standards.',
      priv1Title: 'No Personal Data Collected',
      priv1Desc: 'No account registration required. We never collect your name, email, location, or contacts.',
      priv2Title: 'Local-Only Game Saves',
      priv2Desc: 'Your cultivation progress stays solely on your device and is removed if you uninstall the app.',
      priv3Title: 'Zero Ad Tracking',
      priv3Desc: 'No third-party ad SDKs, behavioral analytics, or cross-app tracking of any kind.',
      privFullBtn: 'Read Full Privacy Policy',

      footerCopy: '© 2026 Phàm Trần Thăng Tiên (Mortal Ascension). Original IP.',
      footerPrivacy: 'Privacy Policy'
    }
  };

  const HERO_POSES = [
    { img: 'img/van_sinh_vay_chao.png', vi: 'Chào đạo hữu! Cùng ta bước vào tiên đạo nhé?', en: 'Hello, fellow cultivator! Ready to begin?' },
    { img: 'img/van_sinh_thien.png', vi: 'Hít sâu một hơi… linh khí đang tụ về rồi.', en: 'A calm breath in… spirit qi is gathering.' },
    { img: 'img/van_sinh_cuoi_to.png', vi: 'Đột phá thành công! Thật sảng khoái quá!', en: 'Breakthrough! That feels wonderful!' },
    { img: 'img/van_sinh_ngac_nhien.png', vi: 'Ủa? Hạt giống trong tay áo vừa phát sáng!', en: 'Whoa! The seed in my sleeve just glowed!' },
    { img: 'img/van_sinh_cui_chao.png', vi: 'Đa tạ đạo hữu đã ghé thăm sơn thôn.', en: 'Thank you kindly for visiting our village.' }
  ];

  const SPRITES = [
    { img: 'img/van_sinh_dung.png', vi: 'Điềm tĩnh', en: 'Calm' },
    { img: 'img/van_sinh_cuoi_nhe.png', vi: 'Mỉm cười', en: 'Gentle Smile' },
    { img: 'img/van_sinh_thien.png', vi: 'Thiền định', en: 'Meditating' },
    { img: 'img/van_sinh_nhin_ngang.png', vi: 'Trầm tư', en: 'Pondering' },
    { img: 'img/van_sinh_noi.png', vi: 'Trò chuyện', en: 'Talking' },
    { img: 'img/van_sinh_thu_gian.png', vi: 'Thư thái', en: 'Relaxed' },
    { img: 'img/van_sinh_cuoi_to.png', vi: 'Cười tươi', en: 'Joyful' },
    { img: 'img/van_sinh_ngac_nhien.png', vi: 'Ngạc nhiên', en: 'Surprised' },
    { img: 'img/van_sinh_cam_quat.png', vi: 'Cầm quạt', en: 'Holding Fan' },
    { img: 'img/van_sinh_quat_sau_lung.png', vi: 'Giấu quạt', en: 'Shy Pose' },
    { img: 'img/van_sinh_vay_chao.png', vi: 'Vẫy chào', en: 'Waving' },
    { img: 'img/van_sinh_cui_chao.png', vi: 'Cúi chào', en: 'Polite Bow' }
  ];

  let currentLang = localStorage.getItem('pttt_lang') || 'vi';
  if (!I18N[currentLang]) currentLang = 'vi';
  let heroIdx = 0;
  let selectedSpriteIdx = 2; // Thiền định

  function applyLang(lang) {
    currentLang = lang;
    localStorage.setItem('pttt_lang', lang);
    document.documentElement.lang = lang;
    const dict = I18N[lang];
    document.title = dict.pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', dict.pageDesc);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const isActive = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    updateHeroPose();
    renderSpriteGrid();
  }

  function updateHeroPose() {
    const pose = HERO_POSES[heroIdx];
    const imgEl = document.getElementById('hero-char-img');
    const bubbleEl = document.getElementById('hero-speech');
    if (imgEl) imgEl.src = pose.img;
    if (bubbleEl) bubbleEl.textContent = pose[currentLang];
  }

  function renderSpriteGrid() {
    const grid = document.getElementById('sprite-grid');
    const preview = document.getElementById('char-preview-img');
    if (!grid) return;
    grid.innerHTML = '';
    SPRITES.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sprite-tile' + (idx === selectedSpriteIdx ? ' selected' : '');
      btn.innerHTML = `<img src="${item.img}" alt="${item[currentLang]}" loading="lazy"><span>${item[currentLang]}</span>`;
      btn.addEventListener('click', () => {
        selectedSpriteIdx = idx;
        if (preview) {
          preview.src = item.img;
          preview.alt = item[currentLang];
        }
        grid.querySelectorAll('.sprite-tile').forEach((t, i) => t.classList.toggle('selected', i === idx));
      });
      grid.appendChild(btn);
    });
    if (preview) {
      preview.src = SPRITES[selectedSpriteIdx].img;
      preview.alt = SPRITES[selectedSpriteIdx][currentLang];
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Language switcher
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLang(btn.getAttribute('data-lang')));
    });

    // Mobile nav toggle
    const menuBtn = document.getElementById('menu-toggle');
    const mainNav = document.getElementById('main-nav');
    if (menuBtn && mainNav) {
      menuBtn.addEventListener('click', () => {
        const open = mainNav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      mainNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mainNav.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Hero interactive character
    const heroCharBtn = document.getElementById('hero-char-btn');
    if (heroCharBtn) {
      heroCharBtn.addEventListener('click', () => {
        heroIdx = (heroIdx + 1) % HERO_POSES.length;
        updateHeroPose();
      });
    }

    // Gallery tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === target));
      });
    });

    // Lightbox for landscape art
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbClose = document.getElementById('lightbox-close');
    document.querySelectorAll('[data-lightbox]').forEach((img) => {
      img.addEventListener('click', () => {
        if (!lightbox || !lbImg) return;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lightbox.classList.add('open');
      });
    });
    if (lbClose && lightbox) {
      lbClose.addEventListener('click', () => lightbox.classList.remove('open'));
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.classList.remove('open');
      });
    }

    // Share & Donate buttons
    const shareBtn = document.getElementById('btn-share-site');
    const donateMsg = document.getElementById('donate-feedback');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
        } catch (_) {}
        if (donateMsg) donateMsg.textContent = I18N[currentLang].donCopied;
      });
    }
    const teaBtn = document.getElementById('btn-buy-tea');
    if (teaBtn) {
      teaBtn.addEventListener('click', () => {
        if (donateMsg) donateMsg.textContent = I18N[currentLang].donSoon;
      });
    }

    // Initial render
    applyLang(currentLang);
  });
})();
