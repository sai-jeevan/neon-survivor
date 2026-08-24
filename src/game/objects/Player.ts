import { Physics, Scene, Input } from 'phaser';

export class Player extends Physics.Arcade.Sprite {
    declare body: Physics.Arcade.Body;

    // Movement speed constant (px/sec)
    private speed: number = 300;

    // Health & Invulnerability state
    private health: number = 3;
    private maxHealth: number = 3;
    private isInvulnerable: boolean = false;

    private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
    private wasdKeys?: {
        W: Input.Keyboard.Key;
        A: Input.Keyboard.Key;
        S: Input.Keyboard.Key;
        D: Input.Keyboard.Key;
    };

    constructor(scene: Scene, x: number, y: number, texture: string = 'player_neon') {
        super(scene, x, y, texture);

        // Add object to scene display and physics system
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Constrain player within canvas world boundaries & set circular collider
        this.setCollideWorldBounds(true);
        this.setCircle(14, 2, 2);

        // Initialize keyboard controls
        this.initControls();
    }

    private initControls(): void {
        if (this.scene && this.scene.input && this.scene.input.keyboard) {
            this.cursors = this.scene.input.keyboard.createCursorKeys();
            this.wasdKeys = {
                W: this.scene.input.keyboard.addKey(Input.Keyboard.KeyCodes.W),
                A: this.scene.input.keyboard.addKey(Input.Keyboard.KeyCodes.A),
                S: this.scene.input.keyboard.addKey(Input.Keyboard.KeyCodes.S),
                D: this.scene.input.keyboard.addKey(Input.Keyboard.KeyCodes.D)
            };
        }
    }

    public setSpeed(speed: number): void {
        this.speed = speed;
    }

    public getSpeed(): number {
        return this.speed;
    }

    public getHealth(): number {
        return this.health;
    }

    public getMaxHealth(): number {
        return this.maxHealth;
    }

    public isAlive(): boolean {
        return this.health > 0;
    }

    public takeDamage(amount: number = 1): boolean {
        if (this.isInvulnerable || this.health <= 0) {
            return false;
        }

        this.health = Math.max(0, this.health - amount);
        this.isInvulnerable = true;

        // Visual flash effect during 1s invulnerability period
        this.scene.tweens.add({
            targets: this,
            alpha: { from: 0.2, to: 1 },
            duration: 100,
            repeat: 9,
            yoyo: true,
            onComplete: () => {
                this.setAlpha(1);
                this.isInvulnerable = false;
            }
        });

        return true;
    }

    override update(): void {
        if (!this.body) return;

        // Ensure controls are bound if keyboard plugin was initialized after constructor
        if (!this.cursors || !this.wasdKeys) {
            this.initControls();
        }

        let moveX = 0;
        let moveY = 0;

        // Read Arrow keys and WASD keys input
        const left = this.cursors?.left?.isDown || this.wasdKeys?.A?.isDown;
        const right = this.cursors?.right?.isDown || this.wasdKeys?.D?.isDown;
        const up = this.cursors?.up?.isDown || this.wasdKeys?.W?.isDown;
        const down = this.cursors?.down?.isDown || this.wasdKeys?.S?.isDown;

        if (left) moveX -= 1;
        if (right) moveX += 1;
        if (up) moveY -= 1;
        if (down) moveY += 1;

        // Normalize movement vector so diagonal speed equals cardinal speed
        if (moveX !== 0 && moveY !== 0) {
            const length = Math.sqrt(moveX * moveX + moveY * moveY);
            moveX /= length;
            moveY /= length;
        }

        this.setVelocity(moveX * this.speed, moveY * this.speed);
    }
}
