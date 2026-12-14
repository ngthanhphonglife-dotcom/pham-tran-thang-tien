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
  hpUse?: number;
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
  atkBonus?: number;
  maxHpBonus?: number;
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

export type CompanionId = 'tieu_hac_tien' | 'bach_linh_ho' | 'bic_moc_tinh';

export interface ManualDef {
  id: string;
  name: BiText;
  desc: BiText;
  maxLevel: number;
  baseStoneCost: number;
  baseQiCost: number;
  atkPerLv: number;
  hpPerLv: number;
  staminaPerLv: number;
  qiPerLv: number;
  speedPerLv: number;
  cdReducePerLv: number;
}

export interface CompanionDef {
  id: CompanionId;
  name: BiText;
  role: BiText;
  desc: BiText;
  color: string;
  sprite: string;
  unlockStones: number;
  unlockItem?: { itemId: string; qty: number };
  orbMagnetBase: number;
  passiveAtk: number;
  passiveQi: number;
  passiveHealPerSec: number;
}

export interface MarketOfferDef {
  id: string;
  itemId: string;
  qty: number;
  priceStones: number;
  minRegion?: RegionId;
}

export interface SeedTierDef {
  tier: 1 | 2 | 3;
  name: BiText;
  qiGain: number;
  drops: Array<{ itemId: string; qty: number }>;
  upgradeStoneCost?: number;
  upgradeItem?: { itemId: string; qty: number };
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
  | 'visit_huyen_ngoc'
  | 'visit_linh_tieu'
  | 'visit_elder'
  | 'defeat_beasts'
  | 'defeat_boss'
  | 'defeat_water_boss'
  | 'defeat_sword_boss'
  | 'market_trade'
  | 'daily_spar'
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
  equipLevels: Record<string, number>;
  questProgress: Record<string, number>;
  claimedQuests: string[];
  manuals: Record<string, number>;
  activeCompanion: CompanionId;
  ownedCompanions: CompanionId[];
  companionLevels: Record<string, number>;
  seedTier: 1 | 2 | 3;
  towerBestFloor: number;
  towerClaimedFloors: number[];
  lastActiveTs: number;
  activeTitleId: string;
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
      vi: 'Linh Điền Hạt Giống · Câu Cá · Y Quán · Phường Thị Giao Thương · Mộc Nhân · Cổ Trận',
      en: 'Spirit Seed Garden · Fishing · Apothecary · Trade Market · Dummy · Secret Array',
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
      vi: 'Thung lũng mây phủ giàu linh thảo quý, quặng Bích Ngọc, Yêu Thú và Boss Vân Mộc Yêu Vương.',
      en: 'Misty spirit valley rich in purple ginseng, jade crystal ore, Spirit Beasts & Treant Boss.',
    },
    activities: {
      vi: 'Tử Kim Sâm · Bích Ngọc · Săn Yêu Thú · Boss Vân Mộc Yêu Vương',
      en: 'Purple Ginseng · Jade Ore · Beast Hunting · Treant King Boss',
    },
  },
  {
    id: 'huyen_ngoc_thuy_cac',
    name: { vi: 'Huyền Ngọc Thủy Các', en: 'Mystic Jade Pavilions' },
    realmReq: 2,
    playable: true,
    mapPin: { xPct: 62.0, yPct: 66.0 },
    mapArt: './art/m5_map_van_moc.jpg',
    desc: {
      vi: 'Hồ sen ngọc bích mờ sương với Thủy Các Nổi, Trân Bảo Các giao thương, Linh Ngư Quý và Boss Huyền Thủy Giao Vương!',
      en: 'Misty jade lotus lake with Floating Pavilions, Trade Emporium, Jade Koi & Flood-Dragon Boss!',
    },
    activities: {
      vi: 'Câu Linh Ngư Ngọc · Trân Bảo Các · Bạch Liên & Hàn Ngọc · Boss Giao Vương',
      en: 'Jade Koi Pier · Emporium Trade · White Lotus & Frost Jade · Water Boss',
    },
  },
  {
    id: 'linh_tieu_tien_son',
    name: { vi: 'Linh Tiêu Tiên Sơn', en: 'Cloudspire Immortal Peak' },
    realmReq: 4,
    playable: true,
    mapPin: { xPct: 74.0, yPct: 30.0 },
    mapArt: './art/m5_map_van_moc.jpg',
    desc: {
      vi: 'Đỉnh tiên sơn vươn trên biển mây hoàng hôn — thánh địa Đại Điện Kim Đan Tông, bái kiến Trưởng Lão & khiêu chiến Kim Đan Kiếm Tôn!',
      en: 'Towering golden peak above the clouds — Golden Core Grand Hall, Sect Elders & Sword Sovereign Boss!',
    },
    activities: {
      vi: 'Sơn Môn & Đại Điện · Trưởng Lão & Đan Sư · Kim Dương Linh Chi · Boss Kiếm Tôn',
      en: 'Sect Gate & Hall · Grand Elder & Alchemist · Golden Lingzhi · Sword Sovereign Boss',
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
  yeu_dan_so_cap: {
    id: 'yeu_dan_so_cap',
    name: { vi: 'Yêu Đan Sơ Cấp', en: 'Spirit Beast Core' },
    kind: 'material',
    tier: 1,
    color: '#f26a4b',
    desc: { vi: 'Nội đan kết tinh từ yêu thú Vân Mộc Sơn Cốc — nguyên liệu cốt lõi rèn đồ Trúc Cơ.', en: 'Condensed core dropped by Cloudwood Spirit Beasts — key to forging Foundation gear.' },
  },
  moc_linh_hach: {
    id: 'moc_linh_hach',
    name: { vi: 'Mộc Linh Hạch', en: 'Ancient Wood Heart' },
    kind: 'material',
    tier: 2,
    color: '#4cf2b8',
    desc: { vi: 'Linh hạch quý hiếm từ Thủ Lĩnh Vân Mộc Yêu Vương, ẩn chứa sinh cơ và kiếm ý Trúc Cơ.', en: 'Rare spirit heart dropped by the Cloudwood Treant King, brimming with Foundation power.' },
  },
  cuu_chuyen_hoi_huyet: {
    id: 'cuu_chuyen_hoi_huyet',
    name: { vi: 'Hồi Huyết Linh Đan', en: 'Crimson Recovery Pill' },
    kind: 'pill',
    tier: 1,
    color: '#e85a5a',
    hpUse: 85,
    staminaUse: 25,
    desc: { vi: 'Luyện từ Yêu Đan & Tử Kim Sâm, phục hồi ngay +85 Khí Huyết & +25 Thể Lực.', en: 'Brewed from Beast Core & Ginseng, restoring +85 Vitality & +25 Stamina.' },
  },
  bach_lien_ngoc: {
    id: 'bach_lien_ngoc',
    name: { vi: 'Bạch Liên Ngọc', en: 'Jade White Lotus' },
    kind: 'material',
    tier: 2,
    color: '#f5a9ca',
    desc: { vi: 'Linh hoa quý mọc giữa Hồ Sen Huyền Ngọc Thủy Các, hương thanh tịnh trợ đột phá Trúc Cơ.', en: 'Pure white spirit lotus from Mystic Jade Pavilions, ideal for Foundation & Immortal crafting.' },
  },
  han_ngoc_tinh: {
    id: 'han_ngoc_tinh',
    name: { vi: 'Hàn Ngọc Tinh', en: 'Frost Jade Essence' },
    kind: 'material',
    tier: 2,
    color: '#66e8ff',
    desc: { vi: 'Tinh thể hàn ngọc tinh khiết kết tụ quanh Thủy Các, dùng đúc Pháp Khí Tiên Phẩm.', en: 'Crystalline frost-jade essence forged into Immortal-tier artifacts.' },
  },
  linh_ngu_ngoc: {
    id: 'linh_ngu_ngoc',
    name: { vi: 'Linh Ngư Ngọc', en: 'Jade Spirit Koi' },
    kind: 'material',
    tier: 2,
    color: '#ffd26b',
    desc: { vi: 'Cá linh vảy bạc câu tại Thủy Các Nổi — bán rất được giá tại Trân Bảo Các!', en: 'Rare silver-scaled Spirit Koi from the Floating Pavilion — fetches high Spirit Stones!' },
  },
  giao_long_noi_dan: {
    id: 'giao_long_noi_dan',
    name: { vi: 'Giao Long Nội Đan', en: 'Flood-Dragon Core' },
    kind: 'material',
    tier: 3,
    color: '#46c8ff',
    desc: { vi: 'Nội đan ngàn năm từ Boss Huyền Thủy Giao Vương — báu vật rèn đồ Tiên Phẩm!', en: 'Millennium core dropped by the Mystic Flood-Dragon King — forges Immortal-tier gear!' },
  },
  linh_thu_dan: {
    id: 'linh_thu_dan',
    name: { vi: 'Linh Thú Dưỡng Nguyên Đan', en: 'Spirit Pet Treat' },
    kind: 'material',
    tier: 1,
    color: '#f7b85c',
    desc: { vi: 'Đan hoàn thơm ngọt dùng bồi dưỡng & tăng cấp Linh Thú Đồng Hành.', en: 'Nourishing spirit biscuit used to level up your Spirit Companion.' },
  },
  huyen_thuy_kim_dan: {
    id: 'huyen_thuy_kim_dan',
    name: { vi: 'Huyền Thủy Kim Đan', en: 'Mystic Golden Elixir' },
    kind: 'pill',
    tier: 3,
    color: '#64d8ff',
    qiUse: 190,
    hpUse: 110,
    staminaUse: 45,
    desc: { vi: 'Tiên đan thượng phẩm từ Bạch Liên Ngọc & Hàn Ngọc: +190 Linh Khí, +110 Khí Huyết, +45 Thể Lực.', en: 'Immortal pill brewed from Lotus & Frost Jade: +190 Qi, +110 HP, +45 Stamina.' },
  },
  kim_duong_linh_chi: {
    id: 'kim_duong_linh_chi',
    name: { vi: 'Kim Dương Linh Chi', en: 'Golden-Sun Lingzhi' },
    kind: 'material',
    tier: 3,
    color: '#ffd25a',
    desc: { vi: 'Linh chi vàng rực trên biển mây Linh Tiêu Tiên Sơn — tinh hoa luyện Kim Đan.', en: 'Radiant golden lingzhi harvested atop Cloudspire Peak.' },
  },
  thien_loi_tinh: {
    id: 'thien_loi_tinh',
    name: { vi: 'Thiên Lôi Tinh', en: 'Celestial Thunder Crystal' },
    kind: 'material',
    tier: 3,
    color: '#7ef7ff',
    desc: { vi: 'Tinh thạch kết tụ từ thiên lôi trên Kiếm Đỉnh, dùng rèn pháp bảo Kim Đan.', en: 'Crystallized heavenly lightning used to forge Golden Core artifacts.' },
  },
  kim_dan_kiem_tam: {
    id: 'kim_dan_kiem_tam',
    name: { vi: 'Kim Đan Kiếm Tâm', en: 'Golden Core Sword Heart' },
    kind: 'material',
    tier: 3,
    color: '#ffdf6b',
    desc: { vi: 'Kiếm ý kết tinh của Boss Kim Đan Kiếm Tôn — báu vật tối thượng của Linh Tiêu Tông!', en: 'Crystallized sword-intent from the Golden Core Sovereign — ultimate sect relic!' },
  },
  kim_dan_dai_hoan: {
    id: 'kim_dan_dai_hoan',
    name: { vi: 'Kim Đan Đại Hoàn Đan', en: 'Golden Core Grand Elixir' },
    kind: 'pill',
    tier: 3,
    color: '#ffe066',
    qiUse: 360,
    hpUse: 180,
    staminaUse: 60,
    desc: { vi: 'Tiên đan đỉnh cấp Linh Tiêu Tông: +360 Linh Khí, +180 Khí Huyết, +60 Thể Lực.', en: 'Supreme Cloudspire elixir: +360 Qi, +180 HP, +60 Stamina.' },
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
    desc: { vi: 'Quạt trúc nhẹ tay giúp dẫn linh khí tự nhiên & tăng +6 Sức Công.', en: 'Light bamboo fan channeling natural Qi & +6 ATK.' },
    qiBonus: 3,
    gatherBonus: 1,
    maxStaminaBonus: 0,
    speedBonus: 0,
    atkBonus: 6,
    maxHpBonus: 0,
  },
  eq_ao_son_thon: {
    id: 'eq_ao_son_thon',
    slot: 'robe',
    tier: 0,
    realmReq: 0,
    name: { vi: 'Đạo Bào Sơn Thôn', en: 'Village Dao Robe' },
    desc: { vi: 'Áo vải thêu lá trúc thoáng mát, tăng +25 Khí Huyết & +20 Thể Lực.', en: 'Breathable bamboo-embroidered robe boosting +25 HP & +20 Stamina.' },
    qiBonus: 1,
    gatherBonus: 0,
    maxStaminaBonus: 20,
    speedBonus: 0,
    atkBonus: 0,
    maxHpBonus: 25,
  },
  eq_ngoc_thanh_khe: {
    id: 'eq_ngoc_thanh_khe',
    slot: 'jade',
    tier: 0,
    realmReq: 0,
    name: { vi: 'Ngọc Bội Thanh Khê', en: 'Thanh Khê Jade Pendant' },
    desc: { vi: 'Miếng ngọc suối mát lành, tụ linh khí nhanh hơn & +3 Sức Công.', en: 'Cool stream jade accelerating Qi intake & +3 ATK.' },
    qiBonus: 4,
    gatherBonus: 0,
    maxStaminaBonus: 10,
    speedBonus: 0,
    atkBonus: 3,
    maxHpBonus: 10,
  },
  eq_hai_rom: {
    id: 'eq_hai_rom',
    slot: 'boots',
    tier: 0,
    realmReq: 0,
    name: { vi: 'Hài Đạp Cỏ Nhẹ Bước', en: 'Light Meadow Boots' },
    desc: { vi: 'Đôi hài dệt từ cỏ thanh tâm giúp bước chân nhẹ nhàng né chiêu.', en: 'Woven herb sandals for swift footsteps and dodging.' },
    qiBonus: 0,
    gatherBonus: 0,
    maxStaminaBonus: 5,
    speedBonus: 14,
    atkBonus: 0,
    maxHpBonus: 10,
  },

  // Tier 1 — Linh Phẩm (Luyện Khí Kỳ)
  eq_kiem_thanh_suong: {
    id: 'eq_kiem_thanh_suong',
    slot: 'weapon',
    tier: 1,
    realmReq: 1,
    name: { vi: 'Thanh Sương Linh Kiếm', en: 'Azure Frost Spirit Sword' },
    desc: { vi: 'Linh kiếm rèn từ Huyền Thiết & Bích Ngọc, +15 Sức Công & +9 Linh Khí.', en: 'Spirit blade forged from Mystic Iron & Jade Crystal (+15 ATK, +9 Qi).' },
    qiBonus: 9,
    gatherBonus: 2,
    maxStaminaBonus: 0,
    speedBonus: 4,
    atkBonus: 15,
    maxHpBonus: 0,
  },
  eq_van_vu_bao: {
    id: 'eq_van_vu_bao',
    slot: 'robe',
    tier: 1,
    realmReq: 1,
    name: { vi: 'Vân Vũ Thanh Bào', en: 'Cloudmist Azure Robe' },
    desc: { vi: 'Pháp bào dệt từ sợi sương mây Vân Mộc, +55 Khí Huyết & +45 Thể Lực.', en: 'Mist-woven robe expanding +55 Max HP & +45 Stamina.' },
    qiBonus: 4,
    gatherBonus: 0,
    maxStaminaBonus: 45,
    speedBonus: 4,
    atkBonus: 2,
    maxHpBonus: 55,
  },
  eq_bich_ngoc_boi: {
    id: 'eq_bich_ngoc_boi',
    slot: 'jade',
    tier: 1,
    realmReq: 1,
    name: { vi: 'Bích Ngọc Tụ Linh Bội', en: 'Emerald Qi-Focus Pendant' },
    desc: { vi: 'Chế tác từ tinh thể Bích Ngọc, +8 Sức Công & +11 Linh Khí.', en: 'Carved jade crystal resonating with arrays (+8 ATK, +11 Qi).' },
    qiBonus: 11,
    gatherBonus: 1,
    maxStaminaBonus: 15,
    speedBonus: 0,
    atkBonus: 8,
    maxHpBonus: 20,
  },
  eq_hai_dap_truc: {
    id: 'eq_hai_dap_truc',
    slot: 'boots',
    tier: 1,
    realmReq: 1,
    name: { vi: 'Hài Đạp Trúc Vân Mộc', en: 'Cloudwood Bamboo Boots' },
    desc: { vi: 'Bước nhẹ như gió lướt qua đỉnh trúc, +26% Tốc độ & +20 Khí Huyết.', en: 'Swift wind-step boots for rapid combat dodging (+26% Speed, +20 HP).' },
    qiBonus: 2,
    gatherBonus: 0,
    maxStaminaBonus: 15,
    speedBonus: 26,
    atkBonus: 0,
    maxHpBonus: 20,
  },

  // Tier 2 — Huyền Phẩm (Rèn Từ Yêu Đan & Mộc Linh Hạch Trúc Cơ!)
  eq_huyen_ngoc_kiem: {
    id: 'eq_huyen_ngoc_kiem',
    slot: 'weapon',
    tier: 2,
    realmReq: 1,
    name: { vi: 'Huyền Mộc Trảm Yêu Pháp Khí', en: 'Foundation Beast-Slayer Arm' },
    desc: { vi: 'Rèn từ Yêu Đan & Mộc Linh Hạch Trúc Cơ: +28 Sức Công, +16 Linh Khí, +2 Thu thập.', en: 'Forged from Beast Cores & Ancient Wood Heart: +28 ATK, +16 Qi, +2 Yield.' },
    qiBonus: 16,
    gatherBonus: 2,
    maxStaminaBonus: 10,
    speedBonus: 6,
    atkBonus: 28,
    maxHpBonus: 25,
  },
  eq_moc_linh_giap: {
    id: 'eq_moc_linh_giap',
    slot: 'robe',
    tier: 2,
    realmReq: 1,
    name: { vi: 'Mộc Linh Hộ Tâm Pháp Bào', en: 'Woodheart Foundation Robe' },
    desc: { vi: 'Pháp bào Huyền Phẩm khắc trận bảo hộ: +105 Khí Huyết, +65 Thể Lực, +8 Linh Khí.', en: 'Mystic Foundation robe inscribed with warding runes: +105 HP, +65 Stamina, +8 Qi.' },
    qiBonus: 8,
    gatherBonus: 0,
    maxStaminaBonus: 65,
    speedBonus: 6,
    atkBonus: 6,
    maxHpBonus: 105,
  },
  eq_yeu_dan_boi: {
    id: 'eq_yeu_dan_boi',
    slot: 'jade',
    tier: 2,
    realmReq: 1,
    name: { vi: 'Yêu Đan Tụ Nguyên Ngọc Bội', en: 'Beast-Core Convergence Jade' },
    desc: { vi: 'Ngọc bội khảm Yêu Đan tinh luyện: +16 Sức Công, +18 Linh Khí, +40 Khí Huyết.', en: 'Pendant inlaid with refined Beast Core: +16 ATK, +18 Qi, +40 Max HP.' },
    qiBonus: 18,
    gatherBonus: 1,
    maxStaminaBonus: 25,
    speedBonus: 0,
    atkBonus: 16,
    maxHpBonus: 40,
  },

  // Tier 3 — Tiên Phẩm (Rèn Từ Giao Long Nội Đan & Hàn Ngọc Tinh tại Huyền Ngọc Thủy Các!)
  eq_huyen_thuy_kiem: {
    id: 'eq_huyen_thuy_kiem',
    slot: 'weapon',
    tier: 3,
    realmReq: 2,
    name: { vi: 'Huyền Thủy Giao Long Tiên Kiếm', en: 'Mystic Flood-Dragon Blade' },
    desc: { vi: 'Pháp khí Tiên Phẩm rèn từ Giao Long Nội Đan & Hàn Ngọc: +48 Sức Công, +28 Linh Khí, +45 Khí Huyết.', en: 'Immortal blade forged from Flood-Dragon Core & Frost Jade: +48 ATK, +28 Qi, +45 HP.' },
    qiBonus: 28,
    gatherBonus: 3,
    maxStaminaBonus: 20,
    speedBonus: 10,
    atkBonus: 48,
    maxHpBonus: 45,
  },
  eq_bach_lien_tien_bao: {
    id: 'eq_bach_lien_tien_bao',
    slot: 'robe',
    tier: 3,
    realmReq: 2,
    name: { vi: 'Bạch Liên Huyền Ngọc Tiên Bào', en: 'White-Lotus Immortal Robe' },
    desc: { vi: 'Tiên bào dệt từ sợi Bạch Liên Ngọc: +175 Khí Huyết, +95 Thể Lực, +14 Linh Khí, +10 Sức Công.', en: 'Woven from Jade White Lotus: +175 Max HP, +95 Stamina, +14 Qi, +10 ATK.' },
    qiBonus: 14,
    gatherBonus: 1,
    maxStaminaBonus: 95,
    speedBonus: 8,
    atkBonus: 10,
    maxHpBonus: 175,
  },
  eq_giao_long_ngoc_boi: {
    id: 'eq_giao_long_ngoc_boi',
    slot: 'jade',
    tier: 3,
    realmReq: 2,
    name: { vi: 'Giao Long Hộ Mệnh Tiên Ngọc', en: 'Dragon-Warding Immortal Jade' },
    desc: { vi: 'Tiên ngọc hộ mệnh: +28 Sức Công, +30 Linh Khí, +75 Khí Huyết, +2 Thu thập.', en: 'Immortal pendant: +28 ATK, +30 Qi, +75 Max HP, +2 Yield.' },
    qiBonus: 30,
    gatherBonus: 2,
    maxStaminaBonus: 35,
    speedBonus: 4,
    atkBonus: 28,
    maxHpBonus: 75,
  },

  // Supreme Golden Core Peak Gear (Rèn Từ Kim Đan Kiếm Tâm & Thiên Lôi Tinh tại Linh Tiêu Tiên Sơn!)
  eq_linh_tieu_tien_kiem: {
    id: 'eq_linh_tieu_tien_kiem',
    slot: 'weapon',
    tier: 3,
    realmReq: 4,
    name: { vi: 'Linh Tiêu Kim Đan Thần Kiếm', en: 'Cloudspire Golden Core Sword' },
    desc: { vi: 'Tiên kiếm tối thượng Linh Tiêu Tông: +78 Sức Công, +45 Linh Khí, +80 Khí Huyết, +3 Thu thập.', en: 'Supreme Cloudspire sword: +78 ATK, +45 Qi, +80 HP, +3 Yield.' },
    qiBonus: 45,
    gatherBonus: 3,
    maxStaminaBonus: 30,
    speedBonus: 14,
    atkBonus: 78,
    maxHpBonus: 80,
  },
  eq_kim_dan_dao_bao: {
    id: 'eq_kim_dan_dao_bao',
    slot: 'robe',
    tier: 3,
    realmReq: 4,
    name: { vi: 'Kim Đan Vân Tiêu Tiên Bào', en: 'Golden Core Cloud Robe' },
    desc: { vi: 'Tiên bào dệt từ ánh mây Kim Đan: +260 Khí Huyết, +135 Thể Lực, +22 Linh Khí, +18 Sức Công.', en: 'Golden-cloud sect robe: +260 Max HP, +135 Stamina, +22 Qi, +18 ATK.' },
    qiBonus: 22,
    gatherBonus: 1,
    maxStaminaBonus: 135,
    speedBonus: 12,
    atkBonus: 18,
    maxHpBonus: 260,
  },
  eq_van_hai_tien_hai: {
    id: 'eq_van_hai_tien_hai',
    slot: 'boots',
    tier: 3,
    realmReq: 4,
    name: { vi: 'Vân Hải Ngự Kiếm Tiên Hài', en: 'Cloudsea Immortal Boots' },
    desc: { vi: 'Đạp mây lướt gió trên đỉnh tiên sơn: +40% Tốc độ, +70 Khí Huyết, +20 Sức Công.', en: 'Walk atop golden clouds: +40% Speed, +70 HP, +20 ATK.' },
    qiBonus: 16,
    gatherBonus: 1,
    maxStaminaBonus: 40,
    speedBonus: 40,
    atkBonus: 20,
    maxHpBonus: 70,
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
    id: 'rec_hoi_huyet_dan',
    tab: 'alchemy',
    resultType: 'item',
    resultId: 'cuu_chuyen_hoi_huyet',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 8,
    ingredients: [
      { itemId: 'yeu_dan_so_cap', qty: 1 },
      { itemId: 'tu_kim_sam', qty: 1 },
    ],
    desc: { vi: 'Đan dược thực chiến từ Yêu Đan: hồi ngay +85 Khí Huyết & +25 Thể Lực.', en: 'Combat elixir from Beast Core: restores +85 HP & +25 Stamina.' },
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
      { itemId: 'yeu_dan_so_cap', qty: 1 },
    ],
    desc: { vi: 'Linh đan thượng hạng từ Vân Mộc & Yêu Đan (+85 Linh Khí & +25 Thể Lực).', en: 'Refined Cloudwood & Beast-Core elixir (+85 Qi & +25 Stamina).' },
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
    desc: { vi: 'Pháp khí Phàm Phẩm: +6 Sức Công, +3 Linh Khí, +1 Thu thập.', en: 'Mortal Arm: +6 ATK, +3 Qi gain, +1 Gather yield.' },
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
    desc: { vi: 'Đạo bào Phàm Phẩm: +25 Khí Huyết, +20 Thể Lực, +1 Linh Khí.', en: 'Mortal Robe: +25 Max HP, +20 Stamina, +1 Qi gain.' },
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
    desc: { vi: 'Ngọc bội Phàm Phẩm: +3 Sức Công, +4 Linh Khí, +10 Khí Huyết.', en: 'Mortal Jade: +3 ATK, +4 Qi gain, +10 Max HP.' },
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
    desc: { vi: 'Hài Phàm Phẩm: +14% Tốc độ di chuyển, +10 Khí Huyết.', en: 'Mortal Boots: +14% Movement Speed, +10 Max HP.' },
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
    desc: { vi: 'Pháp khí Linh Phẩm: +15 Sức Công, +9 Linh Khí, +2 Thu thập.', en: 'Spirit Arm: +15 ATK, +9 Qi, +2 Gather yield.' },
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
    desc: { vi: 'Đạo bào Linh Phẩm: +55 Khí Huyết, +45 Thể Lực, +4 Linh Khí.', en: 'Spirit Robe: +55 Max HP, +45 Stamina, +4 Qi gain.' },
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
    desc: { vi: 'Ngọc bội Linh Phẩm: +8 Sức Công, +11 Linh Khí, +20 Khí Huyết.', en: 'Spirit Jade: +8 ATK, +11 Qi gain, +20 Max HP.' },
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
    desc: { vi: 'Hài Linh Phẩm: +26% Tốc độ di chuyển, +20 Khí Huyết.', en: 'Spirit Boots: +26% Speed, +20 Max HP.' },
  },
  // Tier 2 — Huyền Phẩm (Rèn đồ Trúc Cơ từ Yêu Đan & Mộc Linh Hạch!)
  {
    id: 'rec_huyen_ngoc_kiem',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_huyen_ngoc_kiem',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 34,
    ingredients: [
      { itemId: 'yeu_dan_so_cap', qty: 3 },
      { itemId: 'moc_linh_hach', qty: 1 },
      { itemId: 'huyen_thiet', qty: 2 },
    ],
    desc: { vi: 'Pháp khí Trúc Cơ Huyền Phẩm: +28 Sức Công, +16 Linh Khí, +25 Khí Huyết.', en: 'Mystic Foundation Arm: +28 ATK, +16 Qi, +25 Max HP.' },
  },
  {
    id: 'rec_moc_linh_giap',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_moc_linh_giap',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 32,
    ingredients: [
      { itemId: 'yeu_dan_so_cap', qty: 2 },
      { itemId: 'moc_linh_hach', qty: 1 },
      { itemId: 'bich_ngoc_khoang', qty: 2 },
    ],
    desc: { vi: 'Pháp bào Trúc Cơ Huyền Phẩm: +105 Khí Huyết, +65 Thể Lực, +6 Sức Công.', en: 'Mystic Foundation Robe: +105 Max HP, +65 Stamina, +6 ATK.' },
  },
  {
    id: 'rec_yeu_dan_boi',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_yeu_dan_boi',
    resultQty: 1,
    realmReq: 1,
    stoneCost: 28,
    ingredients: [
      { itemId: 'yeu_dan_so_cap', qty: 3 },
      { itemId: 'bich_ngoc_khoang', qty: 2 },
    ],
    desc: { vi: 'Ngọc bội Trúc Cơ Huyền Phẩm: +16 Sức Công, +18 Linh Khí, +40 Khí Huyết.', en: 'Mystic Foundation Jade: +16 ATK, +18 Qi, +40 Max HP.' },
  },
  // Tier 3 — Tiên Phẩm (Huyền Ngọc Thủy Các)
  {
    id: 'rec_huyen_thuy_kim_dan',
    tab: 'alchemy',
    resultType: 'item',
    resultId: 'huyen_thuy_kim_dan',
    resultQty: 1,
    realmReq: 2,
    stoneCost: 22,
    ingredients: [
      { itemId: 'bach_lien_ngoc', qty: 2 },
      { itemId: 'han_ngoc_tinh', qty: 1 },
      { itemId: 'linh_ngu_ngoc', qty: 1 },
    ],
    desc: { vi: 'Tiên Đan Huyền Thủy: +190 Linh Khí, +110 Khí Huyết, +45 Thể Lực.', en: 'Mystic Golden Elixir: +190 Qi, +110 HP, +45 Stamina.' },
  },
  {
    id: 'rec_huyen_thuy_kiem',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_huyen_thuy_kiem',
    resultQty: 1,
    realmReq: 2,
    stoneCost: 58,
    ingredients: [
      { itemId: 'giao_long_noi_dan', qty: 1 },
      { itemId: 'han_ngoc_tinh', qty: 3 },
      { itemId: 'yeu_dan_so_cap', qty: 3 },
    ],
    desc: { vi: 'Pháp khí Tiên Phẩm: +48 Sức Công, +28 Linh Khí, +45 Khí Huyết.', en: 'Immortal Blade: +48 ATK, +28 Qi, +45 Max HP.' },
  },
  {
    id: 'rec_bach_lien_tien_bao',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_bach_lien_tien_bao',
    resultQty: 1,
    realmReq: 2,
    stoneCost: 54,
    ingredients: [
      { itemId: 'giao_long_noi_dan', qty: 1 },
      { itemId: 'bach_lien_ngoc', qty: 3 },
      { itemId: 'han_ngoc_tinh', qty: 2 },
    ],
    desc: { vi: 'Tiên bào Tiên Phẩm: +175 Khí Huyết, +95 Thể Lực, +10 Sức Công.', en: 'Immortal Robe: +175 Max HP, +95 Stamina, +10 ATK.' },
  },
  {
    id: 'rec_giao_long_ngoc_boi',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_giao_long_ngoc_boi',
    resultQty: 1,
    realmReq: 2,
    stoneCost: 48,
    ingredients: [
      { itemId: 'giao_long_noi_dan', qty: 1 },
      { itemId: 'bach_lien_ngoc', qty: 2 },
      { itemId: 'han_ngoc_tinh', qty: 2 },
    ],
    desc: { vi: 'Tiên ngọc hộ mệnh: +28 Sức Công, +30 Linh Khí, +75 Khí Huyết.', en: 'Immortal Jade: +28 ATK, +30 Qi, +75 Max HP.' },
  },
  // Linh Tiêu Tiên Sơn — Golden Core Alchemy & Supreme Forge!
  {
    id: 'rec_kim_dan_dai_hoan',
    tab: 'alchemy',
    resultType: 'item',
    resultId: 'kim_dan_dai_hoan',
    resultQty: 1,
    realmReq: 4,
    stoneCost: 34,
    ingredients: [
      { itemId: 'kim_duong_linh_chi', qty: 2 },
      { itemId: 'thien_loi_tinh', qty: 1 },
    ],
    desc: { vi: 'Tiên đan đỉnh cấp Linh Tiêu Tông: +360 Linh Khí, +180 Khí Huyết, +60 Thể Lực.', en: 'Supreme Cloudspire Elixir: +360 Qi, +180 HP, +60 Stamina.' },
  },
  {
    id: 'rec_linh_tieu_tien_kiem',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_linh_tieu_tien_kiem',
    resultQty: 1,
    realmReq: 4,
    stoneCost: 95,
    ingredients: [
      { itemId: 'kim_dan_kiem_tam', qty: 1 },
      { itemId: 'thien_loi_tinh', qty: 3 },
      { itemId: 'kim_duong_linh_chi', qty: 2 },
    ],
    desc: { vi: 'Thần kiếm Kim Đan: +78 Sức Công, +45 Linh Khí, +80 Khí Huyết.', en: 'Golden Core Sword: +78 ATK, +45 Qi, +80 HP.' },
  },
  {
    id: 'rec_kim_dan_dao_bao',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_kim_dan_dao_bao',
    resultQty: 1,
    realmReq: 4,
    stoneCost: 88,
    ingredients: [
      { itemId: 'kim_dan_kiem_tam', qty: 1 },
      { itemId: 'kim_duong_linh_chi', qty: 3 },
      { itemId: 'thien_loi_tinh', qty: 2 },
    ],
    desc: { vi: 'Tiên bào Kim Đan: +260 Khí Huyết, +135 Thể Lực, +18 Sức Công.', en: 'Golden Core Robe: +260 Max HP, +135 Stamina, +18 ATK.' },
  },
  {
    id: 'rec_van_hai_tien_hai',
    tab: 'forge',
    resultType: 'equip',
    resultId: 'eq_van_hai_tien_hai',
    resultQty: 1,
    realmReq: 4,
    stoneCost: 72,
    ingredients: [
      { itemId: 'thien_loi_tinh', qty: 2 },
      { itemId: 'kim_duong_linh_chi', qty: 2 },
      { itemId: 'han_ngoc_tinh', qty: 2 },
    ],
    desc: { vi: 'Tiên hài đạp mây: +40% Tốc độ, +70 Khí Huyết, +20 Sức Công.', en: 'Cloudsea Boots: +40% Speed, +70 HP, +20 ATK.' },
  },
];

/* =========================================================
   TÂM PHÁP (CULTIVATION MANUALS — 4 UPGRADEABLE ARTS)
   ========================================================= */
export const MANUALS: ManualDef[] = [
  {
    id: 'tf_thanh_phong',
    name: { vi: 'Thanh Phong Dẫn Khí Quyết', en: 'Zephyr Qi Scripture' },
    desc: { vi: 'Tăng +6 Sức Công & +5 Linh Khí mỗi lần thu hoạch/tĩnh tâm mỗi tầng.', en: '+6 ATK & +5 bonus Spirit Qi per level.' },
    maxLevel: 5,
    baseStoneCost: 14,
    baseQiCost: 30,
    atkPerLv: 6,
    hpPerLv: 0,
    staminaPerLv: 0,
    qiPerLv: 5,
    speedPerLv: 0,
    cdReducePerLv: 0,
  },
  {
    id: 'tf_kim_than',
    name: { vi: 'Bất Động Kim Thân Công', en: 'Golden Body Scripture' },
    desc: { vi: 'Cường hóa thân thể: +38 Khí Huyết tối đa & +14 Thể Lực mỗi tầng.', en: 'Fortifies vitality: +38 Max HP & +14 Max Stamina per level.' },
    maxLevel: 5,
    baseStoneCost: 15,
    baseQiCost: 30,
    atkPerLv: 0,
    hpPerLv: 38,
    staminaPerLv: 14,
    qiPerLv: 0,
    speedPerLv: 0,
    cdReducePerLv: 0,
  },
  {
    id: 'tf_lang_ba',
    name: { vi: 'Lăng Ba Ngự Phong Bộ', en: 'Cloud-Step Footwork' },
    desc: { vi: 'Tăng +5% Tốc độ di chuyển & giảm 6% thời gian hồi chiêu mỗi tầng.', en: '+5% Movement Speed & -6% Skill Cooldown per level.' },
    maxLevel: 5,
    baseStoneCost: 16,
    baseQiCost: 35,
    atkPerLv: 0,
    hpPerLv: 0,
    staminaPerLv: 5,
    qiPerLv: 0,
    speedPerLv: 5,
    cdReducePerLv: 6,
  },
  {
    id: 'tf_huyen_thien',
    name: { vi: 'Huyền Thiên Hộ Thể Quyết', en: 'Celestial Ward Art' },
    desc: { vi: 'Cường hóa kỹ năng thứ 2 (Hộ Thể): +8 Sức Công & +24 Khí Huyết mỗi tầng.', en: 'Empowers 2nd Active Skill (Ward): +8 ATK & +24 Max HP per level.' },
    maxLevel: 5,
    baseStoneCost: 22,
    baseQiCost: 45,
    atkPerLv: 8,
    hpPerLv: 24,
    staminaPerLv: 0,
    qiPerLv: 3,
    speedPerLv: 0,
    cdReducePerLv: 3,
  },
];

/* =========================================================
   LINH THÚ ĐỒNG HÀNH (SPIRIT COMPANIONS IN 2.5D — HAND-PAINTED!)
   ========================================================= */
export const COMPANIONS: CompanionDef[] = [
  {
    id: 'tieu_hac_tien',
    name: { vi: 'Tiểu Hạc Tiên', en: 'Little Immortal Crane' },
    role: { vi: 'Tự Nhặt Linh Khí · Hộ Chiến', en: 'Auto-Gather Qi · Combat Assist' },
    desc: { vi: 'Linh hạc trắng bay cạnh nhân vật, tự hút cầu Linh Khí xung quanh & phóng vũ tiên hỗ trợ đánh quái!', en: 'White crane soaring beside you, magnetizing Spirit Qi orbs & firing emerald feather bolts!' },
    color: '#63e8c0',
    sprite: './art/v240_pet_tieu_hac_tien.png',
    unlockStones: 0,
    orbMagnetBase: 175,
    passiveAtk: 5,
    passiveQi: 3,
    passiveHealPerSec: 0,
  },
  {
    id: 'bach_linh_ho',
    name: { vi: 'Bạch Linh Hồ', en: 'Snow Spirit Fox' },
    role: { vi: 'Bạo Kích Hồ Hỏa · +Sức Công', en: 'Foxfire Crit · +ATK Boost' },
    desc: { vi: 'Linh hồ ba đuôi nhanh nhẹn, phóng Hồ Hỏa gây sát thương cao & cộng thẳng +12 Sức Công!', en: 'Three-tailed snow fox launching fiery spirit bolts & granting +12 passive ATK!' },
    color: '#f598b6',
    sprite: './art/v240_pet_bach_linh_ho.png',
    unlockStones: 42,
    unlockItem: { itemId: 'yeu_dan_so_cap', qty: 2 },
    orbMagnetBase: 145,
    passiveAtk: 12,
    passiveQi: 2,
    passiveHealPerSec: 0,
  },
  {
    id: 'bic_moc_tinh',
    name: { vi: 'Bích Mộc Tiểu Tinh', en: 'Jade Wood Sprite' },
    role: { vi: 'Hồi Khí Huyết · +Linh Khí', en: 'Vitality Regen · +Spirit Qi' },
    desc: { vi: 'Mộc tinh linh tỏa sinh khí dồi dào, hồi +4 Khí Huyết/giây ngay khi giao chiến & tăng +7 Linh Khí!', en: 'Luminous forest sprite restoring +4 HP/sec even during combat & granting +7 Spirit Qi!' },
    color: '#6ce88e',
    sprite: './art/v240_pet_bic_moc_tinh.png',
    unlockStones: 36,
    unlockItem: { itemId: 'thanh_tam_thao', qty: 3 },
    orbMagnetBase: 160,
    passiveAtk: 4,
    passiveQi: 7,
    passiveHealPerSec: 4,
  },
];

/* =========================================================
   PHƯỜNG THỊ & TRÂN BẢO CÁC (BUY / SELL TRADE MARKET)
   ========================================================= */
export const MARKET_BUY_OFFERS: MarketOfferDef[] = [
  { id: 'mk_linh_thu_dan', itemId: 'linh_thu_dan', qty: 1, priceStones: 12 },
  { id: 'mk_hoi_nguyen', itemId: 'hoi_nguyen_dan', qty: 1, priceStones: 10 },
  { id: 'mk_hoi_huyet', itemId: 'cuu_chuyen_hoi_huyet', qty: 1, priceStones: 18 },
  { id: 'mk_tu_khi', itemId: 'tu_khi_dan', qty: 1, priceStones: 14 },
  { id: 'mk_thanh_tam', itemId: 'thanh_tam_thao', qty: 2, priceStones: 8 },
  { id: 'mk_da_linh', itemId: 'da_linh_thach', qty: 2, priceStones: 9 },
  { id: 'mk_tu_kim', itemId: 'tu_kim_sam', qty: 1, priceStones: 16 },
  { id: 'mk_bach_lien', itemId: 'bach_lien_ngoc', qty: 1, priceStones: 28 },
  { id: 'mk_han_ngoc', itemId: 'han_ngoc_tinh', qty: 1, priceStones: 30 },
  { id: 'mk_kim_duong', itemId: 'kim_duong_linh_chi', qty: 1, priceStones: 45 },
  { id: 'mk_thien_loi', itemId: 'thien_loi_tinh', qty: 1, priceStones: 48 },
];

export const ITEM_SELL_PRICES: Record<string, number> = {
  thanh_tam_thao: 3,
  truc_thanh_tam: 3,
  ca_chep_suoi: 6,
  da_linh_thach: 4,
  tu_kim_sam: 10,
  bich_ngoc_khoang: 11,
  huyen_thiet: 11,
  yeu_dan_so_cap: 16,
  moc_linh_hach: 45,
  bach_lien_ngoc: 18,
  han_ngoc_tinh: 20,
  linh_ngu_ngoc: 26,
  giao_long_noi_dan: 75,
  kim_duong_linh_chi: 32,
  thien_loi_tinh: 36,
  kim_dan_kiem_tam: 120,
};

/* =========================================================
   LINH ĐIỀN HẠT GIỐNG KỲ LẠ (3-TIER UPGRADEABLE GARDEN)
   ========================================================= */
export const SEED_TIERS: Record<1 | 2 | 3, SeedTierDef> = {
  1: {
    tier: 1,
    name: { vi: 'Linh Điền Cấp 1 · Mầm Thanh Tâm', en: 'Spirit Garden Lv.1 · Clear-Heart Sprout' },
    qiGain: 10,
    drops: [{ itemId: 'thanh_tam_thao', qty: 1 }],
    upgradeStoneCost: 25,
    upgradeItem: { itemId: 'thanh_tam_thao', qty: 2 },
  },
  2: {
    tier: 2,
    name: { vi: 'Linh Điền Cấp 2 · Vườn Tử Kim Sâm', en: 'Spirit Garden Lv.2 · Violet Ginseng Plot' },
    qiGain: 22,
    drops: [
      { itemId: 'thanh_tam_thao', qty: 2 },
      { itemId: 'tu_kim_sam', qty: 1 },
    ],
    upgradeStoneCost: 55,
    upgradeItem: { itemId: 'tu_kim_sam', qty: 2 },
  },
  3: {
    tier: 3,
    name: { vi: 'Tiên Điền Cấp 3 · Bạch Liên Ngọc Trì', en: 'Immortal Garden Lv.3 · White Lotus Plot' },
    qiGain: 40,
    drops: [
      { itemId: 'tu_kim_sam', qty: 2 },
      { itemId: 'bach_lien_ngoc', qty: 1 },
    ],
  },
};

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
    desc: { vi: 'Kích hoạt Cổ Truyền Tống Trận để dịch chuyển tới Vân Mộc Sơn Cốc.', en: 'Activate the Ancient Teleportation Array and travel to Cloudwood Valley.' },
    action: 'visit_van_moc',
    target: 1,
    rewardQi: 60,
    rewardStones: 30,
    rewardItem: { itemId: 'bich_ngoc_khoang', qty: 2 },
  },
  {
    id: 'q_main_7',
    category: 'main',
    title: { vi: 'Trừ Yêu Vân Mộc Cốc', en: 'Purge Cloudwood Beasts' },
    desc: { vi: 'Tiêu diệt 3 yêu thú tại Vân Mộc Sơn Cốc để thu thập Yêu Đan rèn đồ Trúc Cơ.', en: 'Defeat 3 Spirit Beasts in Cloudwood Valley to gather Beast Cores.' },
    action: 'defeat_beasts',
    target: 3,
    rewardQi: 90,
    rewardStones: 35,
    rewardItem: { itemId: 'yeu_dan_so_cap', qty: 2 },
  },
  {
    id: 'q_main_8',
    category: 'main',
    title: { vi: 'Khiêu Chiến Vân Mộc Yêu Vương', en: 'Defeat Cloudwood Treant King' },
    desc: { vi: 'Đánh bại Thủ Lĩnh Vân Mộc Yêu Vương tại Bãi Thí Luyện để đoạt Mộc Linh Hạch.', en: 'Defeat the Cloudwood Treant King Boss at the Martial Trial Courtyard.' },
    action: 'defeat_boss',
    target: 1,
    rewardQi: 160,
    rewardStones: 60,
    rewardItem: { itemId: 'moc_linh_hach', qty: 1 },
  },
  {
    id: 'q_main_9',
    category: 'main',
    title: { vi: 'Du Ngoạn Huyền Ngọc Thủy Các', en: 'Explore Mystic Jade Pavilions' },
    desc: { vi: 'Đạt Luyện Khí Tầng 2 và truyền tống đến Hồ Sen Huyền Ngọc Thủy Các.', en: 'Reach Qi Refining II and teleport to Mystic Jade Pavilions.' },
    action: 'visit_huyen_ngoc',
    target: 1,
    rewardQi: 140,
    rewardStones: 55,
    rewardItem: { itemId: 'linh_thu_dan', qty: 2 },
  },
  {
    id: 'q_main_10',
    category: 'main',
    title: { vi: 'Trảm Diệt Huyền Thủy Giao Vương', en: 'Slay Mystic Flood-Dragon King' },
    desc: { vi: 'Chinh phục Boss Huyền Thủy Giao Vương tại Liên Trì Bí Cảnh để đoạt Giao Long Nội Đan!', en: 'Defeat the Flood-Dragon King Boss at Foundation Lotus Sanctum!' },
    action: 'defeat_water_boss',
    target: 1,
    rewardQi: 280,
    rewardStones: 110,
    rewardItem: { itemId: 'giao_long_noi_dan', qty: 1 },
  },
  {
    id: 'q_main_11',
    category: 'main',
    title: { vi: 'Bái Kiến Trưởng Lão Linh Tiêu', en: 'Salute the Sect Grand Elder' },
    desc: { vi: 'Đạt Trúc Cơ Sơ Kỳ, truyền tống lên Linh Tiêu Tiên Sơn và bái kiến Trưởng Lão Thanh Vân tại Đại Điện.', en: 'Reach Foundation Early, teleport to Cloudspire Peak, and meet Grand Elder Thanh Vân.' },
    action: 'visit_elder',
    target: 1,
    rewardQi: 320,
    rewardStones: 130,
    rewardItem: { itemId: 'kim_dan_dai_hoan', qty: 1 },
  },
  {
    id: 'q_main_12',
    category: 'main',
    title: { vi: 'Khiêu Chiến Kim Đan Kiếm Tôn', en: 'Challenge the Sword Sovereign' },
    desc: { vi: 'Chinh phục Boss Kim Đan Kiếm Tôn tại Kiếm Đỉnh Thí Luyện để đoạt Kim Đan Kiếm Tâm tối thượng!', en: 'Defeat the Golden Core Sword Sovereign atop Sword Peak to claim the Sword Heart!' },
    action: 'defeat_sword_boss',
    target: 1,
    rewardQi: 620,
    rewardStones: 240,
    rewardItem: { itemId: 'kim_dan_kiem_tam', qty: 1 },
  },
  // Daily repeatable village, market & martial errands
  {
    id: 'q_daily_spar',
    category: 'daily',
    title: { vi: 'Thí Luyện Võ Đạo', en: 'Daily Martial Practice' },
    desc: { vi: 'Hạ Mộc Nhân ở Rừng Trúc hoặc Yêu Thú 2 lần để rèn chiêu thức.', en: 'Defeat the Bamboo Dummy or Spirit Beasts 2 times to hone your arts.' },
    action: 'daily_spar',
    target: 2,
    rewardQi: 28,
    rewardStones: 12,
    rewardItem: { itemId: 'yeu_dan_so_cap', qty: 1 },
  },
  {
    id: 'q_daily_market',
    category: 'daily',
    title: { vi: 'Giao Thương Phường Thị', en: 'Spirit Market Trading' },
    desc: { vi: 'Mua hoặc bán vật phẩm 1 lần tại Sương Lam Phường Thị hoặc Trân Bảo Các.', en: 'Buy or sell an item once at Sương Lam Market or Jade Emporium.' },
    action: 'market_trade',
    target: 1,
    rewardQi: 22,
    rewardStones: 15,
    rewardItem: { itemId: 'linh_thu_dan', qty: 1 },
  },
  {
    id: 'q_daily_fish',
    category: 'daily',
    title: { vi: 'Thả Câu Tĩnh Tâm', en: 'Riverside Fishing' },
    desc: { vi: 'Câu cá tại Bến Câu Bờ Suối hoặc Bến Linh Ngư 2 lần.', en: 'Cast a fishing line at the Riverside or Koi Pier 2 times.' },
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
      linh_thu_dan: 1,
    },
    ownedEquips: [],
    equipped: {},
    equipLevels: {},
    questProgress: {},
    claimedQuests: [],
    manuals: {},
    activeCompanion: 'tieu_hac_tien',
    ownedCompanions: ['tieu_hac_tien'],
    companionLevels: { tieu_hac_tien: 1 },
    seedTier: 1,
    towerBestFloor: 0,
    towerClaimedFloors: [],
    lastActiveTs: Date.now(),
    activeTitleId: 'title_thanh_khe_tan_tu',
  };
}

export function ensureRpgState(raw?: Partial<RpgState>): RpgState {
  const base = createDefaultRpgState();
  if (!raw) return base;
  const ownedCompanions: CompanionId[] =
    Array.isArray(raw.ownedCompanions) && raw.ownedCompanions.length > 0
      ? [...(raw.ownedCompanions as CompanionId[])]
      : ['tieu_hac_tien'];
  if (!ownedCompanions.includes('tieu_hac_tien')) ownedCompanions.unshift('tieu_hac_tien');
  const activeCompanion: CompanionId =
    raw.activeCompanion && ownedCompanions.includes(raw.activeCompanion)
      ? raw.activeCompanion
      : ownedCompanions[0];
  const rawSeed = raw.seedTier === 2 || raw.seedTier === 3 ? raw.seedTier : 1;
  return {
    regionId: raw.regionId || base.regionId,
    inventory: { ...(raw.inventory || base.inventory) },
    ownedEquips: Array.isArray(raw.ownedEquips) ? [...raw.ownedEquips] : [],
    equipped: { ...(raw.equipped || {}) },
    equipLevels: { ...(raw.equipLevels || {}) },
    questProgress: { ...(raw.questProgress || {}) },
    claimedQuests: Array.isArray(raw.claimedQuests) ? [...raw.claimedQuests] : [],
    manuals: { ...(raw.manuals || {}) },
    activeCompanion,
    ownedCompanions,
    companionLevels: { tieu_hac_tien: 1, ...(raw.companionLevels || {}) },
    seedTier: rawSeed,
    towerBestFloor: Number.isFinite(raw.towerBestFloor) ? Math.max(0, Math.min(9, Number(raw.towerBestFloor))) : 0,
    towerClaimedFloors: Array.isArray(raw.towerClaimedFloors) ? [...raw.towerClaimedFloors] : [],
    lastActiveTs: Number.isFinite(raw.lastActiveTs) && Number(raw.lastActiveTs) > 0 ? Number(raw.lastActiveTs) : Date.now(),
    activeTitleId: typeof raw.activeTitleId === 'string' ? raw.activeTitleId : 'title_thanh_khe_tan_tu',
  };
}

/* =========================================================
   BÍ CẢNH LEO TẦNG — CỬU TRỌNG THÍ LUYỆN THÁP (9 FLOORS — v2.7.0)
   ========================================================= */
export interface TowerEnemySpec {
  visual:
    | 'leaf_spirit'
    | 'jade_golem'
    | 'treant_boss'
    | 'water_serpent'
    | 'jade_tortoise'
    | 'water_dragon_boss'
    | 'crane_sentinel'
    | 'thunder_spirit'
    | 'sword_sovereign_boss';
  name: BiText;
  title?: BiText;
  isBoss: boolean;
  maxHp: number;
  atk: number;
  ox: number;
  oy: number;
}

export interface TowerFloorDef {
  floor: number;
  name: BiText;
  desc: BiText;
  arenaRegion: 'van_moc_son_coc' | 'huyen_ngoc_thuy_cac' | 'linh_tieu_tien_son';
  recRealm: number;
  timeLimitSec: number;
  isBossFloor: boolean;
  rewardQi: number;
  rewardStones: number;
  rewardItem: { itemId: string; qty: number };
  enemies: TowerEnemySpec[];
}

export const TOWER_FLOORS: TowerFloorDef[] = [
  {
    floor: 1,
    name: { vi: 'Tầng 1 · Trúc Lâm Khảo Nghiệm', en: 'Floor 1 · Bamboo Grove Trial' },
    desc: { vi: 'Khởi động thân pháp trước đàn Diệp Linh trong rừng sâu.', en: 'Warm up your footwork against wandering Leaf Spirits.' },
    arenaRegion: 'van_moc_son_coc',
    recRealm: 0,
    timeLimitSec: 90,
    isBossFloor: false,
    rewardQi: 60,
    rewardStones: 22,
    rewardItem: { itemId: 'da_linh_thach', qty: 3 },
    enemies: [
      { visual: 'leaf_spirit', name: { vi: 'Diệp Linh Thủ Tháp', en: 'Tower Leaf Spirit' }, isBoss: false, maxHp: 110, atk: 10, ox: 90, oy: -45 },
      { visual: 'leaf_spirit', name: { vi: 'Diệp Linh Thủ Tháp', en: 'Tower Leaf Spirit' }, isBoss: false, maxHp: 110, atk: 10, ox: 120, oy: 45 },
    ],
  },
  {
    floor: 2,
    name: { vi: 'Tầng 2 · Thạch Yêu Vây Hãm', en: 'Floor 2 · Jade Golem Ambush' },
    desc: { vi: 'Bích Ngọc Thạch Yêu giáp dày cùng Diệp Linh hợp kích.', en: 'Armored Jade Golems flanked by nimble Leaf Spirits.' },
    arenaRegion: 'van_moc_son_coc',
    recRealm: 1,
    timeLimitSec: 90,
    isBossFloor: false,
    rewardQi: 95,
    rewardStones: 34,
    rewardItem: { itemId: 'yeu_dan_so_cap', qty: 2 },
    enemies: [
      { visual: 'jade_golem', name: { vi: 'Bích Ngọc Thạch Yêu', en: 'Jade Stone Golem' }, isBoss: false, maxHp: 190, atk: 15, ox: 105, oy: -40 },
      { visual: 'jade_golem', name: { vi: 'Bích Ngọc Thạch Yêu', en: 'Jade Stone Golem' }, isBoss: false, maxHp: 190, atk: 15, ox: 110, oy: 55 },
      { visual: 'leaf_spirit', name: { vi: 'Diệp Linh Độc Ảnh', en: 'Leaf Phantom' }, isBoss: false, maxHp: 135, atk: 13, ox: 165, oy: 0 },
    ],
  },
  {
    floor: 3,
    name: { vi: 'Tầng 3 · Cổ Thụ Vương Đình', en: 'Floor 3 · Ancient Treant Sanctum' },
    desc: { vi: 'Boss Cổ Thụ Yêu Vương trấn giữ tầng 3 — nhớ Khinh Công né vòng đỏ!', en: 'Boss Ancient Treant guards Floor 3 — dash out of red AoE strikes!' },
    arenaRegion: 'van_moc_son_coc',
    recRealm: 2,
    timeLimitSec: 105,
    isBossFloor: true,
    rewardQi: 165,
    rewardStones: 60,
    rewardItem: { itemId: 'cuu_chuyen_hoi_huyet', qty: 2 },
    enemies: [
      { visual: 'treant_boss', name: { vi: 'Cổ Thụ Yêu Vương · Tháp Chủ', en: 'Treant Sovereign' }, title: { vi: 'Trấn Tháp Tầng 3', en: 'Floor 3 Guardian' }, isBoss: true, maxHp: 560, atk: 24, ox: 120, oy: 0 },
      { visual: 'leaf_spirit', name: { vi: 'Hộ Vệ Diệp Linh', en: 'Leaf Guard' }, isBoss: false, maxHp: 150, atk: 14, ox: 160, oy: -65 },
    ],
  },
  {
    floor: 4,
    name: { vi: 'Tầng 4 · Hàn Thủy Phục Kích', en: 'Floor 4 · Frostwater Ambush' },
    desc: { vi: 'Thủy Xà Tinh linh hoạt và Hàn Ngọc Quy canh giữ thủy đạo.', en: 'Swift Water Serpents and Jade Tortoises guard the waters.' },
    arenaRegion: 'huyen_ngoc_thuy_cac',
    recRealm: 2,
    timeLimitSec: 95,
    isBossFloor: false,
    rewardQi: 210,
    rewardStones: 72,
    rewardItem: { itemId: 'han_ngoc_tinh', qty: 2 },
    enemies: [
      { visual: 'water_serpent', name: { vi: 'Thủy Xà Tinh', en: 'Water Serpent' }, isBoss: false, maxHp: 240, atk: 19, ox: 95, oy: -55 },
      { visual: 'water_serpent', name: { vi: 'Thủy Xà Tinh', en: 'Water Serpent' }, isBoss: false, maxHp: 240, atk: 19, ox: 95, oy: 55 },
      { visual: 'jade_tortoise', name: { vi: 'Hàn Ngọc Quy', en: 'Frost Jade Tortoise' }, isBoss: false, maxHp: 320, atk: 20, ox: 155, oy: 0 },
    ],
  },
  {
    floor: 5,
    name: { vi: 'Tầng 5 · Thủy Các Song Tướng', en: 'Floor 5 · Twin Pavilion Wardens' },
    desc: { vi: 'Đôi Hàn Ngọc Quy hộ pháp cùng bầy Thủy Xà tấn công liên hoàn.', en: 'Twin Frost Tortoises and serpents unleash relentless combos.' },
    arenaRegion: 'huyen_ngoc_thuy_cac',
    recRealm: 3,
    timeLimitSec: 100,
    isBossFloor: false,
    rewardQi: 270,
    rewardStones: 90,
    rewardItem: { itemId: 'linh_thu_dan', qty: 3 },
    enemies: [
      { visual: 'jade_tortoise', name: { vi: 'Hàn Ngọc Hộ Pháp', en: 'Jade Warden' }, isBoss: false, maxHp: 380, atk: 24, ox: 110, oy: -55 },
      { visual: 'jade_tortoise', name: { vi: 'Hàn Ngọc Hộ Pháp', en: 'Jade Warden' }, isBoss: false, maxHp: 380, atk: 24, ox: 110, oy: 55 },
      { visual: 'water_serpent', name: { vi: 'Huyền Thủy Xà', en: 'Mystic Serpent' }, isBoss: false, maxHp: 270, atk: 23, ox: 170, oy: -25 },
      { visual: 'water_serpent', name: { vi: 'Huyền Thủy Xà', en: 'Mystic Serpent' }, isBoss: false, maxHp: 270, atk: 23, ox: 170, oy: 35 },
    ],
  },
  {
    floor: 6,
    name: { vi: 'Tầng 6 · Giao Long Thủ Tháp', en: 'Floor 6 · Flood Dragon Keep' },
    desc: { vi: 'Boss Huyền Thủy Giao Long trấn giữ tầng 6 — canh Khinh Công phản công +50% Công!', en: 'Boss Jade Flood Dragon guards Floor 6 — perfect-dodge for +50% ATK!' },
    arenaRegion: 'huyen_ngoc_thuy_cac',
    recRealm: 3,
    timeLimitSec: 115,
    isBossFloor: true,
    rewardQi: 360,
    rewardStones: 125,
    rewardItem: { itemId: 'giao_long_noi_dan', qty: 1 },
    enemies: [
      { visual: 'water_dragon_boss', name: { vi: 'Huyền Thủy Giao Long · Tháp Chủ', en: 'Jade Flood Dragon' }, title: { vi: 'Trấn Tháp Tầng 6', en: 'Floor 6 Guardian' }, isBoss: true, maxHp: 1080, atk: 34, ox: 130, oy: 0 },
      { visual: 'water_serpent', name: { vi: 'Long Cung Thủy Xà', en: 'Dragon Serpent' }, isBoss: false, maxHp: 280, atk: 22, ox: 170, oy: -70 },
    ],
  },
  {
    floor: 7,
    name: { vi: 'Tầng 7 · Lôi Vân Kiếm Trận', en: 'Floor 7 · Thundercloud Array' },
    desc: { vi: 'Lôi Vân Tinh Linh và Tiên Hạc Thủ Hộ thử thách tốc độ tu sĩ Kim Đan.', en: 'Thunder Spirits & Crane Sentinels test Golden Core agility.' },
    arenaRegion: 'linh_tieu_tien_son',
    recRealm: 4,
    timeLimitSec: 105,
    isBossFloor: false,
    rewardQi: 430,
    rewardStones: 150,
    rewardItem: { itemId: 'thien_loi_tinh', qty: 2 },
    enemies: [
      { visual: 'thunder_spirit', name: { vi: 'Lôi Vân Tinh Linh', en: 'Thunder Spirit' }, isBoss: false, maxHp: 460, atk: 30, ox: 105, oy: -55 },
      { visual: 'thunder_spirit', name: { vi: 'Lôi Vân Tinh Linh', en: 'Thunder Spirit' }, isBoss: false, maxHp: 460, atk: 30, ox: 105, oy: 55 },
      { visual: 'crane_sentinel', name: { vi: 'Tiên Hạc Thủ Hộ', en: 'Crane Sentinel' }, isBoss: false, maxHp: 540, atk: 32, ox: 165, oy: 0 },
    ],
  },
  {
    floor: 8,
    name: { vi: 'Tầng 8 · Linh Tiêu Hộ Pháp', en: 'Floor 8 · Cloudspire Wardens' },
    desc: { vi: 'Đội hình hộ pháp tinh nhuệ nhất trước đỉnh tháp tầng 9.', en: 'The elite Cloudspire guard stands before the 9th summit.' },
    arenaRegion: 'linh_tieu_tien_son',
    recRealm: 4,
    timeLimitSec: 110,
    isBossFloor: false,
    rewardQi: 520,
    rewardStones: 185,
    rewardItem: { itemId: 'kim_duong_linh_chi', qty: 2 },
    enemies: [
      { visual: 'crane_sentinel', name: { vi: 'Kim Vũ Tiên Hạc', en: 'Golden Crane' }, isBoss: false, maxHp: 620, atk: 35, ox: 110, oy: -55 },
      { visual: 'crane_sentinel', name: { vi: 'Kim Vũ Tiên Hạc', en: 'Golden Crane' }, isBoss: false, maxHp: 620, atk: 35, ox: 110, oy: 55 },
      { visual: 'thunder_spirit', name: { vi: 'Thiên Lôi Linh', en: 'Sky Thunder Spirit' }, isBoss: false, maxHp: 500, atk: 34, ox: 175, oy: -35 },
      { visual: 'thunder_spirit', name: { vi: 'Thiên Lôi Linh', en: 'Sky Thunder Spirit' }, isBoss: false, maxHp: 500, atk: 34, ox: 175, oy: 35 },
    ],
  },
  {
    floor: 9,
    name: { vi: 'Tầng 9 · Cửu Trọng Kiếm Tôn Đỉnh', en: 'Floor 9 · Sovereign Summit' },
    desc: { vi: 'Đỉnh cao Cửu Trọng Tháp! Đánh bại Kim Đan Kiếm Tôn Tối Thượng đoạt Kiếm Tâm.', en: 'Summit of the Ninefold Tower! Vanquish the Supreme Sword Sovereign.' },
    arenaRegion: 'linh_tieu_tien_son',
    recRealm: 5,
    timeLimitSec: 130,
    isBossFloor: true,
    rewardQi: 760,
    rewardStones: 300,
    rewardItem: { itemId: 'kim_dan_kiem_tam', qty: 1 },
    enemies: [
      { visual: 'sword_sovereign_boss', name: { vi: 'Kim Đan Kiếm Tôn · Tháp Chủ', en: 'Supreme Sword Sovereign' }, title: { vi: 'Đỉnh Cửu Trọng Tháp', en: '9th Floor Apex' }, isBoss: true, maxHp: 1850, atk: 46, ox: 135, oy: 0 },
      { visual: 'thunder_spirit', name: { vi: 'Kiếm Khí Lôi Linh', en: 'Sword Thunder Spirit' }, isBoss: false, maxHp: 440, atk: 30, ox: 175, oy: -70 },
      { visual: 'thunder_spirit', name: { vi: 'Kiếm Khí Lôi Linh', en: 'Sword Thunder Spirit' }, isBoss: false, maxHp: 440, atk: 30, ox: 175, oy: 70 },
    ],
  },
];

/* =========================================================
   CƯỜNG HÓA / TINH LUYỆN PHÁP KHÍ (+1 → +9 — v2.6.0)
   ========================================================= */
export const MAX_EQUIP_ENHANCE = 9;

export interface EquipEnhanceCost {
  stones: number;
  itemId: string;
  itemQty: number;
}

export function getEquipEnhanceLevel(rpg: RpgState, equipId: string): number {
  const raw = rpg.equipLevels?.[equipId] || 0;
  return Math.max(0, Math.min(MAX_EQUIP_ENHANCE, Math.floor(raw)));
}

export function getEquipEnhanceCost(equipId: string, currentLv: number): EquipEnhanceCost {
  const def = EQUIP_CATALOG[equipId];
  const tier = def ? def.tier : 0;
  const lv = Math.max(0, Math.min(MAX_EQUIP_ENHANCE - 1, currentLv));
  const stones = Math.round((10 + tier * 8) * (lv + 1));
  if (lv < 3) {
    return { stones, itemId: 'da_linh_thach', itemQty: lv + 1 };
  }
  if (lv < 6) {
    return { stones, itemId: 'yeu_dan_so_cap', itemQty: lv - 1 };
  }
  return { stones, itemId: 'han_ngoc_tinh', itemQty: lv - 4 };
}

export interface EnhancedEquipStats {
  atkBonus: number;
  maxHpBonus: number;
  qiBonus: number;
  gatherBonus: number;
  maxStaminaBonus: number;
  speedBonus: number;
}

export function getEnhancedEquipStats(def: EquipDef, lv: number): EnhancedEquipStats {
  const mult = 1 + Math.max(0, lv) * 0.18;
  return {
    atkBonus: Math.round((def.atkBonus ?? 0) * mult),
    maxHpBonus: Math.round((def.maxHpBonus ?? 0) * mult),
    qiBonus: Math.round(def.qiBonus * mult),
    gatherBonus: def.gatherBonus + (lv >= 5 ? 1 : 0),
    maxStaminaBonus: Math.round(def.maxStaminaBonus * mult),
    speedBonus: Math.round(def.speedBonus * mult),
  };
}

export interface HeroGearBonuses {
  qiBonus: number;
  gatherBonus: number;
  maxStaminaBonus: number;
  speedBonus: number;
  atkBonus: number;
  maxHpBonus: number;
  cdReductionPct: number;
  companionHealPerSec: number;
}

export function computeGearBonuses(rpg: RpgState): HeroGearBonuses {
  const totals: HeroGearBonuses = {
    qiBonus: 0,
    gatherBonus: 0,
    maxStaminaBonus: 0,
    speedBonus: 0,
    atkBonus: 0,
    maxHpBonus: 0,
    cdReductionPct: 0,
    companionHealPerSec: 0,
  };
  // 1. Equipped Gear (with +1..+9 Tinh Luyện bonus!)
  (Object.keys(rpg.equipped) as EquipSlot[]).forEach((slot) => {
    const eqId = rpg.equipped[slot];
    if (!eqId) return;
    const def = EQUIP_CATALOG[eqId];
    if (!def) return;
    const lv = getEquipEnhanceLevel(rpg, eqId);
    const st = getEnhancedEquipStats(def, lv);
    totals.qiBonus += st.qiBonus;
    totals.gatherBonus += st.gatherBonus;
    totals.maxStaminaBonus += st.maxStaminaBonus;
    totals.speedBonus += st.speedBonus;
    totals.atkBonus += st.atkBonus;
    totals.maxHpBonus += st.maxHpBonus;
  });
  // 2. Tâm Pháp (Cultivation Manuals)
  for (const m of MANUALS) {
    const lv = Math.max(0, Math.min(m.maxLevel, rpg.manuals?.[m.id] || 0));
    if (lv <= 0) continue;
    totals.atkBonus += m.atkPerLv * lv;
    totals.maxHpBonus += m.hpPerLv * lv;
    totals.maxStaminaBonus += m.staminaPerLv * lv;
    totals.qiBonus += m.qiPerLv * lv;
    totals.speedBonus += m.speedPerLv * lv;
    totals.cdReductionPct += m.cdReducePerLv * lv;
  }
  totals.cdReductionPct = Math.min(45, totals.cdReductionPct);
  // 3. Active Spirit Companion passive
  const compDef = COMPANIONS.find((c) => c.id === rpg.activeCompanion) || COMPANIONS[0];
  const compLv = Math.max(1, rpg.companionLevels?.[compDef.id] || 1);
  totals.atkBonus += compDef.passiveAtk + (compLv - 1) * 3;
  totals.qiBonus += compDef.passiveQi + (compLv - 1);
  totals.companionHealPerSec = compDef.passiveHealPerSec > 0 ? compDef.passiveHealPerSec + (compLv - 1) * 1.5 : 0;

  // 4. Equipped Cultivation Title (Danh Hiệu Tu Tiên — v2.8.0!)
  const titleDef = TITLES.find((td) => td.id === rpg.activeTitleId);
  if (titleDef) {
    totals.atkBonus += titleDef.atkBonus;
    totals.maxHpBonus += titleDef.hpBonus;
    totals.qiBonus += titleDef.qiBonus;
    totals.maxStaminaBonus += titleDef.staminaBonus;
    totals.speedBonus += titleDef.speedBonus;
    totals.cdReductionPct = Math.min(48, totals.cdReductionPct + titleDef.cdReduce);
  }
  return totals;
}

/* =========================================================
   THÀNH TỰU & DANH HIỆU TU TIÊN (8 OVERHEAD TITLES — v2.8.0)
   ========================================================= */
export interface TitleDef {
  id: string;
  name: BiText;
  condition: BiText;
  tier: 0 | 1 | 2 | 3;
  colorHex: number;
  colorCss: string;
  icon: string;
  atkBonus: number;
  hpBonus: number;
  qiBonus: number;
  staminaBonus: number;
  speedBonus: number;
  cdReduce: number;
}

export const TITLES: TitleDef[] = [
  {
    id: 'title_thanh_khe_tan_tu',
    name: { vi: 'Thanh Khê Tân Tu', en: 'Clearstream Initiate' },
    condition: { vi: 'Bước chân vào con đường tu tiên tại Thanh Khê Thôn.', en: 'Begin your cultivation journey in Clearstream Village.' },
    tier: 0,
    colorHex: 0x8ef5c8,
    colorCss: '#8ef5c8',
    icon: './art/v250_ico_herb_clear.png',
    atkBonus: 4,
    hpBonus: 15,
    qiBonus: 4,
    staminaBonus: 10,
    speedBonus: 0,
    cdReduce: 0,
  },
  {
    id: 'title_duoc_vien_chu',
    name: { vi: 'Linh Điền Dược Sư', en: 'Spirit Garden Alchemist' },
    condition: { vi: 'Nâng cấp Linh Điền đạt Cấp 2 trở lên.', en: 'Upgrade the Spirit Seed Garden to Lv.2 or higher.' },
    tier: 1,
    colorHex: 0x62f5a8,
    colorCss: '#62f5a8',
    icon: './art/v250_ico_cauldron.png',
    atkBonus: 8,
    hpBonus: 30,
    qiBonus: 12,
    staminaBonus: 25,
    speedBonus: 0,
    cdReduce: 0,
  },
  {
    id: 'title_luyen_khi_su',
    name: { vi: 'Thiên Công Luyện Khí', en: 'Master Artificer' },
    condition: { vi: 'Tinh Luyện bất kỳ Pháp Khí nào đạt cấp +3 trở lên.', en: 'Refine any piece of Equipment to +3 or higher.' },
    tier: 1,
    colorHex: 0xffd875,
    colorCss: '#ffd875',
    icon: './art/v250_ico_wp_jade_glaive.png',
    atkBonus: 15,
    hpBonus: 45,
    qiBonus: 10,
    staminaBonus: 15,
    speedBonus: 3,
    cdReduce: 0,
  },
  {
    id: 'title_tru_yeu_hiep',
    name: { vi: 'Trừ Yêu Kiếm Hiệp', en: 'Demon-Slaying Blade' },
    condition: { vi: 'Hoàn thành 5 nhiệm vụ hoặc vượt Tầng 3 Cửu Trọng Tháp.', en: 'Claim 5 quests or clear Floor 3 of the Trial Tower.' },
    tier: 2,
    colorHex: 0xffe484,
    colorCss: '#ffe484',
    icon: './art/v250_ico_wp_frost_sword.png',
    atkBonus: 22,
    hpBonus: 65,
    qiBonus: 14,
    staminaBonus: 20,
    speedBonus: 5,
    cdReduce: 2,
  },
  {
    id: 'title_thuy_long_khac',
    name: { vi: 'Hàng Long Thủy Các', en: 'Flood Dragon Vanquisher' },
    condition: { vi: 'Vượt Tầng 6 Cửu Trọng Tháp hoặc sở hữu Giao Long Ngọc Bội.', en: 'Clear Trial Tower Floor 6 or own the Dragon Jade Pendant.' },
    tier: 2,
    colorHex: 0x72ebff,
    colorCss: '#72ebff',
    icon: './art/v250_ico_jade_dragon.png',
    atkBonus: 28,
    hpBonus: 90,
    qiBonus: 18,
    staminaBonus: 30,
    speedBonus: 8,
    cdReduce: 3,
  },
  {
    id: 'title_tu_tien_dai_su',
    name: { vi: 'Bách Nghệ Tông Sư', en: 'Grandmaster of Arts' },
    condition: { vi: 'Sở hữu đủ 3 Linh Thú hoặc đạt tổng 8 tầng Tâm Pháp.', en: 'Own all 3 Companions or reach 8 total Manual levels.' },
    tier: 2,
    colorHex: 0xdfa6ff,
    colorCss: '#dfa6ff',
    icon: './art/v250_ico_manual_book.png',
    atkBonus: 32,
    hpBonus: 100,
    qiBonus: 24,
    staminaBonus: 35,
    speedBonus: 6,
    cdReduce: 4,
  },
  {
    id: 'title_kim_dan_chan_nhan',
    name: { vi: 'Kim Đan Chân Nhân', en: 'Golden Core Perfected' },
    condition: { vi: 'Đột phá đạt cảnh giới Kim Đan (Tầng 5 trở lên).', en: 'Break through to Golden Core realm or higher.' },
    tier: 3,
    colorHex: 0xffe878,
    colorCss: '#ffe878',
    icon: './art/v250_ico_wp_golden_sword.png',
    atkBonus: 40,
    hpBonus: 135,
    qiBonus: 28,
    staminaBonus: 40,
    speedBonus: 10,
    cdReduce: 4,
  },
  {
    id: 'title_cuu_trong_thap_chu',
    name: { vi: 'Cửu Trọng Tháp Chủ', en: 'Ninefold Tower Sovereign' },
    condition: { vi: 'Chinh phục trọn vẹn Tầng 9 Cửu Trọng Thí Luyện Tháp.', en: 'Conquer Floor 9 of the Ninefold Trial Tower.' },
    tier: 3,
    colorHex: 0xfff3a8,
    colorCss: '#fff3a8',
    icon: './art/v250_ico_sk_ult.png',
    atkBonus: 58,
    hpBonus: 190,
    qiBonus: 38,
    staminaBonus: 55,
    speedBonus: 12,
    cdReduce: 6,
  },
];

export function isTitleUnlocked(titleId: string, realm: number, rpg: RpgState): boolean {
  const maxEnh = Math.max(0, ...Object.values(rpg.equipLevels || {}));
  const totalManuals = Object.values(rpg.manuals || {}).reduce((a, b) => a + b, 0);
  switch (titleId) {
    case 'title_thanh_khe_tan_tu':
      return true;
    case 'title_duoc_vien_chu':
      return rpg.seedTier >= 2;
    case 'title_luyen_khi_su':
      return maxEnh >= 3;
    case 'title_tru_yeu_hiep':
      return rpg.claimedQuests.length >= 5 || rpg.towerBestFloor >= 3;
    case 'title_thuy_long_khac':
      return rpg.towerBestFloor >= 6 || rpg.ownedEquips.includes('eq_giao_long_ngoc_boi');
    case 'title_tu_tien_dai_su':
      return rpg.ownedCompanions.length >= 3 || totalManuals >= 8;
    case 'title_kim_dan_chan_nhan':
      return realm >= 4;
    case 'title_cuu_trong_thap_chu':
      return rpg.towerBestFloor >= 9;
    default:
      return false;
  }
}

export function getActiveTitleDef(realm: number, rpg: RpgState): TitleDef {
  const found = TITLES.find((t) => t.id === rpg.activeTitleId && isTitleUnlocked(t.id, realm, rpg));
  return found || TITLES[0];
}

/* =========================================================
   BẾ QUAN TREO MÁY (OFFLINE CULTIVATION REWARDS — v2.8.0)
   ========================================================= */
export interface OfflineRates {
  qiPerHour: number;
  stonesPerHour: number;
}

export interface OfflineRewardSummary {
  elapsedMinutes: number;
  qiGain: number;
  stoneGain: number;
  items: Array<{ itemId: string; qty: number }>;
}

export function getOfflineRates(realm: number, rpg: RpgState): OfflineRates {
  const manualLv = rpg.manuals?.tf_thanh_phong || 0;
  const qiPerMin = 1.9 + realm * 0.95 + rpg.seedTier * 0.65 + rpg.towerBestFloor * 0.4 + manualLv * 0.35;
  const stonesPerMin = 0.38 + realm * 0.24 + rpg.towerBestFloor * 0.14;
  return {
    qiPerHour: Math.round(qiPerMin * 60),
    stonesPerHour: Math.round(stonesPerMin * 60),
  };
}

export function computeOfflineRewards(realm: number, rpg: RpgState, nowMs = Date.now()): OfflineRewardSummary | null {
  const last = rpg.lastActiveTs || nowMs;
  const rawMin = Math.floor((nowMs - last) / 60000);
  if (rawMin < 5) return null;
  const elapsedMinutes = Math.min(720, rawMin); // Cap cleanly at 12 hours of seclusion
  const rates = getOfflineRates(realm, rpg);
  const qiGain = Math.max(12, Math.round((rates.qiPerHour * elapsedMinutes) / 60));
  const stoneGain = Math.max(3, Math.round((rates.stonesPerHour * elapsedMinutes) / 60));

  const items: Array<{ itemId: string; qty: number }> = [];
  const herbQty = Math.min(8, Math.max(1, Math.floor(elapsedMinutes / 25)));
  const herbId =
    realm >= 4
      ? 'kim_duong_linh_chi'
      : realm >= 2
        ? 'bach_lien_ngoc'
        : realm >= 1
          ? 'tu_kim_sam'
          : 'thanh_tam_thao';
  items.push({ itemId: herbId, qty: herbQty });

  if (elapsedMinutes >= 45) {
    const oreId = realm >= 4 ? 'thien_loi_tinh' : realm >= 2 ? 'han_ngoc_tinh' : 'da_linh_thach';
    items.push({ itemId: oreId, qty: Math.min(5, Math.floor(elapsedMinutes / 45)) });
  }
  return { elapsedMinutes, qiGain, stoneGain, items };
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

/* =========================================================
   LA BÀN LINH KHÍ DẪN ĐƯỜNG NHIỆM VỤ (QUEST COMPASS — v2.6.0)
   ========================================================= */
export interface QuestGuideSpec {
  regionId?: RegionId;
  interactIds?: string[];
  preferGather?: boolean;
  preferEnemy?: boolean;
  preferBoss?: boolean;
  modalShortcut?: 'craft' | 'gear' | 'worldmap';
  hint: BiText;
}

export function getQuestGuideSpec(q: QuestDef): QuestGuideSpec {
  switch (q.action) {
    case 'tend_seed':
      return {
        regionId: 'thanh_khe_thon',
        interactIds: ['hat_giong'],
        hint: { vi: 'Theo mũi tên tới Chậu Hạt Giống Kỳ Lạ tại Sân Nhà.', en: 'Follow the arrow to the Strange Seed at the Courtyard.' },
      };
    case 'gather_any':
    case 'daily_gather':
      return {
        preferGather: true,
        hint: { vi: 'Theo mũi tên tới điểm thảo dược hoặc khoáng thạch gần nhất.', en: 'Follow the arrow to the nearest herb or ore node.' },
      };
    case 'craft_pill':
      return {
        modalShortcut: 'craft',
        hint: { vi: 'Mở Lò Luyện Đan (Chế Tạo) để luyện 1 viên đan dược.', en: 'Open Crafting (Alchemy) to refine an elixir.' },
      };
    case 'use_pill':
      return {
        modalShortcut: 'gear',
        hint: { vi: 'Mở Trang Bị & Túi Càn Khôn để dùng đan dược.', en: 'Open Gear & Bag to consume an elixir.' },
      };
    case 'craft_equip':
      return {
        modalShortcut: 'craft',
        hint: { vi: 'Mở Lò Rèn (Chế Tạo → Rèn Trang Bị) để rèn pháp khí.', en: 'Open Crafting → Forge to craft equipment.' },
      };
    case 'equip_any':
      return {
        modalShortcut: 'gear',
        hint: { vi: 'Mở Trang Bị & Túi để mặc pháp khí mới.', en: 'Open Gear & Bag to equip your new item.' },
      };
    case 'reach_realm_1':
      return {
        regionId: 'thanh_khe_thon',
        interactIds: ['hat_giong', 'lao_duoc_su'],
        hint: { vi: 'Tĩnh tâm, chăm Hạt Giống & thu thập Linh Khí để Đột Phá!', en: 'Meditate, tend the Seed & gather Qi to Break Through!' },
      };
    case 'visit_van_moc':
      return {
        regionId: 'van_moc_son_coc',
        modalShortcut: 'worldmap',
        hint: { vi: 'Theo mũi tên tới Cổ Trận Bí Cảnh để truyền tống sang Vân Mộc Sơn Cốc.', en: 'Head to the Teleport Array to travel to Cloudwood Valley.' },
      };
    case 'visit_huyen_ngoc':
      return {
        regionId: 'huyen_ngoc_thuy_cac',
        modalShortcut: 'worldmap',
        hint: { vi: 'Dùng Cổ Trận Truyền Tống sang Huyền Ngọc Thủy Các.', en: 'Use the Teleport Array to travel to Jade Water Pavilion.' },
      };
    case 'visit_linh_tieu':
      return {
        regionId: 'linh_tieu_tien_son',
        modalShortcut: 'worldmap',
        hint: { vi: 'Dùng Cổ Trận Truyền Tống lên Linh Tiêu Tiên Sơn.', en: 'Use the Teleport Array to ascend to Cloudspire Peak.' },
      };
    case 'visit_elder':
      return {
        regionId: 'linh_tieu_tien_son',
        interactIds: ['lt_truong_lao'],
        hint: { vi: 'Theo mũi tên lên Đại Điện bái kiến Trưởng Lão Thanh Vân.', en: 'Follow the arrow to meet Grand Elder Qingyun at the Main Hall.' },
      };
    case 'defeat_beasts':
      return {
        regionId: 'van_moc_son_coc',
        preferEnemy: true,
        hint: { vi: 'Sang Vân Mộc Sơn Cốc giao chiến yêu thú theo hướng mũi tên.', en: 'Hunt spirit beasts in Cloudwood Valley.' },
      };
    case 'defeat_boss':
      return {
        regionId: 'van_moc_son_coc',
        preferBoss: true,
        hint: { vi: 'Theo mũi tên tới Bãi Luyện Võ khiêu chiến Boss Mộc Lang Vương.', en: 'Follow the arrow to challenge the Timberwolf Alpha Boss.' },
      };
    case 'defeat_water_boss':
      return {
        regionId: 'huyen_ngoc_thuy_cac',
        preferBoss: true,
        hint: { vi: 'Theo mũi tên tới Liên Trì khiêu chiến Boss Huyền Thủy Giao Long.', en: 'Follow the arrow to challenge the Jade Flood Dragon Boss.' },
      };
    case 'defeat_sword_boss':
      return {
        regionId: 'linh_tieu_tien_son',
        preferBoss: true,
        hint: { vi: 'Theo mũi tên tới Kiếm Đỉnh thí luyện cùng Boss Kim Đan Kiếm Tôn.', en: 'Follow the arrow to challenge the Golden Core Sword Sovereign.' },
      };
    case 'market_trade':
      return {
        regionId: 'huyen_ngoc_thuy_cac',
        interactIds: ['tran_bao_cac_shop', 'chu_sap_cho'],
        hint: { vi: 'Tới Trân Bảo Các hoặc Phường Thị để mua bán vật phẩm.', en: 'Visit the Pavilion Emporium or Market to trade.' },
      };
    case 'daily_spar':
      return {
        interactIds: ['bia_kiem_co', 'bai_luyen_vo', 'lt_su_huynh'],
        preferEnemy: true,
        hint: { vi: 'Theo mũi tên tới Bia Kiếm Cổ / Bãi Luyện Võ luyện chiêu.', en: 'Follow the arrow to the Sparring Grounds.' },
      };
    case 'daily_fish':
      return {
        interactIds: ['bo_suoi_cau_ca', 'hn_cau_linh_ngu'],
        hint: { vi: 'Theo mũi tên ra Bến Câu Bờ Suối hoặc Bến Linh Ngư thả câu.', en: 'Follow the arrow to the Fishing Pier.' },
      };
    case 'daily_tea':
      return {
        regionId: 'thanh_khe_thon',
        interactIds: ['tra_chu'],
        hint: { vi: 'Theo mũi tên ghé Trà Quán Ven Đường thưởng trà.', en: 'Follow the arrow to the Roadside Tea Pavilion.' },
      };
  }
}

/* =========================================================
   HAND-PAINTED STUDIO GHIBLI ICON & PORTRAIT RESOLVERS
   ========================================================= */
const HERO_PORTRAITS: Record<string, string> = {
  diep_van_sinh: './art/m3_portrait_vansinh.png',
  to_mien: './art/m3_portrait_tomien.png',
  lam_thanh_dao: './art/m3_portrait_thanhdao.png',
  tham_mac: './art/m3_portrait_thanhy.png',
};

const NPC_SPRITE_PATHS: Record<string, string> = {
  npcDuocSu: './art/npc_duoc_su.png',
  npcTraChu: './art/npc_tra_chu.png',
  npcChuSap: './art/npc_chu_sap.png',
  npcGrandElder: './art/v240_npc_grand_elder.png',
  npcAlchemyMaster: './art/v240_npc_alchemy_master.png',
  npcSeniorBrother: './art/v240_npc_senior_brother.png',
};

export function getHeroPortrait(heroId: string): string {
  return HERO_PORTRAITS[heroId] || './art/m3_portrait_vansinh.png';
}

export function resolveNpcPortrait(npcSprite?: string, itemId?: string, kind?: string): string {
  if (npcSprite) {
    if (npcSprite.startsWith('./') || npcSprite.startsWith('art/')) return npcSprite;
    if (NPC_SPRITE_PATHS[npcSprite]) return NPC_SPRITE_PATHS[npcSprite];
  }
  if (itemId === 'hat_giong') return './art/seed_pot.png';
  if (itemId?.includes('truyen_tong')) return './art/v250_ico_sk_ult.png';
  if (itemId?.includes('cau_ca') || itemId?.includes('linh_ngu')) return './art/v250_ico_herb_lotus.png';
  if (itemId?.includes('bia_kiem') || itemId?.includes('luyen_vo')) return './art/v250_ico_wp_frost_sword.png';
  if (itemId?.includes('tu_linh') || itemId?.includes('thien')) return './art/v250_ico_cauldron.png';
  if (kind === 'gather') return './art/v250_ico_herb_clear.png';
  return './art/v250_ico_cauldron.png';
}

const ITEM_ICONS: Record<string, string> = {
  thanh_tam_thao: './art/v250_ico_herb_clear.png',
  truc_thanh_tam: './art/v250_ico_herb_clear.png',
  ca_chep_suoi: './art/v250_ico_herb_lotus.png',
  da_linh_thach: './art/v250_ico_ore_jade.png',
  tu_kim_sam: './art/v250_ico_herb_ginseng.png',
  bich_ngoc_khoang: './art/v250_ico_ore_jade.png',
  huyen_thiet: './art/v250_ico_ore_jade.png',
  yeu_dan_so_cap: './art/v250_ico_core_beast.png',
  moc_linh_hach: './art/v250_ico_core_beast.png',
  bach_lien_ngoc: './art/v250_ico_herb_lotus.png',
  han_ngoc_tinh: './art/v250_ico_ore_thunder.png',
  linh_ngu_ngoc: './art/v250_ico_core_dragon.png',
  giao_long_noi_dan: './art/v250_ico_core_dragon.png',
  kim_duong_linh_chi: './art/v250_ico_herb_lingzhi.png',
  thien_loi_tinh: './art/v250_ico_ore_thunder.png',
  kim_dan_kiem_tam: './art/v250_ico_core_dragon.png',
  hoi_nguyen_dan: './art/v250_ico_pill_vital.png',
  cuu_chuyen_hoi_huyet: './art/v250_ico_pill_blood.png',
  tu_khi_dan: './art/v250_ico_pill_qi.png',
  truc_co_dan: './art/v250_ico_pill_qi.png',
  huyen_thuy_kim_dan: './art/v250_ico_pill_qi.png',
  linh_thu_dan: './art/v250_ico_pill_gourd.png',
  kim_dan_dai_hoan: './art/v250_ico_pill_gourd.png',
};

const EQUIP_ICONS: Record<string, string> = {
  eq_quat_truc: './art/v250_ico_wp_fan.png',
  eq_kiem_thanh_suong: './art/v250_ico_wp_frost_sword.png',
  eq_huyen_ngoc_kiem: './art/v250_ico_wp_jade_glaive.png',
  eq_huyen_thuy_kiem: './art/v250_ico_wp_golden_sword.png',
  eq_linh_tieu_tien_kiem: './art/v250_ico_wp_golden_sword.png',
  eq_ao_son_thon: './art/v250_ico_robe_village.png',
  eq_van_vu_bao: './art/v250_ico_robe_cloud.png',
  eq_moc_linh_giap: './art/v250_ico_robe_cloud.png',
  eq_bach_lien_tien_bao: './art/v250_ico_robe_immortal.png',
  eq_kim_dan_dao_bao: './art/v250_ico_robe_immortal.png',
  eq_ngoc_thanh_khe: './art/v250_ico_jade_stream.png',
  eq_bich_ngoc_boi: './art/v250_ico_jade_stream.png',
  eq_yeu_dan_boi: './art/v250_ico_jade_stream.png',
  eq_giao_long_ngoc_boi: './art/v250_ico_jade_dragon.png',
  eq_hai_rom: './art/v250_ico_boots_cloud.png',
  eq_hai_dap_truc: './art/v250_ico_boots_cloud.png',
  eq_van_hai_tien_hai: './art/v250_ico_boots_cloud.png',
};

const MANUAL_ICONS: Record<string, string> = {
  tf_thanh_phong: './art/v250_ico_manual_scroll.png',
  tf_kim_than: './art/v250_ico_manual_book.png',
  tf_lang_ba: './art/v250_ico_manual_scroll.png',
  tf_huyen_thien: './art/v250_ico_manual_book.png',
};

const HERO_SKILL_ICONS: Record<string, string> = {
  diep_van_sinh: './art/v250_ico_sk_wind.png',
  to_mien: './art/v250_ico_sk_guqin.png',
  lam_thanh_dao: './art/v250_ico_sk_lotus.png',
  tham_mac: './art/v250_ico_sk_sword.png',
};

export function getItemIcon(itemId: string): string {
  return ITEM_ICONS[itemId] || './art/v250_ico_pill_qi.png';
}

export function getEquipIcon(equipId: string): string {
  return EQUIP_ICONS[equipId] || './art/v250_ico_wp_frost_sword.png';
}

export function getManualIcon(manualId: string): string {
  return MANUAL_ICONS[manualId] || './art/v250_ico_manual_scroll.png';
}

export function getHeroSkillIcon(heroId: string): string {
  return HERO_SKILL_ICONS[heroId] || './art/v250_ico_sk_wind.png';
}
