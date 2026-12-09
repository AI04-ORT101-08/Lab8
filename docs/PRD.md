# PRD v1 – Team Board

## Problem
Small student teams (4–5 people) track work in chat threads and lose track of who is doing what. They need one shared place that shows every task and its state.

## Users
- **Team member:** adds tasks, picks them up, marks them done.
- **Team lead:** glances at the board to see progress and who is overloaded.

## Must user stories

### US-01 Manage tasks (CRUD)
As a team member I can create, view, edit and delete tasks.
- Given the title is empty, when I submit, then I see "Title is required" and no request is sent.
- Given I enter a valid title, when I submit, then the task appears in the "To do" column and `GET /api/tasks` returns it.
- Given a task exists, when I click Delete and confirm, then it disappears from the board and from the DB.
- Given a task exists, when I click Edit, change the title and Save, then the board shows the new title after reload.

### US-02 Task status
As a team member I can set a task's status to To do, Doing or Done.
- Given a task, when I edit it and choose "Doing", then it appears only in the Doing column.
- Given a request with status "nope", when sent to `POST /api/tasks`, then the API returns 400 with `{ "error": "Status must be todo, doing or done" }`.

### US-03 Assignee
As a team member I can assign a task to a person.
- Given I enter assignee "Lan", when I save, then the card shows "Lan".
- Given I leave assignee empty, when I save, then the card shows "Unassigned".

### US-04 Validation
As a user I get clear errors for bad input.
- Given a title of 81 characters, when I submit, then the API returns 400 with `{ "error": "Title must be at most 80 characters" }`.
- Given a malformed id such as `/api/tasks/abc`, when requested, then the API returns 400 `{ "error": "Invalid id" }`.

## Should
- Drag and drop between columns.
- Filter by assignee.

## Could
- Due dates, task descriptions.

## Won't (out of scope for v1)
- Login / user accounts
- Multiple boards or teams
- Notifications, comments, file attachments
- Deployment (planned for later sessions)

## Non-functional
- The board shows 50 tasks in under 1 s on localhost.

## US-05 Filter by assignee (promoted from Should to Must in Lab 4)
As a team lead I can filter the board by assignee.
- Given tasks assigned to Lan and Minh, when I request `GET /api/tasks?assignee=Lan`, then only Lan's tasks are returned.
- Given no task is assigned to "Zed", when I request `GET /api/tasks?assignee=Zed`, then the API returns 200 and an empty list.
- Given I pick "Lan" in the assignee filter on the board, then only Lan's tasks are shown in every column; picking "All" shows every task again.

## US-06 Search tasks by title (Feature 4, Lab 5)
As a team member I can search tasks by title so I can quickly find a task on a busy board.
- Given tasks "Write PRD" and "Fix login", when I request `GET /api/tasks?q=prd`, then only "Write PRD" is returned (case-insensitive).
- Given no task title contains "xyz", when I request `GET /api/tasks?q=xyz`, then the API returns 200 and an empty list.
- Given I type "PRD" in the "Search by title" box on the board, then only matching tasks are shown; clearing the box restores all tasks.

## US-07 Move tasks backward & clear filters (Feature 5 / MVP feedback, Lab 8)
As a team member I can move a task backward between columns and clear active filters in one click.
- Given a task is in "Doing", when I click "Move to To do", then it moves to the "To do" column and is saved via `PUT /api/tasks/:id`.
- Given search or assignee filters are active, when I click "Clear filters", then both reset and all tasks are shown.
