import { TaskPool } from "@/components/tasks/task-pool";
import { getCourseOptions } from "@/lib/courses";
import { getTaskList } from "@/lib/tasks";

type TasksPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const filters = flattenSearchParams((await searchParams) ?? {});
  const [{ tasks }, courses] = await Promise.all([getTaskList(filters), getCourseOptions()]);

  return <TaskPool courses={courses} filters={filters} initialTasks={tasks} />;
}

function flattenSearchParams(params: Record<string, string | string[] | undefined>) {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : (value ?? "")]),
  );
}
