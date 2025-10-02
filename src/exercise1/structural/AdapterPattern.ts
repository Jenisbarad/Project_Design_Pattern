import { logger } from '../../utils/Logger';

// Target interface that client expects
export interface MediaPlayer {
    play(audioType: string, fileName: string): void;
}

// Adaptee interfaces - different media formats with different APIs
export interface AdvancedMediaPlayer {
    playVlc(fileName: string): void;
    playMp4(fileName: string): void;
}

export interface LegacyMediaPlayer {
    playWav(fileName: string): void;
    playAiff(fileName: string): void;
}

// Concrete Adaptee implementations
export class VlcPlayer implements AdvancedMediaPlayer {
    public playVlc(fileName: string): void {
        console.log(`🎵 Playing VLC file: ${fileName}`);
        logger.info(`VLC player: playing ${fileName}`);
    }

    public playMp4(fileName: string): void {
        console.log(`🎬 Playing MP4 file: ${fileName}`);
        logger.info(`VLC player: playing MP4 ${fileName}`);
    }
}

export class Mp3Player implements AdvancedMediaPlayer {
    public playVlc(fileName: string): void {
        // MP3 player doesn't support VLC
        console.log(`❌ MP3 Player cannot play VLC format: ${fileName}`);
        logger.warn(`MP3 player: unsupported VLC format ${fileName}`);
    }

    public playMp4(fileName: string): void {
        console.log(`🎬 Playing MP4 file with MP3 Player: ${fileName}`);
        logger.info(`MP3 player: playing MP4 ${fileName}`);
    }
}

export class WavPlayer implements LegacyMediaPlayer {
    public playWav(fileName: string): void {
        console.log(`🎼 Playing WAV file: ${fileName}`);
        logger.info(`WAV player: playing ${fileName}`);
    }

    public playAiff(fileName: string): void {
        console.log(`🎵 Playing AIFF file: ${fileName}`);
        logger.info(`WAV player: playing AIFF ${fileName}`);
    }
}

// Adapter class
export class MediaAdapter implements MediaPlayer {
    private advancedMusicPlayer: AdvancedMediaPlayer | null = null;
    private legacyMusicPlayer: LegacyMediaPlayer | null = null;

    constructor(audioType: string) {
        try {
            logger.info(`Creating media adapter for type: ${audioType}`);

            if (audioType.toLowerCase() === 'vlc' || audioType.toLowerCase() === 'mp4') {
                // For advanced formats, we could use different players
                if (audioType.toLowerCase() === 'vlc') {
                    this.advancedMusicPlayer = new VlcPlayer();
                } else if (audioType.toLowerCase() === 'mp4') {
                    this.advancedMusicPlayer = new Mp3Player(); // Using MP3 player for MP4
                }
            } else if (audioType.toLowerCase() === 'wav' || audioType.toLowerCase() === 'aiff') {
                this.legacyMusicPlayer = new WavPlayer();
            } else {
                throw new Error(`Unsupported audio type: ${audioType}`);
            }

        } catch (error) {
            logger.error(`Error creating media adapter: ${error}`);
            throw error;
        }
    }

    public play(audioType: string, fileName: string): void {
        try {
            const type = audioType.toLowerCase();

            if (type === 'vlc' && this.advancedMusicPlayer) {
                this.advancedMusicPlayer.playVlc(fileName);
            } else if (type === 'mp4' && this.advancedMusicPlayer) {
                this.advancedMusicPlayer.playMp4(fileName);
            } else if (type === 'wav' && this.legacyMusicPlayer) {
                this.legacyMusicPlayer.playWav(fileName);
            } else if (type === 'aiff' && this.legacyMusicPlayer) {
                this.legacyMusicPlayer.playAiff(fileName);
            } else {
                throw new Error(`Adapter not configured for type: ${audioType}`);
            }

        } catch (error) {
            console.log(`❌ Error playing ${audioType} file ${fileName}: ${error}`);
            logger.error(`Adapter play error: ${error}`);
        }
    }
}

// Concrete implementation of target interface
export class AudioPlayer implements MediaPlayer {
    private adapter: MediaAdapter | null = null;

    public play(audioType: string, fileName: string): void {
        try {
            const type = audioType.toLowerCase();

            // Built-in support for MP3
            if (type === 'mp3') {
                console.log(`🎵 Playing MP3 file: ${fileName}`);
                logger.info(`AudioPlayer: playing MP3 ${fileName}`);
                return;
            }

            // Use adapter for other formats
            if (['vlc', 'mp4', 'wav', 'aiff'].includes(type)) {
                console.log(`🔄 Using adapter for ${audioType.toUpperCase()} format...`);
                this.adapter = new MediaAdapter(audioType);
                this.adapter.play(audioType, fileName);
            } else {
                throw new Error(`${audioType} format not supported`);
            }

        } catch (error) {
            console.log(`❌ Cannot play ${audioType} file: ${error}`);
            logger.error(`AudioPlayer error: ${error}`);
        }
    }
}

// Enhanced Media Player with additional features
export class EnhancedAudioPlayer implements MediaPlayer {
    private player: AudioPlayer;
    private playHistory: string[] = [];
    private currentVolume: number = 50;

    constructor() {
        this.player = new AudioPlayer();
        logger.info('Enhanced Audio Player initialized');
    }

    public play(audioType: string, fileName: string): void {
        try {
            console.log(`\n🎧 Enhanced Player - Volume: ${this.currentVolume}%`);

            // Add to history
            const playEntry = `${audioType.toUpperCase()}: ${fileName}`;
            this.playHistory.push(playEntry);

            // Delegate to basic player through adapter pattern
            this.player.play(audioType, fileName);

            console.log(`   📝 Added to play history (${this.playHistory.length} total tracks)`);
            logger.info(`Track added to history: ${playEntry}`);

        } catch (error) {
            console.log(`❌ Enhanced player error: ${error}`);
            logger.error(`Enhanced player error: ${error}`);
        }
    }

    public setVolume(volume: number): void {
        if (volume < 0 || volume > 100) {
            throw new Error('Volume must be between 0 and 100');
        }
        this.currentVolume = volume;
        console.log(`🔊 Volume set to ${volume}%`);
        logger.info(`Volume changed to ${volume}%`);
    }

    public getPlayHistory(): string[] {
        return [...this.playHistory];
    }

    public showPlayHistory(): void {
        console.log('\n📚 Play History:');
        if (this.playHistory.length === 0) {
            console.log('   No tracks played yet');
        } else {
            this.playHistory.forEach((track, index) => {
                console.log(`   ${index + 1}. ${track}`);
            });
        }
    }

    public clearHistory(): void {
        this.playHistory = [];
        console.log('🗑️ Play history cleared');
        logger.info('Play history cleared');
    }
}

// Demo function
export function demonstrateAdapterPattern(): void {
    console.log('\n🎵 === ADAPTER PATTERN DEMO: Media Player ===');

    try {
        // Test basic audio player
        console.log('\n🎯 Testing Basic Audio Player:');
        const basicPlayer = new AudioPlayer();

        // Test built-in MP3 support
        basicPlayer.play('mp3', 'song.mp3');

        // Test adapter functionality for different formats
        basicPlayer.play('vlc', 'movie.vlc');
        basicPlayer.play('mp4', 'video.mp4');
        basicPlayer.play('wav', 'audio.wav');
        basicPlayer.play('aiff', 'sound.aiff');

        // Test unsupported format
        basicPlayer.play('flac', 'music.flac');

        console.log('\n🎯 Testing Enhanced Audio Player:');
        const enhancedPlayer = new EnhancedAudioPlayer();

        // Set volume
        enhancedPlayer.setVolume(75);

        // Play various formats
        enhancedPlayer.play('mp3', 'favorite_song.mp3');
        enhancedPlayer.play('vlc', 'documentary.vlc');
        enhancedPlayer.play('wav', 'notification.wav');
        enhancedPlayer.play('mp4', 'tutorial.mp4');
        enhancedPlayer.play('aiff', 'podcast.aiff');

        // Show play history
        enhancedPlayer.showPlayHistory();

        // Test volume control
        console.log('\n🔊 Testing volume control:');
        enhancedPlayer.setVolume(25);
        enhancedPlayer.play('mp3', 'quiet_song.mp3');

        try {
            enhancedPlayer.setVolume(150); // Should throw error
        } catch (error) {
            console.log(`❌ Volume error (expected): ${error}`);
        }

        // Clear history
        console.log('\n🧹 Clearing history...');
        enhancedPlayer.clearHistory();
        enhancedPlayer.showPlayHistory();

        console.log('\n✅ Adapter Pattern demonstration completed successfully!');

    } catch (error) {
        logger.error(`Error in Adapter Pattern demo: ${error}`);
        console.error('❌ Error occurred during Adapter Pattern demonstration');
    }
}