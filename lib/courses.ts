import { prisma } from "@/lib/prisma";
import {
  courseListResponseSchema,
  type CourseCreateInput,
  type CourseResponse,
  type CourseUpdateInput,
} from "@/lib/schemas/course";

export type CourseOption = {
  id: string;
  name: string;
};

export async function getCourseOptions(): Promise<CourseOption[]> {
  return prisma.course.findMany({
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    select: {
      id: true,
      name: true,
    },
  });
}

type DbCourse = {
  id: string;
  name: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  location: string | null;
  teacherNote: string | null;
  repeatRule: string;
  isProtected: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export function serializeCourse(course: DbCourse): CourseResponse {
  return {
    ...course,
    createdAt: course.createdAt.toISOString(),
    updatedAt: course.updatedAt.toISOString(),
  };
}

export async function getCourseList() {
  const courses = await prisma.course.findMany({
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });

  return courseListResponseSchema.parse({
    courses: courses.map(serializeCourse),
  });
}

export async function createCourse(input: CourseCreateInput) {
  const course = await prisma.course.create({
    data: input,
  });

  return serializeCourse(course);
}

export async function updateCourse(id: string, input: CourseUpdateInput) {
  const course = await prisma.course.update({
    where: { id },
    data: input,
  });

  return serializeCourse(course);
}

export async function deleteCourse(id: string) {
  await prisma.course.delete({
    where: { id },
  });

  return { id, deleted: true };
}
