import { Controller, Get, UseGuards } from "@nestjs/common";
import { AuditLogsService } from "./audit-logs.service";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("audit-logs")
export class AuditLogsController {
  constructor(private readonly service: AuditLogsService) {}

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION)
  @Get()
  list() {
    return this.service.list();
  }
}
