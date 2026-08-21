import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@apexcore/types';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CatalogImportService } from './catalog-import.service';
import { ImportDummyJsonProductsDto } from './dto/import-dummyjson.dto';

@ApiTags('Catalog imports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('catalog-imports')
export class CatalogImportController {
  constructor(private readonly catalogImportService: CatalogImportService) {}

  @Get('dummyjson')
  @ApiOperation({ summary: 'Preview free DummyJSON sports catalog for administrators' })
  previewDummyJsonProducts() {
    return this.catalogImportService.previewDummyJsonProducts();
  }

  @Post('dummyjson')
  @ApiOperation({ summary: 'Import selected DummyJSON products as drafts' })
  importDummyJsonProducts(@Body() dto: ImportDummyJsonProductsDto) {
    return this.catalogImportService.importDummyJsonProducts(dto.ids);
  }
}
