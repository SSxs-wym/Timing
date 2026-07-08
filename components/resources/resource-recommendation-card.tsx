"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiResourceRecommendation } from "@/lib/schemas/ai";

type GoalOption = {
  id: string;
  name: string;
};

export function ResourceRecommendationCard({ goals }: { goals: GoalOption[] }) {
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<AiResourceRecommendation | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function generateRecommendations(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const formData = new FormData(event.currentTarget);
      const response = await fetch("/api/ai/resource-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: nullableTextValue(formData, "goalId"),
          subject: nullableTextValue(formData, "subject"),
        }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Resource recommendation failed.");
      }

      setRecommendations(body);
      setMessage("Resource candidates generated. Choose before adding.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Resource recommendation failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function addResource(recommendation: AiResourceRecommendation["recommendations"][number]) {
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: recommendation.name,
          type: recommendation.type,
          subject: recommendation.subject,
          link: recommendation.link,
          currentProgress: "Not started",
          includedInPlan: false,
        }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(body.error ?? "Add resource failed.");
      }

      setMessage("Resource added from reviewed recommendation.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Add resource failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI resource candidates</CardTitle>
        <CardDescription>Generate candidates only; add selected resources manually.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {message ? <div className="rounded-md border bg-white px-3 py-2 text-sm">{message}</div> : null}
        <form className="grid gap-3 md:grid-cols-3" onSubmit={generateRecommendations}>
          <label className="grid gap-1 text-sm">
            <span className="font-medium">Goal</span>
            <select className={inputClassName} name="goalId">
              <option value="">None</option>
              {goals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-medium">Subject</span>
            <input className={inputClassName} name="subject" placeholder="Calculus" />
          </label>
          <div className="flex items-end">
            <Button disabled={isSubmitting} type="submit">
              Generate candidates
            </Button>
          </div>
        </form>
        {recommendations ? (
          <div className="grid gap-2">
            {recommendations.recommendations.map((recommendation) => (
              <div className="rounded-md border p-3 text-sm" key={recommendation.name}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-medium">{recommendation.name}</div>
                    <div className="mt-1 text-[var(--muted-foreground)]">{recommendation.reason}</div>
                  </div>
                  <Badge>{recommendation.type}</Badge>
                </div>
                <Button
                  className="mt-3"
                  disabled={isSubmitting}
                  onClick={() => addResource(recommendation)}
                  size="sm"
                  type="button"
                >
                  Add this resource
                </Button>
              </div>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

const inputClassName =
  "min-h-10 w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]";

function nullableTextValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}
