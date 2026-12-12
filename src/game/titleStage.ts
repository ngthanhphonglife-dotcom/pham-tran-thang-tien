import { Application, Assets, Texture } from 'pixi.js';
import { VillageAssetPack, VillageWorld } from './villageWorld';
import type { RegionId } from './rpgSystems';

export type SceneMode = 'loading' | 'title' | 'select' | 'prologue' | 'hub';

const HERO_ART_MAP: Record<string, string> = {
  diep_van_sinh: './art/m2_hero_vansinh.png',
  to_mien: './art/m2_hero_tomien.png',
  lam_thanh_dao: './art/m2_hero_thanhdao.png',
  tham_mac: './art/m2_hero_thanhy.png',
};

export class WorldStage {
  private app = new Application();
  private village: VillageWorld | null = null;
  private heroTextures = new Map<string, Texture>();
  private mode: SceneMode = 'loading';

  constructor(_onCharacterTap?: (x: number, y: number) => void) {
    // Màn 1–4 run dedicated 60fps Canvas2D scenes; WorldStage powers the Màn 5 PixiJS 8 2.5D world.
  }

  async mount(host: HTMLElement, onProgress?: (pct: number) => void): Promise<void> {
    onProgress?.(12);
    await this.app.init({
      resizeTo: host,
      backgroundColor: 0x3b2a19,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    host.appendChild(this.app.canvas);
    onProgress?.(28);

    // Load matched high-res Chibi Heroes (100% synced with Màn 2–4!)
    const [vanSinhTex, toMienTex, lamThanhDaoTex, thamThanhYTex] = await Promise.all([
      Assets.load<Texture>(HERO_ART_MAP.diep_van_sinh),
      Assets.load<Texture>(HERO_ART_MAP.to_mien),
      Assets.load<Texture>(HERO_ART_MAP.lam_thanh_dao),
      Assets.load<Texture>(HERO_ART_MAP.tham_mac),
    ]);
    this.heroTextures.set('diep_van_sinh', vanSinhTex);
    this.heroTextures.set('to_mien', toMienTex);
    this.heroTextures.set('lam_thanh_dao', lamThanhDaoTex);
    this.heroTextures.set('tham_mac', thamThanhYTex);
    onProgress?.(56);

    // Load hand-painted Studio Ghibli 2.5D region maps, Mysterious Seed pot & NPCs
    const [mapThanhKhe, mapVanMoc, seedPot, npcDuocSu, npcTraChu, npcChuSap] = await Promise.all([
      Assets.load<Texture>('./art/m5_map_thanh_khe.jpg'),
      Assets.load<Texture>('./art/m5_map_van_moc.jpg'),
      Assets.load<Texture>('./art/hat_giong_ky_la.png'),
      Assets.load<Texture>('./art/npc_duoc_su.png'),
      Assets.load<Texture>('./art/npc_tra_chu.png'),
      Assets.load<Texture>('./art/npc_chu_sap.png'),
    ]);
    onProgress?.(94);

    const pack: VillageAssetPack = {
      mapThanhKhe,
      mapVanMoc,
      seedPot,
      npcDuocSu,
      npcTraChu,
      npcChuSap,
    };

    this.village = new VillageWorld(vanSinhTex, pack);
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
    const tex = this.heroTextures.get(characterId) || this.heroTextures.get('diep_van_sinh')!;
    this.village.setPlayer(tex, daoHieu, regionId, startX, startY);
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
