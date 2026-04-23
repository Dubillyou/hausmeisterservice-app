import { Global, Module } from "@nestjs/common";
import { CompletionValidationService } from "./services/completion-validation.service";
import { AuditLoggerService } from "./services/audit-logger.service";
import { StorageService } from "./services/storage.service";
import { ProtocolRenderService } from "./services/protocol-render.service";
import { CalendarFeedsDomainService } from "./services/calendar-feeds-domain.service";
import { DataRoomService } from "./services/data-room.service";
import { TaskProtocolSnapshotService } from "./services/task-protocol-snapshot.service";
import { TaskWorkflowService } from "./services/task-workflow.service";
import { NotificationDispatchService } from "./services/notification-dispatch.service";

@Global()
@Module({
  providers: [
    CompletionValidationService,
    AuditLoggerService,
    StorageService,
    ProtocolRenderService,
    CalendarFeedsDomainService,
    DataRoomService,
    TaskProtocolSnapshotService,
    TaskWorkflowService,
    NotificationDispatchService,
  ],
  exports: [
    CompletionValidationService,
    AuditLoggerService,
    StorageService,
    ProtocolRenderService,
    CalendarFeedsDomainService,
    DataRoomService,
    TaskProtocolSnapshotService,
    TaskWorkflowService,
    NotificationDispatchService,
  ],
})
export class DomainModule {}
