import { Injectable } from "@nestjs/common";
import { CalendarEventInput, CalendarFeedService, IcsGenerationService } from "@hausmeisterservice/calendar";
import { createHash, randomBytes } from "crypto";

@Injectable()
export class CalendarFeedsDomainService implements CalendarFeedService, IcsGenerationService {
  async generate(events: CalendarEventInput[]): Promise<string> {
    const rows = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      ...events.flatMap((event) => [
        "BEGIN:VEVENT",
        `UID:${event.uid}`,
        `SUMMARY:${event.title}`,
        `DTSTART:${event.startsAt}`,
        event.endsAt ? `DTEND:${event.endsAt}` : "",
        "END:VEVENT",
      ]),
      "END:VCALENDAR",
    ].filter(Boolean);

    return rows.join("\n");
  }

  async generateUserFeed(userId: string): Promise<string> {
    return this.generate([{ uid: `user-${userId}`, title: "Meine Aufgaben", startsAt: new Date().toISOString() }]);
  }

  async generateObjectFeed(objectId: string): Promise<string> {
    return this.generate([{ uid: `object-${objectId}`, title: "Objekttermine", startsAt: new Date().toISOString() }]);
  }

  createFeedToken() {
    const token = randomBytes(24).toString("hex");
    return {
      token,
      tokenHint: `${token.slice(0, 4)}...${token.slice(-4)}`,
      tokenHash: createHash("sha256").update(token).digest("hex"),
    };
  }
}
