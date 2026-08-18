import { api } from './api-client';

class MemoryStorage {
  private readonly values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  clear() {
    this.values.clear();
  }
}

const response = (status: number, body: unknown) =>
  ({
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  }) as Response;

describe('ApiClient authentication recovery', () => {
  const storage = new MemoryStorage();

  beforeEach(() => {
    storage.clear();
    Object.defineProperty(globalThis, 'window', {
      value: {},
      configurable: true,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      configurable: true,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete (globalThis as any).window;
    delete (globalThis as any).localStorage;
  });

  it('shares one token refresh across concurrent unauthorized requests', async () => {
    storage.setItem('apexcore_access_token', 'expired-access');
    storage.setItem('apexcore_refresh_token', 'current-refresh');

    let releaseRefresh!: (value: Response) => void;
    const pendingRefresh = new Promise<Response>((resolve) => {
      releaseRefresh = resolve;
    });
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(
      async (input, init) => {
        const url = String(input);
        if (url.endsWith('/auth/refresh')) return pendingRefresh;

        const authorization = (init?.headers as Record<string, string>)?.Authorization;
        if (authorization === 'Bearer renewed-access') {
          return response(200, { success: true, data: { ok: true } });
        }
        return response(401, { success: false, message: 'Unauthorized' });
      },
    );

    const requests = Promise.all([api.get('/orders'), api.get('/wishlist')]);
    await new Promise<void>((resolve) => setImmediate(resolve));

    const refreshCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).endsWith('/auth/refresh'),
    );

    try {
      expect(refreshCalls).toHaveLength(1);
    } finally {
      releaseRefresh(
        response(200, {
          success: true,
          data: {
            accessToken: 'renewed-access',
            refreshToken: 'renewed-refresh',
          },
        }),
      );
      await requests;
    }
  });
});
