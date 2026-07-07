import { z } from "zod";

export const timeStringSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const timeRangeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/)
  .refine((value) => {
    const [start, end] = value.split("-");
    return minutesFromTime(end) > minutesFromTime(start);
  }, "End time must be later than start time.");

export function minutesFromTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}
