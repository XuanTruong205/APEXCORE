import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  Header,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { ProductFilterDto } from './dto/product-filter.dto';
import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, Public } from '../common/decorators/roles.decorator';
import { Role } from '@apexcore/types';
import { ProductStatus } from '@prisma/client';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  @Header('Cache-Control', 'public, max-age=15, stale-while-revalidate=60')
  @ApiOperation({ summary: 'List and filter active products with pagination & facets' })
  async findAll(@Query() filters: ProductFilterDto) {
    return this.productsService.findAll(filters);
  }

  @Public()
  @Get('facets')
  @Header('Cache-Control', 'public, max-age=120, stale-while-revalidate=300')
  @ApiOperation({ summary: 'Get all available filter facets (brands, categories, colors, sizes)' })
  async getFacets() {
    return this.productsService.getFacets();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth()
  @Get('admin/all')
  @ApiOperation({ summary: 'List products of every status for administration' })
  async findAllForAdmin(@Query('status') status?: ProductStatus) {
    return this.productsService.findAllForAdmin(status);
  }

  @Public()
  @Get(':slug')
  @Header('Cache-Control', 'public, max-age=15, stale-while-revalidate=60')
  @ApiOperation({ summary: 'Get product detail by slug with variants and rating breakdown' })
  async findBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Public()
  @Get(':slug/related')
  @Header('Cache-Control', 'public, max-age=30, stale-while-revalidate=120')
  @ApiOperation({ summary: 'Get related products recommendation' })
  async findRelated(@Param('slug') slug: string, @Query('limit') limit?: number) {
    return this.productsService.findRelated(slug, limit ? Number(limit) : 4);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Create new product with images & variants (Admin / Staff)' })
  async create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Update product (Admin / Staff)' })
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Archive product (Admin only)' })
  async delete(@Param('id') id: string) {
    return this.productsService.delete(id);
  }
}
