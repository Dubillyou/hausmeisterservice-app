import { Controller, Get, Param } from "@nestjs/common";
import { ContractsService } from "./contracts.service";

@Controller()
export class ContractsController {
  constructor(private readonly service: ContractsService) {}
  @Get("objects/:objectId/contracts") list(@Param("objectId") objectId: string) { return this.service.listByObject(objectId); }
}
