"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { ScheduleGenerator } from "@/components/calendar/schedule-generator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CourseResponse } from "@/lib/schemas/course";
import type { PlanItemResponse } from "@/lib/schemas/plan-item";
import type { TaskListItem } from "@/lib/schemas/task";

const taskStatuses = [
  ["NOT_STARTED", "Not started"],
  ["IN_PROGRESS", "In progress"],
  ["COMPLETED", "Completed"],
  ["PARTIALLY_COMPLETED", "Partially completed"],
  ["NOT_COMPLETED", "Not completed"],
  ["POSTPONED", "Postponed"],
] as const;

const weekDayLabels = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type TodayPlanProps = {
  courses: CourseResponse[];
  initialPlanItems: PlanItemResponse[];
  tasks: TaskListItem[];
  todayDate: string;
  weekDates: string[];
};

type CalendarBlock = {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  kind: "course" | "plan";
  isProtected: boolean;
  status?: PlanItemResponse["completionStatus"];
  source?: PlanItemResponse;
};

export function TodayPlan({
  courses,
  initialPlanItems,
  tasks,
  todayDate,
  weekDates,
}: TodayPlanProps) {
  const router = useRouter();
  const [editingPlanItem, setEditingPlanItem] = useState<PlanItemResponse | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const calendarBlocks = useMemo(
    () => buildCalendarBlocks(initialPlanItems, courses, weekDates),
    [courses, initialPlanItems, weekDates],
  );
  const todayBlocks = calendarBlocks.filter((block) => block.date === todayDate);
  const now = new Date();
  const currentBlock = todayBlocks.find((block) => {
    const start = makeDateTime(block.date, block.startTime);
    const end = makeDateTime(block.date, block.endTime);
    return start <= now && now < end;
  });
  const nextBlock = todayBlocks.find((block) => makeDateTime(block.date, block.startTime) > now);
  const mustDoTasks = tasks.filter((task) => !task.deferrable && !isClosedStatus(task.status));
  const deferrableTasks = tasks.filter((task) => task.deferrable && !isClosedStatus(task.status));

  async function submitPlanItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const form = event.currentTarget;
    const payload = planItemPayloadFromForm(new FormData(form));
    const url = editingPlanItem ? `/api/plan-items/${editingPlanItem.id}` : "/api/plan-items";
    const method = editingPlanItem ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Plan item request failed." }));
        throw new Error(body.error ?? "Plan item request failed.");
      }

      form.reset();
      setEditingPlanItem(null);
      setMessage(editingPlanItem ? "Plan item updated." : "Plan item created.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Plan item request failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updatePlanItemStatus(planItemId: string, completionStatus: string) {
    setMessage(null);

    const response = await fetch(`/api/plan-items/${planItemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completionStatus }),
    });

    if (response.ok) {
      setMessage("Plan item status updated.");
      router.refresh();
      return;
    }

    const body = await response.json().catch(() => ({ error: "Status update failed." }));
    setMessage(body.error ?? "Status update failed.");
  }

  async function deleteSelectedPlanItem(planItem: PlanItemResponse) {
    const confirmed = window.confirm(`Delete plan item "${planItem.title}"?`);

    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/plan-items/${planItem.id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setMessage("Plan item deleted.");
      if (editingPlanItem?.id === planItem.id) {
        setEditingPlanItem(null);
      }
      router.refresh();
      return;
    }

    const body = await response.json().catch(() => ({ error: "Delete failed." }));
    setMessage(body.error ?? "Delete failed.");
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Calendar</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            View today&apos;s executable plan, fixed courses, and a simple weekly schedule.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{initialPlanItems.length} plan items</Badge>
          <Badge>{courses.filter((course) => course.isProtected).length} protected courses</Badge>
        </div>
      </div>

      {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}

      <section className="grid gap-4 lg:grid-cols-3">
        <MetricCard label="Current" value={currentBlock?.title ?? "No active block"} />
        <MetricCard label="Next" value={nextBlock ? `${nextBlock.startTime} ${nextBlock.title}` : "No next block"} />
        <MetricCard label="Must-do tasks" value={mustDoTasks.length.toString()} />
      </section>

      <ScheduleGenerator todayDate={todayDate} />

      <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Today timeline</CardTitle>
            <CardDescription>{todayDate}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {todayBlocks.length > 0 ? (
              todayBlocks.map((block) => (
                <div className="rounded-md border p-3 text-sm" key={block.id}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-medium">{block.title}</div>
                      <div className="mt-1 text-[var(--muted-foreground)]">
                        {block.startTime}-{block.endTime}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant={block.kind === "course" ? "default" : "secondary"}>
                        {block.kind === "course" ? "Course" : "Plan"}
                      </Badge>
                      {block.isProtected ? <Badge>Protected</Badge> : null}
                    </div>
                  </div>
                  {block.source ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <select
                        className={inputClassName}
                        defaultValue={block.source.completionStatus}
                        onChange={(event) =>
                          updatePlanItemStatus(block.source!.id, event.currentTarget.value)
                        }
                      >
                        {taskStatuses.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <Button
                        onClick={() => setEditingPlanItem(block.source ?? null)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        Edit
                      </Button>
                      <Button
                        onClick={() => block.source && deleteSelectedPlanItem(block.source)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        Delete
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="rounded-md border border-dashed p-3 text-sm text-[var(--muted-foreground)]">
                No blocks planned for today.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{editingPlanItem ? "Edit plan item" : "Add plan item"}</CardTitle>
            <CardDescription>Manual plan items are saved without automatic scheduling.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-3" onSubmit={submitPlanItem}>
              <Field label="Title">
                <input
                  className={inputClassName}
                  defaultValue={editingPlanItem?.title ?? ""}
                  key={`title-${editingPlanItem?.id ?? "new"}`}
                  name="title"
                  required
                />
              </Field>
              <div className="grid gap-3 md:grid-cols-3">
                <Field label="Date">
                  <input
                    className={inputClassName}
                    defaultValue={toDateValue(editingPlanItem?.startTime) ?? todayDate}
                    key={`date-${editingPlanItem?.id ?? "new"}`}
                    name="date"
                    required
                    type="date"
                  />
                </Field>
                <Field label="Start">
                  <input
                    className={inputClassName}
                    defaultValue={toTimeValue(editingPlanItem?.startTime) ?? "09:00"}
                    key={`start-${editingPlanItem?.id ?? "new"}`}
                    name="startTime"
                    required
                    type="time"
                  />
                </Field>
                <Field label="End">
                  <input
                    className={inputClassName}
                    defaultValue={toTimeValue(editingPlanItem?.endTime) ?? "10:00"}
                    key={`end-${editingPlanItem?.id ?? "new"}`}
                    name="endTime"
                    required
                    type="time"
                  />
                </Field>
              </div>
              <Field label="Task">
                <select
                  className={inputClassName}
                  defaultValue={editingPlanItem?.taskId ?? ""}
                  key={`task-${editingPlanItem?.id ?? "new"}`}
                  name="taskId"
                >
                  <option value="">None</option>
                  {tasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Course">
                <select
                  className={inputClassName}
                  defaultValue={editingPlanItem?.courseId ?? ""}
                  key={`course-${editingPlanItem?.id ?? "new"}`}
                  name="courseId"
                >
                  <option value="">None</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Status">
                  <select
                    className={inputClassName}
                    defaultValue={editingPlanItem?.completionStatus ?? "NOT_STARTED"}
                    key={`status-${editingPlanItem?.id ?? "new"}`}
                    name="completionStatus"
                  >
                    {taskStatuses.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Actual minutes">
                  <input
                    className={inputClassName}
                    defaultValue={editingPlanItem?.actualMinutes ?? ""}
                    key={`actual-${editingPlanItem?.id ?? "new"}`}
                    min={1}
                    name="actualMinutes"
                    type="number"
                  />
                </Field>
              </div>
              <Field label="Note">
                <textarea
                  className={inputClassName}
                  defaultValue={editingPlanItem?.userNote ?? ""}
                  key={`note-${editingPlanItem?.id ?? "new"}`}
                  name="userNote"
                  rows={3}
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button disabled={isSubmitting} type="submit">
                  {editingPlanItem ? "Save plan item" : "Add plan item"}
                </Button>
                {editingPlanItem ? (
                  <Button onClick={() => setEditingPlanItem(null)} type="button" variant="outline">
                    Cancel edit
                  </Button>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-3 lg:grid-cols-7">
        {weekDates.map((date, index) => {
          const dayBlocks = calendarBlocks.filter((block) => block.date === date);

          return (
            <Card key={date}>
              <CardHeader>
                <CardTitle>{weekDayLabels[index]}</CardTitle>
                <CardDescription>{date}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                {dayBlocks.length > 0 ? (
                  dayBlocks.map((block) => (
                    <div className="rounded-md border p-2 text-xs" key={block.id}>
                      <div className="font-medium">{block.title}</div>
                      <div className="mt-1 text-[var(--muted-foreground)]">
                        {block.startTime}-{block.endTime}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <Badge variant={block.kind === "course" ? "default" : "secondary"}>
                          {block.kind === "course" ? "Course" : "Plan"}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-md border border-dashed p-2 text-xs text-[var(--muted-foreground)]">
                    No blocks
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <TaskListCard title="Must-do tasks" tasks={mustDoTasks} />
        <TaskListCard title="Deferrable tasks" tasks={deferrableTasks} />
      </section>
    </div>
  );
}

const inputClassName =
  "min-h-10 w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]";

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs text-[var(--muted-foreground)]">{label}</div>
        <div className="mt-2 text-xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}

function TaskListCard({ tasks, title }: { tasks: TaskListItem[]; title: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{tasks.length} open tasks</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <div className="rounded-md border p-3 text-sm" key={task.id}>
              <div className="font-medium">{task.title}</div>
              <div className="mt-1 text-[var(--muted-foreground)]">
                {task.subject ?? "No subject"} - {task.estimatedMinutes ?? 0} min - {task.status}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-md border border-dashed p-3 text-sm text-[var(--muted-foreground)]">
            No open tasks.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function buildCalendarBlocks(
  planItems: PlanItemResponse[],
  courses: CourseResponse[],
  weekDates: string[],
): CalendarBlock[] {
  const courseBlocks = courses.map((course) => ({
    id: `course-${course.id}-${weekDates[course.dayOfWeek - 1]}`,
    title: course.name,
    date: weekDates[course.dayOfWeek - 1],
    startTime: course.startTime,
    endTime: course.endTime,
    kind: "course" as const,
    isProtected: course.isProtected,
  }));

  const planBlocks = planItems.map((planItem) => ({
    id: `plan-${planItem.id}`,
    title: planItem.title,
    date: toDateValue(planItem.startTime) ?? "",
    startTime: toTimeValue(planItem.startTime) ?? "",
    endTime: toTimeValue(planItem.endTime) ?? "",
    kind: "plan" as const,
    isProtected: false,
    status: planItem.completionStatus,
    source: planItem,
  }));

  return [...courseBlocks, ...planBlocks].sort((first, second) => {
    if (first.date !== second.date) {
      return first.date.localeCompare(second.date);
    }

    return first.startTime.localeCompare(second.startTime);
  });
}

function planItemPayloadFromForm(formData: FormData) {
  return {
    title: textValue(formData, "title"),
    date: textValue(formData, "date"),
    startTime: textValue(formData, "startTime"),
    endTime: textValue(formData, "endTime"),
    taskId: nullableTextValue(formData, "taskId"),
    courseId: nullableTextValue(formData, "courseId"),
    completionStatus: textValue(formData, "completionStatus"),
    actualMinutes: numberValue(formData, "actualMinutes"),
    userNote: nullableTextValue(formData, "userNote"),
  };
}

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullableTextValue(formData: FormData, key: string) {
  const value = textValue(formData, key);
  return value.length > 0 ? value : null;
}

function numberValue(formData: FormData, key: string) {
  const value = textValue(formData, key);
  return value.length > 0 ? Number(value) : null;
}

function toDateValue(value: string | undefined) {
  return value ? value.slice(0, 10) : null;
}

function toTimeValue(value: string | undefined) {
  return value ? value.slice(11, 16) : null;
}

function makeDateTime(date: string, time: string) {
  return new Date(`${date}T${time}:00.000Z`);
}

function isClosedStatus(status: TaskListItem["status"]) {
  return status === "COMPLETED" || status === "NOT_COMPLETED" || status === "POSTPONED";
}
