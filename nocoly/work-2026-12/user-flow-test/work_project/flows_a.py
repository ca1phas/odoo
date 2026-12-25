# Builds flows/project.json, part A: PRJ-01 .. PRJ-07
P='TEST UAT PROJECT '
N,R,A,X='normal','refusal','automation','cross-module'
F=[]
def flow(id,name,who,goal,kind,start,steps,covers,basis):
    F.append({'id':id,'name':name,'who':who,'goal':goal,'kind':kind,'start':start,
      'steps':[{'no':i+1,'do':d,'where':w,'expect':e,'type':t} for i,(d,w,e,t) in enumerate(steps)],'covers':covers,'basis':basis})

flow('PRJ-01','Get ready to run projects','Project administrator',
 'What a project needs is there before the first one is opened: who works and what an hour costs, a tag, a role, a stage, and services that open projects and tasks.','setup',
 ['nothing: every record is made here'],[
 (f'New employees `{P}Engineer` with Hourly Cost 40 and `{P}Consultant` with Hourly Cost 60; Related User stays empty','Employees > New','Both are saved and active in NOCOLY SDN. BHD., Hourly Cost 40.00 and 60.00',N),
 ("Change the Engineer's Hourly Cost to -5 and save",'Employees > the Engineer','Refused: a cost cannot be below 0. It is still 40.00',R),
 (f'New contacts `{P}Customer` and `{P}Subcontractor`','Contacts > New','Both are saved',N),
 (f'New tag `{P}rollout`; then another one with the same name','Project Tags > New','The first is saved, the second is refused because the name exists',R),
 (f'New role `{P}Designer` with Travis as its only team member','Project Roles > New','Saved, Active is ticked',N),
 (f'New task stage `{P}Review`, Sequence 12, not Folded, not For New Projects','Task Stages > New','Saved; in the list it stands between In Progress (10) and Done (15)',N),
 (f'New product `{P}Consulting hour`: Service, Unit Hours, Sales Price 150, Sales Taxes 8% S, Invoicing Policy Delivered quantities, Track Service From timesheets, Create on Order Project & Task. On the way try the other choices of Create on Order','Products > New','Track Service and Create on Order show for a service and not for goods. Project and Project & Task offer a Project Template; Task offers a Project and a Task Template; Nothing offers neither. Saved with one variant',N),
 (f'Four more services: `{P}Support hours prepaid` (Hours, 120, 8% S, Ordered quantities, From timesheets, Project & Task); `{P}Fixed installation` (Units, 2,000, 8% S, Ordered quantities, By hand, Task, no project); `{P}Extra hours` (Hours, 100, 8% S, Delivered quantities, From timesheets, Nothing); `{P}Subcontract work` (Purchase ticked, Sales not, cost 300, no tax)','Products > New','All four are saved with these settings',N),
 (f'New activity plan `{P}Kick-off plan` for the model Task with two steps for Travis: a to-do on the plan date, a call 3 days after it','Activity Plans > New','Saved with its two steps; later it is offered for tasks only (used in PRJ-03)',N),
 ],['Project Tags','Project Roles','Task Stages','Employees › Hourly Cost','Products › Track Service, Create on Order, Project, Project Template (rules)','Activity Plans'],
 'project/models/project_tags.py:25 (unique name); project_role.py; sale_project/models/product_template.py:11-47 (Create on Order, Project, Project Template, Task Template); sale_timesheet/models/product_template.py:12-27; nocoly BUSINESS-RULES.md › N06 (costs not below 0)')

flow('PRJ-02','Open a project and plan the work','Project manager',
 'A project is opened for a customer, gets its stages, tasks and hours, and is found by the people who should see it.','main',
 ['customer, tag and stage Review from PRJ-01'],[
 (f'New project `{P}Office refit`, Start Date 2026-12-10, Expiration Date 2026-12-01, save','Projects > New',"Refused: “The project's start date must be before its end date.” Nothing is saved",R),
 ('Put the Expiration Date on 2027-01-31, choose the customer and the tag, Allocated Time 40, save','Projects > New','Saved. Within a minute: Project Manager Travis, Visibility All internal users, Stage To Do, Status Set Status, the task stages New, In Progress, Done and Cancelled, Timesheets ticked, and an analytic account of the same name in the plan Projects, for this customer',A),
 (f'Tick Use Milestones, Recurring Tasks and Task Dependencies and add the stage `{P}Review` to Tasks Stages','Projects > the project','Saved; the project has five stages: New, In Progress, Review, Done, Cancelled',N),
 (f'New task `{P}Design the layout` in this project; type nothing else','Tasks > New',"The form fills the project's customer, State In Progress, Low priority and me as assignee. Within a minute the task stands in New, the first stage",A),
 (f'New tasks `{P}Order the furniture` (Allocated Time 8, High priority, Deadline 2027-01-15 17:00) and `{P}Paint the walls` (Allocated Time 6)','Tasks > New','Both stand in New; the project lists its three tasks and shows Task Count 3, Closed Task Count 0',N),
 ('Open the Stage picker of `Design the layout` and move the task to In Progress','Tasks > the task, then the board Tasks','Only the five stages of this project are offered. The card is in the column In Progress. Task Stage Changes has three lines: entered New (1), left New (-1, with its days), entered In Progress (1)',A),
 (f'Rename the project to `{P}Office refit 2027`','Projects > the project','Within a minute its analytic account has the new name too, so that reports by account still say which project it is',A),
 ('Move the project from To Do to In Progress','Projects > Projects by Stage','It stands in the column In Progress; its status, dates and tasks do not change',N),
 ('Press Add to Favourites and open My Favourites; then press Remove from Favourites','Projects > the project; Projects > My Favourites','After the first press it is in My Favourites and the button is Remove from Favourites; after the second it has left that list',N),
 ('Set Visibility to Team members only and empty the Project Manager; look at the lists; add Travis to Team Members; then put Visibility and manager back','Projects > the project, Projects, Projects by Stage','Without manager and team the project is in neither list for me (tasks assigned to me stay visible to me); as a team member I see it again',N),
 ],['Projects','Tasks','Task Stages','Project Stages','Task Stage Changes','Add to Favourites (button)','Remove from Favourites (button)','A project starts before it ends (rule)','Projects: a project that tracks timesheets gets its analytic account (automation)','Projects: a new project starts in the first stage (automation)','Project - A new project gets its task stages (automation)',"Tasks: a task made without the form gets the form's defaults (automation)","Project - A task's change of stage is noted (automation)"],
 'project/models/project_project.py:183, :65, :685-695 (account renamed with the project); project_task.py:120, :427, :689; hr_timesheet/models/project_project.py:132 (account); nocoly/worksheets/30-project.md §4 (the account comes by a workflow; the board shows every stage); DECISIONS.md:182 (where build and Odoo differ on a detail, Odoo wins)')

flow('PRJ-03','Share out the work','Team member',
 'Work is cut into sub-tasks, tasks wait for each other, and everybody keeps their own board.','main',
 ['project Office refit 2027 with three tasks and Task Dependencies on (PRJ-02)','Kick-off plan (PRJ-01)'],[
 (f'Add two sub-tasks in the table of `Order the furniture`: `{P}Compare three offers` and `{P}Place the order`','Tasks > Order the furniture > Sub-tasks',"Within a minute both have the main task's project and customer, stage New, In Progress; the project's Task Count is 5",A),
 ('Empty the Project of `Order the furniture` and save','Tasks > the task',"Refused: “This task has sub-tasks, so it can't be private.”",R),
 (f'New task `{P}Call the landlord` with neither project nor assignee; then with Travis as assignee','Tasks > New','The first try is refused: an assignee is needed. With me on it, it is saved as a private task, without a stage',R),
 ('Set Blocked By of `Paint the walls` to `Design the layout`','Tasks > Paint the walls','Within a minute it is Waiting, and `Design the layout` shows it under Blocks',A),
 ('Set Blocked By of `Design the layout` to `Paint the walls`','Tasks > Design the layout','Within a minute Blocked By is empty again and I am told “Two tasks cannot depend on each other.”; both states stay as they were',R),
 ('Set `Design the layout` to Done','Tasks > Design the layout','`Paint the walls` goes to In Progress by itself and I, its assignee, am told that it can go on',A),
 ('Set `Design the layout` back to In Progress; untick Task Dependencies on the project, tick it again; set the design to Done once more','Tasks, Projects','`Paint the walls`: Waiting after the reopening; In Progress and without Blocked By while the switch is off; Waiting when it is on again; In Progress when the design is done',A),
 ('Set `Compare three offers` to Approved, then move it to the stage In Progress','Tasks > the sub-task','The State goes back to In Progress: an approval holds for the stage it was given in',N),
 ('Open my own board and move `Paint the walls` from Inbox to Today','Personal Stages > My Tasks','Each open task of mine is there once, new ones in Inbox; the finished design is not. The card stays in Today; its stage and state in the project do not change',N),
 ('Take me off `Place the order`, so that nobody is assigned','Tasks > the sub-task','Within a minute it has left my board; the task itself stays',A),
 (f'Press Schedule Activity on `Paint the walls`: a to-do `{P}buy the paint`, due 2026-12-28, for Travis','Tasks > the task','The activity is listed under Activities of the task: Scheduled, due 2026-12-28',N),
 ('Press Launch Plan on `Paint the walls` with the Kick-off plan and today as plan date','Tasks > the task','Two activities are made for this task, one due today and one 3 days later; the launch is Completed with 2 created',N),
 ],['Tasks','Personal Stages','Schedule Activity (button)','Launch Plan (button)','Blocked By and Blocks when the project uses dependencies (rule)','A task without a project needs an assignee (rule)','A task with sub-tasks keeps a project (rule)','Project - A task waits for those it is blocked by (automation)','Project - Task dependencies are switched on or off (automation)','Project - Each assignee has the task on their board (automation)','Project Sub - A task leaves the board of who is off it (automation)','Project - A task goes with its project (automation: a sub-task takes the project)'],
 "project/models/project_task.py:331-354, :386-399 (state follows stage and dependencies), :427, :467-495, :509; project_project.py:401-424; views/project_task_views.xml:1052; nocoly BUSINESS-RULES.md › N54")

flow('PRJ-04','A task that repeats','Team member',
 'Routine work plans itself: finishing a task makes the next one, until the end date.','main',
 ['nothing: project and tasks are made in step 1'],[
 (f'New project `{P}Site services` with Recurring Tasks ticked. In it the task `{P}Weekly site check`: Deadline 2026-12-28 09:00, High priority, Allocated Time 2, sub-task `{P}Take photos` due 2026-12-28 12:00. Tick Recurrent','Projects > New; Tasks > New','Recurrent shows here and not on a task of a project without Recurring Tasks. After ticking: Repeat Every 1, Weeks, Forever, all required',N),
 ('Set Repeat Every to 0 and save','Tasks > the task','Refused: “The interval should be greater than 0”',R),
 ('Choose Until with the End Date 2026-12-20 and save','Tasks > the task','Refused: “The end date should be in the future”',R),
 ('Give the repeating task a Parent Task and save','Tasks > the task','Refused: “You cannot convert this task into a sub-task because it is recurrent.”',R),
 ('Set the End Date to 2027-01-08 and save; move the task to In Progress; set it to Done','Tasks > the task','Within a minute there is a new `Weekly site check`: same project, assignee and 2 allocated hours; stage New, In Progress, Low priority, no hours; due 2027-01-04 09:00; with its own `Take photos` due 2027-01-04 12:00. The finished task names it under Next Task',A),
 ('Set the new one to Done as well','Tasks > the new task','No further task is made: 2027-01-11 is after the End Date',A),
 (f'New repeating task `{P}Monthly report`, every 1 Months, Forever, Deadline 2027-01-31 09:00; set it to Cancelled','Tasks > New','The next one is due 2027-02-28 09:00, the last day of February',A),
 ('Set the cancelled task back to In Progress and cancel it a second time','Tasks > the cancelled task','No second copy: only the newest task of a series makes the next one',A),
 ('Untick Recurring Tasks on the project, then set the February task to Done','Projects > the project; Tasks','No March task is made: the tasks of this project do not repeat any more',A),
 ],['Tasks (repeat)','Recurrent when the project repeats tasks (rule)','Repeat settings of a recurrent task (rule)','End Date of a task that repeats until a date (rule)','Next Task, when there is one (rule)','Repeat Every is at least 1 (rule)','The End Date is still to come (rule)','A recurrent task is no sub-task (rule)','Project - A finished task that repeats makes the next one (automation)','Project Sub - A sub-task goes along with the next task (automation)'],
 "project/models/project_task_recurrence.py:28-38, :66-86, :90-121; project_task.py:331, :443-447 (only the last of a series); project_project.py:679-680 (switching the feature off); nocoly WORKFLOW-ERRORS-2026-12.md (a run that stops at “Is it in time?” is the end of a series, not a fault)")

flow('PRJ-05','Write down the hours worked','Team member',
 "Every hour lands on the right task and project and costs what the employee costs.",'main',
 ['Engineer 40.00 and Consultant 60.00 an hour (PRJ-01)','Office refit 2027, 40 hours allocated, `Paint the walls` 6 hours, `Order the furniture` 8 hours with the sub-task `Place the order` (PRJ-02, PRJ-03)'],[
 (f'On `Paint the walls` add hours: 2026-12-21, Employee Engineer, `{P}sanding`, 3','Tasks > the task > Timesheets','Within a minute the line has the project and its analytic account, Unit Hours, Hourly Cost 40.00, Amount -120.00. The task: Time Spent 3.00, Time Remaining 3.00, Progress 50 %',A),
 (f'New hours from the list: 2026-12-22, the project, `Paint the walls`, Employee Consultant, `{P}first coat`, 4.5','Analytic Lines > My Timesheets > New','Amount -270.00. The task: Time Spent 7.50, Time Remaining -1.50, Extra Time 1.50, Progress 125 %',A),
 (f'2026-12-22, Engineer, 2 hours on the sub-task `Place the order`','Analytic Lines > Timesheets > New','Amount -80.00. The main task shows Time Spent on Sub-tasks 2.00, Total Time Spent 2.00, Time Remaining 6.00, Progress 25 %',A),
 ('2026-12-23, Consultant, 1 hour on the project without a task','Analytic Lines > Timesheets > New','Amount -60.00. The project: Time Spent 10.50, Time Remaining 29.50, Costs 530.00, Margin -530.00',A),
 ('2026-12-23, 1 hour on `Design the layout` with Employee left empty; afterwards choose the Engineer','Analytic Lines > My Timesheets > New','The employee linked to my user is filled in by itself. After the correction: Hourly Cost 40.00, Amount -40.00; the project 11.50 hours, Costs 570.00',A),
 ('Three wrong entries: no quantity; 1 hour without a project; 1 hour on the private task `Call the landlord`','Analytic Lines > Timesheets > New','Each is refused with its reason: enter a quantity; hours are always booked on a project; a private task takes no hours',R),
 ('Correct the sanding from 3 to 4 hours','Analytic Lines > the entry','Amount -160.00; the task 8.50 hours; the project 12.50 hours, Costs 610.00',A),
 ("Raise the Engineer's Hourly Cost to 45, log 1 more hour on `Paint the walls`, then put the cost back to 40",'Employees; Analytic Lines','The new hour costs -45.00; the earlier entries keep 40.00 an hour and their amounts',A),
 ('Delete that last hour','Analytic Lines > the entry','Within a minute the task is back at 8.50 hours, the project at 12.50 hours and Costs 610.00',A),
 (f'New project `{P}Internal notes` with Timesheets unticked; try to log 1 hour on it','Projects > New; Analytic Lines > Timesheets > New','It gets no analytic account, and it is not offered for hours: this project does not record time',R),
 ],['Analytic Lines › Timesheets, My Timesheets','Tasks › Time Spent, Time Remaining, Progress, Extra Time, Time Spent on Sub-tasks','Projects › Time Spent, Time Remaining, Costs, Margin','Hours are booked on a project (rule)',"Hours are somebody's (rule)",'A line says something (rule)','Hours show what hours need (rule)',"Analytic Lines: a timesheet takes its task's project and the project's analytic account (automation)","Analytic Lines: a timesheet's employee from its user (automation)","Analytic Lines: a timesheet's cost from the employee's hourly cost (automation)","Timesheets - New hours with only a task take the task's project (automation)"],
 "hr_timesheet/models/hr_timesheet.py:51 and :65 (only projects that record time, no templates), :246-256, :278-337 (employee of the user), :445-480 (amount = -hours x hourly cost); project_task.py:84-165; project_project.py:69-86; nocoly/worksheets/31-timesheet.md §4 (timesheets live on Analytic Lines)")

flow('PRJ-06','Milestones and the weekly report','Project manager',
 'The customer and management can see which milestones are reached and how the project is going.','main',
 ['Office refit 2027 after PRJ-05: 5 tasks of which 1 closed, 12.50 of 40 hours'],[
 (f'Add two milestones: `{P}Design approved` (2026-12-22) and `{P}Handover` (2027-01-29)','Projects > the project > Milestones','Milestone Count 2, Milestones Reached 0 %; both are in the list Milestones, the earliest deadline first',N),
 ('New milestone without a name; another one without a project','Milestones > New','Neither is saved: Name and Project are required',R),
 ('Give `Design the layout` the milestone `Design approved` and `Order the furniture` the milestone `Handover`','Tasks > the task > Milestone','The picker offers only the two milestones of this project. The two open sub-tasks of `Order the furniture` take `Handover` too',A),
 ('Tick Reached on `Design approved`, untick it, tick it again','Milestones > the milestone','Reached Date is today, then empty, then today; the project shows Milestones Reached 50 %, 0 %, 50 %',A),
 (f'Press New Update: `{P}week 52`, At Risk, Progress 40','Projects > the project > New Update',"The form starts with me as author, today, and a text with Summary, Activities and Milestones. Saved with Task Count 5, Closed Task Count 1, 20 %, Allocated Time 40 and the time spent. The project's Status is At Risk",A),
 ('Type Progress 150 on that update','Project Updates > the update','Refused: 0 to 100 only',R),
 (f'Press New Update again: `{P}week 53`','Projects > the project > New Update','The form starts from the last update: At Risk, 40. Change it to On Track, 55 and save: the project is On Track',A),
 ('Change the second update to Off Track','Project Updates > the update; By Status; My Updates','The project is Off Track; By Status shows the card in Off Track; My Updates lists both, the newest first',A),
 ('Delete the second update, then the first','Project Updates > the update','After the first deletion the project is At Risk again, after the second Set Status',A),
 ],['Milestones','Project Updates','New Update (button)','Milestone when the project uses milestones (rule)','Milestones reached, when there are any (rule)','Times when the project uses timesheets (rule)','Milestones: Reached sets the Reached Date (automation)','Project - An update is made (automation)','Project - The last update changed (automation)','Project - An update is deleted (automation)'],
 "project/models/project_milestone.py:37-41; project_project.py:293-306; project_task.py:1250-1300 (sub-tasks take the milestone); project_update.py:28-43 (the form starts from the last update), :87-104; hr_timesheet/models/project_update.py:32-48; nocoly BUSINESS-RULES.md › N07")

flow('PRJ-07','Hours booked in the wrong project','Project manager',
 'A mistake is put right without losing hours, and the cost of both projects is right afterwards.','exception',
 ['Office refit 2027 after PRJ-06: 12.50 hours, Costs 610.00'],[
 (f'New project `{P}Warehouse refit` without a customer. Move `Order the furniture` to the stage Review, then change its Project to Warehouse refit','Projects > New; Tasks > the task',"Within a minute the task and its two sub-tasks are in Warehouse refit, in New, its first stage (Review is not one of its stages), without the milestone of the old project; their customer stays",A),
 ('Look at both projects','Projects','The 2 hours on `Place the order` went along: Warehouse refit 2.00 hours and Costs 80.00 on its own analytic account; Office refit 10.50 hours, Costs 530.00, Task Count 2',A),
 ('Empty the Project of `Paint the walls`, which has hours, and save','Tasks > the task','Refused: “This task cannot be private because there are some timesheets linked to it.”',R),
 ("Change the task of the Consultant's 4.50 hours to `Design the layout`",'Analytic Lines > the entry','`Paint the walls` 4.00 hours, `Design the layout` 5.50 hours; the project stays at 10.50 hours and 530.00',A),
 ('Change only the Project of the same 4.50 hours to Warehouse refit','Analytic Lines > the entry',"The task is emptied and the analytic account is Warehouse refit's. Office refit: 6.00 hours, Costs 260.00. Warehouse refit: 6.50 hours, Costs 350.00",A),
 ('Read the log of stages of `Order the furniture`','Task Stage Changes','It left Review in Office refit (-1, with its days) and entered New in Warehouse refit (1)',A),
 ('Try to add a line to that log, and to change one','Task Stage Changes','There is no New button and the fields are closed: the log is written by the system',R),
 ],['Tasks','Analytic Lines','Task Stage Changes','A task with hours keeps its project (rule)','The stage log is written by the system (rule)','Project - A task goes with its project (automation)','Project - A sub-task goes along with its main task (automation)','Timesheets - Hours follow their task (automation)','Timesheets - Hours given to another project leave their task (automation)'],
 "project/models/project_task.py:365-370, :689-697, :1502-1505 (the milestone of another project goes); hr_timesheet/models/hr_timesheet.py:130-162; hr_timesheet/models/project_task.py:60-64; nocoly BUSINESS-RULES.md › D3-08, N01")
