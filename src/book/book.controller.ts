import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { BookService } from './book.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { MongoIdParamDto } from 'src/common/dto/mongoid-param.dto';
import { ApiQuery } from '@nestjs/swagger';

@Controller('book')
export class BookController {
  constructor(private readonly bookService: BookService) {}

  @Post()
  create(@Body() createBookDto: CreateBookDto) { 
    return this.bookService.create(createBookDto); 
  } 

  @Get() 
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'Harry Potter' })
  @ApiQuery({ name: 'authorId', required: false, type: String, example: '507f1f77bcf86cd799439011' })
  findAll( 
    @Query('page') page?: number, 
    @Query('limit') limit?: number, 
    @Query('search') search?: string, 
    @Query('authorId') authorId?: string 
  ) { 
    return this.bookService.findAll({ page, limit, search, authorId }); 
  } 

  @Get(':id') 
  findOne(@Param() param: MongoIdParamDto) { 
    return this.bookService.findOne(param.id); 
  } 

  @Patch(':id')
  update(@Param() param: MongoIdParamDto, @Body() updateBookDto: UpdateBookDto) {
    return this.bookService.update(param.id, updateBookDto);
  } 

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param() param: MongoIdParamDto) {
    return this.bookService.remove(param.id);
  }
} 
