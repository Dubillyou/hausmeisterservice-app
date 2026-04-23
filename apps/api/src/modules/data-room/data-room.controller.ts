import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { DataRoomArchiveService } from "./data-room.service";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { SystemRoleCode } from "@hausmeisterservice/types";
import { DataRoomQueryDto } from "./dto/data-room-query.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("data-room")
export class DataRoomController {
  constructor(private readonly service: DataRoomArchiveService) {}

  @Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION)
  @Get("objects/:objectId")
  getObjectArchive(@Param("objectId") objectId: string, @Query() query: DataRoomQueryDto) {
    return this.service.getObjectArchive(objectId, query);
  }
}
