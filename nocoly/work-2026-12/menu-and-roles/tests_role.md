## 8 · Tested with *Select Role*, 25 December 2026, evening

Travis's own account was switched to a role, the pages of the Operation Deck were opened with an empty browser, every menu entry was
pressed, the first record was opened, and every answer of the server was read. The account is an administrator again; no member was
added or removed.

| Role | Pages | Result |
|---|---|---|
| Employee | Time Off, Expenses, Employees, Maintenance | nothing refused; *Accrual Plans*, *Multiple Requests*, *Employee Versions*, *Activity Plans* are not offered; colleagues' records open for reading only |
| Salesperson - Personal Pipeline | CRM, Sales, Contacts | nothing refused; sees the own 72 opportunities, none of other people |
| Project User | Project, Contacts | nothing refused; the hours are not offered (they belong to the timesheet roles) |
| Inventory User | Inventory, Repairs, Contacts | nothing refused; *Landed Costs* is not offered |
| Accounting Read-only | Invoicing (40 menu entries), Expenses, Contacts | nothing refused; no *New*, no buttons, records say *Open* instead of *Edit* |
| CEO | all 16 pages | nothing refused; no *New*; the only buttons are *Moves* and *Print Receipt* (they only show) and *Refuse* on an expense |
| POS Cashier | Point of Sale (23 menu entries), Contacts | nothing refused; a whole day was worked as cashier in *TEST UAT POS Deck shop*: opened with RM 100.00, one order of RM 6.60 paid in cash, closed and posted, difference RM 0.00 |

As CEO an expense of our own (*TEST UAT HR hotel in Ipoh*) was approved on the Expenses page: approving works for that role.

Five faults of the pages came out and were repaired the same evening: lists were read as a whole and refused; the menu offered closed
lists; a board was taken for one unnamed record; *Edit* was offered to readers; a changed role needed a reload.
