/**
 * Weather System
 * Models climate and weather patterns for Moab, Utah
 *
 * Moab Climate Characteristics:
 * - High desert climate (elevation ~4,000 ft)
 * - Hot summers (90-105°F), cold winters (20-45°F)
 * - Very low humidity
 * - Minimal precipitation (~9 inches/year)
 * - Late summer monsoons, occasional winter snow
 */

import type { Season, TimeState } from './TimeManager';

export type WeatherCondition =
  | 'Clear'
  | 'Partly Cloudy'
  | 'Cloudy'
  | 'Rainy'
  | 'Thunderstorm'
  | 'Snowy'
  | 'Windy';

export interface WeatherState {
  condition: WeatherCondition;
  temperature: number;      // Fahrenheit
  humidity: number;         // 0-100%
  precipitation: number;    // 0-100% (chance or intensity)
  windSpeed: number;        // mph
}

interface ClimateProfile {
  tempMin: number;
  tempMax: number;
  humidityBase: number;
  precipChance: number;
  conditions: WeatherCondition[];
}

export class WeatherSystem {
  private currentWeather: WeatherState;
  private weatherPattern: WeatherCondition[] = [];
  private patternIndex = 0;
  private daysSinceWeatherChange = 0;

  // Climate profiles by season (Moab, Utah)
  private readonly CLIMATE: Record<Season, ClimateProfile> = {
    Spring: {
      tempMin: 50,
      tempMax: 75,
      humidityBase: 25,
      precipChance: 0.15,
      conditions: ['Clear', 'Partly Cloudy', 'Cloudy', 'Rainy', 'Windy'],
    },
    Summer: {
      tempMin: 85,
      tempMax: 105,
      humidityBase: 15,
      precipChance: 0.12, // Monsoon season
      conditions: ['Clear', 'Partly Cloudy', 'Thunderstorm', 'Windy'],
    },
    Fall: {
      tempMin: 55,
      tempMax: 80,
      humidityBase: 20,
      precipChance: 0.08,
      conditions: ['Clear', 'Partly Cloudy', 'Cloudy', 'Windy'],
    },
    Winter: {
      tempMin: 20,
      tempMax: 45,
      humidityBase: 35,
      precipChance: 0.10,
      conditions: ['Clear', 'Partly Cloudy', 'Cloudy', 'Snowy', 'Windy'],
    },
  };

  constructor() {
    this.currentWeather = {
      condition: 'Clear',
      temperature: 65,
      humidity: 20,
      precipitation: 0,
      windSpeed: 5,
    };
  }

  /**
   * Update weather based on current time
   */
  update(timeState: TimeState): void {
    const climate = this.CLIMATE[timeState.season];

    // Change weather every 2-5 days (with some randomness)
    this.daysSinceWeatherChange += 0.1; // Matches TimeManager tick rate
    const shouldChangeWeather = this.daysSinceWeatherChange >= 2 + Math.random() * 3;

    if (shouldChangeWeather || this.patternIndex === 0) {
      this.generateNewWeather(climate, timeState);
      this.daysSinceWeatherChange = 0;
    } else {
      // Add daily temperature variation
      this.updateTemperature(climate, timeState);
    }
  }

  /**
   * Generate new weather pattern
   */
  private generateNewWeather(climate: ClimateProfile, timeState: TimeState): void {
    // Determine condition
    const roll = Math.random();
    let condition: WeatherCondition;

    if (roll < climate.precipChance) {
      // Precipitation event
      const precipConditions = climate.conditions.filter((c) =>
        ['Rainy', 'Thunderstorm', 'Snowy'].includes(c)
      );
      condition = precipConditions[Math.floor(Math.random() * precipConditions.length)] || 'Rainy';
    } else if (roll < 0.15) {
      // Windy
      condition = 'Windy';
    } else if (roll < 0.4) {
      // Cloudy or partly cloudy
      condition = Math.random() < 0.5 ? 'Cloudy' : 'Partly Cloudy';
    } else {
      // Clear (most common in Moab)
      condition = 'Clear';
    }

    // Temperature (with daily and random variation)
    const baseTemp = this.calculateTemperature(climate, timeState);
    const tempVariation = (Math.random() - 0.5) * 10; // ±5°F random variation
    const temperature = Math.round(baseTemp + tempVariation);

    // Humidity
    const humidityVariation = (Math.random() - 0.5) * 15;
    const humidity = Math.max(
      5,
      Math.min(60, climate.humidityBase + humidityVariation)
    );

    // Precipitation
    const precipitation = ['Rainy', 'Thunderstorm', 'Snowy'].includes(condition)
      ? 20 + Math.random() * 60
      : 0;

    // Wind speed
    const baseWind = condition === 'Windy' ? 20 : 5;
    const windSpeed = Math.round(baseWind + Math.random() * 15);

    this.currentWeather = {
      condition,
      temperature,
      humidity,
      precipitation,
      windSpeed,
    };
  }

  /**
   * Calculate temperature based on season and time of year
   */
  private calculateTemperature(climate: ClimateProfile, timeState: TimeState): number {
    const { tempMin, tempMax } = climate;
    const dayOfSeason = timeState.dayOfSeason;
    const seasonLength = 91; // Approximate

    // Create a curve within the season
    // Temperature peaks in middle of season
    const seasonProgress = dayOfSeason / seasonLength;
    const curve = Math.sin(seasonProgress * Math.PI); // 0 -> 1 -> 0

    return tempMin + (tempMax - tempMin) * curve;
  }

  /**
   * Update temperature with daily variation (day/night cycle simulation)
   */
  private updateTemperature(climate: ClimateProfile, timeState: TimeState): void {
    const baseTemp = this.calculateTemperature(climate, timeState);
    const dailyVariation = Math.sin(Date.now() / 10000) * 5; // Simulated day/night
    this.currentWeather.temperature = Math.round(baseTemp + dailyVariation);
  }

  /**
   * Get current weather state
   */
  getWeather(): WeatherState {
    return { ...this.currentWeather };
  }

  /**
   * Get weather emoji for display
   */
  getWeatherEmoji(): string {
    const emojiMap: Record<WeatherCondition, string> = {
      Clear: '☀️',
      'Partly Cloudy': '⛅',
      Cloudy: '☁️',
      Rainy: '🌧️',
      Thunderstorm: '⛈️',
      Snowy: '❄️',
      Windy: '💨',
    };
    return emojiMap[this.currentWeather.condition] || '☀️';
  }

  /**
   * Check if weather is favorable for bee activity
   */
  isFavorableForBees(): boolean {
    const { condition, temperature } = this.currentWeather;

    // Bees don't fly in rain, snow, extreme cold, or extreme heat
    if (['Rainy', 'Thunderstorm', 'Snowy'].includes(condition)) return false;
    if (temperature < 50 || temperature > 95) return false;

    return true;
  }
}
