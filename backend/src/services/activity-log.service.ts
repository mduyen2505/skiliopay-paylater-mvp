// ...existing code...
export type ActivityEvent = string;
export type ActivityData = Record<string, any>;

export interface ActivityLogEntry {
  event: ActivityEvent;
  data: ActivityData;
  timestamp: string;
}

export const ActivityLog = {
  logs: [] as ActivityLogEntry[],

  log(event: ActivityEvent, data: ActivityData): void {
    this.logs.push({
      event,
      data,
      timestamp: new Date().toISOString()
    });
  },

  getAll(): ActivityLogEntry[] {
    return this.logs;
  }
};
// ...existing code...