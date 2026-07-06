import Link from "next/link";
import { ArrowRight, CalendarDays, CheckSquare, Clock, Target } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getTaskList } from "@/lib/tasks";

export default async function HomePage() {
  const { tasks } = await getTaskList();
  const mustDoTasks = tasks.filter((task) => !task.deferrable).length;
  const inProgressTasks = tasks.filter((task) => task.status === "IN_PROGRESS").length;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <section className="flex flex-col gap-3">
        <Badge className="w-fit" variant="secondary">
          Module 1 foundation
        </Badge>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-normal">Today study workspace</h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
              A quiet planning surface for tasks, courses, focus sessions, resources, and reports.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/tasks">
              View task pool <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard icon={CheckSquare} label="Tasks in pool" value={tasks.length.toString()} />
        <MetricCard icon={Target} label="Must-do tasks" value={mustDoTasks.toString()} />
        <MetricCard icon={Clock} label="In progress" value={inProgressTasks.toString()} />
        <MetricCard icon={CalendarDays} label="Protected courses" value="1" />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Task pool preview</CardTitle>
            <CardDescription>Seed data only. Module 2 will add task CRUD.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {tasks.map((task) => (
              <div className="rounded-md border p-3" key={task.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-medium">{task.title}</div>
                  <Badge variant={task.deferrable ? "outline" : "default"}>
                    {task.deferrable ? "Deferrable" : "Must do"}
                  </Badge>
                </div>
                <div className="mt-2 text-sm text-[var(--muted-foreground)]">
                  {task.subject ?? "No subject"} - {task.estimatedMinutes ?? 0} min - {task.status}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Module map</CardTitle>
            <CardDescription>Read-only entry points prepared for later modules.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {[
              ["Courses", "/courses"],
              ["Goals", "/goals"],
              ["Resources", "/resources"],
              ["Calendar", "/calendar"],
              ["Focus", "/focus"],
              ["Reports", "/reports"],
              ["Settings", "/settings"],
            ].map(([label, href]) => (
              <Link
                className="flex items-center justify-between rounded-md border px-3 py-2 text-sm hover:bg-[var(--muted)]"
                href={href}
                key={href}
              >
                {label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className="rounded-md bg-[var(--muted)] p-2">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-2xl font-semibold">{value}</div>
          <div className="text-xs text-[var(--muted-foreground)]">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}
