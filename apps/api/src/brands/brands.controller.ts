import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Header,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BrandsService } from './brands.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, Public } from '../common/decorators/roles.decorator';
import { Role } from '@apexcore/types';

@ApiTags('Brands')
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Public()
  @Get()
  @Header('Cache-Control', 'public, max-age=120, stale-while-revalidate=300')
  @ApiOperation({ summary: 'Get all active sports brands' })
  async findAll() {
    return this.brandsService.findAll();
  }

  @Public()
  @Get(':slug')
  @Header('Cache-Control', 'public, max-age=120, stale-while-revalidate=300')
  @ApiOperation({ summary: 'Get brand details by slug' })
  async findBySlug(@Param('slug') slug: string) {
    return this.brandsService.findBySlug(slug);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Create brand (Admin / Staff)' })
  async create(@Body() body: { name: string; slug: string; logo?: string; description?: string }) {
    return this.brandsService.create(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Update brand (Admin / Staff)' })
  async update(
    @Param('id') id: string,
    @Body() body: { name?: string; slug?: string; logo?: string; description?: string; active?: boolean },
  ) {
    return this.brandsService.update(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Delete brand (Admin only)' })
  async delete(@Param('id') id: string) {
    return this.brandsService.delete(id);
  }
}
