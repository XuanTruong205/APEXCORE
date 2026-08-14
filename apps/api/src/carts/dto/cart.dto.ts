import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsPositive, IsString, Min } from 'class-validator';

export class AddToCartDto {
  @ApiProperty({ description: 'Product Variant ID' })
  @IsString()
  @IsNotEmpty({ message: 'Variant ID is required' })
  variantId: string;

  @ApiProperty({ default: 1, minimum: 1 })
  @IsInt()
  @IsPositive({ message: 'Quantity must be at least 1' })
  quantity: number;
}

export class UpdateCartItemDto {
  @ApiProperty({ default: 1, minimum: 1 })
  @IsInt()
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity: number;
}
