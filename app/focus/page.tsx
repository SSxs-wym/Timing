import { FocusWorkbench } from "@/components/focus/focus-workbench";
import { getFocusRecordList } from "@/lib/focus-records";
import { getPreference } from "@/lib/preferences";
import { getTaskList } from "@/lib/tasks";

export default async function FocusPage() {
  const todayDate = new Date().toISOString().slice(0, 10);
  const [{ focusRecords, summary }, preference, { tasks }] = await Promise.all([
    getFocusRecordList({ date: todayDate }),
    getPreference(),
    getTaskList({ sort: "deadline", order: "asc" }),
  ]);

  return (
    <FocusWorkbench
      initialRecords={focusRecords}
      initialSummary={summary}
      preference={preference}
      tasks={tasks}
      todayDate={todayDate}
    />
  );
}
