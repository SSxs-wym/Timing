import { z } from "zod";

import { minutesFromTime, timeStringSchema } from "@/lib/schemas/time";

const nullableTextSchema = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null))
  .nullable()
  .optional();

const courseShape = {
  name: z.string().trim().min(1).max(120),
  dayOfWeek: z.coerce.number().int().min(1).max(7),
  startTime: timeStringSchema,
  endTime: timeStringSchema,
  location: nullableTextSchema,
  teacherNote: nullableTextSchema,
  repeatRule: z.string().trim().min(1).default("WEEKLY"),
  isProtected: z.coerce.boolean().default(true),
};

export const courseCreateSchema = z.object(courseShape).refine(
  (value) => minutesFromTime(value.endTime) > minutesFromTime(value.startTime),
  {
    message: "End time must be later than start time.",
    path: ["endTime"],
  },
);

export const courseUpdateSchema = z
  .object(courseShape)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one course field is required.",
  })
  .refine(
    (value) => {
      if (!value.startTime || !value.endTime) {
        return true;
      }

      return minutesFromTime(value.endTime) > minutesFromTime(value.startTime);
    },
    {
      message: "End time must be later than start time.",
      path: ["endTime"],
    },
  );

export const courseResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  dayOfWeek: z.number().int().min(1).max(7),
  startTime: timeStringSchema,
  endTime: timeStringSchema,
  location: z.string().nullable(),
  teacherNote: z.string().nullable(),
  repeatRule: z.string(),
  isProtected: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const courseListResponseSchema = z.object({
  courses: z.array(courseResponseSchema),
});

export type CourseCreateInput = z.infer<typeof courseCreateSchema>;
export type CourseUpdateInput = z.infer<typeof courseUpdateSchema>;
export type CourseResponse = z.infer<typeof courseResponseSchema>;
