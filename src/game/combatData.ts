import type { BiText } from './data';
import type { RegionId } from './rpgSystems';

export type HeroId = 'diep_van_sinh' | 'to_mien' | 'lam_thanh_dao' | 'tham_mac';
export type BasicProjStyle = 'wind_blade' | 'sonic_arc' | 'petal_dart' | 'sword_arc';
export type UltimateVfxKind = 'leaf_storm' | 'zither_wave' | 'lotus_nova' | 'sword_rain';
export type EnemyVisualKind =
  | 'dummy'
  | 'leaf_spirit'
  | 'jade_golem'
  | 'treant_boss'
  | 'water_serpent'
  | 'jade_tortoise'
  | 'water_dragon_boss'
  | 'crane_sentinel'
  | 'thunder_spirit'
  | 'sword_sovereign_boss';

export interface HeroSkillKit {
  heroId: HeroId;
  basicName: BiText;
  basicShort: BiText;
  basicColor: number;
  basicAccent: number;
  basicStyle: BasicProjStyle;
  basicRange: number;
  basicSpeed: number;
  basicCooldown: number;
  basicDmgMult: number;

  /** 2nd Active Skill (Tâm Pháp Hộ Thể — Barrier + Shockwave + ATK Surge!) */
  artName: BiText;
  artShort: BiText;
  artColor: number;
  artAccent: number;
  artRadius: number;
  artCooldown: number;
  artStaminaCost: number;
  artDmgMult: number;
  artHealHp: number;
  artBuffSec: number;

  ultName: BiText;
  ultShort: BiText;
  ultColor: number;
  ultAccent: number;
  ultVfx: UltimateVfxKind;
  ultRadius: number;
  ultCooldown: number;
  ultStaminaCost: number;
  ultDmgMult: number;
  ultHealHp: number;
}

export interface EnemySpawnDef {
  id: string;
  regionId: RegionId;
  visual: EnemyVisualKind;
  name: BiText;
  title?: BiText;
  x: number;
  y: number;
  maxHp: number;
  atk: number;
  moveSpeed: number;
  aggroRadius: number;
  leashRadius: number;
  attackRange: number;
  attackWindup: number;
  attackCooldown: number;
  hostile: boolean;
  isBoss: boolean;
  bodyRadius: number;
  respawnSec: number;
  rewardQi: number;
  rewardStones: number;
  drops: Array<{ itemId: string; qty: number }>;
}

export const HERO_SKILL_KITS: Record<HeroId, HeroSkillKit> = {
  diep_van_sinh: {
    heroId: 'diep_van_sinh',
    basicName: { vi: 'Thanh Phong Phiến Khí', en: 'Emerald Fan Gale' },
    basicShort: { vi: 'Phiến Khí', en: 'Fan Gale' },
    basicColor: 0x44e8a4,
    basicAccent: 0xe6fff2,
    basicStyle: 'wind_blade',
    basicRange: 275,
    basicSpeed: 540,
    basicCooldown: 0.42,
    basicDmgMult: 1.0,

    artName: { vi: 'Thanh Phong Hộ Thể', en: 'Zephyr Ward' },
    artShort: { vi: 'Hộ Thể', en: 'Ward' },
    artColor: 0x52f2ba,
    artAccent: 0xffe68e,
    artRadius: 155,
    artCooldown: 5.5,
    artStaminaCost: 6,
    artDmgMult: 1.65,
    artHealHp: 22,
    artBuffSec: 5.0,

    ultName: { vi: 'Vạn Diệp Phong Bạo', en: 'Myriad Leaf Tempest' },
    ultShort: { vi: 'Phong Bạo', en: 'Tempest' },
    ultColor: 0x35d694,
    ultAccent: 0xffe484,
    ultVfx: 'leaf_storm',
    ultRadius: 180,
    ultCooldown: 6.4,
    ultStaminaCost: 8,
    ultDmgMult: 2.85,
    ultHealHp: 0,
  },
  to_mien: {
    heroId: 'to_mien',
    basicName: { vi: 'Cầm Âm Xuyên Vân', en: 'Cloud-Piercing Chord' },
    basicShort: { vi: 'Cầm Âm', en: 'Chord' },
    basicColor: 0x5cd8ff,
    basicAccent: 0xffe896,
    basicStyle: 'sonic_arc',
    basicRange: 295,
    basicSpeed: 515,
    basicCooldown: 0.44,
    basicDmgMult: 1.02,

    artName: { vi: 'Cầm Tâm Hộ Chú', en: 'Harmonic Aegis' },
    artShort: { vi: 'Hộ Chú', en: 'Aegis' },
    artColor: 0x62dcff,
    artAccent: 0xffe994,
    artRadius: 165,
    artCooldown: 5.6,
    artStaminaCost: 6,
    artDmgMult: 1.7,
    artHealHp: 20,
    artBuffSec: 5.2,

    ultName: { vi: 'Cửu Tiêu Tiên Khúc', en: 'Nine-Heavens Melody' },
    ultShort: { vi: 'Tiên Khúc', en: 'Melody' },
    ultColor: 0x62d4ff,
    ultAccent: 0xffdf78,
    ultVfx: 'zither_wave',
    ultRadius: 196,
    ultCooldown: 6.6,
    ultStaminaCost: 8,
    ultDmgMult: 2.75,
    ultHealHp: 0,
  },
  lam_thanh_dao: {
    heroId: 'lam_thanh_dao',
    basicName: { vi: 'Linh Thảo Phi Hoa', en: 'Spirit Petal Dart' },
    basicShort: { vi: 'Phi Hoa', en: 'Petals' },
    basicColor: 0xf690b6,
    basicAccent: 0x72f5c0,
    basicStyle: 'petal_dart',
    basicRange: 280,
    basicSpeed: 555,
    basicCooldown: 0.39,
    basicDmgMult: 0.96,

    artName: { vi: 'Thanh Liên Hồi Xuân', en: 'Lotus Renewal' },
    artShort: { vi: 'Hồi Xuân', en: 'Renew' },
    artColor: 0x6ef2bc,
    artAccent: 0xffb3cf,
    artRadius: 155,
    artCooldown: 5.4,
    artStaminaCost: 6,
    artDmgMult: 1.45,
    artHealHp: 42,
    artBuffSec: 5.0,

    ultName: { vi: 'Bách Thảo Linh Trận', en: 'Lotus Spirit Nova' },
    ultShort: { vi: 'Linh Trận', en: 'Lotus Nova' },
    ultColor: 0xf48fb1,
    ultAccent: 0x6ef2bc,
    ultVfx: 'lotus_nova',
    ultRadius: 175,
    ultCooldown: 6.4,
    ultStaminaCost: 8,
    ultDmgMult: 2.55,
    ultHealHp: 30,
  },
  tham_mac: {
    heroId: 'tham_mac',
    basicName: { vi: 'Thanh Sương Kiếm Khí', en: 'Azure Frost Slash' },
    basicShort: { vi: 'Kiếm Khí', en: 'Frost Slash' },
    basicColor: 0x7ceaff,
    basicAccent: 0xffffff,
    basicStyle: 'sword_arc',
    basicRange: 255,
    basicSpeed: 585,
    basicCooldown: 0.38,
    basicDmgMult: 1.12,

    artName: { vi: 'Hàn Sương Kiếm Cương', en: 'Frost Sword Aura' },
    artShort: { vi: 'Kiếm Cương', en: 'Blade Aura' },
    artColor: 0x80ecff,
    artAccent: 0xffe488,
    artRadius: 160,
    artCooldown: 5.5,
    artStaminaCost: 6,
    artDmgMult: 1.9,
    artHealHp: 18,
    artBuffSec: 5.5,

    ultName: { vi: 'Vạn Kiếm Quy Tông', en: 'Myriad Frost Swords' },
    ultShort: { vi: 'Vạn Kiếm', en: 'Sword Rain' },
    ultColor: 0x76e6ff,
    ultAccent: 0xffe488,
    ultVfx: 'sword_rain',
    ultRadius: 190,
    ultCooldown: 6.8,
    ultStaminaCost: 9,
    ultDmgMult: 3.1,
    ultHealHp: 0,
  },
};

export function getHeroSkillKit(heroId: string): HeroSkillKit {
  if (heroId in HERO_SKILL_KITS) {
    return HERO_SKILL_KITS[heroId as HeroId];
  }
  return HERO_SKILL_KITS.diep_van_sinh;
}

export const ENEMY_SPAWNS: EnemySpawnDef[] = [
  // Thanh Khê Thôn — Safe Wooden Martial Dummy beside Bamboo Grove Meditation Spot
  {
    id: 'tk_moc_nhan',
    regionId: 'thanh_khe_thon',
    visual: 'dummy',
    name: { vi: 'Mộc Nhân Thí Luyện', en: 'Martial Wooden Dummy' },
    x: 1615,
    y: 1110,
    maxHp: 140,
    atk: 0,
    moveSpeed: 0,
    aggroRadius: 0,
    leashRadius: 40,
    attackRange: 0,
    attackWindup: 1,
    attackCooldown: 2,
    hostile: false,
    isBoss: false,
    bodyRadius: 28,
    respawnSec: 6,
    rewardQi: 12,
    rewardStones: 4,
    drops: [],
  },

  // Vân Mộc Sơn Cốc — Spirit Beasts & Highland Boss
  {
    id: 'vm_thao_yeu_1',
    regionId: 'van_moc_son_coc',
    visual: 'leaf_spirit',
    name: { vi: 'Linh Thảo Mộc Yêu', en: 'Jade Leaf Spirit' },
    x: 825,
    y: 605,
    maxHp: 140,
    atk: 9,
    moveSpeed: 96,
    aggroRadius: 220,
    leashRadius: 310,
    attackRange: 64,
    attackWindup: 0.62,
    attackCooldown: 1.65,
    hostile: true,
    isBoss: false,
    bodyRadius: 26,
    respawnSec: 15,
    rewardQi: 24,
    rewardStones: 9,
    drops: [{ itemId: 'yeu_dan_so_cap', qty: 1 }],
  },
  {
    id: 'vm_thao_yeu_2',
    regionId: 'van_moc_son_coc',
    visual: 'leaf_spirit',
    name: { vi: 'Linh Thảo Mộc Yêu', en: 'Jade Leaf Spirit' },
    x: 455,
    y: 1005,
    maxHp: 140,
    atk: 9,
    moveSpeed: 96,
    aggroRadius: 215,
    leashRadius: 300,
    attackRange: 64,
    attackWindup: 0.62,
    attackCooldown: 1.65,
    hostile: true,
    isBoss: false,
    bodyRadius: 26,
    respawnSec: 15,
    rewardQi: 24,
    rewardStones: 9,
    drops: [
      { itemId: 'yeu_dan_so_cap', qty: 1 },
      { itemId: 'tu_kim_sam', qty: 1 },
    ],
  },
  {
    id: 'vm_thach_khoi_1',
    regionId: 'van_moc_son_coc',
    visual: 'jade_golem',
    name: { vi: 'Bích Ngọc Thạch Khôi', en: 'Emerald Stone Golem' },
    x: 1795,
    y: 495,
    maxHp: 210,
    atk: 13,
    moveSpeed: 82,
    aggroRadius: 215,
    leashRadius: 295,
    attackRange: 72,
    attackWindup: 0.72,
    attackCooldown: 1.9,
    hostile: true,
    isBoss: false,
    bodyRadius: 30,
    respawnSec: 18,
    rewardQi: 32,
    rewardStones: 14,
    drops: [
      { itemId: 'yeu_dan_so_cap', qty: 1 },
      { itemId: 'bich_ngoc_khoang', qty: 1 },
    ],
  },
  {
    id: 'vm_thach_khoi_2',
    regionId: 'van_moc_son_coc',
    visual: 'jade_golem',
    name: { vi: 'Bích Ngọc Thạch Khôi', en: 'Emerald Stone Golem' },
    x: 1995,
    y: 710,
    maxHp: 210,
    atk: 13,
    moveSpeed: 82,
    aggroRadius: 210,
    leashRadius: 290,
    attackRange: 72,
    attackWindup: 0.72,
    attackCooldown: 1.9,
    hostile: true,
    isBoss: false,
    bodyRadius: 30,
    respawnSec: 18,
    rewardQi: 32,
    rewardStones: 14,
    drops: [
      { itemId: 'yeu_dan_so_cap', qty: 1 },
      { itemId: 'huyen_thiet', qty: 1 },
    ],
  },
  {
    id: 'vm_boss_thu_vuong',
    regionId: 'van_moc_son_coc',
    visual: 'treant_boss',
    name: { vi: 'Vân Mộc Yêu Vương', en: 'Cloudwood Treant King' },
    title: { vi: 'Thủ Lĩnh Thí Luyện · Trúc Cơ', en: 'Valley Trial Boss · Foundation' },
    x: 1905,
    y: 1038,
    maxHp: 520,
    atk: 20,
    moveSpeed: 90,
    aggroRadius: 270,
    leashRadius: 330,
    attackRange: 108,
    attackWindup: 0.85,
    attackCooldown: 2.15,
    hostile: true,
    isBoss: true,
    bodyRadius: 42,
    respawnSec: 32,
    rewardQi: 95,
    rewardStones: 38,
    drops: [
      { itemId: 'moc_linh_hach', qty: 1 },
      { itemId: 'yeu_dan_so_cap', qty: 2 },
    ],
  },

  // Huyền Ngọc Thủy Các — Foundation-Tier Water Spirit Beasts & Flood-Dragon Boss!
  {
    id: 'hn_linh_xa_1',
    regionId: 'huyen_ngoc_thuy_cac',
    visual: 'water_serpent',
    name: { vi: 'Bích Thủy Linh Xà', en: 'Jade Water Serpent' },
    x: 785,
    y: 555,
    maxHp: 245,
    atk: 15,
    moveSpeed: 106,
    aggroRadius: 225,
    leashRadius: 300,
    attackRange: 68,
    attackWindup: 0.62,
    attackCooldown: 1.6,
    hostile: true,
    isBoss: false,
    bodyRadius: 28,
    respawnSec: 16,
    rewardQi: 45,
    rewardStones: 16,
    drops: [
      { itemId: 'yeu_dan_so_cap', qty: 1 },
      { itemId: 'bach_lien_ngoc', qty: 1 },
    ],
  },
  {
    id: 'hn_linh_xa_2',
    regionId: 'huyen_ngoc_thuy_cac',
    visual: 'water_serpent',
    name: { vi: 'Bích Thủy Linh Xà', en: 'Jade Water Serpent' },
    x: 470,
    y: 990,
    maxHp: 245,
    atk: 15,
    moveSpeed: 106,
    aggroRadius: 225,
    leashRadius: 300,
    attackRange: 68,
    attackWindup: 0.62,
    attackCooldown: 1.6,
    hostile: true,
    isBoss: false,
    bodyRadius: 28,
    respawnSec: 16,
    rewardQi: 45,
    rewardStones: 16,
    drops: [
      { itemId: 'yeu_dan_so_cap', qty: 1 },
      { itemId: 'bach_lien_ngoc', qty: 1 },
    ],
  },
  {
    id: 'hn_quy_yeu_1',
    regionId: 'huyen_ngoc_thuy_cac',
    visual: 'jade_tortoise',
    name: { vi: 'Hàn Ngọc Quy Yêu', en: 'Frost-Jade Tortoise' },
    x: 1965,
    y: 675,
    maxHp: 325,
    atk: 18,
    moveSpeed: 76,
    aggroRadius: 215,
    leashRadius: 290,
    attackRange: 74,
    attackWindup: 0.74,
    attackCooldown: 1.95,
    hostile: true,
    isBoss: false,
    bodyRadius: 32,
    respawnSec: 19,
    rewardQi: 58,
    rewardStones: 22,
    drops: [
      { itemId: 'yeu_dan_so_cap', qty: 1 },
      { itemId: 'han_ngoc_tinh', qty: 1 },
    ],
  },
  {
    id: 'hn_boss_giao_vuong',
    regionId: 'huyen_ngoc_thuy_cac',
    visual: 'water_dragon_boss',
    name: { vi: 'Huyền Thủy Giao Vương', en: 'Mystic Flood-Dragon King' },
    title: { vi: 'Thủy Yêu Vương · Bí Cảnh Trúc Cơ', en: 'Water Demon King · Foundation Sanctum' },
    x: 1895,
    y: 1025,
    maxHp: 820,
    atk: 26,
    moveSpeed: 96,
    aggroRadius: 285,
    leashRadius: 340,
    attackRange: 118,
    attackWindup: 0.86,
    attackCooldown: 2.1,
    hostile: true,
    isBoss: true,
    bodyRadius: 46,
    respawnSec: 34,
    rewardQi: 165,
    rewardStones: 65,
    drops: [
      { itemId: 'giao_long_noi_dan', qty: 1 },
      { itemId: 'han_ngoc_tinh', qty: 2 },
    ],
  },

  // Linh Tiêu Tiên Sơn — Celestial Sect Sentinels & Golden Core Sword Sovereign Boss!
  {
    id: 'lt_hac_khoi_loi_1',
    regionId: 'linh_tieu_tien_son',
    visual: 'crane_sentinel',
    name: { vi: 'Hạc Đạo Khôi Lỗi', en: 'Jade Crane Sentinel' },
    x: 800,
    y: 590,
    maxHp: 420,
    atk: 24,
    moveSpeed: 108,
    aggroRadius: 230,
    leashRadius: 310,
    attackRange: 74,
    attackWindup: 0.6,
    attackCooldown: 1.55,
    hostile: true,
    isBoss: false,
    bodyRadius: 30,
    respawnSec: 17,
    rewardQi: 85,
    rewardStones: 28,
    drops: [
      { itemId: 'thien_loi_tinh', qty: 1 },
      { itemId: 'yeu_dan_so_cap', qty: 1 },
    ],
  },
  {
    id: 'lt_hac_khoi_loi_2',
    regionId: 'linh_tieu_tien_son',
    visual: 'crane_sentinel',
    name: { vi: 'Hạc Đạo Khôi Lỗi', en: 'Jade Crane Sentinel' },
    x: 475,
    y: 985,
    maxHp: 420,
    atk: 24,
    moveSpeed: 108,
    aggroRadius: 230,
    leashRadius: 310,
    attackRange: 74,
    attackWindup: 0.6,
    attackCooldown: 1.55,
    hostile: true,
    isBoss: false,
    bodyRadius: 30,
    respawnSec: 17,
    rewardQi: 85,
    rewardStones: 28,
    drops: [
      { itemId: 'thien_loi_tinh', qty: 1 },
      { itemId: 'kim_duong_linh_chi', qty: 1 },
    ],
  },
  {
    id: 'lt_loi_van_tinh_1',
    regionId: 'linh_tieu_tien_son',
    visual: 'thunder_spirit',
    name: { vi: 'Lôi Vân Tinh Linh', en: 'Thundercloud Spirit' },
    x: 1965,
    y: 675,
    maxHp: 490,
    atk: 28,
    moveSpeed: 98,
    aggroRadius: 235,
    leashRadius: 310,
    attackRange: 84,
    attackWindup: 0.68,
    attackCooldown: 1.7,
    hostile: true,
    isBoss: false,
    bodyRadius: 32,
    respawnSec: 19,
    rewardQi: 110,
    rewardStones: 35,
    drops: [{ itemId: 'thien_loi_tinh', qty: 2 }],
  },
  {
    id: 'lt_boss_kiem_ton',
    regionId: 'linh_tieu_tien_son',
    visual: 'sword_sovereign_boss',
    name: { vi: 'Kim Đan Kiếm Tôn', en: 'Golden Core Sword Sovereign' },
    title: { vi: 'Kiếm Tôn Kim Đan · Linh Tiêu Đỉnh', en: 'Golden Core Master · Cloudspire Peak' },
    x: 1900,
    y: 1025,
    maxHp: 1350,
    atk: 38,
    moveSpeed: 104,
    aggroRadius: 295,
    leashRadius: 355,
    attackRange: 126,
    attackWindup: 0.82,
    attackCooldown: 1.95,
    hostile: true,
    isBoss: true,
    bodyRadius: 46,
    respawnSec: 38,
    rewardQi: 320,
    rewardStones: 125,
    drops: [
      { itemId: 'kim_dan_kiem_tam', qty: 1 },
      { itemId: 'thien_loi_tinh', qty: 2 },
    ],
  },
];
