import { Controller, Get, Param } from "@nestjs/common";
import { DeadlinesService } from "./deadlines.service";

@Controller()
export class DeadlinesController {
  constructor(private readonly service: DeadlinesService) {}
  @Get("objects/:objectId/deadlines") list(@Param("objectId") objectId: string) { return this.service.listByObject(objectId); }
}
