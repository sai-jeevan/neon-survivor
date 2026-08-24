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

        this.cameras.main.setBackgroundColor(0x070714);

        this.background = this.add.image(width / 2, height / 2, 'background');
        this.background.setAlpha(0.25);

        // Ambient floating particle particles
        for (let i = 0; i < 25; i++) {
            const px = Math.random() * width;
            const py = Math.random() * height;
            const size = Math.random() * 3 + 1;
            const color = Math.random() > 0.5 ? 0x00ffff : 0xff00ff;
            const p = this.add.circle(px, py, size, color, Math.random() * 0.5 + 0.2);

            this.tweens.add({
                targets: p,
                y: py - (Math.random() * 80 + 40),
                alpha: { from: p.alpha, to: 0 },
                duration: Math.random() * 3000 + 2000,
                repeat: -1,
                yoyo: true
            });
        }

        // Game Title Header
        this.title = this.add.text(width / 2, 160, 'NEON SURVIVOR', {
            fontFamily: 'Arial Black',
            fontSize: '56px',
            color: '#00ffff',
            stroke: '#000000',
            strokeThickness: 10,
            align: 'center'
        }).setOrigin(0.5);

        // Subtitle
        this.subtitle = this.add.text(width / 2, 218, 'CYBERPUNK SURVIVAL ARENA', {
            fontFamily: 'Arial Black',
            fontSize: '18px',
            color: '#ff00ff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Persistent High Score Display
        const highScore = parseInt(localStorage.getItem('neon_survivor_highscore') || '0', 10);
        this.highScoreText = this.add.text(width / 2, 260, `🏆 BEST SCORE: ${highScore}`, {
            fontFamily: 'Arial Black',
            fontSize: '22px',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 5,
            align: 'center'
        }).setOrigin(0.5);

        // Main Logo Image
        this.logo = this.add.image(width / 2, 360, 'logo');
        this.logo.setScale(0.8);

        // Controls Instruction Card
        const ctrlBg = this.add.rectangle(width / 2, 455, 360, 36, 0x12122c, 0.8);
        ctrlBg.setStrokeStyle(1, 0x00ffff, 0.5);

        this.controlsText = this.add.text(width / 2, 455, '[ WASD / ARROWS ] TO MOVE', {
            fontFamily: 'Arial Black',
            fontSize: '14px',
            color: '#00ff88',
            align: 'center'
        }).setOrigin(0.5);

        // Prominent START GAME Button
        const btnX = width / 2;
        const btnY = 540;
        const btnWidth = 280;
        const btnHeight = 64;

        const btnBg = this.add.rectangle(btnX, btnY, btnWidth, btnHeight, 0x12122c, 0.95);
        btnBg.setStrokeStyle(3, 0x00ffff);
        btnBg.setInteractive({ useHandCursor: true });

        const btnText = this.add.text(btnX, btnY, 'START GAME', {
            fontFamily: 'Arial Black',
            fontSize: '26px',
            color: '#00ffff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // Subtle pulsing scale tween on button border
        this.tweens.add({
            targets: btnBg,
            scaleX: 1.02,
            scaleY: 1.02,
            duration: 1000,
            repeat: -1,
            yoyo: true,
            ease: 'Sine.easeInOut'
        });

        // Interactive Hover & Click Effects
        btnBg.on('pointerover', () => {
            btnBg.setStrokeStyle(4, 0xffff00);
            btnBg.setFillStyle(0x00ffff, 1);
            btnText.setColor('#000000');
            btnText.setStroke('#ffffff', 0);
        });

        btnBg.on('pointerout', () => {
            btnBg.setStrokeStyle(3, 0x00ffff);
            btnBg.setFillStyle(0x12122c, 0.95);
            btnText.setColor('#00ffff');
            btnText.setStroke('#000000', 4);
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
