import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { TaskTemplatesService } from "./task-templates.service";
import { CreateTaskTemplateDto } from "./dto/create-task-template.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("task-templates")
export class TaskTemplatesController {
  constructor(private readonly service: TaskTemplatesService) {}

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Get()
  list() {
    return this.service.list();
  }

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION)
  @Post()
  create(@Body() body: CreateTaskTemplateDto) {
    return this.service.create(body);
  }
}
