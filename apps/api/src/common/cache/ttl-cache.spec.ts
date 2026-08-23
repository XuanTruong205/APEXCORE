import { TtlCache } from './ttl-cache';

describe('TtlCache', () => {
  afterEach(() => jest.useRealTimers());

  it('coalesces concurrent requests for the same key', async () => {
    const cache = new TtlCache();
    const factory = jest.fn().mockResolvedValue(42);

    await expect(
      Promise.all([
        cache.getOrCreate('catalog', 1_000, factory),
        cache.getOrCreate('catalog', 1_000, factory),
      ]),
    ).resolves.toEqual([42, 42]);

    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('refreshes expired values and drops rejected promises', async () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-08-21T00:00:00Z'));
    const cache = new TtlCache();
    const factory = jest
      .fn<Promise<number>, []>()
      .mockRejectedValueOnce(new Error('database unavailable'))
      .mockResolvedValueOnce(7)
      .mockResolvedValueOnce(9);

    await expect(cache.getOrCreate('catalog', 1_000, factory)).rejects.toThrow(
      'database unavailable',
    );
    await expect(cache.getOrCreate('catalog', 1_000, factory)).resolves.toBe(7);

    jest.advanceTimersByTime(1_001);
    await expect(cache.getOrCreate('catalog', 1_000, factory)).resolves.toBe(9);
    expect(factory).toHaveBeenCalledTimes(3);
  });
});
