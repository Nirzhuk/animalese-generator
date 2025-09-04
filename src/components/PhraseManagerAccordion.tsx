'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { PhraseManager, SavedPhrase } from '@/lib/phraseManager';
import { AnimaleseConfig } from '@/lib/animalese';
import { useAppStore } from '@/lib/store';

interface PhraseManagerAccordionProps {
  currentText: string;
  currentConfig: AnimaleseConfig;
  onLoadPhrase: (phrase: SavedPhrase) => void;
}

export default function PhraseManagerAccordion({ 
  currentText, 
  currentConfig, 
  onLoadPhrase 
}: PhraseManagerAccordionProps) {
  const { phrases, setPhrases, deletePhrase } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [phraseName, setPhraseName] = useState('');
  const [editingPhrase, setEditingPhrase] = useState<SavedPhrase | null>(null);
  const [deletePhraseId, setDeletePhraseId] = useState<string | null>(null);
  const [showClearAllDialog, setShowClearAllDialog] = useState(false);
  const [importResult, setImportResult] = useState<{ success: boolean; message: string } | null>(null);

  const loadPhrases = useCallback(() => {
    setPhrases(PhraseManager.getAllPhrases());
  }, [setPhrases]);

  // Load phrases from localStorage
  useEffect(() => {
    // Initialize default phrases if none exist
    PhraseManager.initializeDefaultPhrases();
    loadPhrases();
  }, [loadPhrases]);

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

  const confirmDeletePhrase = () => {
    if (deletePhraseId) {
      deletePhrase(deletePhraseId);
      setDeletePhraseId(null);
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
        setImportResult({ success: true, message: 'Phrases imported successfully!' });
      } else {
        setImportResult({ success: false, message: 'Error importing phrases. Please check the file format.' });
      }
    };
    reader.readAsText(file);
  };

  const confirmClearAllPhrases = () => {
    setPhrases([]);
    setShowClearAllDialog(false);
  };

  const filteredPhrases = searchQuery 
    ? PhraseManager.searchPhrases(searchQuery)
    : phrases;

  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="phrases">
        <AccordionTrigger className="text-lg font-semibold">
          Saved Phrases ({phrases.length})
        </AccordionTrigger>
        <AccordionContent>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Save Current Phrase */}
            <div className="flex gap-2">
              <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
                <DialogTrigger asChild>
                  <Button 
                    disabled={!currentText.trim()}
                    className="flex-1"
                  >
                    Save Current Phrase
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {editingPhrase ? 'Edit Phrase' : 'Save Phrase'}
                    </DialogTitle>
                    <DialogDescription>
                      {editingPhrase ? 'Update the phrase name and settings.' : 'Give your phrase a name to save it.'}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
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
                  </div>
                </DialogContent>
              </Dialog>
              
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
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="flex gap-2"
              >
                <AlertDialog open={showClearAllDialog} onOpenChange={setShowClearAllDialog}>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                    >
                      Clear All Phrases
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All Phrases</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete ALL saved phrases? This action cannot be undone and will permanently remove all {phrases.length} saved phrases.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={confirmClearAllPhrases} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Clear All
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </motion.div>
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
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-muted-foreground text-sm text-center py-4"
                >
                  {searchQuery ? 'No phrases found matching your search.' : 'No saved phrases yet.'}
                </motion.p>
              ) : (
                filteredPhrases.map((phrase, index) => (
                  <motion.div
                    key={phrase.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                    className="flex items-center gap-2 p-4 border rounded hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">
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
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDeletePhraseId(phrase.id)}
                          >
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Phrase</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete &ldquo;{phrase.name || 'Untitled Phrase'}&rdquo;? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setDeletePhraseId(null)}>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={confirmDeletePhrase} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </AccordionContent>
      </AccordionItem>
      
      {/* Import Result Dialog */}
      <Dialog open={!!importResult} onOpenChange={() => setImportResult(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className={importResult?.success ? 'text-green-600' : 'text-red-600'}>
              {importResult?.success ? 'Import Successful' : 'Import Failed'}
            </DialogTitle>
            <DialogDescription>
              {importResult?.message}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <Button onClick={() => setImportResult(null)}>
              OK
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Accordion>
  );
}
