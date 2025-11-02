import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsISBN, IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateBookDto { 
  @ApiProperty({ example: 'The Great Novel' }) 
  @IsNotEmpty() 
  @IsString() 
  title: string; 

  @ApiProperty({ example: '978-1-60309-502-0' })  
  @IsNotEmpty() 
  @IsISBN('13', { message: 'ISBN must be a valid ISBN-13 format' }) 
  isbn: string; 

  @ApiPropertyOptional({ example: 'Fiction' }) 
  @IsOptional() 
  @IsString() 
  genre?: string; 

  @IsOptional() 
  @ApiPropertyOptional({ example: '2023-01-01' }) 
  @IsDateString({}, { message: 'Published date must be a valid ISO date string' }) 
  publishedDate?: string; 

  @IsNotEmpty() 
  @ApiProperty({ example: '60d21b4667d0d8992e610c85' }) 
  @IsMongoId({ message: 'Invalid ID format' }) 
  authorId: string; 
} 
