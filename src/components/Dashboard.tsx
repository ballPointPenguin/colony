import { Component, createSignal, onMount, onCleanup } from 'solid-js';
import { MetricCard } from './MetricCard';
import { Hexagon } from './Hexagon';
import { audioEngine, BeeDrone } from '../audio';
import { SimulationEngine } from '../simulation';

export const Dashboard: Component = () => {
  // Create simulation engine
  const simulation = new SimulationEngine({
    startPopulation: 1000,
    startHoney: 5000,
  });

  // Simulation state signals
  const [population, setPopulation] = createSignal(1000);
  const [honeyStores, setHoneyStores] = createSignal(5000);
  const [health, setHealth] = createSignal(85);
  const [productivity, setProductivity] = createSignal(70);
  const [morale, setMorale] = createSignal(75);

  // Time state signals
  const [season, setSeason] = createSignal('Spring');
  const [day, setDay] = createSignal(60);
  const [year, setYear] = createSignal(1);

  // Weather state signals
  const [weatherCondition, setWeatherCondition] = createSignal('Clear');
  const [weatherEmoji, setWeatherEmoji] = createSignal('☀️');
  const [temperature, setTemperature] = createSignal(65);

  // Audio state
  const [audioInitialized, setAudioInitialized] = createSignal(false);
  const [droneActive, setDroneActive] = createSignal(false);
  const [droneIntensity, setDroneIntensity] = createSignal(0.7);
  let beeDrone: BeeDrone | null = null;

  // Initialize audio on first user interaction
  const initializeAudio = async () => {
    if (!audioInitialized()) {
      await audioEngine.initialize();
      await audioEngine.resume();
      beeDrone = new BeeDrone();
      setAudioInitialized(true);
    }
  };

  // Toggle drone ambiance
  const toggleDrone = async () => {
    await initializeAudio();

    if (droneActive()) {
      beeDrone?.stop(0.5);
      setDroneActive(false);
    } else {
      beeDrone?.start();
      beeDrone?.setIntensity(droneIntensity());
      setDroneActive(true);
    }
  };

  // Update drone intensity
  const updateIntensity = (value: number) => {
    setDroneIntensity(value);
    if (droneActive()) {
      beeDrone?.setIntensity(value);
    }
  };

  // Start simulation and subscribe to updates
  onMount(() => {
    // Subscribe to colony state changes
    const unsubscribeColony = simulation.subscribe((colonyState) => {
      setPopulation(colonyState.population);
      setHoneyStores(colonyState.honeyStores);
      setHealth(colonyState.health);
      setProductivity(colonyState.productivity);
      setMorale(colonyState.morale);
    });

    // Update time and weather every second
    const interval = setInterval(() => {
      const timeState = simulation.getTimeState();
      const weatherState = simulation.getWeatherState();

      setSeason(timeState.season);
      setDay(timeState.day);
      setYear(timeState.year);

      setWeatherCondition(weatherState.condition);
      setWeatherEmoji(simulation.getWeatherEmoji());
      setTemperature(weatherState.temperature);
    }, 1000);

    // Start the simulation
    simulation.start();

    return () => {
      clearInterval(interval);
      unsubscribeColony();
      simulation.stop();
    };
  });

  // Cleanup audio on unmount
  onCleanup(() => {
    if (droneActive()) {
      beeDrone?.stop(0.1);
    }
  });

  return (
    <div class="min-h-screen bg-dark-950 text-amber-50">
      {/* Header */}
      <header class="border-b-2 border-gold-500/30 bg-dark-900/50 backdrop-blur-sm">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <Hexagon size="sm" variant="gold" class="flex-shrink-0" />
              <div>
                <h1 class="text-4xl font-bold text-gold-400">Colony</h1>
                <p class="text-amber-300/70 text-sm">The Hive Mind</p>
              </div>
            </div>

            {/* Audio Controls */}
            <div class="flex items-center gap-4">
              <div class="flex flex-col gap-2">
                <button
                  onClick={toggleDrone}
                  class={`
                    px-4 py-2 rounded-lg font-semibold transition-all
                    ${
                      droneActive()
                        ? 'bg-hive-blue-500 text-white hover:bg-hive-blue-400'
                        : 'bg-wood-600 text-amber-100 hover:bg-wood-500'
                    }
                  `}
                >
                  {droneActive() ? '🔊 Drone Active' : '🔇 Activate Drone'}
                </button>
                {droneActive() && (
                  <div class="flex items-center gap-2">
                    <label class="text-xs text-amber-300/70">Intensity:</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={droneIntensity()}
                      onInput={(e) => updateIntensity(parseFloat(e.currentTarget.value))}
                      class="w-24 accent-gold-500"
                    />
                    <span class="text-xs text-amber-400 w-8">
                      {Math.round(droneIntensity() * 100)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main class="container mx-auto px-4 py-8">
        {/* Calendar & Season Bar */}
        <div class="mb-8 p-6 bg-dark-900/50 border-2 border-amber-400/30 rounded-lg">
          <div class="flex justify-between items-center">
            <div>
              <h2 class="text-2xl font-bold text-amber-400">
                {season()} - Day {day()}
              </h2>
              <p class="text-amber-200/60 text-sm">Year {year()}</p>
            </div>
            <div class="text-right">
              <p class="text-4xl mb-1">{weatherEmoji()}</p>
              <p class="text-lg text-amber-300">{weatherCondition()}</p>
              <p class="text-3xl font-bold text-gold-400">{temperature()}°F</p>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Population"
            value={population().toLocaleString()}
            subtitle="Worker bees"
            variant="amber"
            icon="🐝"
          />
          <MetricCard
            title="Honey Stores"
            value={`${(honeyStores() / 1000).toFixed(1)}k`}
            subtitle="Units stored"
            variant="gold"
            icon="🍯"
          />
          <MetricCard
            title="Hive Health"
            value={`${Math.round(health())}%`}
            subtitle="Overall wellness"
            variant="blue"
            icon="💚"
          />
          <MetricCard
            title="Productivity"
            value={`${Math.round(productivity())}%`}
            subtitle="Foraging efficiency"
            variant="wood"
            icon="⚡"
          />
        </div>

        {/* Hexagon Pattern Decoration */}
        <div class="flex justify-center gap-4 mb-8 opacity-30">
          <Hexagon size="sm" variant="gold" />
          <Hexagon size="md" variant="amber" />
          <Hexagon size="sm" variant="wood" />
          <Hexagon size="md" variant="gold" />
          <Hexagon size="sm" variant="amber" />
        </div>

        {/* Simulation Info */}
        <div class="p-8 bg-dark-900/30 border-2 border-wood-500/30 rounded-lg">
          <h3 class="text-xl font-bold text-gold-400 mb-4">Autonomous Simulation Active</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p class="text-amber-200/70 mb-2">
                <strong class="text-amber-300">Time Scale:</strong> 1 real hour = 1 colony year
              </p>
              <p class="text-amber-200/70 mb-2">
                <strong class="text-amber-300">Location:</strong> Moab, Utah climate model
              </p>
              <p class="text-amber-200/70">
                <strong class="text-amber-300">Morale:</strong> {Math.round(morale())}%
              </p>
            </div>
            <div class="text-amber-300/50 text-xs">
              <p class="mb-2">
                Watch the colony evolve autonomously through seasons. Population grows in spring,
                productivity peaks in summer, stores are built for winter survival.
              </p>
              <p>
                Weather patterns affect foraging. Temperature extremes stress the hive.
                Manage resources or watch nature take its course.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
