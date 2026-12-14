import type { RegionId } from './rpgSystems';

export interface ModularPropDef {
  sprite:
    | 'cottage'
    | 'apothecary'
    | 'teahouse'
    | 'vm_pavilion'
    | 'market_stall'
    | 'peach_tree'
    | 'green_tree'
    | 'jade_tree'
    | 'gold_tree'
    | 'bamboo_clump'
    | 'ancient_stele'
    | 'stone_lantern'
    | 'vm_crystal'
    | 'meditate_mat'
    | 'lotus_pad'
    | 'lotus_pavilion'
    | 'sect_gate'
    | 'immortal_hall';
  x: number;
  y: number;
  width: number;
  flipX?: boolean;
  /** Gentle wind sway amplitude in radians (for trees & bamboo) */
  sway?: number;
  swaySpeed?: number;
  /** Soft grounded ambient-occlusion shadow */
  shadowRx?: number;
  shadowRy?: number;
  /** Solid ground footprint collider centered at (x + ox, y + oy) with half-sizes (hw, hh) */
  solid?: { ox: number; oy: number; hw: number; hh: number };
  /** Optional warm lantern or jade crystal ambient glow */
  glowColor?: number;
  glowOffsetY?: number;
  glowRadius?: number;
  /** Render flat on ground (zIndex below hero) — e.g. meditation mat */
  flatOnGround?: boolean;
}

export interface ModularBridgeDef {
  kind: 'wood' | 'stone';
  x: number;
  y: number;
  width: number;
  flipX?: boolean;
  /** Walkable deck bounds overriding water river blocking */
  deck: { x: number; y: number; w: number; h: number };
  /** Y baseline for front curved handrail occluder (hero stands BEHIND rail when playerY < railBaseY!) */
  railBaseY: number;
}

export interface ModularGroundPatch {
  kind: 'cobble' | 'dirt' | 'cliff';
  pts: Array<[number, number]>;
  borderColor?: number;
}

export interface ModularRegionBlueprint {
  id: RegionId;
  baseTile: 'grass' | 'cliff';
  baseTint: number;
  riverPoly: Array<[number, number]>;
  riverFoamColor: number;
  riverTint: number;
  waterFlowVy: number;
  groundPatches: ModularGroundPatch[];
  bridges: ModularBridgeDef[];
  props: ModularPropDef[];
  lotusSpots: Array<{ x: number; y: number; scale: number; flipX?: boolean }>;
}

export type PlayableRegionId =
  | 'thanh_khe_thon'
  | 'van_moc_son_coc'
  | 'huyen_ngoc_thuy_cac'
  | 'linh_tieu_tien_son';

/**
 * Hand-crafted Modular 2.5D Studio Ghibli Layouts for all 4 playable regions (2400 x 1350 world units).
 * Every building, bridge, tree, stall, lantern, crystal, and stele is an isolated crisp sprite
 * with automatic Y-sorting, gentle wind sway, grounded shadow, and exact base footprint collision!
 */
export const MODULAR_BLUEPRINTS: Record<PlayableRegionId, ModularRegionBlueprint> = {
  thanh_khe_thon: {
    id: 'thanh_khe_thon',
    baseTile: 'grass',
    baseTint: 0xffffff,
    riverTint: 0xffffff,
    riverFoamColor: 0xe6fff8,
    waterFlowVy: 28,
    // Winding turquoise Thanh Khê mountain stream flowing north -> south through valley center
    riverPoly: [
      [965, -40],
      [1135, -40],
      [1120, 210],
      [1085, 420],
      [1110, 620],
      [1215, 810],
      [1365, 1020],
      [1455, 1220],
      [1510, 1400],
      [1270, 1400],
      [1215, 1210],
      [1105, 1010],
      [975, 820],
      [885, 620],
      [875, 420],
      [920, 210],
    ],
    groundPatches: [
      // Winding village dirt trails connecting Courtyard -> Crossroads -> Market & East Bank -> Tea Pavilion -> Bamboo Grove
      {
        kind: 'dirt',
        borderColor: 0x9c8b5a,
        pts: [
          [420, 548], [660, 548], [895, 546], [895, 636], [645, 675], [580, 860], [455, 860], [470, 665], [405, 620],
        ],
      },
      {
        kind: 'dirt',
        borderColor: 0x9c8b5a,
        pts: [
          [1095, 546], [1420, 520], [1760, 610], [1980, 560], [2020, 650], [1710, 725], [1635, 965], [1510, 1085], [1410, 1030], [1525, 885], [1555, 685], [1345, 635], [1095, 636],
        ],
      },
      {
        kind: 'dirt',
        borderColor: 0x9c8b5a,
        pts: [
          [820, 1030], [1165, 1028], [1165, 1118], [840, 1145],
        ],
      },
      {
        kind: 'dirt',
        borderColor: 0x9c8b5a,
        pts: [
          [1375, 1028], [1720, 1018], [2080, 1085], [2110, 1225], [1760, 1235], [1375, 1118],
        ],
      },
      // 1. Home Courtyard ancient cobblestone plaza
      {
        kind: 'cobble',
        borderColor: 0x7e7660,
        pts: [
          [270, 395], [665, 395], [680, 565], [600, 595], [320, 595], [260, 535],
        ],
      },
      // 2. Village Apothecary (Y Quán) cobblestone courtyard
      {
        kind: 'cobble',
        borderColor: 0x7e7660,
        pts: [
          [1235, 365], [1625, 365], [1640, 560], [1220, 560],
        ],
      },
      // 3. Tea Pavilion (Trà Quán) stone terrace
      {
        kind: 'cobble',
        borderColor: 0x7e7660,
        pts: [
          [1840, 425], [2210, 425], [2225, 635], [1830, 635],
        ],
      },
      // 4. Sương Lam Market wide sunlit cobblestone square
      {
        kind: 'cobble',
        borderColor: 0x7e7660,
        pts: [
          [220, 880], [895, 880], [920, 1175], [205, 1175],
        ],
      },
      // 5. Cổ Trận Bí Cảnh — Secluded ancient slate Teleportation Sanctuary hidden deep behind the Bamboo Grove!
      {
        kind: 'cliff',
        borderColor: 0x56746a,
        pts: [
          [1985, 1020], [2245, 1020], [2280, 1150], [2235, 1280], [1995, 1280], [1955, 1150],
        ],
      },
    ],
    bridges: [
      // Upper Wooden Bridge (Courtyard / Crossroads <-> Village Apothecary)
      {
        kind: 'wood',
        x: 996,
        y: 590,
        width: 390,
        deck: { x: 805, y: 540, w: 382, h: 100 },
        railBaseY: 634,
      },
      // Lower Wooden Bridge (Sương Lam Market <-> Emerald Bamboo Grove)
      {
        kind: 'wood',
        x: 1272,
        y: 1072,
        width: 410,
        deck: { x: 1070, y: 1022, w: 405, h: 100 },
        railBaseY: 1116,
      },
    ],
    lotusSpots: [
      { x: 1010, y: 265, scale: 0.72 },
      { x: 965, y: 745, scale: 0.88 },
      { x: 1085, y: 830, scale: 0.96, flipX: true },
      { x: 1190, y: 945, scale: 0.82 },
      { x: 1375, y: 1215, scale: 0.92, flipX: true },
    ],
    props: [
      // === HERO LANDMARK BUILDINGS (100% crisp hand-painted sprites with exact base solid boxes!) ===
      // 1. Diệp Vân Sinh's Thatched Cottage (north of Courtyard)
      {
        sprite: 'cottage',
        x: 470,
        y: 412,
        width: 356,
        shadowRx: 148,
        shadowRy: 36,
        solid: { ox: 0, oy: -48, hw: 145, hh: 52 },
        glowColor: 0xffc668,
        glowOffsetY: -102,
        glowRadius: 72,
      },
      // 2. Village Apothecary (Y Quán Thảo Dược)
      {
        sprite: 'apothecary',
        x: 1445,
        y: 392,
        width: 368,
        shadowRx: 152,
        shadowRy: 36,
        solid: { ox: 0, oy: -46, hw: 150, hh: 52 },
        glowColor: 0xffcf72,
        glowOffsetY: -108,
        glowRadius: 70,
      },
      // 3. Roadside Bamboo Tea Pavilion (Trà Quán)
      {
        sprite: 'teahouse',
        x: 2040,
        y: 465,
        width: 356,
        shadowRx: 148,
        shadowRy: 36,
        solid: { ox: 0, oy: -46, hw: 142, hh: 50 },
        glowColor: 0xffd27a,
        glowOffsetY: -96,
        glowRadius: 68,
      },
      // 4. Sương Lam Market Stalls (Left & Right of Market Square)
      {
        sprite: 'market_stall',
        x: 345,
        y: 940,
        width: 288,
        shadowRx: 120,
        shadowRy: 30,
        solid: { ox: 0, oy: -38, hw: 112, hh: 44 },
        glowColor: 0xffce6e,
        glowOffsetY: -94,
        glowRadius: 62,
      },
      {
        sprite: 'market_stall',
        x: 740,
        y: 942,
        width: 280,
        flipX: true,
        shadowRx: 118,
        shadowRy: 30,
        solid: { ox: 0, oy: -38, hw: 108, hh: 44 },
        glowColor: 0xffce6e,
        glowOffsetY: -94,
        glowRadius: 62,
      },
      // 5. Bamboo Grove Meditation Spot (relocated along peaceful west bamboo glade)
      {
        sprite: 'ancient_stele',
        x: 1730,
        y: 1035,
        width: 146,
        shadowRx: 52,
        shadowRy: 16,
        solid: { ox: 0, oy: -20, hw: 40, hh: 22 },
        glowColor: 0x72f2c0,
        glowOffsetY: -84,
        glowRadius: 58,
      },
      {
        sprite: 'meditate_mat',
        x: 1730,
        y: 1120,
        width: 132,
        flatOnGround: true,
      },

      // 6. CỔ TRẬN BÍ CẢNH — Secret Ancient Teleportation Sanctuary hidden deep behind dense Bamboo Forest!
      { sprite: 'vm_crystal', x: 1968, y: 1038, width: 118, shadowRx: 42, shadowRy: 14, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x4ef5bc, glowOffsetY: -56, glowRadius: 72 },
      { sprite: 'vm_crystal', x: 2258, y: 1038, width: 122, flipX: true, shadowRx: 44, shadowRy: 14, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x5be8ff, glowOffsetY: -58, glowRadius: 74 },
      { sprite: 'ancient_stele', x: 1978, y: 1245, width: 128, flipX: true, shadowRx: 44, shadowRy: 15, solid: { ox: 0, oy: -18, hw: 32, hh: 20 }, glowColor: 0x67f2c2, glowOffsetY: -78, glowRadius: 58 },
      { sprite: 'ancient_stele', x: 2248, y: 1245, width: 128, shadowRx: 44, shadowRy: 15, solid: { ox: 0, oy: -18, hw: 32, hh: 20 }, glowColor: 0x67f2c2, glowOffsetY: -78, glowRadius: 58 },

      // === STONE VILLAGE LANTERNS (with warm flickering glow halos!) ===
      { sprite: 'stone_lantern', x: 678, y: 528, width: 66, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffd578, glowOffsetY: -66, glowRadius: 56 },
      { sprite: 'stone_lantern', x: 1245, y: 525, width: 66, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffd578, glowOffsetY: -66, glowRadius: 56 },
      { sprite: 'stone_lantern', x: 1848, y: 585, width: 66, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffd578, glowOffsetY: -66, glowRadius: 56 },
      { sprite: 'stone_lantern', x: 540, y: 882, width: 64, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffd578, glowOffsetY: -64, glowRadius: 56 },

      // === SWAYING PEACH BLOSSOM, EMERALD SHADE, GOLD & BAMBOO GROVES (True 2.5D Wind Motion!) ===
      // North-west Peach Blossom Orchard behind cottage
      { sprite: 'peach_tree', x: 175, y: 295, width: 255, sway: 0.022, swaySpeed: 1.3, shadowRx: 88, shadowRy: 24, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'peach_tree', x: 745, y: 318, width: 240, flipX: true, sway: 0.024, swaySpeed: 1.45, shadowRx: 82, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'green_tree', x: 120, y: 530, width: 235, sway: 0.02, swaySpeed: 1.15, shadowRx: 80, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'gold_tree', x: 830, y: 425, width: 200, sway: 0.022, swaySpeed: 1.5, shadowRx: 72, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },

      // Mid-west trees framing path to Market & Fishing Bank
      { sprite: 'green_tree', x: 155, y: 785, width: 248, sway: 0.021, swaySpeed: 1.25, shadowRx: 84, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'peach_tree', x: 925, y: 875, width: 218, sway: 0.025, swaySpeed: 1.4, shadowRx: 74, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },
      { sprite: 'green_tree', x: 135, y: 1155, width: 235, flipX: true, sway: 0.02, swaySpeed: 1.2, shadowRx: 80, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'gold_tree', x: 965, y: 1245, width: 215, sway: 0.024, swaySpeed: 1.35, shadowRx: 74, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },

      // North-east trees behind Apothecary & Tea Pavilion
      { sprite: 'green_tree', x: 1220, y: 248, width: 240, sway: 0.02, swaySpeed: 1.2, shadowRx: 82, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'gold_tree', x: 1715, y: 272, width: 230, flipX: true, sway: 0.022, swaySpeed: 1.35, shadowRx: 78, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'peach_tree', x: 2265, y: 390, width: 245, sway: 0.025, swaySpeed: 1.5, shadowRx: 84, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'peach_tree', x: 2275, y: 655, width: 220, flipX: true, sway: 0.023, swaySpeed: 1.4, shadowRx: 76, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },

      // Lush Emerald Bamboo Forest screening the Secret Teleportation Sanctuary!
      { sprite: 'bamboo_clump', x: 1795, y: 845, width: 195, sway: 0.032, swaySpeed: 1.65, shadowRx: 64, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 34, hh: 16 } },
      { sprite: 'bamboo_clump', x: 1965, y: 835, width: 210, flipX: true, sway: 0.03, swaySpeed: 1.55, shadowRx: 66, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 36, hh: 16 } },
      { sprite: 'bamboo_clump', x: 2145, y: 855, width: 215, sway: 0.032, swaySpeed: 1.75, shadowRx: 68, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 36, hh: 16 } },
      { sprite: 'bamboo_clump', x: 2320, y: 955, width: 215, flipX: true, sway: 0.03, swaySpeed: 1.6, shadowRx: 68, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 36, hh: 16 } },
      { sprite: 'bamboo_clump', x: 1860, y: 985, width: 195, sway: 0.03, swaySpeed: 1.65, shadowRx: 64, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 32, hh: 16 } },
      { sprite: 'bamboo_clump', x: 1855, y: 1275, width: 195, flipX: true, sway: 0.028, swaySpeed: 1.5, shadowRx: 64, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 34, hh: 16 } },
      { sprite: 'jade_tree', x: 1465, y: 820, width: 190, sway: 0.021, swaySpeed: 1.3, shadowRx: 66, shadowRy: 18, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },
    ],
  },

  van_moc_son_coc: {
    id: 'van_moc_son_coc',
    baseTile: 'grass',
    baseTint: 0xdff2e8,
    riverTint: 0xe6fffc,
    riverFoamColor: 0xf2ffff,
    waterFlowVy: 42,
    // Deep misty mountain gorge river bisecting Cloudwood Valley (gently narrowed at the stone bridge crossing)
    riverPoly: [
      [1215, -40],
      [1425, -40],
      [1395, 250],
      [1398, 500],
      [1455, 760],
      [1440, 1020],
      [1495, 1400],
      [1215, 1400],
      [1185, 1020],
      [1215, 760],
      [1192, 500],
      [1165, 250],
    ],
    groundPatches: [
      // Single clean entrance path leaving the secluded West Teleport Sanctuary -> Meadow Crossroads -> NE to Stone Bridge & SE to Tụ Linh Trận Cổ
      {
        kind: 'dirt',
        borderColor: 0x7b8c7c,
        pts: [
          [440, 608], [645, 600], [835, 456], [1205, 454], [1205, 546], [885, 550], [670, 692], [440, 688],
        ],
      },
      {
        kind: 'dirt',
        borderColor: 0x7b8c7c,
        pts: [
          [1390, 454], [1860, 446], [2065, 560], [2085, 895], [1935, 920], [1915, 610], [1765, 548], [1390, 546],
        ],
      },
      // South-east forest branch from Meadow Crossroads -> Tụ Linh Trận Cổ (does NOT cut through Teleport Sanctuary!)
      {
        kind: 'dirt',
        borderColor: 0x7b8c7c,
        pts: [
          [555, 650], [665, 655], [640, 965], [700, 995], [680, 1110], [535, 1075], [525, 740],
        ],
      },
      // 1. Secluded West Teleportation Sanctuary — symmetrical octagonal highland slate alcove
      {
        kind: 'cliff',
        borderColor: 0x5c756d,
        pts: [
          [140, 535], [420, 535], [462, 648], [420, 762], [140, 762], [98, 648],
        ],
      },
      // 2. Ancient Spirit Array (Tụ Linh Trận Cổ) mossy slate sanctuary
      {
        kind: 'cliff',
        borderColor: 0x5c756d,
        pts: [
          [645, 915], [1065, 915], [1095, 1185], [625, 1185],
        ],
      },
      // 3. Jade & Iron Mine forecourt slate yard
      {
        kind: 'cliff',
        borderColor: 0x5c756d,
        pts: [
          [1540, 325], [2160, 325], [2180, 565], [1530, 565],
        ],
      },
      // 4. Valley Martial Trial Courtyard (Bãi Thí Luyện)
      {
        kind: 'cliff',
        borderColor: 0x5c756d,
        pts: [
          [1610, 860], [2195, 860], [2210, 1185], [1595, 1185],
        ],
      },
    ],
    bridges: [
      // Level horizontal Carved Stone Mountain Bridge spanning cleanly bank-to-bank!
      {
        kind: 'stone',
        x: 1295,
        y: 500,
        width: 416,
        deck: { x: 1090, y: 450, w: 410, h: 100 },
        railBaseY: 546,
      },
    ],
    lotusSpots: [
      { x: 1295, y: 245, scale: 0.92 },
      { x: 1335, y: 725, scale: 1.0, flipX: true },
      { x: 1285, y: 865, scale: 0.94 },
      { x: 1365, y: 1185, scale: 0.96 },
    ],
    props: [
      // === HIGHLAND BUILDINGS & MYSTICAL LANDMARKS ===
      // 1. Jade-Roofed Mountain Pavilion overlooking the Spirit Mines
      {
        sprite: 'vm_pavilion',
        x: 1930,
        y: 365,
        width: 348,
        shadowRx: 145,
        shadowRy: 34,
        solid: { ox: 0, oy: -46, hw: 140, hh: 48 },
        glowColor: 0x72f5cc,
        glowOffsetY: -96,
        glowRadius: 72,
      },
      // 2. Mountain Supply & Alchemy Outpost beside the Spirit Mine
      {
        sprite: 'market_stall',
        x: 1620,
        y: 375,
        width: 268,
        shadowRx: 112,
        shadowRy: 28,
        solid: { ox: 0, oy: -36, hw: 105, hh: 42 },
        glowColor: 0xffd27a,
        glowOffsetY: -92,
        glowRadius: 62,
      },
      // 3. Ancient Spirit Array Ring (4 Tall Glowing Runed Sword-Steles surrounding the Meditation Mat!)
      {
        sprite: 'meditate_mat',
        x: 855,
        y: 1045,
        width: 145,
        flatOnGround: true,
      },
      { sprite: 'ancient_stele', x: 705, y: 970, width: 132, shadowRx: 46, shadowRy: 15, solid: { ox: 0, oy: -18, hw: 34, hh: 20 }, glowColor: 0x62f2c2, glowOffsetY: -82, glowRadius: 56 },
      { sprite: 'ancient_stele', x: 1005, y: 970, width: 132, flipX: true, shadowRx: 46, shadowRy: 15, solid: { ox: 0, oy: -18, hw: 34, hh: 20 }, glowColor: 0x62f2c2, glowOffsetY: -82, glowRadius: 56 },
      { sprite: 'ancient_stele', x: 715, y: 1160, width: 138, flipX: true, shadowRx: 48, shadowRy: 16, solid: { ox: 0, oy: -18, hw: 34, hh: 20 }, glowColor: 0x62f2c2, glowOffsetY: -86, glowRadius: 58 },
      { sprite: 'ancient_stele', x: 998, y: 1162, width: 138, shadowRx: 48, shadowRy: 16, solid: { ox: 0, oy: -18, hw: 34, hh: 20 }, glowColor: 0x62f2c2, glowOffsetY: -86, glowRadius: 58 },

      // 4. Crisp Halo-Free Emerald Spirit Crystal Clusters framing the Secluded Teleport Sanctuary & Spirit Mines!
      { sprite: 'vm_crystal', x: 155, y: 562, width: 108, shadowRx: 40, shadowRy: 13, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x4ef5bc, glowOffsetY: -52, glowRadius: 68 },
      { sprite: 'vm_crystal', x: 405, y: 562, width: 108, flipX: true, shadowRx: 40, shadowRy: 13, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x4ef5bc, glowOffsetY: -52, glowRadius: 68 },
      { sprite: 'vm_crystal', x: 760, y: 382, width: 104, shadowRx: 38, shadowRy: 13, solid: { ox: 0, oy: -14, hw: 28, hh: 18 }, glowColor: 0xb985ff, glowOffsetY: -48, glowRadius: 66 },
      { sprite: 'vm_crystal', x: 1685, y: 525, width: 120, shadowRx: 44, shadowRy: 15, solid: { ox: 0, oy: -16, hw: 34, hh: 20 }, glowColor: 0x42f5be, glowOffsetY: -56, glowRadius: 72 },
      { sprite: 'vm_crystal', x: 2135, y: 465, width: 126, flipX: true, shadowRx: 46, shadowRy: 15, solid: { ox: 0, oy: -16, hw: 36, hh: 20 }, glowColor: 0x62d4ff, glowOffsetY: -60, glowRadius: 74 },

      // 5. Symmetrical Carved Stone Temple Lanterns
      { sprite: 'stone_lantern', x: 165, y: 742, width: 68, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0x86ffd8, glowOffsetY: -66, glowRadius: 58 },
      { sprite: 'stone_lantern', x: 395, y: 742, width: 68, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0x86ffd8, glowOffsetY: -66, glowRadius: 58 },
      { sprite: 'stone_lantern', x: 1625, y: 890, width: 68, shadowRx: 24, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffd578, glowOffsetY: -66, glowRadius: 58 },
      { sprite: 'stone_lantern', x: 2155, y: 890, width: 68, shadowRx: 24, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffd578, glowOffsetY: -66, glowRadius: 58 },

      // 6. Highland Martial Arena Centerpiece (Symmetric Twin Ancient Sword-Steles & Central Meditation Mat)
      { sprite: 'meditate_mat', x: 1905, y: 1035, width: 148, flatOnGround: true },
      { sprite: 'ancient_stele', x: 1705, y: 1025, width: 148, flipX: true, shadowRx: 52, shadowRy: 18, solid: { ox: 0, oy: -20, hw: 38, hh: 22 }, glowColor: 0xffd878, glowOffsetY: -86, glowRadius: 62 },
      { sprite: 'ancient_stele', x: 2100, y: 1025, width: 152, shadowRx: 54, shadowRy: 18, solid: { ox: 0, oy: -20, hw: 40, hh: 22 }, glowColor: 0xffd878, glowOffsetY: -88, glowRadius: 62 },

      // === MISTY JADE PINES, GOLD TREES & HIGHLAND BAMBOO (Screening the Secluded Teleport Sanctuary!) ===
      { sprite: 'jade_tree', x: 118, y: 420, width: 255, sway: 0.022, swaySpeed: 1.25, shadowRx: 88, shadowRy: 24, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'bamboo_clump', x: 350, y: 445, width: 180, sway: 0.03, swaySpeed: 1.6, shadowRx: 58, shadowRy: 16, solid: { ox: 0, oy: -14, hw: 30, hh: 16 } },
      { sprite: 'jade_tree', x: 585, y: 310, width: 235, flipX: true, sway: 0.024, swaySpeed: 1.35, shadowRx: 80, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'gold_tree', x: 985, y: 315, width: 220, sway: 0.025, swaySpeed: 1.45, shadowRx: 76, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },
      { sprite: 'jade_tree', x: 1510, y: 265, width: 245, sway: 0.021, swaySpeed: 1.2, shadowRx: 84, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'jade_tree', x: 2265, y: 315, width: 255, flipX: true, sway: 0.023, swaySpeed: 1.3, shadowRx: 86, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'jade_tree', x: 1525, y: 790, width: 240, sway: 0.022, swaySpeed: 1.25, shadowRx: 82, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'peach_tree', x: 160, y: 945, width: 240, sway: 0.024, swaySpeed: 1.4, shadowRx: 82, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'bamboo_clump', x: 350, y: 925, width: 180, flipX: true, sway: 0.03, swaySpeed: 1.55, shadowRx: 58, shadowRy: 16, solid: { ox: 0, oy: -14, hw: 30, hh: 16 } },
      { sprite: 'jade_tree', x: 1125, y: 845, width: 215, flipX: true, sway: 0.022, swaySpeed: 1.3, shadowRx: 74, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },
      { sprite: 'bamboo_clump', x: 1815, y: 725, width: 195, sway: 0.032, swaySpeed: 1.7, shadowRx: 64, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 34, hh: 16 } },
      { sprite: 'bamboo_clump', x: 2265, y: 760, width: 215, flipX: true, sway: 0.032, swaySpeed: 1.65, shadowRx: 68, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 36, hh: 16 } },
      { sprite: 'bamboo_clump', x: 2275, y: 1125, width: 220, sway: 0.03, swaySpeed: 1.6, shadowRx: 70, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 36, hh: 16 } },
      { sprite: 'bamboo_clump', x: 545, y: 1245, width: 195, flipX: true, sway: 0.03, swaySpeed: 1.55, shadowRx: 64, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 34, hh: 16 } },
    ],
  },

  huyen_ngoc_thuy_cac: {
    id: 'huyen_ngoc_thuy_cac',
    baseTile: 'grass',
    baseTint: 0xd4ece4,
    riverTint: 0xdcfcf8,
    riverFoamColor: 0xf4ffff,
    waterFlowVy: 22,
    // Wide serene Mystic Jade Lotus Lake channel (gently narrowed at the 2 stone/wood bridges)
    riverPoly: [
      [1135, -40],
      [1455, -40],
      [1465, 240],
      [1415, 505],
      [1465, 760],
      [1415, 1005],
      [1485, 1400],
      [1120, 1400],
      [1160, 1005],
      [1125, 760],
      [1160, 505],
      [1125, 240],
    ],
    groundPatches: [
      // Clean single east approach from secluded West Lake Teleport Sanctuary -> Crossroads -> North Pavilion / Upper Bridge
      {
        kind: 'dirt',
        borderColor: 0x729188,
        pts: [
          [455, 615], [610, 610], [820, 462], [1165, 458], [1165, 550], [845, 558], [645, 700], [455, 695],
        ],
      },
      // South-east path from Crossroads -> White Lotus Sanctuary -> Lower Wooden Bridge
      {
        kind: 'dirt',
        borderColor: 0x729188,
        pts: [
          [535, 665], [645, 670], [645, 960], [1165, 958], [1165, 1052], [535, 1065],
        ],
      },
      // East shore trails linking Upper Stone Bridge -> Trân Bảo Các -> Lotus Boss Sanctuary
      {
        kind: 'dirt',
        borderColor: 0x729188,
        pts: [
          [1410, 458], [1985, 465], [2040, 885], [1905, 910], [1865, 565], [1410, 550],
        ],
      },
      {
        kind: 'dirt',
        borderColor: 0x729188,
        pts: [
          [1410, 958], [1685, 958], [1695, 1052], [1410, 1052],
        ],
      },
      // 1. Secluded West Lake Teleport Sanctuary (Tây Hồ Truyền Tống Đài)
      {
        kind: 'cliff',
        borderColor: 0x4f7d76,
        pts: [
          [155, 540], [435, 540], [475, 655], [435, 770], [155, 770], [115, 655],
        ],
      },
      // 2. North-West Water Pavilion Terrace (Thủy Các Nổi & Bến Linh Ngư)
      {
        kind: 'cobble',
        borderColor: 0x62857d,
        pts: [
          [660, 290], [1075, 290], [1095, 525], [645, 525],
        ],
      },
      // 3. South-West White Lotus Sanctuary (Bạch Liên Dược Trì)
      {
        kind: 'cobble',
        borderColor: 0x62857d,
        pts: [
          [535, 920], [985, 920], [1005, 1180], [520, 1180],
        ],
      },
      // 4. East Shore Grand Trân Bảo Các (Phường Thị Trúc Cơ)
      {
        kind: 'cobble',
        borderColor: 0x62857d,
        pts: [
          [1560, 310], [2185, 310], [2200, 585], [1545, 585],
        ],
      },
      // 5. South-East Liên Trì Bí Cảnh (Huyền Thủy Giao Vương Boss Arena!)
      {
        kind: 'cliff',
        borderColor: 0x45736e,
        pts: [
          [1610, 855], [2190, 855], [2215, 1190], [1590, 1190],
        ],
      },
    ],
    bridges: [
      // Upper Carved Stone Lotus Bridge (Thủy Các <-> Trân Bảo Các)
      {
        kind: 'stone',
        x: 1288,
        y: 504,
        width: 445,
        deck: { x: 1068, y: 454, w: 440, h: 100 },
        railBaseY: 550,
      },
      // Lower Jade-Trimmed Wooden Bridge (Bạch Liên Dược Trì <-> Liên Trì Bí Cảnh)
      {
        kind: 'wood',
        x: 1288,
        y: 1005,
        width: 445,
        deck: { x: 1068, y: 955, w: 440, h: 100 },
        railBaseY: 1050,
      },
    ],
    lotusSpots: [
      { x: 1245, y: 185, scale: 0.96 },
      { x: 1365, y: 295, scale: 1.04, flipX: true },
      { x: 1235, y: 695, scale: 1.06 },
      { x: 1355, y: 785, scale: 0.94, flipX: true },
      { x: 1275, y: 865, scale: 0.92 },
      { x: 1240, y: 1185, scale: 1.04 },
      { x: 1370, y: 1255, scale: 0.98, flipX: true },
    ],
    props: [
      // === GRAND JADE WATER PAVILIONS & TRÂN BẢO CÁC ===
      // 1. Floating Jade Water Pavilion (Thủy Các Nổi — NW lakeside, hand-painted Lotus Pavilion!)
      {
        sprite: 'lotus_pavilion',
        x: 865,
        y: 382,
        width: 348,
        shadowRx: 146,
        shadowRy: 36,
        solid: { ox: 0, oy: -46, hw: 136, hh: 48 },
        glowColor: 0x62f5d8,
        glowOffsetY: -102,
        glowRadius: 78,
      },
      // 2. Trân Bảo Các Grand Pavilion (East Shore Emporium)
      {
        sprite: 'vm_pavilion',
        x: 1965,
        y: 372,
        width: 360,
        flipX: true,
        shadowRx: 150,
        shadowRy: 36,
        solid: { ox: 0, oy: -46, hw: 144, hh: 48 },
        glowColor: 0xffe084,
        glowOffsetY: -98,
        glowRadius: 76,
      },
      // 3. Trân Bảo Các Treasure Stall (left of Grand Pavilion)
      {
        sprite: 'market_stall',
        x: 1665,
        y: 395,
        width: 274,
        shadowRx: 114,
        shadowRy: 30,
        solid: { ox: 0, oy: -38, hw: 108, hh: 42 },
        glowColor: 0xffd578,
        glowOffsetY: -92,
        glowRadius: 64,
      },
      // 4. White Lotus Meditation Sanctuary (SW Lotus Mat + Twin Steles)
      {
        sprite: 'meditate_mat',
        x: 760,
        y: 1050,
        width: 142,
        flatOnGround: true,
      },
      { sprite: 'ancient_stele', x: 615, y: 970, width: 128, shadowRx: 44, shadowRy: 15, solid: { ox: 0, oy: -18, hw: 32, hh: 20 }, glowColor: 0x68f5d6, glowOffsetY: -80, glowRadius: 58 },
      { sprite: 'ancient_stele', x: 915, y: 970, width: 128, flipX: true, shadowRx: 44, shadowRy: 15, solid: { ox: 0, oy: -18, hw: 32, hh: 20 }, glowColor: 0x68f5d6, glowOffsetY: -80, glowRadius: 58 },

      // 5. Liên Trì Bí Cảnh Boss Arena Centerpiece (SE Slate Sanctuary framed by 4 Jade Crystals & Twin Sword-Steles!)
      { sprite: 'meditate_mat', x: 1895, y: 1025, width: 152, flatOnGround: true },
      { sprite: 'ancient_stele', x: 1690, y: 935, width: 144, flipX: true, shadowRx: 48, shadowRy: 16, solid: { ox: 0, oy: -18, hw: 36, hh: 20 }, glowColor: 0x5be8ff, glowOffsetY: -86, glowRadius: 64 },
      { sprite: 'ancient_stele', x: 2105, y: 935, width: 144, shadowRx: 48, shadowRy: 16, solid: { ox: 0, oy: -18, hw: 36, hh: 20 }, glowColor: 0x5be8ff, glowOffsetY: -86, glowRadius: 64 },
      { sprite: 'vm_crystal', x: 1685, y: 1145, width: 116, shadowRx: 42, shadowRy: 14, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x58f7d0, glowOffsetY: -56, glowRadius: 72 },
      { sprite: 'vm_crystal', x: 2110, y: 1145, width: 116, flipX: true, shadowRx: 42, shadowRy: 14, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x58f7d0, glowOffsetY: -56, glowRadius: 72 },

      // 6. Symmetrical Luminous Jade Crystals around Secluded West Lake Teleport Sanctuary & East Frost Vein
      { sprite: 'vm_crystal', x: 170, y: 568, width: 108, shadowRx: 40, shadowRy: 13, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x52f2d2, glowOffsetY: -52, glowRadius: 70 },
      { sprite: 'vm_crystal', x: 420, y: 568, width: 108, flipX: true, shadowRx: 40, shadowRy: 13, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x5ce8ff, glowOffsetY: -52, glowRadius: 70 },
      { sprite: 'vm_crystal', x: 1625, y: 615, width: 120, shadowRx: 44, shadowRy: 15, solid: { ox: 0, oy: -16, hw: 34, hh: 20 }, glowColor: 0x72f0ff, glowOffsetY: -58, glowRadius: 76 },

      // 7. Symmetrical Carved Stone Lakeside Lanterns
      { sprite: 'stone_lantern', x: 180, y: 748, width: 68, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0x90ffe4, glowOffsetY: -66, glowRadius: 58 },
      { sprite: 'stone_lantern', x: 410, y: 748, width: 68, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0x90ffe4, glowOffsetY: -66, glowRadius: 58 },
      { sprite: 'stone_lantern', x: 1055, y: 420, width: 66, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffdf82, glowOffsetY: -66, glowRadius: 58 },
      { sprite: 'stone_lantern', x: 1555, y: 420, width: 66, shadowRx: 22, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffdf82, glowOffsetY: -66, glowRadius: 58 },

      // 8. Blooming Lakeside Peach Trees, Jade Pines & Swaying Bamboo Framing the Lake!
      { sprite: 'peach_tree', x: 145, y: 390, width: 255, sway: 0.024, swaySpeed: 1.35, shadowRx: 86, shadowRy: 24, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'peach_tree', x: 530, y: 270, width: 235, flipX: true, sway: 0.024, swaySpeed: 1.45, shadowRx: 80, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'jade_tree', x: 1520, y: 245, width: 240, sway: 0.021, swaySpeed: 1.25, shadowRx: 82, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'gold_tree', x: 2260, y: 345, width: 245, flipX: true, sway: 0.023, swaySpeed: 1.4, shadowRx: 84, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'peach_tree', x: 175, y: 1045, width: 245, sway: 0.025, swaySpeed: 1.4, shadowRx: 82, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'jade_tree', x: 1025, y: 745, width: 215, flipX: true, sway: 0.022, swaySpeed: 1.3, shadowRx: 74, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },
      { sprite: 'bamboo_clump', x: 2265, y: 745, width: 215, sway: 0.032, swaySpeed: 1.65, shadowRx: 68, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 34, hh: 16 } },
      { sprite: 'bamboo_clump', x: 2275, y: 1125, width: 220, flipX: true, sway: 0.03, swaySpeed: 1.6, shadowRx: 68, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 34, hh: 16 } },
      { sprite: 'bamboo_clump', x: 435, y: 1245, width: 200, sway: 0.03, swaySpeed: 1.55, shadowRx: 64, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 34, hh: 16 } },
    ],
  },

  linh_tieu_tien_son: {
    id: 'linh_tieu_tien_son',
    baseTile: 'cliff',
    baseTint: 0xfff0d4,
    riverTint: 0x9cf0ff,
    riverFoamColor: 0xfff8dc,
    waterFlowVy: 34,
    // Celestial Sky-Spring Channel (gently narrowed at the 2 golden-marble stone bridges)
    riverPoly: [
      [1175, -50],
      [1425, -50],
      [1445, 270],
      [1415, 495],
      [1435, 745],
      [1415, 1010],
      [1425, 1400],
      [1155, 1400],
      [1170, 1010],
      [1150, 745],
      [1170, 495],
      [1140, 270],
    ],
    groundPatches: [
      // Single clean marble promenade leaving Sơn Môn Teleport Sanctuary -> Crossroads -> Dược Các & Upper Stone Bridge
      {
        kind: 'cobble',
        borderColor: 0xb89652,
        pts: [
          [460, 615], [615, 610], [790, 450], [1175, 448], [1175, 542], [820, 550], [645, 700], [460, 695],
        ],
      },
      {
        kind: 'cobble',
        borderColor: 0xb89652,
        pts: [
          [1410, 448], [1885, 448], [2080, 565], [2090, 915], [1935, 920], [1925, 595], [1760, 545], [1410, 542],
        ],
      },
      {
        kind: 'cobble',
        borderColor: 0xb89652,
        pts: [
          [535, 665], [640, 670], [640, 962], [1175, 962], [1175, 1058], [535, 1065],
        ],
      },
      {
        kind: 'cobble',
        borderColor: 0xb89652,
        pts: [
          [1410, 962], [1685, 962], [1695, 1058], [1410, 1058],
        ],
      },
      // 1. Sơn Môn Linh Tiêu (Secluded West Teleport & Mountain Gate Sanctuary)
      {
        kind: 'cobble',
        borderColor: 0xc29c4e,
        pts: [
          [155, 540], [445, 540], [480, 660], [445, 780], [155, 780], [120, 660],
        ],
      },
      // 2. Dược Các Kim Đan (NW Alchemy & Elixir Terrace)
      {
        kind: 'cobble',
        borderColor: 0xc29c4e,
        pts: [
          [655, 290], [1085, 290], [1100, 535], [640, 535],
        ],
      },
      // 3. Tiên Trì Vân Hải (SW Cloud Lotus Pool Terrace)
      {
        kind: 'cobble',
        borderColor: 0xc29c4e,
        pts: [
          [535, 915], [990, 915], [1005, 1185], [520, 1185],
        ],
      },
      // 4. Đại Điện Kim Đan Tông (NE Grand Sect Hall Plaza)
      {
        kind: 'cobble',
        borderColor: 0xc29c4e,
        pts: [
          [1545, 305], [2195, 305], [2210, 595], [1535, 595],
        ],
      },
      // 5. Kiếm Đỉnh Thí Luyện (SE Boss Arena — Kim Đan Kiếm Tôn!)
      {
        kind: 'cliff',
        borderColor: 0x9e7d3a,
        pts: [
          [1605, 855], [2200, 855], [2220, 1195], [1590, 1195],
        ],
      },
    ],
    bridges: [
      {
        kind: 'stone',
        x: 1292,
        y: 495,
        width: 438,
        deck: { x: 1075, y: 445, w: 434, h: 100 },
        railBaseY: 542,
      },
      {
        kind: 'stone',
        x: 1292,
        y: 1010,
        width: 438,
        deck: { x: 1075, y: 960, w: 434, h: 100 },
        railBaseY: 1056,
      },
    ],
    lotusSpots: [
      { x: 1245, y: 200, scale: 0.96 },
      { x: 1365, y: 310, scale: 1.02, flipX: true },
      { x: 1250, y: 730, scale: 1.04 },
      { x: 1355, y: 820, scale: 0.92, flipX: true },
      { x: 1240, y: 1210, scale: 1.0 },
    ],
    props: [
      // === GRAND CELESTIAL SECT ARCHITECTURE (100% HAND-PAINTED!) ===
      // 1. Grand Celestial Mountain Archway Gate (Cổng Sơn Môn Linh Tiêu — centered directly north of Teleport Sanctuary!)
      {
        sprite: 'sect_gate',
        x: 300,
        y: 500,
        width: 330,
        shadowRx: 138,
        shadowRy: 34,
        solid: { ox: 0, oy: -38, hw: 122, hh: 36 },
        glowColor: 0x7ef7d4,
        glowOffsetY: -108,
        glowRadius: 82,
      },
      // 2. Dược Các Kim Đan Pavilion (NW Alchemy Sanctuary)
      {
        sprite: 'lotus_pavilion',
        x: 870,
        y: 382,
        width: 340,
        shadowRx: 142,
        shadowRy: 36,
        solid: { ox: 0, oy: -46, hw: 132, hh: 46 },
        glowColor: 0xffe486,
        glowOffsetY: -102,
        glowRadius: 76,
      },
      // 3. Đại Điện Kim Đan Tông (NE Grand Golden Core Immortal Hall!)
      {
        sprite: 'immortal_hall',
        x: 1875,
        y: 395,
        width: 410,
        shadowRx: 175,
        shadowRy: 42,
        solid: { ox: 0, oy: -54, hw: 162, hh: 54 },
        glowColor: 0xffe078,
        glowOffsetY: -115,
        glowRadius: 96,
      },
      // 4. Tiên Trì Vân Hải Meditation Sanctum (SW Lotus Dais)
      {
        sprite: 'meditate_mat',
        x: 765,
        y: 1055,
        width: 148,
        flatOnGround: true,
      },
      { sprite: 'ancient_stele', x: 615, y: 970, width: 132, shadowRx: 44, shadowRy: 15, solid: { ox: 0, oy: -18, hw: 32, hh: 20 }, glowColor: 0xffe482, glowOffsetY: -82, glowRadius: 62 },
      { sprite: 'ancient_stele', x: 920, y: 970, width: 132, flipX: true, shadowRx: 44, shadowRy: 15, solid: { ox: 0, oy: -18, hw: 32, hh: 20 }, glowColor: 0xffe482, glowOffsetY: -82, glowRadius: 62 },

      // 5. Kiếm Đỉnh Thí Luyện — Boss Arena (4 Runed Sword-Steles & Golden-Cyan Thunder Crystals!)
      { sprite: 'meditate_mat', x: 1900, y: 1025, width: 160, flatOnGround: true },
      { sprite: 'ancient_stele', x: 1685, y: 930, width: 146, flipX: true, shadowRx: 48, shadowRy: 16, solid: { ox: 0, oy: -18, hw: 36, hh: 20 }, glowColor: 0xffe478, glowOffsetY: -86, glowRadius: 68 },
      { sprite: 'ancient_stele', x: 2115, y: 930, width: 146, shadowRx: 48, shadowRy: 16, solid: { ox: 0, oy: -18, hw: 36, hh: 20 }, glowColor: 0xffe478, glowOffsetY: -86, glowRadius: 68 },
      { sprite: 'vm_crystal', x: 1680, y: 1145, width: 116, shadowRx: 42, shadowRy: 14, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x72f0ff, glowOffsetY: -56, glowRadius: 74 },
      { sprite: 'vm_crystal', x: 2120, y: 1145, width: 116, flipX: true, shadowRx: 42, shadowRy: 14, solid: { ox: 0, oy: -14, hw: 30, hh: 18 }, glowColor: 0x72f0ff, glowOffsetY: -56, glowRadius: 74 },

      // 6. Symmetrical Luminous Thunder-Jade Crystals & Carved Stone Lanterns
      { sprite: 'vm_crystal', x: 165, y: 572, width: 108, shadowRx: 38, shadowRy: 13, solid: { ox: 0, oy: -14, hw: 28, hh: 18 }, glowColor: 0xffe684, glowOffsetY: -52, glowRadius: 68 },
      { sprite: 'vm_crystal', x: 435, y: 572, width: 108, flipX: true, shadowRx: 38, shadowRy: 13, solid: { ox: 0, oy: -14, hw: 28, hh: 18 }, glowColor: 0x72f0ff, glowOffsetY: -52, glowRadius: 68 },
      { sprite: 'stone_lantern', x: 175, y: 755, width: 70, shadowRx: 24, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffe48a, glowOffsetY: -66, glowRadius: 62 },
      { sprite: 'stone_lantern', x: 425, y: 755, width: 70, shadowRx: 24, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffe48a, glowOffsetY: -66, glowRadius: 62 },
      { sprite: 'stone_lantern', x: 1580, y: 465, width: 70, shadowRx: 24, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffe48a, glowOffsetY: -66, glowRadius: 64 },
      { sprite: 'stone_lantern', x: 2155, y: 465, width: 70, shadowRx: 24, shadowRy: 9, solid: { ox: 0, oy: -10, hw: 18, hh: 12 }, glowColor: 0xffe48a, glowOffsetY: -66, glowRadius: 64 },

      // 7. Golden Autumn Immortal Trees, Blooming Peach Trees & Jade Pines framing the Summit!
      { sprite: 'gold_tree', x: 145, y: 360, width: 265, sway: 0.022, swaySpeed: 1.35, shadowRx: 88, shadowRy: 24, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'peach_tree', x: 585, y: 260, width: 245, flipX: true, sway: 0.024, swaySpeed: 1.45, shadowRx: 82, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'gold_tree', x: 1530, y: 235, width: 255, sway: 0.022, swaySpeed: 1.3, shadowRx: 86, shadowRy: 24, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'gold_tree', x: 2260, y: 335, width: 265, flipX: true, sway: 0.023, swaySpeed: 1.4, shadowRx: 88, shadowRy: 24, solid: { ox: 0, oy: -18, hw: 28, hh: 18 } },
      { sprite: 'peach_tree', x: 175, y: 1045, width: 245, sway: 0.025, swaySpeed: 1.4, shadowRx: 82, shadowRy: 22, solid: { ox: 0, oy: -18, hw: 26, hh: 18 } },
      { sprite: 'jade_tree', x: 1020, y: 740, width: 220, flipX: true, sway: 0.022, swaySpeed: 1.3, shadowRx: 74, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 24, hh: 16 } },
      { sprite: 'gold_tree', x: 2265, y: 745, width: 235, sway: 0.024, swaySpeed: 1.45, shadowRx: 78, shadowRy: 20, solid: { ox: 0, oy: -16, hw: 26, hh: 16 } },
      { sprite: 'bamboo_clump', x: 2275, y: 1125, width: 220, flipX: true, sway: 0.03, swaySpeed: 1.6, shadowRx: 68, shadowRy: 18, solid: { ox: 0, oy: -14, hw: 34, hh: 16 } },
    ],
  },
};
