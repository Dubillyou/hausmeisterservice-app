import { Module } from "@nestjs/common";
import { TaskSubmissionsController } from "./task-submissions.controller";
import { TaskSubmissionsService } from "./task-submissions.service";
import { ReviewsController } from "./reviews.controller";

@Module({
  controllers: [TaskSubmissionsController, ReviewsController],
  providers: [TaskSubmissionsService],
  exports: [TaskSubmissionsService],
})
export class TaskSubmissionsModule {}
