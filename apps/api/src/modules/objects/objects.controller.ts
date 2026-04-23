import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ObjectsService } from "./objects.service";
import { CreateObjectDto } from "./dto/create-object.dto";
import { UpdateObjectDto } from "./dto/update-object.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("objects")
export class ObjectsController {
  constructor(private readonly objectsService: ObjectsService) {}

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION, SystemRoleCode.OBJECT_MANAGER, SystemRoleCode.DEPUTY, SystemRoleCode.EXTERNAL_PROVIDER)
  @Get()
  list() {
    return this.objectsService.list();
  }

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION, SystemRoleCode.OBJECT_MANAGER, SystemRoleCode.DEPUTY, SystemRoleCode.EXTERNAL_PROVIDER)
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.objectsService.findOne(id);
  }

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION)
  @Post()
  create(@Body() body: CreateObjectDto) {
    return this.objectsService.create(body);
  }

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION)
  @Patch(":id")
  update(@Param("id") id: string, @Body() body: UpdateObjectDto) {
    return this.objectsService.update(id, body);
  }
}
