import { TodayPlan } from "@/components/calendar/today-plan";
import { getCourseList } from "@/lib/courses";
import { getPlanItemList } from "@/lib/plan-items";
import { getTaskList } from "@/lib/tasks";

export default async function CalendarPage() {
  const todayDate = new Date().toISOString().slice(0, 10);
  const weekDates = getWeekDates(todayDate);
  const [{ courses }, { planItems }, { tasks }] = await Promise.all([
    getCourseList(),
    getPlanItemList({ from: weekDates[0], to: weekDates[6] }),
    getTaskList({ sort: "deadline", order: "asc" }),
  ]);

  return (
    <TodayPlan
      courses={courses}
      initialPlanItems={planItems}
      tasks={tasks}
      todayDate={todayDate}
      weekDates={weekDates}
    />
  );
}

function getWeekDates(date: string) {
  const current = new Date(`${date}T00:00:00.000Z`);
  const day = current.getUTCDay();
  const offsetToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(current);
  monday.setUTCDate(current.getUTCDate() + offsetToMonday);

  return Array.from({ length: 7 }, (_, index) => {
    const value = new Date(monday);
    value.setUTCDate(monday.getUTCDate() + index);
    return value.toISOString().slice(0, 10);
  });
}
