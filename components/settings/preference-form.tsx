"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { PreferenceResponse } from "@/lib/schemas/preference";

type PreferenceFormProps = {
  preference: PreferenceResponse;
};

export function PreferenceForm({ preference }: PreferenceFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitPreference(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const payload = preferencePayloadFromForm(new FormData(event.currentTarget));

    try {
      const response = await fetch("/api/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Preference update failed." }));
        throw new Error(body.error ?? "Preference update failed.");
      }

      setMessage("Preferences saved.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Preference update failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Settings</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Set your local study rhythm and planning boundaries.
        </p>
      </div>

      {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}

      <Card>
        <CardHeader>
          <CardTitle>Personal rhythm</CardTitle>
          <CardDescription>These settings prepare boundaries for later planning modules.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-3" onSubmit={submitPreference}>
            <Field label="Wake-up time">
              <input className={inputClassName} defaultValue={preference.wakeUpTime} name="wakeUpTime" type="time" />
            </Field>
            <Field label="Sleep time">
              <input className={inputClassName} defaultValue={preference.sleepTime} name="sleepTime" type="time" />
            </Field>
            <Field label="Nap time">
              <input
                className={inputClassName}
                defaultValue={preference.napTime ?? ""}
                name="napTime"
                placeholder="13:00-13:30"
              />
            </Field>
            <Field className="md:col-span-3" label="Available study time ranges">
              <textarea
                className={inputClassName}
                defaultValue={preference.availableStudyTimeRanges.join("\n")}
                name="availableStudyTimeRanges"
                placeholder="08:00-11:30"
                rows={4}
              />
            </Field>
            <Field label="Preferred focus minutes">
              <input
                className={inputClassName}
                defaultValue={preference.preferredFocusMinutes}
                min={5}
                name="preferredFocusMinutes"
                type="number"
              />
            </Field>
            <Field label="Preferred break minutes">
              <input
                className={inputClassName}
                defaultValue={preference.preferredBreakMinutes}
                min={1}
                name="preferredBreakMinutes"
                type="number"
              />
            </Field>
            <Field label="Daily max study minutes">
              <input
                className={inputClassName}
                defaultValue={preference.dailyMaxStudyMinutes}
                min={30}
                name="dailyMaxStudyMinutes"
                type="number"
              />
            </Field>
            <Field label="Report reminder offset">
              <input
                className={inputClassName}
                defaultValue={preference.sleepReportReminderOffsetMins}
                min={0}
                name="sleepReportReminderOffsetMins"
                type="number"
              />
            </Field>
            <label className="flex items-center gap-2 self-end text-sm md:col-span-2">
              <input
                defaultChecked={preference.difficultTasksAllowedAtNight}
                name="difficultTasksAllowedAtNight"
                type="checkbox"
              />
              Difficult tasks allowed at night
            </label>
            <div className="md:col-span-3">
              <Button disabled={isSubmitting} type="submit">
                Save preferences
              </Button>
            </div>
          </form>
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

function preferencePayloadFromForm(formData: FormData) {
  return {
    wakeUpTime: textValue(formData, "wakeUpTime"),
    sleepTime: textValue(formData, "sleepTime"),
    napTime: nullableTextValue(formData, "napTime"),
    availableStudyTimeRanges: textValue(formData, "availableStudyTimeRanges")
      .split(/\r?\n|,/)
      .map((range) => range.trim())
      .filter(Boolean),
    preferredFocusMinutes: numberValue(formData, "preferredFocusMinutes"),
    preferredBreakMinutes: numberValue(formData, "preferredBreakMinutes"),
    dailyMaxStudyMinutes: numberValue(formData, "dailyMaxStudyMinutes"),
    difficultTasksAllowedAtNight: formData.get("difficultTasksAllowedAtNight") === "on",
    sleepReportReminderOffsetMins: numberValue(formData, "sleepReportReminderOffsetMins"),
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
  return value.length > 0 ? Number(value) : undefined;
}
