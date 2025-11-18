import moment from "moment-timezone";

export function addDaysWithTz(days: number, timezone: string) {
  return moment().tz(timezone).add(days, "days").format("YYYY-MM-DD");
}
