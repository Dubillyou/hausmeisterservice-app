import { SetMetadata } from "@nestjs/common";
import { SystemRoleCode } from "@hausmeisterservice/types";

export const ROLES_KEY = "roles";
export const Roles = (...roles: SystemRoleCode[]) => SetMetadata(ROLES_KEY, roles);
