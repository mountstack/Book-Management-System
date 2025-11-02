import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateAuthorDto {
    @ApiProperty({ example: 'John' })
    @IsNotEmpty({ message: 'First name is required' })
    @IsString({ message: 'First name must be a string' })
    firstName: string; 

    @ApiProperty({ example: 'Doe' })
    @IsNotEmpty({ message: 'Last name is required' })
    @IsString({ message: 'Last name must be a string' })
    lastName: string;

    @ApiPropertyOptional({ example: 'Award-winning author...' })
    @IsOptional() 
    @IsString({ message: 'Bio must be a string' })
    bio?: string;

    @ApiPropertyOptional({ example: '1990-01-01' })
    @IsOptional()
    @IsDateString({}, { message: 'Birth date must be a valid ISO date string' }) 
    birthDate?: string;
} 
