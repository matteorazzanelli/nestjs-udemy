import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { AppConfig } from "./app.config";
import * as Joi from 'joi';
import { AuthConfig } from "./auth.config";

// validate env variables not the structure
export const appConfigSchema = Joi.object({
  APP_MESSAGE_PREFIX: Joi.string().required().default('Hello'),
  DB_HOST: Joi.string().required().default('localhost'),
  DB_PORT: Joi.number().required().default(5432),
  DB_USER: Joi.string().required().default('postgres'),
  DB_PASSWORD: Joi.string().required().default('postgres'),
  DB_DATABASE: Joi.string().required().default('tasks'),
  DB_SYNC: Joi.boolean().required(),
  JWT_SECRET: Joi.string().required(),
  JWT_EXPIRES_IN: Joi.string().required(),
})

export interface ConfigType {
  app: AppConfig,
  database: TypeOrmModuleOptions,
  auth: AuthConfig
}