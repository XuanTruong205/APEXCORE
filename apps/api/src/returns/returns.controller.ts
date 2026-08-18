import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReturnsService } from './returns.service';
import { CreateReturnRequestDto, UpdateReturnStatusDto } from './dto/return.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@apexcore/types';

@ApiTags('Returns')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('returns')
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit return/exchange request for delivered order' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateReturnRequestDto,
  ) {
    return this.returnsService.create(userId, dto);
  }

  @Get('my-returns')
  @ApiOperation({ summary: 'Get current user return requests' })
  async getUserReturns(@CurrentUser('id') userId: string) {
    return this.returnsService.getUserReturns(userId);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Get('admin/all')
  @ApiOperation({ summary: 'Get all return requests (Admin / Staff)' })
  async findAllAdmin() {
    return this.returnsService.findAllAdmin();
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Patch('admin/:id/status')
  @ApiOperation({ summary: 'Update return request status (Admin / Staff)' })
  async updateStatus(
    @Param('id') returnId: string,
    @Body() dto: UpdateReturnStatusDto,
    @CurrentUser('id') actorId: string,
  ) {
    return this.returnsService.updateStatus(returnId, dto, actorId);
  }
}
