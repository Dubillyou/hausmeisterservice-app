import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ObjectAssignmentsService } from "./object-assignments.service";
import { CreateObjectAssignmentDto } from "./dto/create-object-assignment.dto";
import { UpdateObjectAssignmentDto } from "./dto/update-object-assignment.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION, SystemRoleCode.OBJECT_MANAGER)
@Controller()
export class ObjectAssignmentsController {
  constructor(private readonly service: ObjectAssignmentsService) {}

  @Get("objects/:objectId/assignments")
  list(@Param("objectId") objectId: string) {
    return this.service.listByObject(objectId);
  }

  @Post("objects/:objectId/assignments")
  create(@Param("objectId") objectId: string, @Body() body: CreateObjectAssignmentDto) {
    return this.service.create({ ...body, objectId });
  }

  @Patch("assignments/:id")
  update(@Param("id") id: string, @Body() body: UpdateObjectAssignmentDto) {
    return this.service.update(id, body);
  }
}
