import { DEFAULT_BACKGROUND_ID, DEFAULT_CARD_BACK_ID } from '../store/store.catalog';
import { OFFLINE_DEMO_PASSWORD, OfflineDemoService } from './offline-demo.service';

describe('OfflineDemoService', () => {
  const storageKey = 'svindli-offline-demo-v1';
  let service: OfflineDemoService;

  beforeEach(async () => {
    window.localStorage.removeItem(storageKey);
    service = new OfflineDemoService();
    await service.initialize();
  });

  it('creates a seeded demo account and restores its signed-in state', async () => {
    const profile = service.loadProfile('offline-demo-player');

    expect(profile.email).toBe('demo@offline.local');
    expect(profile.coins).toBe(60);
    expect(profile.backgrounds).toEqual([DEFAULT_BACKGROUND_ID]);
    expect(profile.cardBacks).toEqual([DEFAULT_CARD_BACK_ID]);
    expect(service.loadLeaderboard().length).toBe(3);

    service.logout();
    expect(await new OfflineDemoService().initialize()).toBeNull();
    await service.login('demo@offline.local', OFFLINE_DEMO_PASSWORD);
    expect(await new OfflineDemoService().initialize()).toEqual({
      uid: 'offline-demo-player',
      displayName: 'Demo játékos',
      email: 'demo@offline.local',
    });
  });

  it('registers local users and rejects duplicate addresses and incorrect passwords', async () => {
    const user = await service.register('Test User', 'Test@Example.com', 'test-pass');

    expect(user.displayName).toBe('Test User');
    expect(user.email).toBe('test@example.com');
    expect(service.loadProfile(user.uid).coins).toBe(0);
    await expectAsync(service.register('Duplicate', 'TEST@example.com', 'another-pass'))
      .toBeRejectedWithError(/email-already-in-use/);
    await expectAsync(service.login(user.email!, 'wrong-pass'))
      .toBeRejectedWithError(/invalid-credential/);
  });

  it('keeps profiles separate when accounts are switched', async () => {
    const user = await service.register('Test User', 'test@example.com', 'test-pass');
    expect(service.recordGameResult(user.uid, 'user-game-1', 'win', 'computer')).toBeTrue();
    service.logout();
    await service.login('demo@offline.local', OFFLINE_DEMO_PASSWORD);

    expect(service.loadProfile('offline-demo-player').coins).toBe(60);
    expect(service.loadProfile(user.uid).coins).toBe(15);
    expect(service.loadProfile(user.uid).wins).toBe(1);

    service.purchaseStoreItem('offline-demo-player', 'back-green');
    expect(service.loadProfile(user.uid).cardBacks).toEqual([DEFAULT_CARD_BACK_ID]);
    expect(service.loadLeaderboard().some(entry => entry.id === user.uid)).toBeTrue();
  });

  it('records each game once for its owning profile and updates the leaderboard', () => {
    expect(service.recordGameResult('offline-demo-player', 'game-1', 'win', 'computer')).toBeTrue();
    expect(service.recordGameResult('offline-demo-player', 'game-1', 'win', 'computer')).toBeFalse();

    const profile = new OfflineDemoService().loadProfile('offline-demo-player');
    expect(profile.coins).toBe(75);
    expect(profile.gamesPlayed).toBe(4);
    expect(profile.wins).toBe(3);
    expect(service.loadLeaderboard().find(entry => entry.id === profile.id)?.points)
      .toBe(profile.points);
  });

  it('purchases and equips catalog items for the selected local profile', () => {
    const purchased = service.purchaseStoreItem('offline-demo-player', 'felt-blue');
    expect(purchased.coins).toBe(45);
    expect(purchased.backgrounds).toContain('felt-blue');
    expect(service.equipStoreItem('offline-demo-player', 'felt-blue').selectedBackground)
      .toBe('felt-blue');
    expect(new OfflineDemoService().loadProfile('offline-demo-player').selectedBackground)
      .toBe('felt-blue');
  });

  it('migrates the existing single-profile demo data without losing progress', async () => {
    const legacy = {
      version: 1,
      profile: {
        id: 'offline-demo-player',
        name: 'Demo játékos',
        email: 'demo@offline.local',
        backgrounds: [DEFAULT_BACKGROUND_ID, 'felt-blue'],
        cardBacks: [DEFAULT_CARD_BACK_ID],
        selectedBackground: 'felt-blue',
        selectedCardBack: DEFAULT_CARD_BACK_ID,
        coins: 47,
        points: 51,
        wins: 5,
        draws: 1,
        gamesPlayed: 9,
      },
      completedGameIds: ['previous-game'],
      leaderboard: [
        { id: 'offline-demo-player', name: 'Demo játékos', points: 51, wins: 5, gamesPlayed: 9, winRate: 55.5 },
      ],
    };
    window.localStorage.setItem(storageKey, JSON.stringify(legacy));

    const migrated = new OfflineDemoService();
    await migrated.initialize();

    expect(migrated.loadProfile('offline-demo-player')).toEqual(legacy.profile);
    expect(migrated.recordGameResult('offline-demo-player', 'previous-game', 'win', 'computer')).toBeFalse();
    await migrated.login('demo@offline.local', OFFLINE_DEMO_PASSWORD);
  });

  it('reports corrupt local account data instead of resetting it', async () => {
    window.localStorage.setItem(storageKey, '{invalid');
    await expectAsync(new OfflineDemoService().initialize())
      .toBeRejectedWithError(/Offline account data is invalid/);
  });
});
