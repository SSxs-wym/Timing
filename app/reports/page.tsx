import { DailyReportWorkbench } from "@/components/reports/daily-report-workbench";
import { getDailyReports } from "@/lib/reports";

export default async function ReportsPage() {
  const todayDate = new Date().toISOString().slice(0, 10);
  const { reports } = await getDailyReports();

  return <DailyReportWorkbench reports={reports} todayDate={todayDate} />;
}
