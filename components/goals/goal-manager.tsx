"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { GoalAiAssistantCard } from "@/components/goals/goal-ai-assistant-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { GoalResponse } from "@/lib/schemas/goal";

const goalTypes = [
  ["EXAM", "Exam"],
  ["COURSE", "Course"],
  ["SKILL", "Skill"],
  ["PROJECT", "Project"],
  ["GENERAL", "General"],
] as const;

type GoalManagerProps = {
  goals: GoalResponse[];
};

export function GoalManager({ goals }: GoalManagerProps) {
  const router = useRouter();
  const [editingGoal, setEditingGoal] = useState<GoalResponse | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const form = event.currentTarget;
    const payload = goalPayloadFromForm(new FormData(form));
    const url = editingGoal ? `/api/goals/${editingGoal.id}` : "/api/goals";
    const method = editingGoal ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Goal request failed." }));
        throw new Error(body.error ?? "Goal request failed.");
      }

      form.reset();
      setEditingGoal(null);
      setMessage(editingGoal ? "Goal updated." : "Goal created.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Goal request failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteSelectedGoal(goal: GoalResponse) {
    const confirmed = window.confirm(`Delete goal "${goal.name}"?`);

    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/goals/${goal.id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setMessage("Goal deleted.");
      if (editingGoal?.id === goal.id) {
        setEditingGoal(null);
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
          <h1 className="text-2xl font-semibold tracking-normal">Goals</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Manage long-term study goals manually, without AI-generated breakdowns.
          </p>
        </div>
        <Badge variant="secondary">{goals.length} goals</Badge>
      </div>

      {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}

      <GoalAiAssistantCard goals={goals} />

      <Card>
        <CardHeader>
          <CardTitle>{editingGoal ? "Edit goal" : "Create goal"}</CardTitle>
          <CardDescription>Goal data can be used by resources, tasks, and later planning.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4" onSubmit={submitGoal}>
            <Field className="md:col-span-2" label="Name">
              <input
                className={inputClassName}
                defaultValue={editingGoal?.name ?? ""}
                key={`name-${editingGoal?.id ?? "new"}`}
                name="name"
                required
              />
            </Field>
            <Field label="Type">
              <select
                className={inputClassName}
                defaultValue={editingGoal?.type ?? "GENERAL"}
                key={`type-${editingGoal?.id ?? "new"}`}
                name="type"
              >
                {goalTypes.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Deadline">
              <input
                className={inputClassName}
                defaultValue={toDatetimeLocal(editingGoal?.deadline ?? null)}
                key={`deadline-${editingGoal?.id ?? "new"}`}
                name="deadline"
                type="datetime-local"
              />
            </Field>
            <Field className="md:col-span-2" label="Current level">
              <textarea
                className={inputClassName}
                defaultValue={editingGoal?.currentLevel ?? ""}
                key={`level-${editingGoal?.id ?? "new"}`}
                name="currentLevel"
                rows={3}
              />
            </Field>
            <Field className="md:col-span-2" label="Target outcome">
              <textarea
                className={inputClassName}
                defaultValue={editingGoal?.targetOutcome ?? ""}
                key={`outcome-${editingGoal?.id ?? "new"}`}
                name="targetOutcome"
                required
                rows={3}
              />
            </Field>
            <Field label="Daily minutes">
              <input
                className={inputClassName}
                defaultValue={editingGoal?.dailyAvailableMinutes ?? ""}
                key={`daily-${editingGoal?.id ?? "new"}`}
                min={1}
                name="dailyAvailableMinutes"
                type="number"
              />
            </Field>
            <Field label="Progress">
              <input
                className={inputClassName}
                defaultValue={editingGoal?.progress ?? 0}
                key={`progress-${editingGoal?.id ?? "new"}`}
                max={100}
                min={0}
                name="progress"
                type="number"
              />
            </Field>
            <Field label="Related subjects">
              <input
                className={inputClassName}
                defaultValue={editingGoal?.relatedSubjects.join(", ") ?? ""}
                key={`subjects-${editingGoal?.id ?? "new"}`}
                name="relatedSubjects"
                placeholder="math, physics"
              />
            </Field>
            <Field label="Weak areas">
              <input
                className={inputClassName}
                defaultValue={editingGoal?.weakAreas.join(", ") ?? ""}
                key={`weak-${editingGoal?.id ?? "new"}`}
                name="weakAreas"
                placeholder="proofs, listening"
              />
            </Field>
            <div className="flex items-end gap-2 md:col-span-4">
              <Button disabled={isSubmitting} type="submit">
                {editingGoal ? "Save goal" : "Create goal"}
              </Button>
              {editingGoal ? (
                <Button onClick={() => setEditingGoal(null)} type="button" variant="outline">
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="grid gap-3 lg:grid-cols-2">
        {goals.map((goal) => (
          <Card key={goal.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <CardTitle>{goal.name}</CardTitle>
                  <CardDescription>
                    {labelFor(goalTypes, goal.type)} - {goal.progress}% progress
                  </CardDescription>
                </div>
                <Badge variant="secondary">{goal.resourceCount} resources</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <div>{goal.targetOutcome}</div>
              <div className="text-[var(--muted-foreground)]">
                Deadline: {goal.deadline ? new Date(goal.deadline).toLocaleDateString("en-US") : "None"}
                {" - "}Daily: {goal.dailyAvailableMinutes ?? 0} min
              </div>
              <div className="flex flex-wrap gap-1">
                {goal.relatedSubjects.length > 0
                  ? goal.relatedSubjects.map((subject) => (
                      <Badge key={subject} variant="outline">
                        {subject}
                      </Badge>
                    ))
                  : "No subjects"}
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setEditingGoal(goal)} size="sm" type="button" variant="outline">
                  Edit
                </Button>
                <Button onClick={() => deleteSelectedGoal(goal)} size="sm" type="button" variant="outline">
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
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

function goalPayloadFromForm(formData: FormData) {
  const deadline = textValue(formData, "deadline");

  return {
    name: textValue(formData, "name"),
    type: textValue(formData, "type"),
    deadline: deadline ? new Date(deadline).toISOString() : null,
    currentLevel: nullableTextValue(formData, "currentLevel"),
    targetOutcome: textValue(formData, "targetOutcome"),
    dailyAvailableMinutes: numberValue(formData, "dailyAvailableMinutes"),
    relatedSubjects: commaListValue(formData, "relatedSubjects"),
    weakAreas: commaListValue(formData, "weakAreas"),
    progress: numberValue(formData, "progress") ?? 0,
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

function commaListValue(formData: FormData, key: string) {
  return textValue(formData, key)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toDatetimeLocal(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

function labelFor<T extends string>(items: readonly (readonly [T, string])[], value: T) {
  return items.find(([itemValue]) => itemValue === value)?.[1] ?? value;
}
