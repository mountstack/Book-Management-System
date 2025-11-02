import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Book, BookDocument } from './schema/book.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ErrorHandler } from 'src/common/error-handler';
import { Author, AuthorDocument } from 'src/author/schema/author.schema';

@Injectable() 
export class BookService { 
  constructor( 
    @InjectModel(Book.name) private readonly bookModel: Model<BookDocument>, 
    @InjectModel(Author.name) private readonly authorModel: Model<AuthorDocument> 
  ) { } 

  async create(createBookDto: CreateBookDto): Promise<{ book: Book }> {
    try {
      const { authorId, ...bookData } = createBookDto;

      // Verify if author exists 
      const author = await this.authorModel.findById(authorId).lean();
      if (!author) {
        throw ErrorHandler.BadRequestException("Author doesn't exist");
      } 

      const createdBook = await this.bookModel.create({
        ...bookData,
        author: authorId
      })

      return { 
        book: (await createdBook.populate('author', 'firstName lastName bio birthDate')).toObject()
      }; 
    } catch (error) {
      if(error instanceof BadRequestException) throw error;
      if(error.code === 11000) {
        throw ErrorHandler.Conflict('A book with this ISBN already exists');
      } 
      throw ErrorHandler.InternalServerError(error?.message || 'Failed to create a book');
    }
  } 

  async findAll(query: { 
    page?: number; 
    limit?: number; 
    search?: string; 
    authorId?: string; 
  }): Promise<{ 
    books: Book[]; 
    pagination: { 
      page: number; 
      limit: number; 
      total: number; 
      pages: number; 
    } 
  }> { 
    try { 
      const { page = 1, limit = 10, search, authorId } = query;
      const skip = (page - 1) * limit; 

      const filter: any = {};

      if(search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { isbn: { $regex: search, $options: 'i' } }
        ]; 
      } 

      if(authorId) {
        filter.author = authorId;
      } 

      const [books, total] = await Promise.all([
        this.bookModel
          .find(filter)
          .populate('author', 'firstName lastName')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        this.bookModel.countDocuments(filter)
      ]); 

      const pages = Math.ceil(total / limit);

      return { 
        books, 
        pagination: { page: Number(page), limit: Number(limit), total, pages } 
      } 
    } catch (error) { 
      throw ErrorHandler.BadRequestException(error?.message || 'Failed to fetch books'); 
    } 
  } 

  async findOne(id: string): Promise<{ book: Book }> {
    try {
      const book = await this.bookModel.findById(id).populate('author', 'firstName lastName bio birthDate').lean();
      if(!book) {
        throw ErrorHandler.NotFoundException('Author not found');
      } 
      return { book };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw ErrorHandler.InternalServerError(error?.message || 'Failed to fetch author');
    } 
  } 

  async update(id: string, updateBookDto: UpdateBookDto): Promise<{ book: Book }> {
    try {
      const updatedBook = await this.bookModel.findByIdAndUpdate(id, updateBookDto, {
        new: true,
        runValidators: true,
      }).lean();

      if(!updatedBook) { 
        throw ErrorHandler.NotFoundException('Book not found');
      }
      return {
        book: updatedBook
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw ErrorHandler.InternalServerError(error?.message || 'Failed to update book');
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const deletedBook = await this.bookModel.findByIdAndDelete(id);
      if (!deletedBook) {
        throw ErrorHandler.NotFoundException(`Book not found`);
      }
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw ErrorHandler.InternalServerError(error.message || 'Failed to delete book');
    }
  } 
} 
