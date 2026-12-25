// CRM: the pipeline and what belongs to it. Only configuration; names as they stand in the app.
import { contacts } from './shared/contacts.js';
import { activities } from './common.js';

// the stages offered, as in the app's own form: the general ones and those of the lead's own team
const STAGES = { sort: 'Sequence', fold: 'Folded in Pipeline', domain: [{ or: [['Sales Teams', 'not set'], ['Sales Teams', '=', '$Sales Team']] }] };
const lead = {
  ws: 'Leads', active: 'Active', sort: ['-Priority', '-Creation Time'],
  views: ['kanban', 'list', 'calendar', 'pivot', 'graph'],
  measures: ['Expected Revenue', 'Sum of Orders', { f: 'Probability', avg: true }],
  list: {
    columns: ['Opportunity', { f: 'Contact', label: 'Customer', optional: 'show' }, { f: 'Contact Name', optional: 'hide' }, { f: 'Email', optional: 'show' }, { f: 'Phone', optional: 'hide' }, { f: 'Salesperson', optional: 'show' }, { f: 'Sales Team', optional: 'hide' }, { f: 'Priority', optional: 'hide' }, '@activity', { f: 'Expected Closing', optional: 'show' }, 'Expected Revenue', { f: 'Probability', optional: 'hide' }, { f: 'Tags', optional: 'hide' }, { f: 'Stage', optional: 'show' }],
    sums: ['Expected Revenue'], tones: [{ when: [['Status', '=', 'Lost']], tone: 'muted' }],
  },
  kanban: {
    groupBy: 'Stage', columns: STAGES, title: 'Opportunity', amount: 'Expected Revenue', lines: ['Contact', { f: 'Company Name', optional: 'show' }], tags: 'Tags', stars: 'Priority', activity: true, avatar: 'Salesperson', drag: true,
    ribbons: [{ label: 'Lost', tone: 'danger', when: [['Status', '=', 'Lost']] }],
  },
  calendar: { start: 'Expected Closing', title: 'Opportunity', color: 'Salesperson', lines: ['Contact|Customer', 'Expected Revenue', 'Stage', 'Salesperson'] },
  graph: { type: 'bar', groupBy: ['Stage'], measure: 'Expected Revenue' },
  pivot: { rows: ['Creation Time:month|Created on'], cols: ['Stage'], measures: ['Expected Revenue'] },
  search: {
    fields: ['Opportunity', 'Contact|Customer', 'Tags|Tag', 'Salesperson', 'Sales Team', 'Stage', 'Email', 'Phone'],
    filters: [{ label: 'My Pipeline', domain: [['Salesperson', '=', 'me']] }, { label: 'Unassigned', domain: [['Salesperson', 'not set']] }, { label: 'Open Opportunities', domain: [['Status', '=', 'Open']] }, '-', { label: 'Creation Date', date: 'Creation Time' }, { label: 'Closed Date', date: 'Closed On' }, '-', { label: 'Won', domain: [['Status', '=', 'Won']] }, { label: 'Ongoing', domain: [['Status', '=', 'Open']] }, { label: 'Lost', domain: [['Status', '=', 'Lost'], ['Active', '=', false]] }, '-', { label: 'Overdue Opportunities', domain: [['Status', '=', 'Open'], ['Expected Closing', '<', 'today']] }],
    groupBy: ['Salesperson', 'Sales Team', 'Stage', 'Contact|Customer', 'Lost Reason', 'Campaign', 'Medium', 'Source', 'Creation Time|Creation Date', 'Expected Closing', 'Closed On|Closed Date'], default: ['My Pipeline'],
  },
  form: {
    title: 'Opportunity',
    status: { field: 'Stage', columns: STAGES, click: true },
    buttons: { primary: ['New Quotation', 'New Quotation…', 'Won', 'Lost', 'Restore'], more: ['Schedule Activity', 'Apply Activity Plan', 'Quotation'], hide: ['New', 'Qualified', 'Proposition', 'Won#2'] },
    ribbons: [{ label: 'Won', tone: 'success', when: [['Status', '=', 'Won']] }, { label: 'Lost', tone: 'danger', when: [['Status', '=', 'Lost']] }],
    stats: [
      { label: 'Quotations', icon: 'file', relation: 'Orders', count: 'Quotations', to: 'sales.quotations', domain: [['Status', 'in', ['Quotation', 'Quotation Sent']]], always: true },
      { label: 'Orders', icon: 'dollar', relation: 'Orders', field: 'Sum of Orders', to: 'sales.orders', domain: [['Status', '=', 'Sales Order']], always: true },
      { label: 'Similar Leads', icon: 'star', relation: 'Similar Leads', to: 'crm.pipeline' }],
    highlights: [{ f: 'Expected Revenue' }, { f: 'Probability', before: 'at', widget: 'percent' }],
    groups: [
      ['Contact|Customer', { f: 'Company Name', if: [['Contact', 'not set']] }, { f: 'Contact Name', if: [['Contact', 'not set']] }, 'Email', 'Phone', { f: 'Lost Reason', if: [['Status', '=', 'Lost']] }, { f: 'Closing Note', if: [['Status', '=', 'Lost']] }],
      ['Salesperson', { f: 'Expected Closing' }, 'Priority', 'Tags'],
    ],
    tabs: [
      { label: 'Notes', text: 'Notes', blank: 'Add a description...' },
      { label: 'Extra Info', groups: [{ title: 'Marketing', fields: ['Campaign', 'Medium', 'Source', 'Referred By'] }, { title: 'Tracking', fields: ['Sales Team', 'Closed On|Closed Date', 'Creation Time|Created on'] }] }],
  },
  empty: { title: 'Create a new opportunity', help: 'Press New to add one to your pipeline, and move it from stage to stage as you go.' },
};
const quotation = [['Status', 'in', ['Quotation', 'Quotation Sent']], ['Is Template', '=', false]];

export default {
  key: 'crm', name: 'CRM', color: '#1E9E95', home: 'pipeline',
  menus: [
    { label: 'Sales', items: ['pipeline', 'myActivities', 'myQuotations', 'teams', 'customers'] },
    { label: 'Reporting', items: ['forecast', 'pipelineAnalysis', 'activityAnalysis'] },
    { label: 'Configuration', items: ['common.salesTeams', { label: 'Activities', items: ['common.activityTypes', 'common.activityPlans'] }, { label: 'Pipeline', items: ['stages', 'common.tags', 'lostReasons', 'recurringPlans'] }, { label: 'Marketing', items: ['common.campaigns', 'common.mediums', 'common.sources'] }, { label: 'Import', items: ['common.importCheck'] }] },
  ],
  actions: {
    pipeline: { ...lead, title: 'Pipeline', menu: 'My Pipeline' },
    myActivities: { ...activities, title: 'My Activities', domain: [...activities.domain, ['Lead', 'set']], open: 'Lead', list: { ...activities.list, columns: [{ f: 'Due Date', widget: 'remaining' }, 'Activity Types|Activity', 'Summary', 'Lead|Opportunity', { f: 'Notes', optional: 'hide' }] }, empty: { title: 'Your activities are all done', help: 'Plan the next one from a card of your pipeline: press its clock.' } },
    myQuotations: {
      title: 'My Quotations', ws: 'Orders', domain: [...quotation, ['Salesperson', '=', 'me']], views: ['list', 'kanban'], sort: '-Quotation/Order Date', currency: 'Currency symbol', defaults: { Create: 'Create Quotation' },
      list: { columns: ['Number', 'Quotation/Order Date|Creation Date', 'Customer', '@activity', 'Opportunity', 'Total', 'Status'], sums: ['Total'], badge: { Status: { Quotation: 'info', 'Quotation Sent': 'primary' } } },
      kanban: { title: 'Customer', amount: 'Total', amountRight: true, lines: ['Number', { f: 'Quotation/Order Date', widget: 'date' }], badge: 'Status', activity: true },
      search: { fields: ['Number|Order', 'Customer'], filters: [{ label: 'Quotation Sent', domain: [['Status', '=', 'Quotation Sent']] }], groupBy: ['Customer', 'Quotation/Order Date|Order Date', 'Opportunity'] }, empty: 'No quotation is open',
    },
    teams: {
      title: 'Teams', ws: 'Sales Teams', views: ['cards', 'list'], sort: 'Sales Team', active: 'Active', list: { columns: ['Sales Team', 'Team Leader', 'Members', 'Invoicing Target'] },
      cards: {
        title: 'Sales Team', avatar: 'Team Leader', button: { label: 'Pipeline', ws: 'Leads', by: 'Sales Team', to: 'crm.pipeline', domain: [['Status', '=', 'Open']] },
        counts: [
          { label: 'Open Opportunities', ws: 'Leads', by: 'Sales Team', domain: [['Status', '=', 'Open'], ['Active', '=', true]], sum: 'Expected Revenue', to: 'crm.pipeline' },
          { label: 'Overdue Opportunities', ws: 'Leads', by: 'Sales Team', domain: [['Status', '=', 'Open'], ['Active', '=', true], ['Expected Closing', '<', 'today']], sum: 'Expected Revenue', to: 'crm.pipeline', tone: 'danger' },
          { label: 'Unassigned', ws: 'Leads', by: 'Sales Team', domain: [['Status', '=', 'Open'], ['Active', '=', true], ['Salesperson', 'not set']], to: 'crm.pipeline' },
          { label: 'Quotations', ws: 'Orders', by: 'Sales Teams', domain: quotation, sum: 'Total (MYR)', to: 'sales.quotations' }],
        chart: { label: 'New opportunities per week', ws: 'Leads', by: 'Sales Team', date: 'Creation Time', interval: 'week', measure: '#', type: 'line' },
      },
      search: { fields: ['Sales Team', 'Team Leader'] },
    },
    customers: { ...contacts, title: 'Customers' },
    forecast: { ...lead, title: 'Forecast', views: ['kanban', 'graph', 'pivot', 'list'], domain: [['Status', 'in', ['Open', 'Won']]], sort: 'Expected Closing', kanban: { ...lead.kanban, groupBy: 'Expected Closing:month', columns: undefined, drag: false, quickCreate: false }, graph: { type: 'line', groupBy: ['Expected Closing:month'], measure: 'Expected Revenue' }, pivot: { rows: ['Salesperson'], cols: ['Expected Closing:month'], measures: ['Expected Revenue'] }, search: { ...lead.search, filters: [{ label: 'Upcoming Closings', domain: [['Expected Closing', '>=', 'month']] }, '-', ...lead.search.filters], default: ['Upcoming Closings', 'My Pipeline'] } },
    pipelineAnalysis: { ...lead, title: 'Pipeline Analysis', menu: 'Pipeline', views: ['graph', 'pivot', 'list'], graph: { type: 'bar', groupBy: ['Creation Time:month|Created on', 'Stage'], measure: '#', stacked: true }, search: { ...lead.search, default: [] } },
    activityAnalysis: { ...activities, title: 'Activities Analysis', menu: 'Activities', domain: [['Lead', 'set']], open: 'Lead', views: ['graph', 'pivot', 'list'], sort: '-Due Date', graph: { type: 'bar', groupBy: ['Due Date:month', 'Activity Types'], measure: '#' }, list: { columns: ['Due Date', 'Activity Types|Activity', 'Summary', 'Lead|Opportunity', 'Assigned To ', 'Status'], badge: { Status: { Scheduled: 'info', Done: 'success', Cancelled: 'muted' } } }, search: { ...activities.search, filters: [{ label: 'My Activities', domain: [['Assigned To ', '=', 'me']] }, '-', { label: 'Done', domain: [['Status', '=', 'Done']] }, { label: 'Scheduled', domain: [['Status', '=', 'Scheduled']] }, '-', { label: 'Due Date', date: 'Due Date' }], groupBy: ['Activity Types', 'Assigned To |Assigned To', 'Status', 'Lead|Opportunity', 'Due Date'] } },
    stages: { title: 'Stages', ws: 'Stages', sort: 'Sequence', list: { columns: ['Stage Name', 'Is Won Stage?', 'Folded in Pipeline', 'Sales Teams', 'Days to rot'] }, open: 'window' },
    lostReasons: { title: 'Lost Reasons', ws: 'Lost Reasons', sort: 'Description', list: { columns: ['Description'] }, open: 'window' },
    recurringPlans: { title: 'Recurring Plans', ws: 'Recurring Plans', sort: '# Months', list: { columns: ['Plan Name', '# Months'] }, open: 'window' },
  },
};
