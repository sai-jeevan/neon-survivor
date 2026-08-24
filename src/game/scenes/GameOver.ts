import { Scene } from 'phaser';

interface GameOverData {
    score?: number;
    highScore?: number;
    isNewHighScore?: boolean;
    survivalTime?: number;
    level?: number;
}

export class GameOver extends Scene
{
    camera: Phaser.Cameras.Scene2D.Camera;
    background: Phaser.GameObjects.Image;
    gameover_text: Phaser.GameObjects.Text;

    private runScore: number = 0;
    private highScore: number = 0;
    private isNewHigh: boolean = false;
    private survivalSeconds: number = 0;
    private playerLevel: number = 1;

    constructor ()
    {
        super('GameOver');
    }

    init (data?: GameOverData)
    {
        this.runScore = data?.score || 0;
        this.highScore = data?.highScore || parseInt(localStorage.getItem('neon_survivor_highscore') || '0', 10);
        this.isNewHigh = data?.isNewHighScore || false;
        this.survivalSeconds = data?.survivalTime || 0;
        this.playerLevel = data?.level || 1;
    }

    create ()
    {
        const width = 1024;
        const height = 768;

        this.camera = this.cameras.main;
        this.camera.setBackgroundColor(0x0c0615);

        this.background = this.add.image(width / 2, height / 2, 'background');
        this.background.setAlpha(0.18);

        // Synthwave perspective grid floor effect
        const gridGraphics = this.add.graphics();
        gridGraphics.lineStyle(1, 0xff0055, 0.12);

        for (let x = 0; x <= width; x += 40) {
            gridGraphics.moveTo(x, height * 0.45);
            gridGraphics.lineTo(width / 2 + (x - width / 2) * 1.8, height);
        }
        for (let y = height * 0.45; y <= height; y += 24) {
            gridGraphics.moveTo(0, y);
            gridGraphics.lineTo(width, y);
        }
        gridGraphics.strokePath();

        // Ambient floating red embers
        for (let i = 0; i < 25; i++) {
            const px = Math.random() * width;
            const py = Math.random() * height;
            const size = Math.random() * 3 + 1;
            const p = this.add.circle(px, py, size, 0xff0055, Math.random() * 0.5 + 0.2);

            this.tweens.add({
                targets: p,
                y: py - (Math.random() * 70 + 35),
                alpha: { from: p.alpha, to: 0 },
                duration: Math.random() * 3000 + 2000,
                repeat: -1,
                yoyo: true
            });
        }

        // Header Title
        this.gameover_text = this.add.text(width / 2, 150, 'GAME OVER', {
            fontFamily: 'Arial Black',
            fontSize: '62px',
            color: '#ff0055',
            stroke: '#000000',
            strokeThickness: 10,
            align: 'center'
        }).setOrigin(0.5);

        const subhead = this.add.text(width / 2, 208, 'SYSTEM OVERRIDE DETECTED', {
            fontFamily: 'Arial Black',
            fontSize: '16px',
            color: '#ff007f',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Optional Animated New High Score Badge
        if (this.isNewHigh) {
            const badge = this.add.text(width / 2, 248, '★ NEW HIGH SCORE! ★', {
                fontFamily: 'Arial Black',
                fontSize: '22px',
                color: '#ffe600',
                stroke: '#000000',
                strokeThickness: 5,
                align: 'center'
            }).setOrigin(0.5);

            this.tweens.add({
                targets: badge,
                scaleX: 1.08,
                scaleY: 1.08,
                duration: 600,
                repeat: -1,
                yoyo: true
            });
        }

        // Run Statistics Summary Card
        const cardX = width / 2;
        const cardY = 370;
        const cardWidth = 460;
        const cardHeight = 190;

        const cardBg = this.add.rectangle(cardX, cardY, cardWidth, cardHeight, 0x140a24, 0.92);
        cardBg.setStrokeStyle(3, this.isNewHigh ? 0xffe600 : 0x00f0ff);

        const mins = Math.floor(this.survivalSeconds / 60).toString().padStart(2, '0');
        const secs = (this.survivalSeconds % 60).toString().padStart(2, '0');
        const formattedScore = this.runScore.toLocaleString();
        const formattedHigh = this.highScore.toLocaleString();

        const statsText = [
            `🏆 FINAL SCORE: ${formattedScore}`,
            `👑 BEST HIGH SCORE: ${formattedHigh}`,
            `⏱️ SURVIVAL TIME: ${mins}:${secs}`,
            `⚡ LEVEL REACHED: LVL ${this.playerLevel}`
        ].join('\n\n');

        this.add.text(cardX, cardY, statsText, {
            fontFamily: 'Arial Black',
            fontSize: '17px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Prominent Portfolio TRY AGAIN Button
        const btnX = width / 2;
        const btnY = 540;
        const btnWidth = 300;
        const btnHeight = 68;

        const btnBg = this.add.rectangle(btnX, btnY, btnWidth, btnHeight, 0x140a24, 0.95);
        btnBg.setStrokeStyle(3, 0xff0055);
        btnBg.setInteractive({ useHandCursor: true });

        const btnText = this.add.text(btnX, btnY, 'TRY AGAIN', {
            fontFamily: 'Arial Black',
            fontSize: '28px',
            color: '#ff0055',
            stroke: '#000000',
            strokeThickness: 5,
            align: 'center'
        }).setOrigin(0.5);

        // Hover & Click Effects
        btnBg.on('pointerover', () => {
            btnBg.setStrokeStyle(4, 0xffe600);
            btnBg.setFillStyle(0xff0055, 1);
            btnText.setColor('#ffffff');
            btnText.setStroke('#000000', 4);
        });

        btnBg.on('pointerout', () => {
            btnBg.setStrokeStyle(3, 0xff0055);
            btnBg.setFillStyle(0x140a24, 0.95);
            btnText.setColor('#ff0055');
            btnText.setStroke('#000000', 5);
        });

        btnBg.on('pointerdown', () => {
            this.scene.start('MainMenu');
        });

        // Global fallback click to restart
        this.input.once('pointerdown', () => {
            this.scene.start('MainMenu');
        });
    }
}
