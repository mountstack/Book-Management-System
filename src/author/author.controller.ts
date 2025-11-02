import { Controller, Get, Post, Body, Patch, Param, Delete, HttpStatus, HttpCode, Query } from '@nestjs/common';
import { AuthorService } from './author.service';
import { CreateAuthorDto } from './dto/create-author.dto';
import { UpdateAuthorDto } from './dto/update-author.dto'; 
import { MongoIdParamDto } from 'src/common/dto/mongoid-param.dto';
import { ApiQuery } from '@nestjs/swagger';
import { AuthorQueryDto } from './dto/author-query.dto';

@Controller('author')
export class AuthorController {
  constructor(private readonly authorService: AuthorService) {} 

  @Post() 
  create(@Body() createAuthorDto: CreateAuthorDto) {
    return this.authorService.create(createAuthorDto);
  }

  @Get()
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'John' })
  findAll(@Query() query: AuthorQueryDto) { 
    return this.authorService.findAll(query);
  } 

  @Get(':id')
  findOne(@Param() param: MongoIdParamDto) {
    return this.authorService.findOne(param.id);
  } 

  @Patch(':id') 
  update(@Param() param: MongoIdParamDto, @Body() updateAuthorDto: UpdateAuthorDto) {
    return this.authorService.update(param.id, updateAuthorDto);
  } 

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param() param: MongoIdParamDto) {
    return this.authorService.remove(param.id);
  } 
}
