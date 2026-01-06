import { SetMetadata } from "@nestjs/common";
import { Role } from "../role.enum";

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
// we use spread operator so we can pass multiple roles