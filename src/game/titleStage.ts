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
      resolution: Math.min(window.devicePixelRatio || 1, 2),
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
    onProgress?.(52);

    // Load 4K-enhanced hand-painted 2.5D region maps, NPCs & Y-sorted foreground depth occluders
    const [
      mapThanhKhe,
      mapVanMoc,
      seedPot,
      npcDuocSu,
      npcTraChu,
      npcChuSap,
      occWillow,
      occPeachTop,
      occMidTree,
      occStallLeft,
      occStallMid,
      occStallBot,
      occBambooTop,
      occTeaPeach,
    ] = await Promise.all([
      Assets.load<Texture>('./art/m5_map_thanh_khe.jpg'),
      Assets.load<Texture>('./art/m5_map_van_moc.jpg'),
      Assets.load<Texture>('./art/hat_giong_ky_la.png'),
      Assets.load<Texture>('./art/npc_duoc_su.png'),
      Assets.load<Texture>('./art/npc_tra_chu.png'),
      Assets.load<Texture>('./art/npc_chu_sap.png'),
      Assets.load<Texture>('./art/m5_occ_willow.png'),
      Assets.load<Texture>('./art/m5_occ_peach_top.png'),
      Assets.load<Texture>('./art/m5_occ_mid_tree.png'),
      Assets.load<Texture>('./art/m5_occ_stall_left.png'),
      Assets.load<Texture>('./art/m5_occ_stall_mid.png'),
      Assets.load<Texture>('./art/m5_occ_stall_bot.png'),
      Assets.load<Texture>('./art/m5_occ_bamboo_top.png'),
      Assets.load<Texture>('./art/m5_occ_tea_peach.png'),
    ]);
    onProgress?.(94);

    const pack: VillageAssetPack = {
      mapThanhKhe,
      mapVanMoc,
      seedPot,
      npcDuocSu,
      npcTraChu,
      npcChuSap,
      occluders: {
        willow: occWillow,
        peach_top: occPeachTop,
        mid_tree: occMidTree,
        stall_left: occStallLeft,
        stall_mid: occStallMid,
        stall_bot: occStallBot,
        bamboo_top: occBambooTop,
        tea_peach: occTeaPeach,
      },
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
