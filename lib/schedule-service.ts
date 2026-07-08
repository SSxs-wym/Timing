import { createPlanItem, deletePlanItem, getPlanItemList } from "@/lib/plan-items";
import { getCourseList } from "@/lib/courses";
import { getPreference } from "@/lib/preferences";
import { getTaskList } from "@/lib/tasks";
import {
  generatedPlanItemToCreateInput,
  generateSchedulePlan,
  isReplaceableSchedulingPlanItem,
} from "@/lib/scheduling";
import { scheduleResponseSchema, type ScheduleResponse } from "@/lib/schemas/schedule";

type BuildScheduleOptions = {
  date: string;
  mode: "preview" | "commit";
  replaceExistingGenerated?: boolean;
  rescheduleWindow?: {
    availableFrom: string;
    availableUntil: string;
  };
};

export async function buildScheduleResponse({
  date,
  mode,
  replaceExistingGenerated = false,
  rescheduleWindow,
}: BuildScheduleOptions): Promise<ScheduleResponse> {
  const [{ tasks }, { courses }, preference, { planItems: existingPlanItems }] = await Promise.all([
    getTaskList({ sort: "deadline", order: "asc" }),
    getCourseList(),
    getPreference(),
    getPlanItemList({ date }),
  ]);
  const result = generateSchedulePlan({
    date,
    tasks,
    courses,
    preference,
    existingPlanItems,
    rescheduleWindow,
  });

  if (mode === "preview") {
    return scheduleResponseSchema.parse(result);
  }

  if (replaceExistingGenerated || rescheduleWindow) {
    await deleteReplaceablePlanItems(existingPlanItems);
  }

  const committedPlanItems = [];

  for (const planItem of result.planItems) {
    committedPlanItems.push(await createPlanItem(generatedPlanItemToCreateInput(planItem)));
  }

  return scheduleResponseSchema.parse({
    date,
    planItems: committedPlanItems,
    summary: result.summary,
    decisions: result.decisions,
  });
}

async function deleteReplaceablePlanItems(planItems: Awaited<ReturnType<typeof getPlanItemList>>["planItems"]) {
  const replaceableIds = planItems.filter(isReplaceableSchedulingPlanItem).map((planItem) => planItem.id);

  for (const id of replaceableIds) {
    await deletePlanItem(id);
  }
}
