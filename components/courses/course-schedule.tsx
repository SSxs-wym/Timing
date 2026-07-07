"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CourseResponse } from "@/lib/schemas/course";

const weekDays = [
  [1, "Monday"],
  [2, "Tuesday"],
  [3, "Wednesday"],
  [4, "Thursday"],
  [5, "Friday"],
  [6, "Saturday"],
  [7, "Sunday"],
] as const;

type CourseScheduleProps = {
  courses: CourseResponse[];
};

export function CourseSchedule({ courses }: CourseScheduleProps) {
  const router = useRouter();
  const [editingCourse, setEditingCourse] = useState<CourseResponse | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const protectedCount = useMemo(
    () => courses.filter((course) => course.isProtected).length,
    [courses],
  );

  async function submitCourse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const form = event.currentTarget;
    const payload = coursePayloadFromForm(new FormData(form));
    const url = editingCourse ? `/api/courses/${editingCourse.id}` : "/api/courses";
    const method = editingCourse ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Course request failed." }));
        throw new Error(body.error ?? "Course request failed.");
      }

      form.reset();
      setEditingCourse(null);
      setMessage(editingCourse ? "Course updated." : "Course created.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Course request failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteSelectedCourse(course: CourseResponse) {
    const confirmed = window.confirm(`Delete course "${course.name}"?`);

    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/courses/${course.id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setMessage("Course deleted.");
      if (editingCourse?.id === course.id) {
        setEditingCourse(null);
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
          <h1 className="text-2xl font-semibold tracking-normal">Courses</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Manage fixed weekly courses and protected study boundaries.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary">{courses.length} courses</Badge>
          <Badge>{protectedCount} protected</Badge>
        </div>
      </div>

      {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}

      <Card>
        <CardHeader>
          <CardTitle>{editingCourse ? "Edit course" : "Add course"}</CardTitle>
          <CardDescription>Course time is saved as a fixed weekly block.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4" onSubmit={submitCourse}>
            <Field className="md:col-span-2" label="Course name">
              <input
                className={inputClassName}
                defaultValue={editingCourse?.name ?? ""}
                key={`name-${editingCourse?.id ?? "new"}`}
                name="name"
                required
              />
            </Field>
            <Field label="Day">
              <select
                className={inputClassName}
                defaultValue={editingCourse?.dayOfWeek ?? 1}
                key={`day-${editingCourse?.id ?? "new"}`}
                name="dayOfWeek"
              >
                {weekDays.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Repeat">
              <select
                className={inputClassName}
                defaultValue={editingCourse?.repeatRule ?? "WEEKLY"}
                key={`repeat-${editingCourse?.id ?? "new"}`}
                name="repeatRule"
              >
                <option value="WEEKLY">Weekly</option>
                <option value="ONCE">Once</option>
              </select>
            </Field>
            <Field label="Start time">
              <input
                className={inputClassName}
                defaultValue={editingCourse?.startTime ?? "09:00"}
                key={`start-${editingCourse?.id ?? "new"}`}
                name="startTime"
                required
                type="time"
              />
            </Field>
            <Field label="End time">
              <input
                className={inputClassName}
                defaultValue={editingCourse?.endTime ?? "10:40"}
                key={`end-${editingCourse?.id ?? "new"}`}
                name="endTime"
                required
                type="time"
              />
            </Field>
            <Field label="Location">
              <input
                className={inputClassName}
                defaultValue={editingCourse?.location ?? ""}
                key={`location-${editingCourse?.id ?? "new"}`}
                name="location"
              />
            </Field>
            <Field label="Teacher or note">
              <input
                className={inputClassName}
                defaultValue={editingCourse?.teacherNote ?? ""}
                key={`note-${editingCourse?.id ?? "new"}`}
                name="teacherNote"
              />
            </Field>
            <label className="flex items-center gap-2 self-end text-sm">
              <input
                defaultChecked={editingCourse?.isProtected ?? true}
                key={`protected-${editingCourse?.id ?? "new"}`}
                name="isProtected"
                type="checkbox"
              />
              Protected block
            </label>
            <div className="flex items-end gap-2 md:col-span-4">
              <Button disabled={isSubmitting} type="submit">
                {editingCourse ? "Save course" : "Add course"}
              </Button>
              {editingCourse ? (
                <Button onClick={() => setEditingCourse(null)} type="button" variant="outline">
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="grid gap-3 lg:grid-cols-7">
        {weekDays.map(([dayValue, dayLabel]) => {
          const dayCourses = courses.filter((course) => course.dayOfWeek === dayValue);

          return (
            <Card key={dayValue}>
              <CardHeader>
                <CardTitle>{dayLabel}</CardTitle>
                <CardDescription>{dayCourses.length} course blocks</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                {dayCourses.length > 0 ? (
                  dayCourses.map((course) => (
                    <div className="rounded-md border p-3 text-sm" key={course.id}>
                      <div className="font-medium">{course.name}</div>
                      <div className="mt-1 text-[var(--muted-foreground)]">
                        {course.startTime}-{course.endTime}
                      </div>
                      <div className="mt-1 text-[var(--muted-foreground)]">
                        {course.location ?? "No location"}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {course.isProtected ? <Badge>Protected</Badge> : <Badge variant="outline">Open</Badge>}
                      </div>
                      <div className="mt-3 flex gap-2">
                        <Button onClick={() => setEditingCourse(course)} size="sm" type="button" variant="outline">
                          Edit
                        </Button>
                        <Button onClick={() => deleteSelectedCourse(course)} size="sm" type="button" variant="outline">
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-md border border-dashed p-3 text-sm text-[var(--muted-foreground)]">
                    No fixed courses
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </section>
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

function coursePayloadFromForm(formData: FormData) {
  return {
    name: textValue(formData, "name"),
    dayOfWeek: Number(textValue(formData, "dayOfWeek")),
    startTime: textValue(formData, "startTime"),
    endTime: textValue(formData, "endTime"),
    location: nullableTextValue(formData, "location"),
    teacherNote: nullableTextValue(formData, "teacherNote"),
    repeatRule: textValue(formData, "repeatRule") || "WEEKLY",
    isProtected: formData.get("isProtected") === "on",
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
