import { Module } from '@nestjs/common';
import { BookService } from './book.service';
import { BookController } from './book.controller'; 
import { MongooseModule } from '@nestjs/mongoose';
import { Book, BookSchema } from './schema/book.schema';
import { Author, AuthorSchema } from 'src/author/schema/author.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Book.name, schema: BookSchema }]), 
    MongooseModule.forFeature([{ name: Author.name, schema: AuthorSchema }]), 
  ],
  controllers: [BookController],
  providers: [BookService],
})
export class BookModule {}
