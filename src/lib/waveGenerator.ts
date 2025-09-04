// Wave Generator for Animalese
// Based on the downloader approach using a single WAV file library

declare global {
  interface Window {
    RIFFWAVE: {
      new (): {
        header: {
          sampleRate: number;
          numChannels: number;
        };
        Make: (data: number[]) => void;
        dataURI: string;
      };
    };
  }
}

export interface WaveConfig {
  shortenWords: boolean;
  pitch: number;
  sampleRate: number;
  letterDuration: number;
}

export class WaveGenerator {
  private letterLibrary: Uint8Array | null = null;
  private config: WaveConfig;

  constructor(config: WaveConfig) {
    this.config = config;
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

  // Generate wave data for the text
  generateWaveData(text: string): number[] {
    if (!this.letterLibrary) {
      throw new Error('Letter library not loaded');
    }

    const processedText = this.processText(text);
    const data: number[] = [];

    const sampleFreq = this.config.sampleRate;
    const libraryLetterSecs = 0.15;
    const librarySamplesPerLetter = Math.floor(libraryLetterSecs * sampleFreq);
    const outputLetterSecs = this.config.letterDuration;
    const outputSamplesPerLetter = Math.floor(outputLetterSecs * sampleFreq);

    for (let cIndex = 0; cIndex < processedText.length; cIndex++) {
      const char = processedText[cIndex].toUpperCase();
      
      if (char >= 'A' && char <= 'Z') {
        const libraryLetterStart = librarySamplesPerLetter * (char.charCodeAt(0) - 'A'.charCodeAt(0));

        for (let i = 0; i < outputSamplesPerLetter; i++) {
          const sampleIndex = 44 + libraryLetterStart + Math.floor(i * this.config.pitch);
          if (sampleIndex < this.letterLibrary.length) {
            data[cIndex * outputSamplesPerLetter + i] = this.letterLibrary[sampleIndex];
          } else {
            data[cIndex * outputSamplesPerLetter + i] = 127;
          }
        }
      } else if (char === '?') {
        // Question mark - play "Deska" sound (index 26 in the library, after Z)
        // For now, let's use a different approach - use the 'D' sound
        const libraryLetterStart = librarySamplesPerLetter * 3; // D is index 3

        for (let i = 0; i < outputSamplesPerLetter; i++) {
          const sampleIndex = 44 + libraryLetterStart + Math.floor(i * this.config.pitch);
          if (sampleIndex < this.letterLibrary.length) {
            data[cIndex * outputSamplesPerLetter + i] = this.letterLibrary[sampleIndex];
          } else {
            data[cIndex * outputSamplesPerLetter + i] = 127;
          }
        }
      } else if (char === '!') {
        // Exclamation mark - play "Gwah" sound (index 26 in the library, after Z)
        // For now, let's use the 'G' sound
        const libraryLetterStart = librarySamplesPerLetter * 6; // G is index 6

        for (let i = 0; i < outputSamplesPerLetter; i++) {
          const sampleIndex = 44 + libraryLetterStart + Math.floor(i * this.config.pitch);
          if (sampleIndex < this.letterLibrary.length) {
            data[cIndex * outputSamplesPerLetter + i] = this.letterLibrary[sampleIndex];
          } else {
            data[cIndex * outputSamplesPerLetter + i] = 127;
          }
        }
      } else if (char >= '0' && char <= '9') {
        // Numbers - use vocal sounds (they're stored after the letters in the library)
        // Numbers 0-9 are typically stored at indices 26-35 (after A-Z)
        const numberIndex = parseInt(char);
        const libraryLetterStart = librarySamplesPerLetter * (26 + numberIndex);

        for (let i = 0; i < outputSamplesPerLetter; i++) {
          const sampleIndex = 44 + libraryLetterStart + Math.floor(i * this.config.pitch);
          if (sampleIndex < this.letterLibrary.length) {
            data[cIndex * outputSamplesPerLetter + i] = this.letterLibrary[sampleIndex];
          } else {
            data[cIndex * outputSamplesPerLetter + i] = 127;
          }
        }
      } else {
        // Non-pronounceable character or space - add silence
        for (let i = 0; i < outputSamplesPerLetter; i++) {
          data[cIndex * outputSamplesPerLetter + i] = 127;
        }
      }
    }

    return data;
  }

  // Generate a WAV file from the wave data
  generateWavFile(text: string): string {
    if (!window.RIFFWAVE) {
      throw new Error('RIFFWAVE library not loaded');
    }

    const waveData = this.generateWaveData(text);
    const wave = new window.RIFFWAVE();
    wave.header.sampleRate = this.config.sampleRate;
    wave.header.numChannels = 1;
    wave.Make(waveData);

    return wave.dataURI;
  }

  // Convert data URI to blob for download
  dataURItoBlob(dataURI: string): Blob {
    const byteString = atob(dataURI.split(',')[1]);
    const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
    
    const ia = new Uint8Array(byteString.length);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }

    return new Blob([ia], { type: mimeString });
  }

  // Download the generated WAV file
  downloadWav(text: string, filename: string = 'animalese.wav'): void {
    const dataURI = this.generateWavFile(text);
    const blob = this.dataURItoBlob(dataURI);
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Play the generated WAV file
  playWav(text: string): void {
    const dataURI = this.generateWavFile(text);
    const audio = new Audio();
    audio.src = dataURI;
    audio.play();
  }
}

// Default configuration
export const defaultWaveConfig: WaveConfig = {
  shortenWords: false,
  pitch: 1.0,
  sampleRate: 44100,
  letterDuration: 0.075,
};
