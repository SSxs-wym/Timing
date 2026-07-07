import { ResourceLibrary } from "@/components/resources/resource-library";
import { getGoalOptions } from "@/lib/goals";
import { getResourceList } from "@/lib/resources";

type ResourcesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ResourcesPage({ searchParams }: ResourcesPageProps) {
  const params = await searchParams;
  const filters = {
    type: singleValue(params.type),
    goalId: singleValue(params.goalId),
    includedInPlan: singleValue(params.includedInPlan),
  };
  const [{ resources }, goals] = await Promise.all([getResourceList(filters), getGoalOptions()]);

  return <ResourceLibrary filters={filters} goals={goals} resources={resources} />;
}

function singleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}
