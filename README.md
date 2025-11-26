# Colony - Hive Mind Management Game

A browser-based colony management game where you play as the collective consciousness of a bee hive.

## Tech Stack

- **SolidJS** - Reactive UI framework with fine-grained reactivity
- **TypeScript** - Type safety and better DX
- **Vite** - Lightning-fast build tool and dev server
- **Tailwind CSS** - Utility-first styling with custom colony theme
- **solid-motionone** - Smooth animations
- **Web Audio API** - Procedural sound generation (no audio files needed!)

## Features

### Dashboard
- Real-time colony metrics (population, honey stores, health, productivity)
- Calendar system with seasons and weather
- Responsive hexagonal design theme
- Animated metric cards

### Audio System
- **Procedural Drone Ambiance** - Generated using Web Audio API
  - 6-layer oscillator system for rich, buzzing drone sound
  - Sawtooth waves for authentic bee buzz timbre
  - LFO (Low-Frequency Oscillator) for vibrato effect
  - Dynamic intensity control
  - Smooth fade in/out
- No audio files required - everything is synthesized in real-time

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Color Scheme

### Primary Colors
- **Dark Blacks** - `dark-950`, `dark-900`, `dark-800`
- **Honeycomb Golds** - `gold-500`, `gold-400`, `gold-300`
- **Warm Ambers** - `amber-500` through `amber-50`
- **Wood Tones** - `wood-700` through `wood-400`
- **Vibrant Blue** - `hive-blue-500` (accent color)

### Design Philosophy
Hexagons everywhere! The UI embraces geometric bee-inspired shapes with warm, organic colors contrasted by occasional vibrant blues.

## Future Plans

- Queen and drone production mechanics
- Swarming system
- Resource management (pollen, nectar, honey)
- Environmental challenges (weather, predators, disease)
- More procedural sounds (buzzing workers, queen calls, alarm pheromones)
- LocalStorage/IndexedDB for save states
- Turn-based or tick-based time progression

## Audio System Details

The audio engine is built entirely on the Web Audio API:

- **AudioEngine** - Manages the audio context and master gain
- **BeeDrone** - Multi-layered oscillator system that creates realistic bee ambiance
  - Base frequencies: A3, E4, A4 (musical harmony)
  - Slight detuning for "beating" effect (realistic swarm sound)
  - Lowpass filters for warmth
  - Real-time intensity adjustment

### Using the Audio System

```typescript
import { audioEngine, BeeDrone } from './audio';

// Initialize (must happen after user interaction)
await audioEngine.initialize();

// Create and start drone
const drone = new BeeDrone();
drone.start();

// Adjust intensity (0.0 to 1.0)
drone.setIntensity(0.7);

// Change base frequency
drone.setBaseFrequency(220); // A3

// Stop with fade
drone.stop(1.0); // 1 second fade
```

## Project Structure

```
colony/
├── src/
│   ├── audio/           # Web Audio API engine and generators
│   │   ├── AudioEngine.ts
│   │   ├── BeeDrone.ts
│   │   └── index.ts
│   ├── components/      # SolidJS components
│   │   ├── Dashboard.tsx
│   │   ├── Hexagon.tsx
│   │   └── MetricCard.tsx
│   ├── App.tsx
│   ├── index.tsx
│   └── index.css
├── index.html
├── tailwind.config.js
└── vite.config.ts
```

---

Built with Claude Code 🐝
