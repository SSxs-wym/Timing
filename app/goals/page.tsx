import { GoalManager } from "@/components/goals/goal-manager";
import { getGoalList } from "@/lib/goals";

export default async function GoalsPage() {
  const { goals } = await getGoalList();

  return <GoalManager goals={goals} />;
}
