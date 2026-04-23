import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { TaskEvidenceService } from "./task-evidence.service";
import { CreateTaskEvidenceDto } from "./dto/create-task-evidence.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";
import { CurrentUser } from "../../common/current-user.decorator";
import { JwtTokenPayload } from "@hausmeisterservice/auth";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("tasks/:taskId/evidence")
export class TaskEvidenceController {
  constructor(private readonly service: TaskEvidenceService) {}

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Get()
  list(@Param("taskId") taskId: string) {
    return this.service.listByTask(taskId);
  }

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Post()
  create(
    @Param("taskId") taskId: string,
    @Body() body: CreateTaskEvidenceDto,
    @CurrentUser() user: JwtTokenPayload,
  ) {
    return this.service.create(taskId, body, {
      userId: user?.sub,
      personId: user?.personId,
      roles: user?.roles,
    });
  }
}
