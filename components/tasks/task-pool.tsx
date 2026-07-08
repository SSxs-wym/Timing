"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { TaskAiDraftCard } from "@/components/tasks/task-ai-draft-card";
import type { CourseOption } from "@/lib/courses";
import type { TaskListItem } from "@/lib/schemas/task";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const taskTypes = [
  ["HOMEWORK", "Homework"],
  ["REVIEW", "Review"],
  ["EXAM_PREPARATION", "Exam preparation"],
  ["ONLINE_COURSE", "Online course"],
  ["PRACTICE", "Practice"],
  ["READING", "Reading"],
  ["GENERAL_TODO", "General todo"],
] as const;

const taskStatuses = [
  ["NOT_STARTED", "Not started"],
  ["IN_PROGRESS", "In progress"],
  ["COMPLETED", "Completed"],
  ["PARTIALLY_COMPLETED", "Partially completed"],
  ["NOT_COMPLETED", "Not completed"],
  ["POSTPONED", "Postponed"],
] as const;

const sortOptions = [
  ["deadline", "Deadline"],
  ["priority", "Priority"],
  ["urgency", "Urgency"],
  ["createdAt", "Created"],
  ["estimatedMinutes", "Estimated duration"],
] as const;

type TaskPoolProps = {
  initialTasks: TaskListItem[];
  courses: CourseOption[];
  filters: Record<string, string>;
};

export function TaskPool({ initialTasks, courses, filters }: TaskPoolProps) {
  const router = useRouter();
  const [editingTask, setEditingTask] = useState<TaskListItem | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const taskCountText = useMemo(() => {
    return `${initialTasks.length} task${initialTasks.length === 1 ? "" : "s"}`;
  }, [initialTasks.length]);

  async function submitTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const form = event.currentTarget;
    const payload = taskPayloadFromForm(new FormData(form));
    const url = editingTask ? `/api/tasks/${editingTask.id}` : "/api/tasks";
    const method = editingTask ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Task request failed." }));
        throw new Error(body.error ?? "Task request failed.");
      }

      form.reset();
      setEditingTask(null);
      setMessage(editingTask ? "Task updated." : "Task created.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Task request failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updateStatus(taskId: string, status: string) {
    setMessage(null);

    const response = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (response.ok) {
      setMessage("Task status updated.");
      router.refresh();
      return;
    }

    const body = await response.json().catch(() => ({ error: "Status update failed." }));
    setMessage(body.error ?? "Status update failed.");
  }

  async function deleteSelectedTask(task: TaskListItem) {
    const confirmed = window.confirm(`Delete task "${task.title}"?`);

    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/tasks/${task.id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setMessage("Task deleted.");
      if (editingTask?.id === task.id) {
        setEditingTask(null);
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
          <h1 className="text-2xl font-semibold tracking-normal">Task pool</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Create, edit, filter, sort, and update study tasks.
          </p>
        </div>
        <Badge variant="secondary">{taskCountText}</Badge>
      </div>

      {message ? (
        <div className="rounded-md border bg-white px-3 py-2 text-sm text-[var(--foreground)]">
          {message}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter the task pool without changing task data.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/tasks" className="grid gap-3 md:grid-cols-6" method="get">
            <Field label="Search">
              <input className={inputClassName} defaultValue={filters.q ?? ""} name="q" />
            </Field>
            <Field label="Status">
              <select className={inputClassName} defaultValue={filters.status ?? ""} name="status">
                <option value="">All</option>
                {taskStatuses.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Type">
              <select className={inputClassName} defaultValue={filters.type ?? ""} name="type">
                <option value="">All</option>
                {taskTypes.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Deferrable">
              <select
                className={inputClassName}
                defaultValue={filters.deferrable ?? ""}
                name="deferrable"
              >
                <option value="">All</option>
                <option value="true">Deferrable</option>
                <option value="false">Must do</option>
              </select>
            </Field>
            <Field label="Sort">
              <select className={inputClassName} defaultValue={filters.sort ?? "deadline"} name="sort">
                {sortOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Order">
              <select className={inputClassName} defaultValue={filters.order ?? "asc"} name="order">
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </Field>
            <div className="flex items-end gap-2 md:col-span-6">
              <Button type="submit">Apply filters</Button>
              <Button asChild type="button" variant="outline">
                <a href="/tasks">Reset</a>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <TaskAiDraftCard />

      <Card>
        <CardHeader>
          <CardTitle>{editingTask ? "Edit task" : "Create task"}</CardTitle>
          <CardDescription>
            Tasks can use a free-text subject, an existing course, or both.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4" onSubmit={submitTask}>
            <Field className="md:col-span-2" label="Title">
              <input
                className={inputClassName}
                defaultValue={editingTask?.title ?? ""}
                key={`title-${editingTask?.id ?? "new"}`}
                name="title"
                required
              />
            </Field>
            <Field label="Type">
              <select
                className={inputClassName}
                defaultValue={editingTask?.type ?? "GENERAL_TODO"}
                key={`type-${editingTask?.id ?? "new"}`}
                name="type"
              >
                {taskTypes.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select
                className={inputClassName}
                defaultValue={editingTask?.status ?? "NOT_STARTED"}
                key={`status-${editingTask?.id ?? "new"}`}
                name="status"
              >
                {taskStatuses.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field className="md:col-span-2" label="Description">
              <textarea
                className={inputClassName}
                defaultValue={editingTask?.description ?? ""}
                key={`description-${editingTask?.id ?? "new"}`}
                name="description"
                rows={3}
              />
            </Field>
            <Field label="Subject">
              <input
                className={inputClassName}
                defaultValue={editingTask?.subject ?? ""}
                key={`subject-${editingTask?.id ?? "new"}`}
                name="subject"
              />
            </Field>
            <Field label="Course">
              <select
                className={inputClassName}
                defaultValue={editingTask?.courseId ?? ""}
                key={`course-${editingTask?.id ?? "new"}`}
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
            <Field label="Deadline">
              <input
                className={inputClassName}
                defaultValue={toDatetimeLocal(editingTask?.deadline ?? null)}
                key={`deadline-${editingTask?.id ?? "new"}`}
                name="deadline"
                type="datetime-local"
              />
            </Field>
            <Field label="Estimated minutes">
              <input
                className={inputClassName}
                defaultValue={editingTask?.estimatedMinutes ?? ""}
                key={`duration-${editingTask?.id ?? "new"}`}
                min={1}
                name="estimatedMinutes"
                type="number"
              />
            </Field>
            <Field label="Priority">
              <input
                className={inputClassName}
                defaultValue={editingTask?.priority ?? 3}
                key={`priority-${editingTask?.id ?? "new"}`}
                max={5}
                min={1}
                name="priority"
                type="number"
              />
            </Field>
            <Field label="Urgency">
              <input
                className={inputClassName}
                defaultValue={editingTask?.urgency ?? 3}
                key={`urgency-${editingTask?.id ?? "new"}`}
                max={5}
                min={1}
                name="urgency"
                type="number"
              />
            </Field>
            <Field label="Tags">
              <input
                className={inputClassName}
                defaultValue={editingTask?.tags.join(", ") ?? ""}
                key={`tags-${editingTask?.id ?? "new"}`}
                name="tags"
                placeholder="math, homework"
              />
            </Field>
            <label className="flex items-center gap-2 self-end text-sm">
              <input
                defaultChecked={editingTask?.deferrable ?? true}
                key={`deferrable-${editingTask?.id ?? "new"}`}
                name="deferrable"
                type="checkbox"
              />
              Deferrable
            </label>
            <div className="flex items-end gap-2 md:col-span-4">
              <Button disabled={isSubmitting} type="submit">
                {editingTask ? "Save task" : "Create task"}
              </Button>
              {editingTask ? (
                <Button onClick={() => setEditingTask(null)} type="button" variant="outline">
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tasks</CardTitle>
          <CardDescription>Status changes are saved immediately.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {initialTasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium">{task.title}</TableCell>
                  <TableCell>{labelFor(taskTypes, task.type)}</TableCell>
                  <TableCell>{task.subject ?? "None"}</TableCell>
                  <TableCell>
                    <select
                      className={inputClassName}
                      defaultValue={task.status}
                      onChange={(event) => updateStatus(task.id, event.currentTarget.value)}
                    >
                      {taskStatuses.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    {task.deadline ? new Date(task.deadline).toLocaleDateString("en-US") : "None"}
                  </TableCell>
                  <TableCell>
                    {task.priority}/{task.urgency}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {task.tags.length > 0
                        ? task.tags.map((tag) => (
                            <Badge key={tag} variant="outline">
                              {tag}
                            </Badge>
                          ))
                        : "None"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button onClick={() => setEditingTask(task)} size="sm" type="button" variant="outline">
                        Edit
                      </Button>
                      <Button onClick={() => deleteSelectedTask(task)} size="sm" type="button" variant="outline">
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

const inputClassName =
  "min-h-10 w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]";

function Field({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <label className={`grid gap-1 text-sm ${className ?? ""}`}>
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

function labelFor<T extends string>(items: readonly (readonly [T, string])[], value: T) {
  return items.find(([itemValue]) => itemValue === value)?.[1] ?? value;
}

function taskPayloadFromForm(formData: FormData) {
  const deadline = textValue(formData, "deadline");

  return {
    title: textValue(formData, "title"),
    description: nullableTextValue(formData, "description"),
    type: textValue(formData, "type"),
    subject: nullableTextValue(formData, "subject"),
    courseId: nullableTextValue(formData, "courseId"),
    deadline: deadline ? new Date(deadline).toISOString() : null,
    estimatedMinutes: numberValue(formData, "estimatedMinutes"),
    priority: numberValue(formData, "priority") ?? 3,
    urgency: numberValue(formData, "urgency") ?? 3,
    deferrable: formData.get("deferrable") === "on",
    status: textValue(formData, "status"),
    tags: textValue(formData, "tags")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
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

function toDatetimeLocal(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}
