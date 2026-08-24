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
        this.camera.setBackgroundColor(0x0e0617);

        this.background = this.add.image(width / 2, height / 2, 'background');
        this.background.setAlpha(0.2);

        // Ambient floating red particles
        for (let i = 0; i < 20; i++) {
            const px = Math.random() * width;
            const py = Math.random() * height;
            const size = Math.random() * 3 + 1;
            const p = this.add.circle(px, py, size, 0xff0055, Math.random() * 0.5 + 0.2);

            this.tweens.add({
                targets: p,
                y: py - (Math.random() * 60 + 30),
                alpha: { from: p.alpha, to: 0 },
                duration: Math.random() * 3000 + 2000,
                repeat: -1,
                yoyo: true
            });
        }

        // Header Title
        this.gameover_text = this.add.text(width / 2, 160, 'GAME OVER', {
            fontFamily: 'Arial Black',
            fontSize: '60px',
            color: '#ff0055',
            stroke: '#000000',
            strokeThickness: 10,
            align: 'center'
        }).setOrigin(0.5);

        // Optional New High Score Badge
        if (this.isNewHigh) {
            const badge = this.add.text(width / 2, 220, '★ NEW HIGH SCORE! ★', {
                fontFamily: 'Arial Black',
                fontSize: '22px',
                color: '#ffff00',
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

        // Run Statistics Summary Box
        const cardX = width / 2;
        const cardY = 350;
        const cardWidth = 420;
        const cardHeight = 180;

        const cardBg = this.add.rectangle(cardX, cardY, cardWidth, cardHeight, 0x12122c, 0.9);
        cardBg.setStrokeStyle(3, this.isNewHigh ? 0xffff00 : 0x00ffff);

        const mins = Math.floor(this.survivalSeconds / 60).toString().padStart(2, '0');
        const secs = (this.survivalSeconds % 60).toString().padStart(2, '0');

        const statsText = [
            `FINAL SCORE: ${this.runScore}`,
            `BEST HIGH SCORE: ${this.highScore}`,
            `SURVIVAL TIME: ${mins}:${secs}`,
            `LEVEL REACHED: LVL ${this.playerLevel}`
        ].join('\n\n');

        this.add.text(cardX, cardY, statsText, {
            fontFamily: 'Arial Black',
            fontSize: '17px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
            align: 'center'
        }).setOrigin(0.5);

        // Prominent TRY AGAIN Button
        const btnX = width / 2;
        const btnY = 530;
        const btnWidth = 280;
        const btnHeight = 64;

        const btnBg = this.add.rectangle(btnX, btnY, btnWidth, btnHeight, 0x12122c, 0.95);
        btnBg.setStrokeStyle(3, 0xff0055);
        btnBg.setInteractive({ useHandCursor: true });

        const btnText = this.add.text(btnX, btnY, 'TRY AGAIN', {
            fontFamily: 'Arial Black',
            fontSize: '26px',
            color: '#ff0055',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Hover & Click Effects
        btnBg.on('pointerover', () => {
            btnBg.setStrokeStyle(4, 0xffff00);
            btnBg.setFillStyle(0xff0055, 1);
            btnText.setColor('#ffffff');
            btnText.setStroke('#000000', 4);
        });

        btnBg.on('pointerout', () => {
            btnBg.setStrokeStyle(3, 0xff0055);
            btnBg.setFillStyle(0x12122c, 0.95);
            btnText.setColor('#ff0055');
            btnText.setStroke('#000000', 4);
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
