import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BookDocument = HydratedDocument<Book>;

@Schema({ timestamps: true }) 
export class Book { 
  @Prop({ type: String, required: true }) 
  title: string; 

  @Prop({ type: String, unique: true, required: true }) 
  isbn : string; 

  @Prop({ type: String }) 
  genre  : string; 

  @Prop({ type: Date }) 
  publishedDate : Date; 

  @Prop({ type: Types.ObjectId, ref: 'Author', required: true }) 
  author: Types.ObjectId; 
} 

export const BookSchema = SchemaFactory.createForClass(Book); 