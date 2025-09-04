// Hybrid Animalese Generator
// Combines the WAV library approach for letters with individual AAC files for special characters

export interface HybridConfig {
  gender: 'male' | 'female';
  voiceType: 'voice_1' | 'voice_2' | 'voice_3' | 'voice_4';
  volume: number;
  pitchShift: number;
  pitchVariation: number;
  intonation: number;
  shortenWords: boolean;
  sampleRate: number;
  letterDuration: number;
  letterDelay: number; // Delay between letters in milliseconds
  randomizeDelay: boolean; // Add small randomization to delay for natural feel
}

export class HybridGenerator {
  private audioContext: AudioContext | null = null;
  private config: HybridConfig;
  private letterLibrary: Uint8Array | null = null;
  private currentAudioNodes: AudioBufferSourceNode[] = [];
  private isPlaying: boolean = false;
  private audioBuffers: Map<string, AudioBuffer> = new Map();

  constructor(config: HybridConfig) {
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

  // Load the letter library WAV file
  async loadLetterLibrary(): Promise<void> {
    if (this.letterLibrary) return;

    try {
      const response = await fetch('/animalese.wav');
      const arrayBuffer = await response.arrayBuffer();
      this.letterLibrary = new Uint8Array(arrayBuffer);
    } catch (error) {
      console.error('Error loading letter library:', error);
      throw error;
    }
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

  private getLetterSound(key: string): string | null {
    // Basic ASCII letters
    if (/[a-zA-Z]/.test(key)) {
      return key.toLowerCase();
    }
    
    // Special characters mapping
    const specialChars: Record<string, string> = {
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
      'Enter': 'enter',
      'Backspace': 'backspace',
      'Delete': 'backspace',
      'Tab': 'tab',
      'ArrowUp': 'arrow_up',
      'ArrowDown': 'arrow_down',
      'ArrowLeft': 'arrow_left',
      'ArrowRight': 'arrow_right',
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

  private isMoney(char: string): boolean {
    return /[$£€¥₩₱¢\u0024\u00a3\u20ac\u00a5\u20a9\u20b1\u00a2]/.test(char);
  }

  // Generate wave data for letters using the WAV library
  private generateLetterWaveData(char: string): number[] {
    if (!this.letterLibrary) {
      throw new Error('Letter library not loaded');
    }

    const data: number[] = [];
    const sampleFreq = this.config.sampleRate;
    const libraryLetterSecs = 0.15;
    const librarySamplesPerLetter = Math.floor(libraryLetterSecs * sampleFreq);
    const outputLetterSecs = this.config.letterDuration;
    const outputSamplesPerLetter = Math.floor(outputLetterSecs * sampleFreq);

    const upperChar = char.toUpperCase();
    if (upperChar >= 'A' && upperChar <= 'Z') {
      const libraryLetterStart = librarySamplesPerLetter * (upperChar.charCodeAt(0) - 'A'.charCodeAt(0));

      for (let i = 0; i < outputSamplesPerLetter; i++) {
        const sampleIndex = 44 + libraryLetterStart + Math.floor(i * (1.0 + this.config.pitchShift));
        if (sampleIndex < this.letterLibrary.length) {
          data[i] = this.letterLibrary[sampleIndex];
        } else {
          data[i] = 127;
        }
      }
    }

    return data;
  }

  // Play individual AAC file for special characters
  private async playSpecialChar(char: string): Promise<void> {
    const audioContext = await this.getAudioContext();
    
    let audioPath: string | null = null;
    let volume = 0.5;

    // Handle different character types
    if (this.isAlpha(char)) {
      const letter = this.getLetterSound(char);
      if (letter) {
        audioPath = `/audio/animalese/${this.config.gender}/${this.config.voiceType}/${letter}.aac`;
        
        // Uppercase letters have higher pitch and volume
        if (this.isUpperCase(char)) {
          volume = 0.7;
        } else {
          volume = 0.5;
        }
      }
    } else if (/[0-9]/.test(char)) {
      // Numbers use vocals
      const num = parseInt(char);
      audioPath = `/audio/vocals/${this.config.gender}/${this.config.voiceType}/${num}.aac`;
      volume = 1.0;
    } else if (char === '?') {
      // Question mark - play both special sound and "Deska" (based on background.js)
      await this.playAudio('/audio/sfx/question.aac', 0.6);
      audioPath = `/audio/animalese/${this.config.gender}/${this.config.voiceType}/Deska.aac`;
      volume = 0.6;
    } else if (char === '!') {
      // Exclamation mark - play both special sound and "Gwah" (based on background.js)
      await this.playAudio('/audio/sfx/exclamation.aac', 0.6);
      audioPath = `/audio/animalese/${this.config.gender}/${this.config.voiceType}/Gwah.aac`;
      volume = 0.6;
    } else if (char === '\n' || char === 'Enter') {
      // Enter key
      audioPath = '/audio/sfx/enter.aac';
      volume = 0.2;
    } else if (char === '\t' || char === 'Tab') {
      // Tab key
      audioPath = '/audio/sfx/tab.aac';
      volume = 0.5;
    } else if (char === '\b' || char === 'Backspace' || char === 'Delete') {
      // Backspace/Delete key
      audioPath = '/audio/sfx/backspace.aac';
      volume = 1.0;
    } else if (char === ' ' || char === 'Space') {
      // Space key - use default sound
      audioPath = '/audio/sfx/default.aac';
      volume = 0.4;
    } else if (char === '↑' || char === 'ArrowUp') {
      audioPath = '/audio/sfx/arrow_up.aac';
      volume = 0.4;
    } else if (char === '↓' || char === 'ArrowDown') {
      audioPath = '/audio/sfx/arrow_down.aac';
      volume = 0.4;
    } else if (char === '←' || char === 'ArrowLeft') {
      audioPath = '/audio/sfx/arrow_left.aac';
      volume = 0.4;
    } else if (char === '→' || char === 'ArrowRight') {
      audioPath = '/audio/sfx/arrow_right.aac';
      volume = 0.4;
    } else if (char === '~') {
      audioPath = '/audio/sfx/tilde.aac';
      volume = 0.6;
    } else if (char === '@') {
      audioPath = '/audio/sfx/at.aac';
      volume = 0.6;
    } else if (char === '#') {
      audioPath = '/audio/sfx/pound.aac';
      volume = 0.6;
    } else if (char === '$' || this.isMoney(char)) {
      audioPath = '/audio/sfx/dollar.aac';
      volume = 0.6;
    } else if (char === '%') {
      audioPath = '/audio/sfx/percent.aac';
      volume = 0.6;
    } else if (char === '^') {
      audioPath = '/audio/sfx/caret.aac';
      volume = 0.6;
    } else if (char === '&') {
      audioPath = '/audio/sfx/ampersand.aac';
      volume = 0.6;
    } else if (char === '*') {
      audioPath = '/audio/sfx/asterisk.aac';
      volume = 0.6;
    } else if (char === '(') {
      audioPath = '/audio/sfx/parenthesis_open.aac';
      volume = 0.6;
    } else if (char === ')') {
      audioPath = '/audio/sfx/parenthesis_closed.aac';
      volume = 0.6;
    } else if (char === '[') {
      audioPath = '/audio/sfx/bracket_open.aac';
      volume = 0.6;
    } else if (char === ']') {
      audioPath = '/audio/sfx/bracket_closed.aac';
      volume = 0.6;
    } else if (char === '{') {
      audioPath = '/audio/sfx/brace_open.aac';
      volume = 0.6;
    } else if (char === '}') {
      audioPath = '/audio/sfx/brace_closed.aac';
      volume = 0.6;
    } else if (char === '/') {
      audioPath = '/audio/sfx/slash_forward.aac';
      volume = 0.6;
    } else if (char === '\\') {
      audioPath = '/audio/sfx/slash_back.aac';
      volume = 0.6;
    } else {
      // Default sound for unknown characters
      audioPath = '/audio/sfx/default.aac';
      volume = 0.4;
    }

    if (audioPath) {
      await this.playAudio(audioPath, volume);
    }
  }

  private async playAudio(audioPath: string, volume: number): Promise<void> {
    const audioContext = await this.getAudioContext();
    const buffer = await this.loadAudioBuffer(audioPath);
    
    const gainNode = audioContext.createGain();
    gainNode.gain.value = volume * this.config.volume * 0.95;
    gainNode.connect(audioContext.destination);

    const source = audioContext.createBufferSource();
    source.connect(gainNode);
    source.buffer = buffer;

    // Apply pitch variations
    if (this.config.pitchShift !== 0 || this.config.pitchVariation !== 0) {
      source.detune.value = 
        (this.config.pitchShift * 100.0) + 
        ((Math.random() * 600 - 300) * this.config.pitchVariation);
    }

    // Apply intonation
    if (this.config.intonation !== 0) {
      source.playbackRate.setValueAtTime(1, audioContext.currentTime);
      source.playbackRate.exponentialRampToValueAtTime(
        1 + (this.config.intonation * 0.8),
        audioContext.currentTime + 0.4
      );
    }

    // Track the audio node for stopping
    this.currentAudioNodes.push(source);
    
    // Remove from tracking when finished
    source.onended = () => {
      const index = this.currentAudioNodes.indexOf(source);
      if (index > -1) {
        this.currentAudioNodes.splice(index, 1);
      }
    };
    
    source.start();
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
  }

  // Generate and play hybrid audio
  public async generateHybridAudio(text: string): Promise<void> {
    this.isPlaying = true;
    this.currentAudioNodes = []; // Clear previous nodes
    
    try {
      await this.loadLetterLibrary();
      
      const processedText = this.processText(text);
      
      let playedCharacters = 0;
      for (let i = 0; i < processedText.length; i++) {
        // Check if we should stop
        if (!this.isPlaying) {
          break;
        }
        
        const char = processedText[i];
        
        // Skip whitespace and control characters
        if (this.isWhitespace(char) || char === 'Control' || char === 'Shift' || char === 'CapsLock') {
          continue;
        }

        // Use WAV library for letters, AAC files for everything else
        if (this.isAlpha(char)) {
          // For letters, we could use the WAV library, but for now let's use AAC files
          // to ensure we have all the special sounds like Deska, Gwah, etc.
          await this.playSpecialChar(char);
        } else {
          // Use AAC files for special characters, numbers, etc.
          await this.playSpecialChar(char);
        }
        
        playedCharacters++;
        
        // Use configurable delay between characters (but not after the last character)
        if (this.isPlaying && this.config.letterDelay > 0) {
          let delay = this.config.letterDelay;
          
          // Add randomization if enabled (±20% variation)
          if (this.config.randomizeDelay) {
            const variation = this.config.letterDelay * 0.2; // 20% variation
            const randomOffset = (Math.random() - 0.5) * 2 * variation; // -20% to +20%
            delay = Math.max(5, this.config.letterDelay + randomOffset); // Minimum 5ms
          }
          
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    } finally {
      this.isPlaying = false;
    }
  }

  // Generate and download as WAV (simplified version)
  public async generateAndDownloadHybrid(text: string, filename: string = 'animalese.wav'): Promise<void> {
    // For now, just play the audio
    // In a full implementation, we would need to record the audio output
    await this.generateHybridAudio(text);
    console.log('Hybrid audio generation complete. Download functionality requires audio recording implementation.');
  }
}

// Default configuration
export const defaultHybridConfig: HybridConfig = {
  gender: 'female',
  voiceType: 'voice_1',
  volume: 0.8, // 80% volume
  pitchShift: 0.0,
  pitchVariation: 0.2,
  intonation: 0.5, // Default intonation
  shortenWords: false,
  sampleRate: 44100,
  letterDuration: 0.075,
  letterDelay: 30, // 30ms delay between letters (15-100ms range)
  randomizeDelay: true, // Enable randomization for natural feel
};
