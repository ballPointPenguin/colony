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

## Autonomous Simulation

Colony features a fully autonomous simulation engine that runs without player intervention:

### Time System
- **Time Scale**: 1 real-time hour = 1 colony year (365 days)
- **Update Rate**: Every real second = ~0.1 colony days (~2.4 colony hours)
- **Seasons**: Spring, Summer, Fall, Winter with distinct characteristics

### Weather & Climate
- Modeled after **Moab, Utah** high desert climate
- Dynamic weather patterns (Clear, Cloudy, Rainy, Thunderstorms, Snow, Windy)
- Temperature ranges by season:
  - Spring: 50-75°F
  - Summer: 85-105°F (extreme heat)
  - Fall: 55-80°F
  - Winter: 20-45°F (freezing temps)
- Low humidity, minimal precipitation (~9 inches/year)
- Weather affects foraging and colony health

### Colony Dynamics
- **Population**: Grows in spring/summer, declines in winter
  - Spring: Rapid growth (queen laying heavily)
  - Summer: Slower growth (heat stress)
  - Fall: Stabilization then decline
  - Winter: Population decline (no new brood)
- **Honey Production**: Dependent on favorable weather and season
  - Produced during spring/summer/fall when conditions allow
  - Consumed daily based on population
- **Health**: Affected by food stores, weather stress, overcrowding
- **Productivity**: Foraging efficiency varies by season and weather
- **Morale**: Composite metric of overall colony wellbeing

### Future Plans

- Player interventions and decision points
- Queen and drone production mechanics
- Swarming system
- More granular resource management (pollen, nectar, wax)
- Environmental challenges (predators, disease, parasites)
- More procedural sounds (buzzing workers, queen calls, alarm pheromones)
- LocalStorage/IndexedDB for save states
- Seasonal event system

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
│   ├── audio/              # Web Audio API engine and generators
│   │   ├── AudioEngine.ts
│   │   ├── BeeDrone.ts
│   │   └── index.ts
│   ├── simulation/         # Autonomous simulation engine
│   │   ├── TimeManager.ts      # Calendar and time progression
│   │   ├── WeatherSystem.ts    # Moab climate model
│   │   ├── SimulationEngine.ts # Colony dynamics
│   │   └── index.ts
│   ├── components/         # SolidJS components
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
