import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, TransformFnParams, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsNumber, IsOptional, IsPositive, IsString, Max, Min } from 'class-validator';
import { SportCategory, Gender } from '@apexcore/types';

function parseBooleanQuery({ value, obj, key }: TransformFnParams) {
  const rawValue = obj?.[key] ?? value;
  if (rawValue === true || rawValue === 'true') return true;
  if (rawValue === false || rawValue === 'false') return false;
  return rawValue;
}

export class ProductFilterDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'Search term by name or description' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Category slug' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Brand slug' })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiPropertyOptional({ enum: SportCategory })
  @IsOptional()
  @IsEnum(SportCategory)
  sport?: SportCategory;

  @ApiPropertyOptional({ enum: Gender })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiPropertyOptional({ description: 'Size code, e.g. EU-42, APP-M' })
  @IsOptional()
  @IsString()
  size?: string;

  @ApiPropertyOptional({ description: 'Color code, e.g. BLK, WHT' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional({ description: 'Minimum price in VND' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Maximum price in VND' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Minimum rating (1-5)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({ description: 'Featured products only' })
  @IsOptional()
  @Transform(parseBooleanQuery)
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ description: 'New arrivals only' })
  @IsOptional()
  @Transform(parseBooleanQuery)
  @IsBoolean()
  isNew?: boolean;

  @ApiPropertyOptional({ description: 'In stock only' })
  @IsOptional()
  @Transform(parseBooleanQuery)
  @IsBoolean()
  inStockOnly?: boolean;

  @ApiPropertyOptional({
    enum: ['price_asc', 'price_desc', 'newest', 'rating', 'popular'],
    default: 'newest',
  })
  @IsOptional()
  @IsString()
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'rating' | 'popular' = 'newest';
}
