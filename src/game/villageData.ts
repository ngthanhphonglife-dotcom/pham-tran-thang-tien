export interface ZoneDef {
  id: 'san_nha' | 'bo_suoi' | 'y_quan' | 'tra_quan' | 'phuong_thi' | 'rung_truc';
  name: string;
  shortName: string;
  icon: string;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  subtitle: string;
}

export interface InteractableDef {
  id: string;
  zoneId: ZoneDef['id'];
  name: string;
  actionLabel: string;
  icon: string;
  x: number;
  y: number;
  radius: number;
  speaker: string;
  dialogue: string;
  actionBtnText: string;
  qiGain: number;
  stoneGain: number;
  staminaCost: number;
  hint: string;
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
    name: 'Sân Nhà & Hạt Giống',
    shortName: 'Sân Nhà',
    icon: '🏡',
    color: '#7ab88f',
    x: 60,
    y: 80,
    w: 820,
    h: 660,
    subtitle: 'Nơi bắt đầu tiên duyên với chậu Hạt Giống Kỳ Lạ',
  },
  {
    id: 'bo_suoi',
    name: 'Bờ Suối Thanh Khê',
    shortName: 'Bờ Suối',
    icon: '🌊',
    color: '#5fa8c9',
    x: 880,
    y: 60,
    w: 320,
    h: 1480,
    subtitle: 'Dòng suối trong vắt chảy qua hai cây cầu gỗ',
  },
  {
    id: 'y_quan',
    name: 'Y Quán Đầu Làng',
    shortName: 'Y Quán',
    icon: '🌿',
    color: '#d88476',
    x: 1200,
    y: 80,
    w: 620,
    h: 660,
    subtitle: 'Hương thảo mộc thoang thoảng từ lò luyện đan',
  },
  {
    id: 'tra_quan',
    name: 'Trà Quán Ven Đường',
    shortName: 'Trà Quán',
    icon: '🍵',
    color: '#d9a95c',
    x: 1820,
    y: 80,
    w: 520,
    h: 660,
    subtitle: 'Nơi dừng chân thưởng trà, đánh cờ và gảy cổ cầm',
  },
  {
    id: 'phuong_thi',
    name: 'Sương Lam Phường Thị',
    shortName: 'Phường Thị',
    icon: '🏮',
    color: '#c9885b',
    x: 60,
    y: 780,
    w: 820,
    h: 740,
    subtitle: 'Khu chợ nhỏ nhộn nhịp với các sạp linh dược & pháp khí',
  },
  {
    id: 'rung_truc',
    name: 'Rừng Trúc Thanh Khê',
    shortName: 'Rừng Trúc',
    icon: '🎋',
    color: '#4c8a62',
    x: 1200,
    y: 780,
    w: 1140,
    h: 740,
    subtitle: 'Rừng trúc xanh rì gió thổi, thích hợp luyện kiếm & tĩnh tâm',
  },
];

export const INTERACTABLES: InteractableDef[] = [
  {
    id: 'hat_giong',
    zoneId: 'san_nha',
    name: 'Hạt Giống Kỳ Lạ',
    actionLabel: 'Chăm Hạt Giống',
    icon: '🌱',
    x: 590,
    y: 445,
    radius: 105,
    speaker: 'Hạt Giống Kỳ Lạ',
    dialogue: 'Chậu đất ấm lên khe khẽ, mầm xanh phát ra ánh sáng ngọc dịu nhẹ. Truyền một tia linh khí sẽ giúp mầm linh thảo lớn nhanh hơn!',
    actionBtnText: 'Tưới Linh Khí (+6 Linh khí)',
    qiGain: 6,
    stoneGain: 0,
    staminaCost: 2,
    hint: 'Phase 3 sẽ mở hệ thống trồng Linh Thảo & thu hoạch theo thời gian thực.',
  },
  {
    id: 'bo_suoi_cau_ca',
    zoneId: 'bo_suoi',
    name: 'Bến Câu Bờ Suối',
    actionLabel: 'Thả Câu Tĩnh Tâm',
    icon: '🎣',
    x: 915,
    y: 830,
    radius: 110,
    speaker: 'Bờ Suối Thanh Khê',
    dialogue: 'Nước suối trong veo thấy cả đàn cá chép vằn lượn lờ dưới tán sen. Ngồi đây thả câu giúp tâm tĩnh, linh khí tự nhiên quy tụ.',
    actionBtnText: 'Thả Câu (+5 Linh khí · +2 Linh thạch)',
    qiGain: 5,
    stoneGain: 2,
    staminaCost: 3,
    hint: 'Phase 4 sẽ mở mini-game Câu Cá canh lực & sưu tầm cá hiếm.',
  },
  {
    id: 'lao_duoc_su',
    zoneId: 'y_quan',
    name: 'Lão Dược Sư',
    actionLabel: 'Gặp Lão Dược Sư',
    icon: '🌿',
    x: 1500,
    y: 485,
    radius: 115,
    speaker: 'Lão Dược Sư',
    dialogue: '“Chào tiểu hữu! Hương thảo mộc hôm nay thơm lắm. Phụ ta phân loại vài bó Thanh Tâm Thảo, ta tặng chút linh thạch và chỉ điểm cách điều tức nhé.”',
    actionBtnText: 'Phụ Phân Loại Thuốc (+4 Linh khí · +3 Linh thạch)',
    qiGain: 4,
    stoneGain: 3,
    staminaCost: 3,
    hint: 'Phase 3 & 4 sẽ mở Luyện Đan và mini-game Chẩn Bệnh cứu dân làng.',
  },
  {
    id: 'tra_chu',
    zoneId: 'tra_quan',
    name: 'Trà Chủ Thanh Khê',
    actionLabel: 'Uống Trà · Đánh Cờ',
    icon: '🍵',
    x: 2050,
    y: 475,
    radius: 115,
    speaker: 'Trà Chủ Thanh Khê',
    dialogue: '“Mời tiểu hữu ngồi xuống dùng chén trà sen mới pha! Vừa nghe tiếng cổ cầm vừa ngẫm thế cờ, tinh thần sẽ phấn chấn hẳn lên.”',
    actionBtnText: 'Thưởng Trà (+8 Linh khí · Hồi Thể lực)',
    qiGain: 8,
    stoneGain: 0,
    staminaCost: -15,
    hint: 'Phase 4 sẽ mở mini-game Đánh Cờ & Gảy Cổ Cầm gặp kỳ ngộ.',
  },
  {
    id: 'chu_sap_cho',
    zoneId: 'phuong_thi',
    name: 'Chủ Sạp Sương Lam',
    actionLabel: 'Xem Phường Thị',
    icon: '🏮',
    x: 470,
    y: 1155,
    radius: 120,
    speaker: 'Chủ Sạp Sương Lam',
    dialogue: '“Sương Lam Phường Thị cái gì cũng có: hạt giống linh thảo, phù lục hộ thân, trà quý! Tiểu hữu cứ dạo một vòng cho biết giá cả nhé.”',
    actionBtnText: 'Trao Đổi Vặt (+4 Linh thạch)',
    qiGain: 2,
    stoneGain: 4,
    staminaCost: 2,
    hint: 'Phase 3 sẽ mở cửa hàng mua bán Linh Thảo, Đan Dược và Pháp Khí.',
  },
  {
    id: 'bia_kiem_y',
    zoneId: 'rung_truc',
    name: 'Bia Kiếm Ý Rừng Trúc',
    actionLabel: 'Lĩnh Ngộ Kiếm Ý',
    icon: '⚔️',
    x: 1860,
    y: 1170,
    radius: 120,
    speaker: 'Bia Kiếm Ý Cổ',
    dialogue: 'Tấm bia đá phủ rêu giữa rừng trúc khắc những nét kiếm thanh thoát. Đứng lặng nghe gió trúc rì rào, trong lòng bỗng dậy lên một luồng kiếm khí nhẹ.',
    actionBtnText: 'Luyện Công (+10 Linh khí)',
    qiGain: 10,
    stoneGain: 0,
    staminaCost: 4,
    hint: 'Phase 5 sẽ mở Tỷ Thí Võ Đài (Công–Thủ–Phá) và đường lên Vân Mộc Tông.',
  },
];

// Stream runs vertically from x=970 to x=1110.
// Upper wooden bridge: y=460..580. Lower wooden bridge: y=1060..1180.
export const COLLIDERS: RectBox[] = [
  // Stream water segments (excluding the two bridges)
  { x: 970, y: 0, w: 140, h: 465 },
  { x: 970, y: 575, w: 140, h: 490 },
  { x: 970, y: 1175, w: 140, h: 425 },

  // Sân Nhà cottage footprint
  { x: 240, y: 205, w: 230, h: 155 },

  // Y Quán apothecary house footprint
  { x: 1365, y: 205, w: 265, h: 165 },

  // Trà Quán pavilion back counter
  { x: 1945, y: 230, w: 220, h: 125 },

  // Phường Thị stalls
  { x: 195, y: 955, w: 160, h: 95 },
  { x: 405, y: 955, w: 160, h: 95 },
  { x: 615, y: 955, w: 160, h: 95 },

  // Rừng Trúc sword stele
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
