import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { DocumentsService } from "./documents.service";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { DocumentListQueryDto } from "./dto/document-list-query.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { CurrentUser } from "../../common/current-user.decorator";
import { JwtTokenPayload } from "@hausmeisterservice/auth";
import { SystemRoleCode } from "@hausmeisterservice/types";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class DocumentsController {
  constructor(private readonly service: DocumentsService) {}

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Get("objects/:objectId/documents")
  list(@Param("objectId") objectId: string, @Query() query: DocumentListQueryDto) {
    return this.service.listByObject(objectId, query);
  }

  @Roles(
    SystemRoleCode.SUPERADMIN,
    SystemRoleCode.ADMINISTRATION,
    SystemRoleCode.OBJECT_MANAGER,
    SystemRoleCode.DEPUTY,
    SystemRoleCode.EXTERNAL_PROVIDER,
  )
  @Post("documents")
  create(@Body() body: CreateDocumentDto, @CurrentUser() user: JwtTokenPayload) {
    return this.service.create(body, { userId: user?.sub, personId: user?.personId });
  }
}
