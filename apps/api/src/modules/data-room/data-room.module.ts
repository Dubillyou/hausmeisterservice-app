import { Module } from "@nestjs/common";
import { DataRoomController } from "./data-room.controller";
import { DataRoomArchiveService } from "./data-room.service";

@Module({
  controllers: [DataRoomController],
  providers: [DataRoomArchiveService],
  exports: [DataRoomArchiveService],
})
export class DataRoomModule {}
