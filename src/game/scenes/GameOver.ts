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
        const width = 1280;
        const height = 720;

        this.camera = this.cameras.main;
        this.camera.setBackgroundColor(0x0c0615);

        this.background = this.add.image(width / 2, height / 2, 'background');
        this.background.setAlpha(0.18);

        // Synthwave perspective grid floor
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

        // Header Title: GAME OVER
        this.gameover_text = this.add.text(width / 2, 140, 'GAME OVER', {
            fontFamily: 'Arial Black',
            fontSize: '64px',
            color: '#ff0055',
            stroke: '#000000',
            strokeThickness: 10,
            align: 'center'
        }).setOrigin(0.5);

        // Optional New High Score Badge
        if (this.isNewHigh) {
            const badge = this.add.text(width / 2, 210, '★ NEW HIGH SCORE! ★', {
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

        // Run Statistics Summary Card (1280x720 centered)
        const cardX = width / 2;
        const cardY = 345;
        const cardWidth = 500;
        const cardHeight = 190;

        const cardBg = this.add.rectangle(cardX, cardY, cardWidth, cardHeight, 0x140a24, 0.92);
        cardBg.setStrokeStyle(3, this.isNewHigh ? 0xffe600 : 0x00f0ff);

        const mins = Math.floor(this.survivalSeconds / 60).toString().padStart(2, '0');
        const secs = (this.survivalSeconds % 60).toString().padStart(2, '0');
        const formattedScore = this.runScore.toLocaleString();
        const formattedHigh = this.highScore.toLocaleString();

        const statsText = [
            `SCORE: ${formattedScore}`,
            `SURVIVAL TIME: ${mins}:${secs}`,
            `BEST SCORE: ${formattedHigh}`
        ].join('\n\n');

        this.add.text(cardX, cardY, statsText, {
            fontFamily: 'Arial Black',
            fontSize: '18px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Two Interactive Buttons: [ PLAY AGAIN ] and [ MAIN MENU ]
        const btnY = 515;

        // Button 1: PLAY AGAIN (restarts game)
        const btn1X = width / 2 - 160;
        const btn1Bg = this.add.rectangle(btn1X, btnY, 260, 60, 0x140a24, 0.95);
        btn1Bg.setStrokeStyle(3, 0x00f0ff);
        btn1Bg.setInteractive({ useHandCursor: true });

        const btn1Text = this.add.text(btn1X, btnY, 'PLAY AGAIN', {
            fontFamily: 'Arial Black',
            fontSize: '22px',
            color: '#00f0ff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        btn1Bg.on('pointerover', () => {
            btn1Bg.setStrokeStyle(4, 0xffe600);
            btn1Bg.setFillStyle(0x00f0ff, 1);
            btn1Text.setColor('#060713');
            btn1Text.setStroke('#ffffff', 0);
        });

        btn1Bg.on('pointerout', () => {
            btn1Bg.setStrokeStyle(3, 0x00f0ff);
            btn1Bg.setFillStyle(0x140a24, 0.95);
            btn1Text.setColor('#00f0ff');
            btn1Text.setStroke('#000000', 4);
        });

        btn1Bg.on('pointerdown', () => {
            this.scene.start('Game');
        });

        // Button 2: MAIN MENU (returns to Main Menu)
        const btn2X = width / 2 + 160;
        const btn2Bg = this.add.rectangle(btn2X, btnY, 260, 60, 0x140a24, 0.95);
        btn2Bg.setStrokeStyle(3, 0xff0055);
        btn2Bg.setInteractive({ useHandCursor: true });

        const btn2Text = this.add.text(btn2X, btnY, 'MAIN MENU', {
            fontFamily: 'Arial Black',
            fontSize: '22px',
            color: '#ff0055',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        btn2Bg.on('pointerover', () => {
            btn2Bg.setStrokeStyle(4, 0xffe600);
            btn2Bg.setFillStyle(0xff0055, 1);
            btn2Text.setColor('#ffffff');
            btn2Text.setStroke('#000000', 4);
        });

        btn2Bg.on('pointerout', () => {
            btn2Bg.setStrokeStyle(3, 0xff0055);
            btn2Bg.setFillStyle(0x140a24, 0.95);
            btn2Text.setColor('#ff0055');
            btn2Text.setStroke('#000000', 4);
        });

        btn2Bg.on('pointerdown', () => {
            this.scene.start('MainMenu');
        });
    }
}
