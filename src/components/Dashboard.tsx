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
  const [workers, setWorkers] = createSignal(989);
  const [drones, setDrones] = createSignal(10);
  const [queens, setQueens] = createSignal(1);
  const [honeyStores, setHoneyStores] = createSignal(5000);
  const [health, setHealth] = createSignal(85);
  const [productivity, setProductivity] = createSignal(70);
  const [morale, setMorale] = createSignal(75);
  const [swarmReadiness, setSwarmReadiness] = createSignal(0);
  const [canSwarm, setCanSwarm] = createSignal(false);
  const [targetDroneRatio, setTargetDroneRatio] = createSignal(0.02);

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

  // Handle swarm action
  const handleSwarm = () => {
    if (simulation.canSwarm()) {
      simulation.swarm();
    }
  };

  // Handle drone ratio change
  const handleDroneRatioChange = (ratio: number) => {
    setTargetDroneRatio(ratio);
    simulation.setTargetDroneRatio(ratio);
  };

  // Start simulation and subscribe to updates
  onMount(() => {
    // Subscribe to colony state changes
    const unsubscribeColony = simulation.subscribe((colonyState) => {
      setPopulation(colonyState.population);
      setWorkers(colonyState.populationBreakdown.workers);
      setDrones(colonyState.populationBreakdown.drones);
      setQueens(colonyState.populationBreakdown.queens);
      setHoneyStores(colonyState.honeyStores);
      setHealth(colonyState.health);
      setProductivity(colonyState.productivity);
      setMorale(colonyState.morale);
      setSwarmReadiness(colonyState.swarmReadiness);
      setCanSwarm(simulation.canSwarm());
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
            subtitle={`${workers().toLocaleString()} workers · ${drones()} drones · ${queens()} queen${queens() !== 1 ? 's' : ''}`}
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

        {/* Swarm Control Panel */}
        <div class="mb-8 p-6 bg-dark-900/50 border-2 border-gold-500/30 rounded-lg">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            {/* Swarm Readiness */}
            <div class="flex-1">
              <h3 class="text-lg font-bold text-gold-400 mb-2">Swarm Readiness</h3>
              <div class="flex items-center gap-4">
                <div class="flex-1 bg-dark-800 rounded-full h-4 overflow-hidden">
                  <div
                    class={`h-full transition-all duration-500 ${
                      swarmReadiness() >= 80
                        ? 'bg-gradient-to-r from-gold-500 to-amber-400'
                        : 'bg-wood-500'
                    }`}
                    style={{ width: `${Math.round(swarmReadiness())}%` }}
                  />
                </div>
                <span class="text-amber-300 font-bold w-16 text-right">
                  {Math.round(swarmReadiness())}%
                </span>
              </div>
              <p class="text-amber-200/50 text-xs mt-1">
                {swarmReadiness() < 30 && 'Colony needs to grow stronger'}
                {swarmReadiness() >= 30 && swarmReadiness() < 60 && 'Building toward swarm conditions'}
                {swarmReadiness() >= 60 && swarmReadiness() < 80 && 'Nearly ready to swarm'}
                {swarmReadiness() >= 80 && 'Colony is ready to swarm!'}
              </p>
            </div>

            {/* Swarm Button */}
            <button
              onClick={handleSwarm}
              disabled={!canSwarm()}
              class={`
                px-6 py-3 rounded-lg font-bold text-lg transition-all
                ${
                  canSwarm()
                    ? 'bg-gradient-to-r from-gold-500 to-amber-400 text-dark-950 hover:from-gold-400 hover:to-amber-300 shadow-lg shadow-gold-500/30 animate-pulse'
                    : 'bg-dark-800 text-amber-200/30 cursor-not-allowed'
                }
              `}
            >
              {canSwarm() ? '🐝 Swarm!' : '🐝 Swarm'}
            </button>
          </div>

          {/* Drone Ratio Control */}
          <div class="mt-4 pt-4 border-t border-wood-500/30">
            <div class="flex items-center gap-4">
              <label class="text-amber-300 text-sm font-semibold whitespace-nowrap">
                Target Drone Ratio:
              </label>
              <input
                type="range"
                min="0"
                max="0.10"
                step="0.01"
                value={targetDroneRatio()}
                onInput={(e) => handleDroneRatioChange(parseFloat(e.currentTarget.value))}
                class="flex-1 accent-gold-500"
              />
              <span class="text-amber-400 font-bold w-12 text-right">
                {Math.round(targetDroneRatio() * 100)}%
              </span>
            </div>
            <p class="text-amber-200/50 text-xs mt-1">
              Drones are male bees. Higher ratios may help with mating but reduce workforce.
            </p>
          </div>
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
