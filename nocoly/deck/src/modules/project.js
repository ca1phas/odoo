// Project: projects by stage, tasks, timesheets, margins. Only configuration; names as they stand in the app.
const UPDATE = { 'On Track': 'success', 'At Risk': 'warning', 'Off Track': 'danger', 'On Hold': 'info', Complete: 'primary' }; const STATUS = { ...UPDATE, 'Set Status': 'muted' };
const STATE = { 'In Progress': 'muted', 'Changes Requested': 'warning', Approved: 'success', Done: 'success', Cancelled: 'danger', Waiting: 'info' };
const PRIORITY = { 'Low priority': 'muted', 'Medium priority': 'info', 'High priority': 'warning', Urgent: 'danger' };
const OPEN = ['State', 'not in', ['Done', 'Cancelled']];
const percent = (f, o) => ({ f, widget: 'progress', width: 140, ...o });
// the stages offered, as in the app's own form: a task those of its project, a project the active ones
const TASK_STAGES = { sort: 'Sequence', fold: 'Folded', domain: [['Projects', '=', '$Project']] }; const PROJECT_STAGES = { sort: 'Sequence', fold: 'Folded', domain: [['Active', '=', true]] };

// ---------- projects. A project kept to its team shows only to its members and its manager, as in the app's own views ----------
const open = { or: [['Visibility', '!=', 'Team members only'], ['Team Members', '=', 'me'], ['Project Manager', '=', 'me']] };
const project = {
  ws: 'Projects', active: 'Active', sort: ['Sequence', 'Name'], domain: [['Is Template', '=', false], open], badge: { Status: STATUS },
  views: ['kanban', 'cards', 'list', 'calendar'], measures: ['Task Count', 'Allocated Time', 'Time Spent', { f: 'Revenue', widget: 'money' }, { f: 'Costs', widget: 'money' }, { f: 'Margin', widget: 'money' }],
  list: {
    columns: ['Name', { f: 'Customer', optional: 'show' }, { f: 'Start Date', optional: 'hide' }, { f: 'Expiration Date', optional: 'show' }, { f: 'Task Count', label: 'Tasks', optional: 'show' }, percent('Milestones Reached', { optional: 'hide' }), { f: 'Allocated Time', optional: 'hide' }, { f: 'Time Spent', optional: 'hide' }, percent('Progress', { optional: 'hide' }), { f: 'Project Manager', optional: 'show' }, { f: 'Tags', optional: 'hide' }, { f: 'Status', optional: 'show' }, { f: 'Stage', optional: 'show' }],
    tones: [{ when: [['Active', '=', false]], tone: 'muted' }],
  },
  kanban: {
    groupBy: 'Stage', columns: PROJECT_STAGES, drag: true, title: 'Name', avatar: 'Project Manager', badge: 'Status', tags: 'Tags',
    lines: ['Customer', { f: 'Expiration Date', icon: 'calendar' }, { f: 'Task Count', label: 'Tasks', showLabel: true }, { f: 'Milestones Reached', showLabel: true, if: [['Milestone Count', '>', 0]] }, percent('Progress', { label: 'Time', showLabel: true, if: [['Allocated Time', '>', 0]] })],
  },
  cards: {
    title: 'Name', avatar: 'Project Manager', lines: ['Customer', 'Status'], button: { label: 'Tasks', ws: 'Tasks', by: 'Project', to: 'project.projectTasks', domain: [['Archived', '=', false], OPEN], title: 'Open Tasks' },
    counts: [
      { label: 'Tasks', main: true, ws: 'Tasks', by: 'Project', domain: [['Archived', '=', false], OPEN], to: 'project.projectTasks', title: 'Open Tasks' },
      { label: 'Late Tasks', ws: 'Tasks', by: 'Project', domain: [['Archived', '=', false], OPEN, ['Deadline', '<', 'today']], to: 'project.projectTasks', tone: 'danger' },
      { label: 'Unassigned', ws: 'Tasks', by: 'Project', domain: [['Archived', '=', false], OPEN, ['Assignees', 'not set']], to: 'project.projectTasks', title: 'Unassigned Tasks' },
      { label: 'Milestones to Reach', ws: 'Milestones', by: 'Project', domain: [['Reached', '=', false]], to: 'project.milestones' },
      { label: 'Updates', ws: 'Project Updates', by: 'Project', to: 'project.updates' }],
  },
  calendar: { start: 'Start Date', stop: 'Expiration Date', title: 'Name', color: 'Stage', lines: ['Customer', 'Project Manager', 'Status'] },
  search: {
    fields: ['Name|Project', 'Tags', 'Project Manager', 'Stage', 'Customer'],
    filters: [{ label: 'My Projects', domain: [['Project Manager', '=', 'me']] }, { label: 'My Favorites', domain: [['Favourite of', '=', 'me']] }, { label: 'Unassigned', domain: [['Project Manager', 'not set']] }, '-', { label: 'Late', domain: [['Expiration Date', '<', 'today'], ['Status', '!=', 'Complete']] }, '-', { label: 'Start Date', date: 'Start Date' }, { label: 'End Date', date: 'Expiration Date' }],
    groupBy: ['Project Manager', 'Stage', 'Status', 'Tags', 'Customer', 'Start Date'],
  },
  form: {
    title: 'Name', tags: 'Tags',
    status: { field: 'Stage', columns: PROJECT_STAGES, click: true },
    buttons: { primary: ['Create Project', 'New Update'], more: ['Add to Favourites', 'Remove from Favourites'] },
    ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }, { label: 'Template', tone: 'info', when: [['Is Template', '=', true]] }],
    stats: [
      { label: 'Tasks', icon: 'check', relation: 'Tasks', count: 'Task Count', to: 'project.projectTasks', domain: [['Archived', '=', false]], always: true, asList: true },
      { label: 'Milestones', icon: 'flag', relation: 'Milestones', count: 'Milestone Count', to: 'project.milestones', if: [['Use Milestones', '=', true]], always: true, asList: true },
      { label: 'Updates', icon: 'message', relation: 'Updates', to: 'project.updates', asList: true },
      { label: 'Hours Spent', icon: 'clock', relation: 'Timesheets#2', field: 'Time Spent', to: 'project.timesheets', if: [['Timesheets', '=', true]], always: true, asList: true },
      { label: 'Margin', icon: 'dollar', field: 'Margin' },
      { label: 'Sales Orders', icon: 'dollar', relation: 'Sales Orders', to: 'sales.orders' },
      { label: 'Purchase Orders', icon: 'cart', relation: 'Purchase Orders', to: 'purchase.orders' }],
    groups: [['Customer', { f: 'Sales Order', if: [['Sales Order', 'set']] }, { f: 'Sales Order Item', if: [['Sales Order Item', 'set']] }, { f: 'Status', label: 'Last Update' }], ['Project Manager', 'Start Date', 'Expiration Date', { f: 'Allocated Time', if: [['Timesheets', '=', true]] }]],
    tabs: [
      { label: 'Description', html: 'Description', blank: 'Project description...' },
      { label: 'Settings', groups: [
        { title: 'Access', fields: ['Visibility', { f: 'Team Members', if: [['Visibility', '=', 'Team members only']] }] },
        { title: 'Analytic', fields: ['Analytic Account'] },
        { title: 'Tasks Management', fields: ['Recurring Tasks', 'Task Dependencies', 'Use Milestones|Milestones', 'Tasks Stages|Task Stages'] },
        { title: 'Time Management', fields: ['Timesheets', 'Time Spent', 'Time Remaining', 'Extra Time', { f: 'Progress', widget: 'progress' }] }] },
      { label: 'Milestones', list: 'Milestones', if: [['Use Milestones', '=', true]], columns: ['Name', 'Deadline', 'Reached', 'Reached Date'], sort: 'Deadline', empty: 'No milestone yet. Press Edit to add one.' },
      { label: 'Updates', list: 'Updates', columns: ['Title', 'Status', 'Progress', 'Author', 'Date'], sort: '-Date', badge: { Status: UPDATE }, empty: 'No update yet. Press New Update to say how the project is doing.' },
      { label: 'Profitability', if: [['Analytic Account', 'set']], groups: [{ title: 'Revenue and Costs', fields: [{ f: 'Revenue', widget: 'money' }, { f: 'Costs', widget: 'money' }, { f: 'Margin', widget: 'money' }] }, { title: 'To Invoice', fields: [{ f: 'Still to Invoice', widget: 'money' }] }] }],
  },
  empty: { title: 'No projects found. Let\'s create one!', help: 'Create projects to organize your tasks and define a different workflow for each project.' },
};

// ---------- tasks. The same words as the app's own views: no templates, private ones and those of a closed team only to their people ----------
const seen = [
  ['Is Template', '=', false], ['Project is a template (Service)', '=', false], ['Main task is a template (Service)', '=', false],
  { or: [['Project visibility (Service)', '!=', 'Team members only'], ['Project team (Service)', '=', 'me'], ['Project manager (Service)', '=', 'me'], ['Assignees', '=', 'me']] },
  { or: [['Project', 'set'], ['Assignees', '=', 'me']] }];
const due = { f: 'Deadline', widget: 'remaining', if: [OPEN] };
const task = {
  ws: 'Tasks', defaults: { Assignees: 'nobody' }, active: '!Archived', domain: seen, sort: ['-Priority', 'Sequence', 'Deadline'], badge: { State: STATE, Priority: PRIORITY }, measures: ['Allocated Time', 'Time Spent', 'Time Remaining', { f: 'Progress', avg: true }],
  views: ['list', 'kanban', 'calendar', 'pivot', 'graph'],
  list: {
    columns: ['Title', { f: 'Project', optional: 'show' }, { f: 'Milestone', optional: 'hide' }, { f: 'Customer', optional: 'hide' }, { f: 'Parent Task', optional: 'hide' }, { f: 'Assignees', optional: 'show' }, { ...due, optional: 'show' }, { f: 'Priority', widget: 'stars', width: 110, optional: 'hide' }, '@activity', { f: 'Tags', optional: 'hide' }, { f: 'Allocated Time', optional: 'hide' }, { f: 'Time Spent', optional: 'hide' }, percent('Progress', { optional: 'hide' }), 'State', { f: 'Stage', optional: 'show' }],
    sums: ['Allocated Time', 'Time Spent'], tones: [{ when: [['State', 'in', ['Done', 'Cancelled']]], tone: 'muted' }],
  },
  kanban: {
    groupBy: 'Stage', columns: TASK_STAGES, drag: true, title: 'Title', tags: 'Tags', stars: 'Priority', badge: 'State', avatar: 'Assignees', activity: true,
    lines: ['Project', { f: 'Milestone', icon: 'flag' }, { ...due, icon: 'clock' }, percent('Progress', { label: 'Time', showLabel: true, if: [['Allocated Time', '>', 0]] })],
  },
  calendar: { start: 'Deadline', title: 'Title', color: 'Project', lines: ['Project', 'Milestone', 'Assignees', 'Priority', 'Stage', 'State'] },
  graph: { type: 'bar', groupBy: ['Stage'], measure: '#' }, pivot: { rows: ['Project'], cols: ['Stage'], measures: ['#', 'Allocated Time', 'Time Spent'] },
  search: {
    fields: ['Title|Task', 'Project', 'Tags', 'Stage', 'Milestone', 'Assignees', 'Customer'],
    filters: [{ label: 'My Tasks', domain: [['Assignees', '=', 'me']] }, { label: 'Unassigned', domain: [['Assignees', 'not set']] }, '-', { label: 'High Priority', domain: [['Priority', 'in', ['High priority', 'Urgent']]] }, '-', { label: 'Overdue', domain: [OPEN, ['Deadline', '<', 'today']] }, { label: 'Deadline', date: 'Deadline' }, { label: 'Creation Date', date: 'Creation Time' }, '-', { label: 'Open', domain: [OPEN] }, { label: 'Closed', domain: [['State', 'in', ['Done', 'Cancelled']]] }],
    groupBy: ['Stage', 'State', 'Project', 'Milestone', 'Assignees', 'Priority', 'Tags', 'Customer', 'Creation Time|Creation Date', 'Deadline'], default: ['Open'],
  },
  form: {
    title: 'Title', tags: 'Tags', over: ['Project'], stars: 'Priority',
    status: { field: 'Stage', columns: TASK_STAGES, click: true },
    buttons: { primary: ['Create Task'], more: ['Schedule Activity', 'Launch Plan', 'Archive', 'Unarchive'] },
    ribbons: [{ label: 'Archived', tone: 'danger', when: [['Archived', '=', true]] }, { label: 'Template', tone: 'info', when: [['Is Template', '=', true]] }],
    stats: [
      { label: 'Sales Order', icon: 'dollar', relation: 'Sales Order', to: 'sales.orders' },
      { label: 'Parent Task', icon: 'up', relation: 'Parent Task', to: 'project.tasks' },
      { label: 'Sub-tasks', icon: 'list', relation: 'Sub-tasks', to: 'project.projectTasks', domain: [['Archived', '=', false]], asList: true },
      { label: 'Blocked Tasks', icon: 'lock', relation: 'Blocks', to: 'project.projectTasks', asList: true },
      { label: 'Hours Spent', icon: 'clock', relation: 'Timesheets', field: 'Time Spent', to: 'project.timesheets', asList: true }],
    groups: [['Project', { f: 'Milestone', if: [['Project uses milestones', '=', true]] }, 'Assignees', 'State'], ['Customer', { f: 'Sales Order Item', if: [['Sales Order Item', 'set']] }, 'Deadline', 'Recurrent', { f: 'Repeat Every', if: [['Recurrent', '=', true]] }, { f: 'Repeat Unit', if: [['Recurrent', '=', true]] }, { f: 'Until', if: [['Recurrent', '=', true]] }, { f: 'End Date', if: [['Until', '=', 'Until']] }, 'Allocated Time']],
    tabs: [
      { label: 'Description', html: 'Description', blank: 'Add details about this task...' },
      { label: 'Sub-tasks', list: 'Sub-tasks', columns: ['Title', 'Assignees', 'Deadline', 'Stage', 'State'], sort: 'Sequence', badge: { State: STATE }, if: [['Project', 'set']], empty: 'No sub-task yet.' },
      { label: 'Timesheets', list: 'Timesheets', if: [['Project', 'set']], count: false, columns: ['Date', 'Employee', 'Description', { f: 'Quantity', label: 'Time Spent' }], sums: ['Quantity'], sort: '-Date', empty: 'No time recorded yet.', groups: [['Allocated Time', 'Time Spent', 'Time Spent on Sub-tasks'], ['Total Time Spent', 'Time Remaining', { f: 'Progress', widget: 'progress' }]] },
      { label: 'Blocked By', list: 'Blocked By', if: [['Project uses dependencies', '=', true]], columns: ['Title', 'Project', 'Assignees', 'Stage', 'State'], badge: { State: STATE }, empty: 'This task waits for no other.' },
      { label: 'Extra Info', groups: [['Parent Task', 'Sales Order'], ['Creation Time|Created on', { f: 'Next Task', if: [['Next Task', 'set']] }]] }],
  },
  empty: { title: 'No tasks found. Let\'s create one!', help: 'Organize your tasks by dispatching them across the pipeline.' },
};
const analysis = { ...task, create: false, search: { ...task.search, default: [] } };

// ---------- timesheets: the analytic lines that name a project. What an hour costs is not shown ----------
const hours = { f: 'Quantity', label: 'Time Spent' };
const sheet = {
  ws: 'Analytic Lines', domain: [['Project', 'set']], sort: '-Date', views: ['list', 'kanban', 'calendar', 'pivot', 'graph'], measures: [hours],
  list: { columns: [{ f: 'Date', width: 120 }, { f: 'Employee', optional: 'show' }, 'Project', 'Task', { f: 'Description', optional: 'show' }, { f: 'Sales Order Item', optional: 'hide' }, { f: 'Billable Type', optional: 'hide' }, { f: 'Billed On', optional: 'hide' }, hours], sums: ['Quantity'] },
  kanban: { title: 'Employee', amount: hours, amountRight: false, lines: ['Project', 'Task', 'Description', { f: 'Date', icon: 'calendar' }], quickCreate: false, sum: 'Quantity' },
  calendar: { start: 'Date', title: 'Project', color: 'Project', lines: ['Employee', 'Project', 'Task', 'Description', hours] },
  graph: { type: 'bar', groupBy: ['Date:month', 'Project'], measure: 'Quantity', stacked: true }, pivot: { rows: ['Employee'], cols: ['Date:month'], measures: ['Quantity'] },
  search: {
    fields: ['Description', 'Project', 'Task', 'Employee'],
    filters: [{ label: 'My Timesheets', domain: [{ or: [["Employee's Account", '=', 'me'], ['Timesheet User', '=', 'me']] }] }, '-', { label: 'Billable', domain: [['Billable Type', 'in', ['Timesheets (Fixed Price)', 'Timesheets (Time & Materials)', 'Timesheets (Manual)']]] }, { label: 'Non-Billable', domain: [['Billable Type', '=', 'Timesheets (Non-Billable)']] }, { label: 'To Bill', domain: [['Billable Type', '=', 'Timesheets (Time & Materials)'], ['Billed On', 'not set']] }, '-', { label: 'Date', date: 'Date' }],
    groupBy: ['Project', 'Task', 'Employee', 'Billable Type', 'Sales Order Item', 'Date'],
  },
  form: { title: ['Description', 'Task', 'Project'], chatter: false, groups: [['Date', 'Employee', 'Description', hours], ['Project', 'Task', { f: 'Sales Order Item', if: [['Sales Order Item', 'set']] }, 'Billable Type', { f: 'Billed On', if: [['Billed On', 'set']] }]] },
  empty: { title: 'No activities found. Let\'s start a new one!', help: 'Track your working hours by projects every day and invoice this time to your customers.' },
};
const report = (menu, by) => ({ ...sheet, title: `Timesheets by ${menu}`, menu: `By ${menu}`, create: false, views: ['pivot', 'graph', 'list'], pivot: { rows: by, cols: ['Date:month'], measures: ['Quantity'] }, graph: { type: 'bar', groupBy: [by[0]], measure: 'Quantity', order: 'desc' } });
const month = {
  ws: 'Monthly Timesheets', sort: ['-From', 'Name'], views: ['list', 'pivot', 'graph'], create: false, measures: ['Hours Recorded'],
  list: { columns: ['Name', 'Project', 'From', 'To', 'Hours Recorded'], sums: ['Hours Recorded'] },
  graph: { type: 'bar', groupBy: ['Project'], measure: 'Hours Recorded' }, pivot: { rows: ['Project'], cols: ['From:month'], measures: ['Hours Recorded'] },
  search: { fields: ['Name', 'Project', 'Employee'], filters: [{ label: 'Month', date: 'From' }], groupBy: ['Project', 'From'] },
  form: { chatter: false, buttons: { more: ['Work Out Again'] }, groups: [[{ f: 'Project', if: [['For', '=', 'Project']] }, { f: 'Employee', if: [['For', '=', 'Employee']] }, 'From', 'To'], ['Hours Recorded', { f: 'Working Hours', if: [['For', '=', 'Employee']] }, { f: 'Difference', if: [['For', '=', 'Employee']] }]], tabs: [{ label: 'Timesheets', list: 'Hours', columns: ['Date', 'Employee', 'Project', 'Task', 'Description', hours], sums: ['Quantity'], sort: '-Date' }] },
};

export default {
  key: 'project', name: 'Project', color: '#5C6BC0', home: 'projects',
  menus: [
    { label: 'Projects', action: 'projects' },
    { label: 'Tasks', items: ['myTasks', 'tasks'] },
    { label: 'Timesheets', items: ['myTimesheets', 'timesheets'] },
    { label: 'Reporting', items: ['tasksAnalysis', 'margins', { label: 'Timesheets', items: ['byEmployee', 'byProject', 'byTask', 'byBilling'] }, { label: 'Monthly Timesheets', items: ['monthlyProjects', 'monthlyEmployees'] }] },
    { label: 'Configuration', items: ['projectList', 'templates', 'projectStages', 'taskStages', 'tags', 'roles', 'common.activityTypes', 'common.activityPlans'] },
  ],
  actions: {
    projects: { ...project, title: 'Projects', open: { to: 'project.projectTasks', by: 'Project' } },
    // Odoo's own board of My Tasks: by personal stage, one card per task and person
    myTasks: {
      title: 'My Tasks', ws: 'Personal Stages', domain: [['User', '=', 'me'], OPEN, ['Task archived (Service)', '=', false], ['Task', 'set']], open: 'Task', newWs: 'Tasks', defaults: { Assignees: 'me' }, sort: ['Deadline', 'Creation Time'], views: ['kanban', 'list', 'calendar'], badge: { State: STATE, Priority: PRIORITY },
      list: { columns: ['Title', 'Project', { f: 'Deadline', widget: 'remaining' }, { f: 'Priority', widget: 'stars', width: 110 }, 'State', 'Stage|Personal Stage'] },
      kanban: { groupBy: 'Stage', drag: true, title: 'Title', lines: ['Project', { f: 'Deadline', widget: 'remaining', icon: 'clock' }], stars: 'Priority', badge: 'State', quickCreate: false },
      calendar: { start: 'Deadline', title: 'Title', color: 'Project', lines: ['Project', 'Priority', 'State', 'Stage|Personal Stage'] },
      search: { fields: ['Title|Task', 'Project'], filters: [{ label: 'Overdue', domain: [['Deadline', '<', 'today']] }, { label: 'Deadline', date: 'Deadline' }, '-', { label: 'High Priority', domain: [['Priority', 'in', ['High priority', 'Urgent']]] }], groupBy: ['Stage|Personal Stage', 'Project', 'State', 'Priority', 'Deadline'] },
      empty: { title: 'No task is waiting for you', help: 'A task shows here some seconds after you became one of its assignees.' },
    },
    // as in Odoo: over all projects the board shows the stages in use, for one project (the next one) all of its own
    tasks: { ...task, title: 'All Tasks' },
    projectTasks: { ...task, title: 'Tasks', views: ['kanban', 'list', 'calendar', 'pivot', 'graph'], kanban: { ...task.kanban, lines: task.kanban.lines.slice(1) }, list: { ...task.list, columns: task.list.columns.filter((c) => c.f !== 'Project') } },
    milestones: {
      title: 'Milestones', ws: 'Milestones', sort: ['Deadline', 'Name'], views: ['list', 'calendar'], domain: [{ or: [['Project visibility (Service)', '!=', 'Team members only'], ['Project team (Service)', '=', 'me'], ['Project manager (Service)', '=', 'me']] }],
      list: { columns: ['Name', 'Project', { f: 'Deadline', widget: 'remaining' }, 'Reached', 'Reached Date', { f: 'Tasks', widget: 'count' }], tones: [{ when: [['Reached', '=', true]], tone: 'muted' }] }, calendar: { start: 'Deadline', title: 'Name', color: 'Project', lines: ['Project', 'Reached'] },
      search: { fields: ['Name|Milestone', 'Project'], filters: [{ label: 'Reached', domain: [['Reached', '=', true]] }, { label: 'To Reach', domain: [['Reached', '=', false]] }, { label: 'Late', domain: [['Reached', '=', false], ['Deadline', '<', 'today']] }, '-', { label: 'Deadline', date: 'Deadline' }], groupBy: ['Project', 'Deadline'] },
      form: { chatter: false, groups: [['Project', 'Deadline'], ['Reached', { f: 'Reached Date', if: [['Reached', '=', true]] }]], tabs: [{ label: 'Tasks', list: 'Tasks', columns: ['Title', 'Assignees', 'Deadline', 'Stage', 'State'], badge: { State: STATE } }] },
      empty: { title: 'No milestones found. Let\'s create one!', help: 'Track major progress points that must be reached to achieve success.' },
    },
    updates: {
      title: 'Project Updates', ws: 'Project Updates', sort: ['-Date', '-Creation Time'], views: ['kanban', 'list'], badge: { Status: UPDATE }, domain: [{ or: [['Project visibility (Service)', '!=', 'Team members only'], ['Project team (Service)', '=', 'me'], ['Project manager (Service)', '=', 'me']] }],
      list: { columns: ['Title', 'Project', 'Author', 'Date', percent('Progress'), 'Status'] }, kanban: { title: 'Title', badge: 'Status', avatar: 'Author', lines: ['Project', { f: 'Date', icon: 'calendar' }, percent('Progress', { showLabel: true }), { f: 'Closed Task Percentage', label: 'Tasks closed', showLabel: true, widget: 'percent' }] },
      search: { fields: ['Title|Update', 'Project', 'Author'], filters: [{ label: 'My Updates', domain: [['Author', '=', 'me']] }, '-', { label: 'Date', date: 'Date' }], groupBy: ['Project', 'Author', 'Status', 'Date'] },
      form: { title: 'Title', highlights: [{ f: 'Progress', widget: 'percent' }], groups: [['Project', 'Status'], ['Author', 'Date', 'Task Count', 'Closed Task Count', { f: 'Closed Task Percentage', widget: 'percent' }]], tabs: [{ label: 'Description', html: 'Description' }] },
      empty: { title: 'No updates found. Let\'s create one!', help: 'Get a snapshot of the status of your project and share its progress with key stakeholders.' },
    },
    myTimesheets: { ...sheet, title: 'My Timesheets', domain: [['Project', 'set'], { or: [["Employee's Account", '=', 'me'], ['Employee', 'not set']] }, { or: [["Employee's Account", '=', 'me'], ['Timesheet User', '=', 'me']] }], list: { ...sheet.list, columns: sheet.list.columns.filter((c) => c.f !== 'Employee') }, kanban: { ...sheet.kanban, title: 'Project', lines: ['Task', 'Description', { f: 'Date', icon: 'calendar' }] }, search: { ...sheet.search, filters: sheet.search.filters.slice(2) } },
    timesheets: { ...sheet, title: 'All Timesheets' },
    tasksAnalysis: { ...analysis, title: 'Tasks Analysis', views: ['graph', 'pivot', 'list'], graph: { type: 'bar', groupBy: ['Project', 'Stage'], measure: '#', stacked: true, order: 'desc' } },
    margins: {
      ...project, title: 'Margins', create: false, sort: 'Name', views: ['list', 'pivot', 'graph'], measures: [{ f: 'Revenue', widget: 'money' }, { f: 'Costs', widget: 'money' }, { f: 'Margin', widget: 'money' }, { f: 'Still to Invoice', widget: 'money' }, 'Allocated Time', 'Time Spent'],
      list: { columns: ['Name', { f: 'Customer', optional: 'show' }, { f: 'Project Manager', optional: 'hide' }, { f: 'Revenue', widget: 'money' }, { f: 'Costs', widget: 'money' }, { f: 'Margin', widget: 'money' }, { f: 'Still to Invoice', widget: 'money', optional: 'show' }, { f: 'Allocated Time', optional: 'hide' }, { f: 'Time Spent', optional: 'show' }, percent('Progress', { optional: 'show' }), { f: 'Expiration Date', optional: 'hide' }], sums: ['Revenue', 'Costs', 'Margin', 'Still to Invoice', 'Allocated Time', 'Time Spent'], tones: [{ when: [['Margin', '<', 0]], tone: 'danger' }] },
      graph: { type: 'bar', groupBy: ['Name'], measure: 'Margin', order: 'desc' }, pivot: { rows: ['Project Manager', 'Name'], cols: [], measures: ['Revenue', 'Costs', 'Margin', 'Still to Invoice'] },
      search: { ...project.search, groupBy: ['Name|Project', ...project.search.groupBy], filters: [...project.search.filters.slice(0, 4), { label: 'At a Loss', domain: [['Margin', '<', 0]] }, { label: 'To Invoice', domain: [['Still to Invoice', '>', 0]] }, ...project.search.filters.slice(4)] },
    },
    byEmployee: report('Employee', ['Employee', 'Project']), byProject: report('Project', ['Project', 'Task']), byTask: report('Task', ['Task', 'Employee']), byBilling: report('Billing Type', ['Billable Type', 'Project']),
    monthlyProjects: { ...month, title: 'Monthly Timesheets by Project', menu: 'By Project', domain: [['For', '=', 'Project']] },
    monthlyEmployees: { ...month, title: 'Monthly Timesheets by Employee', menu: 'By Employee', domain: [['For', '=', 'Employee']], measures: ['Hours Recorded', 'Working Hours', 'Difference'], list: { columns: ['Name', 'Employee', 'From', 'To', 'Hours Recorded', 'Working Hours', 'Difference'], sums: ['Hours Recorded', 'Working Hours', 'Difference'] }, graph: { type: 'bar', groupBy: ['Employee'], measure: 'Hours Recorded' }, pivot: { rows: ['Employee'], cols: ['From:month'], measures: ['Hours Recorded', 'Working Hours', 'Difference'] }, search: { ...month.search, groupBy: ['Employee', 'From'] } },
    projectList: { ...project, title: 'Projects', views: ['list', 'kanban'] },
    templates: { ...project, title: 'Project Templates', domain: [['Is Template', '=', true], open], views: ['list', 'kanban'], defaults: { 'Is Template': true }, list: { columns: ['Name', 'Project Manager', 'Tags', { f: 'Task Count', label: 'Tasks' }, 'Allocated Time'] }, search: { ...project.search, filters: project.search.filters.slice(0, 1) }, empty: { title: 'No project template yet', help: 'Tick Is Template on a project to start new ones from it.' } },
    projectStages: { title: 'Project Stages', ws: 'Project Stages', sort: 'Sequence', active: 'Active', open: 'window', list: { columns: ['Name', 'Sequence', 'Folded'] }, search: { fields: ['Name'] } },
    taskStages: { title: 'Task Stages', ws: 'Task Stages', sort: 'Sequence', open: 'window', list: { columns: ['Name', 'Sequence', 'Folded', 'For New Projects', 'Projects'] }, search: { fields: ['Name', 'Projects'], filters: [{ label: 'For New Projects', domain: [['For New Projects', '=', true]] }] } },
    tags: { title: 'Tags', ws: 'Project Tags', sort: 'Name', open: 'window', list: { columns: ['Name'] } },
    roles: { title: 'Project Roles', ws: 'Project Roles', sort: 'Name', active: 'Active', open: 'window', list: { columns: ['Name', 'Team Members'] } },
  },
};
