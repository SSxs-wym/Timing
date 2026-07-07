import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const seededAt = new Date("2026-07-06T00:00:00.000Z");

  await prisma.userPreference.upsert({
    where: { id: "pref-default" },
    update: {
      wakeUpTime: "07:00",
      sleepTime: "23:30",
      napTime: "13:00-13:30",
      availableStudyTimeRanges: JSON.stringify(["08:00-11:30", "14:00-17:30", "19:00-22:30"]),
      preferredFocusMinutes: 50,
      preferredBreakMinutes: 10,
      dailyMaxStudyMinutes: 360,
      difficultTasksAllowedAtNight: false,
      sleepReportReminderOffsetMins: 30,
      weakSubjects: JSON.stringify(["Advanced Mathematics", "Physics"]),
      preferredStudyModes: JSON.stringify(["POMODORO", "FOCUS_TIMER"]),
    },
    create: {
      id: "pref-default",
      wakeUpTime: "07:00",
      sleepTime: "23:30",
      napTime: "13:00-13:30",
      availableStudyTimeRanges: JSON.stringify(["08:00-11:30", "14:00-17:30", "19:00-22:30"]),
      preferredFocusMinutes: 50,
      preferredBreakMinutes: 10,
      dailyMaxStudyMinutes: 360,
      difficultTasksAllowedAtNight: false,
      sleepReportReminderOffsetMins: 30,
      weakSubjects: JSON.stringify(["Advanced Mathematics", "Physics"]),
      preferredStudyModes: JSON.stringify(["POMODORO", "FOCUS_TIMER"]),
    },
  });

  await prisma.goal.upsert({
    where: { id: "goal-finals-review" },
    update: {
      progress: 18,
    },
    create: {
      id: "goal-finals-review",
      name: "Review advanced mathematics before finals",
      type: "EXAM",
      deadline: new Date("2026-07-30T16:00:00.000Z"),
      currentLevel: "Can solve basic exercises, weak on proofs.",
      targetOutcome: "Finish core chapters and raise exam confidence.",
      dailyAvailableMinutes: 90,
      relatedSubjects: JSON.stringify(["Advanced Mathematics"]),
      weakAreas: JSON.stringify(["Series", "Multivariable calculus"]),
      generatedStages: JSON.stringify(["Foundation review", "Problem practice", "Mock exam"]),
      generatedDailyTasks: JSON.stringify(["Review one section", "Finish one practice set"]),
      progress: 18,
    },
  });

  await prisma.goal.upsert({
    where: { id: "goal-cet6" },
    update: {
      progress: 12,
    },
    create: {
      id: "goal-cet6",
      name: "Prepare for CET-6 vocabulary and listening",
      type: "EXAM",
      deadline: new Date("2026-09-10T16:00:00.000Z"),
      currentLevel: "Vocabulary base is uneven and listening speed feels high.",
      targetOutcome: "Build a stable daily English routine and pass CET-6.",
      dailyAvailableMinutes: 45,
      relatedSubjects: JSON.stringify(["English", "Listening"]),
      weakAreas: JSON.stringify(["Vocabulary", "Long conversation listening"]),
      generatedStages: JSON.stringify([]),
      generatedDailyTasks: JSON.stringify([]),
      progress: 12,
    },
  });

  await prisma.learningResource.upsert({
    where: { id: "resource-math-question-bank" },
    update: {
      currentProgress: "42/320 questions",
    },
    create: {
      id: "resource-math-question-bank",
      name: "Advanced Math Question Bank",
      type: "QUESTION_BANK",
      subject: "Advanced Mathematics",
      goalId: "goal-finals-review",
      totalQuestions: 320,
      currentProgress: "42/320 questions",
      rating: "SUITABLE",
      includedInPlan: true,
    },
  });

  await prisma.learningResource.upsert({
    where: { id: "resource-cet6-word-list" },
    update: {
      currentProgress: "120/1800 words",
    },
    create: {
      id: "resource-cet6-word-list",
      name: "CET-6 Core Word List",
      type: "TEXTBOOK",
      subject: "English",
      goalId: "goal-cet6",
      totalPages: 180,
      currentProgress: "120/1800 words",
      rating: "SUITABLE",
      includedInPlan: true,
    },
  });

  await prisma.course.upsert({
    where: { id: "course-physics" },
    update: {
      name: "College Physics",
    },
    create: {
      id: "course-physics",
      name: "College Physics",
      dayOfWeek: 1,
      startTime: "10:00",
      endTime: "11:40",
      location: "Teaching Building A-204",
      teacherNote: "Bring lab handout.",
      repeatRule: "WEEKLY",
      isProtected: true,
    },
  });

  await prisma.task.upsert({
    where: { id: "task-advanced-math-homework" },
    update: {
      status: "NOT_STARTED",
      courseId: null,
    },
    create: {
      id: "task-advanced-math-homework",
      title: "Advanced Math Homework Part 1",
      description: "Finish the first half of this week's problem set.",
      type: "HOMEWORK",
      subject: "Advanced Mathematics",
      deadline: new Date("2026-07-08T15:00:00.000Z"),
      estimatedMinutes: 60,
      priority: 4,
      urgency: 4,
      deferrable: false,
      status: "NOT_STARTED",
      tags: JSON.stringify(["homework", "math"]),
      goalId: "goal-finals-review",
      courseId: null,
      resourceId: null,
      createdAt: seededAt,
    },
  });

  await prisma.task.upsert({
    where: { id: "task-physics-review" },
    update: {
      status: "IN_PROGRESS",
      courseId: "course-physics",
    },
    create: {
      id: "task-physics-review",
      title: "Review physics lecture notes",
      description: "Summarize the latest mechanics chapter.",
      type: "REVIEW",
      subject: "College Physics",
      deadline: new Date("2026-07-09T12:00:00.000Z"),
      estimatedMinutes: 45,
      priority: 3,
      urgency: 3,
      deferrable: true,
      status: "IN_PROGRESS",
      tags: JSON.stringify(["review", "physics"]),
      courseId: "course-physics",
      createdAt: seededAt,
    },
  });

  await prisma.planItem.upsert({
    where: { id: "plan-math-homework" },
    update: {
      completionStatus: "NOT_STARTED",
      startTime: new Date("2026-07-07T09:00:00.000Z"),
      endTime: new Date("2026-07-07T10:00:00.000Z"),
      plannedMinutes: 60,
    },
    create: {
      id: "plan-math-homework",
      title: "Advanced Math Homework Part 1",
      startTime: new Date("2026-07-07T09:00:00.000Z"),
      endTime: new Date("2026-07-07T10:00:00.000Z"),
      taskId: "task-advanced-math-homework",
      goalId: "goal-finals-review",
      plannedMinutes: 60,
      completionStatus: "NOT_STARTED",
      aiGenerated: false,
    },
  });

  await prisma.planItem.upsert({
    where: { id: "plan-physics-review" },
    update: {
      completionStatus: "IN_PROGRESS",
      startTime: new Date("2026-07-07T14:00:00.000Z"),
      endTime: new Date("2026-07-07T14:45:00.000Z"),
      plannedMinutes: 45,
    },
    create: {
      id: "plan-physics-review",
      title: "Review physics lecture notes",
      startTime: new Date("2026-07-07T14:00:00.000Z"),
      endTime: new Date("2026-07-07T14:45:00.000Z"),
      taskId: "task-physics-review",
      courseId: "course-physics",
      plannedMinutes: 45,
      completionStatus: "IN_PROGRESS",
      aiGenerated: false,
      userNote: "Summarize mechanics notes before dinner.",
    },
  });

  await prisma.focusRecord.upsert({
    where: { id: "focus-physics-notes" },
    update: {
      durationMinutes: 35,
    },
    create: {
      id: "focus-physics-notes",
      taskId: "task-physics-review",
      startTime: new Date("2026-07-05T12:00:00.000Z"),
      endTime: new Date("2026-07-05T12:35:00.000Z"),
      durationMinutes: 35,
      mode: "FOCUS_TIMER",
      completionNote: "Finished the first half of the notes.",
    },
  });

  await prisma.focusRecord.upsert({
    where: { id: "focus-math-pomodoro" },
    update: {
      durationMinutes: 25,
    },
    create: {
      id: "focus-math-pomodoro",
      taskId: "task-advanced-math-homework",
      startTime: new Date("2026-07-07T09:00:00.000Z"),
      endTime: new Date("2026-07-07T09:25:00.000Z"),
      durationMinutes: 25,
      mode: "POMODORO",
      completionNote: "Completed one focused problem-solving block.",
    },
  });

  await prisma.dailyReport.upsert({
    where: { date: new Date("2026-07-05T00:00:00.000Z") },
    update: {
      focusMinutes: 135,
    },
    create: {
      id: "report-2026-07-05",
      date: new Date("2026-07-05T00:00:00.000Z"),
      plannedTaskCount: 4,
      completedTaskCount: 2,
      partiallyCompletedTaskCount: 1,
      notCompletedTaskCount: 1,
      focusMinutes: 135,
      studyTimeBySubject: JSON.stringify({
        "Advanced Mathematics": 80,
        "College Physics": 55,
      }),
      pushedForwardGoals: JSON.stringify(["Review advanced mathematics before finals"]),
      delayedTasks: JSON.stringify(["Vocabulary review"]),
      executionIssues: "Evening energy was lower than expected.",
      aiSuggestionsForTomorrow: "Keep difficult math work before dinner and use shorter evening blocks.",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
