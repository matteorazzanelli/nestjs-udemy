// import { Test, TestingModule } from '@nestjs/testing';
// import { INestApplication } from '@nestjs/common';
import request from 'supertest';
// import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { TestSetup } from './utils/test-setup';

describe('AppController (e2e)', () => {
  // let app: INestApplication<App>;
  let testSetup: TestSetup;

  beforeEach(async () => {
    // the following means that the environment
    // will try to clean the database before each test
    // trying to create a new nestjs application
    // however, we have our custom one in the TestSetup class
    // const moduleFixture: TestingModule = await Test.createTestingModule({
    //   imports: [AppModule],
    // }).compile();

    // app = moduleFixture.createNestApplication();
    // await app.init();
    testSetup = await TestSetup.create(AppModule);
  });

  afterEach(async () => {
    await testSetup.cleanup();
  });

  afterAll(async () => {
    await testSetup.teardown();
  });

  it('/ (GET)', () => {
    return request(testSetup.app.getHttpServer())
      .get('/')
      .expect(200)
      .expect((res) => {
        expect(res.text).toContain('World!');
      });
  });
});
