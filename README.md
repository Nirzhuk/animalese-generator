# Animalese Generator

A Next.js application that generates Animal Crossing-style speech (animalese) from text using the original audio assets from the animalese-typing Chrome extension.

## Features

- **Text-to-Animalese Conversion**: Convert any text into authentic Animal Crossing speech
- **Individual Audio Files**: Uses original AAC audio files from the Chrome extension
- **Voice Customization**:
  - Male/Female voice selection
  - 4 different voice types for each gender
  - Adjustable volume, pitch shift, pitch variation, and intonation
  - Word shortening option (first + last letter only)
- **Real-time Audio Playback**: Play generated audio immediately
- **Audio Download**: Download generated audio as WAV files
- **Modern UI**: Built with Next.js, TypeScript, and shadcn/ui

## How It Works

The application uses the same audio generation logic as the animalese-typing Chrome extension:

1. **Character Mapping**: Each character (letters, numbers, punctuation) maps to specific AAC audio files
2. **Audio Processing**: Uses Web Audio API to play individual files with pitch variations
3. **Timing**: Adds realistic delays between characters for natural speech rhythm
4. **Pitch Control**: Applies different pitch settings based on character type (uppercase letters get higher pitch)

## Audio Assets

The application uses audio files from the `animalese-typing-chrome` extension:
- **Animalese**: Individual character sounds (`/audio/animalese/{gender}/{voice_type}/{character}.aac`)
- **Vocals**: Number sounds (`/audio/vocals/{gender}/{voice_type}/{number}.aac`)
- **SFX**: Special character sounds (`/audio/sfx/{character}.aac`)

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Start the development server:
   ```bash
   pnpm dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. Enter text in the textarea
2. Adjust voice settings:
   - Select gender (male/female)
   - Choose voice type (1-4)
   - Adjust volume, pitch shift, pitch variation, and intonation
   - Toggle word shortening
3. Click "Play Audio" to hear the generated animalese
4. Click "Download WAV" to save the audio as a file

## Technical Details

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **Audio**: Web Audio API for playback and recording
- **Package Manager**: pnpm

## File Structure

```
src/
├── app/
│   └── page.tsx                 # Main page
├── components/
│   └── AnimaleseGenerator.tsx   # Main UI component
└── lib/
    ├── animalese.ts             # Core audio generation logic
    └── audioDownloader.ts       # Audio recording and download utility

public/
└── audio/                       # Audio assets from Chrome extension
    ├── animalese/
    ├── vocals/
    └── sfx/
```

## Browser Compatibility

- Modern browsers with Web Audio API support
- Chrome, Firefox, Safari, Edge (latest versions)
- Requires user interaction to start audio context

## Credits

- **Wave Generator**: Based on the concept from [animalese.js](https://github.com/Acedio/animalese.js) by Acedio
- **Audio Assets & Management**: Audio files and audio processing logic adapted from [animalese-typing](https://github.com/joshxviii/animalese-typing) by joshxviii

## License

This project uses audio assets from the animalese-typing Chrome extension. Please respect the original licensing terms for the audio files.