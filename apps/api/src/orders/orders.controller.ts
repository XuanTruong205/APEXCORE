import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrderStatus, Role } from '@apexcore/types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CancelOrderDto, CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Create an idempotent transactional checkout order' })
  createOrder(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateOrderDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.ordersService.createOrder(userId, dto, idempotencyKey);
  }

  @Get()
  @ApiOperation({ summary: 'Get order history for current customer' })
  getUserOrders(@CurrentUser('id') userId: string) {
    return this.ordersService.getUserOrders(userId);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Get('admin/all')
  @ApiOperation({ summary: 'List all orders with filters and pagination' })
  findAllAdmin(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: OrderStatus,
    @Query('search') search?: string,
  ) {
    return this.ordersService.findAllAdmin(
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
      status,
      search,
    );
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Post('admin/expire-pending')
  @ApiOperation({ summary: 'Expire unpaid orders and release inventory reservations' })
  expirePending(@Query('limit') limit?: number) {
    return this.ordersService.expirePendingPayments(limit ? Number(limit) : 100);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Patch('admin/:id/status')
  @ApiOperation({ summary: 'Update order status with state-machine validation' })
  updateOrderStatusAdmin(
    @Param('id') orderId: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser('id') actorId: string,
  ) {
    return this.ordersService.updateOrderStatusAdmin(orderId, dto, actorId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one order owned by the current customer' })
  getOrderById(@CurrentUser('id') userId: string, @Param('id') orderId: string) {
    return this.ordersService.getOrderById(userId, orderId);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel an unpaid pending or confirmed order' })
  cancelOrder(
    @CurrentUser('id') userId: string,
    @Param('id') orderId: string,
    @Body() dto: CancelOrderDto,
  ) {
    return this.ordersService.cancelOrder(userId, orderId, dto);
  }
}
