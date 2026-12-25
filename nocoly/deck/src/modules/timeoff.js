// Time Off: my days, who is away, approvals, balances, types and plans. Only configuration; names as they stand in the app.
// "My" follows the app's own views: the records whose owner is the signed-in user.
import { colleagues } from './shared/people.js';

const STATUS = { 'To Approve': 'info', 'Second Approval': 'warning', Approved: 'success', Refused: 'danger', Cancelled: 'muted' }; const GIVEN = { 'To Approve': 'info', 'Second Approval': 'warning', Approved: 'success', Refused: 'danger' };
const ANSWER = [{ name: 'Approve', if: [['Status', '=', 'To Approve']] }, { name: 'Refuse', if: [['Status', 'in', ['To Approve', 'Second Approval', 'Approved']]] }];
const WAITING = ['Status', 'in', ['To Approve', 'Second Approval']]; const MINE = [['Owner', '=', 'me']]; const TEAM = { label: 'My Team', domain: [['Approver', '=', 'me']] };
const days = { f: 'Duration (Days)', label: 'Days' }; const hours = { f: 'Duration (Hours)', label: 'Hours' };
const from = { f: 'Request Start Date', label: 'Start Date', width: 122 }; const till = { f: 'Request End Date', label: 'End Date', width: 122 };
const inHours = [['Taken in', '=', 'Hours']]; const inHalves = [['Taken in', '=', 'Half-Day']];

const leave = {
  ws: 'Time Off', sort: '-Request Start Date', badge: { Status: STATUS }, measures: [days, hours], views: ['list', 'kanban', 'calendar', 'pivot', 'graph'],
  list: {
    columns: ['Employee', { f: 'Department', optional: 'hide' }, 'Time Off Type', from, till, days, { ...hours, optional: 'hide' }, { f: 'Description', optional: 'hide' }, { f: 'Approver', optional: 'hide' }, 'Status'],
    sums: ['Duration (Days)', 'Duration (Hours)'], tones: [{ when: [['Status', 'in', ['Refused', 'Cancelled']]], tone: 'muted' }],
  },
  kanban: { title: 'Employee', badge: 'Status', lines: ['Time Off Type', { ...from, showLabel: true, label: 'From', icon: 'calendar' }, { ...till, showLabel: true, label: 'To', icon: 'calendar' }, { ...days, showLabel: true, icon: 'clock' }, 'Description'], quickCreate: false },
  calendar: { start: 'Request Start Date', stop: 'Request End Date', title: 'Employee', color: 'Time Off Type', lines: ['Time Off Type', days, 'Status', 'Description'] },
  pivot: { rows: ['Employee'], cols: ['Time Off Type'], measures: ['Duration (Days)'] }, graph: { type: 'bar', groupBy: ['Time Off Type'], measure: 'Duration (Days)', order: 'desc' },
  search: {
    fields: ['Employee', 'Time Off Type', 'Description', 'Department'],
    filters: [{ label: 'First Approval', domain: [['Status', '=', 'To Approve']] }, { label: 'Second Approval', domain: [['Status', '=', 'Second Approval']] }, { label: 'To Approve', domain: [WAITING] }, { label: 'Approved', domain: [['Status', '=', 'Approved']] }, { label: 'Cancelled', domain: [['Status', '=', 'Cancelled']] }, { label: 'Refused', domain: [['Status', '=', 'Refused']] }, '-', { label: 'My Time Off', domain: MINE }, TEAM, '-', { label: 'Missing Document', domain: [['Document expected', '=', true], ['Supporting Document', 'not set'], ['Status', 'in', ['To Approve', 'Second Approval', 'Approved']]] }, '-', { label: 'Start Date', date: 'Request Start Date' }],
    groupBy: ['Employee', 'Time Off Type|Type', 'Status', 'Department', 'Approver', 'Request Start Date|Date'],
  },
  form: {
    title: ['Request', 'Description', 'Time Off Type'],
    status: { field: 'Status', steps: ['To Approve', 'Approved'] }, buttons: { primary: ['Approve', 'Validate', 'Refuse', 'Cancel', 'Back to Approval'] },
    banners: [{ when: [['Refused because', 'set']], field: 'Refused because', text: 'Refused:', tone: 'danger' }, { when: [['Document expected', '=', true], ['Supporting Document', 'not set'], ['Status', 'in', ['To Approve', 'Second Approval', 'Approved']]], text: 'A supporting document is expected for this type of time off.' }],
    groups: [
      ['Employee', 'Time Off Type', { f: 'Request Start Date', label: 'From' }, { f: 'Date Period Start', label: 'From the', if: inHalves }, { f: 'Hour from', if: inHours }, { f: 'Request End Date', label: 'To' }, { f: 'Date Period End', label: 'Until the', if: inHalves }, { f: 'Hour to', if: inHours }, { ...days, label: 'Duration (Days)' }, { ...hours, label: 'Duration (Hours)' }, { f: 'Taken in Parts', if: [['Taken in Parts', 'set']] }],
      ['Department', 'Remaining Time Off', { f: 'Allocation', if: [['Allocation', 'set']] }, 'Validation Type|Approval', 'Approver', { f: 'First Approval', if: [['First Approval', 'set']] }, { f: 'Second Approval', if: [['Second Approval', 'set']] }, { f: 'Multiple Request', if: [['Multiple Request', 'set']] }],
    ],
    tabs: [{ label: 'Description', text: 'Description', blank: 'No description.', groups: [['Reasons'], ['Supporting Document']] }],
  },
  empty: { title: 'Keep track of your PTOs', help: 'Ask for time off with New: the days left and the approval follow by themselves.' },
};
const given = { f: 'Number of Days', label: 'Days' };
const allocation = {
  ws: 'Allocations', sort: '-Start Date', badge: { Status: GIVEN }, measures: [given, 'Time off Taken', 'Remaining Time Off', 'Number of Hours', 'Hours Taken', 'Remaining Hours'], views: ['list', 'kanban', 'pivot', 'graph'],
  list: { columns: ['Employee', 'Time Off Type', { f: 'Description', optional: 'show' }, given, { f: 'Time off Taken', label: 'Taken', optional: 'show' }, { f: 'Remaining Time Off', label: 'Remaining', optional: 'show' }, { f: 'Number of Hours', label: 'Hours', optional: 'hide' }, { f: 'Remaining Hours', optional: 'hide' }, { f: 'Allocation Type', optional: 'show' }, { f: 'Start Date', optional: 'hide' }, { f: 'End Date', optional: 'hide' }, 'Status'], sums: ['Number of Days', 'Time off Taken', 'Remaining Time Off'], tones: [{ when: [['Status', '=', 'Refused']], tone: 'muted' }] },
  kanban: { title: 'Employee', badge: 'Status', lines: ['Time Off Type', { ...given, showLabel: true, if: [['Taken in', '!=', 'Hours']] }, { f: 'Number of Hours', label: 'Hours', showLabel: true, if: inHours }, { f: 'Start Date', label: 'From', showLabel: true, icon: 'calendar' }, { f: 'End Date', label: 'To', showLabel: true, icon: 'calendar' }], quickCreate: false },
  pivot: { rows: ['Employee'], cols: ['Time Off Type'], measures: ['Number of Days'] }, graph: { type: 'bar', groupBy: ['Time Off Type'], measure: 'Number of Days', order: 'desc' },
  search: {
    fields: ['Employee', 'Time Off Type', 'Description'],
    filters: [{ label: 'To Approve', domain: [WAITING] }, { label: 'Approved', domain: [['Status', '=', 'Approved']] }, { label: 'Refused', domain: [['Status', '=', 'Refused']] }, '-', { label: 'My Allocations', domain: MINE }, TEAM, '-', { label: 'Accrual', domain: [['Allocation Type', '=', 'Accrual Allocation']] }, { label: 'Valid Today', domain: [['Start Date', '<=', 'today'], { or: [['End Date', 'not set'], ['End Date', '>=', 'today']] }] }, '-', { label: 'Start Date', date: 'Start Date' }],
    groupBy: ['Employee', 'Time Off Type|Type', 'Allocation Type', 'Status', 'Department', 'Start Date'],
  },
  form: {
    title: ['Description', 'Time Off Type'], over: ['Employee'], status: { field: 'Status', steps: ['To Approve', 'Approved'] }, buttons: { primary: ['Approve', 'Validate', 'Refuse'] },
    stats: [{ label: 'Time Off', icon: 'calendar', relation: 'Time Off', to: 'timeoff.allTimeOff', asList: true }],
    groups: [
      ['Employee', 'Time Off Type', 'Allocation Type', { f: 'Accrual Plan', if: [['Allocation Type', '=', 'Accrual Allocation']] }, { f: 'Start Date', label: 'Valid from' }, { f: 'End Date', label: 'Valid until' }, { ...given, label: 'Allocation (Days)', if: [['Taken in', '!=', 'Hours']] }, { f: 'Number of Hours', label: 'Allocation (Hours)', if: inHours }],
      [{ f: 'Time off Taken', label: 'Taken', if: [['Taken in', '!=', 'Hours']] }, { f: 'Remaining Time Off', label: 'Remaining', if: [['Taken in', '!=', 'Hours']] }, { f: 'Hours Taken', if: inHours }, { f: 'Remaining Hours', if: inHours }, 'Validation Type|Approval', { f: 'First Approval', if: [['First Approval', 'set']] }, { f: 'Second Approval', if: [['Second Approval', 'set']] }, { f: 'Date of the last accrual allocation', label: 'Last accrual', if: [['Allocation Type', '=', 'Accrual Allocation']] }, { f: 'Date of the next accrual allocation', label: 'Next accrual', if: [['Allocation Type', '=', 'Accrual Allocation']] }, { f: 'Carry-Over', if: [['Carry-Over', 'set']] }],
    ],
    tabs: [{ label: 'Reasons', text: 'Reasons', blank: 'Add a reason...' }, { label: 'Time Off', list: 'Time Off', columns: ['Request Start Date|Start Date', 'Request End Date|End Date', 'Duration (Days)|Days', 'Duration (Hours)|Hours', 'Status'], sums: ['Duration (Days)', 'Duration (Hours)'], sort: '-Request Start Date', badge: { Status: STATUS }, empty: 'Nothing taken from this allocation yet.' }],
  },
  empty: { title: 'No allocation yet', help: 'An allocation gives an employee days of a type of time off: ask for one or give one with New.' },
};
const analysis = { ...leave, create: false, views: ['graph', 'pivot', 'list', 'calendar'], search: { ...leave.search, default: ['Approved'] } };

export default {
  key: 'timeoff', name: 'Time Off', color: '#E3A233', home: 'dashboard',
  menus: [
    { label: 'My Time', items: ['dashboard', 'myTimeOff', 'myAllocations'] },
    { label: 'Overview', action: 'overview' },
    { label: 'Management', items: ['allTimeOff', 'allocations', 'multiple'] },
    { label: 'Reporting', items: ['byEmployee', 'byType', 'balance'] },
    { label: 'Configuration', items: ['types', 'accrualPlans', 'publicHolidays', 'mandatoryDays', 'common.activityTypes'] },
  ],
  actions: {
    dashboard: { title: 'Dashboard', dash: 'timeOffDashboard' },
    myTimeOff: { ...leave, title: 'My Time Off', domain: MINE, views: ['list', 'kanban', 'calendar'], list: { ...leave.list, columns: ['Time Off Type', 'Employee', from, till, days, { ...hours, optional: 'hide' }, { f: 'Description', optional: 'show' }, 'Status'] }, calendar: { ...leave.calendar, title: 'Time Off Type' }, search: { ...leave.search, filters: leave.search.filters.filter((f) => !['My Time Off', 'My Team'].includes(f.label)).filter((f, i, l) => f !== '-' || l[i - 1] !== '-') } },
    myAllocations: { ...allocation, title: 'My Allocations', domain: MINE, views: ['list', 'kanban'], list: { ...allocation.list, columns: ['Time Off Type', 'Employee', given, { f: 'Available Time Off', label: 'Available', optional: 'show' }, { f: 'Number of Hours', label: 'Hours', optional: 'hide' }, { f: 'Start Date', width: 122 }, { f: 'End Date', width: 122 }, 'Status'], sums: ['Number of Days', 'Available Time Off'] }, search: { ...allocation.search, filters: allocation.search.filters.filter((f) => !['My Allocations', 'My Team'].includes(f.label)).filter((f, i, l) => f !== '-' || l[i - 1] !== '-') } },
    overview: {
      title: 'Overview', ws: 'Who Is Away', domain: [['Kind', 'in', ['Away', 'Asked for', 'Public holiday', 'Mandatory day']]], sort: '-Start Date', create: false, views: ['calendar', 'list', 'pivot'], measures: [], badge: { Kind: { Away: 'success', 'Asked for': 'info', 'Public holiday': 'primary', 'Mandatory day': 'danger' } },
      calendar: { start: 'Start Date', stop: 'End Date', title: 'What', color: 'Kind', lines: ['Employee', 'Department', 'Kind'] },
      list: { columns: ['What', 'Employee', 'Department', { f: 'Start Date', width: 122 }, { f: 'End Date', width: 122 }, 'Kind'] }, pivot: { rows: ['Department', 'Employee'], cols: ['Start Date:month'], measures: ['#'] },
      search: { fields: ['Employee', 'Department', 'What'], filters: [{ label: 'Away Today', domain: [['Kind', '=', 'Away'], ['Start Date', '<=', 'today'], ['End Date', '>=', 'today']] }, '-', { label: 'Employees', domain: [['Employee', 'set']] }, { label: 'Public Holidays', domain: [['Kind', '=', 'Public holiday']] }, { label: 'Mandatory Days', domain: [['Kind', '=', 'Mandatory day']] }, '-', { label: 'Start Date', date: 'Start Date' }], groupBy: ['Department', 'Employee', 'Kind', 'Start Date'] },
      form: { chatter: false, groups: [['Employee', 'Department'], ['Start Date', 'End Date', 'Kind']] }, empty: { title: 'Nobody is away', help: 'Approved and asked time off, public holidays and mandatory days show here.' },
    },
    allTimeOff: { ...leave, title: 'All Time Off', menu: 'Time Off', list: { ...leave.list, buttons: ANSWER }, search: { ...leave.search, default: ['To Approve'] }, empty: { title: 'Meet the time off dashboard.', help: 'A great way to keep track of employee\'s PTOs, sick days, and approval status.' } },
    allocations: { ...allocation, title: 'All Allocations', menu: 'Allocations', list: { ...allocation.list, buttons: ANSWER }, search: { ...allocation.search, default: ['To Approve'] } },
    multiple: {
      title: 'Multiple Requests', ws: 'Multiple Requests', sort: '-Creation Time', badge: { Status: { Draft: 'info', 'Being made': 'warning', Done: 'success' } }, list: { columns: ['Description', 'What to give', 'Time Off Type', { f: 'Start Date', width: 122 }, { f: 'End Date', width: 122 }, 'Result', 'Status'] }, search: { fields: ['Description', 'Time Off Type'], filters: [{ label: 'Draft', domain: [['Status', '=', 'Draft']] }, { label: 'Done', domain: [['Status', '=', 'Done']] }], groupBy: ['What to give', 'Time Off Type', 'Status'] },
      form: {
        title: 'Description', status: { field: 'Status' }, buttons: { primary: ['Generate'] }, banners: [{ when: [['Result', 'set']], field: 'Result', text: '', tone: 'info' }],
        stats: [{ label: 'Time Off', icon: 'calendar', relation: 'Time Off', to: 'timeoff.allTimeOff', asList: true }, { label: 'Allocations', icon: 'layers', relation: 'Allocations', to: 'timeoff.allocations', asList: true }],
        groups: [['What to give', 'Time Off Type', 'Start Date', 'End Date', { f: 'Allocation Type', if: [['What to give', '=', 'Allocation']] }, { f: 'Number of Days', if: [['What to give', '=', 'Allocation']] }, { f: 'Number of Hours', if: [['Number of Hours', 'set']] }], ['Company', 'Departments', 'Employee Tags', 'Reasons']],
        tabs: [{ label: 'Employees', list: 'Employees', columns: ['Employee Name|Name', 'Job Title', 'Department'], sort: 'Employee Name', empty: 'No employee is named: it goes to the departments, the tags or the whole company.' }, { label: 'Left Out', list: 'Left Out', columns: ['Employee Name', 'Reason'], empty: 'Nobody was left out.' }],
      }, empty: { title: 'Give time off to many employees at once', help: 'Choose a type, the dates and for whom, then press Generate.' },
    },
    byEmployee: { ...analysis, title: 'Time Off Analysis by Employee', menu: 'by Employee', graph: { type: 'bar', groupBy: ['Employee', 'Time Off Type'], measure: 'Duration (Days)', stacked: true, order: 'desc' }, pivot: { rows: ['Employee', 'Time Off Type'], cols: ['Request Start Date:year'], measures: ['Duration (Days)', 'Duration (Hours)'] } },
    byType: { ...analysis, title: 'Time Off Analysis', menu: 'by Type', graph: { type: 'bar', groupBy: ['Time Off Type', 'Department'], measure: 'Duration (Days)', stacked: true, order: 'desc' }, pivot: { rows: ['Time Off Type', 'Employee'], cols: ['Request Start Date:month'], measures: ['Duration (Days)'] } },
    balance: {
      title: 'Balance', ws: 'Time Off Balances', sort: ['Employee', 'Time Off Type'], create: false, views: ['pivot', 'list', 'graph'], measures: ['Left', 'Allocated', 'Taken', 'Waiting for approval'],
      pivot: { rows: ['Employee', 'Time Off Type'], cols: [], measures: ['Allocated', 'Taken', 'Waiting for approval', 'Left'] }, graph: { type: 'bar', groupBy: ['Employee', 'Time Off Type'], measure: 'Left', stacked: true, order: 'desc' },
      list: { columns: ['Employee', 'Time Off Type', 'Allocated', 'Taken', 'Waiting for approval', 'Left', { f: 'Counted in', optional: 'show' }, { f: 'Balance', optional: 'show' }], sums: ['Allocated', 'Taken', 'Waiting for approval', 'Left'], tones: [{ when: [['Left', '<', 0]], tone: 'danger' }] },
      search: { fields: ['Employee', 'Time Off Type', 'Department'], filters: [{ label: 'In Days', domain: [['Counted in', '=', 'days']] }, { label: 'In Hours', domain: [['Counted in', '=', 'hours']] }, '-', { label: 'My Balances', domain: MINE }, TEAM, '-', { label: 'Nothing Left', domain: [['Left', '<=', 0]] }], groupBy: ['Employee', 'Time Off Type', 'Department'], default: ['In Days'] },
      form: { title: 'Balance', over: ['Employee'], chatter: false, groups: [['Employee', 'Time Off Type', 'Department', 'Approver'], ['Allocated', 'Taken', 'Waiting for approval', 'Left', 'Counted in']] }, empty: { title: 'No balance yet', help: 'Balances follow approved allocations and time off by themselves.' },
    },
    types: {
      title: 'Time Off Types', ws: 'Time Off Types', sort: 'Sequence', active: 'Active', list: { columns: ['Time Off Type', 'Time Off Validation|Approval', 'Requires allocation', 'Approval|Allocation Approval', 'Duration Type|Take Time Off in', { f: 'Kind of Time Off', optional: 'hide' }, { f: 'Company', optional: 'hide' }] }, search: { fields: ['Time Off Type'], filters: [{ label: 'Requires Allocation', domain: [['Requires allocation', '=', true]] }], groupBy: ['Duration Type', 'Time Off Validation|Approval'] },
      form: { title: 'Time Off Type', groups: [{ title: 'Time Off Requests', fields: ['Time Off Validation|Approval', 'Duration Type|Take Time Off in', 'Notify HR|Notified Time Off Officer', 'Supporting Document Expected', 'Ignore Public Holidays'] }, { title: 'Allocation Requests', fields: ['Requires allocation', { f: 'Allow Employee Requests', if: [['Requires allocation', '=', true]] }, { f: 'Approval', if: [['Requires allocation', '=', true]] }, { f: 'Allow Negative Cap', if: [['Requires allocation', '=', true]] }, { f: 'Maximum Excess Amount', if: [['Allow Negative Cap', '=', true]] }] }, { title: 'Payroll', fields: ['Kind of Time Off', 'Is Unpaid|Unpaid'] }, { title: 'Company', fields: ['Company'] }] },
    },
    accrualPlans: { title: 'Accrual Plans', ws: 'Accrual Plans', sort: 'Name', active: 'Active', list: { columns: ['Name', 'Time Off Type', 'When the time is accrued?|Accrued Gain Time', 'Carry-Over Time', { f: 'Company', optional: 'show' }] }, form: { title: 'Name', groups: [['Time Off Type', 'When the time is accrued?|Accrued Gain Time', 'Switch employees to the new accrual level|Milestone Transition'], ['Unused time is carried over', { f: 'Carry-Over Time', if: [['Unused time is carried over', '=', true]] }, { f: 'Carry-Over Month', if: [['Carry-Over Time', '=', 'Custom date']] }, { f: 'Carry-Over Day', if: [['Carry-Over Time', '=', 'Custom date']] }, 'Company']], tabs: [{ label: 'Milestones', lines: 'Milestones', columns: ['Rate', 'Unit', 'Frequency', 'This milestone will be reached|Reached', 'Start after', 'Start unit', 'After a year, unused time off will be|Unused time', 'Maximum Leave per Year|Yearly cap', 'Maximum Leave|Balance cap'], empty: 'No milestone yet: nothing is earned.' }] } },
    publicHolidays: { title: 'Public Holidays', ws: 'Public Holidays', sort: 'Start Date', open: 'window', views: ['list', 'calendar'], list: { columns: ['Name', 'Start Date', 'End Date', 'Working Hours', { f: 'Company', optional: 'show' }], tones: [{ when: [['End Date', '<', 'today']], tone: 'muted' }] }, calendar: { start: 'Start Date', stop: 'End Date', title: 'Name', lines: ['Working Hours', 'Company'] }, search: { fields: ['Name'], filters: [{ label: 'Upcoming', domain: [['End Date', '>=', 'today']] }, '-', { label: 'Date', date: 'Start Date' }], groupBy: ['Start Date', 'Company'] } },
    mandatoryDays: { title: 'Mandatory Days', ws: 'Mandatory Days', sort: '-Start Date', open: 'window', views: ['list', 'calendar'], list: { columns: ['Name', 'Start Date', 'End Date', 'Departments', 'Job Position', { f: 'Company', optional: 'show' }] }, calendar: { start: 'Start Date', stop: 'End Date', title: 'Name', lines: ['Departments', 'Job Position'] }, search: { fields: ['Name'], filters: [{ label: 'Upcoming', domain: [['End Date', '>=', 'today']] }] } },
    // what a card of the dashboard opens when a type is counted in hours
    hoursGiven: { ...allocation, title: 'Allocations', list: { ...allocation.list, columns: ['Employee', 'Time Off Type', { f: 'Number of Hours', label: 'Hours' }, { f: 'Hours Taken', label: 'Taken' }, { f: 'Remaining Hours', label: 'Remaining' }, { f: 'Start Date', width: 122 }, { f: 'End Date', width: 122 }, 'Status'], sums: ['Number of Hours', 'Hours Taken', 'Remaining Hours'] } },
    hoursTaken: { ...leave, title: 'Time Off', list: { ...leave.list, columns: ['Employee', 'Time Off Type', from, till, 'Hour from', 'Hour to', hours, 'Status'], sums: ['Duration (Hours)'] } },
    employee: { ...colleagues, title: 'Employees' }, // a link to an employee opens the public form
  },
};
