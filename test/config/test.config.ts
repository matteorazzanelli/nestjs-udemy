// if we use app.e2e-spec.ts file with defaults, 
// the result is that the database is wiped out at each run of the tests
// and it is suboptimal
// to avoid, we have to create a specific config file for the tests

export const testConfig = {
  database: {
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'postgres',
    database: 'tasks_e2e',
    synchronize: true,
  },
  app: {
    messagePrefix: '',
  },
  auth: {
    jwt: {
      secret: 'secret-123',
      expiresIn: 60,
    }
  }
};