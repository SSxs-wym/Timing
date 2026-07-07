import { PreferenceForm } from "@/components/settings/preference-form";
import { getPreference } from "@/lib/preferences";

export default async function SettingsPage() {
  const preference = await getPreference();

  return <PreferenceForm preference={preference} />;
}
