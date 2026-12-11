export interface RealmDef {
  name: string;
  need: number; // -1 for max in current version
  baseRate: number;
  chance: number;
}

export interface TechniqueDef {
  id: string;
  name: string;
  desc: string;
  currency: 'qi' | 'stones';
  baseCost: number;
  scale: number;
  tapAdd: number;
  rateAdd: number;
}

export interface EncounterChoice {
  label: string;
  resolve: (ctx: {
    qiRate: number;
    addQi: (n: number) => void;
    addStones: (n: number) => void;
    addHerbs: (n: number) => void;
    addSeed: (pct: number) => void;
    herbs: number;
  }) => string;
}

export interface EncounterDef {
  title: string;
  text: string;
  safe: EncounterChoice;
  risky: EncounterChoice;
}

export const REALMS: RealmDef[] = [
  { name: 'Phàm Nhân', need: 20, baseRate: 1, chance: 100 },
  { name: 'Luyện Khí Tầng 1', need: 80, baseRate: 2, chance: 100 },
  { name: 'Luyện Khí Tầng 2', need: 260, baseRate: 4, chance: 100 },
  { name: 'Luyện Khí Tầng 3', need: 750, baseRate: 8, chance: 95 },
  { name: 'Luyện Khí Viên Mãn', need: 2000, baseRate: 15, chance: 85 },
  { name: 'Trúc Cơ Sơ Kỳ', need: 5500, baseRate: 30, chance: 75 },
  { name: 'Trúc Cơ Trung Kỳ', need: 14000, baseRate: 60, chance: 65 },
  { name: 'Kim Đan Sơ Kỳ', need: -1, baseRate: 120, chance: 0 },
];

export const TECHNIQUES: TechniqueDef[] = [
  { id: 'tho_nap', name: 'Thổ Nạp Cơ Bản', desc: '+1 Linh khí mỗi lần chạm thiền định', currency: 'qi', baseCost: 12, scale: 1.55, tapAdd: 1, rateAdd: 0 },
  { id: 'thanh_phong', name: 'Thanh Phong Dẫn Khí Quyết', desc: '+2 Linh khí / giây tự động', currency: 'qi', baseCost: 30, scale: 1.6, tapAdd: 0, rateAdd: 2 },
  { id: 'quat_la_co', name: 'Quạt Lá Cọ Tụ Linh', desc: '+5 Linh khí / giây và +1 mỗi chạm', currency: 'stones', baseCost: 25, scale: 1.65, tapAdd: 1, rateAdd: 5 },
  { id: 'moc_linh', name: 'Mộc Linh Tâm Kinh', desc: '+15 Linh khí / giây (hòa hợp Hạt Giống)', currency: 'stones', baseCost: 70, scale: 1.7, tapAdd: 0, rateAdd: 15 },
  { id: 'tu_linh_tran', name: 'Tụ Linh Trận Bàn', desc: '+45 Linh khí / giây đặt quanh sân nhà', currency: 'stones', baseCost: 200, scale: 1.75, tapAdd: 0, rateAdd: 45 },
];

export function fmt(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '∞';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e4) return (n / 1e3).toFixed(1) + 'K';
  return Math.floor(n).toLocaleString('vi-VN');
}

export const ENCOUNTERS: EncounterDef[] = [
  {
    title: 'Lão dược sư ven suối Thanh Khê',
    text: 'Một lão dược sư tóc bạc dừng chân bên cầu gỗ, hỏi xem quanh đây có cây cỏ lạ nào không.',
    safe: {
      label: 'Cẩn trọng: Chỉ đường ra triền đồi',
      resolve: (c) => {
        const gain = Math.max(18, Math.floor(c.qiRate * 25));
        c.addQi(gain);
        return `Lão dược sư gật đầu cảm tạ, tặng trà rừng thanh tâm (+${fmt(gain)} Linh khí).`;
      },
    },
    risky: {
      label: 'Mạo hiểm: Hỏi xin phương thuốc cổ',
      resolve: (c) => {
        if (Math.random() < 0.65) {
          c.addHerbs(3);
          c.addStones(20);
          return 'Lão thấy bạn thật thà, chỉ điểm cách nhận biết cỏ quý (+3 Linh Thảo, +20 Linh Thạch)!';
        }
        const loss = Math.floor(c.qiRate * 10);
        c.addQi(-loss);
        return `Lão mỉm cười lắc đầu bỏ đi, bạn hơi phân tâm (-${fmt(loss)} Linh khí).`;
      },
    },
  },
  {
    title: 'Ánh sáng xanh trong rừng trúc',
    text: 'Chiều muộn, sâu trong rừng trúc sau làng bỗng lóe lên một tia sáng xanh dịu.',
    safe: {
      label: 'Cẩn trọng: Đứng xa quan sát rồi về',
      resolve: (c) => {
        c.addStones(14);
        return 'Trên đường quay về, bạn nhặt được mảnh đá ấm bên bờ suối (+14 Linh Thạch).';
      },
    },
    risky: {
      label: 'Mạo hiểm: Bước vào rừng trúc xem thử',
      resolve: (c) => {
        if (Math.random() < 0.6) {
          const gain = Math.max(35, Math.floor(c.qiRate * 55));
          c.addQi(gain);
          c.addHerbs(2);
          return `Gặp gốc Thanh Lộ Thảo mọc tự nhiên! (+${fmt(gain)} Linh khí, +2 Linh Thảo)`;
        }
        return 'Sương rừng dày đặc, bạn kịp dừng bước quay ra bình an vô sự.';
      },
    },
  },
  {
    title: 'Mưa đêm trên mái tranh',
    text: 'Cơn mưa đầu hạ đổ xuống Thanh Khê Thôn, không khí mát lạnh thấm đẫm linh khí.',
    safe: {
      label: 'Cẩn trọng: Đóng cửa tĩnh tọa nghe mưa',
      resolve: (c) => {
        const gain = Math.max(22, Math.floor(c.qiRate * 35));
        c.addQi(gain);
        return `Tâm cảnh lắng dịu theo tiếng mưa rơi (+${fmt(gain)} Linh khí).`;
      },
    },
    risky: {
      label: 'Mạo hiểm: Ra hiên hứng sương mưa tưới Hạt Giống',
      resolve: (c) => {
        c.addSeed(60);
        c.addHerbs(1);
        return 'Hạt Giống Kỳ Lạ hấp thu sương mưa cực nhanh (+60% trưởng thành, +1 Linh Thảo)!';
      },
    },
  },
  {
    title: 'Thương nhân Sương Lam ghé làng',
    text: 'Một thương nhân áo vải xám bày sạp nhỏ đầu làng, rao bán đủ món đồ tu tiên cũ.',
    safe: {
      label: 'Cẩn trọng: Đứng nghe chuyện phường thị',
      resolve: (c) => {
        c.addStones(16);
        return 'Nghe tin tức về Vân Mộc Tông và nhặt được vài mảnh linh thạch vụn (+16 Linh Thạch).';
      },
    },
    risky: {
      label: 'Mạo hiểm: Đổi 2 Linh Thảo lấy túi đồ cũ',
      resolve: (c) => {
        if (c.herbs < 2) return 'Bạn chưa đủ 2 Linh Thảo nên đành mỉm cười hẹn dịp khác.';
        c.addHerbs(-2);
        if (Math.random() < 0.7) {
          c.addStones(55);
          return 'Trong túi là mảnh linh thạch thượng hạng! (+55 Linh Thạch)';
        }
        const gain = Math.max(25, Math.floor(c.qiRate * 30));
        c.addQi(gain);
        return `Trong túi có một lá bùa tụ khí cũ, dùng ngay được (+${fmt(gain)} Linh khí).`;
      },
    },
  },
];
