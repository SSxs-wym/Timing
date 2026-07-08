"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiTaskDraft } from "@/lib/schemas/ai";

export function TaskAiDraftCard() {
  const router = useRouter();
  const [draft, setDraft] = useState<AiTaskDraft | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function generateDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/ai/task-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textValue(new FormData(event.currentTarget), "text") }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Task draft failed.");
      }

      setDraft(body);
      setMessage("Task draft generated. Review it before creating.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Task draft failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function createDraftTask() {
    if (!draft) {
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft.draft),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(body.error ?? "Create task failed.");
      }

      setDraft(null);
      setMessage("Task created from reviewed draft.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Create task failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI task draft</CardTitle>
        <CardDescription>Create a task draft from natural language, then confirm before saving.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}
        <form className="grid gap-3" onSubmit={generateDraft}>
          <textarea
            className={inputClassName}
            name="text"
            placeholder="Example: Review calculus limits for 45 minutes before Friday."
            required
            rows={3}
          />
          <Button disabled={isSubmitting} type="submit">
            Generate draft
          </Button>
        </form>
        {draft ? (
          <div className="grid gap-3 rounded-md border p-3 text-sm">
            <div className="font-medium">{draft.draft.title}</div>
            <div className="text-[var(--muted-foreground)]">{draft.rationale}</div>
            <pre className="overflow-auto rounded-md bg-[var(--muted)] p-3 text-xs">
              {JSON.stringify(draft.draft, null, 2)}
            </pre>
            <Button disabled={isSubmitting} onClick={createDraftTask} type="button">
              Confirm and create task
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
