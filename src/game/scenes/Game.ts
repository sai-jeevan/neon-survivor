import { Scene, Math as PhaserMath } from 'phaser';
import { Player } from '../objects/Player';
import { Enemy } from '../objects/Enemy';
import { Projectile } from '../objects/Projectile';
import { ExperienceGem } from '../objects/ExperienceGem';

export class Game extends Scene
{
    camera: Phaser.Cameras.Scene2D.Camera;
    background: Phaser.GameObjects.Image;
    player: Player;
    enemies: Phaser.Physics.Arcade.Group;
    projectiles: Phaser.Physics.Arcade.Group;
    gems: Phaser.Physics.Arcade.Group;
    spawnTimer?: Phaser.Time.TimerEvent;
    weaponTimer?: Phaser.Time.TimerEvent;
    survivalTimer?: Phaser.Time.TimerEvent;

    // HUD Text Elements (1280x720)
    topLeftHud: Phaser.GameObjects.Text;
    topRightHud: Phaser.GameObjects.Text;
    topCenterHud: Phaser.GameObjects.Text;
    xpText: Phaser.GameObjects.Text;

    // HUD Panel Containers
    topLeftPanel: Phaser.GameObjects.Rectangle;
    topRightPanel: Phaser.GameObjects.Rectangle;
    topCenterPanel: Phaser.GameObjects.Rectangle;
    xpBarGraphics: Phaser.GameObjects.Graphics;

    score: number = 0;
    level: number = 1;
    xp: number = 0;
    nextLevelXP: number = 100;
    isLevelingUp: boolean = false;

    // Upgradable Stats
    currentFireInterval: number = 700; // ms (min 200ms)
    projectileDamage: number = 1;      // (+25% per power upgrade)

    // Difficulty Scaling Stats
    survivalTimeSeconds: number = 0;
    currentSpawnInterval: number = 1200; // ms (min 250ms)
    baseEnemySpeed: number = 90;          // px/s (+5 every 30s)

    // Shooting Range Constraint Window (80px - 500px)
    private readonly MIN_SHOOTING_RANGE: number = 80;  // px (danger zone boundary)
    private readonly MAX_SHOOTING_RANGE: number = 500; // px
    private readonly MAX_ENEMIES: number = 50;

    constructor ()
    {
        super('Game');
    }

    create ()
    {
        const width = 1280;
        const height = 720;

        this.camera = this.cameras.main;
        this.camera.setBackgroundColor(0x060713);

        this.background = this.add.image(width / 2, height / 2, 'background');
        this.background.setAlpha(0.2);

        // Subtle Arena Synthwave Grid Lines
        const gridGraphics = this.add.graphics();
        gridGraphics.lineStyle(1, 0x00ffff, 0.08);
        for (let x = 0; x <= width; x += 64) {
            gridGraphics.moveTo(x, 0);
            gridGraphics.lineTo(x, height);
        }
        for (let y = 0; y <= height; y += 64) {
            gridGraphics.moveTo(0, y);
            gridGraphics.lineTo(width, y);
        }
        gridGraphics.strokePath();

        this.score = 0;
        this.level = 1;
        this.xp = 0;
        this.nextLevelXP = 100;
        this.isLevelingUp = false;
        this.currentFireInterval = 700;
        this.projectileDamage = 1;

        // Reset Difficulty Stats
        this.survivalTimeSeconds = 0;
        this.currentSpawnInterval = 1200;
        this.baseEnemySpeed = 90;

        // Dynamic player texture
        if (!this.textures.exists('player_neon')) {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            graphics.fillStyle(0x00f0ff, 0.35);
            graphics.fillCircle(16, 16, 16);
            graphics.fillStyle(0x00ffff, 1);
            graphics.fillCircle(16, 16, 11);
            graphics.fillStyle(0xffffff, 1);
            graphics.fillCircle(16, 16, 5);
            graphics.generateTexture('player_neon', 32, 32);
            graphics.destroy();
        }

        // Dynamic standard enemy texture
        if (!this.textures.exists('enemy_neon')) {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            graphics.fillStyle(0xff0055, 0.35);
            graphics.fillCircle(16, 16, 16);
            graphics.fillStyle(0xff3300, 1);
            graphics.fillCircle(16, 16, 11);
            graphics.fillStyle(0xffcc00, 1);
            graphics.fillCircle(16, 16, 5);
            graphics.generateTexture('enemy_neon', 32, 32);
            graphics.destroy();
        }

        // Dynamic projectile texture
        if (!this.textures.exists('projectile_neon')) {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            graphics.fillStyle(0x00ffff, 0.5);
            graphics.fillCircle(8, 8, 8);
            graphics.fillStyle(0xffff00, 1);
            graphics.fillCircle(8, 8, 5);
            graphics.fillStyle(0xffffff, 1);
            graphics.fillCircle(8, 8, 2);
            graphics.generateTexture('projectile_neon', 16, 16);
            graphics.destroy();
        }

        // Dynamic glowing green/cyan experience gem texture
        if (!this.textures.exists('gem_neon')) {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            graphics.fillStyle(0x00ff88, 0.4);
            graphics.fillCircle(8, 8, 8);
            graphics.fillStyle(0x00ffff, 1);
            graphics.fillCircle(8, 8, 5);
            graphics.fillStyle(0xffffff, 1);
            graphics.fillCircle(8, 8, 2);
            graphics.generateTexture('gem_neon', 16, 16);
            graphics.destroy();
        }

        // Spawn player at center of 1280x720 game canvas (640, 360)
        this.player = new Player(this, 640, 360);

        // Physics Groups
        this.enemies = this.physics.add.group({ runChildUpdate: true });
        this.projectiles = this.physics.add.group({ runChildUpdate: true });
        this.gems = this.physics.add.group();

        // Timers
        this.spawnTimer = this.time.addEvent({
            delay: this.currentSpawnInterval,
            callback: this.spawnEnemy,
            callbackScope: this,
            loop: true
        });

        this.weaponTimer = this.time.addEvent({
            delay: this.currentFireInterval,
            callback: this.autoFire,
            callbackScope: this,
            loop: true
        });

        // 1-second survival timer
        this.survivalTimer = this.time.addEvent({
            delay: 1000,
            callback: this.updateSurvivalTime,
            callbackScope: this,
            loop: true
        });

        // Collisions
        this.physics.add.overlap(
            this.player,
            this.enemies,
            this.handlePlayerEnemyCollision as Phaser.Types.Physics.Arcade.GameObjectWithBodyCallback,
            undefined,
            this
        );

        this.physics.add.overlap(
            this.projectiles,
            this.enemies,
            this.handleProjectileEnemyCollision as Phaser.Types.Physics.Arcade.GameObjectWithBodyCallback,
            undefined,
            this
        );

        this.physics.add.overlap(
            this.player,
            this.gems,
            this.handlePlayerGemCollision as Phaser.Types.Physics.Arcade.GameObjectWithBodyCallback,
            undefined,
            this
        );

        // 1280x720 Top-Left HUD Panel (Health & Level)
        this.topLeftPanel = this.add.rectangle(135, 42, 230, 50, 0x0c0d24, 0.88).setDepth(10);
        this.topLeftPanel.setStrokeStyle(2, 0x00f0ff, 0.8);

        this.topLeftHud = this.add.text(135, 42, '', {
            fontFamily: 'Arial Black',
            fontSize: '18px',
            color: '#00f0ff',
            stroke: '#000000',
            strokeThickness: 5,
            align: 'center'
        }).setOrigin(0.5).setDepth(11);

        // 1280x720 Top-Right HUD Panel (Score & Best Score)
        this.topRightPanel = this.add.rectangle(1145, 42, 230, 50, 0x0c0d24, 0.88).setDepth(10);
        this.topRightPanel.setStrokeStyle(2, 0xffe600, 0.8);

        this.topRightHud = this.add.text(1145, 42, '', {
            fontFamily: 'Arial Black',
            fontSize: '15px',
            color: '#ffe600',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5).setDepth(11);

        // 1280x720 Top-Center Unobtrusive Timer Panel
        this.topCenterPanel = this.add.rectangle(640, 32, 130, 32, 0x0c0d24, 0.85).setDepth(10);
        this.topCenterPanel.setStrokeStyle(1, 0x00ffff, 0.6);

        this.topCenterHud = this.add.text(640, 32, '⏱️ 00:00', {
            fontFamily: 'Arial Black',
            fontSize: '15px',
            color: '#00ffff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5).setDepth(11);

        // Bottom XP Progress Bar Graphics & Text Overlay (1280x720)
        this.xpBarGraphics = this.add.graphics().setDepth(10);
        this.xpText = this.add.text(640, 685, '', {
            fontFamily: 'Arial Black',
            fontSize: '13px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5).setDepth(11);

        this.updateHUD();
    }

    private updateSurvivalTime(): void {
        if (this.isLevelingUp || !this.player || !this.player.isAlive()) return;

        this.survivalTimeSeconds += 1;

        // Every 30 seconds: increase difficulty
        if (this.survivalTimeSeconds % 30 === 0) {
            // Gradually reduce spawn interval (min 250ms)
            const newInterval = Math.max(250, Math.floor(this.currentSpawnInterval * 0.90));
            if (newInterval !== this.currentSpawnInterval) {
                this.currentSpawnInterval = newInterval;
                if (this.spawnTimer) {
                    this.spawnTimer.destroy();
                }
                this.spawnTimer = this.time.addEvent({
                    delay: this.currentSpawnInterval,
                    callback: this.spawnEnemy,
                    callbackScope: this,
                    loop: true
                });
            }

            // Gradually increase normal enemy speed (+5 px/s)
            this.baseEnemySpeed = Math.min(180, Math.floor(this.baseEnemySpeed + 5));
        }

        this.updateHUD();
    }

    private spawnEnemy(): void {
        if (!this.player || !this.player.isAlive()) return;
        if (this.enemies.countActive(true) >= this.MAX_ENEMIES) return;

        let spawnX = 0;
        let spawnY = 0;
        const side = Math.floor(Math.random() * 4);

        // Spawning along 1280x720 outer boundaries
        switch (side) {
            case 0: // Top edge
                spawnX = Math.random() * 1280;
                spawnY = 10;
                break;
            case 1: // Bottom edge
                spawnX = Math.random() * 1280;
                spawnY = 710;
                break;
            case 2: // Left edge
                spawnX = 10;
                spawnY = Math.random() * 720;
                break;
            case 3: // Right edge
                spawnX = 1270;
                spawnY = Math.random() * 720;
                break;
        }

        // Standard Normal Enemy spawn
        const enemy = new Enemy(this, spawnX, spawnY, this.player, this.baseEnemySpeed, 1, 'enemy_neon');
        this.enemies.add(enemy);
    }

    private autoFire(): void {
        if (!this.player || !this.player.isAlive()) return;

        const activeEnemies = this.enemies.getChildren().filter(e => e.active) as Enemy[];
        if (activeEnemies.length === 0) return;

        let nearestEnemy: Enemy | null = null;
        let minDistance = Infinity;

        for (const enemy of activeEnemies) {
            const dist = PhaserMath.Distance.Between(
                this.player.x,
                this.player.y,
                enemy.x,
                enemy.y
            );
            // Only target enemies that are within [80px, 500px] distance window
            if (dist >= this.MIN_SHOOTING_RANGE && dist <= this.MAX_SHOOTING_RANGE) {
                if (dist < minDistance) {
                    minDistance = dist;
                    nearestEnemy = enemy;
                }
            }
        }

        if (nearestEnemy) {
            const projectile = new Projectile(
                this,
                this.player.x,
                this.player.y,
                nearestEnemy.x,
                nearestEnemy.y,
                500,
                this.projectileDamage
            );
            this.projectiles.add(projectile);
        }
    }

    private createSparkBurst(x: number, y: number): void {
        // Particle spark explosion on enemy destruction
        for (let i = 0; i < 7; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * 28 + 12;
            const color = Math.random() > 0.4 ? 0x00f0ff : 0xffe600;
            const particle = this.add.circle(x, y, Math.random() * 2.5 + 1, color, 1);

            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                alpha: 0,
                scale: 0.2,
                duration: 220,
                onComplete: () => particle.destroy()
            });
        }
    }

    private handlePlayerEnemyCollision(objA: unknown, objB: unknown): void {
        if (!this.player || !this.player.isAlive()) return;

        // Safely identify Enemy sprite regardless of Phaser argument ordering
        const enemy = (objA === this.player ? objB : objA) as Enemy;

        // Micro camera shake on hit
        this.cameras.main.shake(120, 0.008);

        // Deal 1 damage to player (triggers 1s invulnerability flash frame)
        const tookDamage = this.player.takeDamage(1);

        // Remove enemy on collision so it cannot continuously drain health
        if (enemy && enemy.active && typeof enemy.destroy === 'function') {
            enemy.destroy();
        }

        if (tookDamage) {
            this.updateHUD();

            if (!this.player.isAlive()) {
                if (this.spawnTimer) this.spawnTimer.destroy();
                if (this.weaponTimer) this.weaponTimer.destroy();
                if (this.survivalTimer) this.survivalTimer.destroy();

                const previousHighScore = parseInt(localStorage.getItem('neon_survivor_highscore') || '0', 10);
                const isNewHigh = this.score > previousHighScore;
                const finalHighScore = Math.max(this.score, previousHighScore);

                if (isNewHigh) {
                    localStorage.setItem('neon_survivor_highscore', this.score.toString());
                }

                this.scene.start('GameOver', {
                    score: this.score,
                    highScore: finalHighScore,
                    isNewHighScore: isNewHigh,
                    survivalTime: this.survivalTimeSeconds,
                    level: this.level
                });
            }
        }
    }

    private handleProjectileEnemyCollision(objA: unknown, objB: unknown): void {
        let projectile: Projectile | null = null;
        let enemy: Enemy | null = null;

        if (objA instanceof Projectile) {
            projectile = objA;
            enemy = objB as Enemy;
        } else if (objB instanceof Projectile) {
            projectile = objB;
            enemy = objA as Enemy;
        }

        if (projectile && projectile.active) {
            const dmg = projectile.getDamage();
            projectile.destroy();

            if (enemy && enemy.active) {
                const isDefeated = enemy.takeDamage(dmg);
                if (isDefeated) {
                    // Create spark burst visual feedback
                    this.createSparkBurst(enemy.x, enemy.y);

                    // Drop Experience Gem at enemy position
                    const gem = new ExperienceGem(this, enemy.x, enemy.y, 10);
                    this.gems.add(gem);

                    this.score += 10;
                    enemy.destroy();
                    this.updateHUD();
                }
            }
        }
    }

    private handlePlayerGemCollision(objA: unknown, objB: unknown): void {
        const gem = (objA === this.player ? objB : objA) as ExperienceGem;
        if (gem && gem.active && typeof gem.getXPValue === 'function') {
            const xpGained = gem.getXPValue();
            gem.destroy();
            this.addXP(xpGained);
        }
    }

    private addXP(amount: number): void {
        this.xp += amount;
        if (this.xp >= this.nextLevelXP) {
            this.xp -= this.nextLevelXP;
            this.level += 1;
            this.nextLevelXP = Math.floor(this.nextLevelXP * 1.5);
            this.triggerLevelUp();
        }
        this.updateHUD();
    }

    private triggerLevelUp(): void {
        this.isLevelingUp = true;
        this.physics.pause();

        if (this.spawnTimer) this.spawnTimer.paused = true;
        if (this.weaponTimer) this.weaponTimer.paused = true;
        if (this.survivalTimer) this.survivalTimer.paused = true;

        const overlayElements: Phaser.GameObjects.GameObject[] = [];

        // Dark semi-transparent background modal backdrop (1280x720 centered)
        const backdrop = this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.82);
        overlayElements.push(backdrop);

        // Header Title: LEVEL UP!
        const title = this.add.text(640, 130, 'LEVEL UP!', {
            fontFamily: 'Arial Black',
            fontSize: '56px',
            color: '#00f0ff',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5);
        overlayElements.push(title);

        const subtitle = this.add.text(640, 185, 'CHOOSE YOUR UPGRADE', {
            fontFamily: 'Arial Black',
            fontSize: '20px',
            color: '#ff007f',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);
        overlayElements.push(subtitle);

        // Calculate Next Stat Displays
        const currentSpeed = Math.floor(this.player.getSpeed());
        const nextSpeed = Math.min(600, Math.floor(currentSpeed * 1.20));
        const nextFireInterval = Math.max(200, Math.floor(this.currentFireInterval * 0.85));
        const nextDamage = parseFloat((this.projectileDamage * 1.25).toFixed(2));

        const cardsData = [
            {
                type: 'rapid_fire',
                title: '⚡ RAPID FIRE',
                desc: `Reduce attack delay by 15%\n(Min: 200ms)`,
                statText: `Delay: ${this.currentFireInterval}ms ➔ ${nextFireInterval}ms`,
                accentColor: 0x00f0ff,
                action: () => this.applyUpgrade('rapid_fire', overlayElements)
            },
            {
                type: 'power',
                title: '💥 POWER',
                desc: `Increase projectile damage by 25%`,
                statText: `Damage: ${this.projectileDamage} ➔ ${nextDamage}`,
                accentColor: 0xff007f,
                action: () => this.applyUpgrade('power', overlayElements)
            },
            {
                type: 'movement_speed',
                title: '👟 SPEED',
                desc: `Increase movement speed by 20%\n(Max: 600)`,
                statText: `Speed: ${currentSpeed} ➔ ${nextSpeed} px/s`,
                accentColor: 0xffe600,
                action: () => this.applyUpgrade('movement_speed', overlayElements)
            }
        ];

        const cardXPositions = [340, 640, 940];
        const cardY = 410;
        const cardWidth = 250;
        const cardHeight = 300;

        cardsData.forEach((data, index) => {
            const x = cardXPositions[index];

            // Card background rounded rectangle
            const cardBg = this.add.rectangle(x, cardY, cardWidth, cardHeight, 0x12132e, 0.95);
            cardBg.setStrokeStyle(3, data.accentColor);
            cardBg.setInteractive({ useHandCursor: true });
            overlayElements.push(cardBg);

            // Card Title
            const cardTitle = this.add.text(x, cardY - 105, data.title, {
                fontFamily: 'Arial Black',
                fontSize: '22px',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 5,
                align: 'center'
            }).setOrigin(0.5);
            overlayElements.push(cardTitle);

            // Card Description
            const cardDesc = this.add.text(x, cardY - 25, data.desc, {
                fontFamily: 'Arial Black',
                fontSize: '15px',
                color: '#cccccc',
                stroke: '#000000',
                strokeThickness: 3,
                align: 'center'
            }).setOrigin(0.5);
            overlayElements.push(cardDesc);

            // Card Stat Preview Text
            const cardStat = this.add.text(x, cardY + 55, data.statText, {
                fontFamily: 'Arial Black',
                fontSize: '14px',
                color: '#00ff88',
                stroke: '#000000',
                strokeThickness: 3,
                align: 'center'
            }).setOrigin(0.5);
            overlayElements.push(cardStat);

            // Select Button Graphic
            const btnBg = this.add.rectangle(x, cardY + 112, 180, 38, data.accentColor);
            btnBg.setStrokeStyle(2, 0xffffff);
            overlayElements.push(btnBg);

            const btnText = this.add.text(x, cardY + 112, 'SELECT', {
                fontFamily: 'Arial Black',
                fontSize: '16px',
                color: '#060713'
            }).setOrigin(0.5);
            overlayElements.push(btnText);

            // Hover and Click Effects with scale tween
            cardBg.on('pointerover', () => {
                cardBg.setStrokeStyle(4, 0xffe600);
                cardBg.setFillStyle(0x1a1c42, 0.98);
                btnBg.setFillStyle(0xffe600);
                this.tweens.add({
                    targets: [cardBg, cardTitle, cardDesc, cardStat, btnBg, btnText],
                    scaleX: 1.05,
                    scaleY: 1.05,
                    duration: 150,
                    ease: 'Power1'
                });
            });

            cardBg.on('pointerout', () => {
                cardBg.setStrokeStyle(3, data.accentColor);
                cardBg.setFillStyle(0x12132e, 0.95);
                btnBg.setFillStyle(data.accentColor);
                this.tweens.add({
                    targets: [cardBg, cardTitle, cardDesc, cardStat, btnBg, btnText],
                    scaleX: 1.0,
                    scaleY: 1.0,
                    duration: 150,
                    ease: 'Power1'
                });
            });

            cardBg.on('pointerdown', () => {
                data.action();
            });
        });
    }

    private applyUpgrade(upgradeType: string, overlayElements: Phaser.GameObjects.GameObject[]): void {
        switch (upgradeType) {
            case 'rapid_fire':
                this.currentFireInterval = Math.max(200, Math.floor(this.currentFireInterval * 0.85));
                if (this.weaponTimer) {
                    this.weaponTimer.destroy();
                }
                this.weaponTimer = this.time.addEvent({
                    delay: this.currentFireInterval,
                    callback: this.autoFire,
                    callbackScope: this,
                    loop: true
                });
                break;

            case 'power':
                this.projectileDamage = parseFloat((this.projectileDamage * 1.25).toFixed(2));
                break;

            case 'movement_speed':
                if (this.player) {
                    const newSpeed = Math.min(600, Math.floor(this.player.getSpeed() * 1.20));
                    this.player.setSpeed(newSpeed);
                }
                break;
        }

        // Destroy modal elements
        overlayElements.forEach(elem => elem.destroy());

        // Resume Physics & Timers
        if (this.spawnTimer) this.spawnTimer.paused = false;
        if (this.weaponTimer) this.weaponTimer.paused = false;
        if (this.survivalTimer) this.survivalTimer.paused = false;
        this.physics.resume();
        this.isLevelingUp = false;
    }

    private updateHUD(): void {
        if (this.player && this.topLeftHud && this.topRightHud && this.topCenterHud) {
            const currentHP = this.player.getHealth();
            const hearts = '♥ '.repeat(currentHP).trim();

            const mins = Math.floor(this.survivalTimeSeconds / 60).toString().padStart(2, '0');
            const secs = (this.survivalTimeSeconds % 60).toString().padStart(2, '0');
            const formattedTime = `${mins}:${secs}`;
            const formattedScore = this.score.toLocaleString();

            const highScore = parseInt(localStorage.getItem('neon_survivor_highscore') || '0', 10);
            const formattedBest = Math.max(this.score, highScore).toLocaleString();

            // Top-Left Panel: Health & Level
            this.topLeftHud.setText(`${hearts || '♥ 0'}\nLEVEL ${this.level}`);

            // Top-Right Panel: Score & Best Score
            this.topRightHud.setText(`SCORE  ${formattedScore}\nBEST  ${formattedBest}`);

            // Top-Center Unobtrusive Timer
            this.topCenterHud.setText(`⏱️ ${formattedTime}`);
        }

        // Draw Bottom Energy XP Bar (1280x720 layout: 800px width centered at x = 640)
        if (this.xpBarGraphics) {
            this.xpBarGraphics.clear();

            const barX = 240;
            const barY = 685;
            const barWidth = 800;
            const barHeight = 20;

            // Glassmorphic background container bar
            this.xpBarGraphics.fillStyle(0x0c0d24, 0.88);
            this.xpBarGraphics.fillRect(barX, barY, barWidth, barHeight);
            this.xpBarGraphics.lineStyle(2, 0x00f0ff, 0.8);
            this.xpBarGraphics.strokeRect(barX, barY, barWidth, barHeight);

            // Fill progress bar
            const progressRatio = Math.min(1, Math.max(0, this.xp / this.nextLevelXP));
            const fillWidth = Math.floor((barWidth - 4) * progressRatio);

            if (fillWidth > 0) {
                this.xpBarGraphics.fillStyle(0x00ff88, 1);
                this.xpBarGraphics.fillRect(barX + 2, barY + 2, fillWidth, barHeight - 4);
            }
        }

        if (this.xpText) {
            this.xpText.setText(`XP  ${this.xp} / ${this.nextLevelXP}`);
        }
    }

    override update(): void
    {
        if (this.isLevelingUp) return;

        if (this.player) {
            this.player.update();
        }

        // Update magnet effect for active experience gems
        if (this.gems && this.player) {
            const gemsList = this.gems.getChildren() as ExperienceGem[];
            for (const gem of gemsList) {
                if (gem.active) {
                    gem.updateGem(this.player.x, this.player.y);
                }
            }
        }
    }
}
