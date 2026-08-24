import { Scene } from 'phaser';

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        this.add.image(640, 360, 'background').setAlpha(0.3);

        // Progress bar outline
        this.add.rectangle(640, 360, 468, 32).setStrokeStyle(2, 0x00ffff);

        // Progress bar fill
        const bar = this.add.rectangle(640 - 230, 360, 4, 26, 0x00ff88);

        this.load.on('progress', (progress: number) => {
            bar.width = 4 + (460 * progress);
        });
    }

    preload ()
    {
        this.load.setPath('assets');
        this.load.image('logo', 'logo.png');
    }

    create ()
    {
        this.scene.start('MainMenu');
    }
}
