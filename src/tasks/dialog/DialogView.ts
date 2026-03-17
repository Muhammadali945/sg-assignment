import * as PIXI from 'pixi.js';
import { MainView } from '@/tasks/MainView';
import { makeText, clamp } from '@/utils/text';
import { Colors } from '@/utils/colors';
import { preloadDialog } from '@/tasks/dialog/controllers/DialogSystem';
import type { ApiResponse, LoadedAssets } from '@/tasks/dialog/controllers/DialogSystem';
import { createAvatarSprite, createDialogText } from '@/tasks/dialog/components/DialogBox';

const ACTIVE_ALPHA = 1.0;
const INACTIVE_ALPHA = 0.55;
const ACTIVE_SCALE = 1.0;
const INACTIVE_SCALE = 0.88;

export class DialogView extends MainView {
  private data: ApiResponse | null = null;
  private assets: LoadedAssets | null = null;
  private dialogIndex = 0;
  private avatarSprites: Record<string, PIXI.Sprite> = {};
  private currentDialog: PIXI.Container | null = null;
  private nameText: PIXI.Text | null = null;
  private clickText: PIXI.Text | null = null;

  private get avatarHeight(): number {
    return clamp(80, this.app.screen.height * 0.3, 200);
  }

  private get textWidth(): number {
    return clamp(180, this.app.screen.width * 0.7, 300);
  }

  constructor(app: PIXI.Application, onHome: () => void) {
    super(app, onHome);
  }

  protected async onEnter(): Promise<void> {
    if (!this.data) {
      const loading = this.showLoading();
      try {
        const result = await preloadDialog();
        this.data = result.data;
        this.assets = result.assets;
      } catch (e) {
        loading.destroy();
        this.showError('Failed to load dialog. Please try again' + e);
        return;
      }
      loading.destroy();
    }

    this.buildScene();
    this.renderLine();
    this.bindTap();
  }

  protected onExit(): void {
    this.unbindTap();
    this.container.removeChildren();
    this.avatarSprites = {};
    this.currentDialog = null;
    this.nameText = null;
    this.clickText = null;
  }

  protected onResize(): void {
    if (!this.data) return;
    this.repositionAvatars();
    this.renderLine();
    if (this.clickText) {
      this.clickText.style.fontSize = clamp(14, Math.min(this.app.screen.width, this.app.screen.height) * 0.05, 30);
      this.clickText.x = this.app.screen.width / 2;
      this.clickText.y = this.app.screen.height - 18;
    }
  }

  protected onDestroy(): void {
    this.unbindTap();
    if (this.assets) {
      Object.values(this.assets.avatarTextures).forEach(tex => tex.destroy(true));
      Object.values(this.assets.emojiTextures).forEach(tex => tex.destroy(true));
    }
    this.assets = null;
    this.data = null;
  }

  private buildScene(): void {
    const { width, height } = this.app.screen;

    this.data!.avatars.forEach(avatar => {
      const texture = this.assets!.avatarTextures[avatar.name];
      if (!texture) return;
      const sprite = createAvatarSprite(texture, this.avatarHeight);
      sprite.name = avatar.name;
      this.container.addChild(sprite);
      this.avatarSprites[avatar.name] = sprite;
    });

    this.repositionAvatars();

    this.nameText = makeText('', { size: 12, fill: Colors.GOLD, bold: true, letterSpacing: 3 });
    this.container.addChild(this.nameText);

    const hintSize = clamp(14, Math.min(width, height) * 0.05, 30);
    this.clickText = makeText('Tap anywhere to continue', { size: hintSize, fill: Colors.GOLD, letterSpacing: 1 });
    this.clickText.anchor.set(0.5)
    this.clickText.x = width / 2;
    this.clickText.y = height - 18;
    this.container.addChild(this.clickText);
  }

  private renderLine(): void {
    const line = this.data!.dialogue[this.dialogIndex];

    if (this.currentDialog) {
      this.container.removeChild(this.currentDialog);
      this.currentDialog.destroy({ children: true });
    }

    this.currentDialog = createDialogText(line.text, this.assets!, this.textWidth);
    this.container.addChild(this.currentDialog);
    this.nameText!.text = line.name.toUpperCase();

    Object.entries(this.avatarSprites).forEach(([name, sprite]) => {
      const active = name === line.name;
      sprite.alpha = active ? ACTIVE_ALPHA : INACTIVE_ALPHA;
      const baseRatio = this.avatarHeight / sprite.texture.height;
      const scale = (active ? ACTIVE_SCALE : INACTIVE_SCALE) * baseRatio;
      sprite.scale.set(scale);
    });

    this.repositionDialog();
  }

  private repositionAvatars(): void {
    const { width, height } = this.app.screen;
    const baseY = height * 0.82;
    let rightCount = 0;

    this.data!.avatars.forEach(avatar => {
      const sprite = this.avatarSprites[avatar.name];
      if (!sprite) return;

      if (avatar.position === 'left') {
        sprite.x = width * 0.22;
        sprite.y = baseY;
      } else if (avatar.position === 'center') {
        sprite.x = width * 0.5;
        sprite.y = baseY;
      } else {
        // Stack right side with horizontal + vertical offset
        sprite.x = width * 0.70 ;
        sprite.y = baseY  - (rightCount * 1.5 * sprite.height);
        rightCount++;
      }
    });
  }

  private repositionDialog(): void {
    if (!this.currentDialog || !this.data) return;

    const { width, height } = this.app.screen;
    const line = this.data.dialogue[this.dialogIndex];
    const sprite = this.avatarSprites[line.name];

    const dialogY = sprite
  ? sprite.y - this.avatarHeight - 30
  : height * 0.82 - this.avatarHeight - 30;

    if (sprite) {
      let dialogX = sprite.x - this.textWidth / 2;
      dialogX = Math.max(10, Math.min(width - this.textWidth - 10, dialogX));
      this.currentDialog.x = dialogX;
      this.nameText!.x = dialogX;
    } else {
      this.currentDialog.x = (width - this.textWidth) / 2;
      this.nameText!.x = this.currentDialog.x;
    }

    this.currentDialog.y = dialogY;
    this.nameText!.y = dialogY - 22;
  }

  private onTap = (): void => {
    this.dialogIndex = (this.dialogIndex + 1) % this.data!.dialogue.length;
    this.renderLine();
  };

  private bindTap(): void {
    this.container.interactive = true;
    this.container.cursor = 'pointer';
    this.container.hitArea = this.app.screen
    this.container.on('pointertap', this.onTap);
  }

  private unbindTap(): void {
    this.container.off('pointertap', this.onTap);
  }

  private showLoading(): PIXI.Text {
    const label = makeText('Loading...', { size: 16, fill: Colors.GREY });
    label.anchor.set(0.5);
    label.x = this.app.screen.width / 2;
    label.y = this.app.screen.height / 2;
    this.container.addChild(label);
    return label;
  }

  private showError(msg: string): void {
    const label = makeText(msg, { size: 14, fill: Colors.RED });
    label.anchor.set(0.5);
    label.x = this.app.screen.width / 2;
    label.y = this.app.screen.height / 2;
    this.container.addChild(label);
  }
}
