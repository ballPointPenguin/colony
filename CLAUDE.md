# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Colony is a browser-based bee hive management game where the player acts as the collective consciousness of a colony. It features an autonomous simulation engine that runs continuously, with time progression, weather systems, and colony dynamics all happening without player intervention.

## Development Commands

```bash
# Start development server (long-running - requires Ctrl+C to stop)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Architecture

### Autonomous Simulation System

The game runs on a three-layer simulation architecture:

1. **TimeManager** (`src/simulation/TimeManager.ts`)
   - Handles time progression: 1 real-time hour = 1 colony year (365 days)
   - Each real second = ~0.1 colony days (~2.4 colony hours)
   - Manages seasons (Spring, Summer, Fall, Winter) with boundaries
   - Uses observer pattern to notify subscribers of time changes

2. **WeatherSystem** (`src/simulation/WeatherSystem.ts`)
   - Models Moab, Utah high desert climate
   - Generates weather patterns appropriate to season and temperature
   - Determines favorable conditions for bee activity
   - Weather types: Clear, Cloudy, Rainy, Thunderstorms, Snow, Windy

3. **SimulationEngine** (`src/simulation/SimulationEngine.ts`)
   - Central orchestrator that coordinates time and weather
   - Updates colony state every tick (every real second)
   - Manages: population (workers/drones/queens), honey stores, health, productivity, morale, swarm readiness
   - Uses observer pattern to broadcast state changes to UI

**Key Pattern**: All three simulation classes use a pub/sub (observer) pattern where components subscribe to updates rather than polling state. This allows the simulation to run autonomously while the UI reactively updates.

### Audio System

Built entirely on Web Audio API with no audio files:

- **AudioEngine** (`src/audio/AudioEngine.ts`) - Manages AudioContext lifecycle
- **BeeDrone** (`src/audio/BeeDrone.ts`) - 6-layer oscillator system that generates realistic bee ambiance using sawtooth waves, detuning, LFO vibrato, and lowpass filters

Audio must be initialized after a user interaction (browser requirement).

### SolidJS Reactive UI

- **Fine-grained reactivity**: Uses SolidJS signals and effects, not virtual DOM
- **Dashboard** (`src/components/Dashboard.tsx`) - Main interface that subscribes to simulation updates
- **Component pattern**: Components use `createEffect()` to subscribe to simulation state changes and update local signals

### Styling

- **Tailwind CSS** with custom bee-themed color palette
- **Custom colors**: `dark-*`, `gold-*`, `amber-*`, `wood-*`, `hive-blue-*`
- **Hexagon theme**: Custom clip-path utilities for hexagonal shapes
- **Configuration**: `tailwind.config.js` defines the entire design system

## Key Architectural Patterns

### Observer Pattern for Simulation

The simulation engine doesn't directly update the UI. Instead:

```typescript
// Simulation class provides subscribe method
simulationEngine.subscribe((state) => {
  // Update UI state
});

// Returns unsubscribe function for cleanup
return () => unsubscribe();
```

Components use SolidJS `onCleanup()` to properly unsubscribe.

### Time-Driven Updates

Everything flows from TimeManager ticks:
```
TimeManager.tick()
  → notifies SimulationEngine
    → updates WeatherSystem
      → recalculates colony dynamics
        → notifies UI subscribers
```

### Simulation Constants

Located in `SimulationEngine.ts`:
- `BASE_DAILY_CONSUMPTION`: Honey used per 100 bees per day
- `BASE_DAILY_PRODUCTION`: Honey produced per 100 bees when conditions are favorable
- `POPULATION_GROWTH_RATE`: Population change rate in optimal conditions
- Population cap: 60,000 bees
- Honey storage cap: 50,000 units

When modifying colony dynamics, adjust these constants rather than hardcoding values throughout update methods.

## TypeScript Configuration

- **Strict mode enabled**: All type checking rules enforced
- **JSX**: `"preserve"` mode with `"jsxImportSource": "solid-js"`
- **Module resolution**: `"bundler"` mode for Vite compatibility
- **No emit**: Vite handles all compilation

## Audio Initialization Gotcha

The Web Audio API requires user interaction before creating an AudioContext. The project initializes audio after user clicks to start the game. If adding new audio features, ensure AudioEngine is initialized before creating sound generators.

## State Management Pattern

This project does NOT use a centralized state management library. Instead:
- Simulation state lives in `SimulationEngine`
- UI components subscribe to simulation updates
- Local UI state uses SolidJS signals (`createSignal`)
- Shared UI state can use SolidJS Context API if needed

## Adding New Simulation Features

When adding new colony mechanics:

1. Add state property to `ColonyState` interface in `SimulationEngine.ts`
2. Initialize the property in constructor
3. Create an `updateX()` method following the existing pattern
4. Call the update method from the main `update()` loop
5. Consider seasonal effects, weather effects, and interactions with existing metrics
6. Update the Dashboard component to display the new metric

## Weather and Climate

The WeatherSystem models a **high desert climate** (Moab, Utah):
- Low humidity, minimal precipitation (~9 inches/year)
- Extreme temperature swings by season
- Summer heat stress (85-105°F)
- Winter cold (20-45°F)

When adding weather-dependent features, use `weatherSystem.isFavorableForBees()` to check conditions.

## Population Types and Swarming

### Population Breakdown

The colony tracks three bee types in `PopulationBreakdown`:

- **Workers**: Female bees that do all the work (90-99% of colony). Growth/decline varies by season.
- **Drones**: Male bees (0-5%). Only raised in spring/summer, expelled in fall, absent in winter. Player can adjust target ratio (0-10%) via `setTargetDroneRatio()`.
- **Queens**: Usually 1. Essential for brood production. Leaves with swarm.

### Swarming Mechanic

Swarming is a player-triggered action that becomes available when conditions are met:

**Swarm Readiness Factors** (calculated in `updateSwarmReadiness()`):
- Season: Spring or early summer only (30% weight)
- Population: 20,000+ workers for full factor (35% weight)
- Honey stores: 3,000+ units for full factor (20% weight)
- Health: 70%+ for full factor (15% weight)

**Swarm Availability** (`canSwarm()`):
- Swarm readiness >= 80%
- At least 1 queen present
- At least 5,000 workers

**Swarm Effects** (`swarm()`):
- 50% of workers leave with the old queen
- 30% of drones leave
- 25% of honey taken
- Queen count decreases by 1
- Productivity temporarily reduced by 40%
- Swarm readiness resets to 0

### Adding New Bee Types or Behaviors

When modifying population mechanics:
1. Update `PopulationBreakdown` interface if adding new types
2. Modify `updatePopulation()` to handle the new type's lifecycle
3. Consider seasonal effects (drones are seasonal)
4. Update swarm mechanics if the new type should participate
5. Update Dashboard UI to display the new breakdown
