// Animalese Audio Generator
// Based on the animalese-typing Chrome extension logic
// Uses individual AAC audio files for each character

import { AudioDownloader } from './audioDownloader';
import { WaveGenerator, WaveConfig, defaultWaveConfig } from './waveGenerator';
import { HybridGenerator, HybridConfig, defaultHybridConfig } from './hybridGenerator';

export interface AnimaleseConfig {
  gender: 'male' | 'female';
  voiceType: 'voice_1' | 'voice_2' | 'voice_3' | 'voice_4';
  volume: number;
  pitchShift: number;
  pitchVariation: number;
  intonation: number;
  shortenWords: boolean;
  letterDelay: number; // Delay between letters in milliseconds
  randomizeDelay: boolean; // Add small randomization to delay for natural feel
}

export interface AudioSettings {
  volume: number;
  randomPitch: number;
  pitch: number;
  cutoffChannel: number;
  useProfile: boolean;
}

export class AnimaleseGenerator {
  private audioContext: AudioContext | null = null;
  private config: AnimaleseConfig;
  private audioBuffers: Map<string, AudioBuffer> = new Map();
  private waveGenerator: WaveGenerator | null = null;
  private hybridGenerator: HybridGenerator | null = null;
  private isPlaying: boolean = false;
  private currentAudioNodes: AudioBufferSourceNode[] = [];

  constructor(config: AnimaleseConfig) {
    this.config = config;
  }

  private async getAudioContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
    return this.audioContext;
  }

  private async loadAudioBuffer(audioPath: string): Promise<AudioBuffer> {
    // Check if we already have this buffer cached
    if (this.audioBuffers.has(audioPath)) {
      return this.audioBuffers.get(audioPath)!;
    }

    const audioContext = await this.getAudioContext();
    const response = await fetch(audioPath);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = await audioContext.decodeAudioData(arrayBuffer);
    
    // Cache the buffer
    this.audioBuffers.set(audioPath, buffer);
    return buffer;
  }

  private async playAudio(
    audioPath: string,
    settings: AudioSettings
  ): Promise<void> {
    const audioContext = await this.getAudioContext();
    const buffer = await this.loadAudioBuffer(audioPath);
    
    const gainNode = audioContext.createGain();
    gainNode.gain.value = settings.volume * this.config.volume * 0.95;
    gainNode.connect(audioContext.destination);

    const source = audioContext.createBufferSource();
    source.connect(gainNode);
    source.buffer = buffer;

    // Apply pitch variations
    if (settings.randomPitch !== 0 || settings.pitch !== 0 || settings.useProfile) {
      const pitchShift = settings.useProfile ? this.config.pitchShift : 0;
      const pitchVariation = settings.useProfile ? this.config.pitchVariation : 0;
      
      source.detune.value = 
        ((pitchShift + settings.pitch) * 100.0) + 
        ((Math.random() * 600 - 300) * (pitchVariation + settings.randomPitch));
    }

    // Apply intonation
    if (settings.useProfile && this.config.intonation !== 0) {
      source.playbackRate.setValueAtTime(1, audioContext.currentTime);
      source.playbackRate.exponentialRampToValueAtTime(
        1 + (this.config.intonation * 0.8),
        audioContext.currentTime + 0.4
      );
    }

    source.start();
  }

  private getLetterSound(key: string): string | null {
    // Basic ASCII letters
    if (/[a-zA-Z]/.test(key)) {
      return key.toLowerCase();
    }
    
    // Complete special characters mapping from the Chrome extension
    const specialChars: Record<string, string> = {
      // Punctuation
      '?': 'question',
      '!': 'exclamation',
      '@': 'at',
      '#': 'pound',
      '$': 'dollar',
      '%': 'percent',
      '^': 'caret',
      '&': 'ampersand',
      '*': 'asterisk',
      '(': 'parenthesis_open',
      ')': 'parenthesis_closed',
      '[': 'bracket_open',
      ']': 'bracket_closed',
      '{': 'brace_open',
      '}': 'brace_closed',
      '/': 'slash_forward',
      '\\': 'slash_back',
      '~': 'tilde',
      
      // Keyboard keys
      'Enter': 'enter',
      'Backspace': 'backspace',
      'Delete': 'backspace',
      'Tab': 'tab',
      'ArrowUp': 'arrow_up',
      'ArrowDown': 'arrow_down',
      'ArrowLeft': 'arrow_left',
      'ArrowRight': 'arrow_right',
      
      // Additional characters that might be typed
      ' ': 'default', // Space uses default sound
      '=': 'default',
      '+': 'default',
      '-': 'default',
      '_': 'default',
      '|': 'default',
      ';': 'default',
      ':': 'default',
      '"': 'default',
      "'": 'default',
      ',': 'default',
      '.': 'default',
      '<': 'default',
      '>': 'default',
    };

    return specialChars[key] || null;
  }

  private isAlpha(str: string): boolean {
    return str.length === 1 && /\p{Letter}/gu.test(str.charAt(0));
  }

  private isUpperCase(str: string): boolean {
    return str === str.toUpperCase();
  }

  private isWhitespace(str: string): boolean {
    return str.length === 1 && /\s/.test(str.charAt(0));
  }

  private isMoney(str: string): boolean {
    return str.length === 1 && /[$£€¥₩₱¢\u0024\u00a3\u20ac\u00a5\u20a9\u20b1\u00a2]/.test(str.charAt(0));
  }

  private shortenWord(str: string): string {
    if (str.length > 1) {
      return str[0] + str[str.length - 1];
    }
    return str;
  }

  private processText(text: string): string {
    if (this.config.shortenWords) {
      return text
        .replace(/[^a-z]/gi, ' ')
        .split(' ')
        .map(this.shortenWord)
        .join('');
    }
    return text;
  }

  public async generateAudio(text: string): Promise<void> {
    const processedText = this.processText(text);
    
    // Play all audio instantly without delays
    const audioPromises: Promise<void>[] = [];
    
    for (let i = 0; i < processedText.length; i++) {
      const char = processedText[i];
      
      // Skip whitespace and control characters
      if (this.isWhitespace(char) || char === 'Control' || char === 'Shift' || char === 'CapsLock') {
        continue;
      }

      let audioPath: string | null = null;
      const settings: AudioSettings = {
        volume: 0.5,
        randomPitch: 0.0,
        pitch: 0.0,
        cutoffChannel: 1,
        useProfile: true
      };

      // Handle different character types
      if (this.isAlpha(char)) {
        const letter = this.getLetterSound(char);
        if (letter) {
          audioPath = `/audio/animalese/${this.config.gender}/${this.config.voiceType}/${letter}.aac`;
          
          // Uppercase letters have higher pitch and volume
          if (this.isUpperCase(char)) {
            settings.volume = 0.7;
            settings.randomPitch = 0.15;
            settings.pitch = 1.6;
          } else {
            settings.volume = 0.5;
            settings.randomPitch = 0.0;
            settings.pitch = 0.0;
          }
        }
      } else if (/[0-9]/.test(char)) {
        // Numbers use vocals
        const num = parseInt(char);
        audioPath = `/audio/vocals/${this.config.gender}/${this.config.voiceType}/${num}.aac`;
        settings.volume = 1.0;
        settings.useProfile = false;
      } else if (char === '?') {
        // Question mark - play both special sound and "Deska"
        audioPromises.push(this.playAudio('/audio/sfx/question.aac', {
          volume: 0.6,
          randomPitch: 0.0,
          pitch: 0.0,
          cutoffChannel: 0,
          useProfile: false
        }));
        audioPath = `/audio/animalese/${this.config.gender}/${this.config.voiceType}/Deska.aac`;
        settings.volume = 0.6;
        settings.randomPitch = 0.2;
        settings.pitch = 0.0;
      } else if (char === '!') {
        // Exclamation mark - play both special sound and "Gwah"
        audioPromises.push(this.playAudio('/audio/sfx/exclamation.aac', {
          volume: 0.6,
          randomPitch: 0.0,
          pitch: 0.0,
          cutoffChannel: 0,
          useProfile: false
        }));
        audioPath = `/audio/animalese/${this.config.gender}/${this.config.voiceType}/Gwah.aac`;
        settings.volume = 0.6;
        settings.randomPitch = 0.2;
        settings.pitch = 0.0;
      } else {
        // Special characters
        const specialChar = this.getLetterSound(char);
        if (specialChar) {
          audioPath = `/audio/sfx/${specialChar}.aac`;
          settings.volume = 0.6;
          settings.useProfile = false;
        }
      }

      if (audioPath) {
        audioPromises.push(this.playAudio(audioPath, settings));
      }
    }
    
    // Play all audio simultaneously for instant generation
    await Promise.all(audioPromises);
  }

  // Initialize wave generator
  private async initWaveGenerator(): Promise<void> {
    if (!this.waveGenerator) {
      const waveConfig: WaveConfig = {
        ...defaultWaveConfig,
        shortenWords: this.config.shortenWords,
        pitch: 1.0 + this.config.pitchShift, // Convert pitch shift to pitch multiplier
      };
      
      this.waveGenerator = new WaveGenerator(waveConfig);
      await this.waveGenerator.loadLetterLibrary();
    }
  }

  // Generate and play wave audio (sequential, not stacked)
  public async generateWaveAudio(text: string): Promise<void> {
    await this.initWaveGenerator();
    this.waveGenerator!.playWav(text);
  }

  // Generate and download wave file
  public async generateAndDownloadWave(text: string, filename: string = 'animalese.wav'): Promise<void> {
    await this.initWaveGenerator();
    this.waveGenerator!.downloadWav(text, filename);
  }

  // Initialize hybrid generator
  private async initHybridGenerator(): Promise<void> {
    // Always recreate the generator to ensure config changes are applied
          const hybridConfig: HybridConfig = {
        ...defaultHybridConfig,
        gender: this.config.gender,
        voiceType: this.config.voiceType,
        volume: this.config.volume,
        pitchShift: this.config.pitchShift,
        pitchVariation: this.config.pitchVariation,
        intonation: this.config.intonation,
        shortenWords: this.config.shortenWords,
        letterDelay: this.config.letterDelay,
        randomizeDelay: this.config.randomizeDelay,
      };
    
    this.hybridGenerator = new HybridGenerator(hybridConfig);
  }

  // Generate and play hybrid audio (uses individual AAC files for all characters)
  public async generateHybridAudio(text: string): Promise<void> {
    this.isPlaying = true;
    try {
      await this.initHybridGenerator();
      await this.hybridGenerator!.generateHybridAudio(text);
    } finally {
      this.isPlaying = false;
    }
  }

  // Stop current audio playback
  public stop(): void {
    this.isPlaying = false;
    
    // Stop all current audio nodes
    this.currentAudioNodes.forEach(node => {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // Node might already be stopped
      }
    });
    this.currentAudioNodes = [];
    
    // Stop hybrid generator if it exists
    if (this.hybridGenerator) {
      this.hybridGenerator.stop();
    }
    
    // Suspend audio context
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.suspend();
    }
  }

  // Check if currently playing
  public getPlayingState(): boolean {
    return this.isPlaying;
  }

  // Generate and download hybrid audio
  public async generateAndDownloadHybrid(text: string, filename: string = 'animalese.wav'): Promise<void> {
    await this.initHybridGenerator();
    await this.hybridGenerator!.generateAndDownloadHybrid(text, filename);
  }

  // Legacy method for individual AAC files (stacked audio)
  public async generateAndDownload(text: string, filename: string = 'animalese.wav'): Promise<void> {
    const downloader = new AudioDownloader();
    
    try {
      // Start recording
      await downloader.startRecording();
      
      // Generate and play the audio instantly
      await this.generateAudio(text);
      
      // Since audio is instant, we need a small delay to capture it
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Stop recording and get the audio blob
      const audioBlob = await downloader.stopRecording();
      
      // Download the file
      downloader.downloadAudio(audioBlob, filename);
      
    } catch (error) {
      console.error('Error generating downloadable audio:', error);
      // Fallback: just play the audio without download
      await this.generateAudio(text);
    }
  }
}

// Default configuration
export const defaultConfig: AnimaleseConfig = {
  gender: 'female',
  voiceType: 'voice_1',
  volume: 0.8, // 80% volume
  pitchShift: 0.0,
  pitchVariation: 0.2,
  intonation: 0.5, // Default intonation
  shortenWords: false,
  letterDelay: 30, // 30ms delay between letters (15-100ms range)
  randomizeDelay: true, // Enable randomization for natural feel
};
