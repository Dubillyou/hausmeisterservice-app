import { Controller, Get, Param } from "@nestjs/common";
import { WasteCalendarService } from "./waste-calendar.service";

@Controller()
export class WasteCalendarController {
  constructor(private readonly service: WasteCalendarService) {}
  @Get("objects/:objectId/waste-calendar") list(@Param("objectId") objectId: string) { return this.service.listByObject(objectId); }
}
