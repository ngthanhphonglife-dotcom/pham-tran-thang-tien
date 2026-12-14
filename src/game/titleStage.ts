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

    // Load Seamless High-Res Studio Ghibli Terrain Tiles, Water Shader Map, NPCs & 6-Frame Flying Cranes
    const [
      tileGrass,
      tileCobble,
      tileDirt,
      tileWater,
      tileCliff,
      waterDisp,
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
      Assets.load<Texture>('./art/mod_tile_grass.jpg'),
      Assets.load<Texture>('./art/mod_tile_cobble.jpg'),
      Assets.load<Texture>('./art/mod_tile_dirt.jpg'),
      Assets.load<Texture>('./art/mod_tile_water.jpg'),
      Assets.load<Texture>('./art/mod_tile_cliff.jpg'),
      Assets.load<Texture>('./art/mod_water_disp.png'),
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

    // Load all 19 Isolated Hand-Painted Studio Ghibli Modular Props (buildings, split-handrail bridges, swaying trees, landmarks)
    const propKeys = [
      'cottage',
      'apothecary',
      'teahouse',
      'vm_pavilion',
      'market_stall',
      'bridge_wood',
      'bridge_wood_rail',
      'bridge_stone',
      'bridge_stone_rail',
      'peach_tree',
      'green_tree',
      'jade_tree',
      'gold_tree',
      'bamboo_clump',
      'ancient_stele',
      'stone_lantern',
      'vm_crystal',
      'lotus_pad',
      'meditate_mat',
    ] as const;

    const [
      propTextures,
      lotusPavilionTex,
      sectGateTex,
      immortalHallTex,
      npcGrandElder,
      npcAlchemyMaster,
      npcSeniorBrother,
      mobDummy,
      mobLeafSpirit,
      mobJadeGolem,
      mobTreantBoss,
      mobWaterSerpent,
      mobJadeTortoise,
      mobWaterDragonBoss,
      mobCraneSentinel,
      mobThunderSpirit,
      mobSwordSovereignBoss,
      petCrane,
      petFox,
      petSprite,
    ] = await Promise.all([
      Promise.all(propKeys.map((k) => Assets.load<Texture>(`./art/mod_${k}.png`))),
      Assets.load<Texture>('./art/v240_prop_lotus_pavilion.png'),
      Assets.load<Texture>('./art/v240_prop_sect_gate.png'),
      Assets.load<Texture>('./art/v240_prop_immortal_hall.png'),
      Assets.load<Texture>('./art/v240_npc_grand_elder.png'),
      Assets.load<Texture>('./art/v240_npc_alchemy_master.png'),
      Assets.load<Texture>('./art/v240_npc_senior_brother.png'),
      Assets.load<Texture>('./art/v240_mob_wooden_dummy.png'),
      Assets.load<Texture>('./art/v240_mob_leaf_spirit.png'),
      Assets.load<Texture>('./art/v240_mob_jade_golem.png'),
      Assets.load<Texture>('./art/v240_boss_treant.png'),
      Assets.load<Texture>('./art/v240_mob_water_serpent.png'),
      Assets.load<Texture>('./art/v240_mob_jade_tortoise.png'),
      Assets.load<Texture>('./art/v240_boss_water_dragon.png'),
      Assets.load<Texture>('./art/v240_mob_crane_sentinel.png'),
      Assets.load<Texture>('./art/v240_mob_thunder_spirit.png'),
      Assets.load<Texture>('./art/v240_boss_sword_sovereign.png'),
      Assets.load<Texture>('./art/v240_pet_tieu_hac_tien.png'),
      Assets.load<Texture>('./art/v240_pet_bach_linh_ho.png'),
      Assets.load<Texture>('./art/v240_pet_bic_moc_tinh.png'),
    ]);
    const props: Record<string, Texture> = {};
    propKeys.forEach((k, idx) => {
      props[k] = propTextures[idx];
    });
    props.lotus_pavilion = lotusPavilionTex;
    props.sect_gate = sectGateTex;
    props.immortal_hall = immortalHallTex;
    onProgress?.(94);

    const pack: VillageAssetPack = {
      tileGrass,
      tileCobble,
      tileDirt,
      tileWater,
      tileCliff,
      waterDisp,
      seedPot,
      npcDuocSu,
      npcTraChu,
      npcChuSap,
      npcGrandElder,
      npcAlchemyMaster,
      npcSeniorBrother,
      craneFrames: [crane1, crane2, crane3, crane4, crane5, crane6],
      props,
      enemies: {
        dummy: mobDummy,
        leaf_spirit: mobLeafSpirit,
        jade_golem: mobJadeGolem,
        treant_boss: mobTreantBoss,
        water_serpent: mobWaterSerpent,
        jade_tortoise: mobJadeTortoise,
        water_dragon_boss: mobWaterDragonBoss,
        crane_sentinel: mobCraneSentinel,
        thunder_spirit: mobThunderSpirit,
        sword_sovereign_boss: mobSwordSovereignBoss,
      },
      companions: {
        tieu_hac_tien: petCrane,
        bach_linh_ho: petFox,
        bic_moc_tinh: petSprite,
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
    this.village.setPlayer(anim, daoHieu, regionId, startX, startY, characterId);
    this.village.snapCamera(this.app.screen.width, this.app.screen.height);
  }

  teleportRegion(regionId: RegionId): void {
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
