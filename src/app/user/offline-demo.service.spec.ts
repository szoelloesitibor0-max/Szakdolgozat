import { DEFAULT_BACKGROUND_ID, DEFAULT_CARD_BACK_ID } from '../store/store.catalog';
import { OfflineDemoService } from './offline-demo.service';

describe('OfflineDemoService', () => {
  const storageKey = 'svindli-offline-demo-v1';
  let service: OfflineDemoService;

  beforeEach(() => {
    window.localStorage.removeItem(storageKey);
    service = new OfflineDemoService();
  });

  it('creates a seeded demo profile and persists it across service instances', () => {
    const profile = service.loadProfile();

    expect(profile.id).toBe('offline-demo-player');
    expect(profile.coins).toBe(60);
    expect(profile.backgrounds).toEqual([DEFAULT_BACKGROUND_ID]);
    expect(profile.cardBacks).toEqual([DEFAULT_CARD_BACK_ID]);
    expect(new OfflineDemoService().loadProfile()).toEqual(profile);
    expect(service.loadLeaderboard().length).toBe(3);
  });

  it('records a game once and updates the persisted profile and leaderboard', () => {
    expect(service.recordGameResult('offline-demo-player', 'game-1', 'win', 'computer')).toBeTrue();
    expect(service.recordGameResult('offline-demo-player', 'game-1', 'win', 'computer')).toBeFalse();

    const restartedService = new OfflineDemoService();
    const profile = restartedService.loadProfile();
    expect(profile.coins).toBe(75);
    expect(profile.gamesPlayed).toBe(4);
    expect(profile.wins).toBe(3);
    expect(restartedService.loadLeaderboard().find(entry => entry.id === profile.id)?.points)
      .toBe(profile.points);
  });

  it('purchases and equips catalog items using the local profile balance', () => {
    const purchased = service.purchaseStoreItem('felt-blue');
    expect(purchased.coins).toBe(45);
    expect(purchased.backgrounds).toContain('felt-blue');
    expect(service.equipStoreItem('felt-blue').selectedBackground).toBe('felt-blue');
    expect(new OfflineDemoService().loadProfile().selectedBackground).toBe('felt-blue');
  });

  it('reports corrupt local demo data instead of silently resetting it', () => {
    window.localStorage.setItem(storageKey, '{invalid');
    expect(() => service.loadProfile()).toThrowError(/Offline demo data is invalid/);
  });
});
