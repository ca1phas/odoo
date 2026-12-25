// Employees: the people, who works where, contracts, departments. Only configuration; names as they stand in the app.
// Private data (private details, contract, wage) belongs to HR: the app refuses these fields to every other role, and what a
// user may not read does not appear on the page, neither label nor tab.
import { PRESENCE, colleagues, jobForm, publicForm, team, week, work } from './shared/people.js';

const when = (f, label) => ({ f, ...(label ? { label } : {}), if: [[f, 'set']] }); const day = (f, label) => ({ f, label, width: 122 });
const contract = { 'In Contract': [['Contract Start Date', '<=', 'today'], { or: [['Contract End Date', 'not set'], ['Contract End Date', '>=', 'today']] }] };
const employee = {
  ...colleagues, create: true, views: ['kanban', 'list', 'graph', 'pivot'], measures: [], badge: { Presence: PRESENCE },
  list: {
    columns: ['Employee Name|Name', { f: 'Work Phone', optional: 'show' }, { f: 'Work Email', optional: 'hide' }, '@activity', { f: 'Presence', optional: 'show' }, { f: 'Employee Type', optional: 'hide' }, { f: 'Department', optional: 'show' }, { f: 'Job Position', optional: 'show' }, { f: 'Job Title', optional: 'hide' }, { f: 'Manager', optional: 'show' }, { f: 'Coach', optional: 'hide' }, { f: 'Work Location', optional: 'hide' }, { f: 'Related User', optional: 'hide' }, { f: 'Tags', optional: 'hide' }, { f: 'Company', optional: 'hide' }],
    tones: [{ when: [['Active', '=', false]], tone: 'muted' }],
  },
  kanban: { ...colleagues.kanban, lines: colleagues.kanban.lines.slice(0, 4), tags: 'Tags', activity: true },
  graph: { type: 'bar', groupBy: ['Department'], measure: '#', order: 'desc' }, pivot: { rows: ['Department'], cols: ['Employee Type'], measures: ['#'] },
  search: {
    fields: ['Employee Name|Employee', 'Department', 'Manager', 'Job Position', 'Coach', 'Tags', 'Company'],
    filters: [{ label: 'Newly Hired', domain: [['Creation Time', '>=', 'today-90']] }, '-', { label: 'In Contract', domain: contract['In Contract'] }, { label: 'Out of Contract', domain: [{ or: [['Contract Start Date', 'not set'], ['Contract Start Date', '>', 'today'], ['Contract End Date', '<', 'today']] }] }, '-', ...colleagues.search.filters, '-', { label: 'Contract Start Date', date: 'Contract Start Date' }, { label: 'Contract End Date', date: 'Contract End Date' }],
    groupBy: ['Manager', 'Department', 'Job Position', 'Employee Type', 'Presence', 'Work Location', 'Contract Start Date|Start Date', 'Tags', 'Company'],
  },
  form: {
    title: 'Employee Name', subtitle: ['Job Title'], tags: 'Tags', image: 'Related User', person: true,
    buttons: { primary: ['Cancel Departure', 'Launch Plan'], more: ['Schedule Activity', 'Archive', 'Unarchive'] },
    ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }],
    banners: [{ when: [['Ending Soon', 'set'], ['Active', '=', true]], field: 'Ending Soon', text: '' }, { when: [['Departure planned (Service)', '=', true]], field: 'Departure Date', text: 'This employee leaves on' }],
    stats: [
      { label: 'Versions', icon: 'layers', relation: 'Employee Versions', to: 'employees.versions', asList: true }, { label: 'Team', icon: 'users', relation: 'Direct subordinates', to: 'employees.employees', asList: true },
      { label: 'Equipment', icon: 'wrench', relation: 'Equipment', to: 'maintenance.equipment' }, { label: 'Cars', icon: 'car', relation: 'Vehicles', to: 'fleet.vehicles' }, { label: 'Applicant', icon: 'user', relation: 'Applicants', to: 'recruitment.applications' }],
    groups: publicForm.groups,
    tabs: [
      { label: 'Work', groups: [
        work, { title: 'Location', fields: ['Work Location', 'Work Contact'] }, week,
        { title: 'Departure', fields: [when('Departure Reason'), when('Departure Date'), when('Archive Employee On'), when('Additional Information')] }] },
      team,
      { label: 'Resume', groups: [{ title: 'Education', fields: ['Certificate Level', 'Field of Study'] }, { title: 'Files', fields: ['CV and Other Files'] }] },
      { label: 'Personal', groups: [
        { title: 'Private Contact', fields: ['Private Email|Email', 'Private Phone|Phone', 'Bank Account'] },
        { title: 'Personal Information', fields: ['Legal Name', 'Birthday', 'Place of Birth', 'Country of Birth', 'Sex|Gender'] },
        { title: 'Emergency Contact', fields: ['Emergency Contact|Contact', 'Emergency Phone|Phone'] },
        { title: 'Visa & Work Permit', fields: ['Visa No', when('Visa Expiration Date', 'Expires on'), 'Work Permit No', when('Work Permit Expiration Date', 'Permit expires on'), 'Work Permit|Document'] },
        { title: 'Citizenship', fields: ['Nationality (Country)', 'Identification No', 'Passport No', when('Passport Expiration Date', 'Passport expires on')] },
        { title: 'Private Address', fields: ['Private Street|Street', when('Private Street2', 'Street 2'), 'Private City|City', 'Private State|State', 'Private Zip|ZIP', 'Private Country|Country', 'Private Car Plate'] },
        { title: 'Family', fields: ['Marital Status', { f: 'Spouse Legal Name', if: [['Marital Status', 'in', ['Married', 'Legal Cohabitant']]] }, { f: 'Spouse Birthdate', if: [['Marital Status', 'in', ['Married', 'Legal Cohabitant']]] }, 'Dependent Children'] },
        { title: 'Documents', fields: ['ID Card Copy', 'Driving License'] }] },
      { label: 'Payroll', list: 'Employee Versions', count: false, columns: ['Effective Date', 'Contract Start Date|Start Date', 'Contract End Date|End Date', 'Contract Type', { f: 'Wage', widget: 'money' }, 'Working Hours'], sort: '-Effective Date', empty: 'No contract yet.', groups: [{ title: 'Contract Overview', fields: ['Contract Start Date|Start Date', 'Contract End Date|End Date', { f: 'Wage', widget: 'money' }, 'Employee Type'] }, { title: 'Conditions', fields: ['Contract Type', 'Salary Structure Type', 'Working Hours'] }] },
      { label: 'Settings', groups: [{ title: 'User', fields: ['Related User'] }, { title: 'Approvers', fields: ['HR Responsible', 'Expense Approver|Expense', 'Time Off Approver|Time Off'] }, { title: 'Attendance/Point of Sale', fields: ['Badge ID'] }, { title: 'Application Settings', fields: [{ f: 'Hourly Cost', widget: 'money' }] }] }],
  },
  empty: { title: 'Add a new employee', help: 'Quickly find all the information you need for your employees such as contact data, job position, availability, etc.' },
};
const versions = {
  title: 'Contracts', ws: 'Employee Versions', sort: '-Effective Date', active: 'Active', views: ['list', 'calendar', 'pivot', 'graph'], create: false, measures: [{ f: 'Wage', widget: 'money', avg: true, label: 'Average Wage' }],
  list: { columns: ['Employee', day('Effective Date'), day('Contract Start Date', 'Start Date'), day('Contract End Date', 'End Date'), { f: 'End of Trial Period', optional: 'hide' }, { f: 'Contract Type', optional: 'show' }, { f: 'Salary Structure Type', optional: 'hide' }, { f: 'Working Hours', optional: 'show' }, { f: 'Wage', widget: 'money' }], tones: [{ when: [['Contract End Date', '<', 'today']], tone: 'muted' }] },
  calendar: { start: 'Contract Start Date', stop: 'Contract End Date', title: 'Employee', color: 'Contract Type', lines: ['Employee', 'Contract Type', 'Working Hours'] },
  graph: { type: 'bar', groupBy: ['Contract Type'], measure: '#' }, pivot: { rows: ['Contract Type'], cols: ['Contract Start Date:year'], measures: ['#'] },
  search: { fields: ['Employee', 'Contract Type', 'Working Hours'], filters: [{ label: 'Running', domain: contract['In Contract'] }, { label: 'Ended', domain: [['Contract End Date', '<', 'today']] }, { label: 'Not Started', domain: [['Contract Start Date', '>', 'today']] }, '-', { label: 'Start Date', date: 'Contract Start Date' }, { label: 'End Date', date: 'Contract End Date' }], groupBy: ['Employee', 'Contract Type', 'Salary Structure Type', 'Working Hours', 'Contract Start Date|Start Date', 'Contract End Date|End Date'] },
  form: { title: ['Employee'], over: ['Effective Date'], groups: [{ title: 'Contract Overview', fields: ['Employee', 'Effective Date', 'Contract Start Date|Start Date', 'Contract End Date|End Date', 'End of Trial Period'] }, { title: 'Conditions', fields: [{ f: 'Wage', widget: 'money' }, 'Contract Type', 'Salary Structure Type', 'Working Hours'] }], tabs: [{ label: 'Notes', text: 'Additional Note', blank: 'No note.' }] },
  empty: { title: 'No contract yet', help: 'A contract is a version of the employee: its dates, wage and working hours.' },
};
const department = {
  title: 'Departments', ws: 'Departments', active: 'Active', sort: 'Complete Name', views: ['cards', 'list'],
  list: { columns: ['Complete Name|Department', 'Manager', 'Total Employee|Employees', 'Parent Department', { f: 'Company', optional: 'show' }], sums: ['Total Employee'] },
  cards: {
    title: 'Complete Name', avatar: 'Manager', lines: ['Company'], button: { label: 'Employees', ws: 'Employees', by: 'Department', domain: [['Active', '=', true]], to: 'employees.employees' },
    counts: [
      { label: 'Employees', main: true, ws: 'Employees', by: 'Department', domain: [['Active', '=', true]], to: 'employees.employees' },
      { label: 'On Time Off', ws: 'Employees', by: 'Department', domain: [['Active', '=', true], ['Presence', '=', 'On Time Off']], to: 'employees.employees', tone: 'warning' },
      { label: 'Job Positions', ws: 'Job Positions', by: 'Department', domain: [['Active', '=', true]], to: 'employees.jobs' },
      { label: 'New Applicants', ws: 'Applicants', by: 'Department', domain: [['Active', '=', true], ['Application Status', '=', 'Ongoing']], to: 'recruitment.applications' }],
  },
  search: { fields: ['Complete Name|Department', 'Manager'], groupBy: ['Parent Department', 'Manager', 'Company'] },
  form: {
    title: 'Department Name', over: ['Parent Department'], ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }],
    stats: [{ label: 'Employees', icon: 'users', relation: 'Members', count: 'Total Employee', to: 'employees.employees', domain: [['Active', '=', true]], always: true, asList: true }, { label: 'Job Positions', icon: 'briefcase', relation: 'Jobs', to: 'employees.jobs', asList: true }],
    groups: [['Manager', 'Parent Department', 'Company'], ['Total Employee|Employees', { f: 'Note', if: [['Note', 'set']] }]],
    tabs: [{ label: 'Members', list: 'Members', count: false, domain: [['Active', '=', true]], columns: ['Employee Name|Name', 'Job Title', 'Manager', 'Work Email', 'Presence'], sort: 'Employee Name', badge: { Presence: PRESENCE }, empty: 'Nobody is in this department yet.' }, { label: 'Departments below', list: 'Child Departments', columns: ['Complete Name', 'Manager', 'Total Employee|Employees'], sort: 'Complete Name', empty: 'No department stands below this one.' }],
  },
  empty: { title: 'Create a new department', help: 'Structure your employees by department: get reports, analyze workload, etc.' },
};

export default {
  key: 'employees', name: 'Employees', color: '#8C4B72', home: 'employees',
  menus: [
    { label: 'Employees', action: 'employees' }, { label: 'Directory', action: 'directory' }, { label: 'Org Chart', action: 'orgChart' }, { label: 'Departments', action: 'departments' },
    { label: 'Reporting', items: ['analysis', 'versions', 'endingSoon', 'leaving'] },
    { label: 'Configuration', items: [{ label: 'Employee', items: ['common.activityPlans', 'workLocations', 'schedules', 'departureReasons', 'tags'] }, { label: 'Recruitment', items: ['jobs', 'employmentTypes', 'structureTypes'] }, { label: 'Import', items: ['common.importCheck'] }] },
  ],
  actions: {
    // the public form stands first: a link from another module opens the first form of a worksheet
    directory: { ...colleagues, title: 'Directory' },
    employees: { ...employee, title: 'Employees' },
    orgChart: { title: 'Org Chart', dash: 'orgChart' },
    departments: department,
    analysis: { ...employee, title: 'Employees Analysis', menu: 'Employees', create: false, views: ['graph', 'pivot', 'list'], graph: { type: 'bar', groupBy: ['Department', 'Employee Type'], measure: '#', stacked: true, order: 'desc' } },
    versions,
    endingSoon: { ...employee, title: 'Ending Soon', create: false, domain: [['Ending Soon', 'set']], views: ['list'], list: { columns: ['Employee Name|Name', 'Ending Soon', 'HR Responsible', 'Department', 'Manager', { f: 'Contract End Date', widget: 'remaining' }, { f: 'Work Permit Expiration Date', widget: 'remaining' }] }, empty: { title: 'Nothing ends soon', help: 'Contracts and work permits show here some weeks before they end.' } },
    leaving: { ...employee, title: 'Leaving', create: false, domain: [['Departure planned (Service)', '=', true]], views: ['list'], list: { columns: ['Employee Name|Name', { f: 'Departure Date', widget: 'remaining' }, 'Archive Employee On', 'Departure Reason', 'Department', 'Manager'] }, empty: { title: 'Nobody is leaving', help: 'Employees with a planned departure show here until they are archived.' } },
    workLocations: { title: 'Work Locations', ws: 'Work Locations', sort: 'Work Location', active: 'Active', open: 'window', list: { columns: ['Work Location', 'Work Address', 'Cover Image|Location Type', 'Location Number', 'Company'] }, search: { fields: ['Work Location', 'Work Address'] } },
    schedules: { title: 'Working Schedules', ws: 'Working Schedules', sort: 'Name', active: 'Active', list: { columns: ['Name', 'Hours per Week', 'Days per Week', 'Average Hour per Day', { f: 'Company', optional: 'show' }] }, form: { title: 'Name', chatter: false, groups: [['Company'], ['Hours per Week', 'Days per Week', 'Average Hour per Day']], tabs: [{ label: 'Working Hours', list: 'Working Hours', count: false, columns: ['Day of Week', 'Work from', 'Work to', 'Hours'], sums: ['Hours'], sort: 'Day of Week' }] } },
    departureReasons: { title: 'Departure Reasons', ws: 'Departure Reasons', sort: 'Sequence', open: 'window', list: { columns: ['Reason', 'Country'] } },
    tags: { title: 'Employee Tags', menu: 'Tags', ws: 'Employee Tags', sort: 'Tag Name', open: 'window', list: { columns: ['Tag Name'] } },
    jobs: { title: 'Job Positions', ws: 'Job Positions', sort: ['Sequence', 'Job Position'], active: 'Active', list: { columns: ['Job Position', 'Department', 'Current Number of Employees|Employees', 'Target', 'Total Forecasted Employees|Forecasted', { f: 'Company', optional: 'show' }], sums: ['Current Number of Employees', 'Target', 'Total Forecasted Employees'] }, search: { fields: ['Job Position', 'Department'], filters: [{ label: 'In Recruitment', domain: [['Target', '>', 0]] }], groupBy: ['Department', 'Company', 'Employment Type'] }, form: jobForm },
    employmentTypes: { title: 'Employment Types', ws: 'Employment Types', sort: 'Sequence', open: 'window', list: { columns: ['Employment Type', 'Code', 'Country'] } },
    structureTypes: { title: 'Salary Structure Types', ws: 'Salary Structure Types', sort: 'Salary Structure Type', open: 'window', list: { columns: ['Salary Structure Type', 'Working Hours', 'Country'] } },
  },
};
