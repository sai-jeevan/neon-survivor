import { Scene, GameObjects } from 'phaser';

export class MainMenu extends Scene
{
    background: GameObjects.Image;
    logo: GameObjects.Image;
    title: GameObjects.Text;
    subtitle: GameObjects.Text;
    highScoreText: GameObjects.Text;
    controlsText: GameObjects.Text;

    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        const width = 1280;
        const height = 720;

        this.cameras.main.setBackgroundColor(0x060713);

        this.background = this.add.image(width / 2, height / 2, 'background');
        this.background.setAlpha(0.2);

        // Synthwave Perspective Grid Floor Effect
        const gridGraphics = this.add.graphics();
        gridGraphics.lineStyle(1, 0x00ffff, 0.15);

        for (let x = 0; x <= width; x += 40) {
            gridGraphics.moveTo(x, height * 0.45);
            gridGraphics.lineTo(width / 2 + (x - width / 2) * 1.8, height);
        }
        for (let y = height * 0.45; y <= height; y += 24) {
            gridGraphics.moveTo(0, y);
            gridGraphics.lineTo(width, y);
        }
        gridGraphics.strokePath();

        // Ambient floating neon particles
        for (let i = 0; i < 35; i++) {
            const px = Math.random() * width;
            const py = Math.random() * height;
            const size = Math.random() * 3 + 1;
            const color = Math.random() > 0.5 ? 0x00ffff : 0xff007f;
            const p = this.add.circle(px, py, size, color, Math.random() * 0.6 + 0.2);

            this.tweens.add({
                targets: p,
                y: py - (Math.random() * 90 + 40),
                alpha: { from: p.alpha, to: 0 },
                duration: Math.random() * 3000 + 2000,
                repeat: -1,
                yoyo: true
            });
        }

        // Title Glass Container
        const headerCard = this.add.rectangle(width / 2, 175, 840, 160, 0x0d0e26, 0.88);
        headerCard.setStrokeStyle(2, 0x00f0ff, 0.8);

        // Large Main Title Header: NEON SURVIVOR
        this.title = this.add.text(width / 2, 140, 'NEON SURVIVOR', {
            fontFamily: 'Arial Black',
            fontSize: '64px',
            color: '#00f0ff',
            stroke: '#000000',
            strokeThickness: 10,
            align: 'center'
        }).setOrigin(0.5);

        // Subtitle: SURVIVE THE SWARM
        this.subtitle = this.add.text(width / 2, 205, 'SURVIVE THE SWARM', {
            fontFamily: 'Arial Black',
            fontSize: '20px',
            color: '#ff007f',
            stroke: '#000000',
            strokeThickness: 5,
            align: 'center'
        }).setOrigin(0.5);

        // Title float animation
        this.tweens.add({
            targets: [this.title, this.subtitle],
            y: '-=4',
            duration: 1800,
            repeat: -1,
            yoyo: true,
            ease: 'Sine.easeInOut'
        });

        // High Score Display Badge
        const highScore = parseInt(localStorage.getItem('neon_survivor_highscore') || '0', 10);
        const formattedHigh = highScore.toLocaleString();

        const badgeX = width / 2;
        const badgeY = 275;

        const badgeBg = this.add.rectangle(badgeX, badgeY, 340, 38, 0x18193d, 0.9);
        badgeBg.setStrokeStyle(2, 0xffe600, 0.9);

        this.highScoreText = this.add.text(badgeX, badgeY, `🏆 BEST SCORE: ${formattedHigh}`, {
            fontFamily: 'Arial Black',
            fontSize: '18px',
            color: '#ffe600',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Logo Image
        this.logo = this.add.image(width / 2, 375, 'logo');
        this.logo.setScale(0.85);

        // Large Glowing ▶ PLAY Button
        const btnX = width / 2;
        const btnY = 500;
        const btnWidth = 280;
        const btnHeight = 68;

        const btnBg = this.add.rectangle(btnX, btnY, btnWidth, btnHeight, 0x12132e, 0.95);
        btnBg.setStrokeStyle(3, 0x00f0ff);
        btnBg.setInteractive({ useHandCursor: true });

        const btnText = this.add.text(btnX, btnY, '▶  PLAY', {
            fontFamily: 'Arial Black',
            fontSize: '30px',
            color: '#00f0ff',
            stroke: '#000000',
            strokeThickness: 6,
            align: 'center'
        }).setOrigin(0.5);

        // Idle button pulse tween
        this.tweens.add({
            targets: [btnBg, btnText],
            scaleX: 1.04,
            scaleY: 1.04,
            duration: 850,
            repeat: -1,
            yoyo: true,
            ease: 'Sine.easeInOut'
        });

        // Hover & Click Interaction Effects
        btnBg.on('pointerover', () => {
            btnBg.setStrokeStyle(4, 0xffe600);
            btnBg.setFillStyle(0x00f0ff, 1);
            btnText.setColor('#060713');
            btnText.setStroke('#ffffff', 0);
        });

        btnBg.on('pointerout', () => {
            btnBg.setStrokeStyle(3, 0x00f0ff);
            btnBg.setFillStyle(0x12132e, 0.95);
            btnText.setColor('#00f0ff');
            btnText.setStroke('#000000', 6);
        });

        btnBg.on('pointerdown', () => {
            this.scene.start('Game');
        });

        // Controls Text: WASD / ARROW KEYS — MOVE
        const ctrlBg = this.add.rectangle(width / 2, 600, 420, 36, 0x12132e, 0.9);
        ctrlBg.setStrokeStyle(1, 0x00ff88, 0.7);

        this.controlsText = this.add.text(width / 2, 600, '🎮  WASD / ARROW KEYS — MOVE', {
            fontFamily: 'Arial Black',
            fontSize: '15px',
            color: '#00ff88',
            align: 'center'
        }).setOrigin(0.5);

        // Global click fallback
        this.input.once('pointerdown', () => {
            this.scene.start('Game');
        });
    }
}
