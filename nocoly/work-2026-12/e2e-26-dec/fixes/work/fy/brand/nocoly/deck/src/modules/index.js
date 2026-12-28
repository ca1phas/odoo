// The modules that are ready. A new one: write its file, import it here.
import common from './common.js';
import crm from './crm.js';
import sales from './sales.js';
import pos from './pos.js';
import purchase from './purchase.js';
import inventory from './inventory.js';
import invoicing from './invoicing.js';
import expenses from './expenses.js';
import employees from './employees.js';
import timeoff from './timeoff.js';
import recruitment from './recruitment.js';
import project from './project.js';
import contacts from './contacts.js';
import manufacturing from './manufacturing.js';
import repairs from './repairs.js';
import maintenance from './maintenance.js';
import fleet from './fleet.js';

export const MODULES = { crm, sales, pos, purchase, inventory, manufacturing, repairs, maintenance, fleet, invoicing, expenses, employees, timeoff, recruitment, project, contacts, common };
