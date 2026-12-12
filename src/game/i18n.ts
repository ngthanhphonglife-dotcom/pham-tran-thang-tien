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
  btnContinue: { vi: 'Tiếp Tục Tu Luyện', en: 'Continue Journey' },
  btnStartNew: { vi: 'Bắt Đầu Hành Trình', en: 'New Journey' },
  selectHeader: { vi: 'Chọn Nhân Vật (2 Nam · 2 Nữ)', en: 'Choose Hero (2 Male · 2 Female)' },
  btnBackTitle: { vi: '← Trang đầu', en: '← Title' },
  tapHint: { vi: 'Chạm nhân vật để tương tác', en: 'Tap character to interact' },
  statLinh: { vi: 'Linh Căn', en: 'Spirit Root' },
  statDuoc: { vi: 'Dược Lý', en: 'Herbalism' },
  statVo: { vi: 'Võ Đạo', en: 'Martial Arts' },
  statCam: { vi: 'Cầm Kỳ', en: 'Music & Arts' },
  daoHieuLabel: { vi: 'Đạo hiệu', en: 'Dao Name' },
  daoHieuPlaceholder: { vi: 'Nhập đạo hiệu...', en: 'Enter your name...' },
  btnEnterWorld: { vi: 'Nhập Đạo →', en: 'Begin Path →' },
  btnSkipPrologue: { vi: 'Bỏ qua ⏭', en: 'Skip ⏭' },
  prologueHint: { vi: 'Chạm hộp thoại để tiếp tục', en: 'Tap dialogue box to continue' },
  btnNext: { vi: 'Tiếp theo →', en: 'Next →' },
  btnEnterVillage: { vi: 'Vào Thanh Khê Thôn →', en: 'Enter Thanh Khê Village →' },
  prologueStep: (cur: number, total: number) =>
    currentLang === 'en' ? `Prologue ${cur} / ${total}` : `Dẫn nhập ${cur} / ${total}`,
  minimapTitle: { vi: 'Thanh Khê Thôn', en: 'Thanh Khê Village' },
  interactDefault: { vi: 'Tương tác', en: 'Interact' },
  meditateIdle: { vi: 'Thiền', en: 'Meditate' },
  meditateActive: { vi: 'Đang thiền', en: 'Meditating' },
  dashLabel: { vi: 'Khinh công', en: 'Wind Dash' },
  btnLeave: { vi: 'Rời đi', en: 'Leave' },
  settingsTitle: { vi: 'Cài Đặt', en: 'Settings' },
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
  loadStatus1: { vi: 'Đang mở họa quyển Thanh Khê Thôn...', en: 'Unfolding Thanh Khê Village scroll...' },
  loadStatus2: { vi: 'Đang triệu hồi tứ đại nhân vật chibi...', en: 'Summoning the four chibi heroes...' },
  loadStatus3: { vi: 'Đang dựng bản đồ 2.5D & linh khí...', en: 'Weaving 2.5D world & spirit energy...' },
  loadStatus4: { vi: 'Hoàn tất tụ linh!', en: 'Spirit gathered!' },
  tapToEnter: { vi: 'CHẠM ĐỂ BẮT ĐẦU • TAP TO START', en: 'TAP TO START • CHẠM ĐỂ BẮT ĐẦU' },
  titleSubRibbon: { vi: 'MORTAL ASCENSION', en: 'PHÀM TRẦN THĂNG TIÊN' },
  qiLabel: { vi: 'Linh khí', en: 'Spirit Qi' },
  stoneLabel: { vi: 'Linh thạch', en: 'Spirit Stones' },
  staminaLabel: { vi: 'Thể lực', en: 'Stamina' },
  lowStamina: {
    vi: '⚡ Thiếu thể lực — hãy ghé Trà Quán nghỉ ngơi!',
    en: '⚡ Low stamina — visit the Tea Pavilion to rest!',
  },
  meditateStartFloat: { vi: '🧘 Đang tĩnh tọa tụ linh...', en: '🧘 Meditating & gathering Qi...' },
  homeTeleportFloat: { vi: '🏡 Về Sân Nhà Thanh Khê', en: '🏡 Returned to Courtyard' },
  breakthroughFloat: (realmName: string) =>
    currentLang === 'en' ? `✨ Breakthrough: ${realmName}!` : `✨ Đột phá ${realmName}!`,
} as const;

export function t(entry: { vi: string; en: string }): string {
  return currentLang === 'en' ? entry.en : entry.vi;
}
