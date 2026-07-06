import { PagePlaceholder } from "@/components/page-placeholder";

export default function SettingsPage() {
  return (
    <PagePlaceholder
      description="Personal rhythm and planning preferences will be editable in Module 3."
      items={["Wake 07:00 - Sleep 23:30", "Focus 50 min - Break 10 min", "Daily max study load 360 min"]}
      title="Settings"
    />
  );
}
