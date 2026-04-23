import { Controller, Get, Param } from "@nestjs/common";
import { DefectsService } from "./defects.service";

@Controller()
export class DefectsController {
  constructor(private readonly service: DefectsService) {}
  @Get("objects/:objectId/defects") list(@Param("objectId") objectId: string) { return this.service.listByObject(objectId); }
}
