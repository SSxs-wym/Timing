"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DailyReportResponse } from "@/lib/schemas/report";

export function DailyReportWorkbench({ reports, todayDate }: { reports: DailyReportResponse[]; todayDate: string }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function generateReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const formData = new FormData(event.currentTarget);
      const response = await fetch("/api/reports/daily", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: textValue(formData, "date"),
          executionIssues: textValue(formData, "executionIssues"),
        }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Daily report generation failed.");
      }

      setMessage("Daily report generated.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Daily report generation failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Reports</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Generate daily study reports from plan items, task completion, and focus records.
          </p>
        </div>
        <Badge variant="secondary">{reports.length} reports</Badge>
      </div>

      {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}

      <Card>
        <CardHeader>
          <CardTitle>Generate daily report</CardTitle>
          <CardDescription>AI suggestions are generated only when you submit this form.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4" onSubmit={generateReport}>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">Date</span>
              <input className={inputClassName} defaultValue={todayDate} name="date" required type="date" />
            </label>
            <label className="grid gap-1 text-sm md:col-span-3">
              <span className="font-medium">Execution issues</span>
              <input
                className={inputClassName}
                name="executionIssues"
                placeholder="Example: Evening study was interrupted."
              />
            </label>
            <div className="md:col-span-4">
              <Button disabled={isSubmitting} type="submit">
                Generate report
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="grid gap-3 lg:grid-cols-2">
        {reports.map((report) => (
          <Card key={report.id}>
            <CardHeader>
              <CardTitle>{report.date.slice(0, 10)}</CardTitle>
              <CardDescription>{report.focusMinutes} focused minutes</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <div className="grid gap-2 sm:grid-cols-4">
                <Metric label="Planned" value={report.plannedTaskCount.toString()} />
                <Metric label="Done" value={report.completedTaskCount.toString()} />
                <Metric label="Partial" value={report.partiallyCompletedTaskCount.toString()} />
                <Metric label="Missed" value={report.notCompletedTaskCount.toString()} />
              </div>
              <div className="flex flex-wrap gap-1">
                {Object.entries(report.studyTimeBySubject).map(([subject, minutes]) => (
                  <Badge key={subject} variant="outline">
                    {subject}: {minutes} min
                  </Badge>
                ))}
              </div>
              {report.delayedTasks.length > 0 ? (
                <div className="text-[var(--muted-foreground)]">
                  Delayed: {report.delayedTasks.join(", ")}
                </div>
              ) : null}
              {report.executionIssues ? <div>{report.executionIssues}</div> : null}
              <div className="rounded-md border p-3">{report.aiSuggestionsForTomorrow}</div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}

const inputClassName =
  "min-h-10 w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]";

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
