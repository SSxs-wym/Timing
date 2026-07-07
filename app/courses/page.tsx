import { CourseSchedule } from "@/components/courses/course-schedule";
import { getCourseList } from "@/lib/courses";

export default async function CoursesPage() {
  const { courses } = await getCourseList();

  return <CourseSchedule courses={courses} />;
}
