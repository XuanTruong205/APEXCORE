import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController session behavior', () => {
  it('logs out only the session bound to the authenticated access token', async () => {
    const authService = {
      logout: jest.fn().mockResolvedValue({ success: true }),
    };
    const controller = new AuthController(authService as unknown as AuthService);

    await (controller.logout as any)({ id: 'user-1', sessionId: 'session-1' });

    expect(authService.logout).toHaveBeenCalledWith('user-1', 'session-1');
  });
});
