import { Physics, Scene } from 'phaser';

export class Enemy extends Physics.Arcade.Sprite {
    declare body: Physics.Arcade.Body;

    private speed: number = 90;
    private target?: Phaser.GameObjects.Components.Transform;
    private health: number = 1;

    constructor(
        scene: Scene,
        x: number,
        y: number,
        target?: Phaser.GameObjects.Components.Transform,
        speed: number = 90,
        health: number = 1,
        texture: string = 'enemy_neon'
    ) {
        super(scene, x, y, texture);
        this.target = target;
        this.speed = speed;
        this.health = health;

        // Add to scene display list and physics world
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Set circular physics collision body
        this.setCircle(14, 2, 2);
    }

    public setTarget(target: Phaser.GameObjects.Components.Transform): void {
        this.target = target;
    }

    public setSpeed(speed: number): void {
        this.speed = speed;
    }

    public getSpeed(): number {
        return this.speed;
    }

    public takeDamage(amount: number): boolean {
        if (!this.active || this.health <= 0) return false;

        this.health -= amount;
        if (this.health <= 0) {
            this.health = 0;
            return true; // Enemy defeated
        }

        // Brief flash tint on taking hit
        this.setTint(0xffffff);
        this.scene.time.delayedCall(80, () => {
            if (this.active) {
                this.clearTint();
            }
        });

        return false;
    }

    override update(): void {
        if (!this.body || !this.active) return;

        if (this.target && 'x' in this.target && 'y' in this.target) {
            // Move physics sprite towards player target position
            this.scene.physics.moveToObject(this, this.target, this.speed);
        } else {
            this.setVelocity(0, 0);
        }
    }
}
