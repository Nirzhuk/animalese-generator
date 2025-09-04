// Phrase Manager for saving and loading animalese phrases
// Uses localStorage to persist saved phrases

export interface SavedPhrase {
  id: string;
  text: string;
  config: {
    gender: 'male' | 'female';
    voiceType: 'voice_1' | 'voice_2' | 'voice_3' | 'voice_4';
    volume: number;
    pitchShift: number;
    pitchVariation: number;
    intonation: number;
    shortenWords: boolean;
    letterDelay?: number; // Optional for backward compatibility
    randomizeDelay?: boolean; // Optional for backward compatibility
  };
  createdAt: string;
  name?: string;
}

export class PhraseManager {
  private static readonly STORAGE_KEY = 'animalese_saved_phrases';

  // Save a phrase to localStorage
  static savePhrase(phrase: Omit<SavedPhrase, 'id' | 'createdAt'>): SavedPhrase {
    const savedPhrases = this.getAllPhrases();
    
    const newPhrase: SavedPhrase = {
      ...phrase,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    };

    savedPhrases.push(newPhrase);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(savedPhrases));
    
    return newPhrase;
  }

  // Get all saved phrases
  static getAllPhrases(): SavedPhrase[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading saved phrases:', error);
      return [];
    }
  }

  // Get a phrase by ID
  static getPhrase(id: string): SavedPhrase | null {
    const phrases = this.getAllPhrases();
    return phrases.find(phrase => phrase.id === id) || null;
  }

  // Update a phrase
  static updatePhrase(id: string, updates: Partial<SavedPhrase>): boolean {
    const phrases = this.getAllPhrases();
    const index = phrases.findIndex(phrase => phrase.id === id);
    
    if (index === -1) return false;
    
    phrases[index] = { ...phrases[index], ...updates };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(phrases));
    return true;
  }

  // Delete a phrase
  static deletePhrase(id: string): boolean {
    const phrases = this.getAllPhrases();
    const filteredPhrases = phrases.filter(phrase => phrase.id !== id);
    
    if (filteredPhrases.length === phrases.length) return false;
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredPhrases));
    return true;
  }

  // Clear all saved phrases
  static clearAllPhrases(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  // Initialize with default phrases if none exist
  static initializeDefaultPhrases(): void {
    const existingPhrases = this.getAllPhrases();
    if (existingPhrases.length > 0) return;

    const defaultPhrases: Omit<SavedPhrase, 'id' | 'createdAt'>[] = [
      {
        text: 'Hello! Welcome to my island!',
        config: {
          gender: 'female',
          voiceType: 'voice_1',
          volume: 0.5,
          pitchShift: 0.0,
          pitchVariation: 0.2,
          intonation: 0.0,
          shortenWords: false,
        },
        name: 'Welcome Message',
      },
      {
        text: 'What can I do for you today?',
        config: {
          gender: 'male',
          voiceType: 'voice_2',
          volume: 0.6,
          pitchShift: 0.1,
          pitchVariation: 0.3,
          intonation: 0.1,
          shortenWords: false,
        },
        name: 'Shop Greeting',
      },
      {
        text: 'Thank you for visiting!',
        config: {
          gender: 'female',
          voiceType: 'voice_3',
          volume: 0.7,
          pitchShift: -0.1,
          pitchVariation: 0.2,
          intonation: 0.2,
          shortenWords: false,
        },
        name: 'Thank You',
      },
      {
        text: 'Have a great day!',
        config: {
          gender: 'male',
          voiceType: 'voice_4',
          volume: 0.5,
          pitchShift: 0.2,
          pitchVariation: 0.4,
          intonation: 0.0,
          shortenWords: false,
        },
        name: 'Goodbye',
      },
    ];

    defaultPhrases.forEach(phrase => {
      this.savePhrase(phrase);
    });
  }

  // Export all phrases as JSON
  static exportPhrases(): string {
    const phrases = this.getAllPhrases();
    return JSON.stringify(phrases, null, 2);
  }

  // Import phrases from JSON
  static importPhrases(jsonData: string): boolean {
    try {
      const phrases = JSON.parse(jsonData);
      if (!Array.isArray(phrases)) return false;
      
      // Validate phrase structure
      for (const phrase of phrases) {
        if (!phrase.id || !phrase.text || !phrase.config || !phrase.createdAt) {
          return false;
        }
      }
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(phrases));
      return true;
    } catch (error) {
      console.error('Error importing phrases:', error);
      return false;
    }
  }

  // Download phrases as JSON file
  static downloadPhrases(filename: string = 'animalese_phrases.json'): void {
    const jsonData = this.exportPhrases();
    const blob = new Blob([jsonData], { type: 'application/json' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Generate a unique ID
  private static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Get phrases count
  static getPhrasesCount(): number {
    return this.getAllPhrases().length;
  }

  // Search phrases by text
  static searchPhrases(query: string): SavedPhrase[] {
    const phrases = this.getAllPhrases();
    const lowercaseQuery = query.toLowerCase();
    
    return phrases.filter(phrase => 
      phrase.text.toLowerCase().includes(lowercaseQuery) ||
      (phrase.name && phrase.name.toLowerCase().includes(lowercaseQuery))
    );
  }
}
