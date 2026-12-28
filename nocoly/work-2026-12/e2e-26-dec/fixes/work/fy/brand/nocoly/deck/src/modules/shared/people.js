// An employee as every colleague may see him: the app's own view "Employees (public)", Odoo's public employee.
// Links from other modules open this form; the full one stays with the Employees page.
export const PRESENCE = { 'At Home': 'info', 'At Office': 'success', 'At Other': 'muted', 'On Time Off': 'warning' };
export const team = { label: 'Team', list: 'Direct subordinates', columns: ['Employee Name|Name', 'Job Title', 'Department', 'Work Email', 'Work Phone', 'Presence'], sort: 'Employee Name', badge: { Presence: PRESENCE }, empty: 'Nobody reports to this employee.' };
export const week = { title: 'Usual Work Location', fields: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((f) => ({ f, if: [[f, 'set']] })) };
export const work = { title: 'Work', fields: ['Department', 'Job Position', 'Job Title', 'Manager', 'Coach'] };
export const publicForm = {
  title: 'Employee Name', subtitle: ['Job Title'], image: 'Related User', person: true, chatter: false,
  ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }], buttons: { more: ['Schedule Activity'], hide: ['Launch Plan', 'Archive', 'Unarchive', 'Cancel Departure'] },
  groups: [['Work Email', 'Work Phone', 'Work Mobile'], ['Presence', 'Company']],
  tabs: [{ label: 'Work', groups: [work, { title: 'Location', fields: ['Work Location', 'Work Contact'] }, week] }, team],
};
export const colleagues = {
  ws: 'Employees', active: 'Active', sort: 'Employee Name', views: ['kanban', 'list'], create: false, badge: { Presence: PRESENCE },
  list: { columns: ['Employee Name|Name', { f: 'Work Phone', optional: 'show' }, { f: 'Work Email', optional: 'show' }, { f: 'Department', optional: 'show' }, { f: 'Job Title', optional: 'show' }, { f: 'Manager', optional: 'show' }, { f: 'Presence', optional: 'show' }] },
  kanban: { title: 'Employee Name', badge: 'Presence', image: 'Related User', person: true, lines: [{ f: 'Job Title', icon: 'briefcase' }, { f: 'Department', icon: 'layers' }, { f: 'Work Email', icon: 'mail' }, { f: 'Work Phone', icon: 'phone' }, { f: 'Manager', icon: 'user' }] },
  search: { fields: ['Employee Name|Employee', 'Department', 'Manager', 'Job Position', 'Work Email'], filters: [{ label: 'On Time Off', domain: [['Presence', '=', 'On Time Off']] }, { label: 'At Office', domain: [['Presence', '=', 'At Office']] }, { label: 'At Home', domain: [['Presence', '=', 'At Home']] }], groupBy: ['Manager', 'Department', 'Job Position', 'Presence', 'Work Location', 'Company'] },
  form: publicForm, empty: { title: 'No employee yet', help: 'Your colleagues appear here with their department, job and how to reach them.' },
};
// a job position, in Employees and in Recruitment
export const jobForm = {
  title: 'Job Position', tags: 'Tags', ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }],
  stats: [{ label: 'Applications', icon: 'user', relation: 'Applications', to: 'recruitment.applications', domain: [['Active', '=', true]], asList: true }, { label: 'Employees', icon: 'users', relation: 'Employees', count: 'Current Number of Employees', to: 'employees.directory', domain: [['Active', '=', true]], asList: true }, { label: 'Trackers', icon: 'target', relation: 'Recruitment Sources', to: 'recruitment.trackers', asList: true }],
  groups: [{ title: 'Recruitment', fields: ['Department', 'Job Location', 'Company', 'Employment Type', 'Target', 'Recruiter', 'Interviewers'] }, { title: 'Offer', fields: ['Expected Degree', { f: 'Minimum Salary', widget: 'money' }, { f: 'Maximum Salary', widget: 'money' }, 'Scheduled Pay', 'Current Number of Employees|Employees', 'Total Forecasted Employees|Forecasted', 'Hired|Hired so far'] }],
  tabs: [{ label: 'Job Summary', html: 'Job Description', blank: 'Describe the job and what you offer...' }, { label: 'Requirements', text: 'Requirements', blank: 'What must a candidate bring along?' }],
};
