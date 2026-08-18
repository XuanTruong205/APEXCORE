import { NotFoundException } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  const notification = {
    findMany: jest.fn(),
    updateMany: jest.fn(),
  };
  const service = new NotificationsService({ notification } as never);

  beforeEach(() => jest.resetAllMocks());

  it('lists only the signed-in user notifications with a bounded page size', async () => {
    notification.findMany.mockResolvedValue([]);

    await service.findForUser('customer-1', 500);

    expect(notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'customer-1' },
        take: 100,
      }),
    );
  });

  it('does not mark a notification belonging to another user as read', async () => {
    notification.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.markRead('customer-1', 'notification-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
