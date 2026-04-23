import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { PersonsService } from "./persons.service";
import { CreatePersonDto } from "./dto/create-person.dto";
import { UpdatePersonDto } from "./dto/update-person.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION, SystemRoleCode.OBJECT_MANAGER, SystemRoleCode.DEPUTY)
@Controller("persons")
export class PersonsController {
  constructor(private readonly personsService: PersonsService) {}

  @Get()
  list() {
    return this.personsService.list();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.personsService.findOne(id);
  }

  @Post()
  create(@Body() body: CreatePersonDto) {
    return this.personsService.create(body);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() body: UpdatePersonDto) {
    return this.personsService.update(id, body);
  }
}
