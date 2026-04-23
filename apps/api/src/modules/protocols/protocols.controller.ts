import { Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ProtocolsService } from "./protocols.service";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { CurrentUser } from "../../common/current-user.decorator";
import { JwtTokenPayload } from "@hausmeisterservice/auth";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class ProtocolsController {
  constructor(private readonly service: ProtocolsService) {}

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Get("objects/:objectId/protocols")
  listByObject(@Param("objectId") objectId: string) {
    return this.service.listByObject(objectId);
  }

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Get("tasks/:taskId/protocols")
  listByTask(@Param("taskId") taskId: string) {
    return this.service.listByTask(taskId);
  }

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Post("protocols/:protocolId/pdf")
  renderTicketPdf(@Param("protocolId") protocolId: string, @CurrentUser() user: JwtTokenPayload) {
    return this.service.renderTicketPdf(protocolId, user?.sub);
  }
}
