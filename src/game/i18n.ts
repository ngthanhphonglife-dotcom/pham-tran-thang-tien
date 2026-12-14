export type Lang = 'vi' | 'en';

const LANG_KEY = 'pttt_lang';

let currentLang: Lang = (() => {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
})();

export function getLang(): Lang {
  return currentLang;
}

export function setLang(lang: Lang): void {
  currentLang = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

export function pick(vi: string, en: string): string {
  return currentLang === 'en' ? en : vi;
}

export const UI_TEXT = {
  gameTitleUpper: { vi: 'PHÀM TRẦN THĂNG TIÊN', en: 'MORTAL ASCENSION' },
  gameTitleLines: { vi: 'Phàm Trần<br>Thăng Tiên', en: 'Mortal<br>Ascension' },
  loadingSub: {
    vi: 'Một Bước Phàm Trần · Bốn Lối Tiên Duyên',
    en: 'One Mortal Step · Four Immortal Paths',
  },
  titleEyebrow: {
    vi: 'Nhập Vai Tu Tiên & Giang Hồ Chibi',
    en: 'Cozy Chibi Cultivation & Jianghu RPG',
  },
  titleSub: {
    vi: 'Thanh Khê Thôn · Khởi Hành Tiên Đạo',
    en: 'Thanh Khê Village · Begin Your Ascension',
  },
  btnContinue: { vi: 'TIẾP TỤC TU LUYỆN', en: 'CONTINUE JOURNEY' },
  btnStartNew: { vi: 'BẮT ĐẦU HÀNH TRÌNH', en: 'NEW JOURNEY' },
  selectHeader: { vi: 'CHỌN NHÂN VẬT', en: 'CHOOSE HERO' },
  btnBackTitle: { vi: '← TRANG ĐẦU', en: '← TITLE' },
  tapHint: { vi: 'Chạm nhân vật để xem sở trường', en: 'Tap hero to preview talent' },
  statLinh: { vi: 'Linh Căn', en: 'Spirit Root' },
  statDuoc: { vi: 'Dược Lý', en: 'Herbalism' },
  statVo: { vi: 'Võ Đạo', en: 'Martial Arts' },
  statCam: { vi: 'Cầm Kỳ', en: 'Music & Arts' },
  daoHieuLabel: { vi: 'Đạo hiệu:', en: 'Dao Name:' },
  daoHieuPlaceholder: { vi: 'Nhập đạo hiệu...', en: 'Enter your name...' },
  btnEnterWorld: { vi: 'NHẬP ĐẠO →', en: 'BEGIN PATH →' },
  btnSkipPrologue: { vi: 'Bỏ qua', en: 'Skip' },
  prologueHint: { vi: 'Chạm hộp thoại để tiếp tục', en: 'Tap dialogue box to continue' },
  btnNext: { vi: 'Tiếp theo →', en: 'Next →' },
  btnEnterVillage: { vi: 'Vào Thanh Khê Thôn →', en: 'Enter Thanh Khê Village →' },
  prologueStep: (cur: number, total: number) =>
    currentLang === 'en' ? `Prologue ${cur} / ${total}` : `Dẫn nhập ${cur} / ${total}`,
  minimapTitle: { vi: 'Thanh Khê Thôn', en: 'Thanh Khê Village' },
  interactDefault: { vi: 'Tương tác', en: 'Interact' },
  meditateIdle: { vi: 'Tĩnh Tâm', en: 'Meditate' },
  meditateActive: { vi: 'Đang Thiền', en: 'Meditating' },
  dashLabel: { vi: 'Khinh Công', en: 'Wind Dash' },
  btnLeave: { vi: 'Rời đi', en: 'Leave' },
  settingsTitle: { vi: 'Cài Đặt', en: 'Settings' },
  settingMusic: { vi: 'Nhạc nền & Bối cảnh', en: 'Music & Ambience' },
  settingSound: { vi: 'Âm thanh hiệu ứng', en: 'Sound Effects' },
  settingHaptics: { vi: 'Rung phản hồi (Haptics)', en: 'Haptic Feedback' },
  settingLang: { vi: 'Ngôn ngữ (Language)', en: 'Language (Ngôn ngữ)' },
  settingSwitchChar: { vi: 'Đổi nhân vật khác', en: 'Switch Character' },
  btnChooseChar: { vi: 'Chọn nhân vật', en: 'Choose Hero' },
  btnResetSave: { vi: 'Xóa dữ liệu', en: 'Reset Save' },
  confirmReset: {
    vi: 'Xóa toàn bộ tiến trình để bắt đầu hành trình mới?',
    en: 'Erase all progress and start a new journey?',
  },
  rotateTitle: { vi: 'Xoay ngang điện thoại', en: 'Rotate to Landscape' },
  rotateDesc: {
    vi: 'Phàm Trần Thăng Tiên là game nhập vai màn hình ngang. Hãy xoay ngang máy để trải nghiệm trọn vẹn nhé!',
    en: 'Mortal Ascension is a landscape RPG. Please rotate your device horizontally for the best experience!',
  },
  btnDismissRotate: { vi: 'Xem tạm màn hình dọc', en: 'Continue in Portrait' },
  loadStatus1: { vi: 'Mở họa quyển...', en: 'Opening scroll...' },
  loadStatus2: { vi: 'Triệu hồi nhân vật...', en: 'Summoning heroes...' },
  loadStatus3: { vi: 'Tụ linh khí 2.5D...', en: 'Gathering Qi...' },
  loadStatus4: { vi: 'Hoàn tất tụ linh!', en: 'Spirit gathered!' },
  tapToEnter: { vi: 'CHẠM ĐỂ BẮT ĐẦU • TAP TO START', en: 'TAP TO START • CHẠM ĐỂ BẮT ĐẦU' },
  titleSubRibbon: { vi: 'MORTAL ASCENSION', en: 'PHÀM TRẦN THĂNG TIÊN' },
  qiLabel: { vi: 'Linh khí', en: 'Spirit Qi' },
  stoneLabel: { vi: 'Linh thạch', en: 'Spirit Stones' },
  staminaLabel: { vi: 'Thể lực', en: 'Stamina' },
  lowStamina: {
    vi: 'Thiếu thể lực — ghé Trà Quán hoặc dùng Hồi Nguyên Đan!',
    en: 'Low stamina — visit the Tea Pavilion or use a Vitality Pill!',
  },
  meditateStartFloat: { vi: 'Tĩnh tâm tụ linh...', en: 'Meditating & gathering Qi...' },
  homeTeleportFloat: { vi: 'Về điểm xuất phát!', en: 'Returned to spawn!' },
  breakthroughFloat: (realmName: string) =>
    currentLang === 'en' ? `Breakthrough: ${realmName}!` : `Đột phá ${realmName}!`,
  dockQuests: { vi: 'Nhiệm Vụ', en: 'Quests' },
  dockGear: { vi: 'Trang Bị', en: 'Gear' },
  dockCraft: { vi: 'Chế Tạo', en: 'Craft' },
  dockWorldMap: { vi: 'Bản Đồ', en: 'Map' },
  questsTitle: { vi: 'NHIỆM VỤ TU TIÊN', en: 'CULTIVATION QUESTS' },
  qtabMain: { vi: 'Chính Tuyến', en: 'Main Story' },
  qtabDaily: { vi: 'Thường Ngày', en: 'Daily' },
  gearTitle: { vi: 'TRANG BỊ & TÚI CÀN KHÔN', en: 'GEAR & SPIRIT BAG' },
  bagSubhead: { vi: 'Túi Càn Khôn (Nguyên Liệu · Đan Dược · Pháp Khí)', en: 'Spirit Bag (Materials · Elixirs · Gear)' },
  craftTitle: { vi: 'LÒ LUYỆN ĐAN & RÈN KHÍ', en: 'ALCHEMY & FORGE' },
  ctabAlchemy: { vi: 'Luyện Đan', en: 'Alchemy' },
  ctabForge: { vi: 'Rèn Trang Bị', en: 'Forge Gear' },
  worldMapTitle: { vi: 'CỔ TRẬN TRUYỀN TỐNG', en: 'ANCIENT TELEPORTATION ARRAY' },
  worldMapAtlasTitle: { vi: 'BẢN ĐỒ THẾ GIỚI', en: 'WORLD ATLAS' },
  btnClaim: { vi: 'Nhận Thưởng', en: 'Claim' },
  lblClaimed: { vi: 'Đã Nhận', en: 'Claimed' },
  lblInProgress: { vi: 'Đang Làm', en: 'Active' },
  btnUsePill: { vi: 'Dùng', en: 'Use' },
  btnEquip: { vi: 'Mặc', en: 'Equip' },
  lblEquipped: { vi: 'Đang Mặc', en: 'Equipped' },
  btnCraftDo: { vi: 'Chế Tạo', en: 'Craft' },
  lblOwned: { vi: 'Đã Có', en: 'Owned' },
  btnTeleport: { vi: 'Truyền Tống', en: 'Teleport' },
  btnGuideToArray: { vi: 'Dẫn Tới Cổ Trận', en: 'Guide to Array' },
  needArrayHint: {
    vi: 'Hãy đi tới Cổ Trận Truyền Tống của vùng này để dịch chuyển!',
    en: 'Walk to this region’s Ancient Teleportation Array to travel!',
  },
  lblHere: { vi: 'Đang Ở Đây', en: 'Current' },
  lblComingSoon: { vi: 'Sắp Mở', en: 'Coming Soon' },
  lblLockedRealm: (realmName: string) =>
    currentLang === 'en' ? `Requires ${realmName}` : `Cần ${realmName}`,
  emptyBag: {
    vi: 'Chưa có vật phẩm — hãy thu thập nguyên liệu trên bản đồ!',
    en: 'Bag empty — harvest natural resources across the map!',
  },
  allQuestsDone: { vi: 'Đã hoàn thành tất cả nhiệm vụ!', en: 'All quests completed!' },
  atkLabel: { vi: 'Công Kích', en: 'Attack' },
  ultLabel: { vi: 'Tuyệt Chiêu', en: 'Ultimate' },
  hpLabel: { vi: 'Khí Huyết', en: 'Vitality' },
  atkStatLabel: { vi: 'Sức Công', en: 'ATK' },
  bossDefeatedBanner: (name: string) =>
    currentLang === 'en' ? `Defeated ${name}!` : `Hạ gục ${name}!`,
  retreatFloat: {
    vi: 'Khí huyết suy kiệt — tạm lui về dưỡng thương!',
    en: 'Vitality depleted — retreating to recover!',
  },
  gearTabEquip: { vi: 'Trang Bị & Túi', en: 'Gear & Bag' },
  gearTabManuals: { vi: 'Tâm Pháp', en: 'Cultivation Arts' },
  gearTabPets: { vi: 'Linh Thú', en: 'Spirit Pets' },
  marketTitle: { vi: 'PHƯỜNG THỊ & TRÂN BẢO CÁC', en: 'SPIRIT MARKET & EMPORIUM' },
  mtabBuy: { vi: 'Mua Vật Phẩm', en: 'Buy Goods' },
  mtabSell: { vi: 'Bán Thu Hoạch', en: 'Sell Harvest' },
  btnBuy: { vi: 'Mua', en: 'Buy' },
  btnSell: { vi: 'Bán', en: 'Sell' },
  btnUpgrade: { vi: 'Lĩnh Ngộ', en: 'Upgrade' },
  lblMaxLv: { vi: 'Viên Mãn', en: 'Maxed' },
  btnSummon: { vi: 'Triệu Hồi', en: 'Summon' },
  lblActivePet: { vi: 'Đang Đồng Hành', en: 'Active' },
  btnUnlockPet: { vi: 'Thu Phục', en: 'Tame' },
  btnFeedPet: { vi: 'Bồi Dưỡng', en: 'Train' },
  tribulationBanner: (realmName: string) =>
    currentLang === 'en' ? `✦ Heavenly Tribulation: ${realmName}!` : `✦ Độ Kiếp Thành Công: ${realmName}!`,
  seedUpgradeBtn: (tier: number, cost: string) =>
    currentLang === 'en' ? `Upgrade Garden Lv.${tier} (${cost})` : `Nâng Linh Điền Cấp ${tier} (${cost})`,
  seedMaxNote: { vi: 'Tiên Điền Bạch Liên đã đạt đỉnh cao Cấp 3!', en: 'Immortal White Lotus Garden is maxed at Lv.3!' },
} as const;

export function t(entry: { vi: string; en: string }): string {
  return currentLang === 'en' ? entry.en : entry.vi;
}
