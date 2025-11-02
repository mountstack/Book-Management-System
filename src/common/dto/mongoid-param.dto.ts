import { IsMongoId } from 'class-validator';

export class MongoIdParamDto { 
  @IsMongoId({ message: 'Invalid ID format' })
  id: string;
} 