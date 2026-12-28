// Drawn by hand, by the name a module file gives them: a page { dash: 'inventoryOverview' }, a tab of a form { part }, a window behind a button
// of a form { own: [{ label, dash }] }.
import accountingDashboard from './invoicing.js';
import inventoryOverview from './inventory.js';
import importCheck from './importCheck.js';
import jobCards from './jobCards.js';
import manufacturingOverview from './manufacturing.js';
import myExpenses from './expenses.js';
import orgChart from './orgChart.js';
import { PosClose as posClose, PosOpen as posOpen } from './posCash.js';
import posDashboard from './posDashboard.js';
import { ByMethod as posByMethod, Customer as posCustomer, OrderLines as posOrderLines, Receipt as posReceipt } from './posParts.js';
import posPriceCheck from './posPriceCheck.js';
import posRegister from './posRegister.js';
import { SalesDetails as posSalesDetails, SessionReport as posSessionReport } from './posReports.js';
import purchaseRfqs from './purchase.js';
import timeOffDashboard from './timeOffDashboard.js';

export default { accountingDashboard, importCheck, inventoryOverview, jobCards, manufacturingOverview, myExpenses, orgChart, posByMethod, posClose, posCustomer, posDashboard, posOpen, posOrderLines, posPriceCheck, posReceipt, posRegister, posSalesDetails, posSessionReport, purchaseRfqs, timeOffDashboard };
