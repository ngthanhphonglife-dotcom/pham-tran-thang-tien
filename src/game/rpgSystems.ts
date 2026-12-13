import type { BiText } from './data';

export type RegionId =
  | 'thanh_khe_thon'
  | 'van_moc_son_coc'
  | 'huyen_ngoc_thuy_cac'
  | 'linh_tieu_tien_son';

export type EquipSlot = 'weapon' | 'robe' | 'jade' | 'boots';
export type ItemKind = 'material' | 'pill';

export interface RegionDef {
  id: RegionId;
  name: BiText;
  realmReq: number;
  playable: boolean;
  mapPin: { xPct: number; yPct: number };
  mapArt?: string;
  desc: BiText;
  activities: BiText;
}

export interface ItemDef {
  id: string;
  name: BiText;
  kind: ItemKind;
  tier: 0 | 1 | 2 | 3;
  desc: BiText;
  color: string;
  qiUse?: number;
  staminaUse?: number;
}

export interface EquipDef {
  id: string;
  slot: EquipSlot;
  tier: 0 | 1 | 2 | 3;
  realmReq: number;
  name: BiText;
  desc: BiText;
  qiBonus: number;
  gatherBonus: number;
  maxStaminaBonus: number;
  speedBonus: number;
}

export interface RecipeDef {
  id: string;
  tab: 'alchemy' | 'forge';
  resultType: 'item' | 'equip';
  resultId: string;
  resultQty: number;
  realmReq: number;
  stoneCost: number;
  ingredients: Array<{ itemId: string; qty: number }>;
  desc: BiText;
}

export type QuestActionKey =
  | 'tend_seed'
  | 'gather_any'
  | 'craft_pill'
  | 'use_pill'
  | 'craft_equip'
  | 'equip_any'
  | 'reach_realm_1'
  | 'visit_van_moc'
  | 'daily_fish'
  | 'daily_tea'
  | 'daily_gather';

export interface QuestDef {
  id: string;
  category: 'main' | 'daily';
  title: BiText;
  desc: BiText;
  action: QuestActionKey;
  target: number;
  rewardQi: number;
  rewardStones: number;
  rewardItem?: { itemId: string; qty: number };
}

export interface RpgState {
  regionId: RegionId;
  inventory: Record<string, number>;
  ownedEquips: string[];
  equipped: Partial<Record<EquipSlot, string>>;
  questProgress: Record<string, number>;
  claimedQuests: string[];
}

export const TIER_NAMES: Record<0 | 1 | 2 | 3, BiText> = {
  0: { vi: 'Phàm Phẩm', en: 'Mortal Tier' },
  1: { vi: 'Linh Phẩm', en: 'Spirit Tier' },
  2: { vi: 'Huyền Phẩm', en: 'Mystic Tier' },
  3: { vi: 'Tiên Phẩm', en: 'Immortal Tier' },
};

export const SLOT_NAMES: Record<EquipSlot, BiText> = {
  weapon: { vi: 'Pháp Khí', en: 'Spirit Arm' },
  robe: { vi: 'Đạo Bào', en: 'Dao Robe' },
  jade: { vi: 'Ngọc Bội', en: 'Jade Pendant' },
  boots: { vi: 'Hài Khinh Công', en: 'Wind Boots' },
};

export const WORLD_REGIONS: RegionDef[] = [
  {
    id: 'thanh_khe_thon',
    name: { vi: 'Thanh Khê Thôn', en: 'Thanh Khê Village' },
    realmReq: 0,
    playable: true,
    mapPin: { xPct: 24.0, yPct: 58.0 },
    mapArt: './art/m5_map_thanh_khe.jpg',
    desc: {
      vi: 'Sơn thôn yên bình bên dòng suối ngọc — nơi khởi đầu tiên duyên và rèn nền tảng tu đạo.',
      en: 'Peaceful mountain village beside the jade stream — where your immortal path begins.',
    },
    activities: {
      vi: 'Hạt Giống Kỳ Lạ · Câu Cá · Y Quán · Trà Quán · Phường Thị · Cổ Trận Bí Cảnh',
      en: 'Mysterious Seed · Fishing · Apothecary · Tea House · Market · Secret Array',
    },
  },
  {
    id: 'van_moc_son_coc',
    name: { vi: 'Vân Mộc Sơn Cốc', en: 'Cloudwood Spirit Valley' },
    realmReq: 1,
    playable: true,
    mapPin: { xPct: 48.0, yPct: 45.0 },
    mapArt: './art/m5_map_van_moc.jpg',
    desc: {
      vi: 'Thung lũng mây phủ giàu linh thảo quý, quặng Bích Ngọc và Tụ Linh Trận cổ ngàn năm.',
      en: 'Misty spirit valley rich in purple ginseng, jade crystal ore, and an ancient Qi array.',
    },
    activities: {
      vi: 'Hái Tử Kim Sâm · Khai Khoáng Bích Ngọc · Tụ Linh Trận · Bãi Thí Luyện',
      en: 'Purple Ginseng · Crystal Mining · Spirit Array · Martial Trial',
    },
  },
  {
    id: 'huyen_ngoc_thuy_cac',
    name: { vi: 'Huyền Ngọc Thủy Các', en: 'Mystic Jade Pavilions' },
    realmReq: 2,
    playable: false,
    mapPin: { xPct: 62.0, yPct: 66.0 },
    desc: {
      vi: 'Hồ sen ngọc bích mờ sương với thủy các nổi, Trân Bảo Các và bí cảnh Trúc Cơ (sắp mở).',
      en: 'Misty jade lotus lake with floating water pavilions & Foundation trials (coming soon).',
    },
    activities: {
      vi: 'Tầm Bảo Hồ Sen · Linh Ngư Quý · Trân Bảo Các · Thí Luyện Trúc Cơ',
      en: 'Lotus Treasure · Rare Koi · Pavilion Market · Foundation Trial',
    },
  },
  {
    id: 'linh_tieu_tien_son',
    name: { vi: 'Linh Tiêu Tiên Sơn', en: 'Cloudspire Immortal Peak' },
    realmReq: 3,
    playable: false,
    mapPin: { xPct: 74.0, yPct: 30.0 },
    desc: {
      vi: 'Đỉnh tiên sơn vươn trên biển mây hoàng hôn — thánh địa tông môn Kim Đan (sắp mở v2.0).',
      en: 'Towering golden peak above the clouds — Golden Core sect sanctuary (coming v2.0).',
    },
    activities: {
      vi: 'Luyện Đan Đỉnh Cấp · Đúc Pháp Bảo · Luận Đạo Tông Môn · Bí Cảnh Kim Đan',
      en: 'Grand Alchemy · Artifact Forging · Sect Debates · Golden Core Realm',
    },
  },
];

export const ITEMS: Record<string, ItemDef> = {
  thanh_tam_thao: {
    id: 'thanh_tam_thao',
    name: { vi: 'Thanh Tâm Thảo', en: 'Clear-Heart Herb' },
    kind: 'material',
    tier: 0,
    color: '#4eb882',
    desc: { vi: 'Thảo mộc dịu mát mọc ven sân nhà và Y Quán.', en: 'Soothing spirit herb growing around village gardens.' },
  },
  truc_thanh_tam: {
    id: 'truc_thanh_tam',
    name: { vi: 'Trúc Thanh Tâm', en: 'Jade Heart Bamboo' },
    kind: 'material',
    tier: 0,
    color: '#3f9968',
    desc: { vi: 'Đốt trúc xanh bền chắc dùng chế tạo pháp khí sơ cấp.', en: 'Resilient emerald bamboo for crafting mortal-tier gear.' },
  },
  ca_chep_suoi: {
    id: 'ca_chep_suoi',
    name: { vi: 'Cá Chép Suối', en: 'Stream Koi' },
    kind: 'material',
    tier: 0,
    color: '#e58e4a',
    desc: { vi: 'Cá suối tươi ngon câu tại bến Thanh Khê, bổ nguyên khí.', en: 'Fresh stream koi caught at the pier, rich in vitality.' },
  },
  da_linh_thach: {
    id: 'da_linh_thach',
    name: { vi: 'Đá Linh Thạch', en: 'Raw Spirit Ore' },
    kind: 'material',
    tier: 0,
    color: '#6bb8d9',
    desc: { vi: 'Mảnh khoáng đá chứa tia linh khí nhẹ ở chân đồi.', en: 'Faintly glowing hillside stone carrying natural Qi.' },
  },
  tu_kim_sam: {
    id: 'tu_kim_sam',
    name: { vi: 'Tử Kim Sâm', en: 'Violet Gold Ginseng' },
    kind: 'material',
    tier: 1,
    color: '#c978d8',
    desc: { vi: 'Linh dược bậc Luyện Khí mọc trên ruộng mây Vân Mộc Sơn Cốc.', en: 'Qi-tier medicinal ginseng from Cloudwood Valley terraces.' },
  },
  bich_ngoc_khoang: {
    id: 'bich_ngoc_khoang',
    name: { vi: 'Bích Ngọc Khoáng', en: 'Emerald Jade Crystal' },
    kind: 'material',
    tier: 1,
    color: '#32c99b',
    desc: { vi: 'Tinh thạch ngọc bích tinh khiết khai thác tại mỏ Vân Mộc.', en: 'Pure emerald spirit crystal mined in Cloudwood cliffs.' },
  },
  huyen_thiet: {
    id: 'huyen_thiet',
    name: { vi: 'Huyền Thiết Thô', en: 'Mystic Dark Iron' },
    kind: 'material',
    tier: 1,
    color: '#7689a3',
    desc: { vi: 'Quặng sắt đen nặng tay để rèn kiếm và pháp khí Linh Phẩm.', en: 'Dense black iron ore forged into Spirit-tier weapons.' },
  },
  tu_khi_dan: {
    id: 'tu_khi_dan',
    name: { vi: 'Tụ Khí Đan', en: 'Qi Gathering Pill' },
    kind: 'pill',
    tier: 0,
    color: '#f2c15a',
    qiUse: 28,
    desc: { vi: 'Đan dược nhập môn, dùng ngay tăng +28 Linh Khí.', en: 'Starter elixir granting +28 Spirit Qi immediately.' },
  },
  hoi_nguyen_dan: {
    id: 'hoi_nguyen_dan',
    name: { vi: 'Hồi Nguyên Đan', en: 'Vitality Pill' },
    kind: 'pill',
    tier: 0,
    color: '#52cf96',
    staminaUse: 45,
    desc: { vi: 'Phục hồi nhanh +45 Thể Lực để tiếp tục khám phá.', en: 'Restores +45 Stamina to keep exploring & gathering.' },
  },
  truc_co_dan: {
    id: 'truc_co_dan',
    name: { vi: 'Trúc Cơ Linh Đan', en: 'Foundation Elixir' },
    kind: 'pill',
    tier: 1,
    color: '#a97bf2',
    qiUse: 85,
    staminaUse: 25,
    desc: { vi: 'Linh đan thượng hạng từ Vân Mộc, dùng ngay +85 Linh Khí & +25 Thể Lực.', en: 'Refined Cloudwood pill granting +85 Spirit Qi & +25 Stamina.' },
  },
};

export const EQUIP_CATALOG: Record<string, EquipDef> = {
  // Tier 0 — Phàm Phẩm (Phàm Nhân)
  eq_quat_truc: {
    id: 'eq_quat_truc',
    slot: 'weapon',
    tier: 0,
    realmReq: 0,
    name: { vi: 'Quạt Trúc Thanh Phong', en: 'Breeze Bamboo Fan' },
    desc: { vi: 'Quạt trúc nhẹ tay giúp dẫn linh khí tự nhiên khi hoạt động.', en: 'Light bamboo fan channeling gentle natural Qi.' },
    qiBonus: 3,
    gatherBonus: 1,
    maxStaminaBonus: 0,
    speedBonus: 0,
  },
  eq_ao_son_thon: {
    id: 'eq_ao_son_thon',
    slot: 'robe',
    tier: 0,
    realmReq: 0,
    name: { vi: 'Đạo Bào Sơn Thôn', en: 'Village Dao Robe' },
    desc: { vi: 'Áo vải thêu lá trúc thoáng mát, tăng sức bền hành tẩu.', en: 'Breathable bamboo-embroidered robe boosting stamina.' },
    qiBonus: 1,
    gatherBonus: 0,
    maxStaminaBonus: 20,
    speedBonus: 0,
  },
  eq_ngoc_thanh_khe: {
    id: 'eq_ngoc_thanh_khe',
    slot: 'jade',
    tier: 0,
    realmReq: 0,
    name: { vi: 'Ngọc Bội Thanh Khê', en: 'Thanh Khê Jade Pendant' },
    desc: { vi: 'Miếng ngọc suối mát lành, tụ linh khí nhanh hơn khi tĩnh tâm.', en: 'Cool stream jade accelerating Qi intake.' },
    qiBonus: 4,
    gatherBonus: 0,
    maxStaminaBonus: 10,
    speedBonus: 0,
  },
  eq_hai_rom: {
    id: 'eq_hai_rom',
    slot: 'boots',
    tier: 0,
    realmReq: 0,
    name: { vi: 'Hài Đạp Cỏ Nhẹ Bước', en: 'Light Meadow Boots' },
    desc: { vi: 'Đôi hài dệt từ cỏ thanh tâm giúp bước chân nhẹ nhàng.', en: 'Woven herb sandals for swift footsteps.' },
    qiBonus: 0,
    gatherBonus: 0,
    maxStaminaBonus: 5,
    speedBonus: 14,
  },

  // Tier 1 — Linh Phẩm (Luyện Khí Kỳ)
  eq_kiem_thanh_suong: {
    id: 'eq_kiem_thanh_suong',
    slot: 'weapon',
    tier: 1,
    realmReq: 1,
    name: { vi: 'Thanh Sương Linh Kiếm', en: 'Azure Frost Spirit Sword' },
    desc: { vi: 'Linh kiếm rèn từ Huyền Thiết & Bích Ngọc, tăng mạnh linh khí thu nhận.', en: 'Spirit blade forged from Mystic Iron & Jade Crystal.' },
    qiBonus: 9,
    gatherBonus: 2,
    maxStaminaBonus: 0,
    speedBonus: 4,
  },
  eq_van_vu_bao: {
    id: 'eq_van_vu_bao',
    slot: 'robe',
    tier: 1,
    realmReq: 1,
    name: { vi: 'Vân Vũ Thanh Bào', en: 'Cloudmist Azure Robe' },
    desc: { vi: 'Pháp bào dệt từ sợi sương mây Vân Mộc, nâng cao thể lực tối đa.', en: 'Mist-woven robe expanding stamina capacity.' },
    qiBonus: 4,
    gatherBonus: 0,
    maxStaminaBonus: 45,
    speedBonus: 4,
  },
  eq_bich_ngoc_boi: {
    id: 'eq_bich_ngoc_boi',
    slot: 'jade',
    tier: 1,
    realmReq: 1,
    name: { vi: 'Bích Ngọc Tụ Linh Bội', en: 'Emerald Qi-Focus Pendant' },
    desc: { vi: 'Chế tác từ tinh thể Bích Ngọc, cộng hưởng mạnh với Tụ Linh Trận.', en: 'Carved jade crystal resonating with spirit arrays.' },
    qiBonus: 11,
    gatherBonus: 1,
    maxStaminaBonus: 15,
    speedBonus: 0,
  },
  eq_hai_dap_truc: {
    id: 'eq_hai_dap_truc',
    slot: 'boots',
    tier: 1,
    realmReq: 1,
    name: { vi: 'Hài Đạp Trúc Vân Mộc', en: 'Cloudwood Bamboo Boots' },
    desc: { vi: 'Bước nhẹ như gió lướt qua đỉnh trúc, tăng mạnh tốc độ di chuyển.', en: 'Swift wind-step boots for rapid exploration.' },
    qiBonus: 2,
    gatherBonus: 0,
    maxStaminaBonus: 15,
    speedBonus: 26,
  },
};

export const RECIPES: RecipeDef[] = [
  // Alchemy (Luyện Đan)
  {
    id: 'rec_tu_khi_dan',
    tab: 'alchemy',
    resultType: 'item',
    resultId: 'tu_khi_dan',
    resultQty: 1,
    realmReq: 0,
    stoneCost: 4,
    ingredients: [
      { itemId: 'thanh_tam_thao', qty: 2 },
      { itemId: 'da_linh_thach', qty: 1 },
    ],
    desc: { vi: 'Luyện từ Thanh Tâm Thảo & Đá Linh Thạch (+28 Linh Khí).', en: 'Brewed from Clear-Heart Herb & Spirit Ore (+28 Qi).' },
  },
  {
    id: 'rec_hoi_nguyen_dan',
    tab: 'alchemy',
    resultType: 'item',
    resultId: 'hoi_nguyen_dan',
    resultQty: 1,
    realmReq: 0,
    stoneCost: 3,
    ingredients: [
      { itemId: 'thanh_tam_thao', qty: 1 },
      { itemId: 'ca_chep_suoi', qty: 1 },
    ],
    desc: { vi: 'Đan dược thanh nhiệt hồi nhanh +45 Thể Lực.', en: 'Restorative pill recovering +45 Stamina.' },
  },
  {
    id: 'rec_truc_co_dan',
    tab: 'alchemy',
    resultType: 'item',
    resultId: 'truc_co_dan',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 12,
    ingredients: [
      { itemId: 'tu_kim_sam', qty: 2 },
      { itemId: 'bich_ngoc_khoang', qty: 1 },
    ],
    desc: { vi: 'Linh đan thượng hạng từ Vân Mộc (+85 Linh Khí & +25 Thể Lực).', en: 'Refined Cloudwood elixir (+85 Qi & +25 Stamina).' },
  },

  // Forge (Luyện Khí — Trang Bị Theo Cảnh Giới)
  {
    id: 'rec_quat_truc',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_quat_truc',
    resultQty: 1,
    realmReq: 0,
    stoneCost: 6,
    ingredients: [
      { itemId: 'truc_thanh_tam', qty: 2 },
      { itemId: 'thanh_tam_thao', qty: 1 },
    ],
    desc: { vi: 'Pháp khí Phàm Phẩm: +3 Linh Khí, +1 Thu thập.', en: 'Mortal Arm: +3 Qi gain, +1 Gather yield.' },
  },
  {
    id: 'rec_ao_son_thon',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_ao_son_thon',
    resultQty: 1,
    realmReq: 0,
    stoneCost: 6,
    ingredients: [
      { itemId: 'thanh_tam_thao', qty: 2 },
      { itemId: 'truc_thanh_tam', qty: 1 },
    ],
    desc: { vi: 'Đạo bào Phàm Phẩm: +20 Thể Lực tối đa, +1 Linh Khí.', en: 'Mortal Robe: +20 Max Stamina, +1 Qi gain.' },
  },
  {
    id: 'rec_ngoc_thanh_khe',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_ngoc_thanh_khe',
    resultQty: 1,
    realmReq: 0,
    stoneCost: 8,
    ingredients: [
      { itemId: 'da_linh_thach', qty: 2 },
      { itemId: 'ca_chep_suoi', qty: 1 },
    ],
    desc: { vi: 'Ngọc bội Phàm Phẩm: +4 Linh Khí, +10 Thể Lực.', en: 'Mortal Jade: +4 Qi gain, +10 Max Stamina.' },
  },
  {
    id: 'rec_hai_rom',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_hai_rom',
    resultQty: 1,
    realmReq: 0,
    stoneCost: 5,
    ingredients: [
      { itemId: 'truc_thanh_tam', qty: 1 },
      { itemId: 'thanh_tam_thao', qty: 2 },
    ],
    desc: { vi: 'Hài Phàm Phẩm: +14% Tốc độ di chuyển.', en: 'Mortal Boots: +14% Movement Speed.' },
  },
  {
    id: 'rec_kiem_thanh_suong',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_kiem_thanh_suong',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 18,
    ingredients: [
      { itemId: 'huyen_thiet', qty: 2 },
      { itemId: 'bich_ngoc_khoang', qty: 2 },
    ],
    desc: { vi: 'Pháp khí Linh Phẩm: +9 Linh Khí, +2 Thu thập, +4% Tốc độ.', en: 'Spirit Arm: +9 Qi, +2 Gather yield, +4% Speed.' },
  },
  {
    id: 'rec_van_vu_bao',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_van_vu_bao',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 16,
    ingredients: [
      { itemId: 'tu_kim_sam', qty: 2 },
      { itemId: 'bich_ngoc_khoang', qty: 1 },
    ],
    desc: { vi: 'Đạo bào Linh Phẩm: +45 Thể Lực tối đa, +4 Linh Khí.', en: 'Spirit Robe: +45 Max Stamina, +4 Qi gain.' },
  },
  {
    id: 'rec_bich_ngoc_boi',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_bich_ngoc_boi',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 18,
    ingredients: [
      { itemId: 'bich_ngoc_khoang', qty: 3 },
      { itemId: 'tu_kim_sam', qty: 1 },
    ],
    desc: { vi: 'Ngọc bội Linh Phẩm: +11 Linh Khí, +1 Thu thập.', en: 'Spirit Jade: +11 Qi gain, +1 Gather yield.' },
  },
  {
    id: 'rec_hai_dap_truc',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_hai_dap_truc',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 14,
    ingredients: [
      { itemId: 'truc_thanh_tam', qty: 3 },
      { itemId: 'huyen_thiet', qty: 1 },
    ],
    desc: { vi: 'Hài Linh Phẩm: +26% Tốc độ di chuyển, +15 Thể Lực.', en: 'Spirit Boots: +26% Speed, +15 Max Stamina.' },
  },
];

export const QUESTS: QuestDef[] = [
  {
    id: 'q_main_1',
    category: 'main',
    title: { vi: 'Khởi Đầu Tiên Duyên', en: 'Awakening the Seed' },
    desc: { vi: 'Tưới linh khí cho Hạt Giống Kỳ Lạ tại Sân Nhà 1 lần.', en: 'Infuse Spirit Qi into the Mysterious Seed at Home Courtyard.' },
    action: 'tend_seed',
    target: 1,
    rewardQi: 15,
    rewardStones: 8,
    rewardItem: { itemId: 'thanh_tam_thao', qty: 2 },
  },
  {
    id: 'q_main_2',
    category: 'main',
    title: { vi: 'Thu Thập Linh Thảo', en: 'Gather Mountain Herbs' },
    desc: { vi: 'Thu thập nguyên liệu trên bản đồ Thanh Khê Thôn 3 lần.', en: 'Harvest natural resources around Thanh Khê Village 3 times.' },
    action: 'gather_any',
    target: 3,
    rewardQi: 20,
    rewardStones: 10,
    rewardItem: { itemId: 'da_linh_thach', qty: 2 },
  },
  {
    id: 'q_main_3',
    category: 'main',
    title: { vi: 'Luyện Đan Sơ Nhập', en: 'First Elixir Brew' },
    desc: { vi: 'Mở Chế Tạo để luyện 1 viên đan dược bất kỳ.', en: 'Open Crafting and brew any 1 elixir pill.' },
    action: 'craft_pill',
    target: 1,
    rewardQi: 25,
    rewardStones: 10,
    rewardItem: { itemId: 'truc_thanh_tam', qty: 2 },
  },
  {
    id: 'q_main_4',
    category: 'main',
    title: { vi: 'Rèn Trang Bị Đầu Tiên', en: 'Forge Mortal Gear' },
    desc: { vi: 'Rèn 1 món trang bị Phàm Phẩm và mặc lên nhân vật.', en: 'Forge 1 Mortal-tier equipment piece and equip it.' },
    action: 'equip_any',
    target: 1,
    rewardQi: 35,
    rewardStones: 15,
  },
  {
    id: 'q_main_5',
    category: 'main',
    title: { vi: 'Đột Phá Luyện Khí Kỳ', en: 'Breakthrough: Qi Condensation' },
    desc: { vi: 'Tu luyện đạt cảnh giới Luyện Khí Kỳ để mở Truyền Tống Trận.', en: 'Reach Qi Condensation realm to unlock the Teleportation Array.' },
    action: 'reach_realm_1',
    target: 1,
    rewardQi: 40,
    rewardStones: 25,
    rewardItem: { itemId: 'tu_khi_dan', qty: 2 },
  },
  {
    id: 'q_main_6',
    category: 'main',
    title: { vi: 'Thám Hiểm Vân Mộc Sơn Cốc', en: 'Explore Cloudwood Valley' },
    desc: { vi: 'Kích hoạt Truyền Tống Trận để dịch chuyển tới Vân Mộc Sơn Cốc.', en: 'Activate the Teleportation Array and travel to Cloudwood Valley.' },
    action: 'visit_van_moc',
    target: 1,
    rewardQi: 60,
    rewardStones: 30,
    rewardItem: { itemId: 'bich_ngoc_khoang', qty: 2 },
  },
  // Daily repeatable village errands
  {
    id: 'q_daily_fish',
    category: 'daily',
    title: { vi: 'Thả Câu Tĩnh Tâm', en: 'Riverside Fishing' },
    desc: { vi: 'Câu cá tại Bến Câu Bờ Suối 2 lần.', en: 'Cast a fishing line at the Riverside Pier 2 times.' },
    action: 'daily_fish',
    target: 2,
    rewardQi: 18,
    rewardStones: 8,
    rewardItem: { itemId: 'ca_chep_suoi', qty: 2 },
  },
  {
    id: 'q_daily_tea',
    category: 'daily',
    title: { vi: 'Thưởng Trà Đàm Đạo', en: 'Lotus Tea & Go' },
    desc: { vi: 'Ghé Trà Quán Ven Đường uống trà 1 lần.', en: 'Visit the Roadside Tea Pavilion once.' },
    action: 'daily_tea',
    target: 1,
    rewardQi: 15,
    rewardStones: 6,
  },
  {
    id: 'q_daily_gather',
    category: 'daily',
    title: { vi: 'Tích Trữ Nguyên Liệu', en: 'Stockpile Materials' },
    desc: { vi: 'Thu thập 5 lượt nguyên liệu ở bất kỳ vùng đất nào.', en: 'Gather 5 resources across any unlocked region.' },
    action: 'daily_gather',
    target: 5,
    rewardQi: 24,
    rewardStones: 12,
  },
];

export function createDefaultRpgState(): RpgState {
  return {
    regionId: 'thanh_khe_thon',
    inventory: {
      thanh_tam_thao: 1,
      truc_thanh_tam: 1,
    },
    ownedEquips: [],
    equipped: {},
    questProgress: {},
    claimedQuests: [],
  };
}

export function ensureRpgState(raw?: Partial<RpgState>): RpgState {
  const base = createDefaultRpgState();
  if (!raw) return base;
  return {
    regionId: raw.regionId || base.regionId,
    inventory: { ...(raw.inventory || base.inventory) },
    ownedEquips: Array.isArray(raw.ownedEquips) ? [...raw.ownedEquips] : [],
    equipped: { ...(raw.equipped || {}) },
    questProgress: { ...(raw.questProgress || {}) },
    claimedQuests: Array.isArray(raw.claimedQuests) ? [...raw.claimedQuests] : [],
  };
}

export interface HeroGearBonuses {
  qiBonus: number;
  gatherBonus: number;
  maxStaminaBonus: number;
  speedBonus: number;
}

export function computeGearBonuses(rpg: RpgState): HeroGearBonuses {
  const totals: HeroGearBonuses = { qiBonus: 0, gatherBonus: 0, maxStaminaBonus: 0, speedBonus: 0 };
  (Object.keys(rpg.equipped) as EquipSlot[]).forEach((slot) => {
    const eqId = rpg.equipped[slot];
    if (!eqId) return;
    const def = EQUIP_CATALOG[eqId];
    if (!def) return;
    totals.qiBonus += def.qiBonus;
    totals.gatherBonus += def.gatherBonus;
    totals.maxStaminaBonus += def.maxStaminaBonus;
    totals.speedBonus += def.speedBonus;
  });
  return totals;
}

export function getActiveTrackedQuest(rpg: RpgState): QuestDef | null {
  for (const q of QUESTS) {
    if (q.category === 'main' && !rpg.claimedQuests.includes(q.id)) {
      return q;
    }
  }
  for (const q of QUESTS) {
    if (!rpg.claimedQuests.includes(q.id)) {
      return q;
    }
  }
  return null;
}

export function countClaimableQuests(rpg: RpgState): number {
  let n = 0;
  for (const q of QUESTS) {
    if (rpg.claimedQuests.includes(q.id)) continue;
    if ((rpg.questProgress[q.id] || 0) >= q.target) n++;
  }
  return n;
}
