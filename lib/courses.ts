import { prisma } from "@/lib/prisma";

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
