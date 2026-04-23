import { Controller, Get, UseGuards } from "@nestjs/common";
import { RolesService } from "./roles.service";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("roles")
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION)
  @Get()
  list() {
    return this.rolesService.list();
  }
}
