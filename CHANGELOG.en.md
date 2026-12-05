# Changelog

The main changes of each version. The same content goes on the GitHub Releases.

[日本語](CHANGELOG.md)

## 0.13.0 (2026-12-05)

The version where the bar of the issue page and the new issue form shows stages as long as their days, in easier-to-read text. There is a database change (migration 008: three columns in the tracker settings table, for a feature still in the works; this version does not use them).

### Changed

- On the bar of the issue page and of the new issue form, a stage is as long as its days (110px for the first day, 10px for each later day; the same on every issue). Non-working days are in the length too, shaded light gray; when a stage ends on a Friday and the next starts on Monday, the weekend closes the earlier stage. The stage names are above the boxes, and the dates under the left end of each box ("Plan:" the day it starts, "Actual:" the day it started and the difference), joined by a thin line (the labels above the bar are gone).
- The text of the bar on the issue page and the new issue form is as large as the rest of Redmine's page (the dates were about 70% of it before), and follows the browser's text size setting. The text in the boxes is dark whatever the stage color.
- The badge in the heading of the issue page's bar names the late stage first ("\"Assembly\" is 2 days late (by the plan it should be in \"Performance test\" now)"); it used to name the stage the plan expects, which looked like a different stage from the red box.
- The duration of a stage that counts non-working days reads "Duration: 8 days (incl. days off)" (shorter), and its checkbox while adjusting reads "Days off too" (to fit in a one-day stage).
- On the issue bar, the current stage's name has a ▶ and is green while on time (or ahead), red when late, so where the issue is stands out among many stages.
- When an issue's schedule is too long for the frame, only the bar scrolls sideways inside it (the whole page body used to). On opening, it scrolls to the current (or late) stage. On the Japanese screens the day unit is 日 everywhere.
- On the issue bar, an actual start is red only when it started late (no more green for on time). The due date at the bar's right end has no frame, the handles between stages are darker and wider while adjusting, and non-working days are a light gray.

### Fixed

- The stage names, dates and the due date on the issue bar can be selected and copied.
- While adjusting, only the checkbox and its words of "Days off too" react to a click (a click anywhere across the stage used to toggle it).
- On the English screens, the difference on the actual line (`(+1d)`) wraps when it does not fit, a long one-word stage name gets a smaller font to fit, and the unit while adjusting is days.

### Removed

- The "schedule with relations" screen that was left as a prototype (`/projects/<identifier>/sequential_tasks/network`; not in a menu, reachable by its URL). A larger schedule of issues joined by relations is being built as a separate plugin.

## 0.12.0 (2026-11-28)

The version where the stages are planned while creating an issue. No database changes (no migrations).

### Added

- The new issue form (also when copying an issue) shows the timeline (the bar of the issue). While creating, change the days of each stage (and "count non-working days") the same way as "adjust the schedule" on the issue page, then save them with the issue. The bar and the start and due date fields are linked: changing the bar makes the due date field the end of the plan, and changing the due date field by hand stretches or shrinks the last stage. Without changes, the standard days as before. When a tracker shows the bar, it is one of the Bamboo chart's. Issues created through the REST API are unchanged.

### Changed

- The heading of the bar on the issue page is now "Timeline" (was "Stage timeline"): the Bamboo chart is the whole project in one list, and the bar of one issue is one line of it.

### Fixed

- On a Redmine served over plain `http://` (not HTTPS), saving an issue inside the side panel or the floating window brought Redmine's header and menus into it. Browsers do not send the header that tells a frame apart to connections that are not secure.
- Browser tooltips no longer get in the way of adjusting the plan. On the issue page, hovering a boundary handle or "count non-working days" showed a tooltip that hid the date labels above the bar. In the adjust mode of the timeline, hovering the bar of an issue whose start cannot move showed the same tooltip twice; the reason now shows in the plugin's own tip next to the pointer.

## 0.11.0 (2026-11-25)

The version of the "Bamboo chart" name. The plugin ID and the database do not change (no migrations).

### Changed

- "Bamboo chart" (one bar divided into the stages of an issue, showing the plan and the actual dates of each stage) is now the name we show. The plugin is listed as "Redmine Sequential Tasks (Bamboo chart)", and the default name of the tab in the project menu is "Bamboo chart" ("バンブーチャート" in Japanese). A tab name set in the plugin settings stays as it is. The plugin ID (`redmine_sequential_tasks`) is unchanged, so no reinstall or migration is needed.
- "Pipeline" in the administration screen and the manual is now "the stages", "stage sequence" or "the plan of the stages". The titles and openings of the README and the manual now lead with "Bamboo chart", and their images were retaken.
- The id and class of the bar on the issue page are now `#sq-bamboo-bar` and `.sq-bamboo-bar-editing` (were `#stage-pipeline-bar` and `.stage-pipeline-editing`). If your own CSS points at the old id, update it.

## 0.10.0 (2026-11-21)

A version about opening and reading issues from the screens (the panel at the bottom, a small window with the schedule only, up and down in the order of the table). No database changes.

### Changed

- The start date of a branched task: when the parent starts later than today (an issue not started yet, planned to begin next week, for example), the branch starts on the parent's start date instead of today. Both the timeline's `＋🌿` and the form on the issue page.
- The side panel (the issue page and its editing) can also stand at the bottom of the screen. A button in its head switches it; at the bottom, its top edge drags its height. The browser remembers both.
- The row of the issue open in the panel gets a light blue background and a blue line at its left (timeline and matrix). When another issue is opened inside the panel, the mark moves with it.
- A small window with the schedule only (on trial): a double click on a bar of stages floats a small window over the table with the yellow box of the issue page only (the main fields, the stage timeline with adjusting, the description, the attachments, the subtasks and the related issues). Its head moves it and its lower right corner resizes it; the browser remembers both. It first opens tall enough for two or three lines of the description, and a long description scrolls in its own box. While it is open, a click on a subject or a bar shows that issue in it, and so do "↑ Up" and "↓ Down" in its head.
- The head of the panel has "↑ Up" and "↓ Down", which move to the issue one row up or down in the table on the screen (its sorting, filters and folding). Redmine's own "« Previous | Next »", which follow the issue numbers, are not shown in the panel.
- The screens of the plugin (timeline, matrix, analysis) leave out Redmine's footer ("Powered by Redmine") and give its height to the table. Every other screen of Redmine keeps it.
- The timeline, matrix and analysis screens show, at the top right, when the page was opened (date, time and time zone), for screenshots.

### Fixed

- When another issue was opened inside the panel, the title in the head of the panel and its "Open as a page" link stayed on the previous issue.
- The plan of an issue in a status that is not a stage (a "New" not used as a stage, for example), before any stage had started, could not be adjusted. It can now be adjusted from the first stage, start date included (dragging on the timeline, adjusting on the issue page, editing the start date directly).
- The explanation of the adjust modes (due date first, days first) had no full stop and ran into the next sentence.
- English screens: the tip of the timeline's slow-stage switch now matches the chip ("x N median").

## 0.9.1 (2026-11-17)

Small fixes to 0.9.0. No database changes.

### Fixed

- **How dates are written**: full dates (the history details, tips, milestones and so on) follow Redmine's "Date format" setting (Administration > Settings > Display). Short month-and-day dates follow the language (Japanese "11/16", English "Nov 16"). They were fixed before.
- **Names**: the module in the project settings and the view permission in the roles showed English names even on Japanese screens; they now have names in both languages.
- **The tracker settings**:
  - Leaving the page with unsaved changes asks first.
  - The color samples are larger and have names for screen readers; a color chosen in the color picker marks the sample of the same color.
  - "(not in the workflow)" explains what it means and what to do.
  - Saving stages while the tracker is not enabled tells so.
  - The page's styles and scripts moved to files, so a strict CSP or a dark theme breaks it less.
- **The timeline**: the lightning line, slowness, ◆ lines and band switches have tips. On the matrix, the tracker filter sits with the other filters.

### Updating

No database changes. Replace `plugins/redmine_sequential_tasks/` and restart Redmine.

## 0.9.0 (2026-11-16)

The first public release. For all the features, see the [README](README.md) and the [manual](docs/MANUAL.en.md). The changes since 0.8.0 are:

### New

- **The tab can be renamed**: with "Tab name" in the plugin settings (Administration → Plugins → Configure), rename the tab in the project menu and the headings of the timeline, the matrix and the analysis (when blank, "Sequential Tasks"; up to 30 characters).
- **Changing the tracker of an existing issue to a sequential one creates its stages**: as when an issue is created, the stages are laid out from the start date with the standard days, and the due date is set to the end of the plan. If a person who may not change the start or due date by the workflow makes the change and that date would move, the save is refused.
- **Adjust mode** (the timeline's "📅 Adjust"): the "saved" notice shows the number and subject of the issue.
- **Touch, keyboard and screen readers**: in "Adjust schedule" on the issue page, the handles are easier to grab, the day fields are wider and have accessible names. The explanation of the mode and the reason why the start date cannot be changed are shown on the screen. Esc cancels the adjustment.

### Changed

- **"Due date first" now always means "only the neighbor of the moved boundary changes"**: changing the start date stretches or shrinks only the first stage. Switching "Count non-working days" counts the days of that stage again, keeping its dates.
- **"Ahead" is shown on weekends and non-working days too**: on a day that falls in no stage, the issue is compared with the stage it should have been in on the last working day before (previously, no issue was "Ahead" on weekends).
- **An issue created with a start date in the future** shows its first stage as "Planned" until the start date comes (no actual start is shown). The time spent in the analysis is also counted from the planned start.

### Other

- Added the manual ([docs/MANUAL.en.md](docs/MANUAL.en.md)). The images and videos show made-up data. The release zip does not include the images.
- The license is now GPLv2 or any later version (the same as Redmine).

### How to update

There is no database change since 0.8.0. Replace `plugins/redmine_sequential_tasks/` with the new version and restart Redmine. For a first installation, see "Installation" in the README.

### What has been checked

- The tests all pass on both Redmine 6.1.5 and 7.0.2. The screens on 7.0.2 have not been checked.
- The screens have been checked in the author's environment (Redmine 6.1.5, PostgreSQL 17, a Chromium-based browser). Redmine 6.0.x, MySQL and SQLite, Firefox and Safari have not been checked.

## Versions before the public release

Versions released in the author's environment, used while building it, before the public repository was made.

- **0.8.0** (2026-11-14): CSV of the matrix, stages that count non-working days, no plan when the settings leave no working day, the shading of the timeline follows the non-working days setting, the look of the adjust mode. Fixed bugs such as the plan breaking when the start and due dates were changed at once. Input limits, guards against mistakes, CSV formula neutralization. Database change (migration 007).
- **0.7.0** (2026-11-14): adjusting the plan ("Adjust schedule" on the issue page, with Due date first and Days first; adjusting the start date), the timeline's "📅 Adjust" mode, the bar on the issue page looks the same as on the timeline.
- **0.6.0** (2026-11-12): the 0-day stage (waiting to be picked up). Database change (migration 006).
- **0.5.0** (2026-11-12): standard days per project, and the permission "Adjust the standard days". Database change (migration 005).
- **0.4.0** (2026-11-12): on the page of an issue with branches, a timeline of that issue and its branches. Finished stages drawn pale. The bar style per tracker. Database change (migration 004).
- **0.3.0** (2026-11-12): the tracker settings screen rebuilt, three bar styles, a switch for the slow-stage chips. Security fixes (limits on the values of stage colors, branches created from a private parent, getting around read-only fields of the workflow).
- **0.2.0** (2026-11-12): the side panel on the right, to edit an issue while looking at the timeline.
- **0.1.0** (2026-11-12): the first version. Plan vs. actual of stages, the timeline, milestones and phase bands, whether a release will be met, loose branches, reordering, the matrix, the analysis, full view and printing.
