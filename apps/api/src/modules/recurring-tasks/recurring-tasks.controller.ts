import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { RecurringTasksService } from "./recurring-tasks.service";
import { CreateRecurringTaskDto } from "./dto/create-recurring-task.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { CurrentUser } from "../../common/current-user.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";
import { JwtTokenPayload } from "@hausmeisterservice/auth";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class RecurringTasksController {
  constructor(private readonly service: RecurringTasksService) {}

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Get("objects/:objectId/recurring-tasks")
  list(@Param("objectId") objectId: string) {
    return this.service.listByObject(objectId);
  }

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION, SystemRoleCode.OBJECT_MANAGER)
  @Post("objects/:objectId/recurring-tasks")
  create(
    @Param("objectId") objectId: string,
    @Body() body: CreateRecurringTaskDto,
    @CurrentUser() user: JwtTokenPayload,
  ) {
    return this.service.create(
      { ...body, objectId },
      { userId: user?.sub, personId: user?.personId },
    );
  }

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION, SystemRoleCode.OBJECT_MANAGER)
  @Post("recurring-tasks/:id/materialize")
  materialize(@Param("id") id: string, @CurrentUser() user: JwtTokenPayload) {
    return this.service.materialize(id, {
      userId: user?.sub,
      personId: user?.personId,
      roles: user?.roles,
    });
  }
}
