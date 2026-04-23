import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { TaskSubmissionsService } from "./task-submissions.service";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import { RolesGuard } from "../../common/roles.guard";
import { Roles } from "../../common/roles.decorator";
import { CurrentUser } from "../../common/current-user.decorator";
import { JwtTokenPayload } from "@hausmeisterservice/auth";
import { SystemRoleCode } from "@hausmeisterservice/types";
import { ReviewTaskSubmissionDto } from "./dto/review-task-submission.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(SystemRoleCode.SUPERADMIN, SystemRoleCode.ADMINISTRATION)
@Controller("reviews")
export class ReviewsController {
  constructor(private readonly service: TaskSubmissionsService) {}

  @Get("queue")
  queue() {
    return this.service.reviewQueue();
  }

  @Post("submissions/:submissionId/approve")
  approve(
    @Param("submissionId") submissionId: string,
    @Body() body: ReviewTaskSubmissionDto,
    @CurrentUser() user: JwtTokenPayload,
  ) {
    return this.service.approve(submissionId, body, {
      userId: user?.sub,
      personId: user?.personId,
      roles: user?.roles,
    });
  }

  @Post("submissions/:submissionId/reject")
  reject(
    @Param("submissionId") submissionId: string,
    @Body() body: ReviewTaskSubmissionDto,
    @CurrentUser() user: JwtTokenPayload,
  ) {
    return this.service.reject(submissionId, body, {
      userId: user?.sub,
      personId: user?.personId,
      roles: user?.roles,
    });
  }
}
