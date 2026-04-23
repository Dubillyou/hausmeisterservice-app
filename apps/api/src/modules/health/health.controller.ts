import { Controller, Get } from "@nestjs/common";

@Controller("health")
export class HealthController {
  @Get()
  check() {
    return {
      status: "ok",
      service: "hausmeisterservice-api",
      environment: process.env.APP_ENV ?? "local",
      timestamp: new Date().toISOString(),
      storageDriver: process.env.STORAGE_DRIVER ?? "local",
    };
  }
}
