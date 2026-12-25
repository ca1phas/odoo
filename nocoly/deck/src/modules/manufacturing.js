// Manufacturing: the overview by work centre, manufacturing orders, work orders, unbuild orders, bills of materials, work centres, reports.
// Only configuration; names as they stand in the app. The overview itself is dash/manufacturing.js. Scrap and lots are Inventory's own pages, as in Odoo.
import { products, variants } from './shared/products.js';

const STATE = { Draft: 'muted', Confirmed: 'info', 'In Progress': 'warning', 'To Close': 'success', Done: 'success', Cancelled: 'danger' };
const READY = { Ready: 'success', Waiting: 'danger', 'Waiting Another Operation': 'warning' }; const WORK = { 'Waiting Another Operation': 'warning', 'Waiting Components': 'warning', Ready: 'muted', 'In Progress': 'info', Finished: 'success', Cancelled: 'danger' };
const MOVE = { Draft: 'muted', 'Waiting Another Operation': 'warning', Waiting: 'warning', 'Partially Available': 'warning', Ready: 'info', Done: 'success', Cancelled: 'danger' };
const going = [['State', 'in', ['Confirmed', 'In Progress', 'To Close']]]; const undone = [['State', 'in', ['Draft', 'Confirmed', 'In Progress', 'To Close']]]; const over = [['State', 'in', ['Done', 'Cancelled']]]; const waits = ['Waiting Another Operation', 'Waiting Components'];

export const ORDERS = { // the overview counts with the same ones
  'To Do': undone, Draft: [['State', '=', 'Draft']], Confirmed: [['State', '=', 'Confirmed']], 'In Progress': [['State', '=', 'In Progress']], 'To Close': [['State', '=', 'To Close']],
  'MO Pending': [...going, ['MO Readiness', 'in', ['Waiting', 'Waiting Another Operation']]], Late: [['State', '=', 'Confirmed'], ['Start', '<', 'today']],
};
export const JOBS = { Open: [['Status', 'in', [...waits, 'Ready', 'In Progress']]], 'To Do': [['Status', '=', 'Ready']], Blocked: [['Status', 'in', waits]], 'In Progress': [['Status', '=', 'In Progress']], NotStarted: [['Status', 'in', [...waits, 'Ready']]] };
const F = (label, domain) => ({ label, domain: domain || ORDERS[label] }); const J = (label, domain) => ({ label, domain: domain || JOBS[label] });

const order = {
  ws: 'Manufacturing Orders', views: ['list', 'kanban', 'calendar', 'pivot', 'graph'], sort: ['-Start', '-Reference'], badge: { State: STATE, 'MO Readiness': READY }, measures: ['Quantity To Produce|Quantity', 'Quantity Producing|Quantity Produced'],
  list: {
    columns: ['Reference', { f: 'Start', widget: 'remaining', optional: 'show', plain: over }, { f: 'End', optional: 'hide' }, { f: 'Deadline', widget: 'remaining', optional: 'hide', if: undone }, { f: 'Product', optional: 'show' }, { f: 'Bill of Material', optional: 'hide' }, { f: 'Source', optional: 'show' }, { f: 'Sales Order', optional: 'hide' }, { f: 'Responsible', optional: 'hide' }, { f: 'Operation Type', optional: 'hide' }, { f: 'MO Readiness', optional: 'show', if: going }, { f: 'Quantity To Produce|Quantity', optional: 'show', width: 100 }, { f: 'Quantity Producing|Produced', optional: 'hide', width: 100 }, { f: 'Unit', optional: 'show', width: 90 }, { f: 'State', optional: 'show' }],
    sums: ['Quantity To Produce', 'Quantity Producing'], tones: [{ when: [['State', '=', 'Draft']], tone: 'info' }, { when: [['State', '=', 'Cancelled']], tone: 'muted' }],
  },
  kanban: { groupBy: 'State', onlyUsed: true, title: 'Product', lines: [{ f: 'Quantity To Produce|Quantity', showLabel: true }, 'Reference', { f: 'Start', widget: 'remaining', icon: 'clock', plain: over }, { f: 'MO Readiness', if: going }], avatar: 'Responsible', drag: false, quickCreate: false },
  calendar: { start: 'Start', stop: 'End', title: 'Product', color: 'State', lines: ['Reference', { f: 'Quantity To Produce|Quantity' }, 'Responsible', 'State'] },
  graph: { type: 'bar', groupBy: ['Start:month|Date', 'State'], measure: 'Quantity To Produce' }, pivot: { rows: ['Start:month|Date'], cols: ['State'], measures: ['Quantity To Produce', '#'] },
  search: {
    fields: ['Reference|Manufacturing Order', 'Product', 'Components|Component', 'Work Orders|Work Order', 'Source', 'Operation Type'],
    filters: [F('To Do'), F('Done', [['State', '=', 'Done']]), F('Cancelled', [['State', '=', 'Cancelled']]), '-', F('Draft'), F('Confirmed'), F('In Progress'), F('To Close'), '-', F('MO Pending'), F('MO Ready', [...going, ['MO Readiness', '=', 'Ready']]), '-', F('Late'), F('Delayed Productions', [...undone, ['Deadline', '<', 'today']]), '-', F('My MOs', [['Responsible', '=', 'me']]), '-', F('Backorders', [['Backorder of', 'set']]), '-', { label: 'Date', date: 'Start' }],
    groupBy: ['Product', 'State|Status', 'MO Readiness|Material Availability', 'Start|Date', 'Responsible', 'Bill of Material', 'Operation Type'], default: ['To Do'],
  },
  form: {
    title: 'Reference', status: { field: 'State', steps: ['Draft', 'Confirmed', 'In Progress', 'To Close', 'Done'] }, buttons: { primary: ['Confirm', 'Produce All', 'Produce', 'Check availability'], more: ['Change Quantity', 'Print Labels'], hide: ['ZZ obsolete – Print Labels'] },
    stats: [
      { label: 'Child MO', icon: 'wrench', ws: 'Manufacturing Orders', where: [['Made For', '=', '$id']], to: 'manufacturing.orders', if: [['Has Sub-Assemblies', '=', true]] }, { label: 'Source MO', icon: 'wrench', relation: 'Made For', to: 'manufacturing.orders' }, { label: 'Backorder of', icon: 'layers', relation: 'Backorder of', to: 'manufacturing.orders' }, { label: 'Sale', icon: 'dollar', relation: 'Sales Order', to: 'sales.orders' },
      { label: 'Components Transfer', icon: 'truck', relation: 'Components Transfer', to: 'inventory.transfers' }, { label: 'Finished Transfer', icon: 'truck', relation: 'Finished Products Transfer', to: 'inventory.transfers' }, { label: 'By-Products Transfer', icon: 'truck', relation: 'By-Products Transfer', to: 'inventory.transfers' },
      { label: 'Product Moves', icon: 'swap', ws: 'Stock Moves', where: [{ or: [['Production Order for components', '=', '$id'], ['Production Order for finished products', '=', '$id']] }], to: 'inventory.movesAnalysis', if: [['State', 'in', ['In Progress', 'To Close', 'Done']]] }, { label: 'Unbuilds', icon: 'layers', ws: 'Unbuild Orders', where: [['Manufacturing Order', '=', '$id']], to: 'manufacturing.unbuild', if: [['State', '=', 'Done']] }, { label: 'Labels', icon: 'tag', relation: 'Labels' }],
    highlights: [{ f: 'Quantity Producing|Produced' }, { f: 'Quantity To Produce|To Produce', before: '/ ' }, { f: 'Unit' }],
    groups: [
      ['Product', { f: 'Bill of Material' }, { f: 'Reordering Rule', if: [['Reordering Rule', 'set']] }],
      [{ f: 'Start|Scheduled Date', if: [['State', 'in', ['Draft', 'Confirmed']]] }, { f: 'Start|Start Date', if: [['State', 'not in', ['Draft', 'Confirmed']]] }, { f: 'End|End Date', if: [['State', '=', 'Done']] }, { f: 'Deadline', if: [['Deadline', 'set']] }, { f: 'MO Readiness|Component Status', if: going }, 'Responsible']],
    tabs: [
      { label: 'Components', list: 'Components', sort: 'Sequence', columns: ['Product', 'To Consume', 'Quantity', 'Unit', { f: 'Status', badge: MOVE }], empty: 'No component yet. Choose a bill of materials, or press Edit to add one.' },
      { label: 'Work Orders', list: 'Work Orders', sort: 'Sequence', columns: ['Work Order|Operation', 'Work Center', 'Quantity', 'Expected Duration|Expected (min)', 'Real Duration|Real (min)', { f: 'Status', badge: WORK }], sums: ['Expected Duration', 'Real Duration'], empty: 'No work order. They come from the operations of the bill of materials when the order is confirmed.' },
      { label: 'By-Products', list: 'Finished Products', count: false, domain: [['Product', '!=', '$Product']], columns: ['Product', 'Demand|To Produce', 'Quantity|Produced', 'Unit', 'Transfer', { f: 'Status', badge: MOVE }], empty: 'No by-product. They stand here once the order is confirmed.' },
      { label: 'Miscellaneous', groups: [['Operation Type', 'Components Location', 'Finished Products Location', { f: 'Production Location', if: [['Production Location', 'set']] }], ['Source', { f: 'Sales Order', if: [['Sales Order', 'set']] }, { f: 'Made For', if: [['Made For', 'set']] }, { f: 'Backorder of', if: [['Backorder of', 'set']] }]] }],
  },
  empty: { title: "No manufacturing order found. Let's create one.", help: 'Use Manufacturing Orders (MO) to build finished products while consuming components: i.e. 1 Table = 4 Table Legs + 1 Table Top' },
};
const job = {
  ws: 'Work Orders', views: ['list', 'kanban', 'calendar', 'pivot', 'graph'], sort: ['-Manufacturing Order', 'Sequence'], badge: { Status: WORK }, measures: ['Expected Duration|Expected Duration (minutes)', 'Real Duration|Real Duration (minutes)', 'Quantity'],
  list: {
    columns: [{ f: 'Work Order|Operation', width: 230 }, 'Work Center', { f: 'Manufacturing Order', optional: 'show', width: 160 }, { f: 'Product', optional: 'show' }, { f: 'Quantity', optional: 'show', width: 90 }, { f: 'Start', optional: 'hide' }, { f: 'End', optional: 'hide' }, { f: 'Expected Duration|Expected (min)', width: 124 }, { f: 'Real Duration|Real (min)', width: 100 }, 'Status'], sums: ['Expected Duration', 'Real Duration'],
    buttons: [{ name: 'Start', if: JOBS['To Do'] }, { name: 'Pause', if: JOBS['In Progress'] }, { name: 'Done', if: JOBS['In Progress'] }], tones: [{ when: [['Status', '=', 'Cancelled']], tone: 'muted' }],
  },
  kanban: { groupBy: 'Work Center', title: 'Manufacturing Order', lines: ['Work Order', { f: 'Product' }, { f: 'Quantity', showLabel: true }, { f: 'Expected Duration|Expected (min)', showLabel: true, icon: 'clock' }, { f: 'Start', if: [['Start', 'set']] }], badge: 'Status', avatar: 'Started By', drag: false, quickCreate: false },
  calendar: { start: 'Start', stop: 'End', title: 'Work Order', color: 'Work Center', lines: ['Work Center', 'Manufacturing Order', 'Product', 'Status'] },
  graph: { type: 'bar', groupBy: ['Work Center', 'Status'], measure: 'Expected Duration' }, pivot: { rows: ['Work Center'], cols: ['Status'], measures: ['Expected Duration', 'Real Duration'] },
  search: {
    fields: ['Work Order', 'Work Center', 'Manufacturing Order', 'Product'], filters: [J('In Progress'), J('To Do'), J('Blocked'), J('Finished', [['Status', '=', 'Finished']]), J('Cancelled', [['Status', '=', 'Cancelled']]), '-', J('My Work Orders', [['Started By', '=', 'me']]), '-', { label: 'Start Date', date: 'Start' }],
    groupBy: ['Work Center', 'Manufacturing Order', 'Status', 'Product', 'Operation', 'Start|Date'], default: ['In Progress', 'To Do', 'Blocked'],
  },
  form: {
    title: 'Work Order', over: ['Manufacturing Order'], status: { field: 'Status', steps: ['Waiting Components', 'Ready', 'In Progress', 'Finished'] }, buttons: { primary: ['Start', 'Done', 'Pause'] },
    groups: [['Work Center', 'Operation', 'Manufacturing Order'], ['Product', 'Quantity'], [{ f: 'Start|Start Date', if: [['Start', 'set']] }, { f: 'End|End Date', if: [['End', 'set']] }, { f: 'Working Since', if: [['Working Since', 'set']] }, { f: 'Started By', if: [['Started By', 'set']] }], ['Expected Duration|Expected (min)', 'Real Duration|Real (min)']],
    tabs: [{ label: 'Time Tracking', list: 'Time', sort: 'Start Date', columns: ['User', 'Duration|Duration (min)', 'Start Date', 'End Date', 'Loss Reason|Productivity'], sums: ['Duration'], empty: 'Nobody has worked on it yet. Press Start.' }],
  },
  empty: { title: 'No work orders to do!', help: 'Work orders are operations to do as part of a manufacturing order. Operations are defined in the bill of materials or added in the manufacturing order directly.' },
};
const time = { // minutes worked, slowed down or blocked
  ws: 'Work Center Time', views: ['graph', 'pivot', 'list'], sort: '-Start Date', create: false, measures: ['Duration|Duration (minutes)'], badge: { Effectiveness: { Productive: 'success', Performance: 'warning', Availability: 'danger', Quality: 'info' } },
  list: { columns: ['Start Date', 'End Date', 'Work Center', { f: 'Work Order', optional: 'show' }, { f: 'Manufacturing Order', optional: 'hide' }, 'User', 'Loss Reason', { f: 'Effectiveness', widget: 'badge', optional: 'show' }, { f: 'Description', optional: 'hide' }, 'Duration|Duration (minutes)'], sums: ['Duration'] },
  graph: { type: 'bar', groupBy: ['Work Center', 'Loss Reason'], measure: 'Duration' }, pivot: { rows: ['Start Date:day|Date'], cols: ['Effectiveness'], measures: ['Duration'] },
  search: { fields: ['Work Center', 'Loss Reason', 'Work Order', 'User'], filters: [J('Availability Losses', [['Effectiveness', '=', 'Availability']]), J('Performance Losses', [['Effectiveness', '=', 'Performance']]), J('Quality Losses', [['Effectiveness', '=', 'Quality']]), J('Fully Productive', [['Effectiveness', '=', 'Productive']]), '-', J('Running', [['End Date', 'not set']]), '-', { label: 'Date', date: 'Start Date' }], groupBy: ['User', 'Work Center|Workcenter', 'Loss Reason', 'Effectiveness', 'Start Date|Date'] },
  form: { chatter: false, title: 'Work Center', groups: [['Manufacturing Order', 'Work Order', 'Work Center', 'Loss Reason', 'Effectiveness'], ['Start Date', 'End Date', 'Duration|Duration (min)', 'User', { f: 'Description', if: [['Description', 'set']] }]] },
  empty: { title: 'Overall Equipment Effectiveness: no working or blocked time', help: 'Time is written here when somebody starts, pauses or finishes a work order, or blocks a work center.' },
};

export default {
  key: 'manufacturing', name: 'Manufacturing', color: '#3F7F5F', home: 'overview',
  menus: [
    { label: 'Overview', action: 'overview' },
    { label: 'Operations', items: ['orders', 'workOrders', 'unbuild', 'inventory.scrap'] },
    { label: 'Products', items: ['products', 'variants', 'boms', 'inventory.lots'] },
    { label: 'Reporting', items: ['production', 'workOrdersAnalysis', 'oee'] },
    { label: 'Configuration', items: ['workCenters', 'operations', 'workCenterTags', 'losses'] },
  ],
  actions: {
    overview: { dash: 'manufacturingOverview', title: 'Work Centers Overview', menu: 'Overview', search: { fields: ['Work Center', 'Code', 'Tags|Tag'] } },
    orders: { ...order, title: 'Manufacturing Orders' },
    workOrders: { ...job, title: 'Work Orders' },
    unbuild: {
      title: 'Unbuild Orders', ws: 'Unbuild Orders', views: ['list', 'kanban'], sort: '-Reference', badge: { Status: { Draft: 'info', Done: 'success' } }, measures: ['Quantity'],
      list: { columns: [{ f: 'Reference', width: 120 }, 'Product', 'Bill of Material', { f: 'Manufacturing Order', width: 150 }, { f: 'Lot/Serial Number', optional: 'show' }, { f: 'Quantity', width: 90 }, { f: 'Unit', width: 90 }, { f: 'Source Location|Location', optional: 'show' }, { f: 'Destination Location', optional: 'hide' }, 'Status'] },
      kanban: { title: 'Reference', lines: ['Product', { f: 'Quantity', showLabel: true }, 'Manufacturing Order'], badge: 'Status', drag: false },
      search: { fields: ['Product', 'Manufacturing Order', 'Reference|Unbuild Order'], filters: [J('Draft', [['Status', '=', 'Draft']]), J('Done', [['Status', '=', 'Done']])], groupBy: ['Product', 'Manufacturing Order', 'Status'] },
      form: {
        title: 'Reference', status: { field: 'Status', steps: ['Draft', 'Done'] }, buttons: { primary: ['Unbuild'] }, stats: [{ label: 'Product Transfer', icon: 'truck', relation: 'Product Transfer', to: 'inventory.transfers' }, { label: 'Components Transfer', icon: 'truck', relation: 'Components Transfer', to: 'inventory.transfers' }],
        groups: [['Product', 'Bill of Material', 'Quantity', 'Unit'], ['Manufacturing Order', 'Source Location', 'Destination Location', { f: 'Lot/Serial Number', if: [['Lot/Serial Number', 'set']] }]],
      },
      empty: { title: 'No unbuild order found', help: 'An unbuild order is used to break down a finished product into its components.' },
    },
    components: { // a component opened from its order; not in the menu
      title: 'Components', ws: 'Manufacturing Components', sort: 'Sequence', create: false, badge: { Status: MOVE, 'State of the Order': STATE }, list: { columns: ['Product', 'Manufacturing Order', 'To Consume', 'Quantity', 'Unit', { f: 'Status', widget: 'badge' }] }, search: { fields: ['Product', 'Manufacturing Order'], groupBy: ['Product', 'Manufacturing Order', 'Status'] },
      form: { chatter: false, title: 'Product', over: ['Manufacturing Order'], groups: [['Product', 'To Consume', 'Quantity', 'Unit'], ['Manufacturing Order', { f: 'Status', widget: 'badge' }, 'Stock Move']] },
    },

    products: { ...products, title: 'Products', search: { ...products.search, default: ['Goods'] } },
    variants: { ...variants, title: 'Product Variants', views: ['kanban', 'list'], search: { ...variants.search, default: ['Goods'] } },
    boms: {
      title: 'Bills of Materials', ws: 'Bills of Materials', views: ['list', 'kanban'], active: 'Active', sort: ['Sequence', 'Bill of Materials'], measures: ['Quantity', 'Cost by the Bill'],
      list: { columns: ['Product', { f: 'Reference', optional: 'show' }, { f: 'BoM Type', widget: 'text', width: 190 }, { f: 'Product Variant', optional: 'hide' }, { f: 'Quantity', optional: 'show' }, { f: 'Unit', optional: 'show' }, { f: 'Cost by the Bill', optional: 'hide' }, { f: 'Worked Out On', optional: 'hide' }] },
      kanban: { title: 'Product', lines: ['Reference', { f: 'Quantity', showLabel: true }, 'Unit', { f: 'BoM Type', badge: { Kit: 'info' }, if: [['BoM Type', '=', 'Kit']] }] },
      search: { fields: ['Bill of Materials', 'Product', 'Components|Component'], filters: [J('Manufacturing', [['BoM Type', '=', 'Manufacture this product']]), J('Kit', [['BoM Type', '=', 'Kit']])], groupBy: ['Product', 'BoM Type', 'Unit'] },
      form: {
        title: 'Product', subtitle: ['Reference'], buttons: { primary: ['Overview'], more: ['Compute Cost from Bill'] }, ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }],
        stats: [{ label: 'Operations', icon: 'gear', relation: 'Operations', to: 'manufacturing.operations', asList: true }, { label: 'Cost by the Bill', icon: 'dollar', field: 'Cost by the Bill', if: [['Worked Out On', 'set']] }, { label: 'Manufacturing Orders', icon: 'wrench', ws: 'Manufacturing Orders', where: [['Bill of Material', '=', '$id']], to: 'manufacturing.orders', if: [['BoM Type', '!=', 'Kit']] }],
        banners: [{ when: [['BoM Type', '=', 'Kit']], tone: 'info', text: 'A BoM of type Kit is not produced with a manufacturing order. It is added as components of another product, or moved with a transfer, such as a receipt or a delivery.' }],
        groups: [['Product', { f: 'Product Variant', if: [['Product Variant', 'set']] }, 'Quantity', 'Unit'], ['Reference', { f: 'BoM Type', widget: 'text' }, { f: 'Extra Cost', if: [['Extra Cost', '>', 0]] }]],
        tabs: [
          { label: 'Components', list: 'Components', sort: 'Sequence', columns: ['Component', 'Quantity', 'Unit', 'Consumed in Operation'], empty: 'No component yet. Press Edit to add one.' },
          { label: 'Operations', list: 'Operations', sort: 'Sequence', columns: ['Operation', 'Work Center', 'Duration Computation', 'Duration|Duration (min)'], sums: ['Duration'], empty: 'No operations yet! With an operation, every manufacturing order gets a work order for it.' },
          { label: 'By-products', list: 'By-products', sort: 'Sequence', if: [['BoM Type', '!=', 'Kit']], columns: ['By-product', 'Quantity', 'Unit', { f: 'Cost Share (%)', widget: 'num' }, 'Produced in Operation'], empty: 'No by-product.' },
          { label: 'BoM Overview', list: 'Overview', count: false, sort: 'Sequence', columns: ['Name|Product', { f: 'Kind', widget: 'text' }, 'Quantity', 'Unit', { f: 'Availability', widget: 'text' }, 'Free to Use', 'On Hand', 'Cost|BoM Cost', 'Cost of the Product|Product Cost'], empty: 'Press Overview to work out the costs, the stock and what can be made now.', groups: [[{ f: 'Overview For', if: [['Worked Out On', 'set']] }, { f: 'Cost by the Bill', if: [['Worked Out On', 'set']] }], [{ f: 'Worked Out On', if: [['Worked Out On', 'set']] }, { f: 'Result', if: [['Result', 'set']] }]] }],
      },
      empty: { title: "No bill of materials found. Let's create one!", help: 'Bills of materials allow you to define the list of required raw materials used to make a finished product; through a manufacturing order or a pack of products.' },
    },

    production: {
      ...order, title: 'Production Analysis', views: ['pivot', 'graph', 'list'], domain: [['State', '=', 'Done']], create: false, sort: '-End', measures: ['Quantity Producing|Quantity Produced'],
      list: { columns: [{ f: 'Reference', width: 132 }, 'End|End Date', 'Product', { f: 'Bill of Material', optional: 'show' }, { f: 'Responsible', optional: 'show' }, 'Quantity Producing|Produced', { f: 'Unit', width: 90 }], sums: ['Quantity Producing'] },
      pivot: { rows: ['Product'], cols: ['End:month|End Date'], measures: ['Quantity Producing', '#'] }, graph: { type: 'bar', groupBy: ['Product'], measure: 'Quantity Producing', order: 'desc' },
      search: { fields: order.search.fields, filters: [F('My MOs', [['Responsible', '=', 'me']]), F('Backorders', [['Backorder of', 'set']]), '-', { label: 'End Date', date: 'End' }], groupBy: ['Product', 'End|End Date', 'Responsible', 'Bill of Material', 'Operation Type'] },
      empty: { title: 'No data yet!', help: 'Finished manufacturing orders stand here with what they produced.' },
    },
    workOrdersAnalysis: { ...job, title: 'Work Orders Analysis', menu: 'Work Orders', views: ['graph', 'pivot', 'list'], create: false, list: { ...job.list, buttons: undefined }, search: { ...job.search, default: ['To Do', 'Blocked', 'In Progress'] } },
    oee: { ...time, title: 'Overall Equipment Effectiveness' },

    workCenters: {
      title: 'Work Centers', ws: 'Work Centers', views: ['list', 'kanban'], active: 'Active', sort: 'Work Center', badge: { Status: { Normal: 'muted', 'In Progress': 'success', Blocked: 'danger' } },
      list: { columns: ['Work Center', 'Code', { f: 'Tags', optional: 'show' }, { f: 'Productive Time (hours)|Productive Time', optional: 'hide' }, { f: 'Cost per hour', optional: 'show' }, { f: 'Time Efficiency', optional: 'show' }, { f: 'OEE Target', optional: 'show' }, { f: 'OEE (%)', optional: 'hide' }, { f: 'Setup Time', optional: 'hide' }, { f: 'Cleanup Time', optional: 'hide' }, { f: 'Status', optional: 'show' }], tones: [{ when: [['Status', '=', 'Blocked']], tone: 'danger' }] },
      kanban: { title: 'Work Center', lines: ['Code', 'Status'], tags: 'Tags' }, search: { fields: ['Work Center', 'Code', 'Tags|Tag'] },
      form: {
        title: 'Work Center', buttons: { primary: ['Unblock', 'Block'] }, ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }, { label: 'Blocked', tone: 'danger', when: [['Status', '=', 'Blocked']] }],
        stats: [
          { label: 'Operations', icon: 'gear', relation: 'Operations', to: 'manufacturing.operations', asList: true }, { label: 'OEE (%)', icon: 'pie', field: 'OEE (%)', relation: 'Time', asList: true, to: 'manufacturing.oee', always: true }, { label: 'Lost (hours)', icon: 'bar', field: 'Lost Time (hours)', relation: 'Time', asList: true, domain: [['Effectiveness', '!=', 'Productive']], to: 'manufacturing.oee', always: true },
          { label: 'Load', icon: 'bar', ws: 'Work Orders', where: [['Work Center', '=', '$id'], ...JOBS.Open], to: 'manufacturing.workOrders' }, { label: 'Performance (%)', icon: 'trend', field: 'Performance (%)', ws: 'Work Orders', where: [['Work Center', '=', '$id'], ['Status', '=', 'Finished']], to: 'manufacturing.workOrdersAnalysis', always: true }],
        groups: [['Code', { f: 'Tags', widget: 'links' }], ['Status']],
        tabs: [
          { label: 'General Information', groups: [{ title: 'Production Information', fields: ['Time Efficiency|Time Efficiency (%)', 'OEE Target|OEE Target (%)', 'Setup Time|Setup Time (min)', 'Cleanup Time|Cleanup Time (min)'] }, { title: 'Costing Information', fields: ['Cost per hour', 'Expense Account'] }], html: 'Description', blank: 'Description of the work center...' },
          { label: 'Product Capacities', list: 'Product Capacities', columns: ['Product', 'Capacity', 'Unit', 'Setup Time', 'Cleanup Time'], empty: 'One at a time, for all products.' }],
      },
      empty: { title: 'Create a new work center', help: 'Manufacturing operations are processed at Work Centers. A Work Center can be composed of workers and/or machines, they are used for costing, scheduling, capacity planning, etc.' },
    },
    operations: {
      title: 'Operations', ws: 'Operations', views: ['list', 'kanban'], active: 'Active', sort: ['Bill of Materials', 'Sequence'], measures: ['Duration'], list: { columns: ['Operation', 'Bill of Materials', 'Work Center', { f: 'Duration Computation', optional: 'hide' }, { f: 'Cost based on', optional: 'hide' }, 'Duration|Duration (minutes)'] }, kanban: { title: 'Operation', lines: ['Bill of Materials', 'Work Center', { f: 'Duration|Duration (min)', showLabel: true }] },
      search: { fields: ['Operation', 'Bill of Materials', 'Work Center'], groupBy: ['Bill of Materials|Bill of Material', 'Work Center|Workcenter'] },
      form: { title: 'Operation', ribbons: [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }], groups: [['Bill of Materials', 'Work Center', 'Cost based on'], ['Duration Computation', { f: 'Manual Duration|Default Duration (min)' }, { f: 'Based on|Based on the last work orders', if: [['Duration Computation', '=', 'Computed']] }, { f: 'Duration|Duration (min)', if: [['Duration Computation', '=', 'Computed']] }]], tabs: [{ label: 'Description', html: 'Description', blank: 'How the work is done...' }] },
      empty: { title: 'No Operations Yet!', help: 'Each operation defined on your bill of material becomes a work order of the manufacturing order.' },
    },
    workCenterTags: { title: 'Work Center Tags', ws: 'Work Center Tags', sort: 'Tag Name', list: { columns: ['Tag Name'] }, open: 'window' },
    losses: { title: 'Productivity Losses', ws: 'Productivity Losses', sort: ['Sequence', 'Blocking Reason'], list: { columns: ['Blocking Reason', { f: 'Category', widget: 'text' }, 'Is a Blocking Reason'] }, search: { fields: ['Blocking Reason'], groupBy: ['Category'] }, open: 'window' },
  },
};
