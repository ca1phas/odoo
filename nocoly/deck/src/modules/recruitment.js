// Recruitment: job positions with their applicants, talent pools, analysis. Only configuration; names as they stand in the app.
import { colleagues, jobForm } from './shared/people.js';

const KANBAN = { 'In Progress': 'muted', 'Ready for Next Stage': 'success', Waiting: 'info', Blocked: 'danger' }; const STATUS = { Ongoing: 'info', Hired: 'success', Refused: 'danger', Archived: 'muted' };
const NAME = "Applicant's Name"; const set = (f, label) => ({ f, ...(label ? { label } : {}), if: [[f, 'set']] });
// the stages offered: the general ones and those of the applicant's own job
const STAGES = { sort: 'Sequence', fold: 'Folded in Kanban', domain: [{ or: [['Job Specific', 'not set'], ['Job Specific', '=', '$Job Position']] }] };
const applicant = {
  ws: 'Applicants', active: 'Active', sort: ['-Evaluation', '-Creation Time'], domain: [['Talent Pools', 'not set']], views: ['kanban', 'list', 'calendar', 'pivot', 'graph'], badge: { 'Kanban State': KANBAN, 'Application Status': STATUS }, measures: [{ f: 'Days to Close', avg: true, label: 'Average Days to Close' }],
  list: {
    columns: [`${NAME}|Name`, { f: 'Creation Time', label: 'Applied on', widget: 'date', width: 122, optional: 'show' }, { f: 'Email', optional: 'hide' }, { f: 'Phone', optional: 'hide' }, { f: 'Job Position', optional: 'show' }, { f: 'Stage', optional: 'show' }, { f: 'Evaluation', optional: 'show' }, { f: 'Tags', optional: 'hide' }, { f: 'Recruiter', optional: 'show' }, '@activity', { f: 'Application Status', optional: 'show' }, { f: 'Kanban State', optional: 'hide' }, { f: 'Refuse Reason', optional: 'hide' }, { f: 'Availability', optional: 'hide' }, { f: 'Medium', optional: 'hide' }, { f: 'Source', optional: 'hide' }, { f: 'Department', optional: 'hide' }],
    tones: [{ when: [['Application Status', '=', 'Refused']], tone: 'danger' }, { when: [['Active', '=', false]], tone: 'muted' }],
  },
  kanban: {
    groupBy: 'Stage', columns: STAGES, drag: true, title: NAME, tags: 'Tags', stars: 'Evaluation', activity: true, avatar: 'Recruiter',
    lines: ['Job Position', { f: 'Next Interview', icon: 'calendar' }, { f: 'Kanban State', if: [['Kanban State', 'in', ['Ready for Next Stage', 'Waiting', 'Blocked']]] }],
    ribbons: [{ label: 'Hired', tone: 'success', when: [['Application Status', '=', 'Hired']] }, { label: 'Refused', tone: 'danger', when: [['Application Status', '=', 'Refused']] }, { label: 'Archived', tone: 'warning', when: [['Active', '=', false]] }],
  },
  calendar: { start: 'Next Interview', title: NAME, color: 'Recruiter', lines: ['Job Position', 'Stage', 'Recruiter', 'Interviewers'] },
  pivot: { rows: ['Job Position'], cols: ['Stage'], measures: ['#'] }, graph: { type: 'bar', groupBy: ['Job Position', 'Stage'], measure: '#', stacked: true },
  search: {
    fields: [`${NAME}|Applicant`, 'Email', 'Job Position', 'Department', 'Recruiter', 'Stage', 'Tags', 'Refuse Reason'],
    filters: [
      { label: 'My Applications', domain: [['Recruiter', '=', 'me']] }, { label: 'Unassigned', domain: [['Recruiter', 'not set']] }, '-', { label: 'In Progress', domain: [['Application Status', '=', 'Ongoing']] }, { label: 'Hired', domain: [['Application Status', '=', 'Hired']] }, '-',
      { label: 'Ready for Next Stage', domain: [['Kanban State', '=', 'Ready for Next Stage']] }, { label: 'Waiting', domain: [['Kanban State', '=', 'Waiting']] }, { label: 'Blocked', domain: [['Kanban State', '=', 'Blocked']] }, '-', { label: 'Directly Available', domain: [{ or: [['Availability', 'not set'], ['Availability', '<=', 'today']] }] }, '-',
      { label: 'Creation Date', date: 'Creation Time' }, { label: 'Last Stage Update', date: 'Last Stage Update' }, '-', { label: 'Archived', domain: [['Active', '=', false], ['Refuse Reason', 'not set']] }, { label: 'Refused', domain: [['Active', '=', false], ['Refuse Reason', 'set']] }],
    groupBy: ['Job Position|Job', 'Stage', 'Recruiter|Responsible', 'Creation Time|Creation Date', 'Hire Date|Hiring Date', 'Last Stage Update', 'Refuse Reason', 'Source', 'Medium', 'Department', 'Company'],
  },
  form: {
    title: NAME, stars: 'Evaluation', tags: 'Tags', over: ['Job Position'],
    status: { field: 'Stage', columns: STAGES, click: true },
    buttons: { primary: ['Create Employee', 'Restore', 'Meeting', 'Refuse'], more: ['Add to Pool', 'Apply to Jobs', 'Schedule Activity'] },
    ribbons: [{ label: 'Hired', tone: 'success', when: [['Application Status', '=', 'Hired']] }, { label: 'Refused', tone: 'danger', when: [['Application Status', '=', 'Refused']] }, { label: 'Archived', tone: 'warning', when: [['Active', '=', false]] }],
    banners: [{ when: [['Refuse Reason', 'set']], field: 'Refuse Reason', text: 'Refused:', tone: 'danger' }],
    stats: [{ label: 'Employee', icon: 'user', relation: 'Employee', to: 'employees.directory' }, { label: 'Talent', icon: 'star', relation: 'Talent', to: 'recruitment.talents' }, { label: 'Applications', icon: 'file', relation: 'Applications', to: 'recruitment.applications', asList: true }],
    groups: [['Email', 'Phone', 'LinkedIn Profile', 'Degree', 'Recruiter', 'Interviewers'], ['Job Position', 'Department', { f: 'Kanban State' }, { f: 'Next Interview' }, set('Talent Pools'), set('Hire Date')]],
    tabs: [
      { label: 'Notes', html: 'Notes', blank: 'Write your notes here...' },
      { label: 'Details', groups: [
        { title: 'Job', fields: ['Job Position', 'Department', 'Company'] }, { title: 'Contract', fields: [{ f: 'Expected', label: 'Expected Salary' }, { f: 'Proposed', label: 'Proposed Salary' }, 'Availability'] },
        { title: 'Sourcing', fields: ['Source', 'Medium'] }, { title: 'Dates', fields: ['Creation Time|Applied on', 'Assigned', 'Last Stage Update', set('Hire Date'), set('Refuse Date'), set('Days to Close')] }] },
      { label: 'Resume & Files', groups: [['CV and Attachments']] }],
  },
  empty: { title: 'No applications yet', help: 'Let people apply by email, through your job boards, or press New to add one yourself.' },
};
const talent = {
  ...applicant, title: 'Talents', domain: [['Talent Pools', 'set']], sort: NAME, views: ['kanban', 'list'], create: false,
  kanban: { title: NAME, tags: 'Tags', stars: 'Evaluation', activity: true, avatar: 'Recruiter', lines: [{ f: 'Email', icon: 'mail' }, { f: 'Phone', icon: 'phone' }, { f: 'Availability', label: 'Available', showLabel: true }] },
  list: { columns: [`${NAME}|Name`, 'Talent Pools', { f: 'Tags', optional: 'show' }, { f: 'Email', optional: 'show' }, { f: 'Phone', optional: 'show' }, { f: 'Evaluation', optional: 'show' }, { f: 'Availability', optional: 'show' }] },
  search: { ...applicant.search, filters: [{ label: 'Directly Available', domain: [{ or: [['Availability', 'not set'], ['Availability', '<=', 'today']] }] }], groupBy: ['Talent Pools', 'Tags', 'Degree', 'Recruiter|Responsible'] }, empty: { title: 'No talent yet', help: 'Open an application and press Add to Pool to keep the person for a later job.' },
};
const job = {
  title: 'Job Positions', ws: 'Job Positions', active: 'Active', sort: ['Sequence', 'Job Position'], form: jobForm, measures: ['Target', 'New Applications', 'Open Applications', 'Application Count', 'Hired'],
  list: { columns: ['Job Position', { f: 'Department', optional: 'show' }, { f: 'Recruiter', optional: 'show' }, { f: 'Target', label: 'To Recruit' }, { f: 'New Applications', label: 'New', optional: 'show' }, { f: 'Open Applications', label: 'In Progress', optional: 'show' }, { f: 'Application Count', label: 'Applications', optional: 'show' }, { f: 'Hired', optional: 'show' }, { f: 'Employment Type', optional: 'hide' }, { f: 'Company', optional: 'hide' }], sums: ['Target', 'New Applications', 'Open Applications', 'Application Count', 'Hired'] },
  search: { fields: ['Job Position', 'Department', 'Recruiter'], filters: [{ label: 'My Job Positions', domain: [['Recruiter', '=', 'me']] }, { label: 'In Recruitment', domain: [['Target', '>', 0]] }], groupBy: ['Department', 'Recruiter', 'Employment Type', 'Company'] },
  empty: { title: 'Ready to recruit more efficiently?', help: 'Let\'s create a job position.' },
};
const plain = (title, ws, sort, columns, o) => ({ title, ws, sort, open: 'window', list: { columns }, ...o });

export default {
  key: 'recruitment', name: 'Recruitment', color: '#3C8DAD', home: 'jobs',
  menus: [
    { label: 'Applications', items: ['jobs', 'pools', 'applications'] },
    { label: 'Reporting', items: ['analysis'] },
    { label: 'Configuration', items: [{ label: 'Job Positions', items: ['jobList', 'stages', 'employees.employmentTypes', 'jobTags'] }, { label: 'UTMs', items: ['common.sources', 'common.mediums'] }, { label: 'Applications', items: ['degrees', 'refuseReasons', 'tags'] }, { label: 'Employees', items: ['employees.departments'] }, { label: 'Activities', items: ['common.activityTypes', 'common.activityPlans'] }, { label: 'Job Boards', items: ['jobBoards', 'trackers'] }] },
  ],
  actions: {
    jobs: { title: 'Job Positions', menu: 'By Job Positions', dash: 'jobCards' },
    applications: { ...applicant, title: 'All Applications' },
    pools: {
      title: 'Talent Pools', menu: 'By Talent Pools', ws: 'Talent Pools', active: 'Active', sort: 'Title', views: ['cards', 'list'], list: { columns: ['Title', 'Pool Manager', '# Talents|Talents', 'Tags', { f: 'Company', optional: 'show' }] },
      cards: { title: 'Title', avatar: 'Pool Manager', lines: ['Company', 'Tags'], button: { label: 'Talents', ws: 'Applicants', by: 'Talent Pools', domain: [['Active', '=', true]], to: 'recruitment.talents' }, counts: [{ label: 'Talents', main: true, ws: 'Applicants', by: 'Talent Pools', domain: [['Active', '=', true]], to: 'recruitment.talents' }, { label: 'Directly Available', ws: 'Applicants', by: 'Talent Pools', domain: [['Active', '=', true], { or: [['Availability', 'not set'], ['Availability', '<=', 'today']] }], to: 'recruitment.talents' }] },
      search: { fields: ['Title|Talent Pool', 'Pool Manager', 'Tags'], filters: [{ label: 'My Talent Pools', domain: [['Pool Manager', '=', 'me']] }], groupBy: ['Pool Manager', 'Company'] },
      form: { title: 'Title', tags: 'Tags', buttons: { primary: ['New Talent'] }, ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }], stats: [{ label: 'Talents', icon: 'users', relation: 'Talent', count: '# Talents', to: 'recruitment.talents', domain: [['Active', '=', true]], always: true, asList: true }], groups: [['Pool Manager'], ['Company']], tabs: [{ label: 'Description', html: 'Description', blank: 'What is this pool for?' }, { label: 'Talents', list: 'Talent', count: false, columns: [`${NAME}|Name`, 'Email', 'Phone', 'Evaluation', 'Availability'], domain: [['Active', '=', true]], sort: NAME, empty: 'Nobody is in this pool yet.' }] },
      empty: { title: 'No talent pool yet', help: 'Gather good candidates here for the jobs to come.' },
    },
    talents: talent,
    analysis: { ...applicant, title: 'Recruitment Analysis', active: undefined, domain: [['Talent Pools', 'not set']], create: false, views: ['graph', 'pivot', 'list'], graph: { type: 'bar', groupBy: ['Job Position', 'Application Status'], measure: '#', stacked: true, order: 'desc' }, pivot: { rows: ['Job Position'], cols: ['Application Status'], measures: ['#', 'Days to Close'] }, search: { ...applicant.search, groupBy: ['Job Position|Job', 'Application Status', ...applicant.search.groupBy.slice(1)] } },
    jobList: job,
    stages: plain('Stages', 'Recruitment Stages', 'Sequence', ['Stage Name', 'Job Specific', 'Folded in Kanban', 'Hired Stage', 'Requirements']),
    jobTags: plain('Job Tags', 'Job Tags', 'Tag Name', ['Tag Name']),
    degrees: plain('Degrees', 'Degrees', 'Sequence', ['Degree Name', 'Score']),
    refuseReasons: plain('Refuse Reasons', 'Refuse Reasons', 'Sequence', ['Description', 'Email Subject'], { active: 'Active' }),
    tags: plain('Tags', 'Applicant Tags', 'Tag Name', ['Tag Name']),
    jobBoards: plain('Job Boards', 'Job Boards', 'Name', ['Name', 'Email', 'Regex'], { menu: 'Emails' }),
    trackers: plain('Trackers', 'Recruitment Sources', 'Name', ['Name', 'Source', 'Job', 'Email'], { search: { fields: ['Name', 'Job', 'Source'], groupBy: ['Job', 'Source'] } }),
    employee: { ...colleagues, title: 'Employees' }, // a link to an employee opens the public form
  },
};
