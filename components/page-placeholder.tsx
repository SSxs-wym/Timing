import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function PagePlaceholder({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: string[];
}) {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">{title}</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Module 1 placeholder</CardTitle>
          <CardDescription>This page is read-only until its module is implemented.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2">
          {items.map((item) => (
            <div className="rounded-md border px-3 py-2 text-sm" key={item}>
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
