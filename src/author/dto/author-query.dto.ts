import { Type } from "class-transformer";
import { IsOptional, IsString, Max, Min } from "class-validator";

export class AuthorQueryDto {
  @IsOptional() 
  @Type(() => Number)
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  @IsOptional() 
  @Type(() => Number)
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;
}
