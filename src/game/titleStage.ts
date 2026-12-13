import { Application, Assets, Rectangle, Texture } from 'pixi.js';
import { HeroAnim24, VillageAssetPack, VillageWorld } from './villageWorld';
import type { RegionId } from './rpgSystems';

export type SceneMode = 'loading' | 'title' | 'select' | 'prologue' | 'hub';

const HERO_SHEET_MAP: Record<string, string> = {
  diep_van_sinh: './art/m5_anim_vansinh.png',
  to_mien: './art/m5_anim_tomien.png',
  lam_thanh_dao: './art/m5_anim_thanhdao.png',
  tham_mac: './art/m5_anim_thanhy.png',
};

function sliceHeroSheet24(atlas: Texture): HeroAnim24 {
  const cw = Math.floor(atlas.width / 6);
  const ch = Math.floor(atlas.height / 4);
  const cell = (row: number, col: number): Texture =>
    new Texture({
      source: atlas.source,
      frame: new Rectangle(col * cw, row * ch, cw, ch),
    });

  return {
    walkDown: [0, 1, 2, 3, 4, 5].map((c) => cell(0, c)),
    walkSide: [0, 1, 2, 3, 4, 5].map((c) => cell(1, c)),
    walkUp: [0, 1, 2, 3, 4, 5].map((c) => cell(2, c)),
    interact: [0, 1, 2].map((c) => cell(3, c)),
    meditate: [3, 4, 5].map((c) => cell(3, c)),
  };
}

export class WorldStage {
  private app = new Application();
  private village: VillageWorld | null = null;
  private heroAnims = new Map<string, HeroAnim24>();
  private mode: SceneMode = 'loading';

  constructor(_onCharacterTap?: (x: number, y: number) => void) {
    // Màn 1–4 run dedicated 60fps Canvas2D scenes; WorldStage powers the Màn 5 PixiJS 8 2.5D world.
  }

  async mount(host: HTMLElement, onProgress?: (pct: number) => void): Promise<void> {
    onProgress?.(10);
    await this.app.init({
      resizeTo: host,
      backgroundColor: 0x3b2a19,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 3),
      autoDensity: true,
    });
    host.appendChild(this.app.canvas);
    onProgress?.(22);

    // Load ALL 4 24-frame (4x6 = 96 frames total!) multi-direction + interact + meditate sprite sheets
    const [sheetVS, sheetTM, sheetTD, sheetTY] = await Promise.all([
      Assets.load<Texture>(HERO_SHEET_MAP.diep_van_sinh),
      Assets.load<Texture>(HERO_SHEET_MAP.to_mien),
      Assets.load<Texture>(HERO_SHEET_MAP.lam_thanh_dao),
      Assets.load<Texture>(HERO_SHEET_MAP.tham_mac),
    ]);
    this.heroAnims.set('diep_van_sinh', sliceHeroSheet24(sheetVS));
    this.heroAnims.set('to_mien', sliceHeroSheet24(sheetTM));
    this.heroAnims.set('lam_thanh_dao', sliceHeroSheet24(sheetTD));
    this.heroAnims.set('tham_mac', sliceHeroSheet24(sheetTY));
    onProgress?.(46);

    // Load native-4K (3840x2160) region maps, NPCs & 6-frame hand-painted flying cranes
    const [
      mapThanhKhe,
      mapVanMoc,
      seedPot,
      npcDuocSu,
      npcTraChu,
      npcChuSap,
      crane1,
      crane2,
      crane3,
      crane4,
      crane5,
      crane6,
    ] = await Promise.all([
      Assets.load<Texture>('./art/m5_map_thanh_khe.jpg'),
      Assets.load<Texture>('./art/m5_map_van_moc.jpg'),
      Assets.load<Texture>('./art/hat_giong_ky_la.png'),
      Assets.load<Texture>('./art/npc_duoc_su.png'),
      Assets.load<Texture>('./art/npc_tra_chu.png'),
      Assets.load<Texture>('./art/npc_chu_sap.png'),
      Assets.load<Texture>('./art/m1_crane_1.png'),
      Assets.load<Texture>('./art/m1_crane_2.png'),
      Assets.load<Texture>('./art/m1_crane_3.png'),
      Assets.load<Texture>('./art/m1_crane_4.png'),
      Assets.load<Texture>('./art/m1_crane_5.png'),
      Assets.load<Texture>('./art/m1_crane_6.png'),
    ]);
    onProgress?.(72);

    // Load all 22 native-4K Y-sorted 2.5D foreground depth occluders (13 Thanh Khê + 9 Vân Mộc)
    const occKeys = [
      'willow',
      'peach_top',
      'courtyard_wall',
      'bridge_upper_rail',
      'apoth_wall',
      'tea_fence',
      'tea_peach',
      'mid_tree',
      'stall_left',
      'stall_mid',
      'stall_bot',
      'bridge_lower_rail',
      'bamboo_top',
      'vm_left_pine',
      'vm_lantern_l',
      'vm_lantern_r',
      'vm_bridge_rail',
      'vm_monolith_l',
      'vm_monolith_r',
      'vm_mine_fg',
      'vm_cliff_pine',
      'vm_weapon_fg',
    ] as const;

    const occTextures = await Promise.all(
      occKeys.map((k) => Assets.load<Texture>(`./art/m5_occ_${k}.png`))
    );
    const occluders: Record<string, Texture> = {};
    occKeys.forEach((k, idx) => {
      occluders[k] = occTextures[idx];
    });
    onProgress?.(94);

    const pack: VillageAssetPack = {
      mapThanhKhe,
      mapVanMoc,
      seedPot,
      npcDuocSu,
      npcTraChu,
      npcChuSap,
      craneFrames: [crane1, crane2, crane3, crane4, crane5, crane6],
      occluders,
    };

    this.village = new VillageWorld(this.heroAnims.get('diep_van_sinh')!, pack);
    this.app.stage.addChild(this.village.root);
    this.app.ticker.add((ticker) => {
      if (this.mode === 'hub') {
        this.village?.update(Math.min(ticker.deltaMS / 1000, 0.05), this.app.screen.width, this.app.screen.height);
      }
    });
    onProgress?.(100);
  }

  getVillage(): VillageWorld | null {
    return this.village;
  }

  enterVillage(
    characterId: string,
    _spritePath: string | null,
    daoHieu: string,
    regionId: RegionId = 'thanh_khe_thon',
    startX?: number,
    startY?: number
  ): void {
    if (!this.village) return;
    const anim = this.heroAnims.get(characterId) || this.heroAnims.get('diep_van_sinh')!;
    this.village.setPlayer(anim, daoHieu, regionId, startX, startY);
    this.village.snapCamera(this.app.screen.width, this.app.screen.height);
  }

  teleportRegion(regionId: 'thanh_khe_thon' | 'van_moc_son_coc'): void {
    if (!this.village) return;
    this.village.switchRegion(regionId, this.app.screen.width, this.app.screen.height);
  }

  setMode(mode: SceneMode): void {
    this.mode = mode;
    if (this.village) {
      this.village.root.visible = mode === 'hub';
      if (mode === 'hub') {
        this.village.snapCamera(this.app.screen.width, this.app.screen.height);
      }
    }
  }

  showCharacter(_spritePath: string | null, _emblem: string, _accentHex: string): void {
    // Handled by SelectScene Live2D 60fps canvas
  }
}
