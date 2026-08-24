import { Physics, Scene, Math as PhaserMath } from 'phaser';

export class ExperienceGem extends Physics.Arcade.Sprite {
    declare body: Physics.Arcade.Body;

    private xpValue: number = 10;
    private isMagnetized: boolean = false;
    private magnetSpeed: number = 400;

    constructor(
        scene: Scene,
        x: number,
        y: number,
        xpValue: number = 10,
        texture: string = 'gem_neon'
    ) {
        super(scene, x, y, texture);
        this.xpValue = xpValue;

        // Add to scene display list and physics world
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Set circular physics collider
        this.setCircle(8, 0, 0);

        // Visual subtle rotation & pulse tweens
        this.scene.tweens.add({
            targets: this,
            angle: 360,
            duration: 3000,
            repeat: -1
        });

        this.scene.tweens.add({
            targets: this,
            scaleX: 1.15,
            scaleY: 1.15,
            duration: 600,
            repeat: -1,
            yoyo: true
        });
    }

    public getXPValue(): number {
        return this.xpValue;
    }

    public updateGem(playerX: number, playerY: number): void {
        if (!this.active || !this.body) return;

        const distance = PhaserMath.Distance.Between(this.x, this.y, playerX, playerY);

        // Activate magnet attraction when within 80 pixels of player
        if (distance <= 80 || this.isMagnetized) {
            this.isMagnetized = true;
            this.scene.physics.moveTo(this, playerX, playerY, this.magnetSpeed);
        } else {
            this.setVelocity(0, 0);
        }
    }
}
