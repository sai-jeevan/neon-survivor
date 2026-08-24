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
        const width = 1024;
        const height = 768;

        this.cameras.main.setBackgroundColor(0x060713);

        this.background = this.add.image(width / 2, height / 2, 'background');
        this.background.setAlpha(0.2);

        // Synthwave Neon Grid Floor Effect
        const gridGraphics = this.add.graphics();
        gridGraphics.lineStyle(1, 0x00ffff, 0.15);

        // Vertical perspective grid lines
        for (let x = 0; x <= width; x += 40) {
            gridGraphics.moveTo(x, height * 0.45);
            gridGraphics.lineTo(width / 2 + (x - width / 2) * 1.8, height);
        }
        // Horizontal grid lines
        for (let y = height * 0.45; y <= height; y += 24) {
            gridGraphics.moveTo(0, y);
            gridGraphics.lineTo(width, y);
        }
        gridGraphics.strokePath();

        // Ambient floating neon particles
        for (let i = 0; i < 30; i++) {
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

        // Header Glass Card Container
        const headerCard = this.add.rectangle(width / 2, 185, 780, 150, 0x0d0e26, 0.85);
        headerCard.setStrokeStyle(2, 0x00ffff, 0.8);

        // Main Title Header
        this.title = this.add.text(width / 2, 150, 'NEON SURVIVOR', {
            fontFamily: 'Arial Black',
            fontSize: '58px',
            color: '#00f0ff',
            stroke: '#000000',
            strokeThickness: 10,
            align: 'center'
        }).setOrigin(0.5);

        // Subtitle
        this.subtitle = this.add.text(width / 2, 212, '⚡ CYBERPUNK SURVIVAL ARENA ⚡', {
            fontFamily: 'Arial Black',
            fontSize: '16px',
            color: '#ff007f',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Persistent High Score Display Badge
        const highScore = parseInt(localStorage.getItem('neon_survivor_highscore') || '0', 10);
        const formattedHigh = highScore.toLocaleString();

        const badgeX = width / 2;
        const badgeY = 280;

        const badgeBg = this.add.rectangle(badgeX, badgeY, 320, 36, 0x18193d, 0.9);
        badgeBg.setStrokeStyle(2, 0xffe600, 0.9);

        this.highScoreText = this.add.text(badgeX, badgeY, `🏆 BEST SCORE: ${formattedHigh}`, {
            fontFamily: 'Arial Black',
            fontSize: '18px',
            color: '#ffe600',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Main Logo Image
        this.logo = this.add.image(width / 2, 380, 'logo');
        this.logo.setScale(0.85);

        // Controls Instruction Card
        const ctrlBg = this.add.rectangle(width / 2, 470, 380, 36, 0x12132e, 0.9);
        ctrlBg.setStrokeStyle(1, 0x00ff88, 0.7);

        this.controlsText = this.add.text(width / 2, 470, '🎮  [ WASD / ARROWS ] TO MANEUVER', {
            fontFamily: 'Arial Black',
            fontSize: '14px',
            color: '#00ff88',
            align: 'center'
        }).setOrigin(0.5);

        // Prominent Portfolio START GAME Button
        const btnX = width / 2;
        const btnY = 555;
        const btnWidth = 300;
        const btnHeight = 68;

        const btnBg = this.add.rectangle(btnX, btnY, btnWidth, btnHeight, 0x12132e, 0.95);
        btnBg.setStrokeStyle(3, 0x00f0ff);
        btnBg.setInteractive({ useHandCursor: true });

        const btnText = this.add.text(btnX, btnY, 'START GAME', {
            fontFamily: 'Arial Black',
            fontSize: '28px',
            color: '#00f0ff',
            stroke: '#000000',
            strokeThickness: 5,
            align: 'center'
        }).setOrigin(0.5);

        // Idle border pulsation tween
        this.tweens.add({
            targets: [btnBg, btnText],
            scaleX: 1.03,
            scaleY: 1.03,
            duration: 900,
            repeat: -1,
            yoyo: true,
            ease: 'Sine.easeInOut'
        });

        // Interactive Hover & Click Effects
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
            btnText.setStroke('#000000', 5);
        });

        btnBg.on('pointerdown', () => {
            this.scene.start('Game');
        });

        // Global click fallback
        this.input.once('pointerdown', () => {
            this.scene.start('Game');
        });
    }
}
