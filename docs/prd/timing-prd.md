# Timing PRD

## 1. Document Status

- Product: Timing
- Document type: Product Requirements Document
- Status: Draft
- Target user for the first version: A student using the product for personal study planning
- Implementation strategy: Build module by module, in dependency order

## 2. Product Summary

Timing is a personalized AI study planning and schedule management system for students.

It combines basic productivity tools such as tasks, course schedule, calendar, focus timer, Pomodoro timer, learning resources, and daily review with AI capabilities such as goal breakdown, dynamic rescheduling, course recommendation, resource search, and study reports.

The core value is:

> Turn "what I want to achieve" into "what I should do today, when I should do it, and how to adjust if reality changes."

## 3. Goals

Timing should help the user:

1. Know what to study today.
2. Avoid forgetting homework, exams, and review tasks.
3. Break long-term study goals into executable daily plans.
4. Adjust plans when real life interrupts the original schedule.
5. Build plans around personal study rhythm, sleep schedule, available time, and focus habits.
6. Track completion through checkable tasks and daily AI reports.
7. Manage existing courses, online classes, materials, question sets, and learning resources.

## 4. Non-Goals For The First Version

The first version should not include:

1. Multi-user collaboration.
2. Social features.
3. Payment or subscription features.
4. Complex permission management.
5. School educational system import.
6. Full multi-device cloud sync.
7. A native mobile app.
8. A WeChat mini program.

These can be considered after the core personal planning workflow is stable.

## 5. Key Product Principles

1. AI assists planning, but the user remains in control.
2. AI should not silently make irreversible decisions.
3. Fixed course time and sleep time should protect the user's schedule boundaries.
4. Plans must be executable, not just inspirational.
5. Every planned task should be trackable.
6. Incomplete tasks should feed back into future planning.
7. Online search and course recommendation must be optional and user-confirmed.
8. The first version should prefer simple, reliable workflows over complex automation.

## 6. Core Data Concepts

### 6.1 User Preferences

Stores the user's personal rhythm and planning constraints.

Fields:

- Wake-up time
- Sleep time
- Optional nap time
- Available study time ranges
- Preferred focus duration
- Preferred break duration
- Daily maximum study load
- Whether difficult tasks can be scheduled at night
- Sleep report reminder offset, default 30 minutes before sleep time
- Weak subjects
- Preferred study modes, such as Pomodoro or long focus blocks

### 6.2 Task

Represents homework, review work, practice, reading, online class watching, or a general todo.

Fields:

- Title
- Description
- Type: homework, review, exam preparation, online course, practice, reading, general todo
- Subject or course
- Deadline
- Estimated duration
- Priority
- Urgency
- Deferrable flag
- Status: not started, in progress, completed, partially completed, not completed, postponed
- Tags
- Parent goal, optional
- Related resource, optional

### 6.3 Course

Represents fixed school courses or fixed time blocks.

Fields:

- Course name
- Day of week
- Start time
- End time
- Location
- Teacher or note
- Repeat rule
- Whether this block is protected from scheduling

### 6.4 Goal

Represents a long-term study target.

Examples:

- Prepare for CET-6
- Pass a physics make-up exam
- Review advanced mathematics before finals
- Complete a programming project

Fields:

- Goal name
- Goal type
- Deadline
- Current level
- Target outcome
- Daily available time
- Related subjects
- Weak areas
- Generated stages
- Generated daily tasks
- Progress

### 6.5 Learning Resource

Represents an online course, textbook, handout, question bank, past paper, or other material.

Fields:

- Resource name
- Resource type: online course, textbook, handout, question bank, past paper, video playlist
- Subject or goal
- Link, optional
- Total duration, optional
- Total pages, optional
- Total questions, optional
- Current progress
- User rating: suitable, too hard, too easy, not useful
- Whether it is included in the plan

### 6.6 Plan Item

Represents one scheduled block on a day timeline.

Fields:

- Title
- Start time
- End time
- Related task
- Related course
- Related goal
- Related resource
- Planned duration
- Actual duration
- Completion status
- AI-generated flag
- User note

### 6.7 Focus Record

Represents one completed focus session.

Fields:

- Related task
- Start time
- End time
- Duration
- Mode: focus timer or Pomodoro
- Completion note

### 6.8 Daily Report

Represents the AI-generated study review for one day.

Fields:

- Date
- Planned task count
- Completed task count
- Partially completed task count
- Not completed task count
- Focus duration
- Study time by subject
- Pushed-forward goals
- Delayed tasks
- Execution issues
- AI suggestions for tomorrow

## 7. Module Plan

The product should be implemented as 8 modules.

## Module 1: Project Foundation And Data Model

### Purpose

Create the technical foundation and define shared data structures used by later modules.

### Scope

- Project directory structure
- Frontend and backend foundation
- Basic app routing
- Local data persistence approach
- Shared data models for tasks, courses, goals, resources, plan items, focus records, daily reports, and user preferences

### Out Of Scope

- Full business logic
- AI integration
- Dynamic rescheduling
- Production database

### Acceptance Criteria

- The project can start locally.
- Basic pages or routes exist.
- Core data structures are documented or represented in code.
- No complete feature workflow is required yet.

## Module 2: Todo Items And Task Pool

### Purpose

Allow the user to manage all study-related tasks. This is the base input for future planning.

### Scope

- Create task
- Edit task
- Delete task
- Mark task as completed
- Mark task as partially completed
- Mark task as not completed
- Mark task as postponed
- Set deadline
- Set estimated duration
- Set priority and urgency
- Assign subject or course
- Add tags
- Filter and sort task list

### Out Of Scope

- Automatic scheduling
- AI task generation
- Reminder notifications

### Acceptance Criteria

- The user can create and manage tasks.
- Each task has a clear status.
- Task data can be used by later planning modules.

## Module 3: Course Schedule And Personal Rhythm

### Purpose

Record fixed time blocks and personal rhythm so the system knows when the user can study.

### Scope

- Add course
- Edit course
- Delete course
- Weekly course schedule view
- Protected course time blocks
- Set wake-up time
- Set sleep time
- Set optional nap time
- Set available study time ranges
- Set preferred focus duration
- Set preferred break duration
- Set daily maximum study load
- Set whether difficult tasks can be scheduled at night
- Set sleep report reminder time, default 30 minutes before sleep

### Out Of Scope

- AI schedule optimization
- Automatic import from school systems
- Complex recurring rule editor

### Acceptance Criteria

- The user can define fixed courses.
- The user can define basic sleep and study rhythm.
- Later scheduling can avoid protected course and sleep time.

## Module 4: Today Plan And Calendar View

### Purpose

Show tasks and courses as an executable daily schedule.

### Scope

- Today timeline
- Current task
- Next task
- Must-do tasks for today
- Deferrable tasks for today
- Weekly calendar view
- Checkable plan items
- User confirmation for generated plans
- Manual adjustment of plan items

### Out Of Scope

- Full automatic scheduling algorithm
- AI-generated plans
- Monthly calendar view

### Acceptance Criteria

- The user can see today's schedule.
- Courses and tasks can appear together on the timeline.
- The user can check off scheduled items.
- The user can manually adjust the plan.

## Module 5: Focus Timer And Pomodoro

### Purpose

Provide basic focus tools and generate real study records.

### Scope

- Start focus timer
- Pause focus timer
- End focus timer
- Pomodoro mode
- Custom Pomodoro duration
- Bind focus session to a task
- Record focus duration
- Show today's focus statistics

### Out Of Scope

- Advanced charts
- Cross-device focus sync
- Team focus rooms

### Acceptance Criteria

- The user can start a focus session for a task.
- The user can complete a focus session.
- Focus records are saved.
- Focus records can be used by daily reports.

## Module 6: Study Goals And Learning Resource Library

### Purpose

Support long-term goals and connect them with actual study resources.

### Scope

- Create study goal
- Edit study goal
- Delete study goal
- Set goal deadline
- Set current level
- Set expected daily study time
- Add learning resource
- Edit learning resource
- Delete learning resource
- Record resource duration, pages, question count, or progress
- Link resource to goal

### Out Of Scope

- AI goal breakdown
- Online course search
- Automatic resource duration detection

### Acceptance Criteria

- The user can create long-term study goals.
- The user can add resources such as courses, textbooks, and question banks.
- Resources can be linked to goals.
- Resource progress can be updated manually.

## Module 7: Scheduling Engine And Dynamic Rescheduling

### Purpose

Generate and update study plans based on tasks, courses, goals, resources, and user rhythm.

### Scope

- Generate today plan from tasks and courses
- Respect protected course time
- Respect sleep time and available study ranges
- Sort tasks by deadline, priority, urgency, and estimated duration
- Split large tasks into smaller blocks
- Leave room for breaks
- Detect time shortage
- Suggest task tradeoffs
- Reschedule remaining time after user interruption
- Return unfinished tasks to the task pool

### Out Of Scope

- AI natural language understanding
- Online course recommendation
- Fully optimized academic planner

### Acceptance Criteria

- The system can generate a reasonable today plan.
- The system can avoid fixed course and sleep time.
- The system can reschedule after the user reports a time change.
- The system can explain which tasks are kept, shortened, postponed, or dropped.

## Module 8: AI Assistant And Study Reports

### Purpose

Use real AI API capabilities for natural language input, goal breakdown, optional online search, and daily reports.

### Scope

- Natural language task creation
- Natural language goal creation
- AI breakdown of long-term goals
- AI generation of stage plans
- AI generation of daily tasks
- Ask whether the user needs course or resource recommendations
- Search online only after user confirmation
- Optional search for online course duration or resource structure
- Add selected resources to the learning resource library
- Ask for task completion confirmation after planned time blocks
- Generate daily study report before sleep time
- Use daily report results to suggest tomorrow adjustments

### Out Of Scope

- AI making final irreversible decisions without confirmation
- Always-on online search
- Automatic collection of private data without user action

### Acceptance Criteria

- The user can create a task or goal using natural language.
- AI can turn a long-term goal into a structured learning plan.
- AI asks before recommending courses or searching online.
- AI can generate a daily report using task and focus data.
- AI suggestions can feed into future planning.

## 8. AI Interaction Requirements

### 8.1 Goal Breakdown

When the user enters a goal, AI should identify:

- Goal type
- Deadline
- Current level
- Target level
- Available study time
- Weak areas
- Existing resources

If key information is missing, AI should ask the user to supplement it or generate a clearly marked draft plan.

### 8.2 Optional Course Recommendation

After generating a study plan, AI should ask:

> I have generated a study plan for this goal. Do you want me to recommend suitable courses, materials, or practice resources?

Possible user choices:

- Recommend courses
- Recommend free resources only
- Recommend practice materials only
- Not now

Online search should only happen after the user chooses one of the recommendation options.

### 8.3 Optional Resource Duration Search

When the user adds an online course or named resource, AI may ask:

> Do you want me to search for the approximate course duration and chapter structure? This can make the study plan more accurate.

Possible user choices:

- Search course duration
- I will fill it manually
- Skip for now

### 8.4 Dynamic Rescheduling

When the user says something like:

- I just came back.
- I went out and missed the previous study block.
- I only have two hours tonight.
- I am too tired for difficult tasks.
- This task took longer than expected.

The system should:

1. Determine remaining available time.
2. Identify must-keep tasks.
3. Identify tasks that can be shortened.
4. Identify tasks that can be postponed.
5. Generate an updated plan.
6. Explain the reason for the changes.

## 9. Task Completion And Daily Review

### 9.1 Checkable Plan Items

Each scheduled plan item should be checkable.

Supported statuses:

- Not started
- In progress
- Completed
- Partially completed
- Not completed
- Postponed

### 9.2 Completion Reminder

After a planned task time block ends, the system should remind the user to confirm completion.

Example:

> You planned to finish "Advanced Math Homework Part 1" from 14:00 to 15:00. Do you want to mark the result now?

Possible actions:

- Completed
- Partially completed
- Not completed
- Postpone
- The plan was interrupted

### 9.3 Sleep-Time Report Trigger

The user can set wake-up and sleep time.

By default, the system should remind the user to generate the daily study report 30 minutes before the configured sleep time.

Example:

- Sleep time: 23:30
- Report reminder: 23:00

Reminder:

> Today is almost over. Do you want to confirm today's tasks and generate your study report?

### 9.4 Daily Study Report

The daily report should include:

- Planned task count
- Completed task count
- Partially completed task count
- Not completed task count
- Completion rate
- Total focus duration
- Study time by subject
- Goals that moved forward
- Tasks that were postponed
- Execution issues
- AI suggestions for tomorrow

Before generating the report, the system should ask the user to confirm any unconfirmed tasks.

## 10. Suggested Implementation Order

1. Module 1: Project Foundation And Data Model
2. Module 2: Todo Items And Task Pool
3. Module 3: Course Schedule And Personal Rhythm
4. Module 4: Today Plan And Calendar View
5. Module 5: Focus Timer And Pomodoro
6. Module 6: Study Goals And Learning Resource Library
7. Module 7: Scheduling Engine And Dynamic Rescheduling
8. Module 8: AI Assistant And Study Reports

This order keeps the foundation stable before AI features are added.

## 11. First Version MVP

The MVP should include:

- Todo items
- Course schedule
- Today plan
- Weekly calendar
- Focus timer
- Pomodoro timer
- Wake-up and sleep time settings
- Personal study preferences
- Study goals
- Learning resource library
- Basic scheduling engine
- Task completion checkboxes
- Daily study report
- AI goal breakdown
- Dynamic rescheduling

## 12. Later Enhancements

Potential later features:

- Monthly calendar view
- Browser notifications
- PWA mobile notifications
- Mistake notebook
- Data charts
- Weekly AI report
- Multi-device sync
- WeChat mini program version
- School schedule import
- More advanced resource search

