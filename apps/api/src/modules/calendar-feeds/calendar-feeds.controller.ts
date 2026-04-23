import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CalendarFeedsService } from "./calendar-feeds.service";

@Controller("calendar-feeds")
export class CalendarFeedsController {
  constructor(private readonly service: CalendarFeedsService) {}

  @Get()
  list() {
    return this.service.list();
  }

  @Post()
  create(@Body("userId") userId: string) {
    return this.service.createUserFeed(userId);
  }

  @Post(":id/revoke")
  revoke(@Param("id") id: string) {
    return this.service.revoke(id);
  }
}
