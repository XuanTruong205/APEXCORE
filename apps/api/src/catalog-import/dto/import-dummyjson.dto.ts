import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, Min } from 'class-validator';

export class ImportDummyJsonProductsDto {
  @ApiProperty({ example: [144, 145], description: 'Danh sách mã sản phẩm DummyJSON cần nhập.' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @IsInt({ each: true })
  @Min(1, { each: true })
  ids: number[];
}
