'use client';

import { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Play, Square, Download, Loader2, Save, Shuffle } from 'lucide-react';
import { AnimaleseGenerator, AnimaleseConfig } from '@/lib/animalese';
import { SavedPhrase } from '@/lib/phraseManager';
import { useAppStore } from '@/lib/store';
import PhraseManagerAccordion from './PhraseManagerAccordion';
import KeyboardSoundController from './KeyboardSoundController';

export default function AnimaleseGeneratorComponent() {
  const { 
    text, 
    isGenerating, 
    config, 
    isLibraryLoaded, 
    setText, 
    setIsGenerating, 
    setConfig, 
    setIsLibraryLoaded,
    updateConfig,
    addPhrase
  } = useAppStore();
  
  const generatorRef = useRef<AnimaleseGenerator | null>(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [phraseName, setPhraseName] = useState('');

  // Load RIFFWAVE library
  useEffect(() => {
    const script = document.createElement('script');
    script.src = '/riffwave.js';
    script.onload = () => {
      setIsLibraryLoaded(true);
    };
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [setIsLibraryLoaded]);

  const handleConfigChange = (key: keyof AnimaleseConfig, value: string | number | boolean) => {
    updateConfig(key, value);
  };

  const handleGenerate = async () => {
    if (!text.trim() || !isLibraryLoaded) return;
    
    setIsGenerating(true);
    try {
      if (!generatorRef.current) {
        generatorRef.current = new AnimaleseGenerator(config);
      } else {
        // Update config if it changed
        generatorRef.current = new AnimaleseGenerator(config);
      }
      
      // Use hybrid generator for proper sequential audio with all special characters
      await generatorRef.current.generateHybridAudio(text);
    } catch (error) {
      console.error('Error generating audio:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStop = () => {
    generatorRef.current?.stop();
    setIsGenerating(false);
  };

  const handleDownload = async () => {
    if (!text.trim() || !isLibraryLoaded) return;
    
    setIsGenerating(true);
    try {
      if (!generatorRef.current) {
        generatorRef.current = new AnimaleseGenerator(config);
      }
      
      // Use hybrid generator for proper WAV file generation
      await generatorRef.current.generateAndDownloadHybrid(text, 'animalese.wav');
    } catch (error) {
      console.error('Error downloading audio:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLoadPhrase = (phrase: SavedPhrase) => {
    setText(phrase.text);
    setConfig({
      ...phrase.config,
      letterDelay: phrase.config.letterDelay || 30, // Default to 30ms if not present
      randomizeDelay: phrase.config.randomizeDelay ?? true, // Default to true if not present
    });
  };

  const handleAddToText = (additionalText: string) => {
    setText(text + additionalText);
  };

  const handleRandomizeConfig = () => {
    const randomConfig: AnimaleseConfig = {
      gender: Math.random() > 0.5 ? 'male' : 'female',
      voiceType: ['voice_1', 'voice_2', 'voice_3', 'voice_4'][Math.floor(Math.random() * 4)] as 'voice_1' | 'voice_2' | 'voice_3' | 'voice_4',
      volume: Math.round((0.3 + Math.random() * 0.5) * 10) / 10, // 0.3 to 0.8
      pitchShift: Math.round((Math.random() * 4 - 2) * 10) / 10, // -2 to 2
      pitchVariation: Math.round(Math.random() * 10) / 10, // 0 to 1
      intonation: Math.round((Math.random() * 2 - 1) * 10) / 10, // -1 to 1
      shortenWords: Math.random() > 0.5,
      letterDelay: Math.round((15 + Math.random() * 85) / 5) * 5, // 15 to 100, in steps of 5
      randomizeDelay: Math.random() > 0.3, // 70% chance to be true
    };
    
    setConfig(randomConfig);
  };

  const handleSavePhrase = () => {
    if (!text.trim()) return;

    const phraseData = {
      text: text,
      config: config,
      name: phraseName.trim() || undefined,
    };

    addPhrase(phraseData);
    setPhraseName('');
    setShowSaveDialog(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-2">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold">Animalese Generator</h1>
        <p className="text-muted-foreground">
          Generate Animal Crossing-style speech from text
        </p>
      </div>

      {/* Text Input - Full Width */}
      <Card className="sticky top-0 z-10">
        <CardHeader>
          <CardTitle>Text Input</CardTitle>
          <CardDescription>
            Enter any text to convert to animalese speech. Supports all characters including letters, numbers, punctuation, and special symbols with proper sequential audio.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your text here..."
            rows={6}
            className="resize-none w-full"
          />
          <div className="flex gap-2">
            <Button 
              onClick={handleGenerate} 
              disabled={isGenerating || !text.trim() || !isLibraryLoaded}
              className="flex-1"
            >
              {!isLibraryLoaded ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              {!isLibraryLoaded ? 'Loading...' : isGenerating ? 'Playing...' : 'Play Audio'}
            </Button>
            <Button 
              onClick={handleStop} 
              disabled={!isGenerating}
              variant="destructive"
              className="px-4"
            >
              <Square className="h-4 w-4 mr-2" />
              Stop
            </Button>
            <Button 
              onClick={handleDownload} 
              disabled={isGenerating || !text.trim() || !isLibraryLoaded}
              variant="outline"
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              Download WAV
            </Button>
            <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
              <DialogTrigger asChild>
                <Button 
                  disabled={!text.trim()}
                  variant="outline"
                  className="px-4"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Save Phrase</DialogTitle>
                  <DialogDescription>
                    Give your phrase a name to save it.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Phrase name (optional)"
                    value={phraseName}
                    onChange={(e) => setPhraseName(e.target.value)}
                  />
                  <div className="text-sm text-muted-foreground">
                    <p><strong>Text:</strong> {text}</p>
                    <p><strong>Voice:</strong> {config.gender} • {config.voiceType}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleSavePhrase} className="flex-1">
                      Save
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setShowSaveDialog(false);
                        setPhraseName('');
                      }}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Phrase Manager Accordion */}
      <PhraseManagerAccordion
        currentText={text}
        currentConfig={config}
        onLoadPhrase={handleLoadPhrase}
      />

      {/* Second Row */}
      
        {/* Voice Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Voice Settings</CardTitle>
            <CardDescription className="flex items-center justify-between gap-2">
            <p>Customize the voice characteristics</p>
                         <Button
                onClick={handleRandomizeConfig}
                variant="outline"
                className="px-6"
              >
                <Shuffle className="h-4 w-4 mr-2" />
                Randomize Voice
              </Button>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
          <div className="flex gap-2">
            {/* Gender Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Gender</label>
              <Select 
                value={config.gender} 
                onValueChange={(value: 'male' | 'female') => handleConfigChange('gender', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Voice Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Voice Type</label>
              <Select 
                value={config.voiceType} 
                onValueChange={(value: 'voice_1' | 'voice_2' | 'voice_3' | 'voice_4') => 
                  handleConfigChange('voiceType', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="voice_1">Voice 1</SelectItem>
                  <SelectItem value="voice_2">Voice 2</SelectItem>
                  <SelectItem value="voice_3">Voice 3</SelectItem>
                  <SelectItem value="voice_4">Voice 4</SelectItem>
                </SelectContent>
              </Select>
            </div>
</div>
            

            {/* Volume */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Volume: {Math.round(config.volume * 100)}%
              </label>
              <Slider
                value={[config.volume]}
                onValueChange={([value]) => handleConfigChange('volume', value)}
                max={1}
                min={0}
                step={0.1}
                className="w-full"
              />
            </div>

            {/* Pitch Shift */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Pitch Shift: {config.pitchShift.toFixed(1)}
              </label>
              <Slider
                value={[config.pitchShift]}
                onValueChange={([value]) => handleConfigChange('pitchShift', value)}
                max={2}
                min={-2}
                step={0.1}
                className="w-full"
              />
            </div>

            {/* Pitch Variation */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Pitch Variation: {config.pitchVariation.toFixed(1)}
              </label>
              <Slider
                value={[config.pitchVariation]}
                onValueChange={([value]) => handleConfigChange('pitchVariation', value)}
                max={1}
                min={0}
                step={0.1}
                className="w-full"
              />
            </div>

            {/* Intonation */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Intonation: {config.intonation.toFixed(1)}
              </label>
              <Slider
                value={[config.intonation]}
                onValueChange={([value]) => handleConfigChange('intonation', value)}
                max={1}
                min={-1}
                step={0.1}
                className="w-full"
              />
            </div>

            {/* Letter Delay */}
            <div>
              <label className="text-sm font-medium">Letter Delay: {config.letterDelay}ms</label>
              <Slider
                value={[config.letterDelay]}
                onValueChange={(value) => handleConfigChange('letterDelay', value[0])}
                min={15}
                max={100}
                step={5}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Delay between letters for better understanding (15-100ms)
              </p>
            </div>

            {/* Randomize Delay */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="randomizeDelay"
                checked={config.randomizeDelay}
                onChange={(e) => handleConfigChange('randomizeDelay', e.target.checked)}
                className="rounded"
              />
              <label htmlFor="randomizeDelay" className="text-sm font-medium">
                Randomize delay (±20%) for natural feel
              </label>
            </div>

            {/* Shorten Words */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="shortenWords"
                checked={config.shortenWords}
                onChange={(e) => handleConfigChange('shortenWords', e.target.checked)}
                className="rounded"
              />
              <label htmlFor="shortenWords" className="text-sm font-medium">
                Shorten words (first + last letter)
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Keyboard Sound Controller */}
        <KeyboardSoundController
          config={config}
          onAddToText={handleAddToText}
        />
      

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>About Animalese</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Animalese is the gibberish language spoken by characters in the Animal Crossing series. 
            This generator creates proper sequential speech using individual AAC audio files for each 
            character. Supports all keyboard characters including letters, numbers, punctuation, and 
            special symbols like ? and ! with their unique sounds (Deska, Gwah, etc.). Each character 
            is played in sequence with proper timing, creating the authentic &ldquo;animalese&rdquo; effect.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
