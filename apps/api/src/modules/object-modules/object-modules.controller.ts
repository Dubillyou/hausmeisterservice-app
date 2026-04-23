import { Body, Controller, Get, Param, Put, UseGuards } from "@nestjs/common";
import { ObjectModulesService } from "./object-modules.service";
import { UpdateObjectModulesDto } from "./dto/update-object-modules.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION, SystemRoleCode.OBJECT_MANAGER, SystemRoleCode.DEPUTY)
@Controller()
export class ObjectModulesController {
  constructor(private readonly service: ObjectModulesService) {}

  @Get("objects/:objectId/modules")
  list(@Param("objectId") objectId: string) {
    return this.service.listByObject(objectId);
  }

  @Put("objects/:objectId/modules")
  replace(@Param("objectId") objectId: string, @Body() body: UpdateObjectModulesDto) {
    return this.service.replaceModules(objectId, body);
  }
}
