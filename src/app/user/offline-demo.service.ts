import { Injectable } from '@angular/core';
import { DEFAULT_BACKGROUND_ID, DEFAULT_CARD_BACK_ID, STORE_ITEMS } from '../store/store.catalog';
import type { AuthUser } from '../auth/auth.service';
import { LeaderboardEntry, User } from './user.model';
import { calculateWinReward } from './user-rewards';

interface OfflineAccount {
  profile: User;
  passwordSalt: string;
  passwordHash: string;
}

interface OfflineDemoData {
  version: 2;
  accounts: OfflineAccount[];
  activeUserId: string | null;
  completedGameIds: Record<string, string[]>;
  leaderboard: LeaderboardEntry[];
}

interface LegacyOfflineDemoData {
  version: 1;
  profile: User;
  completedGameIds: string[];
  leaderboard: LeaderboardEntry[];
}

const STORAGE_KEY = 'svindli-offline-demo-v1';
const DEMO_USER_ID = 'offline-demo-player';
const DEMO_EMAIL = 'demo@offline.local';
export const OFFLINE_DEMO_PASSWORD = 'demo1234';
const PASSWORD_ITERATIONS = 310_000;

const SEEDED_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'offline-demo-agi', name: 'Demo Ági', points: 45, wins: 3, gamesPlayed: 4, winRate: 75 },
  { id: 'offline-demo-bence', name: 'Demo Bence', points: 15, wins: 1, gamesPlayed: 2, winRate: 50 },
];

function createDemoProfile(): User {
  return {
    id: DEMO_USER_ID,
    name: 'Demo játékos',
    email: DEMO_EMAIL,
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
}

@Injectable({ providedIn: 'root' })
export class OfflineDemoService {
  private initialization: Promise<AuthUser | null> | null = null;

  initialize(): Promise<AuthUser | null> {
    if (!this.initialization) {
      this.initialization = this.initializeData();
    }
    return this.initialization;
  }

  async register(name: string, email: string, password: string): Promise<AuthUser> {
    const normalizedEmail = email.trim().toLocaleLowerCase('en-US');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw this.authError('invalid-email');
    }
    if (name.trim().length === 0) {
      throw this.authError('invalid-name');
    }
    if (password.length < 6) {
      throw this.authError('weak-password');
    }

    const data = this.readData();
    if (data.accounts.some(account => account.profile.email.toLocaleLowerCase('en-US') === normalizedEmail)) {
      throw this.authError('email-already-in-use');
    }

    const id = `offline-user-${crypto.randomUUID()}`;
    const profile: User = {
      id,
      name: name.trim(),
      email: normalizedEmail,
      backgrounds: [DEFAULT_BACKGROUND_ID],
      cardBacks: [DEFAULT_CARD_BACK_ID],
      selectedBackground: DEFAULT_BACKGROUND_ID,
      selectedCardBack: DEFAULT_CARD_BACK_ID,
      coins: 0,
      points: 0,
      wins: 0,
      draws: 0,
      gamesPlayed: 0,
    };
    const credentials = await this.createPasswordRecord(password);
    data.accounts.push({ profile, ...credentials });
    data.completedGameIds[id] = [];
    data.activeUserId = id;
    this.updateLeaderboard(data, profile);
    this.writeData(data);
    return this.authUser(profile);
  }

  async login(email: string, password: string): Promise<AuthUser> {
    const normalizedEmail = email.trim().toLocaleLowerCase('en-US');
    const data = this.readData();
    const account = data.accounts.find(
      candidate => candidate.profile.email.toLocaleLowerCase('en-US') === normalizedEmail,
    );
    if (!account || !(await this.verifyPassword(password, account.passwordSalt, account.passwordHash))) {
      throw this.authError('invalid-credential');
    }

    data.activeUserId = account.profile.id;
    this.writeData(data);
    return this.authUser(account.profile);
  }

  logout(): void {
    const data = this.readData();
    data.activeUserId = null;
    this.writeData(data);
  }

  loadProfile(userId: string): User {
    const profile = this.getAccount(userId).profile;
    return this.copyProfile(profile);
  }

  recordGameResult(
    userId: string,
    gameId: string,
    outcome: 'win' | 'loss' | 'draw',
    mode: 'computer' | 'human',
  ): boolean {
    const data = this.readData();
    const account = this.requireAccount(userId, data);
    if (!gameId.trim()) {
      throw new Error('A game identifier is required.');
    }

    const completedGameIds = data.completedGameIds[userId];
    if (completedGameIds.includes(gameId)) {
      return false;
    }

    const reward = calculateWinReward(outcome, mode);
    const profile: User = {
      ...account.profile,
      coins: account.profile.coins + reward.coins,
      points: account.profile.points + reward.points,
      wins: account.profile.wins + (outcome === 'win' ? 1 : 0),
      draws: account.profile.draws + (outcome === 'draw' ? 1 : 0),
      gamesPlayed: account.profile.gamesPlayed + 1,
    };
    account.profile = profile;
    completedGameIds.push(gameId);
    this.updateLeaderboard(data, profile);
    this.writeData(data);
    return true;
  }

  purchaseStoreItem(userId: string, itemId: string): User {
    const data = this.readData();
    const account = this.requireAccount(userId, data);
    const item = STORE_ITEMS.find(entry => entry.id === itemId);
    if (!item) {
      throw new Error('Unknown store item.');
    }
    if (item.price === 0) {
      throw new Error('ALREADY_OWNED');
    }

    const inventoryField = item.category === 'background' ? 'backgrounds' : 'cardBacks';
    const inventory = account.profile[inventoryField];
    if (inventory.includes(item.id)) {
      throw new Error('ALREADY_OWNED');
    }
    if (account.profile.coins < item.price) {
      throw new Error('INSUFFICIENT_COINS');
    }

    account.profile = {
      ...account.profile,
      [inventoryField]: [...inventory, item.id],
      coins: account.profile.coins - item.price,
    };
    this.writeData(data);
    return this.copyProfile(account.profile);
  }

  equipStoreItem(userId: string, itemId: string): User {
    const data = this.readData();
    const account = this.requireAccount(userId, data);
    const item = STORE_ITEMS.find(entry => entry.id === itemId);
    if (!item) {
      throw new Error('Unknown store item.');
    }

    const inventory = item.category === 'background'
      ? account.profile.backgrounds
      : account.profile.cardBacks;
    if (item.price !== 0 && !inventory.includes(item.id)) {
      throw new Error('The store item has not been purchased.');
    }

    account.profile = {
      ...account.profile,
      ...(item.category === 'background'
        ? { selectedBackground: item.id }
        : { selectedCardBack: item.id }),
    };
    this.writeData(data);
    return this.copyProfile(account.profile);
  }

  loadLeaderboard(): LeaderboardEntry[] {
    return this.readData().leaderboard
      .slice()
      .sort((left, right) => right.points - left.points)
      .slice(0, 50)
      .map(entry => ({ ...entry }));
  }

  private async initializeData(): Promise<AuthUser | null> {
    if (typeof window === 'undefined') {
      return null;
    }

    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (serialized === null) {
      const demoProfile = createDemoProfile();
      const credentials = await this.createPasswordRecord(OFFLINE_DEMO_PASSWORD);
      const data: OfflineDemoData = {
        version: 2,
        accounts: [{ profile: demoProfile, ...credentials }],
        activeUserId: DEMO_USER_ID,
        completedGameIds: { [DEMO_USER_ID]: [] },
        leaderboard: this.seedLeaderboard(demoProfile),
      };
      this.writeData(data);
      return this.authUser(demoProfile);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new Error('Offline account data is invalid. Clear the app data to restore the defaults.');
    }

    if (this.isLegacyData(parsed)) {
      const legacy = parsed;
      if (!this.isValidProfile(legacy.profile) || legacy.profile.id !== DEMO_USER_ID) {
        throw new Error('Offline demo data has an unsupported format. Clear the app data to restore the defaults.');
      }
      const credentials = await this.createPasswordRecord(OFFLINE_DEMO_PASSWORD);
      const profile = this.copyProfile(legacy.profile);
      const data: OfflineDemoData = {
        version: 2,
        accounts: [{ profile, ...credentials }],
        activeUserId: DEMO_USER_ID,
        completedGameIds: { [DEMO_USER_ID]: legacy.completedGameIds },
        leaderboard: legacy.leaderboard,
      };
      this.updateLeaderboard(data, profile);
      this.writeData(data);
      return this.authUser(profile);
    }

    if (!this.isOfflineDemoData(parsed)) {
      throw new Error('Offline account data has an unsupported format. Clear the app data to restore the defaults.');
    }
    const activeAccount = parsed.accounts.find(account => account.profile.id === parsed.activeUserId);
    return activeAccount ? this.authUser(activeAccount.profile) : null;
  }

  private readData(): OfflineDemoData {
    if (typeof window === 'undefined') {
      throw new Error('Offline account storage is only available in the application window.');
    }

    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (serialized === null) {
      throw new Error('Offline account storage is not initialized.');
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new Error('Offline account data is invalid. Clear the app data to restore the defaults.');
    }
    if (!this.isOfflineDemoData(parsed)) {
      throw new Error('Offline account data has an unsupported format. Clear the app data to restore the defaults.');
    }
    return parsed;
  }

  private writeData(data: OfflineDemoData): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  private getAccount(userId: string): OfflineAccount {
    return this.requireAccount(userId, this.readData());
  }

  private requireAccount(userId: string, data: OfflineDemoData): OfflineAccount {
    const account = data.accounts.find(candidate => candidate.profile.id === userId);
    if (!account) {
      throw new Error('The offline profile does not match the current player.');
    }
    return account;
  }

  private seedLeaderboard(profile: User): LeaderboardEntry[] {
    return [
      ...SEEDED_LEADERBOARD.map(entry => ({ ...entry })),
      this.toLeaderboardEntry(profile),
    ];
  }

  private updateLeaderboard(data: OfflineDemoData, profile: User): void {
    const entry = this.toLeaderboardEntry(profile);
    const index = data.leaderboard.findIndex(candidate => candidate.id === profile.id);
    if (index === -1) {
      data.leaderboard.push(entry);
    } else {
      data.leaderboard[index] = entry;
    }
  }

  private toLeaderboardEntry(profile: User): LeaderboardEntry {
    return {
      id: profile.id,
      name: profile.name,
      points: profile.points,
      wins: profile.wins,
      gamesPlayed: profile.gamesPlayed,
      winRate: profile.gamesPlayed === 0 ? 0 : (profile.wins / profile.gamesPlayed) * 100,
    };
  }

  private async createPasswordRecord(password: string): Promise<{ passwordSalt: string; passwordHash: string }> {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const passwordSalt = this.toBase64(salt);
    const passwordHash = await this.hashPassword(password, salt);
    return { passwordSalt, passwordHash };
  }

  private async verifyPassword(password: string, salt: string, expectedHash: string): Promise<boolean> {
    const actualHash = await this.hashPassword(password, this.fromBase64(salt));
    const actual = this.fromBase64(actualHash);
    const expected = this.fromBase64(expectedHash);
    if (actual.length !== expected.length) {
      return false;
    }
    let difference = 0;
    for (let index = 0; index < actual.length; index += 1) {
      difference |= actual[index] ^ expected[index];
    }
    return difference === 0;
  }

  private async hashPassword(password: string, salt: Uint8Array): Promise<string> {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const hash = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: PASSWORD_ITERATIONS, hash: 'SHA-256' },
      key,
      256,
    );
    return this.toBase64(new Uint8Array(hash));
  }

  private toBase64(bytes: Uint8Array): string {
    let binary = '';
    bytes.forEach(byte => binary += String.fromCharCode(byte));
    return btoa(binary);
  }

  private fromBase64(value: string): Uint8Array {
    return Uint8Array.from(atob(value), character => character.charCodeAt(0));
  }

  private authUser(profile: User): AuthUser {
    return {
      uid: profile.id,
      displayName: profile.name,
      email: profile.email,
    };
  }

  private authError(code: string): Error & { code: string } {
    return Object.assign(new Error(code), { code: `offline/${code}` });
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
    const accounts = data['accounts'];
    const completedGameIds = data['completedGameIds'];
    return data['version'] === 2 &&
      Array.isArray(accounts) &&
      accounts.every(account => this.isValidAccount(account)) &&
      (typeof data['activeUserId'] === 'string' || data['activeUserId'] === null) &&
      (data['activeUserId'] === null || accounts.some(
        account => this.isValidAccount(account) && account.profile.id === data['activeUserId'],
      )) &&
      typeof completedGameIds === 'object' &&
      completedGameIds !== null &&
      accounts.every(account =>
        this.isValidAccount(account) &&
        Array.isArray((completedGameIds as Record<string, unknown>)[account.profile.id]) &&
        ((completedGameIds as Record<string, unknown>)[account.profile.id] as unknown[])
          .every(gameId => typeof gameId === 'string'),
      ) &&
      Object.entries(completedGameIds).every(([userId, gameIds]) =>
        accounts.some(account => this.isValidAccount(account) && account.profile.id === userId) &&
        Array.isArray(gameIds) &&
        gameIds.every(gameId => typeof gameId === 'string'),
      ) &&
      Array.isArray(data['leaderboard']) &&
      data['leaderboard'].every(entry => this.isValidLeaderboardEntry(entry));
  }

  private isLegacyData(value: unknown): value is LegacyOfflineDemoData {
    if (typeof value !== 'object' || value === null) {
      return false;
    }
    const data = value as Record<string, unknown>;
    return data['version'] === 1 &&
      Array.isArray(data['completedGameIds']) &&
      data['completedGameIds'].every(gameId => typeof gameId === 'string') &&
      Array.isArray(data['leaderboard']) &&
      data['leaderboard'].every(entry => this.isValidLeaderboardEntry(entry)) &&
      typeof data['profile'] === 'object' &&
      data['profile'] !== null;
  }

  private isValidAccount(value: unknown): value is OfflineAccount {
    if (typeof value !== 'object' || value === null) {
      return false;
    }
    const account = value as Record<string, unknown>;
    return typeof account['passwordSalt'] === 'string' &&
      typeof account['passwordHash'] === 'string' &&
      typeof account['profile'] === 'object' &&
      account['profile'] !== null &&
      this.isValidProfile(account['profile']);
  }

  private isValidProfile(value: unknown): value is User {
    if (typeof value !== 'object' || value === null) {
      return false;
    }
    const profile = value as Record<string, unknown>;
    return typeof profile['id'] === 'string' &&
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
