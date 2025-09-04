'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, Download, Loader2 } from 'lucide-react';
import { AnimaleseConfig } from '@/lib/animalese';
import { HybridGenerator } from '@/lib/hybridGenerator';

interface KeyboardSoundControllerProps {
  config: AnimaleseConfig;
  onAddToText: (text: string) => void;
}

export default function KeyboardSoundController({ config, onAddToText }: KeyboardSoundControllerProps) {
  const [isPlaying, setIsPlaying] = useState<string | null>(null);

  // Initialize generator
  const initGenerator = async () => {
    // Always recreate the generator to ensure config changes are applied
    const hybridConfig = {
      gender: config.gender,
      voiceType: config.voiceType,
      volume: config.volume,
      pitchShift: config.pitchShift,
      pitchVariation: config.pitchVariation,
      intonation: config.intonation,
      shortenWords: config.shortenWords,
      sampleRate: 44100,
      letterDuration: 0.075,
      letterDelay: config.letterDelay,
      randomizeDelay: config.randomizeDelay,
    };
    
    return new HybridGenerator(hybridConfig);
  };

  const playSound = async (soundType: string, text: string) => {
    setIsPlaying(soundType);
    try {
      const gen = await initGenerator();
      await gen.generateHybridAudio(text);
    } catch (error) {
      console.error('Error playing sound:', error);
    } finally {
      setIsPlaying(null);
    }
  };

  const downloadSound = async (soundType: string, text: string) => {
    try {
      const gen = await initGenerator();
      const filename = `animalese_${soundType.toLowerCase()}.wav`;
      await gen.generateAndDownloadHybrid(text, filename);
    } catch (error) {
      console.error('Error downloading sound:', error);
    }
  };

  const addToText = (text: string) => {
    onAddToText(text);
  };

  const keyboardSounds = [
    // Navigation Keys
    {
      category: 'Navigation',
      sounds: [
        { key: 'Enter', text: '\n', label: 'Enter' },
        { key: 'Tab', text: '\t', label: 'Tab' },
        { key: 'Backspace', text: '\b', label: 'Backspace' },
        { key: 'Delete', text: '\u007F', label: 'Delete' },
        { key: 'Space', text: ' ', label: 'Space' },
      ]
    },
    // Arrow Keys
    {
      category: 'Arrows',
      sounds: [
        { key: 'ArrowUp', text: '↑', label: '↑ Up' },
        { key: 'ArrowDown', text: '↓', label: '↓ Down' },
        { key: 'ArrowLeft', text: '←', label: '← Left' },
        { key: 'ArrowRight', text: '→', label: '→ Right' },
      ]
    },
    // Special Characters
    {
      category: 'Special',
      sounds: [
        { key: 'Question', text: '?', label: '?' },
        { key: 'Exclamation', text: '!', label: '!' },
        { key: 'At', text: '@', label: '@' },
        { key: 'Pound', text: '#', label: '#' },
        { key: 'Dollar', text: '$', label: '$' },
        { key: 'Percent', text: '%', label: '%' },
        { key: 'Caret', text: '^', label: '^' },
        { key: 'Ampersand', text: '&', label: '&' },
        { key: 'Asterisk', text: '*', label: '*' },
        { key: 'Tilde', text: '~', label: '~' },
      ]
    },
    // Brackets
    {
      category: 'Brackets',
      sounds: [
        { key: 'ParenOpen', text: '(', label: '(' },
        { key: 'ParenClose', text: ')', label: ')' },
        { key: 'BracketOpen', text: '[', label: '[' },
        { key: 'BracketClose', text: ']', label: ']' },
        { key: 'BraceOpen', text: '{', label: '{' },
        { key: 'BraceClose', text: '}', label: '}' },
      ]
    },
    // Slashes
    {
      category: 'Slashes',
      sounds: [
        { key: 'SlashForward', text: '/', label: '/' },
        { key: 'SlashBack', text: '\\', label: '\\' },
      ]
    },
    // Numbers
    {
      category: 'Numbers',
      sounds: [
        { key: '0', text: '0', label: '0' },
        { key: '1', text: '1', label: '1' },
        { key: '2', text: '2', label: '2' },
        { key: '3', text: '3', label: '3' },
        { key: '4', text: '4', label: '4' },
        { key: '5', text: '5', label: '5' },
        { key: '6', text: '6', label: '6' },
        { key: '7', text: '7', label: '7' },
        { key: '8', text: '8', label: '8' },
        { key: '9', text: '9', label: '9' },
      ]
    },
    // Letters (sample)
    {
      category: 'Letters',
      sounds: [
        { key: 'A', text: 'A', label: 'A' },
        { key: 'B', text: 'B', label: 'B' },
        { key: 'C', text: 'C', label: 'C' },
        { key: 'D', text: 'D', label: 'D' },
        { key: 'E', text: 'E', label: 'E' },
        { key: 'F', text: 'F', label: 'F' },
        { key: 'G', text: 'G', label: 'G' },
        { key: 'H', text: 'H', label: 'H' },
        { key: 'I', text: 'I', label: 'I' },
        { key: 'J', text: 'J', label: 'J' },
        { key: 'K', text: 'K', label: 'K' },
        { key: 'L', text: 'L', label: 'L' },
        { key: 'M', text: 'M', label: 'M' },
        { key: 'N', text: 'N', label: 'N' },
        { key: 'O', text: 'O', label: 'O' },
        { key: 'P', text: 'P', label: 'P' },
        { key: 'Q', text: 'Q', label: 'Q' },
        { key: 'R', text: 'R', label: 'R' },
        { key: 'S', text: 'S', label: 'S' },
        { key: 'T', text: 'T', label: 'T' },
        { key: 'U', text: 'U', label: 'U' },
        { key: 'V', text: 'V', label: 'V' },
        { key: 'W', text: 'W', label: 'W' },
        { key: 'X', text: 'X', label: 'X' },
        { key: 'Y', text: 'Y', label: 'Y' },
        { key: 'Z', text: 'Z', label: 'Z' },
      ]
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Keyboard Sounds</CardTitle>
        <CardDescription>
          Play individual keyboard sounds and add them to your text
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {keyboardSounds.map((category) => (
          <div key={category.category} className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">
              {category.category}
            </h4>
            <div className="grid grid-cols-5 gap-1">
              {category.sounds.map((sound) => (
                <div key={sound.key} className="flex flex-col gap-1">
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => playSound(sound.key, sound.text)}
                      disabled={isPlaying === sound.key}
                      className="h-6 text-xs flex-1"
                    >
                      {isPlaying === sound.key ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Play className="h-3 w-3" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadSound(sound.key, sound.text)}
                      className="h-6 text-xs px-2"
                    >
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => addToText(sound.text)}
                    className="h-6 text-xs p-1"
                  >
                    {sound.label}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {/* Quick Actions */}
        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium text-muted-foreground mb-2">
            Quick Actions
          </h4>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => playSound('enter', '\n')}
              disabled={isPlaying === 'enter'}
            >
              {isPlaying === 'enter' ? (
                <Loader2 className="h-3 w-3 animate-spin mr-1" />
              ) : (
                <Play className="h-3 w-3 mr-1" />
              )}
              Enter
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => playSound('backspace', '\b')}
              disabled={isPlaying === 'backspace'}
            >
              {isPlaying === 'backspace' ? (
                <Loader2 className="h-3 w-3 animate-spin mr-1" />
              ) : (
                <Play className="h-3 w-3 mr-1" />
              )}
              Backspace
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => playSound('tab', '\t')}
              disabled={isPlaying === 'tab'}
            >
              {isPlaying === 'tab' ? (
                <Loader2 className="h-3 w-3 animate-spin mr-1" />
              ) : (
                <Play className="h-3 w-3 mr-1" />
              )}
              Tab
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
