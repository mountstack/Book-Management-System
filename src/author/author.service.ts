import { Model } from 'mongoose';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CreateAuthorDto } from './dto/create-author.dto';
import { UpdateAuthorDto } from './dto/update-author.dto'; 
import { Author, AuthorDocument } from './schema/author.schema';
import { ErrorHandler } from '../common/error-handler'; 

@Injectable() 
export class AuthorService { 
  constructor(@InjectModel(Author.name) private readonly authorModel: Model<AuthorDocument>) {}

  async create(createAuthorDto: CreateAuthorDto): Promise<{ author: Author }> { 
    try { 
      const author = await this.authorModel.create(createAuthorDto); 

      return { 
        author: author.toObject() // Convert to plain object 
      }; 
    } catch (error) { 
      throw ErrorHandler.InternalServerError(error?.message || 'Failed to create author');
    } 
  } 

  async findAll(query: {
    page?: number;
    limit?: number;
    search?: string; 
  }): Promise<{ 
    authors: Author[]; 
    pagination: { 
      page: number; 
      limit: number; 
      total: number; 
      pages: number; 
    } 
  }> { 
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;
    try {
      const filter: any = {};
      if (search) { 
        filter.$or = [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ];
      } 

      const [authors, total] = await Promise.all([
        this.authorModel.find(filter).skip(skip).limit(limit).lean(),
        this.authorModel.countDocuments(filter)
      ]);

      return { 
        authors,
        pagination: { 
          page, 
          limit, 
          total, 
          pages: Math.ceil(total / limit) 
        } 
      }; 
    } catch (error) { 
      throw ErrorHandler.InternalServerError(error?.message || 'Failed to fetch authors');
    } 
  } 

  async findOne(id: string): Promise<{ author: Author }> { 
    try { 
      const author = await this.authorModel.findById(id).lean();
      if (!author) { 
        throw ErrorHandler.NotFoundException('Author not found');
      }

      return { author }; 
    } catch (error) { 
      if(error instanceof NotFoundException) throw error;

      throw ErrorHandler.InternalServerError(error?.message || 'Failed to fetch author');
    } 
  } 

  async update(id: string, updateAuthorDto: UpdateAuthorDto): Promise<{ author: Author }> { 
    try { 
      const updatedAuthor = await this.authorModel.findByIdAndUpdate(id, updateAuthorDto, {
        new: true,
        runValidators: true,
      }).lean();

      if (!updatedAuthor) { 
        throw ErrorHandler.NotFoundException('Author not found');
      }
      return { 
        author: updatedAuthor
      };
    } catch (error) { 
      if(error instanceof NotFoundException) throw error;
      throw ErrorHandler.InternalServerError(error?.message || 'Failed to update author');
    }
  } 

  async remove(id: string): Promise<void> { 
    try { 
      const deletedAuthor = await this.authorModel.findByIdAndDelete(id);
      
      if (!deletedAuthor) {
        throw ErrorHandler.NotFoundException(`Author not found`);
      }
    } catch (error) { 
      if(error instanceof NotFoundException) throw error;
      throw ErrorHandler.InternalServerError(error.message || 'Failed to delete author'); 
    } 
  } 
} 
