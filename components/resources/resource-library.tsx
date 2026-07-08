"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ResourceRecommendationCard } from "@/components/resources/resource-recommendation-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResourceResponse } from "@/lib/schemas/resource";

const resourceTypes = [
  ["ONLINE_COURSE", "Online course"],
  ["TEXTBOOK", "Textbook"],
  ["HANDOUT", "Handout"],
  ["QUESTION_BANK", "Question bank"],
  ["PAST_PAPER", "Past paper"],
  ["VIDEO_PLAYLIST", "Video playlist"],
] as const;

const resourceRatings = [
  ["SUITABLE", "Suitable"],
  ["TOO_HARD", "Too hard"],
  ["TOO_EASY", "Too easy"],
  ["NOT_USEFUL", "Not useful"],
] as const;

type GoalOption = {
  id: string;
  name: string;
};

type ResourceLibraryProps = {
  filters: Record<string, string>;
  goals: GoalOption[];
  resources: ResourceResponse[];
};

export function ResourceLibrary({ filters, goals, resources }: ResourceLibraryProps) {
  const router = useRouter();
  const [editingResource, setEditingResource] = useState<ResourceResponse | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitResource(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const form = event.currentTarget;
    const payload = resourcePayloadFromForm(new FormData(form));
    const url = editingResource ? `/api/resources/${editingResource.id}` : "/api/resources";
    const method = editingResource ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Resource request failed." }));
        throw new Error(body.error ?? "Resource request failed.");
      }

      form.reset();
      setEditingResource(null);
      setMessage(editingResource ? "Resource updated." : "Resource created.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Resource request failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteSelectedResource(resource: ResourceResponse) {
    const confirmed = window.confirm(`Delete resource "${resource.name}"?`);

    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/resources/${resource.id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setMessage("Resource deleted.");
      if (editingResource?.id === resource.id) {
        setEditingResource(null);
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
          <h1 className="text-2xl font-semibold tracking-normal">Resources</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Manage learning resources manually and link them to study goals.
          </p>
        </div>
        <Badge variant="secondary">{resources.length} resources</Badge>
      </div>

      {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}

      <ResourceRecommendationCard goals={goals} />

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter resources without changing resource data.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/resources" className="grid gap-3 md:grid-cols-4" method="get">
            <Field label="Type">
              <select className={inputClassName} defaultValue={filters.type ?? ""} name="type">
                <option value="">All</option>
                {resourceTypes.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Goal">
              <select className={inputClassName} defaultValue={filters.goalId ?? ""} name="goalId">
                <option value="">All</option>
                {goals.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Included">
              <select
                className={inputClassName}
                defaultValue={filters.includedInPlan ?? ""}
                name="includedInPlan"
              >
                <option value="">All</option>
                <option value="true">Included</option>
                <option value="false">Not included</option>
              </select>
            </Field>
            <div className="flex items-end gap-2">
              <Button type="submit">Apply filters</Button>
              <Button asChild type="button" variant="outline">
                <a href="/resources">Reset</a>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{editingResource ? "Edit resource" : "Add resource"}</CardTitle>
          <CardDescription>Resources can be linked to goals, but no online search is used.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4" onSubmit={submitResource}>
            <Field className="md:col-span-2" label="Name">
              <input
                className={inputClassName}
                defaultValue={editingResource?.name ?? ""}
                key={`name-${editingResource?.id ?? "new"}`}
                name="name"
                required
              />
            </Field>
            <Field label="Type">
              <select
                className={inputClassName}
                defaultValue={editingResource?.type ?? "TEXTBOOK"}
                key={`type-${editingResource?.id ?? "new"}`}
                name="type"
              >
                {resourceTypes.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Goal">
              <select
                className={inputClassName}
                defaultValue={editingResource?.goalId ?? ""}
                key={`goal-${editingResource?.id ?? "new"}`}
                name="goalId"
              >
                <option value="">None</option>
                {goals.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Subject">
              <input
                className={inputClassName}
                defaultValue={editingResource?.subject ?? ""}
                key={`subject-${editingResource?.id ?? "new"}`}
                name="subject"
              />
            </Field>
            <Field className="md:col-span-2" label="Link">
              <input
                className={inputClassName}
                defaultValue={editingResource?.link ?? ""}
                key={`link-${editingResource?.id ?? "new"}`}
                name="link"
                type="url"
              />
            </Field>
            <Field label="Rating">
              <select
                className={inputClassName}
                defaultValue={editingResource?.rating ?? ""}
                key={`rating-${editingResource?.id ?? "new"}`}
                name="rating"
              >
                <option value="">None</option>
                {resourceRatings.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Duration minutes">
              <input
                className={inputClassName}
                defaultValue={editingResource?.totalDuration ?? ""}
                key={`duration-${editingResource?.id ?? "new"}`}
                min={1}
                name="totalDuration"
                type="number"
              />
            </Field>
            <Field label="Pages">
              <input
                className={inputClassName}
                defaultValue={editingResource?.totalPages ?? ""}
                key={`pages-${editingResource?.id ?? "new"}`}
                min={1}
                name="totalPages"
                type="number"
              />
            </Field>
            <Field label="Questions">
              <input
                className={inputClassName}
                defaultValue={editingResource?.totalQuestions ?? ""}
                key={`questions-${editingResource?.id ?? "new"}`}
                min={1}
                name="totalQuestions"
                type="number"
              />
            </Field>
            <Field label="Current progress">
              <input
                className={inputClassName}
                defaultValue={editingResource?.currentProgress ?? "Not started"}
                key={`progress-${editingResource?.id ?? "new"}`}
                name="currentProgress"
                required
              />
            </Field>
            <label className="flex items-center gap-2 self-end text-sm">
              <input
                defaultChecked={editingResource?.includedInPlan ?? false}
                key={`included-${editingResource?.id ?? "new"}`}
                name="includedInPlan"
                type="checkbox"
              />
              Included in plan
            </label>
            <div className="flex items-end gap-2 md:col-span-4">
              <Button disabled={isSubmitting} type="submit">
                {editingResource ? "Save resource" : "Add resource"}
              </Button>
              {editingResource ? (
                <Button onClick={() => setEditingResource(null)} type="button" variant="outline">
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="grid gap-3 lg:grid-cols-2">
        {resources.map((resource) => (
          <Card key={resource.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <CardTitle>{resource.name}</CardTitle>
                  <CardDescription>
                    {labelFor(resourceTypes, resource.type)} - {resource.subject ?? "No subject"}
                  </CardDescription>
                </div>
                <Badge variant={resource.includedInPlan ? "default" : "outline"}>
                  {resource.includedInPlan ? "Included" : "Library"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <div className="text-[var(--muted-foreground)]">
                Goal: {resource.goal?.name ?? "None"} - Progress: {resource.currentProgress}
              </div>
              <div className="flex flex-wrap gap-2 text-[var(--muted-foreground)]">
                <span>{resource.totalDuration ?? 0} min</span>
                <span>{resource.totalPages ?? 0} pages</span>
                <span>{resource.totalQuestions ?? 0} questions</span>
                <span>{resource.rating ? labelFor(resourceRatings, resource.rating) : "No rating"}</span>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setEditingResource(resource)} size="sm" type="button" variant="outline">
                  Edit
                </Button>
                <Button
                  onClick={() => deleteSelectedResource(resource)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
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

function resourcePayloadFromForm(formData: FormData) {
  return {
    name: textValue(formData, "name"),
    type: textValue(formData, "type"),
    subject: nullableTextValue(formData, "subject"),
    goalId: nullableTextValue(formData, "goalId"),
    link: nullableTextValue(formData, "link"),
    totalDuration: numberValue(formData, "totalDuration"),
    totalPages: numberValue(formData, "totalPages"),
    totalQuestions: numberValue(formData, "totalQuestions"),
    currentProgress: textValue(formData, "currentProgress") || "Not started",
    rating: nullableTextValue(formData, "rating"),
    includedInPlan: formData.get("includedInPlan") === "on",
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

function labelFor<T extends string>(items: readonly (readonly [T, string])[], value: T) {
  return items.find(([itemValue]) => itemValue === value)?.[1] ?? value;
}
