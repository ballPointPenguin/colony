/**
 * Colony Simulation Engine
 * Manages autonomous colony dynamics based on time and weather
 */

import { TimeManager, type TimeState, type Season } from './TimeManager';
import { WeatherSystem, type WeatherState } from './WeatherSystem';

export interface ColonyState {
  population: number;
  honeyStores: number;
  health: number;        // 0-100%
  productivity: number;  // 0-100%
  morale: number;        // 0-100%
}

interface SimulationConfig {
  startPopulation?: number;
  startHoney?: number;
}

export class SimulationEngine {
  private timeManager: TimeManager;
  private weatherSystem: WeatherSystem;
  private colonyState: ColonyState;
  private subscribers: Set<(state: ColonyState) => void> = new Set();

  // Colony parameters
  private readonly BASE_DAILY_CONSUMPTION = 5; // Honey consumed per day per 100 bees
  private readonly BASE_DAILY_PRODUCTION = 8;  // Honey produced per day per 100 bees (when favorable)
  private readonly POPULATION_GROWTH_RATE = 0.02; // 2% per day in optimal conditions
  private readonly POPULATION_DEATH_RATE = 0.01;  // 1% per day baseline

  constructor(config: SimulationConfig = {}) {
    this.timeManager = new TimeManager();
    this.weatherSystem = new WeatherSystem();

    this.colonyState = {
      population: config.startPopulation || 1000,
      honeyStores: config.startHoney || 5000,
      health: 85,
      productivity: 70,
      morale: 75,
    };

    // Subscribe to time updates
    this.timeManager.subscribe((timeState) => {
      this.update(timeState);
    });
  }

  /**
   * Start the simulation
   */
  start(): void {
    this.timeManager.start();
    console.log('🐝 Colony simulation started');
  }

  /**
   * Stop the simulation
   */
  stop(): void {
    this.timeManager.stop();
    console.log('🐝 Colony simulation stopped');
  }

  /**
   * Main update loop - called every simulation tick
   */
  private update(timeState: TimeState): void {
    // Update weather
    this.weatherSystem.update(timeState);
    const weather = this.weatherSystem.getWeather();

    // Update colony dynamics
    this.updatePopulation(timeState, weather);
    this.updateHoneyStores(timeState, weather);
    this.updateHealth(timeState, weather);
    this.updateProductivity(timeState, weather);
    this.updateMorale(timeState, weather);

    // Notify subscribers
    this.notifySubscribers();
  }

  /**
   * Update population based on season and conditions
   */
  private updatePopulation(timeState: TimeState, weather: WeatherState): void {
    const { season } = timeState;
    let growthRate = 0;

    // Seasonal population dynamics
    switch (season) {
      case 'Spring':
        // Rapid growth - queen is laying heavily
        growthRate = this.POPULATION_GROWTH_RATE * 1.5;
        break;
      case 'Summer':
        // Continued growth but slower (heat stress)
        growthRate = this.POPULATION_GROWTH_RATE * 0.8;
        break;
      case 'Fall':
        // Population stabilizes then starts declining
        growthRate = -this.POPULATION_DEATH_RATE * 0.5;
        break;
      case 'Winter':
        // Population decline - no new brood
        growthRate = -this.POPULATION_DEATH_RATE * 1.5;
        break;
    }

    // Weather effects
    if (!this.weatherSystem.isFavorableForBees()) {
      growthRate *= 0.7; // Stress reduces growth
    }

    // Starvation check
    if (this.colonyState.honeyStores < 500) {
      growthRate -= 0.02; // Increased mortality when food is scarce
    }

    // Apply population change
    const change = this.colonyState.population * growthRate * 0.1; // 0.1 = tick rate
    this.colonyState.population = Math.max(100, Math.round(this.colonyState.population + change));

    // Natural cap
    this.colonyState.population = Math.min(60000, this.colonyState.population);
  }

  /**
   * Update honey stores (production and consumption)
   */
  private updateHoneyStores(timeState: TimeState, weather: WeatherState): void {
    const { season } = timeState;

    // Consumption (always happening)
    const populationFactor = this.colonyState.population / 100;
    const consumption = this.BASE_DAILY_CONSUMPTION * populationFactor * 0.1; // 0.1 = tick rate

    // Production (only when favorable)
    let production = 0;
    if (this.weatherSystem.isFavorableForBees() && ['Spring', 'Summer', 'Fall'].includes(season)) {
      const productionEfficiency = this.colonyState.productivity / 100;
      production = this.BASE_DAILY_PRODUCTION * populationFactor * productionEfficiency * 0.1;

      // Seasonal modifiers
      if (season === 'Spring') production *= 1.3; // Nectar flow
      if (season === 'Summer') production *= 1.0;
      if (season === 'Fall') production *= 0.6;  // Less forage
    }

    // Apply changes
    const netChange = production - consumption;
    this.colonyState.honeyStores = Math.max(0, Math.round(this.colonyState.honeyStores + netChange));

    // Cap at storage capacity
    this.colonyState.honeyStores = Math.min(50000, this.colonyState.honeyStores);
  }

  /**
   * Update hive health
   */
  private updateHealth(timeState: TimeState, weather: WeatherState): void {
    let healthChange = 0;

    // Food availability
    if (this.colonyState.honeyStores > 2000) {
      healthChange += 0.1;
    } else if (this.colonyState.honeyStores < 500) {
      healthChange -= 0.3;
    }

    // Weather stress
    if (!this.weatherSystem.isFavorableForBees()) {
      healthChange -= 0.05;
    } else {
      healthChange += 0.05;
    }

    // Overcrowding
    if (this.colonyState.population > 40000) {
      healthChange -= 0.1;
    }

    // Apply change
    this.colonyState.health = Math.max(0, Math.min(100, this.colonyState.health + healthChange));
  }

  /**
   * Update productivity (foraging efficiency)
   */
  private updateProductivity(timeState: TimeState, weather: WeatherState): void {
    const { season } = timeState;

    // Base productivity by season
    let baseProductivity = 70;
    switch (season) {
      case 'Spring':
        baseProductivity = 85;
        break;
      case 'Summer':
        baseProductivity = 75;
        break;
      case 'Fall':
        baseProductivity = 60;
        break;
      case 'Winter':
        baseProductivity = 10; // Minimal activity
        break;
    }

    // Weather modifier
    if (!this.weatherSystem.isFavorableForBees()) {
      baseProductivity *= 0.3;
    }

    // Health modifier
    baseProductivity *= this.colonyState.health / 100;

    // Gradually adjust toward target
    const diff = baseProductivity - this.colonyState.productivity;
    this.colonyState.productivity += diff * 0.1;
    this.colonyState.productivity = Math.max(0, Math.min(100, this.colonyState.productivity));
  }

  /**
   * Update colony morale (overall wellbeing)
   */
  private updateMorale(timeState: TimeState, weather: WeatherState): void {
    // Morale is a composite of health, food stores, and conditions
    const healthFactor = this.colonyState.health / 100;
    const foodFactor = Math.min(1, this.colonyState.honeyStores / 3000);
    const weatherFactor = this.weatherSystem.isFavorableForBees() ? 1 : 0.7;

    const targetMorale = (healthFactor * 0.4 + foodFactor * 0.4 + weatherFactor * 0.2) * 100;

    // Gradually adjust
    const diff = targetMorale - this.colonyState.morale;
    this.colonyState.morale += diff * 0.05;
    this.colonyState.morale = Math.max(0, Math.min(100, this.colonyState.morale));
  }

  /**
   * Get current colony state
   */
  getColonyState(): ColonyState {
    return { ...this.colonyState };
  }

  /**
   * Get current time state
   */
  getTimeState(): TimeState {
    return this.timeManager.getState();
  }

  /**
   * Get current weather state
   */
  getWeatherState(): WeatherState {
    return this.weatherSystem.getWeather();
  }

  /**
   * Get weather emoji
   */
  getWeatherEmoji(): string {
    return this.weatherSystem.getWeatherEmoji();
  }

  /**
   * Subscribe to colony state updates
   */
  subscribe(callback: (state: ColonyState) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  /**
   * Notify all subscribers
   */
  private notifySubscribers(): void {
    this.subscribers.forEach((callback) => callback(this.getColonyState()));
  }
}
