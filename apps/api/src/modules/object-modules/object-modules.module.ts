import { Module } from "@nestjs/common";
import { ObjectModulesController } from "./object-modules.controller";
import { ObjectModulesService } from "./object-modules.service";

@Module({
  controllers: [ObjectModulesController],
  providers: [ObjectModulesService],
})
export class ObjectModulesModule {}
