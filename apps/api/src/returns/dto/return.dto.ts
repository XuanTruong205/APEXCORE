import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ReturnStatus } from '@apexcore/types';

export class CreateReturnItemDto {
  @ApiProperty({ description: 'The order-item ID to return' })
  @IsString()
  @IsNotEmpty()
  orderItemId: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ description: 'Line-specific return reason' })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class ReturnInspectionItemDto {
  @ApiProperty({ description: 'Return-item ID' })
  @IsString()
  @IsNotEmpty()
  returnItemId: string;

  @ApiProperty({ description: 'Whether the inspected item may be returned to sellable inventory' })
  @IsBoolean()
  restockable: boolean;
}

export class CreateReturnRequestDto {
  @ApiProperty({ description: 'Order ID' })
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty({ example: 'Defective item / Incorrect size received' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiPropertyOptional({ example: 'The shoe box was crushed and the sole detached.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ type: [CreateReturnItemDto], description: 'Items to return; defaults to all order lines for backward compatibility' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateReturnItemDto)
  items?: CreateReturnItemDto[];
}

export class UpdateReturnStatusDto {
  @ApiProperty({ enum: ReturnStatus })
  @IsEnum(ReturnStatus)
  status: ReturnStatus;

  @ApiPropertyOptional({ type: [ReturnInspectionItemDto], description: 'Required when status is RECEIVED' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReturnInspectionItemDto)
  items?: ReturnInspectionItemDto[];

  @ApiPropertyOptional({ minimum: 0, description: 'Refund amount in VND; defaults to returned line value' })
  @IsOptional()
  @IsInt()
  @Min(0)
  refundAmount?: number;

  @ApiPropertyOptional({ description: 'Gateway or manual refund reference; required when status is REFUNDED' })
  @IsOptional()
  @IsString()
  refundReference?: string;
}
