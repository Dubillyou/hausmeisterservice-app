import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { PersonsModule } from "./modules/persons/persons.module";
import { RolesModule } from "./modules/roles/roles.module";
import { ObjectsModule } from "./modules/objects/objects.module";
import { ObjectAssignmentsModule } from "./modules/object-assignments/object-assignments.module";
import { ObjectModulesModule } from "./modules/object-modules/object-modules.module";
import { TaskTemplatesModule } from "./modules/task-templates/task-templates.module";
import { RecurringTasksModule } from "./modules/recurring-tasks/recurring-tasks.module";
import { TaskInstancesModule } from "./modules/task-instances/task-instances.module";
import { TaskSubmissionsModule } from "./modules/task-submissions/task-submissions.module";
import { TaskEvidenceModule } from "./modules/task-evidence/task-evidence.module";
import { DefectsModule } from "./modules/defects/defects.module";
import { ContractsModule } from "./modules/contracts/contracts.module";
import { DeadlinesModule } from "./modules/deadlines/deadlines.module";
import { WasteCalendarModule } from "./modules/waste-calendar/waste-calendar.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { DocumentsModule } from "./modules/documents/documents.module";
import { CalendarFeedsModule } from "./modules/calendar-feeds/calendar-feeds.module";
import { AuditLogsModule } from "./modules/audit-logs/audit-logs.module";
import { IntegrationsModule } from "./modules/integrations/integrations.module";
import { ProtocolsModule } from "./modules/protocols/protocols.module";
import { DataRoomModule } from "./modules/data-room/data-room.module";
import { HealthModule } from "./modules/health/health.module";
import { PrismaModule } from "./common/prisma.module";
import { SecurityModule } from "./common/security.module";
import { DomainModule } from "./domain/domain.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    SecurityModule,
    DomainModule,
    AuthModule,
    UsersModule,
    PersonsModule,
    RolesModule,
    ObjectsModule,
    ObjectAssignmentsModule,
    ObjectModulesModule,
    TaskTemplatesModule,
    RecurringTasksModule,
    TaskInstancesModule,
    TaskSubmissionsModule,
    TaskEvidenceModule,
    DefectsModule,
    ContractsModule,
    DeadlinesModule,
    WasteCalendarModule,
    NotificationsModule,
    DocumentsModule,
    CalendarFeedsModule,
    AuditLogsModule,
    IntegrationsModule,
    ProtocolsModule,
    DataRoomModule,
    HealthModule,
  ],
})
export class AppModule {}
