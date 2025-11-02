import { Test, TestingModule } from '@nestjs/testing';
import { AuthorService } from './author.service';
import { getModelToken } from '@nestjs/mongoose';
import { Author } from './schema/author.schema';
import { BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';

describe('AuthorService', () => {
  let service: AuthorService;

  const mockAuthorModel = {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    countDocuments: jest.fn()
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthorService,
        {
          provide: getModelToken(Author.name),
          useValue: mockAuthorModel,
        }
      ],
    }).compile();

    service = module.get<AuthorService>(AuthorService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('- Create Author', () => {
    it('should create an author successfully', async () => {
      const createAuthorDto = {
        firstName: 'John',
        lastName: 'Doe',
        bio: 'Author bio',
        birthDate: '1990-01-01',
      };

      const mockAuthorDoc = {
        _id: '123',
        ...createAuthorDto,
        toObject: jest.fn().mockReturnValue({
          _id: '123',
          ...createAuthorDto,
        }),
      };

      mockAuthorModel.create.mockResolvedValue(mockAuthorDoc);

      const result = await service.create(createAuthorDto);

      expect(mockAuthorModel.create).toHaveBeenCalledWith(createAuthorDto);
      expect(result).toEqual({ author: mockAuthorDoc.toObject() });
    });

    it('should throw InternalServerError when create fails', async () => {
      const createAuthorDto = {
        firstName: 'John',
        lastName: 'Doe'
      };

      mockAuthorModel.create.mockRejectedValue(new Error('DB error'));

      await expect(service.create(createAuthorDto)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('- Find All Authors', () => {
    it('should return authors with pagination', async () => {
      const query = { page: 1, limit: 2, search: 'John' };

      const mockAuthors = [
        { _id: '1', firstName: 'John', lastName: 'Doe', bio: 'Bio 1', birthDate: '1990-01-01' },
        { _id: '2', firstName: 'Johnny', lastName: 'Smith', bio: 'Bio 2', birthDate: '1985-05-05' },
      ];
      const totalAuthors = 5;

      const mockFindChain = {
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockAuthors),
      };
      mockAuthorModel.find.mockReturnValue(mockFindChain);

      mockAuthorModel.countDocuments.mockResolvedValue(totalAuthors);

      const result = await service.findAll(query);

      expect(mockAuthorModel.find).toHaveBeenCalledWith({
        $or: [
          { firstName: { $regex: 'John', $options: 'i' } },
          { lastName: { $regex: 'John', $options: 'i' } },
        ],
      });
      expect(mockFindChain.skip).toHaveBeenCalledWith(0);
      expect(mockFindChain.limit).toHaveBeenCalledWith(2);
      expect(mockFindChain.lean).toHaveBeenCalled();
      expect(mockAuthorModel.countDocuments).toHaveBeenCalledWith({
        $or: [
          { firstName: { $regex: 'John', $options: 'i' } },
          { lastName: { $regex: 'John', $options: 'i' } },
        ],
      });

      expect(result).toEqual({
        authors: mockAuthors,
        pagination: {
          page: 1,
          limit: 2,
          total: totalAuthors,
          pages: Math.ceil(totalAuthors / 2),
        },
      });
    });

    it('should throw InternalServerError when DB fails', async () => {
      mockAuthorModel.find.mockReturnValue({
        skip: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            lean: jest.fn().mockRejectedValue(new Error('DB crash'))
          })
        })
      });
      await expect(
        service.findAll({ page: 1, limit: 2, search: 'John' })
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('- Find Author By Id', () => {
    it('should return an author if found', async () => {
      const mockAuthorData = {
        _id: '123',
        firstName: 'John',
        lastName: 'Doe',
        bio: 'Author bio',
        birthDate: new Date('1990-01-01'),
      };

      mockAuthorModel.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockAuthorData),
      });

      const result = await service.findOne('123');

      expect(mockAuthorModel.findById).toHaveBeenCalledWith('123');
      expect(result).toEqual({ author: mockAuthorData });
    });

    it('should throw NotFoundException if author not found', async () => {
      mockAuthorModel.findById.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null),
      });
      await expect(service.findOne('123')).rejects.toThrow(NotFoundException);
    });

    it('should throw InternalServerError for other errors', async () => {
      mockAuthorModel.findById.mockReturnValue({
        lean: jest.fn().mockRejectedValue(new Error('DB error')),
      });
      await expect(service.findOne('123')).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('- Update Author', () => {
    it('should update an author successfully', async () => {
      const updateAuthorDto = { firstName: 'Jane' };
      const mockUpdatedAuthorData = {
        _id: '123',
        firstName: 'Jane',
        lastName: 'Doe',
        bio: 'Author bio',
        birthDate: new Date('1990-01-01'),
      };

      mockAuthorModel.findByIdAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockUpdatedAuthorData),
      });

      const result = await service.update('123', updateAuthorDto);

      expect(mockAuthorModel.findByIdAndUpdate).toHaveBeenCalledWith(
        '123',
        updateAuthorDto,
        { new: true, runValidators: true },
      );
      expect(result).toEqual({ author: mockUpdatedAuthorData });
    });

    it('should throw NotFoundException if author not found', async () => {
      mockAuthorModel.findByIdAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null),
      });

      await expect(service.update('123', { firstName: 'Jane' })).rejects.toThrow(NotFoundException);
    });

    it('should throw InternalServerError for other errors', async () => {
      mockAuthorModel.findByIdAndUpdate.mockImplementation(() => {
        throw new Error('DB error');
      });
      await expect(service.update('123', { firstName: 'Jane' })).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('- Delete Author', () => {
    it('should remove an author successfully', async () => {
      const mockDeletedAuthorData = { _id: '123', firstName: 'John', lastName: 'Doe' };
      mockAuthorModel.findByIdAndDelete.mockResolvedValue(mockDeletedAuthorData);

      await expect(service.remove('123')).resolves.toBeUndefined();
      expect(mockAuthorModel.findByIdAndDelete).toHaveBeenCalledWith('123');
    });

    it('should throw NotFoundException if author not found', async () => {
      mockAuthorModel.findByIdAndDelete.mockResolvedValue(null);

      await expect(service.remove('123')).rejects.toThrow(NotFoundException);
      expect(mockAuthorModel.findByIdAndDelete).toHaveBeenCalledWith('123');
    });

    it('should throw InternalServerError for other errors', async () => {
      mockAuthorModel.findByIdAndDelete.mockRejectedValue(new Error('DB error'));

      await expect(service.remove('123')).rejects.toThrow(InternalServerErrorException);
      expect(mockAuthorModel.findByIdAndDelete).toHaveBeenCalledWith('123');
    });
  })
}); 
