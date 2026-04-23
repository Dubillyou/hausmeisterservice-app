import { Module } from "@nestjs/common";
import { DocumentsController } from "./documents.controller";
import { DocumentsService } from "./documents.service";
import { StorageController } from "./storage.controller";

@Module({
  controllers: [DocumentsController, StorageController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
