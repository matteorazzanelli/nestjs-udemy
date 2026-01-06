import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MessageFormatterService } from './message-formatter/message-formatter.service';
import { LoggerService } from './logger/logger.service';
import { TasksModule } from './tasks/tasks.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { appConfig } from './config/app.config';
import { appConfigSchema } from './config/config.types';
import { typeOrmConfig } from './config/database.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypedConfigService } from './config/typed-config.service';
import { Task } from './tasks/task.entity';
import { User } from './users/user.entity';
import { TaskLabel } from './tasks/task-label.entity';
import { authConfig } from './config/auth.config';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // TypeOrmModule.forRoot(typeOrmConfig()), 
    // this doesn't work as expected if ConfigModule is called before ConfigModule.forRoot
    TypeOrmModule.forRootAsync({
      // forRootAsync ensures config is loaded before db connection
      imports: [ConfigModule], 
      inject: [ConfigService], // if more than one dependency, then use the same order in useFactory
      // where to inject service? in the root module through useFactory
      // we use DI to register the module
      useFactory: async (configService: TypedConfigService) => ({ // it's ok since TypedConfigService extends ConfigService: see providers section
        // the task of this function returns an object with the actual settings
        ...configService.get('database'),
        entities: [Task, User, TaskLabel],
      }),
    }), 
    ConfigModule.forRoot({ // this only take the env vars
      isGlobal: true, // make it global
      load: [appConfig, typeOrmConfig, authConfig], // load config before it runs
      envFilePath: '.env',
      validationSchema: appConfigSchema,
      validationOptions: {
        // allowUnknown: true,
        abortEarly: true
      }
    }),
    TasksModule,
    UsersModule
  ],
  controllers: [AppController],
  providers: [AppService, MessageFormatterService, LoggerService, {
    // tell nestjs that when it sees TypedConfigService it should inject a specific class not a service
    provide: TypedConfigService, // since we don't want this as an actual service, we only want it as a type
    useExisting: ConfigService, // and what should be injected is this actual existing provider
  }],
})
export class AppModule {}
