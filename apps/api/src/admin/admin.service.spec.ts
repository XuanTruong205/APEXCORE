import { NotFoundException } from '@nestjs/common';
import { Role } from '@apexcore/types';
import { PrismaService } from '../prisma/prisma.service';
import { AdminService, calculatePercentageChange } from './admin.service';

describe('AdminService', () => {
  const user = {
    count: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    updateMany: jest.fn(),
  };
  const service = new AdminService({ user } as unknown as PrismaService);

  beforeEach(() => jest.clearAllMocks());

  it('calculates real period-over-period growth without dividing by zero', () => {
    expect(calculatePercentageChange(150, 100)).toBe(50);
    expect(calculatePercentageChange(50, 100)).toBe(-50);
    expect(calculatePercentageChange(0, 0)).toBe(0);
    expect(calculatePercentageChange(5, 0)).toBe(100);
  });

  it('only lists customer accounts and clamps pagination', async () => {
    user.count.mockResolvedValue(1);
    user.findMany.mockResolvedValue([{ id: 'customer-1' }]);

    const result = await service.getAllUsers(0, 500, 'runner');

    expect(result.meta).toEqual({ page: 1, limit: 100, total: 1, totalPages: 1 });
    expect(user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 100,
        where: expect.objectContaining({ role: Role.CUSTOMER }),
      }),
    );
  });

  it('does not allow the customer endpoint to modify privileged accounts', async () => {
    user.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.toggleUserStatus('admin-1', false)).rejects.toThrow(
      NotFoundException,
    );
    expect(user.findUnique).not.toHaveBeenCalled();
  });
});
