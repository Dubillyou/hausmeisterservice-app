export interface CalendarEventInput {
  uid: string;
  title: string;
  startsAt: string;
  endsAt?: string;
  description?: string;
  location?: string;
}

export interface IcsGenerationService {
  generate(events: CalendarEventInput[]): Promise<string>;
}

export interface CalendarFeedService {
  generateUserFeed(userId: string): Promise<string>;
  generateObjectFeed(objectId: string): Promise<string>;
}
