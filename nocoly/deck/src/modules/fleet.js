// Fleet: vehicles by state, contracts, services, odometers, drivers, costs. Only configuration; names as they stand in the app.
const F = (label, domain) => ({ label, domain }); const archived = [{ label: 'Archived', tone: 'danger', when: [['Active', '=', false]] }]; const year = new Date(Date.now() + 288e5).getUTCFullYear(); // the app's clock
const STATUS = { New: 'muted', Running: 'info', Expired: 'danger', Closed: 'muted', Done: 'success' }; const STAGE = { New: 'warning', Running: 'info', Done: 'success', Cancelled: 'muted' };
const overdue = [['Has Contracts Overdue', '=', true]]; const due = [['Has Contracts to renew', '=', true], ['Has Contracts Overdue', '=', false]]; const live = [['Status', 'in', ['New', 'Running', 'Expired']]];
const odometer = { f: 'Odometer Value', widget: 'num' }; // by its name the engine takes it for money
const car = [['Vehicle Type', '=', 'Car']]; const bike = [['Vehicle Type', '=', 'Bike']]; const stages = { sort: 'Sequence', fold: 'Folded in Kanban' };

const model = [ // of a vehicle and of a model
  { title: 'Model', fields: ['Model Year', { f: 'Seating Capacity', if: car }, { f: 'Number of Doors', if: car }, 'Color', { f: 'Trailer Hitch', if: car }, { f: 'Electric Assistance', if: bike }] },
  { title: 'Engine', fields: ['Fuel Type', 'Transmission', 'Power', 'Power Unit', 'Range', 'Range Unit', 'CO₂ Emissions', 'Emission Standard'] },
];
const cost = {
  ws: 'Vehicle Costs', sort: '-Date', create: false, open: ['Contract', 'Service'], badge: { 'Cost Type': { Contract: 'info', Service: 'warning' } }, measures: ['Cost'],
  list: { columns: ['Date', 'Vehicle', 'Description', { f: 'Service Type', optional: 'show' }, { f: 'Cost Type', widget: 'badge', optional: 'show' }, { f: 'Contract', optional: 'hide' }, { f: 'Service', optional: 'hide' }, 'Cost'], sums: ['Cost'] },
  graph: { type: 'bar', groupBy: ['Date:month', 'Cost Type'], measure: 'Cost' }, pivot: { rows: ['Vehicle'], cols: ['Date:year', 'Cost Type'], measures: ['Cost'] },
  search: { fields: ['Vehicle', 'Description', 'Service Type'], filters: [F('Service', [['Cost Type', '=', 'Service']]), F('Contract', [['Cost Type', '=', 'Contract']]), '-', { label: 'Date', date: 'Date' }], groupBy: ['Vehicle', 'Service Type', 'Cost Type', 'Date'] },
  empty: { title: 'No data for analysis', help: 'Contracts write their recurring cost here every month, services what they cost.' },
};
const reading = {
  ws: 'Odometer Readings', sort: ['-Date', '-Odometer Value'], measures: ['Distance (km)'], list: { columns: ['Date', 'Vehicle', 'Driver', odometer, { f: 'Distance (km)', optional: 'show' }] },
  search: { fields: ['Vehicle', 'Driver'], filters: [{ label: 'Date', date: 'Date' }], groupBy: ['Vehicle', 'Date', 'Driver'] }, form: { chatter: false, title: 'Name', groups: [['Vehicle', odometer, 'Distance (km)'], ['Date', 'Driver']] },
  empty: { title: 'Create a new odometer log', help: 'You can add various odometer entries for all vehicles.' },
};

export default {
  key: 'fleet', name: 'Fleet', color: '#4F6D8F', home: 'vehicles',
  menus: [
    { label: 'Fleet', items: ['vehicles', 'contracts', 'services', 'odometers', 'drivers'] },
    { label: 'Reporting', items: ['costs', 'odometerAnalysis'] },
    { label: 'Configuration', items: [{ label: 'Models', items: ['manufacturers', 'models', 'categories'] }, { label: 'Services', items: ['serviceTypes'] }, { label: 'Vehicle', items: ['states', 'tags'] }] },
  ],
  actions: {
    vehicles: {
      title: 'Vehicles', menu: 'Fleet', ws: 'Vehicles', views: ['kanban', 'list', 'pivot'], active: 'Active', sort: 'License Plate', measures: ['Last Odometer', 'Cost this Year', 'Distance this Year (km)', 'Purchase Value'],
      kanban: {
        groupBy: 'State', columns: stages, drag: true, image: 'Photo', title: 'Name', tags: 'Tags', avatar: 'Fleet Manager', lines: [{ f: 'Driver', icon: 'user' }, { f: 'Future Driver', showLabel: true }, { f: 'Location', icon: 'flag' }, { f: 'Contract Count|Contracts', showLabel: true, icon: 'book', if: [['Contract Count', '>', 0]] }],
        ribbons: [{ label: 'Overdue', tone: 'danger', when: overdue }, { label: 'To Renew', tone: 'warning', when: due }],
      },
      list: { columns: ['License Plate', 'Model', { f: 'Category', optional: 'show' }, { f: 'Fleet Manager', optional: 'hide' }, { f: 'Driver', optional: 'show' }, { f: 'Future Driver', optional: 'hide' }, { f: 'Chassis Number', optional: 'hide' }, { f: 'CO₂ Emissions', optional: 'hide' }, { f: 'Registration Date', optional: 'show' }, { f: 'Tags', optional: 'show' }, { f: 'Last Odometer', optional: 'show' }, { f: 'Cost this Year', optional: 'hide' }, { f: 'State', widget: 'tag', optional: 'show' }], tones: [{ when: overdue, tone: 'danger' }, { when: due, tone: 'warning' }] },
      pivot: { rows: ['Brand', 'License Plate'], cols: ['State|Status'], measures: ['#'] },
      search: {
        fields: ['Name|Vehicle', 'Driver|Drivers', 'License Plate', 'Tags', 'State|Status', 'Model'],
        filters: [F('Available', [['Future Driver', 'not set'], { or: [['Driver', 'not set'], ['Plan To Change Car', '=', true]] }]), F('Bikes', bike), F('Cars', car), F('Trailer Hook', [['Trailer Hitch', '=', true]]), F('Planned for Change', [['Plan To Change Car', '=', true]]), '-', F('Need Action', [{ or: [overdue[0], ['Has Contracts to renew', '=', true]] }])],
        groupBy: ['Model', 'Brand', 'State|Status', 'Fuel Type', 'Category', 'Driver', 'Fleet Manager'],
      },
      form: {
        title: 'Name', image: 'Photo', tags: 'Tags', status: { field: 'State', columns: stages, click: true }, buttons: { primary: ['Apply New Driver'], more: ['Email the Drivers'], hide: ['ZZ obsolete – Email the Drivers'] }, ribbons: archived,
        banners: [{ when: overdue, tone: 'danger', text: 'A contract of this vehicle has expired and is not renewed.' }, { when: due, text: 'A contract of this vehicle ends soon.' }],
        stats: [{ label: 'Drivers History', icon: 'user', relation: 'Assignment Logs', to: 'fleet.drivers', always: true, asList: true }, { label: 'Contracts', icon: 'book', relation: 'Contracts', to: 'fleet.contracts', always: true, asList: true }, { label: 'Services', icon: 'wrench', relation: 'Services Logs', to: 'fleet.services', always: true, asList: true }, { label: 'Odometer', icon: 'trend', relation: 'Odometer Readings', to: 'fleet.odometers', always: true, asList: true }, { label: 'Cost this Year', icon: 'dollar', field: 'Cost this Year', relation: 'Costs', to: 'fleet.costs', domain: [['Date', '>=', 'year']], asList: true }],
        groups: [
          { title: 'Driver', fields: ['Driver', { f: 'Driver (Employee)|Employee', if: [['Driver (Employee)', 'set']] }, { f: 'Future Driver', if: [['Future Driver', 'set']] }, { f: 'Available From', if: [['Available From', 'set']] }, 'Plan To Change Car'] },
          { title: 'Vehicle', fields: ['License Plate', 'Model', 'Category', { f: 'Order Date', if: [['Order Date', 'set']] }, 'Registration Date', { f: 'Cancellation Date', if: [['Cancellation Date', 'set']] }, 'Chassis Number', 'Last Odometer', 'Odometer Unit', 'Fleet Manager', { f: 'Location', if: [['Location', 'set']] }, { f: 'Company', if: [['Company', 'set']] }] }],
        tabs: [
          { label: 'Tax Info', groups: [{ title: 'Contract', fields: ['First Contract Date', 'Catalog Value (VAT Incl.)', 'Purchase Value', 'Residual Value'] }] }, { label: 'Model', groups: [{ title: 'Model', fields: [...model[0].fields, { f: 'Bike Frame Type', if: bike }, { f: 'Frame Size', if: bike }] }, model[1]] },
          { label: 'Costs', list: 'Costs', sort: '-Date', columns: ['Date', 'Description', { f: 'Cost Type', widget: 'text' }, 'Service Type', 'Cost'], sums: ['Cost'], empty: 'No cost yet.', groups: [['Cost this Year', 'Distance this Year (km)', 'Cost per km']] }, { label: 'Note', html: 'Vehicle Description', blank: 'Write here any other information related to this vehicle' }],
      },
      empty: { title: 'Ready to manage your fleet more efficiently?', help: "Let's create your first vehicle." },
    },
    contracts: {
      title: 'Contracts', ws: 'Contracts', views: ['list', 'kanban', 'graph', 'pivot'], sort: ['Contract Expiration Date', 'Name'], badge: { Status: STATUS }, measures: ['Recurring Cost', 'Cost per Month', 'Cost|Activation Cost'],
      list: { columns: ['Name', { f: 'Contract Start Date|Start Date', width: 116 }, { f: 'Contract Expiration Date|Expiration Date', widget: 'remaining', if: live }, 'Vehicle', { f: 'Type', optional: 'hide' }, { f: 'Vendor', optional: 'show' }, { f: 'Driver', optional: 'show' }, { f: 'Responsible', optional: 'hide' }, 'Recurring Cost', { f: 'Recurring Cost Frequency|Frequency', optional: 'show', width: 104 }, { f: 'Cost per Month', optional: 'hide' }, { f: 'Status', width: 104 }], tones: [{ when: [['Status', '=', 'Expired']], tone: 'danger' }, { when: [['Expiring Soon', '=', true]], tone: 'warning' }, { when: [['Status', 'in', ['Closed', 'Done']]], tone: 'muted' }] },
      kanban: { title: 'Vehicle', lines: ['Name', { f: 'Contract Start Date|From', showLabel: true }, { f: 'Contract Expiration Date|To', showLabel: true }, 'Vendor', { f: 'Recurring Cost', showLabel: true, if: [['Recurring Cost', '>', 0]] }], badge: 'Status', avatar: 'Responsible', drag: false },
      graph: { type: 'bar', groupBy: ['Contract Start Date:month|Start Date', 'Type'], measure: 'Recurring Cost' }, pivot: { rows: ['Type', 'Vehicle'], cols: ['Contract Expiration Date:month|Expiration Date'], measures: ['#', 'Recurring Cost'] },
      search: { fields: ['Vehicle', 'Name|Contract', 'Vendor', 'Driver', 'Reference'], filters: [F('In Progress', [['Status', '=', 'Running']]), F('Expired', [['Status', '=', 'Expired']]), F('New', [['Status', '=', 'New']]), F('Closed', [['Status', 'in', ['Closed', 'Done']]]), '-', F('Expiring Soon', [['Expiring Soon', '=', true]]), '-', { label: 'Expiration Date', date: 'Contract Expiration Date' }], groupBy: ['Vehicle', 'Type', 'Vendor', 'Status', 'Responsible'], default: ['In Progress'] },
      form: {
        title: 'Name', status: { field: 'Status', steps: ['New', 'Running', 'Expired', 'Closed'] }, buttons: { primary: ['Renew'] }, banners: [{ when: [['Expiring Soon', '=', true]], text: 'This contract ends soon.' }],
        stats: [{ label: 'Costs', icon: 'dollar', ws: 'Vehicle Costs', where: [['Contract', '=', '$id']], to: 'fleet.costs' }],
        groups: [{ title: 'Information', fields: ['Reference', 'Type', 'Vendor', { f: 'Included Services', widget: 'links' }, { f: 'Policy Number', if: [['Policy Number', 'set']] }] }, { title: 'Dates', fields: ['Contract Start Date', 'Contract Expiration Date', 'Responsible'] }, { title: 'Vehicle', fields: ['Vehicle', 'Driver'] }, { title: 'Cost', fields: ['Cost|Activation Cost', 'Recurring Cost', 'Recurring Cost Frequency|Frequency', 'Cost per Month'] }],
        tabs: [{ label: 'Terms and Conditions', html: 'Terms and Conditions', blank: 'Write here all other information relative to this contract' }],
      },
      empty: { title: 'Create a new contract', help: 'Manage all your contracts (leasing, insurances, etc.) with their related services, costs. Each contract (e.g.: leasing) may include several services (reparation, insurances, periodic maintenance).' },
    },
    services: {
      title: 'Services', ws: 'Services', views: ['list', 'kanban', 'graph', 'pivot'], sort: ['-Date', 'Description'], badge: { Stage: STAGE }, measures: ['Cost'],
      list: { columns: ['Date', { f: 'Description', optional: 'show' }, 'Service Type', 'Vehicle', { f: 'Driver', optional: 'show' }, { f: 'Vendor', optional: 'show' }, { f: 'Notes', optional: 'hide' }, { ...odometer, optional: 'hide' }, 'Cost', { f: 'Stage', widget: 'badge' }], sums: ['Cost'], tones: [{ when: [['Stage', '=', 'Cancelled']], tone: 'muted' }] },
      kanban: { groupBy: 'Stage', drag: true, title: 'Vehicle', amount: 'Cost', lines: ['Service Type', 'Description', { f: 'Driver', icon: 'user' }, { f: 'Date', icon: 'calendar' }, 'Vendor'] },
      graph: { type: 'bar', groupBy: ['Date:month', 'Vehicle'], measure: 'Cost' }, pivot: { rows: ['Vendor', 'Vehicle'], cols: ['Service Type'], measures: ['Cost'] },
      search: { fields: ['Vehicle', 'Service Type', 'Description', 'Vendor'], filters: [F('New', [['Stage', '=', 'New']]), F('Running', [['Stage', '=', 'Running']]), F('Done', [['Stage', '=', 'Done']]), F('Cancelled', [['Stage', '=', 'Cancelled']]), '-', { label: 'Date', date: 'Date' }], groupBy: ['Service Type', 'Vehicle', 'Vendor', 'Driver', 'Stage', 'Date'], defaultGroup: ['Service Type'] },
      form: { title: ['Description', 'Service Type'], status: { field: 'Stage', steps: ['New', 'Running', 'Done', 'Cancelled'], click: true }, stats: [{ label: 'Odometer', icon: 'trend', relation: 'Odometer', to: 'fleet.odometers' }], groups: [['Service Type', 'Date', { f: 'End of Service', if: [['End of Service', 'set']] }, 'Cost', 'Vendor', 'Vendor Reference'], ['Vehicle', 'Driver', odometer, { f: 'Company', if: [['Company', 'set']] }]], tabs: [{ label: 'Notes', text: 'Notes', blank: 'Write here any other information related to the service completed.' }] },
      empty: { title: 'Create a new service entry', help: 'Track all the services done on your vehicle. Services can be of many types: occasional repair, fixed maintenance, etc.' },
    },
    odometers: { ...reading, title: 'Odometers', views: ['list', 'graph'], graph: { type: 'bar', groupBy: ['Vehicle'], measure: 'Distance (km)', order: 'desc' } },
    drivers: {
      title: 'Drivers History', ws: 'Driver History', sort: ['-Start Date', 'Vehicle'], list: { columns: ['Vehicle', 'Driver', 'Start Date', 'End Date'] }, search: { fields: ['Vehicle', 'Driver'], filters: [F('Current Drivers', [['End Date', 'not set']]), '-', { label: 'Start Date', date: 'Start Date' }], groupBy: ['Vehicle', 'Driver', 'Start Date'] },
      form: { chatter: false, title: 'Vehicle', over: ['Driver'], groups: [['Vehicle', 'Driver'], ['Start Date', 'End Date']] }, empty: { title: 'No driver yet', help: 'A line is written here when a vehicle gets a driver, or another one.' },
    },

    costs: { ...cost, title: 'Costs Analysis', menu: 'Costs', views: ['graph', 'pivot', 'list'], search: { ...cost.search, default: [`Date / ${year}`] } },
    odometerAnalysis: { ...reading, title: 'Odometer Analysis', menu: 'Odometers', views: ['graph', 'pivot', 'list'], create: false, graph: { type: 'line', groupBy: ['Date:month', 'Vehicle'], measure: 'Distance (km)' }, pivot: { rows: ['Vehicle'], cols: ['Date:month'], measures: ['Distance (km)'] }, empty: { title: 'No data for odometer analysis', help: 'The distance between two readings of a vehicle stands here, month by month.' } },

    manufacturers: { title: 'Manufacturers', ws: 'Manufacturers', views: ['list', 'kanban'], sort: 'Name', active: 'Active', kanban: { title: 'Name' }, list: { columns: ['Name'] }, form: { title: 'Name', chatter: false, ribbons: archived, stats: [{ label: 'Models', icon: 'car', ws: 'Models', where: [['Manufacturer', '=', '$id']], to: 'fleet.models' }], groups: [['Name'], ['Active']] } },
    models: {
      title: 'Models', ws: 'Models', views: ['list', 'kanban'], sort: ['Manufacturer', 'Model name'], active: 'Active', list: { columns: ['Model name', 'Manufacturer', { f: 'Category', optional: 'show' }, { f: 'Vehicle Type', optional: 'show' }, { f: 'Fuel Type', optional: 'show' }, { f: 'Seating Capacity|Seats', optional: 'hide' }, { f: 'CO₂ Emissions', optional: 'hide' }] }, kanban: { title: 'Model name', lines: ['Manufacturer', 'Category'] },
      search: { fields: ['Model name|Model', 'Manufacturer', 'Category'], groupBy: ['Manufacturer|Manufacturers', 'Category', 'Vehicle Type'], defaultGroup: ['Manufacturer|Manufacturers'] },
      form: { title: 'Model name', over: ['Manufacturer'], ribbons: archived, stats: [{ label: 'Vehicles', icon: 'car', ws: 'Vehicles', where: [['Model', '=', '$id']], to: 'fleet.vehicles' }], groups: [['Manufacturer', 'Vehicle Type'], ['Category']], tabs: [{ label: 'Information', groups: [model[0], { ...model[1], fields: [...model[1].fields.slice(0, 2), { f: 'Drive Type', if: [['Drive Type', 'set']] }, ...model[1].fields.slice(2)] }] }, { label: 'Vendors', list: 'Vendors', columns: ['Name', 'Phone', 'Email'], empty: 'No vendor for this model yet.' }] },
    },
    categories: { title: 'Categories', ws: 'Model Categories', sort: ['Sequence', 'Name'], list: { columns: ['Name', { f: 'Max Weight', optional: 'show' }, { f: 'Max Volume', optional: 'show' }] }, open: 'window' },
    serviceTypes: { title: 'Types', ws: 'Service Types', sort: 'Name', list: { columns: ['Name', { f: 'Category', widget: 'text' }] }, search: { fields: ['Name'], groupBy: ['Category'], defaultGroup: ['Category'] }, open: 'window' },
    states: { title: 'Status', ws: 'Vehicle States', sort: 'Sequence', list: { columns: ['Name', 'Folded in Kanban'] }, open: 'window' }, tags: { title: 'Tags', ws: 'Vehicle Tags', sort: 'Tag Name', list: { columns: ['Tag Name'] }, open: 'window' },
  },
};
