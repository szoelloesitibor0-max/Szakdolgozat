import { Injectable } from '@angular/core';
import { DEFAULT_BACKGROUND_ID, DEFAULT_CARD_BACK_ID, STORE_ITEMS } from '../store/store.catalog';
import { LeaderboardEntry, User } from './user.model';
import { calculateWinReward } from './user-rewards';

interface OfflineDemoData {
  version: 1;
  profile: User;
  completedGameIds: string[];
  leaderboard: LeaderboardEntry[];
}

const STORAGE_KEY = 'svindli-offline-demo-v1';
const DEMO_USER_ID = 'offline-demo-player';

function createInitialData(): OfflineDemoData {
  const profile: User = {
    id: DEMO_USER_ID,
    name: 'Demo játékos',
    email: 'demo@offline.local',
    backgrounds: [DEFAULT_BACKGROUND_ID],
    cardBacks: [DEFAULT_CARD_BACK_ID],
    selectedBackground: DEFAULT_BACKGROUND_ID,
    selectedCardBack: DEFAULT_CARD_BACK_ID,
    coins: 60,
    points: 30,
    wins: 2,
    draws: 0,
    gamesPlayed: 3,
  };

  return {
    version: 1,
    profile,
    completedGameIds: [],
    leaderboard: [
      { id: 'offline-demo-agi', name: 'Demo Ági', points: 45, wins: 3, gamesPlayed: 4, winRate: 75 },
      { id: profile.id, name: profile.name, points: profile.points, wins: profile.wins, gamesPlayed: profile.gamesPlayed, winRate: 200 / 3 },
      { id: 'offline-demo-bence', name: 'Demo Bence', points: 15, wins: 1, gamesPlayed: 2, winRate: 50 },
    ],
  };
}

@Injectable({ providedIn: 'root' })
export class OfflineDemoService {
  loadProfile(): User {
    return this.copyProfile(this.readData().profile);
  }

  recordGameResult(
    userId: string,
    gameId: string,
    outcome: 'win' | 'loss' | 'draw',
    mode: 'computer' | 'human'
  ): boolean {
    const data = this.readData();
    this.requireDemoUser(userId, data);
    if (!gameId.trim()) {
      throw new Error('A game identifier is required.');
    }
    if (data.completedGameIds.includes(gameId)) {
      return false;
    }

    const reward = calculateWinReward(outcome, mode);
    const profile: User = {
      ...data.profile,
      coins: data.profile.coins + reward.coins,
      points: data.profile.points + reward.points,
      wins: data.profile.wins + (outcome === 'win' ? 1 : 0),
      draws: data.profile.draws + (outcome === 'draw' ? 1 : 0),
      gamesPlayed: data.profile.gamesPlayed + 1,
    };
    data.profile = profile;
    data.completedGameIds.push(gameId);
    this.updateLeaderboard(data, profile);
    this.writeData(data);
    return true;
  }

  purchaseStoreItem(itemId: string): User {
    const data = this.readData();
    const item = STORE_ITEMS.find(entry => entry.id === itemId);
    if (!item) {
      throw new Error('Unknown store item.');
    }
    if (item.price === 0) {
      throw new Error('ALREADY_OWNED');
    }

    const inventoryField = item.category === 'background' ? 'backgrounds' : 'cardBacks';
    const inventory = data.profile[inventoryField];
    if (inventory.includes(item.id)) {
      throw new Error('ALREADY_OWNED');
    }
    if (data.profile.coins < item.price) {
      throw new Error('INSUFFICIENT_COINS');
    }

    data.profile = {
      ...data.profile,
      [inventoryField]: [...inventory, item.id],
      coins: data.profile.coins - item.price,
    };
    this.writeData(data);
    return this.copyProfile(data.profile);
  }

  equipStoreItem(itemId: string): User {
    const data = this.readData();
    const item = STORE_ITEMS.find(entry => entry.id === itemId);
    if (!item) {
      throw new Error('Unknown store item.');
    }

    const inventory = item.category === 'background'
      ? data.profile.backgrounds
      : data.profile.cardBacks;
    if (item.price !== 0 && !inventory.includes(item.id)) {
      throw new Error('The store item has not been purchased.');
    }

    data.profile = {
      ...data.profile,
      ...(item.category === 'background'
        ? { selectedBackground: item.id }
        : { selectedCardBack: item.id }),
    };
    this.writeData(data);
    return this.copyProfile(data.profile);
  }

  loadLeaderboard(): LeaderboardEntry[] {
    return this.readData().leaderboard
      .slice()
      .sort((left, right) => right.points - left.points)
      .slice(0, 50)
      .map(entry => ({ ...entry }));
  }

  private readData(): OfflineDemoData {
    if (typeof window === 'undefined') {
      return createInitialData();
    }

    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (serialized === null) {
      const initialData = createInitialData();
      this.writeData(initialData);
      return initialData;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new Error('Offline demo data is invalid. Clear the app data to restore the defaults.');
    }
    if (!this.isOfflineDemoData(parsed)) {
      throw new Error('Offline demo data has an unsupported format. Clear the app data to restore the defaults.');
    }
    return parsed;
  }

  private writeData(data: OfflineDemoData): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  private requireDemoUser(userId: string, data: OfflineDemoData): void {
    if (userId !== data.profile.id) {
      throw new Error('The offline demo profile does not match the current player.');
    }
  }

  private updateLeaderboard(data: OfflineDemoData, profile: User): void {
    const wins = profile.wins;
    const gamesPlayed = profile.gamesPlayed;
    const entry: LeaderboardEntry = {
      id: profile.id,
      name: profile.name,
      points: profile.points,
      wins,
      gamesPlayed,
      winRate: gamesPlayed === 0 ? 0 : (wins / gamesPlayed) * 100,
    };
    const index = data.leaderboard.findIndex(candidate => candidate.id === profile.id);
    if (index === -1) {
      data.leaderboard.push(entry);
    } else {
      data.leaderboard[index] = entry;
    }
  }

  private copyProfile(profile: User): User {
    return {
      ...profile,
      backgrounds: [...profile.backgrounds],
      cardBacks: [...profile.cardBacks],
    };
  }

  private isOfflineDemoData(value: unknown): value is OfflineDemoData {
    if (typeof value !== 'object' || value === null) {
      return false;
    }
    const data = value as Record<string, unknown>;
    const profile = data['profile'];
    const leaderboard = data['leaderboard'];
    return data['version'] === 1 &&
      Array.isArray(data['completedGameIds']) &&
      data['completedGameIds'].every(gameId => typeof gameId === 'string') &&
      typeof profile === 'object' &&
      profile !== null &&
      this.isValidProfile(profile) &&
      Array.isArray(leaderboard) &&
      leaderboard.every(entry => this.isValidLeaderboardEntry(entry));
  }

  private isValidProfile(value: object): value is User {
    const profile = value as Record<string, unknown>;
    return profile['id'] === DEMO_USER_ID &&
      typeof profile['name'] === 'string' &&
      typeof profile['email'] === 'string' &&
      this.isStringArray(profile['backgrounds']) &&
      this.isStringArray(profile['cardBacks']) &&
      (typeof profile['selectedBackground'] === 'string' || profile['selectedBackground'] === null) &&
      (typeof profile['selectedCardBack'] === 'string' || profile['selectedCardBack'] === null) &&
      (['coins', 'points', 'wins', 'draws', 'gamesPlayed'] as const)
        .every(field => this.isNonNegativeInteger(profile[field]));
  }

  private isValidLeaderboardEntry(value: unknown): value is LeaderboardEntry {
    if (typeof value !== 'object' || value === null) {
      return false;
    }
    const entry = value as Record<string, unknown>;
    return typeof entry['id'] === 'string' &&
      typeof entry['name'] === 'string' &&
      this.isNonNegativeInteger(entry['points']) &&
      this.isNonNegativeInteger(entry['wins']) &&
      this.isNonNegativeInteger(entry['gamesPlayed']) &&
      typeof entry['winRate'] === 'number' &&
      Number.isFinite(entry['winRate']) &&
      entry['winRate'] >= 0;
  }

  private isNonNegativeInteger(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0;
  }

  private isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every(item => typeof item === 'string');
  }
}
