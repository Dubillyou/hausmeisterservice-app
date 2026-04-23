import { Module } from "@nestjs/common";
import { TaskEvidenceController } from "./task-evidence.controller";
import { TaskEvidenceService } from "./task-evidence.service";

@Module({
  controllers: [TaskEvidenceController],
  providers: [TaskEvidenceService],
  exports: [TaskEvidenceService],
})
export class TaskEvidenceModule {}
