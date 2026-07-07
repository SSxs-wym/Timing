"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { FocusRecordResponse, FocusSummary } from "@/lib/schemas/focus-record";
import type { PreferenceResponse } from "@/lib/schemas/preference";
import type { TaskListItem } from "@/lib/schemas/task";

const focusModes = [
  ["FOCUS_TIMER", "Focus timer"],
  ["POMODORO", "Pomodoro"],
] as const;

type TimerStatus = "idle" | "running" | "paused";

type FocusWorkbenchProps = {
  initialRecords: FocusRecordResponse[];
  initialSummary: FocusSummary;
  preference: PreferenceResponse;
  tasks: TaskListItem[];
  todayDate: string;
};

export function FocusWorkbench({
  initialRecords,
  initialSummary,
  preference,
  tasks,
  todayDate,
}: FocusWorkbenchProps) {
  const router = useRouter();
  const [mode, setMode] = useState<FocusRecordResponse["mode"]>("FOCUS_TIMER");
  const [taskId, setTaskId] = useState("");
  const [focusMinutes, setFocusMinutes] = useState(preference.preferredFocusMinutes);
  const [breakMinutes, setBreakMinutes] = useState(preference.preferredBreakMinutes);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [completionNote, setCompletionNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const openTasks = useMemo(
    () => tasks.filter((task) => !["COMPLETED", "NOT_COMPLETED", "POSTPONED"].includes(task.status)),
    [tasks],
  );
  const targetSeconds = Math.max(1, focusMinutes) * 60;
  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const displayedSeconds = mode === "POMODORO" ? remainingSeconds : elapsedSeconds;
  const selectedTask = tasks.find((task) => task.id === taskId);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [status]);

  function startTimer() {
    setMessage(null);
    setStartedAt(new Date());
    setElapsedSeconds(0);
    setStatus("running");
  }

  function pauseTimer() {
    setStatus("paused");
  }

  function resumeTimer() {
    setStatus("running");
  }

  function resetTimer() {
    setStatus("idle");
    setStartedAt(null);
    setElapsedSeconds(0);
    setCompletionNote("");
  }

  async function endAndSave() {
    if (!startedAt) {
      return;
    }

    setIsSaving(true);
    setMessage(null);
    setStatus("paused");

    const endedAt = new Date();
    const durationMinutes = Math.max(
      1,
      Math.round((endedAt.getTime() - startedAt.getTime()) / 60000),
    );

    try {
      const response = await fetch("/api/focus-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: taskId || null,
          startTime: startedAt.toISOString(),
          endTime: endedAt.toISOString(),
          durationMinutes,
          mode,
          completionNote: completionNote || null,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Focus record request failed." }));
        throw new Error(body.error ?? "Focus record request failed.");
      }

      setMessage("Focus record saved.");
      resetTimer();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Focus record request failed.");
      setStatus("paused");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Focus</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Run a local focus timer, bind it to a task, and save completed sessions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{todayDate}</Badge>
          <Badge>{initialSummary.totalMinutes} min today</Badge>
        </div>
      </div>

      {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}

      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Focus minutes" value={initialSummary.totalMinutes.toString()} />
        <MetricCard label="Sessions" value={initialSummary.sessionCount.toString()} />
        <MetricCard label="Pomodoro" value={initialSummary.pomodoroCount.toString()} />
        <MetricCard label="Bound tasks" value={initialSummary.boundTaskCount.toString()} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Timer</CardTitle>
            <CardDescription>
              {mode === "POMODORO"
                ? `${focusMinutes} min focus, ${breakMinutes} min break preference`
                : "Count-up focus timer"}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="rounded-md border bg-[var(--muted)] p-6 text-center">
              <div className="text-sm text-[var(--muted-foreground)]">{labelFor(focusModes, mode)}</div>
              <div className="mt-3 text-5xl font-semibold tabular-nums">
                {formatSeconds(displayedSeconds)}
              </div>
              <div className="mt-2 text-sm text-[var(--muted-foreground)]">
                {status === "idle" ? "Ready" : status === "running" ? "Running" : "Paused"}
                {selectedTask ? ` - ${selectedTask.title}` : ""}
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Mode">
                <select
                  className={inputClassName}
                  disabled={status !== "idle"}
                  onChange={(event) => setMode(event.currentTarget.value as FocusRecordResponse["mode"])}
                  value={mode}
                >
                  {focusModes.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Task">
                <select
                  className={inputClassName}
                  disabled={status !== "idle"}
                  onChange={(event) => setTaskId(event.currentTarget.value)}
                  value={taskId}
                >
                  <option value="">No task</option>
                  {openTasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Focus minutes">
                <input
                  className={inputClassName}
                  disabled={status !== "idle"}
                  max={240}
                  min={5}
                  onChange={(event) => setFocusMinutes(Number(event.currentTarget.value))}
                  type="number"
                  value={focusMinutes}
                />
              </Field>
              <Field label="Break minutes">
                <input
                  className={inputClassName}
                  disabled={status !== "idle"}
                  max={120}
                  min={1}
                  onChange={(event) => setBreakMinutes(Number(event.currentTarget.value))}
                  type="number"
                  value={breakMinutes}
                />
              </Field>
            </div>

            <Field label="Completion note">
              <textarea
                className={inputClassName}
                onChange={(event) => setCompletionNote(event.currentTarget.value)}
                placeholder="What did you complete?"
                rows={3}
                value={completionNote}
              />
            </Field>

            <div className="flex flex-wrap gap-2">
              {status === "idle" ? (
                <Button onClick={startTimer} type="button">
                  Start
                </Button>
              ) : null}
              {status === "running" ? (
                <Button onClick={pauseTimer} type="button" variant="outline">
                  Pause
                </Button>
              ) : null}
              {status === "paused" ? (
                <Button onClick={resumeTimer} type="button" variant="outline">
                  Resume
                </Button>
              ) : null}
              {status !== "idle" ? (
                <>
                  <Button disabled={isSaving} onClick={endAndSave} type="button">
                    End and save
                  </Button>
                  <Button onClick={resetTimer} type="button" variant="outline">
                    Reset
                  </Button>
                </>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today records</CardTitle>
            <CardDescription>Saved focus sessions for the selected local day.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {initialRecords.length > 0 ? (
              initialRecords.map((record) => (
                <div className="rounded-md border p-3 text-sm" key={record.id}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-medium">
                        {record.task?.title ?? "Unbound focus session"}
                      </div>
                      <div className="mt-1 text-[var(--muted-foreground)]">
                        {timeLabel(record.startTime)}-{timeLabel(record.endTime)} -{" "}
                        {record.durationMinutes} min
                      </div>
                    </div>
                    <Badge variant={record.mode === "POMODORO" ? "secondary" : "outline"}>
                      {labelFor(focusModes, record.mode)}
                    </Badge>
                  </div>
                  {record.completionNote ? (
                    <div className="mt-2 text-[var(--muted-foreground)]">{record.completionNote}</div>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="rounded-md border border-dashed p-3 text-sm text-[var(--muted-foreground)]">
                No focus records today.
              </div>
            )}
          </CardContent>
        </Card>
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
        <div className="mt-2 text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function timeLabel(value: string) {
  return value.slice(11, 16);
}

function labelFor<T extends string>(items: readonly (readonly [T, string])[], value: T) {
  return items.find(([itemValue]) => itemValue === value)?.[1] ?? value;
}
