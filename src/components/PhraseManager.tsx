'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PhraseManager, SavedPhrase } from '@/lib/phraseManager';
import { AnimaleseConfig } from '@/lib/animalese';

interface PhraseManagerProps {
  currentText: string;
  currentConfig: AnimaleseConfig;
  onLoadPhrase: (phrase: SavedPhrase) => void;
}

export default function PhraseManagerComponent({ 
  currentText, 
  currentConfig, 
  onLoadPhrase 
}: PhraseManagerProps) {
  const [phrases, setPhrases] = useState<SavedPhrase[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [phraseName, setPhraseName] = useState('');
  const [editingPhrase, setEditingPhrase] = useState<SavedPhrase | null>(null);

  // Load phrases from localStorage
  useEffect(() => {
    // Initialize default phrases if none exist
    PhraseManager.initializeDefaultPhrases();
    loadPhrases();
  }, []);

  const loadPhrases = () => {
    setPhrases(PhraseManager.getAllPhrases());
  };

  const handleSavePhrase = () => {
    if (!currentText.trim()) return;

    const phraseData = {
      text: currentText,
      config: currentConfig,
      name: phraseName.trim() || undefined,
    };

    if (editingPhrase) {
      // Update existing phrase
      PhraseManager.updatePhrase(editingPhrase.id, phraseData);
    } else {
      // Save new phrase
      PhraseManager.savePhrase(phraseData);
    }

    setPhraseName('');
    setShowSaveDialog(false);
    setEditingPhrase(null);
    loadPhrases();
  };

  const handleLoadPhrase = (phrase: SavedPhrase) => {
    onLoadPhrase(phrase);
  };

  const handleDeletePhrase = (id: string) => {
    if (confirm('Are you sure you want to delete this phrase?')) {
      PhraseManager.deletePhrase(id);
      loadPhrases();
    }
  };

  const handleEditPhrase = (phrase: SavedPhrase) => {
    setEditingPhrase(phrase);
    setPhraseName(phrase.name || '');
    setShowSaveDialog(true);
  };

  const handleExportPhrases = () => {
    PhraseManager.downloadPhrases();
  };

  const handleImportPhrases = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (PhraseManager.importPhrases(content)) {
        loadPhrases();
        alert('Phrases imported successfully!');
      } else {
        alert('Error importing phrases. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllPhrases = () => {
    if (confirm('Are you sure you want to delete ALL saved phrases? This cannot be undone.')) {
      PhraseManager.clearAllPhrases();
      loadPhrases();
    }
  };

  const filteredPhrases = searchQuery 
    ? PhraseManager.searchPhrases(searchQuery)
    : phrases;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Saved Phrases</CardTitle>
        <CardDescription>
          Save and manage your favorite animalese phrases
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Save Current Phrase */}
        <div className="flex gap-2">
          <Button 
            onClick={() => setShowSaveDialog(true)}
            disabled={!currentText.trim()}
            className="flex-1"
          >
            Save Current Phrase
          </Button>
          <Button 
            onClick={handleExportPhrases}
            variant="outline"
            disabled={phrases.length === 0}
          >
            Export
          </Button>
          <label className="cursor-pointer">
            <Button variant="outline" asChild>
              <span>Import</span>
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={handleImportPhrases}
              className="hidden"
            />
          </label>
        </div>

        {/* Management Actions */}
        {phrases.length > 0 && (
          <div className="flex gap-2">
            <Button 
              onClick={handleClearAllPhrases}
              variant="destructive"
              size="sm"
              className="flex-1"
            >
              Clear All Phrases
            </Button>
          </div>
        )}

        {/* Search */}
        <Input
          placeholder="Search phrases..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {/* Phrases List */}
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {filteredPhrases.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">
              {searchQuery ? 'No phrases found matching your search.' : 'No saved phrases yet.'}
            </p>
          ) : (
            filteredPhrases.map((phrase) => (
              <div key={phrase.id} className="flex items-center gap-2 p-2 border rounded">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {phrase.name || 'Untitled Phrase'}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {phrase.text}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {phrase.config.gender} • {phrase.config.voiceType} • {new Date(phrase.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleLoadPhrase(phrase)}
                  >
                    Load
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditPhrase(phrase)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeletePhrase(phrase.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Save Dialog */}
        {showSaveDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>
                  {editingPhrase ? 'Edit Phrase' : 'Save Phrase'}
                </CardTitle>
                <CardDescription>
                  {editingPhrase ? 'Update the phrase name and settings.' : 'Give your phrase a name to save it.'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Phrase name (optional)"
                  value={phraseName}
                  onChange={(e) => setPhraseName(e.target.value)}
                />
                <div className="text-sm text-muted-foreground">
                  <p><strong>Text:</strong> {currentText}</p>
                  <p><strong>Voice:</strong> {currentConfig.gender} • {currentConfig.voiceType}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSavePhrase} className="flex-1">
                    {editingPhrase ? 'Update' : 'Save'}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowSaveDialog(false);
                      setEditingPhrase(null);
                      setPhraseName('');
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
