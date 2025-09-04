import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AnimaleseConfig, defaultConfig } from './animalese';
import { SavedPhrase } from './phraseManager';

interface AppState {
  // Text and generation state
  text: string;
  isGenerating: boolean;
  isLibraryLoaded: boolean;
  
  // Configuration
  config: AnimaleseConfig;
  
  // Saved phrases
  phrases: SavedPhrase[];
  
  // Actions
  setText: (text: string) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  setIsLibraryLoaded: (isLibraryLoaded: boolean) => void;
  setConfig: (config: AnimaleseConfig) => void;
  updateConfig: (key: keyof AnimaleseConfig, value: string | number | boolean) => void;
  
  // Phrase management
  addPhrase: (phrase: Omit<SavedPhrase, 'id' | 'createdAt'>) => void;
  updatePhrase: (id: string, phrase: Partial<SavedPhrase>) => void;
  deletePhrase: (id: string) => void;
  setPhrases: (phrases: SavedPhrase[]) => void;
  
  // Reset
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      text: 'Hello! This is a test of the animalese generator. How does it sound?',
      isGenerating: false,
      isLibraryLoaded: false,
      config: defaultConfig,
      phrases: [],
      
      // Actions
      setText: (text) => set({ text }),
      setIsGenerating: (isGenerating) => set({ isGenerating }),
      setIsLibraryLoaded: (isLibraryLoaded) => set({ isLibraryLoaded }),
      setConfig: (config) => set({ config }),
      updateConfig: (key, value) => set((state) => ({
        config: { ...state.config, [key]: value }
      })),
      
      // Phrase management
      addPhrase: (phrase) => {
        const newPhrase: SavedPhrase = {
          ...phrase,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          phrases: [...state.phrases, newPhrase]
        }));
      },
      
      updatePhrase: (id, updates) => set((state) => ({
        phrases: state.phrases.map(phrase => 
          phrase.id === id ? { ...phrase, ...updates } : phrase
        )
      })),
      
      deletePhrase: (id) => set((state) => ({
        phrases: state.phrases.filter(phrase => phrase.id !== id)
      })),
      
      setPhrases: (phrases) => set({ phrases }),
      
      // Reset
      reset: () => set({
        text: 'Hello! This is a test of the animalese generator. How does it sound?',
        isGenerating: false,
        isLibraryLoaded: false,
        config: defaultConfig,
        phrases: [],
      }),
    }),
    {
      name: 'animalese-storage',
      partialize: (state) => ({
        config: state.config,
        phrases: state.phrases,
        text: state.text,
      }),
    }
  )
);
