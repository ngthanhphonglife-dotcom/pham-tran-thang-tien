import type { BiText } from './data';
import type { RegionId } from './rpgSystems';

export interface ZoneDef {
  id: string;
  name: BiText;
  shortName: BiText;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  ambience?: 'valley' | 'bamboo';
}

export interface InteractableDef {
  id: string;
  zoneId: string;
  kind: 'landmark' | 'teleport' | 'gather';
  name: BiText;
  actionLabel: BiText;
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
  dropItemId?: string;
  dropQty?: number;
  respawnSec?: number;
  nodeColor?: number;
  npcSprite?: string;
  questHook?: 'tend_seed' | 'daily_fish' | 'daily_tea' | 'gather_any';
}

export interface DepthOccluderDef {
  key: string;
  x: number;
  y: number;
  baseY: number;
}

export interface RegionWorldConfig {
  id: RegionId;
  mapArt: string;
  worldW: number;
  worldH: number;
  playerStart: { x: number; y: number };
  teleportPos: { x: number; y: number };
  zones: ZoneDef[];
  interactables: InteractableDef[];
  /** Exact walkable cobblestone road / courtyard / stair / bridge polygons in world px */
  walkPolys: Array<Array<[number, number]>>;
  /** Y-sorted 2.5D foreground roof / tree canopy / stall occluders */
  occluders: DepthOccluderDef[];
  lanterns: Array<{ x: number; y: number; r: number }>;
  koiPath?: Array<{ x: number; y: number }>;
  seedPotPos?: { x: number; y: number };
  petalsColor: number;
}

export const WORLD_W = 2400;
export const WORLD_H = 1350;
export const PLAYER_START = { x: 528, y: 472 };

const ux = (u: number) => Math.round(u * WORLD_W);
const vy = (v: number) => Math.round(v * WORLD_H);
const poly = (pts: Array<[number, number]>): Array<[number, number]> =>
  pts.map(([u, v]) => [ux(u), vy(v)]);

export const REGION_WORLDS: Record<'thanh_khe_thon' | 'van_moc_son_coc', RegionWorldConfig> = {
  thanh_khe_thon: {
    id: 'thanh_khe_thon',
    mapArt: './art/m5_map_thanh_khe.jpg',
    worldW: WORLD_W,
    worldH: WORLD_H,
    playerStart: { x: ux(0.215), y: vy(0.36) },
    teleportPos: { x: ux(0.285), y: vy(0.475) },
    petalsColor: 0xf7b2c4,
    seedPotPos: { x: ux(0.165), y: vy(0.365) },
    occluders: [
      // True 2.5D Y-sorted foreground canopies & stall roofs (player walks BEHIND when playerY < baseY!)
      { key: 'willow', x: ux(0.285), y: vy(0.11), baseY: vy(0.29) },
      { key: 'peach_top', x: ux(0.185), y: vy(0.04), baseY: vy(0.21) },
      { key: 'mid_tree', x: ux(0.285), y: vy(0.50), baseY: vy(0.655) },
      { key: 'stall_left', x: ux(0.055), y: vy(0.625), baseY: vy(0.75) },
      { key: 'stall_mid', x: ux(0.245), y: vy(0.625), baseY: vy(0.745) },
      { key: 'stall_bot', x: ux(0.065), y: vy(0.825), baseY: vy(0.955) },
      { key: 'bamboo_top', x: ux(0.705), y: vy(0.515), baseY: vy(0.735) },
      { key: 'tea_peach', x: ux(0.905), y: vy(0.22), baseY: vy(0.39) },
    ],
    lanterns: [
      { x: ux(0.125), y: vy(0.29), r: 58 },
      { x: ux(0.222), y: vy(0.225), r: 54 },
      { x: ux(0.555), y: vy(0.215), r: 54 },
      { x: ux(0.635), y: vy(0.275), r: 56 },
      { x: ux(0.168), y: vy(0.69), r: 54 },
      { x: ux(0.252), y: vy(0.69), r: 54 },
    ],
    koiPath: [
      { x: ux(0.44), y: vy(0.15) },
      { x: ux(0.39), y: vy(0.33) },
      { x: ux(0.42), y: vy(0.54) },
      { x: ux(0.51), y: vy(0.69) },
      { x: ux(0.57), y: vy(0.92) },
    ],
    zones: [
      {
        id: 'san_nha',
        name: { vi: 'Sân Nhà & Hạt Giống', en: 'Courtyard & Spirit Seed' },
        shortName: { vi: 'Sân Nhà', en: 'Courtyard' },
        color: '#7ab88f',
        x: 0, y: 0, w: ux(0.35), h: vy(0.56),
      },
      {
        id: 'bo_suoi',
        name: { vi: 'Bờ Suối Thanh Khê', en: 'Thanh Khê Stream' },
        shortName: { vi: 'Bờ Suối', en: 'Stream' },
        color: '#5fa8c9',
        x: ux(0.35), y: 0, w: ux(0.22), h: vy(1.0),
      },
      {
        id: 'y_quan',
        name: { vi: 'Y Quán Đầu Làng', en: 'Village Apothecary' },
        shortName: { vi: 'Y Quán', en: 'Apothecary' },
        color: '#d88476',
        x: ux(0.52), y: 0, w: ux(0.26), h: vy(0.52),
      },
      {
        id: 'tra_quan',
        name: { vi: 'Trà Quán Ven Đường', en: 'Roadside Tea Pavilion' },
        shortName: { vi: 'Trà Quán', en: 'Tea House' },
        color: '#d9a95c',
        x: ux(0.76), y: 0, w: ux(0.24), h: vy(0.55),
      },
      {
        id: 'phuong_thi',
        name: { vi: 'Sương Lam Phường Thị', en: 'Sương Lam Market' },
        shortName: { vi: 'Phường Thị', en: 'Market' },
        color: '#c9885b',
        x: 0, y: vy(0.56), w: ux(0.42), h: vy(0.44),
      },
      {
        id: 'rung_truc',
        name: { vi: 'Rừng Trúc Thanh Khê', en: 'Emerald Bamboo Grove' },
        shortName: { vi: 'Rừng Trúc', en: 'Bamboo Grove' },
        color: '#4c8a62',
        ambience: 'bamboo',
        x: ux(0.57), y: vy(0.52), w: ux(0.43), h: vy(0.48),
      },
    ],
    // Pixel-exact walkable cobblestone paths, courtyards, stairs & bridges (ZERO clipping through walls/houses/stalls/river!)
    walkPolys: [
      // 1. Home Courtyard paved stone (strictly inside courtyard walls, outside cottage roof & wooden picnic table)
      poly([[0.125, 0.355], [0.205, 0.308], [0.232, 0.335], [0.242, 0.392], [0.215, 0.422], [0.145, 0.395]]),
      // 2. Courtyard Stone Gate opening -> Central Crossroads -> Teleportation Array
      poly([[0.212, 0.388], [0.258, 0.392], [0.262, 0.44], [0.205, 0.44]]),
      poly([[0.19, 0.425], [0.352, 0.425], [0.355, 0.505], [0.275, 0.538], [0.185, 0.555], [0.175, 0.475]]),
      // 3. Upper Wooden Bridge deck
      poly([[0.325, 0.415], [0.415, 0.388], [0.505, 0.405], [0.51, 0.462], [0.415, 0.442], [0.328, 0.472]]),
      // 4. East Bank stone trail (Upper Bridge -> Apothecary Gate -> Stairs -> Stepping Stones -> Lower Bridge)
      poly([[0.475, 0.40], [0.565, 0.415], [0.755, 0.515], [0.708, 0.655], [0.642, 0.785], [0.585, 0.755], [0.642, 0.625], [0.658, 0.525], [0.482, 0.462]]),
      // 5. Apothecary Courtyard (inside courtyard gate, off house roof & outer stone wall)
      poly([[0.512, 0.35], [0.582, 0.298], [0.645, 0.345], [0.588, 0.405], [0.522, 0.425], [0.505, 0.385]]),
      // 6. Tea Pavilion stone stairs & stone tea table terrace
      poly([[0.715, 0.52], [0.768, 0.428], [0.812, 0.45], [0.76, 0.545]]),
      poly([[0.765, 0.412], [0.812, 0.362], [0.912, 0.372], [0.935, 0.462], [0.842, 0.482], [0.765, 0.455]]),
      // 7. Market stone stairs going south from crossroads
      poly([[0.182, 0.52], [0.238, 0.52], [0.242, 0.668], [0.178, 0.668]]),
      // 8. Sương Lam Market cobblestone plaza (strictly around the 3 stalls, NEVER on stall roofs!)
      poly([[0.168, 0.655], [0.245, 0.655], [0.248, 0.755], [0.355, 0.798], [0.475, 0.792], [0.475, 0.868], [0.265, 0.908], [0.172, 0.87], [0.155, 0.772]]),
      // 9. Dirt path from east of market stalls out onto the wooden Fishing Pier (avoids tree & wall!)
      poly([[0.335, 0.795], [0.365, 0.675], [0.435, 0.615], [0.412, 0.665], [0.385, 0.735], [0.385, 0.815]]),
      // 10. Lower Wooden Bridge deck
      poly([[0.452, 0.782], [0.55, 0.738], [0.635, 0.748], [0.64, 0.805], [0.55, 0.80], [0.462, 0.848]]),
      // 11. Bamboo Grove clearing & meditation mat (stays off boulders & stele)
      poly([[0.615, 0.745], [0.745, 0.735], [0.882, 0.785], [0.892, 0.892], [0.755, 0.908], [0.635, 0.835]]),
      // 12. Side clearing to Bamboo gather cluster
      poly([[0.665, 0.655], [0.745, 0.66], [0.745, 0.755], [0.665, 0.755]]),
    ],
    interactables: [
      {
        id: 'hat_giong',
        zoneId: 'san_nha',
        kind: 'landmark',
        questHook: 'tend_seed',
        name: { vi: 'Hạt Giống Kỳ Lạ', en: 'Mysterious Seed' },
        actionLabel: { vi: 'Chăm Hạt Giống', en: 'Tend Seed' },
        x: ux(0.165),
        y: vy(0.365),
        radius: 120,
        speaker: { vi: 'Hạt Giống Kỳ Lạ', en: 'Mysterious Seed' },
        dialogue: {
          vi: 'Chậu đất ấm lên khe khẽ, mầm xanh phát hào quang ngọc dịu nhẹ. Truyền một tia linh khí sẽ giúp mầm linh thảo nảy lá mới!',
          en: 'The clay pot warms gently as the jade sprout glows. Infusing Spirit Qi nurtures fresh medicinal leaves!',
        },
        actionBtnText: { vi: 'Tưới Linh Khí (+8 Linh khí · +1 Thanh Tâm Thảo)', en: 'Infuse Qi (+8 Qi · +1 Herb)' },
        qiGain: 8,
        stoneGain: 0,
        staminaCost: 2,
        dropItemId: 'thanh_tam_thao',
        dropQty: 1,
        hint: { vi: 'Mỗi lần chăm sóc tặng thêm Thanh Tâm Thảo để luyện đan.', en: 'Each tending yields Clear-Heart Herb for alchemy.' },
      },
      {
        id: 'truyen_tong_tk',
        zoneId: 'san_nha',
        kind: 'teleport',
        name: { vi: 'Truyền Tống Trận Cổ', en: 'Ancient Teleport Array' },
        actionLabel: { vi: 'Mở Truyền Tống', en: 'World Teleport' },
        x: ux(0.285),
        y: vy(0.475),
        radius: 125,
        speaker: { vi: 'Truyền Tống Trận Cổ', en: 'Ancient Teleportation Array' },
        dialogue: {
          vi: 'Trận pháp cổ nối liền Cửu Châu Tiên Vực. Đạt cảnh giới Luyện Khí Kỳ trở lên có thể truyền tống sang Vân Mộc Sơn Cốc và các tiên cảnh cao hơn!',
          en: 'Ancient array linking the Nine Realms. Reach Qi Condensation to teleport to Cloudwood Valley and beyond!',
        },
        actionBtnText: { vi: 'Mở Bản Đồ Thế Giới', en: 'Open World Map' },
        qiGain: 0,
        stoneGain: 0,
        staminaCost: 0,
        hint: { vi: 'Hoàn thành nhiệm vụ & đột phá cảnh giới để mở khóa vùng đất mới.', en: 'Complete quests & break through realms to unlock new lands.' },
      },
      {
        id: 'bo_suoi_cau_ca',
        zoneId: 'bo_suoi',
        kind: 'landmark',
        questHook: 'daily_fish',
        name: { vi: 'Bến Câu Bờ Suối', en: 'Riverside Fishing Pier' },
        actionLabel: { vi: 'Thả Câu Tĩnh Tâm', en: 'Go Fishing' },
        x: ux(0.415),
        y: vy(0.635),
        radius: 125,
        speaker: { vi: 'Bờ Suối Thanh Khê', en: 'Thanh Khê Stream' },
        dialogue: {
          vi: 'Nước suối trong veo thấy đàn cá chép vằn lượn lờ dưới tán sen hồng. Ngồi thả câu vừa tĩnh tâm vừa thu hoạch Cá Chép Suối luyện Hồi Nguyên Đan!',
          en: 'Koi glide beneath lotus pads. Casting a line calms the mind and catches Stream Koi for Vitality Pills!',
        },
        actionBtnText: { vi: 'Thả Câu (+6 Linh khí · +2 Linh thạch · +1 Cá)', en: 'Cast Line (+6 Qi · +2 Stones · +1 Koi)' },
        qiGain: 6,
        stoneGain: 2,
        staminaCost: 3,
        dropItemId: 'ca_chep_suoi',
        dropQty: 1,
        hint: { vi: 'Cá Chép Suối dùng chế tạo Hồi Nguyên Đan & Ngọc Bội Thanh Khê.', en: 'Used to brew Vitality Pills & craft Thanh Khê Jade.' },
      },
      {
        id: 'lao_duoc_su',
        zoneId: 'y_quan',
        kind: 'landmark',
        name: { vi: 'Lão Dược Sư', en: 'Elder Herbalist' },
        actionLabel: { vi: 'Gặp Lão Dược Sư', en: 'Visit Herbalist' },
        x: ux(0.575),
        y: vy(0.345),
        radius: 125,
        npcSprite: './art/npc_duoc_su.png',
        speaker: { vi: 'Lão Dược Sư', en: 'Elder Herbalist' },
        dialogue: {
          vi: '“Chào tiểu hữu! Phụ ta phân loại bó Thanh Tâm Thảo này, ta tặng chút linh thạch và chỉ mẹo luyện Tụ Khí Đan trong xưởng Chế Tạo nhé!”',
          en: '“Welcome! Help sort these Clear-Heart Herbs and I will share Spirit Stones and elixir tips!”',
        },
        actionBtnText: { vi: 'Phụ Phân Loại Thuốc (+6 Linh khí · +4 Linh thạch)', en: 'Sort Herbs (+6 Qi · +4 Stones)' },
        qiGain: 6,
        stoneGain: 4,
        staminaCost: 3,
        dropItemId: 'thanh_tam_thao',
        dropQty: 1,
        hint: { vi: 'Mở nút Chế Tạo góc trên phải để luyện Tụ Khí Đan từ thảo dược.', en: 'Open Crafting in the top-right to brew Qi Gathering Pills.' },
      },
      {
        id: 'tra_chu',
        zoneId: 'tra_quan',
        kind: 'landmark',
        questHook: 'daily_tea',
        name: { vi: 'Trà Chủ Thanh Khê', en: 'Tea Pavilion Master' },
        actionLabel: { vi: 'Thưởng Trà · Hồi Sức', en: 'Sip Tea & Rest' },
        x: ux(0.865),
        y: vy(0.425),
        radius: 130,
        npcSprite: './art/npc_tra_chu.png',
        speaker: { vi: 'Trà Chủ Thanh Khê', en: 'Tea Pavilion Master' },
        dialogue: {
          vi: '“Mời tiểu hữu dừng chân thưởng chén trà sen ấm nóng ngắm ruộng bậc thang! Uống xong thể lực dồi dào, tâm trí sảng khoái ngay.”',
          en: '“Pause for warm lotus tea overlooking the terraced fields! It refreshes both body and mind.”',
        },
        actionBtnText: { vi: 'Thưởng Trà (+8 Linh khí · Hồi +25 Thể lực)', en: 'Sip Tea (+8 Qi · +25 Stamina)' },
        qiGain: 8,
        stoneGain: 0,
        staminaCost: -25,
        hint: { vi: 'Bất cứ khi nào cạn thể lực, hãy ghé Trà Quán nghỉ chân miễn phí!', en: 'Visit anytime to restore Stamina for free!' },
      },
      {
        id: 'chu_sap_cho',
        zoneId: 'phuong_thi',
        kind: 'landmark',
        name: { vi: 'Chủ Sạp Sương Lam', en: 'Sương Lam Merchant' },
        actionLabel: { vi: 'Ghé Phường Thị', en: 'Visit Market' },
        x: ux(0.215),
        y: vy(0.76),
        radius: 135,
        npcSprite: './art/npc_chu_sap.png',
        speaker: { vi: 'Chủ Sạp Sương Lam', en: 'Sương Lam Merchant' },
        dialogue: {
          vi: '“Phường Thị hôm nay có nhiều mảnh Đá Linh Thạch mới gánh từ chân đồi về! Tiểu hữu giúp ta bày hàng sẽ được thưởng Linh Thạch & khoáng đá.”',
          en: '“Fresh Raw Spirit Ore just arrived from the hills! Lend a hand for Spirit Stones and ore.”',
        },
        actionBtnText: { vi: 'Phụ Sạp Chợ (+3 Linh khí · +5 Linh thạch · +1 Đá)', en: 'Help Stall (+3 Qi · +5 Stones · +1 Ore)' },
        qiGain: 3,
        stoneGain: 5,
        staminaCost: 3,
        dropItemId: 'da_linh_thach',
        dropQty: 1,
        hint: { vi: 'Dùng Linh Thạch & nguyên liệu để rèn Trang Bị theo Cảnh giới.', en: 'Use Spirit Stones & ore to forge Realm-tiered gear.' },
      },
      {
        id: 'bia_kiem_co',
        zoneId: 'rung_truc',
        kind: 'landmark',
        name: { vi: 'Chiếu Thiền & Bia Cổ', en: 'Bamboo Meditation Mat' },
        actionLabel: { vi: 'Luyện Công Rừng Trúc', en: 'Bamboo Training' },
        x: ux(0.835),
        y: vy(0.84),
        radius: 130,
        speaker: { vi: 'Rừng Trúc Thanh Khê', en: 'Emerald Bamboo Grove' },
        dialogue: {
          vi: 'Gió thổi qua rừng trúc xào xạc đầy linh khí. Ngồi luyện chiêu thức trên chiếu cói cạnh bia đá cổ giúp tăng mạnh Linh Khí và nhặt Trúc Thanh Tâm!',
          en: 'Qi-rich winds whisper through the bamboo. Practicing beside the ancient stele yields Spirit Qi and Jade Bamboo!',
        },
        actionBtnText: { vi: 'Luyện Công (+10 Linh khí · +1 Trúc Thanh Tâm)', en: 'Train (+10 Qi · +1 Bamboo)' },
        qiGain: 10,
        stoneGain: 1,
        staminaCost: 4,
        dropItemId: 'truc_thanh_tam',
        dropQty: 1,
        hint: { vi: 'Trúc Thanh Tâm dùng rèn Quạt Trúc, Đạo Bào và Hài Khinh Công.', en: 'Used to craft Bamboo Fan, Dao Robe & Wind Boots.' },
      },

      // Live Respawning Gatherable Resource Nodes (all placed cleanly on walkable margins!)
      {
        id: 'gather_tk_herb1',
        zoneId: 'san_nha',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Bụi Thanh Tâm Thảo', en: 'Clear-Heart Herb Patch' },
        actionLabel: { vi: 'Hái Thanh Tâm Thảo', en: 'Harvest Herb' },
        x: ux(0.14),
        y: vy(0.388),
        radius: 95,
        dropItemId: 'thanh_tam_thao',
        dropQty: 2,
        respawnSec: 22,
        nodeColor: 0x56d996,
        speaker: { vi: 'Bụi Thanh Tâm Thảo', en: 'Clear-Heart Herb Patch' },
        dialogue: { vi: 'Lá thảo mộc xanh biếc đọng sương sớm.', en: 'Dewy green herbs glowing gently.' },
        actionBtnText: { vi: 'Hái ngay', en: 'Harvest' },
        qiGain: 3,
        stoneGain: 0,
        staminaCost: 1,
        hint: { vi: 'Hồi sinh sau 22 giây.', en: 'Respawns in 22s.' },
      },
      {
        id: 'gather_tk_herb2',
        zoneId: 'y_quan',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Vườn Dược Thảo', en: 'Apothecary Herb Bed' },
        actionLabel: { vi: 'Hái Linh Thảo', en: 'Harvest Herb' },
        x: ux(0.625),
        y: vy(0.365),
        radius: 95,
        dropItemId: 'thanh_tam_thao',
        dropQty: 2,
        respawnSec: 24,
        nodeColor: 0x6ae6a5,
        speaker: { vi: 'Vườn Dược Thảo', en: 'Apothecary Herb Bed' },
        dialogue: { vi: 'Khóm thảo dược thơm ngát bên sân Y Quán.', en: 'Fragrant herbs beside the Apothecary.' },
        actionBtnText: { vi: 'Hái ngay', en: 'Harvest' },
        qiGain: 3,
        stoneGain: 0,
        staminaCost: 1,
        hint: { vi: 'Hồi sinh sau 24 giây.', en: 'Respawns in 24s.' },
      },
      {
        id: 'gather_tk_ore1',
        zoneId: 'y_quan',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Mỏ Đá Linh Thạch', en: 'Spirit Stone Outcrop' },
        actionLabel: { vi: 'Khai Đá Linh Thạch', en: 'Mine Spirit Ore' },
        x: ux(0.715),
        y: vy(0.51),
        radius: 95,
        dropItemId: 'da_linh_thach',
        dropQty: 2,
        respawnSec: 26,
        nodeColor: 0x72cff2,
        speaker: { vi: 'Mỏ Đá Linh Thạch', en: 'Spirit Stone Outcrop' },
        dialogue: { vi: 'Mạch đá lấp lánh ánh lam nhạt bên lối bậc thang.', en: 'Faint azure ore beside the hillside steps.' },
        actionBtnText: { vi: 'Khai thác', en: 'Mine' },
        qiGain: 3,
        stoneGain: 2,
        staminaCost: 2,
        hint: { vi: 'Hồi sinh sau 26 giây.', en: 'Respawns in 26s.' },
      },
      {
        id: 'gather_tk_bamboo1',
        zoneId: 'rung_truc',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Khóm Trúc Thanh Tâm', en: 'Jade Bamboo Cluster' },
        actionLabel: { vi: 'Chặt Trúc Thanh Tâm', en: 'Gather Bamboo' },
        x: ux(0.72),
        y: vy(0.69),
        radius: 95,
        dropItemId: 'truc_thanh_tam',
        dropQty: 2,
        respawnSec: 24,
        nodeColor: 0x4fc47c,
        speaker: { vi: 'Khóm Trúc Thanh Tâm', en: 'Jade Bamboo Cluster' },
        dialogue: { vi: 'Thân trúc thẳng tắp óng ánh sương mai.', en: 'Tall resilient emerald bamboo stalks.' },
        actionBtnText: { vi: 'Thu thập', en: 'Gather' },
        qiGain: 4,
        stoneGain: 0,
        staminaCost: 1,
        hint: { vi: 'Hồi sinh sau 24 giây.', en: 'Respawns in 24s.' },
      },
    ],
  },

  van_moc_son_coc: {
    id: 'van_moc_son_coc',
    mapArt: './art/m5_map_van_moc.jpg',
    worldW: WORLD_W,
    worldH: WORLD_H,
    playerStart: { x: ux(0.15), y: vy(0.48) },
    teleportPos: { x: ux(0.15), y: vy(0.48) },
    petalsColor: 0xaef2c0,
    occluders: [],
    lanterns: [
      { x: ux(0.842), y: vy(0.205), r: 58 },
      { x: ux(0.902), y: vy(0.22), r: 54 },
      { x: ux(0.792), y: vy(0.38), r: 58 },
      { x: ux(0.912), y: vy(0.435), r: 58 },
    ],
    zones: [
      {
        id: 'vm_truyen_tong',
        name: { vi: 'Đài Truyền Tống Vân Mộc', en: 'Cloudwood Teleport Plaza' },
        shortName: { vi: 'Đài Trận Pháp', en: 'Teleport Plaza' },
        color: '#46c79c',
        x: 0, y: vy(0.34), w: ux(0.34), h: vy(0.38),
      },
      {
        id: 'vm_ruong_sam',
        name: { vi: 'Ruộng Linh Thảo Mây', en: 'Cloud Herb Terraces' },
        shortName: { vi: 'Ruộng Dược', en: 'Herb Terraces' },
        color: '#a87de0',
        x: 0, y: 0, w: ux(0.52), h: vy(0.34),
      },
      {
        id: 'vm_tu_linh',
        name: { vi: 'Tụ Linh Trận Cổ', en: 'Ancient Spirit Array' },
        shortName: { vi: 'Tụ Linh Trận', en: 'Spirit Array' },
        color: '#e6c265',
        x: ux(0.15), y: vy(0.62), w: ux(0.40), h: vy(0.38),
      },
      {
        id: 'vm_mo_khoang',
        name: { vi: 'Mỏ Bích Ngọc & Huyền Thiết', en: 'Jade & Iron Mines' },
        shortName: { vi: 'Mỏ Linh Khoáng', en: 'Spirit Mines' },
        color: '#43b8c9',
        x: ux(0.56), y: 0, w: ux(0.44), h: vy(0.52),
      },
      {
        id: 'vm_luyen_vo',
        name: { vi: 'Bãi Thí Luyện Sơn Cốc', en: 'Valley Martial Grounds' },
        shortName: { vi: 'Bãi Thí Luyện', en: 'Trial Grounds' },
        color: '#c9885b',
        ambience: 'bamboo',
        x: ux(0.58), y: vy(0.52), w: ux(0.42), h: vy(0.48),
      },
    ],
    walkPolys: [
      poly([[0.04, 0.42], [0.24, 0.39], [0.29, 0.48], [0.24, 0.60], [0.06, 0.58]]),
      poly([[0.18, 0.42], [0.25, 0.25], [0.34, 0.26], [0.28, 0.44]]),
      poly([[0.24, 0.44], [0.43, 0.36], [0.56, 0.29], [0.65, 0.31], [0.64, 0.37], [0.55, 0.36], [0.45, 0.43], [0.27, 0.51]]),
      poly([[0.09, 0.56], [0.19, 0.58], [0.21, 0.76], [0.42, 0.71], [0.47, 0.83], [0.28, 0.93], [0.11, 0.88], [0.08, 0.70]]),
      poly([[0.60, 0.29], [0.86, 0.24], [0.92, 0.43], [0.82, 0.47], [0.66, 0.38]]),
      poly([[0.83, 0.42], [0.91, 0.44], [0.90, 0.65], [0.93, 0.82], [0.75, 0.91], [0.63, 0.82], [0.67, 0.66], [0.80, 0.58]]),
    ],
    interactables: [
      {
        id: 'truyen_tong_vm',
        zoneId: 'vm_truyen_tong',
        kind: 'teleport',
        name: { vi: 'Truyền Tống Trận Vân Mộc', en: 'Cloudwood Teleport Array' },
        actionLabel: { vi: 'Mở Truyền Tống', en: 'World Teleport' },
        x: ux(0.15),
        y: vy(0.48),
        radius: 130,
        speaker: { vi: 'Truyền Tống Trận Vân Mộc', en: 'Cloudwood Teleport Array' },
        dialogue: {
          vi: 'Trận pháp linh thạch sáng rực giữa sơn cốc mây mù. Có thể quay về Thanh Khê Thôn bất cứ lúc nào!',
          en: 'Spirit crystal array glowing in the misty valley. Return to Thanh Khê Village anytime!',
        },
        actionBtnText: { vi: 'Mở Bản Đồ Thế Giới', en: 'Open World Map' },
        qiGain: 0,
        stoneGain: 0,
        staminaCost: 0,
        hint: { vi: 'Dịch chuyển nhanh giữa các vùng đất đã mở khóa.', en: 'Fast-travel between unlocked regions.' },
      },
      {
        id: 'tu_linh_tran',
        zoneId: 'vm_tu_linh',
        kind: 'landmark',
        name: { vi: 'Tụ Linh Trận Cổ', en: 'Ancient Spirit Array' },
        actionLabel: { vi: 'Hấp Thu Tụ Linh Trận', en: 'Channel Qi Array' },
        x: ux(0.355),
        y: vy(0.755),
        radius: 135,
        speaker: { vi: 'Tụ Linh Trận Cổ', en: 'Ancient Spirit Array' },
        dialogue: {
          vi: 'Những trụ đá khắc cổ văn tỏa sương linh khí dày đặc gấp đôi sơn thôn! Ngồi dẫn khí tại đây giúp đột phá cực nhanh.',
          en: 'Runed stone pillars radiate dense spiritual mist! Channeling Qi here accelerates breakthroughs dramatically.',
        },
        actionBtnText: { vi: 'Hấp Thu Linh Khí (+22 Linh khí · +3 Linh thạch)', en: 'Channel Qi (+22 Qi · +3 Stones)' },
        qiGain: 22,
        stoneGain: 3,
        staminaCost: 4,
        hint: { vi: 'Kết hợp mặc Ngọc Bội Linh Phẩm để nhận thêm linh khí.', en: 'Equip Spirit-tier Jade Pendant for bonus Qi.' },
      },
      {
        id: 'bai_luyen_vo',
        zoneId: 'vm_luyen_vo',
        kind: 'landmark',
        name: { vi: 'Bãi Thí Luyện Vân Mộc', en: 'Valley Martial Dummies' },
        actionLabel: { vi: 'Thí Luyện Võ Đạo', en: 'Martial Sparring' },
        x: ux(0.83),
        y: vy(0.73),
        radius: 140,
        speaker: { vi: 'Bãi Thí Luyện Sơn Cốc', en: 'Valley Martial Grounds' },
        dialogue: {
          vi: 'Khu luyện võ với hình nhân gỗ và giá binh khí giữa rừng trúc núi cao. Rèn chiêu thức tại đây thu được nhiều Linh Khí & Linh Thạch!',
          en: 'Highland training grounds with wooden dummies. Practicing forms yields abundant Spirit Qi & Stones!',
        },
        actionBtnText: { vi: 'Thí Luyện (+20 Linh khí · +6 Linh thạch)', en: 'Spar (+20 Qi · +6 Stones)' },
        qiGain: 20,
        stoneGain: 6,
        staminaCost: 5,
        hint: { vi: 'Hồi thể lực bằng Hồi Nguyên Đan hoặc ghé Trà Quán Thanh Khê.', en: 'Restore Stamina via Vitality Pills or Tea House.' },
      },
      {
        id: 'gather_vm_ginseng',
        zoneId: 'vm_ruong_sam',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Khóm Tử Kim Sâm', en: 'Violet Gold Ginseng' },
        actionLabel: { vi: 'Hái Tử Kim Sâm', en: 'Harvest Ginseng' },
        x: ux(0.28),
        y: vy(0.295),
        radius: 110,
        dropItemId: 'tu_kim_sam',
        dropQty: 2,
        respawnSec: 25,
        nodeColor: 0xd987f2,
        speaker: { vi: 'Khóm Tử Kim Sâm', en: 'Violet Gold Ginseng' },
        dialogue: { vi: 'Linh thảo bậc Luyện Khí tỏa hương thơm dịu.', en: 'Rare spirit ginseng glowing softly.' },
        actionBtnText: { vi: 'Hái ngay', en: 'Harvest' },
        qiGain: 8,
        stoneGain: 1,
        staminaCost: 2,
        hint: { vi: 'Dùng chế tạo Trúc Cơ Linh Đan & Vân Vũ Thanh Bào.', en: 'Used for Foundation Elixir & Cloudmist Robe.' },
      },
      {
        id: 'gather_vm_jade',
        zoneId: 'vm_mo_khoang',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Mạch Bích Ngọc Khoáng', en: 'Emerald Crystal Vein' },
        actionLabel: { vi: 'Khai Bích Ngọc', en: 'Mine Jade Crystal' },
        x: ux(0.695),
        y: vy(0.355),
        radius: 110,
        dropItemId: 'bich_ngoc_khoang',
        dropQty: 2,
        respawnSec: 26,
        nodeColor: 0x3ef0b4,
        speaker: { vi: 'Mạch Bích Ngọc Khoáng', en: 'Emerald Crystal Vein' },
        dialogue: { vi: 'Tinh thể ngọc bích phát sáng rực rỡ ven vách đá.', en: 'Luminous emerald spirit crystals.' },
        actionBtnText: { vi: 'Khai khoáng', en: 'Mine' },
        qiGain: 8,
        stoneGain: 3,
        staminaCost: 2,
        hint: { vi: 'Nguyên liệu cốt lõi rèn Trang Bị Linh Phẩm.', en: 'Key material for Spirit-tier equipment.' },
      },
      {
        id: 'gather_vm_iron',
        zoneId: 'vm_mo_khoang',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Quặng Huyền Thiết Thô', en: 'Mystic Iron Mine' },
        actionLabel: { vi: 'Khai Huyền Thiết', en: 'Mine Dark Iron' },
        x: ux(0.84),
        y: vy(0.30),
        radius: 115,
        dropItemId: 'huyen_thiet',
        dropQty: 2,
        respawnSec: 28,
        nodeColor: 0x8ea9cc,
        speaker: { vi: 'Quặng Huyền Thiết Thô', en: 'Mystic Iron Mine' },
        dialogue: { vi: 'Quặng sắt đen nặng tay cạnh cửa hầm mỏ.', en: 'Dense black iron beside the mine shaft.' },
        actionBtnText: { vi: 'Khai khoáng', en: 'Mine' },
        qiGain: 7,
        stoneGain: 3,
        staminaCost: 2,
        hint: { vi: 'Rèn Thanh Sương Linh Kiếm & Hài Đạp Trúc.', en: 'Forges Azure Frost Sword & Bamboo Boots.' },
      },
    ],
  },
};

export const ZONES = REGION_WORLDS.thanh_khe_thon.zones;
export const INTERACTABLES = REGION_WORLDS.thanh_khe_thon.interactables;
