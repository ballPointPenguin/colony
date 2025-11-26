import { Component, createSignal, onMount } from 'solid-js';
import { MetricCard } from './MetricCard';
import { Hexagon } from './Hexagon';

export const Dashboard: Component = () => {
  const [population, setPopulation] = createSignal(1247);
  const [weather, setWeather] = createSignal('Sunny');
  const [temperature, setTemperature] = createSignal(72);
  const [honeyStores, setHoneyStores] = createSignal(8450);
  const [season, setSeason] = createSignal('Spring');
  const [day, setDay] = createSignal(42);

  // Simulate some dynamic data
  onMount(() => {
    const interval = setInterval(() => {
      setPopulation((p) => p + Math.floor(Math.random() * 10 - 3));
      setHoneyStores((h) => Math.max(0, h + Math.floor(Math.random() * 50 - 20)));
    }, 3000);

    return () => clearInterval(interval);
  });

  return (
    <div class="min-h-screen bg-dark-950 text-amber-50">
      {/* Header */}
      <header class="border-b-2 border-gold-500/30 bg-dark-900/50 backdrop-blur-sm">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center gap-4">
            <Hexagon size="sm" variant="gold" class="flex-shrink-0" />
            <div>
              <h1 class="text-4xl font-bold text-gold-400">Colony</h1>
              <p class="text-amber-300/70 text-sm">The Hive Mind</p>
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
              <p class="text-amber-200/60 text-sm">Year 1</p>
            </div>
            <div class="text-right">
              <p class="text-lg text-amber-300">{weather()}</p>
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
            value="92%"
            subtitle="Overall wellness"
            variant="blue"
            icon="💚"
          />
          <MetricCard
            title="Productivity"
            value="High"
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

        {/* Placeholder for future features */}
        <div class="p-8 bg-dark-900/30 border-2 border-dashed border-wood-500/30 rounded-lg text-center">
          <p class="text-amber-200/50 text-lg">
            Colony management interface coming soon...
          </p>
          <p class="text-amber-300/30 text-sm mt-2">
            Queens, drones, swarming, and more
          </p>
        </div>
      </main>
    </div>
  );
};
