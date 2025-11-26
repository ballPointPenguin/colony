/**
 * Colony Simulation Engine
 * Manages autonomous colony dynamics based on time and weather
 */

import { TimeManager, type TimeState, type Season } from './TimeManager';
import { WeatherSystem, type WeatherState } from './WeatherSystem';

export interface PopulationBreakdown {
  workers: number;
  drones: number;
  queens: number;
}

export interface ColonyState {
  population: number;           // Total bees (workers + drones + queens)
  populationBreakdown: PopulationBreakdown;
  honeyStores: number;
  health: number;               // 0-100%
  productivity: number;         // 0-100%
  morale: number;               // 0-100%
  swarmReadiness: number;       // 0-100%, when 100% swarm action available
  targetDroneRatio: number;     // 0-0.10, player-adjustable target drone percentage
}

interface SimulationConfig {
  startPopulation?: number;
  startHoney?: number;
  startQueens?: number;
  targetDroneRatio?: number;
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

    const startPopulation = config.startPopulation || 1000;
    const startQueens = config.startQueens || 1;
    const targetDroneRatio = config.targetDroneRatio || 0.02; // Default 2% drones

    // Initial population breakdown (spring start, minimal drones)
    const initialDrones = Math.floor(startPopulation * 0.01); // 1% drones at start
    const initialWorkers = startPopulation - initialDrones - startQueens;

    this.colonyState = {
      population: startPopulation,
      populationBreakdown: {
        workers: initialWorkers,
        drones: initialDrones,
        queens: startQueens,
      },
      honeyStores: config.startHoney || 5000,
      health: 85,
      productivity: 70,
      morale: 75,
      swarmReadiness: 0,
      targetDroneRatio: targetDroneRatio,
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
    this.updateSwarmReadiness(timeState);

    // Notify subscribers
    this.notifySubscribers();
  }

  /**
   * Update population based on season and conditions
   * Now handles workers, drones, and queens separately
   */
  private updatePopulation(timeState: TimeState, weather: WeatherState): void {
    const { season } = timeState;
    const { workers, drones, queens } = this.colonyState.populationBreakdown;
    const { targetDroneRatio } = this.colonyState;

    // No queen = no new brood, accelerated decline
    const hasQueen = queens > 0;

    // === WORKER DYNAMICS ===
    let workerGrowthRate = 0;
    if (hasQueen) {
      switch (season) {
        case 'Spring':
          workerGrowthRate = this.POPULATION_GROWTH_RATE * 1.5;
          break;
        case 'Summer':
          workerGrowthRate = this.POPULATION_GROWTH_RATE * 0.8;
          break;
        case 'Fall':
          workerGrowthRate = -this.POPULATION_DEATH_RATE * 0.5;
          break;
        case 'Winter':
          workerGrowthRate = -this.POPULATION_DEATH_RATE * 1.5;
          break;
      }
    } else {
      // Queenless colony declines rapidly
      workerGrowthRate = -this.POPULATION_DEATH_RATE * 2;
    }

    // Weather effects on workers
    if (!this.weatherSystem.isFavorableForBees()) {
      workerGrowthRate *= 0.7;
    }

    // Starvation effects
    if (this.colonyState.honeyStores < 500) {
      workerGrowthRate -= 0.02;
    }

    const workerChange = workers * workerGrowthRate * 0.1;
    let newWorkers = Math.max(50, Math.round(workers + workerChange));
    newWorkers = Math.min(59000, newWorkers); // Leave room for drones/queens

    // === DRONE DYNAMICS ===
    // Drones are only raised in spring/summer, expelled in fall, absent in winter
    let newDrones = drones;
    const currentDroneRatio = drones / (workers + drones + queens);

    if (hasQueen) {
      switch (season) {
        case 'Spring':
        case 'Summer':
          // Raise drones toward target ratio
          if (currentDroneRatio < targetDroneRatio) {
            const droneGrowthRate = this.POPULATION_GROWTH_RATE * 2; // Faster growth to reach target
            const droneChange = Math.max(1, Math.floor(workers * droneGrowthRate * 0.1 * 0.1));
            newDrones = Math.min(3000, drones + droneChange); // Cap at 3000 drones
          }
          break;
        case 'Fall':
          // Workers expel drones before winter
          newDrones = Math.max(0, Math.floor(drones * 0.95)); // 5% reduction per tick
          break;
        case 'Winter':
          // No drones in winter
          newDrones = 0;
          break;
      }
    } else {
      // Queenless: drones may increase (laying workers), then die off
      newDrones = Math.max(0, Math.floor(drones * 0.98));
    }

    // === QUEEN DYNAMICS ===
    // Queens are stable unless they die or leave via swarming
    // Natural queen death is rare but possible (handled elsewhere via swarm/events)
    let newQueens = queens;
    // Queens live 2-5 years, but for now we keep them stable unless a swarm occurs

    // Update breakdown
    this.colonyState.populationBreakdown = {
      workers: newWorkers,
      drones: newDrones,
      queens: newQueens,
    };

    // Update total population
    this.colonyState.population = newWorkers + newDrones + newQueens;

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
   * Calculate swarm readiness based on colony conditions
   * Swarming typically occurs in late spring/early summer when colony is thriving
   */
  private updateSwarmReadiness(timeState: TimeState): void {
    const { season, dayOfSeason } = timeState;
    const { workers, queens } = this.colonyState.populationBreakdown;
    const { honeyStores, health } = this.colonyState;

    // Can't swarm without a queen or in wrong season
    if (queens < 1) {
      this.colonyState.swarmReadiness = 0;
      return;
    }

    // Season factor: Only spring and early summer (first half)
    let seasonFactor = 0;
    if (season === 'Spring') {
      // Readiness builds through spring
      seasonFactor = Math.min(1, dayOfSeason / 60); // Peaks at day 60 of spring
    } else if (season === 'Summer' && dayOfSeason < 45) {
      // Early summer still viable, decreasing
      seasonFactor = 1 - (dayOfSeason / 90);
    }
    // Fall and winter: no swarming (seasonFactor = 0)

    // Population factor: Need strong colony (20,000+ workers for full factor)
    const populationFactor = Math.min(1, workers / 20000);

    // Honey factor: Need good stores (3,000+ for full factor)
    const honeyFactor = Math.min(1, honeyStores / 3000);

    // Health factor: Healthy colonies swarm (70%+ for full factor)
    const healthFactor = Math.min(1, health / 70);

    // Calculate overall readiness
    // All factors must be reasonably high for swarming to be viable
    const readiness =
      seasonFactor * 0.3 +
      populationFactor * 0.35 +
      honeyFactor * 0.2 +
      healthFactor * 0.15;

    // Scale to 0-100 and apply a threshold curve (makes it harder to reach 100%)
    const scaledReadiness = Math.pow(readiness, 0.8) * 100;

    // Gradually adjust (smoothing)
    const diff = scaledReadiness - this.colonyState.swarmReadiness;
    this.colonyState.swarmReadiness += diff * 0.1;
    this.colonyState.swarmReadiness = Math.max(0, Math.min(100, this.colonyState.swarmReadiness));
  }

  /**
   * Check if swarm action is available
   */
  canSwarm(): boolean {
    return (
      this.colonyState.swarmReadiness >= 80 &&
      this.colonyState.populationBreakdown.queens >= 1 &&
      this.colonyState.populationBreakdown.workers >= 5000
    );
  }

  /**
   * Execute swarm action
   * The old queen leaves with ~50% of workers and some honey
   * Returns true if swarm was successful
   */
  swarm(): boolean {
    if (!this.canSwarm()) {
      console.log('🐝 Cannot swarm: conditions not met');
      return false;
    }

    const { workers, drones, queens } = this.colonyState.populationBreakdown;

    // Calculate what leaves with the swarm
    const departingWorkers = Math.floor(workers * 0.5); // 50% of workers leave
    const departingDrones = Math.floor(drones * 0.3);   // 30% of drones leave
    const departingHoney = Math.floor(this.colonyState.honeyStores * 0.25); // 25% of honey

    // Update population breakdown
    this.colonyState.populationBreakdown = {
      workers: workers - departingWorkers,
      drones: drones - departingDrones,
      queens: queens - 1, // Old queen leaves
    };

    // Update totals
    this.colonyState.population =
      this.colonyState.populationBreakdown.workers +
      this.colonyState.populationBreakdown.drones +
      this.colonyState.populationBreakdown.queens;
    this.colonyState.honeyStores -= departingHoney;

    // Reset swarm readiness (new virgin queen needs time)
    this.colonyState.swarmReadiness = 0;

    // Temporary productivity hit (colony reorganizing)
    this.colonyState.productivity *= 0.6;

    console.log(`🐝 SWARM! ${departingWorkers.toLocaleString()} workers left with the old queen`);
    console.log(`   Remaining: ${this.colonyState.population.toLocaleString()} bees, ${this.colonyState.populationBreakdown.queens} queen(s)`);

    // Notify subscribers of the change
    this.notifySubscribers();

    return true;
  }

  /**
   * Set target drone ratio (player control)
   * @param ratio 0.0 to 0.10 (0% to 10%)
   */
  setTargetDroneRatio(ratio: number): void {
    this.colonyState.targetDroneRatio = Math.max(0, Math.min(0.10, ratio));
  }

  /**
   * Get current colony state
   */
  getColonyState(): ColonyState {
    return { ...this.colonyState, populationBreakdown: { ...this.colonyState.populationBreakdown } };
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
