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
  w: number;
  h: number;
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
  /** Interior obstacle cutouts (tables, mortars, altars) subtracted from walkPolys */
  blockedPolys?: Array<Array<[number, number]>>;
  /** Y-sorted 2.5D foreground roof / tree canopy / bridge handrail / wall / monolith occluders */
  occluders: DepthOccluderDef[];
  lanterns: Array<{ x: number; y: number; r: number }>;
  koiPath?: Array<{ x: number; y: number }>;
  waterShimmerPath?: Array<{ x: number; y: number; w: number }>;
  waterfalls?: Array<{ x: number; y: number; w: number; h: number }>;
  chimneys?: Array<{ x: number; y: number }>;
  mistZones?: Array<{ x: number; y: number; rx: number; ry: number }>;
  seedPotPos?: { x: number; y: number };
  petalsColor: number;
}

export const WORLD_W = 2400;
export const WORLD_H = 1350;
export const PLAYER_START = { x: 516, y: 486 };

const ux = (u: number) => Math.round(u * WORLD_W);
const vy = (v: number) => Math.round(v * WORLD_H);
const poly = (pts: Array<[number, number]>): Array<[number, number]> =>
  pts.map(([u, v]) => [ux(u), vy(v)]);

import type { PlayableRegionId } from './modularData';
export const REGION_WORLDS: Record<PlayableRegionId, RegionWorldConfig> = {
  thanh_khe_thon: {
    id: 'thanh_khe_thon',
    mapArt: './art/m5_map_thanh_khe.jpg',
    worldW: WORLD_W,
    worldH: WORLD_H,
    playerStart: { x: 480, y: 505 },
    teleportPos: { x: 2115, y: 1150 },
    petalsColor: 0xf7b2c4,
    seedPotPos: { x: 365, y: 495 },
    occluders: [],
    lanterns: [],
    chimneys: [
      { x: 540, y: 205 },
      { x: 1525, y: 195 },
    ],
    mistZones: [
      { x: 1020, y: 120, rx: 320, ry: 72 },
      { x: 1820, y: 140, rx: 360, ry: 76 },
      { x: 1120, y: 810, rx: 210, ry: 58 },
      { x: 2115, y: 1145, rx: 240, ry: 90 },
    ],
    waterShimmerPath: [
      { x: 1045, y: 40, w: 110 },
      { x: 1020, y: 220, w: 125 },
      { x: 980, y: 420, w: 135 },
      { x: 995, y: 620, w: 145 },
      { x: 1095, y: 815, w: 165 },
      { x: 1235, y: 1015, w: 175 },
      { x: 1355, y: 1245, w: 175 },
    ],
    koiPath: [
      { x: 1020, y: 180 },
      { x: 980, y: 420 },
      { x: 998, y: 650 },
      { x: 1110, y: 840 },
      { x: 1255, y: 1040 },
      { x: 1365, y: 1265 },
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
        id: 'bi_canh_truyen_tong',
        name: { vi: 'Cổ Trận Bí Cảnh', en: 'Secret Teleport Sanctuary' },
        shortName: { vi: 'Cổ Trận', en: 'Secret Array' },
        color: '#46d4a4',
        ambience: 'bamboo',
        x: ux(0.79), y: vy(0.72), w: ux(0.21), h: vy(0.28),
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
    // Pixel-tight walkable cobblestone paths, courtyards, stairs & bridge decks (ZERO wall/fence/stall/water clipping!)
    walkPolys: [
      // 1. Home Courtyard flagstones (off cottage, wooden picket fence, vegetable beds & wooden picnic table)
      poly([[0.145, 0.362], [0.168, 0.335], [0.222, 0.304], [0.236, 0.315], [0.234, 0.362], [0.262, 0.388], [0.256, 0.418], [0.214, 0.416], [0.184, 0.392]]),
      // 2. Courtyard Gate opening strictly between the two stone posts
      poly([[0.224, 0.398], [0.258, 0.398], [0.262, 0.456], [0.218, 0.456]]),
      // 3. Central Crossroads & Teleport Array (strictly south of courtyard wall & north of market wall)
      poly([[0.214, 0.452], [0.342, 0.435], [0.348, 0.495], [0.268, 0.532], [0.232, 0.562], [0.182, 0.562], [0.185, 0.492]]),
      // 4. Upper Wooden Bridge deck (strictly between handrails)
      poly([[0.332, 0.432], [0.412, 0.402], [0.482, 0.418], [0.482, 0.446], [0.412, 0.430], [0.335, 0.464]]),
      // 5. East Bank dirt & stepping-stone trail (strictly south of Apothecary front stone wall)
      poly([[0.472, 0.418], [0.525, 0.415], [0.558, 0.445], [0.652, 0.495], [0.742, 0.515], [0.715, 0.565], [0.695, 0.672], [0.635, 0.778], [0.598, 0.752], [0.648, 0.665], [0.658, 0.555], [0.545, 0.485], [0.475, 0.452]]),
      // 6. Apothecary Gate opening (west gate) & courtyard flagstones
      poly([[0.516, 0.372], [0.556, 0.372], [0.560, 0.432], [0.514, 0.432]]),
      poly([[0.524, 0.345], [0.585, 0.308], [0.642, 0.345], [0.612, 0.382], [0.554, 0.398], [0.520, 0.378]]),
      // 7. Tea Pavilion stone stairs & terrace (strictly inside wooden fence)
      poly([[0.718, 0.515], [0.768, 0.432], [0.808, 0.452], [0.755, 0.535]]),
      poly([[0.765, 0.432], [0.812, 0.378], [0.904, 0.382], [0.916, 0.442], [0.842, 0.448], [0.775, 0.458]]),
      // 8. Market stone stairs
      poly([[0.184, 0.552], [0.232, 0.552], [0.232, 0.662], [0.184, 0.662]]),
      // 9. Sương Lam Market cobblestone avenue & plaza (strictly around all 3 stalls, baskets & cart)
      poly([[0.184, 0.655], [0.238, 0.655], [0.242, 0.808], [0.178, 0.808]]),
      poly([[0.175, 0.802], [0.285, 0.802], [0.395, 0.822], [0.468, 0.805], [0.468, 0.858], [0.362, 0.888], [0.205, 0.892], [0.175, 0.845]]),
      // 10. Market east dirt bank -> wooden fishing pier deck (off mid-tree & drying rack)
      poly([[0.388, 0.825], [0.382, 0.678], [0.432, 0.612], [0.456, 0.630], [0.408, 0.688], [0.422, 0.742], [0.462, 0.815]]),
      // 11. Lower Wooden Bridge deck (strictly between handrails)
      poly([[0.452, 0.812], [0.545, 0.752], [0.618, 0.758], [0.618, 0.788], [0.545, 0.782], [0.462, 0.842]]),
      // 12. Bamboo Grove clearing & meditation mat (strictly off bamboo trunks, rocks & ancient stele)
      poly([[0.610, 0.762], [0.672, 0.752], [0.728, 0.788], [0.798, 0.812], [0.892, 0.822], [0.882, 0.895], [0.768, 0.902], [0.665, 0.845], [0.615, 0.798]]),
      // 13. Open alcove in front of Bamboo gather node
      poly([[0.655, 0.715], [0.718, 0.715], [0.718, 0.785], [0.655, 0.785]]),
    ],
    blockedPolys: [
      // Tea stone table + stools
      poly([[0.888, 0.400], [0.945, 0.400], [0.945, 0.452], [0.888, 0.452]]),
      // Apothecary stone mortar & herb bowls
      poly([[0.578, 0.352], [0.616, 0.352], [0.616, 0.392], [0.578, 0.392]]),
    ],
    interactables: [
      {
        id: 'hat_giong',
        zoneId: 'san_nha',
        kind: 'landmark',
        questHook: 'tend_seed',
        name: { vi: 'Hạt Giống Kỳ Lạ', en: 'Mysterious Seed' },
        actionLabel: { vi: 'Chăm Hạt Giống', en: 'Tend Seed' },
        x: 365,
        y: 495,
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
        zoneId: 'bi_canh_truyen_tong',
        kind: 'teleport',
        name: { vi: 'Cổ Truyền Tống Trận', en: 'Secret Ancient Teleport Array' },
        actionLabel: { vi: 'Kích Hoạt Cổ Trận', en: 'Activate Array' },
        x: 2115,
        y: 1150,
        radius: 135,
        speaker: { vi: 'Cổ Truyền Tống Trận (Bí Cảnh)', en: 'Secret Ancient Teleportation Array' },
        dialogue: {
          vi: 'Ẩn sâu sau rừng trúc sương mù là tòa Cổ Truyền Tống Trận bị thời gian vùi lấp. Các cổ văn ngọc bích khẽ phát sáng — đạt Luyện Khí Kỳ trở lên có thể dẫn linh khí vượt không gian sang Vân Mộc Sơn Cốc!',
          en: 'Hidden deep beyond the misty bamboo forest lies an ancient forgotten Teleportation Array. Reach Qi Condensation to channel Qi across realms into Cloudwood Valley!',
        },
        actionBtnText: { vi: 'Mở Bản Đồ Truyền Tống', en: 'Open Teleport Map' },
        qiGain: 0,
        stoneGain: 0,
        staminaCost: 0,
        hint: { vi: 'Bí cảnh cổ trận ẩn sâu phía Đông Nam Rừng Trúc — đứng vào tâm trận để truyền tống!', en: 'Secret ancient array hidden deep behind the South-East Bamboo Grove.' },
      },
      {
        id: 'bo_suoi_cau_ca',
        zoneId: 'bo_suoi',
        kind: 'landmark',
        questHook: 'daily_fish',
        name: { vi: 'Bến Câu Bờ Suối', en: 'Riverside Fishing Pier' },
        actionLabel: { vi: 'Thả Câu Tĩnh Tâm', en: 'Go Fishing' },
        x: 865,
        y: 725,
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
        x: 1445,
        y: 472,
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
        x: 2040,
        y: 538,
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
        x: 545,
        y: 1020,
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
        x: 1730,
        y: 1120,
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

      // Live Respawning Gatherable Resource Nodes
      {
        id: 'gather_tk_herb1',
        zoneId: 'san_nha',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Bụi Thanh Tâm Thảo', en: 'Clear-Heart Herb Patch' },
        actionLabel: { vi: 'Hái Thanh Tâm Thảo', en: 'Harvest Herb' },
        x: 238,
        y: 558,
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
        x: 1685,
        y: 480,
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
        x: 1665,
        y: 695,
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
        x: 1720,
        y: 910,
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
    playerStart: { x: 365, y: 655 },
    teleportPos: { x: 365, y: 655 },
    petalsColor: 0xaef2c0,
    occluders: [],
    lanterns: [],
    chimneys: [
      { x: 1860, y: 290 },
    ],
    waterfalls: [
      { x: 1315, y: 25, w: 145, h: 160 },
      { x: 1345, y: 1210, w: 155, h: 155 },
    ],
    mistZones: [
      { x: 320, y: 170, rx: 320, ry: 92 },
      { x: 1315, y: 150, rx: 340, ry: 78 },
      { x: 1320, y: 655, rx: 240, ry: 72 },
      { x: 860, y: 1050, rx: 260, ry: 82 },
      { x: 1340, y: 1250, rx: 240, ry: 74 },
    ],
    waterShimmerPath: [
      { x: 1310, y: 40, w: 135 },
      { x: 1285, y: 260, w: 145 },
      { x: 1300, y: 500, w: 155 },
      { x: 1335, y: 760, w: 165 },
      { x: 1315, y: 1020, w: 165 },
      { x: 1350, y: 1280, w: 175 },
    ],
    zones: [
      {
        id: 'vm_truyen_tong',
        name: { vi: 'Đài Truyền Tống Vân Mộc', en: 'Cloudwood Teleport Plaza' },
        shortName: { vi: 'Đài Trận Pháp', en: 'Teleport Plaza' },
        color: '#46c79c',
        x: 0, y: vy(0.36), w: ux(0.26), h: vy(0.34),
      },
      {
        id: 'vm_ruong_sam',
        name: { vi: 'Ruộng Linh Thảo Mây', en: 'Cloud Herb Terraces' },
        shortName: { vi: 'Ruộng Dược', en: 'Herb Terraces' },
        color: '#a87de0',
        x: 0, y: 0, w: ux(0.50), h: vy(0.45),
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
    walkPolys: [],
    interactables: [
      {
        id: 'truyen_tong_vm',
        zoneId: 'vm_truyen_tong',
        kind: 'teleport',
        name: { vi: 'Truyền Tống Trận Vân Mộc', en: 'Cloudwood Teleport Array' },
        actionLabel: { vi: 'Mở Truyền Tống', en: 'World Teleport' },
        x: 365,
        y: 655,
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
        x: 855,
        y: 1055,
        radius: 140,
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
        name: { vi: 'Bãi Thí Luyện Vân Mộc', en: 'Valley Martial Grounds' },
        actionLabel: { vi: 'Thí Luyện Võ Đạo', en: 'Martial Sparring' },
        x: 1905,
        y: 1035,
        radius: 140,
        speaker: { vi: 'Bãi Thí Luyện Sơn Cốc', en: 'Valley Martial Grounds' },
        dialogue: {
          vi: 'Khu luyện võ cổ xưa giữa rừng trúc núi cao. Rèn chiêu thức tại đây thu được nhiều Linh Khí & Linh Thạch!',
          en: 'Highland training grounds among mountain bamboo. Practicing forms yields abundant Spirit Qi & Stones!',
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
        x: 760,
        y: 475,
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
        x: 1685,
        y: 590,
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
        x: 2065,
        y: 520,
        radius: 115,
        dropItemId: 'huyen_thiet',
        dropQty: 2,
        respawnSec: 28,
        nodeColor: 0x8ea9cc,
        speaker: { vi: 'Quặng Huyền Thiết Thô', en: 'Mystic Iron Mine' },
        dialogue: { vi: 'Quặng sắt đen nặng tay cạnh cụm tinh thể linh thạch.', en: 'Dense black iron beside the crystal outcrop.' },
        actionBtnText: { vi: 'Khai khoáng', en: 'Mine' },
        qiGain: 7,
        stoneGain: 3,
        staminaCost: 2,
        hint: { vi: 'Rèn Thanh Sương Linh Kiếm & Hài Đạp Trúc.', en: 'Forges Azure Frost Sword & Bamboo Boots.' },
      },
    ],
  },

  huyen_ngoc_thuy_cac: {
    id: 'huyen_ngoc_thuy_cac',
    mapArt: './art/m5_map_van_moc.jpg',
    worldW: WORLD_W,
    worldH: WORLD_H,
    playerStart: { x: 350, y: 660 },
    teleportPos: { x: 350, y: 660 },
    petalsColor: 0xffc6d9,
    occluders: [],
    lanterns: [],
    chimneys: [{ x: 1895, y: 295 }],
    mistZones: [
      { x: 1280, y: 160, rx: 380, ry: 86 },
      { x: 1290, y: 745, rx: 310, ry: 78 },
      { x: 1895, y: 1025, rx: 280, ry: 88 },
      { x: 760, y: 1050, rx: 240, ry: 74 },
    ],
    waterShimmerPath: [
      { x: 1285, y: 40, w: 230 },
      { x: 1285, y: 260, w: 245 },
      { x: 1290, y: 500, w: 250 },
      { x: 1300, y: 760, w: 260 },
      { x: 1285, y: 1020, w: 250 },
      { x: 1305, y: 1280, w: 260 },
    ],
    koiPath: [
      { x: 1245, y: 160 },
      { x: 1315, y: 410 },
      { x: 1265, y: 720 },
      { x: 1335, y: 980 },
      { x: 1275, y: 1240 },
    ],
    zones: [
      {
        id: 'hn_truyen_tong',
        name: { vi: 'Tây Hồ Truyền Tống Đài', en: 'West Lake Teleport Plaza' },
        shortName: { vi: 'Tây Hồ Đài', en: 'Teleport Plaza' },
        color: '#52e8c4',
        x: 0, y: vy(0.35), w: ux(0.26), h: vy(0.32),
      },
      {
        id: 'hn_thuy_cac',
        name: { vi: 'Thủy Các Nổi & Bến Linh Ngư', en: 'Floating Pavilion & Koi Pier' },
        shortName: { vi: 'Thủy Các Nổi', en: 'Water Pavilion' },
        color: '#63d8e8',
        x: ux(0.22), y: 0, w: ux(0.32), h: vy(0.48),
      },
      {
        id: 'hn_bach_lien',
        name: { vi: 'Bạch Liên Dược Trì', en: 'White Lotus Sanctuary' },
        shortName: { vi: 'Bạch Liên Trì', en: 'Lotus Garden' },
        color: '#f2a2c4',
        ambience: 'bamboo',
        x: 0, y: vy(0.62), w: ux(0.50), h: vy(0.38),
      },
      {
        id: 'hn_tran_bao',
        name: { vi: 'Trân Bảo Các Thủy Thành', en: 'Jade Pavilion Emporium' },
        shortName: { vi: 'Trân Bảo Các', en: 'Emporium' },
        color: '#f2c866',
        x: ux(0.56), y: 0, w: ux(0.44), h: vy(0.52),
      },
      {
        id: 'hn_lien_tri_boss',
        name: { vi: 'Liên Trì Bí Cảnh Trúc Cơ', en: 'Foundation Lotus Sanctum' },
        shortName: { vi: 'Liên Trì Bí Cảnh', en: 'Boss Sanctum' },
        color: '#58b8ff',
        ambience: 'bamboo',
        x: ux(0.56), y: vy(0.52), w: ux(0.44), h: vy(0.48),
      },
    ],
    walkPolys: [],
    interactables: [
      {
        id: 'truyen_tong_hn',
        zoneId: 'hn_truyen_tong',
        kind: 'teleport',
        name: { vi: 'Truyền Tống Trận Thủy Các', en: 'Lake Teleportation Array' },
        actionLabel: { vi: 'Mở Truyền Tống', en: 'World Teleport' },
        x: 350,
        y: 660,
        radius: 130,
        speaker: { vi: 'Truyền Tống Trận Huyền Ngọc', en: 'Mystic Jade Teleport Array' },
        dialogue: {
          vi: 'Cổ trận ngọc bích bên bờ Hồ Sen tỏa sương linh khí mát lành — dịch chuyển tự do giữa Thanh Khê Thôn, Vân Mộc Sơn Cốc và Huyền Ngọc Thủy Các!',
          en: 'Ancient jade array beside the Lotus Lake — travel freely between Thanh Khê, Cloudwood Valley, and Jade Pavilions!',
        },
        actionBtnText: { vi: 'Mở Bản Đồ Thế Giới', en: 'Open World Map' },
        qiGain: 0,
        stoneGain: 0,
        staminaCost: 0,
        hint: { vi: 'Dịch chuyển nhanh qua các vùng đất đã mở.', en: 'Fast-travel across unlocked realms.' },
      },
      {
        id: 'hn_cau_linh_ngu',
        zoneId: 'hn_thuy_cac',
        kind: 'landmark',
        questHook: 'daily_fish',
        name: { vi: 'Bến Câu Linh Ngư Ngọc', en: 'Jade Spirit Koi Pier' },
        actionLabel: { vi: 'Câu Linh Ngư Quý', en: 'Fish Spirit Koi' },
        x: 985,
        y: 485,
        radius: 125,
        speaker: { vi: 'Bến Câu Thủy Các Nổi', en: 'Floating Pavilion Koi Pier' },
        dialogue: {
          vi: 'Mặt hồ ngọc trong vắt thấy từng đàn Linh Ngư vảy bạc bơi quanh lá sen! Câu được Linh Ngư Ngọc có thể bán giá cao ở Trân Bảo Các hoặc luyện Tiên Đan.',
          en: 'Crystal jade water teeming with luminous Spirit Koi! Catch rare Jade Koi to trade at the Emporium or brew Immortal Pills.',
        },
        actionBtnText: { vi: 'Thả Cần (+32 Linh khí · +1 Linh Ngư Ngọc)', en: 'Cast Line (+32 Qi · +1 Jade Koi)' },
        qiGain: 32,
        stoneGain: 8,
        staminaCost: 3,
        dropItemId: 'linh_ngu_ngoc',
        dropQty: 1,
        hint: { vi: 'Linh Ngư Ngọc bán rất được giá tại Trân Bảo Các!', en: 'Jade Koi sells for high Spirit Stones at the Emporium!' },
      },
      {
        id: 'tran_bao_cac_shop',
        zoneId: 'hn_tran_bao',
        kind: 'landmark',
        name: { vi: 'Trân Bảo Các (Giao Thương)', en: 'Pavilion Emporium (Trade)' },
        actionLabel: { vi: 'Vào Trân Bảo Các', en: 'Open Emporium' },
        x: 1790,
        y: 505,
        radius: 145,
        npcSprite: 'npcChuSap',
        speaker: { vi: 'Chưởng Quầy Trân Bảo Các', en: 'Emporium Master' },
        dialogue: {
          vi: 'Hoan nghênh đạo hữu Trúc Cơ! Trân Bảo Các chuyên thu mua Yêu Đan, Linh Ngư Ngọc và cung cấp linh dược, thức ăn Linh Thú quý hiếm.',
          en: 'Welcome, Foundation cultivator! The Emporium trades rare elixirs, Spirit Pet treats, and buys Beast Cores & Jade Koi.',
        },
        actionBtnText: { vi: 'Mở Gian Hàng Giao Thương', en: 'Open Trade Shop' },
        qiGain: 0,
        stoneGain: 0,
        staminaCost: 0,
        hint: { vi: 'Mua bán trực tiếp bằng Linh Thạch.', en: 'Buy & sell directly with Spirit Stones.' },
      },
      {
        id: 'hn_bach_lien_thien',
        zoneId: 'hn_bach_lien',
        kind: 'landmark',
        name: { vi: 'Đài Sen Tụ Linh Bạch Liên', en: 'White Lotus Spirit Dais' },
        actionLabel: { vi: 'Hấp Thu Linh Khí Hồ Sen', en: 'Channel Lotus Qi' },
        x: 760,
        y: 1050,
        radius: 135,
        speaker: { vi: 'Bạch Liên Dược Trì', en: 'White Lotus Spirit Dais' },
        dialogue: {
          vi: 'Hương Bạch Liên Ngọc lan tỏa khắp mặt hồ. Ngồi dẫn khí tại đây giúp củng cố căn cơ Trúc Cơ và phục hồi sinh lực dồi dào.',
          en: 'Fragrant White Jade Lotus fills the lake mist. Channeling here strengthens your Foundation and restores stamina.',
        },
        actionBtnText: { vi: 'Dẫn Khí Bạch Liên (+38 Linh khí · +30 Thể lực)', en: 'Channel Lotus (+38 Qi · +30 Stamina)' },
        qiGain: 38,
        stoneGain: 4,
        staminaCost: -30,
        hint: { vi: 'Vừa tăng mạnh Linh Khí vừa hồi Thể Lực nhanh!', en: 'Grants high Qi while restoring Stamina!' },
      },
      {
        id: 'gather_hn_lotus',
        zoneId: 'hn_bach_lien',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Đóa Bạch Liên Ngọc', en: 'Jade White Lotus' },
        actionLabel: { vi: 'Hái Bạch Liên Ngọc', en: 'Harvest White Lotus' },
        x: 615,
        y: 1110,
        radius: 110,
        dropItemId: 'bach_lien_ngoc',
        dropQty: 2,
        respawnSec: 25,
        nodeColor: 0xffb8d4,
        speaker: { vi: 'Đóa Bạch Liên Ngọc', en: 'Jade White Lotus' },
        dialogue: { vi: 'Hoa sen trắng tinh khiết kết tinh linh khí hồ ngọc.', en: 'Pure white lotus blooming with jade lake Qi.' },
        actionBtnText: { vi: 'Hái ngay', en: 'Harvest' },
        qiGain: 14,
        stoneGain: 2,
        staminaCost: 2,
        hint: { vi: 'Dùng luyện Huyền Thủy Kim Đan & Bạch Liên Tiên Bào.', en: 'Used for Golden Core Elixir & Lotus Immortal Robe.' },
      },
      {
        id: 'gather_hn_frostjade',
        zoneId: 'hn_tran_bao',
        kind: 'gather',
        questHook: 'gather_any',
        name: { vi: 'Tinh Thể Hàn Ngọc', en: 'Frost Jade Crystal' },
        actionLabel: { vi: 'Khai Hàn Ngọc Tinh', en: 'Mine Frost Jade' },
        x: 1625,
        y: 665,
        radius: 110,
        dropItemId: 'han_ngoc_tinh',
        dropQty: 2,
        respawnSec: 26,
        nodeColor: 0x72f0ff,
        speaker: { vi: 'Tinh Thể Hàn Ngọc', en: 'Frost Jade Crystal' },
        dialogue: { vi: 'Tinh thạch hàn ngọc xanh biếc lạnh mát tỏa hàn khí tinh thuần.', en: 'Crystalline frost-jade brimming with pure spirit energy.' },
        actionBtnText: { vi: 'Khai thác', en: 'Mine' },
        qiGain: 15,
        stoneGain: 4,
        staminaCost: 2,
        hint: { vi: 'Nguyên liệu cốt lõi rèn Trang Bị Tiên Phẩm.', en: 'Core material for Immortal-tier equipment.' },
      },
    ],
  },
};

export const ZONES = REGION_WORLDS.thanh_khe_thon.zones;
export const INTERACTABLES = REGION_WORLDS.thanh_khe_thon.interactables;
