import { Module } from "@nestjs/common";
import { WasteCalendarController } from "./waste-calendar.controller";
import { WasteCalendarService } from "./waste-calendar.service";

@Module({ controllers: [WasteCalendarController], providers: [WasteCalendarService] })
export class WasteCalendarModule {}
