import { BiText } from './data';

export interface ZoneDef {
  id: 'san_nha' | 'bo_suoi' | 'y_quan' | 'tra_quan' | 'phuong_thi' | 'rung_truc';
  name: BiText;
  shortName: BiText;
  icon: string;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  subtitle: BiText;
}

export interface InteractableDef {
  id: string;
  zoneId: ZoneDef['id'];
  name: BiText;
  actionLabel: BiText;
  icon: string;
  x: number;
  y: number;
  radius: number;
  speaker: BiText;
  dialogue: BiText;
  actionBtnText: BiText;
  qiGain: number;
  stoneGain: number;
  staminaCost: number;
  hint: BiText;
}

export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const PLAYER_START = { x: 460, y: 520 };

export const ZONES: ZoneDef[] = [
  {
    id: 'san_nha',
    name: { vi: 'Sân Nhà & Hạt Giống', en: 'Courtyard & Spirit Seed' },
    shortName: { vi: 'Sân Nhà', en: 'Courtyard' },
    icon: '🏡',
    color: '#7ab88f',
    x: 60,
    y: 80,
    w: 820,
    h: 660,
    subtitle: {
      vi: 'Nơi bắt đầu tiên duyên với chậu Hạt Giống Kỳ Lạ',
      en: 'Where your immortal journey begins beside the Mysterious Seed',
    },
  },
  {
    id: 'bo_suoi',
    name: { vi: 'Bờ Suối Thanh Khê', en: 'Thanh Khê Stream' },
    shortName: { vi: 'Bờ Suối', en: 'Stream' },
    icon: '🌊',
    color: '#5fa8c9',
    x: 880,
    y: 60,
    w: 320,
    h: 1480,
    subtitle: {
      vi: 'Dòng suối trong vắt chảy qua hai cây cầu gỗ',
      en: 'Crystal-clear stream crossed by two wooden bridges',
    },
  },
  {
    id: 'y_quan',
    name: { vi: 'Y Quán Đầu Làng', en: 'Village Apothecary' },
    shortName: { vi: 'Y Quán', en: 'Apothecary' },
    icon: '🌿',
    color: '#d88476',
    x: 1200,
    y: 80,
    w: 620,
    h: 660,
    subtitle: {
      vi: 'Hương thảo mộc thoang thoảng từ lò luyện đan',
      en: 'Fragrant medicinal herbs drifting from the alchemy cauldron',
    },
  },
  {
    id: 'tra_quan',
    name: { vi: 'Trà Quán Ven Đường', en: 'Roadside Tea Pavilion' },
    shortName: { vi: 'Trà Quán', en: 'Tea House' },
    icon: '🍵',
    color: '#d9a95c',
    x: 1820,
    y: 80,
    w: 520,
    h: 660,
    subtitle: {
      vi: 'Nơi dừng chân thưởng trà, đánh cờ và gảy cổ cầm',
      en: 'A peaceful stop for lotus tea, Go matches, and guqin music',
    },
  },
  {
    id: 'phuong_thi',
    name: { vi: 'Sương Lam Phường Thị', en: 'Sương Lam Market' },
    shortName: { vi: 'Phường Thị', en: 'Market' },
    icon: '🏮',
    color: '#c9885b',
    x: 60,
    y: 780,
    w: 820,
    h: 740,
    subtitle: {
      vi: 'Khu chợ nhỏ nhộn nhịp với các sạp linh dược & pháp khí',
      en: 'Bustling village market with herb stalls and talismans',
    },
  },
  {
    id: 'rung_truc',
    name: { vi: 'Rừng Trúc Thanh Khê', en: 'Emerald Bamboo Grove' },
    shortName: { vi: 'Rừng Trúc', en: 'Bamboo Grove' },
    icon: '🎋',
    color: '#4c8a62',
    x: 1200,
    y: 780,
    w: 1140,
    h: 740,
    subtitle: {
      vi: 'Rừng trúc xanh rì gió thổi, thích hợp luyện kiếm & tĩnh tâm',
      en: 'Whispering bamboo grove ideal for sword training & focus',
    },
  },
];

export const INTERACTABLES: InteractableDef[] = [
  {
    id: 'hat_giong',
    zoneId: 'san_nha',
    name: { vi: 'Hạt Giống Kỳ Lạ', en: 'Mysterious Seed' },
    actionLabel: { vi: 'Chăm Hạt Giống', en: 'Tend Seed' },
    icon: '🌱',
    x: 590,
    y: 445,
    radius: 105,
    speaker: { vi: 'Hạt Giống Kỳ Lạ', en: 'Mysterious Seed' },
    dialogue: {
      vi: 'Chậu đất ấm lên khe khẽ, mầm xanh phát ra ánh sáng ngọc dịu nhẹ. Truyền một tia linh khí sẽ giúp mầm linh thảo lớn nhanh hơn!',
      en: 'The clay pot warms gently as the jade sprout glows softly. Infusing a wisp of Spirit Qi helps it grow faster!',
    },
    actionBtnText: { vi: 'Tưới Linh Khí (+6 Linh khí)', en: 'Infuse Qi (+6 Spirit Qi)' },
    qiGain: 6,
    stoneGain: 0,
    staminaCost: 2,
    hint: {
      vi: 'Phase 3 sẽ mở hệ thống trồng Linh Thảo & thu hoạch theo thời gian thực.',
      en: 'Phase 3 unlocks real-time Spirit Herb farming & harvesting.',
    },
  },
  {
    id: 'bo_suoi_cau_ca',
    zoneId: 'bo_suoi',
    name: { vi: 'Bến Câu Bờ Suối', en: 'Riverside Fishing Pier' },
    actionLabel: { vi: 'Thả Câu Tĩnh Tâm', en: 'Go Fishing' },
    icon: '🎣',
    x: 915,
    y: 830,
    radius: 110,
    speaker: { vi: 'Bờ Suối Thanh Khê', en: 'Thanh Khê Stream' },
    dialogue: {
      vi: 'Nước suối trong veo thấy cả đàn cá chép vằn lượn lờ dưới tán sen. Ngồi đây thả câu giúp tâm tĩnh, linh khí tự nhiên quy tụ.',
      en: 'Koi glide beneath lotus pads in the clear stream. Casting a line calms the mind and draws in natural Qi.',
    },
    actionBtnText: {
      vi: 'Thả Câu (+5 Linh khí · +2 Linh thạch)',
      en: 'Cast Line (+5 Qi · +2 Stones)',
    },
    qiGain: 5,
    stoneGain: 2,
    staminaCost: 3,
    hint: {
      vi: 'Phase 4 sẽ mở mini-game Câu Cá canh lực & sưu tầm cá hiếm.',
      en: 'Phase 4 unlocks the timing-based Fishing mini-game & rare catches.',
    },
  },
  {
    id: 'lao_duoc_su',
    zoneId: 'y_quan',
    name: { vi: 'Lão Dược Sư', en: 'Elder Herbalist' },
    actionLabel: { vi: 'Gặp Lão Dược Sư', en: 'Visit Herbalist' },
    icon: '🌿',
    x: 1500,
    y: 485,
    radius: 115,
    speaker: { vi: 'Lão Dược Sư', en: 'Elder Herbalist' },
    dialogue: {
      vi: '“Chào tiểu hữu! Hương thảo mộc hôm nay thơm lắm. Phụ ta phân loại vài bó Thanh Tâm Thảo, ta tặng chút linh thạch và chỉ điểm cách điều tức nhé.”',
      en: '“Welcome, young friend! Help me sort a few bundles of Clear-Heart Herbs and I will share Spirit Stones and breathing tips.”',
    },
    actionBtnText: {
      vi: 'Phụ Phân Loại Thuốc (+4 Linh khí · +3 Linh thạch)',
      en: 'Sort Herbs (+4 Qi · +3 Stones)',
    },
    qiGain: 4,
    stoneGain: 3,
    staminaCost: 3,
    hint: {
      vi: 'Phase 3 & 4 sẽ mở Luyện Đan và mini-game Chẩn Bệnh cứu dân làng.',
      en: 'Phases 3 & 4 unlock Pill Alchemy and the Villager Diagnosis mini-game.',
    },
  },
  {
    id: 'tra_chu',
    zoneId: 'tra_quan',
    name: { vi: 'Trà Chủ Thanh Khê', en: 'Tea Pavilion Master' },
    actionLabel: { vi: 'Uống Trà · Đánh Cờ', en: 'Sip Tea & Play Go' },
    icon: '🍵',
    x: 2050,
    y: 475,
    radius: 115,
    speaker: { vi: 'Trà Chủ Thanh Khê', en: 'Tea Pavilion Master' },
    dialogue: {
      vi: '“Mời tiểu hữu ngồi xuống dùng chén trà sen mới pha! Vừa nghe tiếng cổ cầm vừa ngẫm thế cờ, tinh thần sẽ phấn chấn hẳn lên.”',
      en: '“Sit and enjoy freshly brewed lotus tea! Listening to the guqin over a calm Go match restores your spirit.”',
    },
    actionBtnText: {
      vi: 'Thưởng Trà (+8 Linh khí · Hồi Thể lực)',
      en: 'Sip Tea (+8 Qi · Restore Stamina)',
    },
    qiGain: 8,
    stoneGain: 0,
    staminaCost: -15,
    hint: {
      vi: 'Phase 4 sẽ mở mini-game Đánh Cờ & Gảy Cổ Cầm gặp kỳ ngộ.',
      en: 'Phase 4 unlocks Guqin & Go mini-games with hidden encounters.',
    },
  },
  {
    id: 'chu_sap_cho',
    zoneId: 'phuong_thi',
    name: { vi: 'Chủ Sạp Sương Lam', en: 'Sương Lam Merchant' },
    actionLabel: { vi: 'Xem Phường Thị', en: 'Browse Market' },
    icon: '🏮',
    x: 470,
    y: 1155,
    radius: 120,
    speaker: { vi: 'Chủ Sạp Sương Lam', en: 'Sương Lam Merchant' },
    dialogue: {
      vi: '“Sương Lam Phường Thị cái gì cũng có: hạt giống linh thảo, phù lục hộ thân, trà quý! Tiểu hữu cứ dạo một vòng cho biết giá cả nhé.”',
      en: '“Sương Lam Market has everything: spirit seeds, protective talismans, and fine tea! Take a look around.”',
    },
    actionBtnText: { vi: 'Trao Đổi Vặt (+4 Linh thạch)', en: 'Trade Goods (+4 Spirit Stones)' },
    qiGain: 2,
    stoneGain: 4,
    staminaCost: 2,
    hint: {
      vi: 'Phase 3 sẽ mở cửa hàng mua bán Linh Thảo, Đan Dược và Pháp Khí.',
      en: 'Phase 3 opens the full shop for Spirit Herbs, Pills, and Artifacts.',
    },
  },
  {
    id: 'bia_kiem_y',
    zoneId: 'rung_truc',
    name: { vi: 'Bia Kiếm Ý Rừng Trúc', en: 'Bamboo Sword Stele' },
    actionLabel: { vi: 'Lĩnh Ngộ Kiếm Ý', en: 'Study Sword Stele' },
    icon: '⚔️',
    x: 1860,
    y: 1170,
    radius: 120,
    speaker: { vi: 'Bia Kiếm Ý Cổ', en: 'Ancient Sword Stele' },
    dialogue: {
      vi: 'Tấm bia đá phủ rêu giữa rừng trúc khắc những nét kiếm thanh thoát. Đứng lặng nghe gió trúc rì rào, trong lòng bỗng dậy lên một luồng kiếm khí nhẹ.',
      en: 'Mossy sword runes gleam on the ancient stone stele. Standing quietly amid rustling bamboo awakens a gentle surge of sword intent.',
    },
    actionBtnText: { vi: 'Luyện Công (+10 Linh khí)', en: 'Train Sword (+10 Spirit Qi)' },
    qiGain: 10,
    stoneGain: 0,
    staminaCost: 4,
    hint: {
      vi: 'Phase 5 sẽ mở Tỷ Thí Võ Đài (Công–Thủ–Phá) và đường lên Vân Mộc Tông.',
      en: 'Phase 5 unlocks Turn-Based Duels (Strike–Guard–Break) & Vân Mộc Sect.',
    },
  },
];

export const COLLIDERS: RectBox[] = [
  { x: 970, y: 0, w: 140, h: 465 },
  { x: 970, y: 575, w: 140, h: 490 },
  { x: 970, y: 1175, w: 140, h: 425 },
  { x: 240, y: 205, w: 230, h: 155 },
  { x: 1365, y: 205, w: 265, h: 165 },
  { x: 1945, y: 230, w: 220, h: 125 },
  { x: 195, y: 955, w: 160, h: 95 },
  { x: 405, y: 955, w: 160, h: 95 },
  { x: 615, y: 955, w: 160, h: 95 },
  { x: 1815, y: 1055, w: 90, h: 75 },
];

export function getZoneAt(x: number, y: number): ZoneDef {
  for (const z of ZONES) {
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
      return z;
    }
  }
  return ZONES[0];
}
