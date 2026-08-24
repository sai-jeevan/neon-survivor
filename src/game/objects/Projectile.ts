import { Physics, Scene, Math as PhaserMath } from 'phaser';

export class Projectile extends Physics.Arcade.Sprite {
    declare body: Physics.Arcade.Body;

    private speed: number = 500;
    private damage: number = 1;
    private vx: number = 0;
    private vy: number = 0;

    constructor(
        scene: Scene,
        x: number,
        y: number,
        targetX: number,
        targetY: number,
        speed: number = 500,
        damage: number = 1,
        texture: string = 'projectile_neon'
    ) {
        super(scene, x, y, texture);
        this.speed = speed;
        this.damage = damage;

        // Add to scene display list and physics system
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Small circular physics collider
        this.setCircle(6, 2, 2);

        // Compute angle and velocity vector towards target position
        const angle = PhaserMath.Angle.Between(x, y, targetX, targetY);
        this.setRotation(angle);

        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
        this.setVelocity(this.vx, this.vy);
    }

    public getDamage(): number {
        return this.damage;
    }

    override update(): void {
        if (!this.active || !this.body) return;

        // Restore velocity if group addition reset body velocity to zero
        if (this.body.velocity.x === 0 && this.body.velocity.y === 0) {
            this.setVelocity(this.vx, this.vy);
        }

        // Clean up projectile when out of world bounds
        if (
            this.x < -50 ||
            this.x > 1074 ||
            this.y < -50 ||
            this.y > 818
        ) {
            this.destroy();
        }
    }
}
