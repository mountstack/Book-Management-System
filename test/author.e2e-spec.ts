import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Model } from 'mongoose';
import { Author, AuthorDocument } from '../src/author/schema/author.schema';

describe('AuthorController (e2e)', () => {
  let app: INestApplication;
  let mongoServer: MongoMemoryServer;
  let authorModel: Model<AuthorDocument>;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    authorModel = moduleFixture.get<Model<AuthorDocument>>(getModelToken(Author.name));

    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));

    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await authorModel.deleteMany({});
  });

  describe('POST /author', () => {
    it('should create an author successfully with required fields', async () => {
      const createAuthorDto = {
        firstName: 'Rijwan',
        lastName: 'Hossain'
      };

      const response = await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(201);

      expect(response.body).toHaveProperty('author');
      expect(response.body.author).toHaveProperty('_id');
      expect(response.body.author.firstName).toBe('Rijwan');
      expect(response.body.author.lastName).toBe('Hossain');

      // Verify the author was actually saved in database
      const authors = await authorModel.find();
      expect(authors).toHaveLength(1);
      expect(authors[0].firstName).toBe('Rijwan');
    });

    it('should create an author successfully with all fields', async () => {
      const createAuthorDto = {
        firstName: 'Rijwan',
        lastName: 'Hossain',
        bio: 'Award-winning author of contemporary fiction',
        birthDate: '1990-01-01'
      };

      const response = await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(201);

      expect(response.body.author.firstName).toBe('Rijwan');
      expect(response.body.author.lastName).toBe('Hossain');
      expect(response.body.author.bio).toBe('Award-winning author of contemporary fiction');
      expect(response.body.author.birthDate).toBe('1990-01-01T00:00:00.000Z');

      const author = await authorModel.findOne({ firstName: 'Rijwan' });
      const authorObj = author?.toObject();
      expect(authorObj?.lastName).toBe('Hossain');
      expect(authorObj?.bio).toBe('Award-winning author of contemporary fiction');
    });

    it('should return 400 when firstName is missing', async () => {
      const createAuthorDto = {
        lastName: 'Hossain'
      };

      const response = await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(400);

      // Fixed: Use the actual error message from your DTO
      expect(response.body.message).toContain('First name is required');
    });

    it('should return 400 when lastName is missing', async () => {
      const createAuthorDto = {
        firstName: 'Rijwan'
      };

      const response = await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(400);

      expect(response.body.message).toContain('Last name is required');
    });

    it('should return 400 when firstName is empty string', async () => {
      const createAuthorDto = {
        firstName: '',
        lastName: 'Hossain'
      };

      await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(400);
    });

    it('should return 400 when lastName is empty string', async () => {
      const createAuthorDto = {
        firstName: 'Rijwan',
        lastName: ''
      };

      await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(400);
    });

    it('should return 400 when firstName is not a string', async () => {
      const createAuthorDto = {
        firstName: 123,
        lastName: 'Hossain'
      };

      const response = await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(400);

      expect(response.body.message).toContain('First name must be a string');
    });

    it('should return 400 when lastName is not a string', async () => {
      const createAuthorDto = {
        firstName: 'Rijwan',
        lastName: 123
      };

      const response = await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(400);

      expect(response.body.message).toContain('Last name must be a string');
    });

    it('should return 400 when birthDate is not a valid ISO date', async () => {
      const createAuthorDto = {
        firstName: 'Rijwan',
        lastName: 'Hossain',
        birthDate: 'invalid-date'
      };

      const response = await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(400);

      expect(response.body.message).toContain('Birth date must be a valid ISO date string');
    });

    it('should ignore extra fields not defined in DTO', async () => {
      const createAuthorDto = {
        firstName: 'Rijwan',
        lastName: 'Hossain',
        extraField: 'should be ignored',
        anotherExtra: 123
      };

      const response = await request(app.getHttpServer())
        .post('/author')
        .send(createAuthorDto)
        .expect(400);

      expect(response.body.message).toContain('property extraField should not exist');
      expect(response.body.message).toContain('property anotherExtra should not exist');
    });
  });


  describe('GET /author', () => {
    beforeEach(async () => {
      await authorModel.create([
        { firstName: 'Rijwan', lastName: 'Hossain' },
        { firstName: 'Maiesha', lastName: 'Arzu' },
        { firstName: 'Sajib Ranjan', lastName: 'Bala' },
        { firstName: 'Abdur', lastName: 'Rahman' },
        { firstName: 'Naim', lastName: 'Khan' },
        { firstName: 'Rohomot', lastName: 'jahan' },
      ]);
    });

    it('should return all authors with default pagination', async () => {
      const response = await request(app.getHttpServer())
        .get('/author')
        .expect(200);

      expect(response.body).toHaveProperty('authors');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.authors).toHaveLength(6);
      expect(response.body.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 6,
        pages: 1
      });
    });

    it('should return paginated results with custom page and limit', async () => {
      const response = await request(app.getHttpServer())
        .get('/author')
        .query({ page: 2, limit: 2 })
        .expect(200);

      expect(response.body.authors).toHaveLength(2);
      expect(response.body.pagination).toEqual({
        page: 2,
        limit: 2,
        total: 6,
        pages: 3
      });
    });

    it('should search authors by firstName', async () => {
      const response = await request(app.getHttpServer())
        .get('/author')
        .query({ search: 'Rijwan' })
        .expect(200);

      expect(response.body.authors).toHaveLength(1);
      expect(response.body.pagination.total).toBe(1);

      const firstNames = response.body.authors.map(author => author.firstName);
      expect(firstNames).toEqual(expect.arrayContaining(['Rijwan']));
    });

    it('should search authors by lastName', async () => {
      const response = await request(app.getHttpServer())
        .get('/author')
        .query({ search: 'hoSSain' })
        .expect(200);

      expect(response.body.authors).toHaveLength(1);
      expect(response.body.authors[0].lastName).toBe('Hossain');
      expect(response.body.pagination.total).toBe(1);
    });

    it('should return empty array when search finds no results', async () => {
      const response = await request(app.getHttpServer())
        .get('/author')
        .query({ search: 'undefined' })
        .expect(200);

      expect(response.body.authors).toHaveLength(0);
      expect(response.body.pagination.total).toBe(0);
      expect(response.body.pagination.pages).toBe(0);
    });

    it('should handle combined pagination and search', async () => {
      const response = await request(app.getHttpServer())
        .get('/author')
        .query({ search: 'r', page: 1, limit: 2 })
        .expect(200);

      expect(response.body.authors).toHaveLength(2);
      expect(response.body.pagination.total).toBe(5);
      expect(response.body.pagination.pages).toBe(3);
    });

    it('should handle page beyond total pages', async () => {
      const response = await request(app.getHttpServer())
        .get('/author')
        .query({ page: 10, limit: 2 })
        .expect(200);

      expect(response.body.authors).toHaveLength(0);
      expect(response.body.pagination).toEqual({
        page: 10,
        limit: 2,
        total: 6,
        pages: 3
      });
    });

    it('should validate query parameters - invalid page', async () => {
      await request(app.getHttpServer())
        .get('/author')
        .query({ page: 'invalid' })
        .expect(400);
    });

    it('should validate query parameters - invalid limit', async () => {
      await request(app.getHttpServer())
        .get('/author')
        .query({ limit: 'invalid' })
        .expect(400);
    });

    it('should reject unknown query parameters', async () => {
      await request(app.getHttpServer())
        .get('/author')
        .query({ unknown: 'param', page: 1 })
        .expect(400);
    });

    it('should work with no query parameters', async () => {
      const response = await request(app.getHttpServer())
        .get('/author')
        .expect(200);

      expect(response.body.authors).toHaveLength(6);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(10);
    });
  });
});