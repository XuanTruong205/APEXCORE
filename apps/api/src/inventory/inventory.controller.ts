import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { AdjustInventoryDto } from './dto/inventory.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@apexcore/types';

@ApiTags('Inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'Get inventory stock status across all variants (Admin / Staff)' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('lowStockThreshold') lowStockThreshold?: number,
    @Query('search') search?: string,
  ) {
    return this.inventoryService.findAll(
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
      lowStockThreshold ? Number(lowStockThreshold) : 5,
      search,
    );
  }

  @Post('adjust')
  @ApiOperation({ summary: 'Manually adjust stock quantity with audit logging (Admin / Staff)' })
  async adjustStock(@Body() dto: AdjustInventoryDto) {
    return this.inventoryService.adjustStock(dto);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get inventory audit transaction log (Admin / Staff)' })
  async getTransactions(
    @Query('variantId') variantId?: string,
    @Query('limit') limit?: number,
  ) {
    return this.inventoryService.getTransactions(variantId, limit ? Number(limit) : 50);
  }
}
