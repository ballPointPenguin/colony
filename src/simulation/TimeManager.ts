/**
 * Time Management System
 * Handles calendar, seasons, and time progression
 *
 * Time Scale: 1 real-time hour = 1 colony year (365 days)
 * Therefore: 1 real-time minute ≈ 6.08 colony days
 * Update interval: 1 second = ~0.1 colony days (2.4 hours colony time)
 */

export type Season = 'Spring' | 'Summer' | 'Fall' | 'Winter';

export interface TimeState {
  day: number;           // 0-364 (365 days per year)
  year: number;          // Current year
  season: Season;        // Current season
  dayOfSeason: number;   // 0-90 (roughly)
  progress: number;      // 0.0-1.0 progress through the year
}

export class TimeManager {
  private day = 0;
  private year = 1;
  private tickInterval: number | null = null;
  private subscribers: Set<(state: TimeState) => void> = new Set();

  // Time scaling: 1 real hour = 1 colony year
  // 1 real second = 365 days / 3600 seconds ≈ 0.1014 days
  private readonly DAYS_PER_TICK = 0.1; // ~2.4 colony hours per real second
  private readonly DAYS_PER_YEAR = 365;

  // Season boundaries (day of year)
  private readonly SEASONS = {
    Spring: { start: 60, end: 151 },   // Mar 1 - May 31 (~92 days)
    Summer: { start: 152, end: 243 },  // Jun 1 - Aug 31 (~92 days)
    Fall: { start: 244, end: 334 },    // Sep 1 - Nov 30 (~91 days)
    Winter: { start: 335, end: 59 },   // Dec 1 - Feb 28/29 (~90 days)
  };

  constructor(startDay = 60, startYear = 1) {
    this.day = startDay; // Start in early spring
    this.year = startYear;
  }

  /**
   * Start the simulation time
   */
  start(): void {
    if (this.tickInterval) return;

    this.tickInterval = window.setInterval(() => {
      this.tick();
    }, 1000); // Update every second

    console.log('⏰ Time simulation started');
  }

  /**
   * Stop the simulation time
   */
  stop(): void {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
      console.log('⏰ Time simulation stopped');
    }
  }

  /**
   * Advance time by one tick
   */
  private tick(): void {
    this.day += this.DAYS_PER_TICK;

    // Handle year rollover
    if (this.day >= this.DAYS_PER_YEAR) {
      this.day -= this.DAYS_PER_YEAR;
      this.year++;
      console.log(`🎊 New year! Year ${this.year} begins`);
    }

    this.notifySubscribers();
  }

  /**
   * Get current season based on day of year
   */
  getSeason(): Season {
    const dayOfYear = Math.floor(this.day);

    if (dayOfYear >= this.SEASONS.Spring.start && dayOfYear <= this.SEASONS.Spring.end) {
      return 'Spring';
    } else if (dayOfYear >= this.SEASONS.Summer.start && dayOfYear <= this.SEASONS.Summer.end) {
      return 'Summer';
    } else if (dayOfYear >= this.SEASONS.Fall.start && dayOfYear <= this.SEASONS.Fall.end) {
      return 'Fall';
    } else {
      return 'Winter';
    }
  }

  /**
   * Get day within current season (0-90)
   */
  getDayOfSeason(): number {
    const dayOfYear = Math.floor(this.day);
    const season = this.getSeason();
    const seasonStart = this.SEASONS[season].start;

    if (season === 'Winter' && dayOfYear < 60) {
      // Handle winter wraparound
      return dayOfYear + (365 - this.SEASONS.Winter.start);
    }

    return dayOfYear - seasonStart;
  }

  /**
   * Get current time state
   */
  getState(): TimeState {
    return {
      day: Math.floor(this.day),
      year: this.year,
      season: this.getSeason(),
      dayOfSeason: this.getDayOfSeason(),
      progress: this.day / this.DAYS_PER_YEAR,
    };
  }

  /**
   * Subscribe to time updates
   */
  subscribe(callback: (state: TimeState) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  /**
   * Notify all subscribers of time change
   */
  private notifySubscribers(): void {
    const state = this.getState();
    this.subscribers.forEach((callback) => callback(state));
  }

  /**
   * Set time (useful for debugging/testing)
   */
  setTime(day: number, year: number): void {
    this.day = day;
    this.year = year;
    this.notifySubscribers();
  }
}
