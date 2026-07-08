"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiGoalBreakdown, AiGoalDraft } from "@/lib/schemas/ai";
import type { GoalResponse } from "@/lib/schemas/goal";

export function GoalAiAssistantCard({ goals }: { goals: GoalResponse[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<AiGoalDraft | null>(null);
  const [breakdown, setBreakdown] = useState<AiGoalBreakdown | null>(null);
  const [selectedGoalId, setSelectedGoalId] = useState(goals[0]?.id ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function generateGoalDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/ai/goal-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textValue(new FormData(event.currentTarget), "text") }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Goal draft failed.");
      }

      setDraft(body);
      setMessage("Goal draft generated. Review it before creating.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Goal draft failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function createDraftGoal() {
    if (!draft) {
      return;
    }

    await mutate("/api/goals", "POST", draft.draft, "Goal created from reviewed draft.");
    setDraft(null);
  }

  async function generateBreakdown() {
    if (!selectedGoalId) {
      setMessage("Select a goal first.");
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/ai/goal-breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalId: selectedGoalId }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Goal breakdown failed.");
      }

      setBreakdown(body);
      setMessage("Goal breakdown generated. Review it before saving.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Goal breakdown failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function saveBreakdown() {
    if (!breakdown || !selectedGoalId) {
      return;
    }

    await mutate(
      `/api/goals/${selectedGoalId}`,
      "PATCH",
      {
        generatedStages: breakdown.stages,
        generatedDailyTasks: breakdown.dailyTasks,
      },
      "Goal breakdown saved.",
    );
    setBreakdown(null);
  }

  async function mutate(url: string, method: string, payload: unknown, successMessage: string) {
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(body.error ?? successMessage);
      }

      setMessage(successMessage);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Goal AI request failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI goal assistant</CardTitle>
        <CardDescription>Draft goals and breakdowns, then confirm before saving.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}
        <form className="grid gap-3" onSubmit={generateGoalDraft}>
          <textarea
            className={inputClassName}
            name="text"
            placeholder="Example: I want to pass CET-6 in three months, but listening is weak."
            required
            rows={3}
          />
          <Button disabled={isSubmitting} type="submit">
            Generate goal draft
          </Button>
        </form>
        {draft ? (
          <div className="grid gap-3 rounded-md border p-3 text-sm">
            <div className="font-medium">{draft.draft.name}</div>
            <div className="text-[var(--muted-foreground)]">{draft.rationale}</div>
            <Button disabled={isSubmitting} onClick={createDraftGoal} type="button">
              Confirm and create goal
            </Button>
          </div>
        ) : null}
        <div className="grid gap-3 rounded-md border p-3">
          <label className="grid gap-1 text-sm">
            <span className="font-medium">Goal to break down</span>
            <select
              className={inputClassName}
              onChange={(event) => setSelectedGoalId(event.currentTarget.value)}
              value={selectedGoalId}
            >
              {goals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.name}
                </option>
              ))}
            </select>
          </label>
          <Button disabled={isSubmitting || goals.length === 0} onClick={generateBreakdown} type="button">
            Generate breakdown
          </Button>
        </div>
        {breakdown ? (
          <div className="grid gap-3 rounded-md border p-3 text-sm">
            <div className="flex flex-wrap gap-1">
              {breakdown.stages.map((stage) => (
                <Badge key={stage} variant="outline">
                  {stage}
                </Badge>
              ))}
            </div>
            <ul className="list-inside list-disc text-[var(--muted-foreground)]">
              {breakdown.dailyTasks.map((task) => (
                <li key={task}>{task}</li>
              ))}
            </ul>
            <Button disabled={isSubmitting} onClick={saveBreakdown} type="button">
              Confirm and save breakdown
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

const inputClassName =
  "min-h-10 w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]";

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}
