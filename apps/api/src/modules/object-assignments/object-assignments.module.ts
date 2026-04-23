import { Module } from "@nestjs/common";
import { ObjectAssignmentsController } from "./object-assignments.controller";
import { ObjectAssignmentsService } from "./object-assignments.service";

@Module({
  controllers: [ObjectAssignmentsController],
  providers: [ObjectAssignmentsService],
})
export class ObjectAssignmentsModule {}
