import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { InventoryTransactionType } from '@apexcore/types';

export class AdjustInventoryDto {
  @ApiProperty({ description: 'Variant ID' })
  @IsString()
  @IsNotEmpty()
  variantId: string;

  @ApiProperty({ example: 10, description: 'Positive to add, negative to deduct' })
  @IsInt()
  adjustment: number;

  @ApiProperty({ enum: InventoryTransactionType, default: InventoryTransactionType.ADJUSTMENT })
  @IsEnum(InventoryTransactionType)
  type: InventoryTransactionType;

  @ApiPropertyOptional({ example: 'Warehouse physical audit count correction' })
  @IsOptional()
  @IsString()
  note?: string;
}
