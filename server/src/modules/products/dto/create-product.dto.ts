import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsEnum,
  IsArray,
  Min,
} from 'class-validator';
import { ProductStatus } from '../entities/product.entity';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty({ message: '产品编码不能为空' })
  code: string;

  @IsString()
  @IsNotEmpty({ message: '产品名称不能为空' })
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  brand?: string;

  @IsNumber()
  @Min(0, { message: '价格不能为负数' })
  price: number;

  @IsNumber()
  @IsOptional()
  @Min(0, { message: '成本不能为负数' })
  cost?: number;

  @IsString()
  @IsOptional()
  unit?: string;

  @IsNumber()
  @IsOptional()
  @Min(0, { message: '库存不能为负数' })
  stockQuantity?: number;

  @IsNumber()
  @IsOptional()
  @Min(0, { message: '最小库存不能为负数' })
  minStockLevel?: number;

  @IsString()
  @IsOptional()
  image?: string;

  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @IsArray()
  @IsOptional()
  tags?: string[];
}
