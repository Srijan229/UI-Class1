# Fitness Habit Tracker: HW3 vs Updated Version

## App URLs

- HW3 version: `PASTE_HW3_URL_HERE`
- Updated version addressing usability issues: `PASTE_UPDATED_URL_HERE`

If you are reviewing locally instead of through a deployed URL, open [index.html](/d:/Ui-PDF/mod-8/fitness-tracker%20(2)/fitness-tracker/index.html).

## What Changed

This updated version addresses four of the usability issues identified in Module 6 Group Assignment 1:

1. Scheduling controls were easy to misinterpret.
2. Units were not consistently visible during logging.
3. Edit and Pause actions created confusion and hidden consequences.
4. Search and Progress behaviors did not match user expectations.
5. Limited recovery and confirmation for key actions was also improved as part of the update.

## Where To Look In The App

- `Habits` tab: updated scheduling guidance, target/day matching, clearer edit/pause labels.
- `Log` tab: unit-aware amount field, habit context panel, broader search behavior.
- `Progress` tab: quick log action from the weekly view, stronger copy confirmation.
- `Recent logs` and `Habit progress`: delete actions now support undo.

## Before vs Now Summary

### Before

- Users had to infer the relationship between weekly target frequency and scheduled day checkboxes.
- The log form showed `Amount` without keeping the correct unit visible next to the input.
- `Edit` and `Pause` were visually close and pause did not clearly explain that the habit would disappear from logging choices.
- Search only matched a narrow set of fields, and Progress did not support direct logging from the weekly view.
- Delete and copy actions had minimal recovery or confirmation feedback.

### Now

- The habit form explicitly explains that scheduling is a two-step decision, shows how many days are selected, requires the selected day count to match the weekly target, and includes a `Match target automatically` shortcut.
- The log form shows the selected habit context, updates the amount label to include the current unit, and explains exactly what unit to enter.
- Habit actions are labeled more clearly as `Edit details` and `Pause from logging` / `Resume logging`, and pausing now warns that the habit will be hidden from log/progress selectors.
- Search now matches habit name, type, unit, difficulty, date, and notes. The weekly Progress view now includes a direct `Log` action for due habits.
- Deleting a log entry now offers `Undo`, and copying a summary provides clearer confirmation text.

## Issue-by-Issue Write-Up

### Issue 1

**Copied issue text:**  
Issue 1: Scheduling controls are easy to misinterpret  
Multiple participants struggled to understand how to set scheduled days for a habit. Participant C assumed the weekly target frequency would automatically select days and did not notice the day checkboxes (C1). Participant A attempted to save before selecting any days and was unsure what was required (A1). This indicates the form does not clearly communicate required inputs or the relationship between frequency and scheduled days. Related incidents: A1, C1.

**Representative screenshot to include:**  
Add an HW3 screenshot of the old `Habits` form showing the weekly target dropdown and the less prominent day checkboxes.

**How the issue was addressed:**  
The `Habits` form now explains that users must first choose a weekly target and then choose the exact scheduled days. A selected-day counter appears beside the weekly target, the save button remains disabled until the number of selected days matches the target, and a `Match target automatically` button helps users quickly create a schedule. This makes the required inputs and the relationship between frequency and days visible before the user tries to save.

**New screenshot(s) to include:**  
- Updated `Habits` form showing the scheduling notice
- Selected-day counter and validation hint
- `Match target automatically` button

**Where to look in the app:**  
Open the `Habits` tab and inspect the `Create a habit` card near the scheduling section.

### Issue 2

**Copied issue text:**  
Issue 2: Units are not consistently visible during logging  
Participants experienced uncertainty or mistakes around the unit associated with the Amount field. Participant A hesitated because the unit was not shown next to the input and relied on a separate hint (A3). Participant D logged using the wrong unit mental model and noticed only after reviewing the log (D1). This can lead to incorrect entries and reduce confidence in the tracker. Related incidents: A3, D1.

**Representative screenshot to include:**  
Add an HW3 screenshot of the old `Log` form where `Amount` appears without the unit in the field label.

**How the issue was addressed:**  
The `Log` tab now includes a habit context card that updates when a habit is selected. The amount label changes from `Amount` to `Amount (minutes)` or the relevant unit, a visible status note confirms the current logging unit, and helper text explains exactly what should be entered. This keeps the unit visible at the moment of entry instead of requiring users to remember it from another part of the screen.

**New screenshot(s) to include:**  
- Updated `Log` form with a selected habit
- Amount field showing the unit in the label
- Habit context card explaining the goal and unit

**Where to look in the app:**  
Open the `Log` tab, choose a habit from the dropdown, and inspect the amount field and the blue context panel above it.

### Issue 3

**Copied issue text:**  
Issue 3: Edit and Pause actions create confusion and hidden consequences  
The habit list places multiple actions close together, which led to accidental pausing and confusion about why a habit was missing from Log selections (B1). Participant A also looked for direct click-to-edit behavior and delayed discovering the Edit control (A2). These incidents suggest that action affordances and consequences are not immediately clear for first-time users. Related incidents: A2, B1.

**Representative screenshot to include:**  
Add an HW3 screenshot of the old habit list showing the original `Edit` and `Pause` buttons.

**How the issue was addressed:**  
The habit list now uses clearer action labels: `Edit details` and `Pause from logging` / `Resume logging`. Pausing also triggers a confirmation message that explains the consequence: paused habits disappear from the log and progress selectors until resumed. This reduces accidental action selection and makes the downstream effect of pausing visible before the user commits.

**New screenshot(s) to include:**  
- Updated habit list with clearer action labels
- Pause confirmation dialog

**Where to look in the app:**  
Open the `Habits` tab and inspect the action buttons in the `Your habits` list.

### Issue 4

**Copied issue text:**  
Issue 4: Search and Progress behaviors do not match user expectations  
Participant B expected Search to match broader attributes (such as habit type) and interpreted empty results as a failure (B2). Participant B also expected Progress to support logging a missed habit directly from the weekly view (B3). This mismatch increases time and effort during common workflows. Related incidents: B2, B3.

**Representative screenshot to include:**  
Add an HW3 screenshot of the old search placeholder and the old weekly progress view without direct logging actions.

**How the issue was addressed:**  
The search box now explicitly states that it matches habit, type, date, unit, difficulty, and notes, and the filtering logic has been expanded accordingly. In the weekly Progress view, due habits now include a `Log` button that takes the user directly to the `Log` tab with the habit and date prefilled. Together, these changes make the search behavior broader and align the progress screen with the user expectation of acting directly from the weekly view.

**New screenshot(s) to include:**  
- Updated search field helper text
- Weekly progress grid showing a `Log` button on a due habit

**Where to look in the app:**  
- `Log` tab: search box in `Recent logs`
- `Progress` tab: `This week` grid

### Issue 5

**Copied issue text:**  
Issue 5: Limited recovery and confirmation for key actions  
Participants wanted stronger feedback and recovery options for high-impact actions. Participant D expected clearer confirmation after copying a summary and clicked multiple times (D2). Participant C wanted an undo option after deleting a log entry (C3). Short-lived confirmations and no undo can increase anxiety and reduce trust. Related incidents: C3, D2.

**Representative screenshot to include:**  
Add an HW3 screenshot of the old delete flow and the old copy-summary behavior.

**How the issue was addressed:**  
Deleting a log now shows a toast with an `Undo` action for a short period, allowing quick recovery from mistakes. Copying a summary now updates visible status text and shows a clearer confirmation message that tells the user the copy action succeeded. These changes reduce anxiety around destructive actions and provide stronger evidence that the system responded.

**New screenshot(s) to include:**  
- Delete confirmation followed by undo toast
- Updated copy summary confirmation/status text

**Where to look in the app:**  
- `Log` tab: delete any recent log
- `Progress` tab: click `Copy summary`

## Suggested Screenshot File Names

- `screenshots/hw3-habits-scheduling.png`
- `screenshots/updated-habits-scheduling.png`
- `screenshots/hw3-log-units.png`
- `screenshots/updated-log-units.png`
- `screenshots/hw3-habit-actions.png`
- `screenshots/updated-habit-actions.png`
- `screenshots/hw3-progress-search.png`
- `screenshots/updated-progress-search.png`
- `screenshots/updated-undo-copy-feedback.png`

## Submission Note

Before submitting, replace the two placeholder URLs at the top of this file and insert your actual screenshots in the sections above. The updated behaviors are all implemented in [index.html](/d:/Ui-PDF/mod-8/fitness-tracker%20(2)/fitness-tracker/index.html).
