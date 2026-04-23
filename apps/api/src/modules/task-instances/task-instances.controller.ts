import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { TaskInstancesService } from "./task-instances.service";
import { CreateTaskInstanceDto } from "./dto/create-task-instance.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";
import { CurrentUser } from "../../common/current-user.decorator";
import { JwtTokenPayload } from "@hausmeisterservice/auth";
import { TaskListQueryDto } from "./dto/task-list-query.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class TaskInstancesController {
  constructor(private readonly service: TaskInstancesService) {}

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Get("tasks")
  list(@Query() query: TaskListQueryDto) {
    return this.service.list(query);
  }

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Get("objects/:objectId/tasks")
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
  @Get("tasks/:id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION, SystemRoleCode.OBJECT_MANAGER)
  @Post("tasks")
  create(@Body() body: CreateTaskInstanceDto, @CurrentUser() user: JwtTokenPayload) {
    return this.service.create(body, { userId: user?.sub, personId: user?.personId });
  }

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Post("tasks/:id/start")
  start(@Param("id") id: string, @CurrentUser() user: JwtTokenPayload) {
    return this.service.start(id, { userId: user?.sub, personId: user?.personId, roles: user?.roles });
  }

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Post("tasks/:id/request-review")
  requestReview(@Param("id") id: string, @CurrentUser() user: JwtTokenPayload) {
    return this.service.requestReview(id, {
      userId: user?.sub,
      personId: user?.personId,
      roles: user?.roles,
    });
  }

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Post("tasks/:id/complete")
  complete(@Param("id") id: string, @CurrentUser() user: JwtTokenPayload) {
    return this.service.complete(id, { userId: user?.sub, personId: user?.personId, roles: user?.roles });
  }
}
