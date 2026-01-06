import { ConfigService } from "@nestjs/config";
import { ConfigType } from "./config.types";

// it's a convenience class, not a service...but since it is a class, we need to tell nestjs where to inject
export class TypedConfigService extends ConfigService<ConfigType> {}