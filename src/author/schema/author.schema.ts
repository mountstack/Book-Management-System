import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AuthorDocument = HydratedDocument<Author>;

@Schema({ timestamps: true }) 
export class Author { 
	@Prop({ type: String, required: true }) 
	firstName: string; 

	@Prop({ type: String, required: true }) 
	lastName : string; 

	@Prop({ type: String }) 
	bio : string; 

	@Prop({ type: Date }) 
	birthDate  : Date; 
} 

export const AuthorSchema = SchemaFactory.createForClass(Author); 
