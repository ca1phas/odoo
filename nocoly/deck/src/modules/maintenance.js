// Maintenance: the teams with what waits for them, requests by stage, their calendar, equipment, reporting. Only configuration; names as they stand in the app.
const STATE = { 'In Progress': 'info', 'Changes Requested': 'danger', Approved: 'success', Done: 'success', Cancelled: 'muted' }; const PRIORITY = { 'Very Low': 'muted', Low: 'muted', Normal: 'info', High: 'danger' };
const undone = [['State', 'not in', ['Done', 'Cancelled']]]; const F = (label, domain) => ({ label, domain }); // open as the app counts it for a team
const S = { planned: [...undone, ['Scheduled Date', 'set']], unplanned: [...undone, ['Scheduled Date', 'not set']], high: [...undone, ['Priority', '=', 'High']], blocked: [['State', '=', 'Changes Requested']] };
const repeats = [['Maintenance Type', '=', 'Preventive'], ['Recurrent', '=', true]];
// a stage belongs to all teams or to some
const stages = { sort: 'Sequence', fold: 'Folded in Maintenance Pipe', domain: [{ or: [['Maintenance Teams', 'not set'], ['Maintenance Teams', '=', '$Team']] }] };

const request = {
  ws: 'Maintenance Requests', sort: ['-Request Date', 'Subjects'], badge: { State: STATE, Priority: PRIORITY }, measures: ['Duration|Duration (hours)'],
  list: { columns: [{ f: 'Subjects', width: 250 }, { f: 'Request Date', width: 112 }, { f: 'Created by User|Created By', optional: 'hide' }, { f: 'Technicians|Technician', optional: 'show' }, { f: 'Equipment', optional: 'show' }, { f: 'Equipment Category|Category', optional: 'hide' }, { f: 'Team', optional: 'show' }, { f: 'Maintenance Type|Type', optional: 'show', width: 110 }, { f: 'Scheduled Date', widget: 'remaining', optional: 'show', if: undone }, { f: 'Close Date', optional: 'hide' }, { f: 'Priority', widget: 'stars', optional: 'hide' }, 'Stage', { f: 'State', optional: 'show' }], tones: [{ when: [['State', '=', 'Cancelled']], tone: 'muted' }] },
  kanban: {
    groupBy: 'Stage', columns: stages, drag: true, title: 'Subjects', stars: 'Priority', avatar: 'Technicians', activity: true,
    lines: [{ f: 'Equipment', icon: 'wrench' }, { f: 'Equipment Category|Category' }, { f: 'Scheduled Date', widget: 'remaining', icon: 'clock', if: undone }, { f: 'State', if: [['State', 'in', ['Changes Requested', 'Approved']]] }],
    ribbons: [{ label: 'Cancelled', tone: 'muted', when: [['State', '=', 'Cancelled']] }, { label: 'Done', tone: 'success', when: [['State', '=', 'Done']] }],
  },
  calendar: { start: 'Scheduled Date', stop: 'Scheduled End', title: 'Subjects', color: 'Technicians', lines: ['Equipment', 'Team', 'Technicians', 'Maintenance Type', 'Priority', 'State'] },
  graph: { type: 'bar', groupBy: ['Technicians|Assigned to', 'Stage'], measure: '#' }, pivot: { rows: ['Technicians|Assigned to'], cols: ['Stage'], measures: ['#', 'Duration'] },
  search: {
    fields: ['Subjects|Request', 'Equipment', 'Equipment Category|Category', 'Technicians|Technician', 'Team', 'Stage', 'Created by User'],
    filters: [F('My Maintenances', [['Technicians', '=', 'me']]), '-', F('To Do', undone), F('Done', [['State', '=', 'Done']]), '-', F('Blocked', S.blocked), F('Ready', [['State', '=', 'Approved']]), '-', F('High-priority', S.high), '-', F('Late', [...undone, ['Scheduled Date', '<', 'today']]), F('Unscheduled', S.unplanned), '-', F('Corrective', [['Maintenance Type', '=', 'Corrective']]), F('Preventive', [['Maintenance Type', '=', 'Preventive']]), '-', { label: 'Request Date', date: 'Request Date' }, { label: 'Scheduled Date', date: 'Scheduled Date' }, { label: 'Close Date', date: 'Close Date' }, '-', F('Active', [['State', '!=', 'Cancelled']]), F('Cancelled', [['State', '=', 'Cancelled']])],
    groupBy: ['Technicians|Assigned to', 'Equipment Category|Category', 'Stage', 'Created by User|Created By', 'Team', 'Equipment', 'Maintenance Type', 'Request Date'], default: ['To Do'],
  },
  form: {
    title: 'Subjects', stars: 'Priority', status: { field: 'Stage', columns: stages, click: true }, buttons: { primary: ['Reopen Request'] },
    ribbons: [{ label: 'Cancelled', tone: 'danger', when: [['State', '=', 'Cancelled']] }, { label: 'Done', tone: 'success', when: [['State', '=', 'Done']] }], banners: [{ when: [['State', '=', 'Changes Requested']], text: 'Changes are requested: this request is blocked.' }],
    groups: [
      ['Created by User|Created By', { f: 'Employee', if: [['Employee', 'set']] }, 'Equipment', 'Equipment Category|Category', 'Request Date', { f: 'Close Date', if: [['Close Date', 'set']] }, 'Maintenance Type'],
      ['Team', 'Technicians|Responsible', 'Scheduled Date', { f: 'Scheduled End', if: [['Scheduled End', 'set']] }, { f: 'Duration|Duration (hours)', if: [['Duration', '>', 0]] }, 'State', { f: 'Recurrent', if: [['Maintenance Type', '=', 'Preventive']] }, { f: 'Repeat Every', if: repeats }, { f: 'Repeat Unit', if: repeats }, { f: 'Until', if: repeats }, { f: 'End Date', if: [...repeats, ['Until', '=', 'Until']] }]],
    tabs: [{ label: 'Notes', html: 'Description', blank: 'Internal Notes' }, { label: 'Instructions', html: 'Instructions', blank: 'Your instructions', groups: [[{ f: 'Instruction Files', if: [['Instruction Files', 'set']] }]] }],
  },
  empty: { title: 'Add a new maintenance request', help: 'Follow the process of the request and communicate with the collaborator.' },
};
const of = (label, domain, more) => ({ label, ws: 'Maintenance Requests', by: 'Team', domain, to: 'maintenance.requests', ...more }); const archive = { more: ['Archive', 'Unarchive'] }; const archived = [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }];
const nobody = [['Owner', 'not set'], ['Assigned Employee', 'not set'], ['Assigned Department', 'not set']]; const team = { title: 'Maintenance Teams', ws: 'Maintenance Teams', active: 'Active', sort: 'Team Name' };

export default {
  key: 'maintenance', name: 'Maintenance', color: '#B5577A', home: 'dashboard',
  menus: [
    { label: 'Dashboard', action: 'dashboard' },
    { label: 'Maintenance', items: ['requests', 'calendar'] },
    { label: 'Equipment', action: 'equipment' },
    { label: 'Reporting', items: ['analysis'] },
    { label: 'Configuration', items: ['teams', 'categories', 'stages', 'common.activityTypes'] },
  ],
  actions: {
    dashboard: {
      ...team, menu: 'Dashboard', views: ['cards'], create: false, search: { fields: ['Team Name', 'Team Members'] },
      cards: { title: 'Team Name', avatar: 'Team Members', button: of('To Do', undone), counts: [of('To Do', undone, { main: true }), of('Scheduled', S.planned), of('Top Priorities', S.high, { tone: 'warning' }), of('Blocked', S.blocked, { tone: 'danger' }), of('Unscheduled', S.unplanned)] },
      empty: { title: 'No maintenance team yet', help: 'Make one under Configuration › Maintenance Teams: every request belongs to a team.' },
    },
    requests: { ...request, title: 'Maintenance Requests', views: ['kanban', 'list', 'pivot', 'graph', 'calendar'] },
    calendar: { ...request, title: 'Maintenance Requests', menu: 'Maintenance Calendar', views: ['calendar', 'kanban', 'list', 'pivot', 'graph'] },
    equipment: {
      title: 'Equipment', ws: 'Equipment', views: ['kanban', 'list'], active: 'Active', sort: 'Equipment Name', measures: ['Cost'],
      list: { columns: ['Equipment Name', { f: 'Owner', optional: 'hide' }, { f: 'Assigned Employee|Employee', optional: 'show' }, { f: 'Assigned Department|Department', optional: 'show' }, { f: 'Assigned Date', optional: 'show' }, { f: 'Serial Number', optional: 'show' }, 'Technician', 'Equipment Category', { f: 'Maintenance Team', optional: 'show' }, { f: 'Maintenance', widget: 'count', optional: 'show', width: 116 }, { f: 'Cost', optional: 'hide' }, { f: 'Warranty Expiration Date', optional: 'hide' }], tones: [{ when: [['Scrap Date', 'set']], tone: 'muted' }] },
      kanban: { groupBy: 'Equipment Category', title: 'Equipment Name', lines: ['Model', 'Serial Number', { f: 'Assigned Employee', icon: 'user' }, { f: 'Assigned Department', icon: 'users' }, { f: 'Maintenance', widget: 'count', showLabel: true, icon: 'wrench' }], avatar: 'Technician', drag: false, ribbons: [{ label: 'Scrapped', tone: 'muted', when: [['Scrap Date', 'set']] }] },
      search: { fields: ['Equipment Name|Equipment', 'Equipment Category|Category', 'Serial Number', 'Owner', 'Assigned Employee'], filters: [F('My Equipment', [['Owner', '=', 'me']]), F('Assigned', [{ or: nobody.map(([f]) => [f, 'set']) }]), F('Unassigned', nobody), '-', F('Under Warranty', [['Warranty Expiration Date', '>=', 'today']])], groupBy: ['Technician', 'Equipment Category|Category', 'Owner', 'Vendor', 'Assigned Department|Department', 'Assigned Employee|Employee', 'Maintenance Team'] },
      form: {
        title: 'Equipment Name', buttons: archive, stats: [{ label: 'Maintenance', icon: 'wrench', relation: 'Maintenance', to: 'maintenance.requests', always: true, asList: true }], ribbons: [...archived, { label: 'Scrapped', tone: 'muted', when: [['Scrap Date', 'set']] }],
        groups: [['Equipment Category', 'Used By', { f: 'Assigned Employee|Employee', if: [['Assigned Employee', 'set']] }, { f: 'Assigned Department|Department', if: [['Assigned Department', 'set']] }, 'Owner'], ['Maintenance Team', 'Technician', 'Assigned Date', { f: 'Scrap Date', if: [['Scrap Date', 'set']] }]],
        tabs: [{ label: 'Description', html: 'Note', blank: 'Description...' }, { label: 'Product Information', groups: [['Vendor', 'Vendor Reference', 'Model', 'Serial Number'], ['Cost', 'Warranty Expiration Date']] }, { label: 'Maintenance', list: 'Maintenance', sort: '-Request Date', columns: ['Subjects|Request', 'Request Date', 'Maintenance Type', 'Technicians|Responsible', 'Scheduled Date', 'Stage', { f: 'State', badge: STATE }], empty: 'No maintenance request for this equipment yet.' }],
      },
      empty: { title: 'Add a new equipment', help: 'Track equipment and link it to an employee or department. You will be able to manage allocations, issues and maintenance of your equipment.' },
    },
    analysis: { ...request, title: 'Maintenance Requests Analysis', views: ['graph', 'pivot', 'kanban', 'list', 'calendar'], create: false, search: { ...request.search, default: ['Active'] } },
    teams: {
      ...team, views: ['list'], list: { columns: ['Team Name', 'Team Members', 'To Do', { f: 'Scheduled', optional: 'show' }, { f: 'High Priority', optional: 'show' }, { f: 'Blocked', optional: 'show' }, { f: 'Unscheduled', optional: 'hide' }] }, search: { fields: ['Team Name', 'Team Members'] },
      form: { title: 'Team Name', chatter: false, buttons: archive, ribbons: archived, stats: [{ label: 'To Do', icon: 'wrench', field: 'To Do', relation: 'Requests', domain: undone, to: 'maintenance.requests', always: true, asList: true }, { label: 'Requests', icon: 'list', relation: 'Requests', to: 'maintenance.requests', always: true, asList: true }], groups: [['Team Members'], ['Scheduled', 'High Priority', 'Blocked', 'Unscheduled']] },
      empty: { title: 'Add a team in the maintenance request', help: 'A request goes to a team; its members see it on their dashboard.' },
    },
    categories: { title: 'Equipment Categories', ws: 'Equipment Categories', views: ['list', 'kanban'], sort: 'Category Name', list: { columns: ['Category Name|Name', 'Responsible', { f: 'Equipment', widget: 'count' }] }, kanban: { title: 'Category Name', lines: [{ f: 'Equipment', widget: 'count', showLabel: true }], avatar: 'Responsible' }, search: { fields: ['Category Name'], groupBy: ['Responsible'] }, form: { title: 'Category Name', stats: [{ label: 'Equipment', icon: 'wrench', relation: 'Equipment', to: 'maintenance.equipment', always: true, asList: true }], groups: [['Responsible']], tabs: [{ label: 'Comments', html: 'Comments', blank: 'Comments...' }] }, empty: { title: 'Add a new equipment category', help: 'The responsible of a category looks after its equipment.' } },
    stages: { title: 'Stages', menu: 'Maintenance Stages', ws: 'Maintenance Stages', sort: 'Sequence', list: { columns: ['Name', 'Folded in Maintenance Pipe', 'Maintenance Teams'] }, open: 'window', empty: { title: 'Add a new stage in the maintenance request', help: 'A stage without a team is there for all of them.' } },
  },
};
