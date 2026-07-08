"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ScheduleResponse } from "@/lib/schemas/schedule";

type ScheduleGeneratorProps = {
  todayDate: string;
};

export function ScheduleGenerator({ todayDate }: ScheduleGeneratorProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [preview, setPreview] = useState<ScheduleResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitTodaySchedule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const mode = submitModeFromEvent(event);

    await requestSchedule("/api/schedule/today", {
      date: textValue(formData, "date"),
      mode,
      replaceExistingGenerated: formData.get("replaceExistingGenerated") === "on",
    });
  }

  async function submitReschedule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const mode = submitModeFromEvent(event);

    await requestSchedule("/api/schedule/reschedule", {
      date: textValue(formData, "date"),
      availableFrom: textValue(formData, "availableFrom"),
      availableUntil: textValue(formData, "availableUntil"),
      mode,
    });
  }

  async function requestSchedule(url: string, payload: Record<string, unknown>) {
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Schedule request failed.");
      }

      setPreview(body);
      setMessage(payload.mode === "commit" ? "Schedule committed." : "Schedule preview generated.");

      if (payload.mode === "commit") {
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Schedule request failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Scheduling engine</CardTitle>
          <CardDescription>Generate a rule-based plan from open tasks and protected courses.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}

          <form className="grid gap-3" onSubmit={submitTodaySchedule}>
            <Field label="Date">
              <input className={inputClassName} defaultValue={todayDate} name="date" required type="date" />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input name="replaceExistingGenerated" type="checkbox" />
              Replace not-started engine blocks
            </label>
            <div className="flex flex-wrap gap-2">
              <Button disabled={isSubmitting} name="mode" type="submit" value="preview" variant="outline">
                Preview today
              </Button>
              <Button disabled={isSubmitting} name="mode" type="submit" value="commit">
                Commit today
              </Button>
            </div>
          </form>

          <div className="h-px bg-[var(--border)]" />

          <form className="grid gap-3" onSubmit={submitReschedule}>
            <Field label="Date">
              <input className={inputClassName} defaultValue={todayDate} name="date" required type="date" />
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Available from">
                <input className={inputClassName} defaultValue="18:00" name="availableFrom" required type="time" />
              </Field>
              <Field label="Available until">
                <input className={inputClassName} defaultValue="22:00" name="availableUntil" required type="time" />
              </Field>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button disabled={isSubmitting} name="mode" type="submit" value="preview" variant="outline">
                Preview reschedule
              </Button>
              <Button disabled={isSubmitting} name="mode" type="submit" value="commit">
                Commit reschedule
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Schedule result</CardTitle>
          <CardDescription>Review generated blocks and tradeoffs before committing.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {preview ? (
            <>
              <div className="grid gap-2 sm:grid-cols-4">
                <Metric label="Scheduled" value={preview.summary.scheduledTaskCount.toString()} />
                <Metric label="Unscheduled" value={preview.summary.unscheduledTaskCount.toString()} />
                <Metric label="Planned min" value={preview.summary.totalPlannedMinutes.toString()} />
                <Metric label="Shortage min" value={preview.summary.shortageMinutes.toString()} />
              </div>

              <div className="grid gap-2">
                {preview.planItems.length > 0 ? (
                  preview.planItems.map((item) => (
                    <div className="rounded-md border p-3 text-sm" key={item.id}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-medium">{item.title}</div>
                          <div className="mt-1 text-[var(--muted-foreground)]">
                            {item.startTime.slice(11, 16)}-{item.endTime.slice(11, 16)} -{" "}
                            {item.plannedMinutes} min
                          </div>
                        </div>
                        <Badge variant="secondary">Engine</Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-md border border-dashed p-3 text-sm text-[var(--muted-foreground)]">
                    No generated blocks.
                  </div>
                )}
              </div>

              <div className="grid gap-2">
                {preview.decisions.map((decision) => (
                  <div className="rounded-md border p-3 text-sm" key={`${decision.taskId}-${decision.action}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{decision.taskTitle}</span>
                      <Badge>{decision.action}</Badge>
                    </div>
                    <div className="mt-1 text-[var(--muted-foreground)]">{decision.reason}</div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-md border border-dashed p-4 text-sm text-[var(--muted-foreground)]">
              Generate a preview to see planned blocks and scheduling decisions.
            </div>
          )}
        </CardContent>
      </Card>
    </section>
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

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border p-3">
      <div className="text-xs text-[var(--muted-foreground)]">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function submitModeFromEvent(event: React.FormEvent<HTMLFormElement>) {
  const submitter = (event.nativeEvent as SubmitEvent).submitter;

  return submitter instanceof HTMLButtonElement && submitter.value === "commit" ? "commit" : "preview";
}
