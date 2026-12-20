# 35 · Fleet — requirements, build and tests

| | |
|---|---|
| Odoo models | `fleet.vehicle` · `fleet.vehicle.model` · `fleet.vehicle.model.brand` (Manufacturers) · `fleet.vehicle.model.category` · `fleet.vehicle.state` · `fleet.vehicle.tag` · `fleet.vehicle.odometer` · `fleet.vehicle.log.contract` · `fleet.vehicle.log.services` · `fleet.service.type` · `fleet.vehicle.assignation.log` (Driver History) |
| Odoo menus | Fleet › **Vehicles** (board by state) · **Contracts** · **Services** · **Odometers** · Configuration › **Manufacturers**, **Models**, **Categories**, **Tags**, **Service Types**, **States** |
| Reference | **[19.0]** the source only: `addons/fleet/models/fleet_vehicle.py`, `fleet_vehicle_model.py`, `fleet_vehicle_model_brand.py`, `fleet_vehicle_model_category.py`, `fleet_vehicle_state.py`, `fleet_vehicle_tag.py`, `fleet_vehicle_odometer.py`, `fleet_vehicle_log_contract.py`, `fleet_vehicle_log_services.py`, `fleet_service_type.py`, `fleet_vehicle_assignation_log.py`, `res_config_settings.py`; `data/fleet_data.xml` |
| Status | **Built and tested through the API on 15 Dec 2026** — 11 tests, all pass. **Not UI-verified** |
| Live | App **EMS**, new section **Fleet** `6b20392aaf1ecb1930825456`, at the foot of the menu |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026, 02:46–02:58 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| Vehicle | `fleet_vehicle.py:38-144, 234-264` | name *Brand/Model/Plate* ("No Plate"); License Plate, Chassis Number, **Model** (required), Brand, Driver and Future Driver (contacts), Fleet Manager, Company, **State** (board columns), Tags, Order / Registration (today) / Cancellation / First Contract (today) dates, **Last Odometer** (the highest reading), Odometer Unit (km / mi), Catalog / Purchase / Residual Value, model details (category, fuel, transmission, seats, doors, colour, model year, power, CO₂) copied from the model and editable, Has Contracts to renew / Overdue, Plan To Change Car, Active |
| Driver change | `fleet_vehicle.py:395-450` | a vehicle made with a driver, or given another, adds a Driver History row from today (19.0 does not close the old row: it schedules "Specify the End date of …") |
| Odometer | `fleet_vehicle_odometer.py:12-38`; `fleet_vehicle.py:247-264, 401-402` | a reading: date (today), value, vehicle, driver (the vehicle's), unit; the vehicle shows the highest; *"The odometer value cannot be lower than the previous one."* on the vehicle |
| Contract | `fleet_vehicle_log_contract.py:15-133` | Vehicle, Type (contract service types), Cost, Recurring Cost + Frequency (No / Daily / Weekly / **Monthly** / Yearly), Start (today), **Expiration (start + 1 year)**, Vendor, Reference, Responsible, Included Services, Terms; Status **New · Running · Expired · Cancelled** from the dates on a date change |
| Nightly job | `fleet_vehicle_log_contract.py:135-165`; `res_config_settings.py:10` | running contracts ending within **30 days** get a "Contract to Renew" activity; past expiry → Expired; future start → New; New whose start came → Running; the vehicle's renewal flags follow |
| Service | `fleet_vehicle_log_services.py:9-74` | Service Type (required), Vehicle, Date (today), Cost, Vendor, Driver (the vehicle's), Vendor Reference, **Odometer Value** (adds a reading), Stage New · Running · Done · Cancelled, Notes |
| Small models | `fleet_vehicle_model*.py`, `fleet_vehicle_state.py`, `fleet_vehicle_tag.py`, `fleet_service_type.py` | Manufacturers (name, active) · Models (name, manufacturer required, category, vendors, details) · Categories (unique name, sequence) · States (unique name, sequence, folded) · Tags (unique) · Service Types (name, Category Contract / Service) |
| Shipped data | `fleet_data.xml:14-42` | states New Request, To Order, Registered, Downgraded; service types Omnium, Leasing; 67 manufacturers — **not seeded** (for the owner) |

## 2 · Fields

| Worksheet | Id | Fields |
|---|---|---|
| **Vehicles** (`fleet_vehicle`) | `6b20395fa62994a5e39a52d9` | Name (title, read-only, workflow) · License Plate · *Model · State · Driver · Future Driver (→ Contacts) · Fleet Manager · Tags · Chassis Number · Company · Order / Registration / Cancellation / First Contract Date · Odometer Unit · Location · Catalog Value (VAT Incl.) · Purchase Value · Residual Value · Plan To Change Car · Has Contracts to renew · Has Contracts Overdue · Active · Vehicle Description · **Last Odometer** (roll-up: highest reading) · Contract Count · Services · from the model, read-only: Brand · Category · Fuel Type · Transmission · Seating Capacity · Number of Doors · Model Year · Color · CO₂ Emissions · tables: Odometer Readings · Assignment Logs · Contracts · Services Logs |
| **Models** | `6b2039487b41a95eb722cb8c` | *Model name · *Manufacturer · Display Name (workflow) · Category · Vendors · Transmission · Fuel Type · Model Year · Seating Capacity · Number of Doors · Color · Power · Power Unit · CO₂ Emissions · Emission Standard · Trailer Hitch · Active |
| **Odometer Readings** | `6b203973050e3b2a11d0e23c` | Name (the vehicle's) · Date · *Vehicle · Odometer Value · Driver |
| **Contracts** | `6b2039876833155b66a64c48` | Name · Status (read-only) · *Vehicle · Type · Vendor · Reference · Contract Start Date · Contract Expiration Date · Cost · Recurring Cost · Recurring Cost Frequency · Responsible · Included Services · **Expiring Soon** (read-only) · Company · Terms and Conditions · hidden: Start Day, Expiry Day |
| **Services** | `6b2039917b41a95eb722cc0b` | Description (title) · Stage · *Service Type · *Vehicle · Date · Cost · Vendor · Vendor Reference · Driver · Odometer Value · Odometer (→ the reading it added) · Company · Notes |
| **Driver History** | `6b203978a62994a5e39a5325` | Name · *Vehicle · *Driver · Start Date · End Date |
| **Manufacturers** · **Model Categories** · **Vehicle States** · **Vehicle Tags** · **Service Types** | `6b203930050e3b2a11d0e1fe` · `6b203932e65be97d248392de` · `6b203936e65be97d248392e8` · `6b203938a62994a5e39a526c` · `6b20393ba62994a5e39a5276` | as §1 |

No existing worksheet changed (Contacts and Companies are reached one-way).

## 3 · Automations — all published

| Workflow | Id | Does |
|---|---|---|
| **Models: display name** | `6b2039c4a7d279fdd1c029a4` | *Manufacturer/Model* |
| **Vehicles: name and defaults** | `6b2039c6a7d279fdd1c029b9` | name *Manufacturer/Model/Plate* or *…/No Plate*; a vehicle made without the form: km, Active, Registration and First Contract Date today |
| **Vehicles: a new driver writes Driver History** | `6b2039c8a7d279fdd1c029de` | made with a driver or given another: a Driver History row from today |
| **Odometer Readings: name, date and driver** | `6b2039caa7d279fdd1c029f3` | the vehicle's name; today and the vehicle's driver where empty |
| **Services: a service's odometer value adds a reading** | `6b2039cca7d279fdd1c02a18` | Stage New and the vehicle's driver where empty; an Odometer Value above 0 adds a reading on the service date and links it |
| **Contracts: name, expiry and status from the dates** | `6b2039cea7d279fdd1c02a35` | name *Type Vehicle* (or the vehicle) where empty; expiry = start + 12 months where empty; day numbers; Status New / Running / Expired from today (Cancelled kept). Today's day number comes from the code step *Today in Malaysia as a day number* since 20 Dec 2026 (§ below) |
| **Contracts: expiring and expired each night** | `6b203a51a7d279fdd1c03310` + sub-processes `6b203a68a7d279fdd1c033e6`, `6b203a68a7d279fdd1c033ea` | 00:50: running contracts ending within 30 days → Expiring Soon and the vehicle's *Has Contracts to renew*; past expiry → Expired (Expiring Soon off) and the vehicle's *Has Contracts Overdue*; New whose start came → Running. Today's day number from the same code step since 20 Dec 2026 |

Views: Vehicles › **Vehicles** (board by State) `6b203a76050e3b2a11d0e296` · **All Vehicles** `6b203a766833155b66a64c7b`;
Contracts › **Contracts** `6b203a797b41a95eb722cc3a` · **Expiring Soon** `6b203a796833155b66a64c7d`.

## 4 · Tests — 15 Dec 2026, 02:53–02:58 app time, through the API

TEST manufacturer *TEST Fleet 35 - Maker*, model *Van* (3 seats), service types *Leasing* (contract) and *Repair*
(service), vehicle *TEST-35-01* with two existing TEST contacts as drivers (read only).

| # | What | Expected | Result |
|---|---|---|---|
| 1 | The model's display name | *TEST Fleet 35 - Maker/TEST Fleet 35 - Van* | **Pass** |
| 2 | A vehicle made through the API with a driver | name *…/Van/TEST-35-01*, km, Active, Registration today, Brand and Seats from the model, one Driver History row | **Pass** |
| 3 | The driver changed | a second Driver History row, the new driver, today | **Pass** |
| 4 | A reading of 1,200 | named after the vehicle, today, the vehicle's driver; Last Odometer 1,200 | **Pass** |
| 5 | A service with Odometer Value 1,500 | Stage New, the driver, a reading made and linked; Last Odometer 1,500 | **Pass** |
| 6 | A contract from 1 Jan 2026 with no expiry | expiry 1 Jan 2027, Running, name *TEST Fleet 35 - Leasing …* | **Pass** |
| 7 | A contract from 1 Jun 2025 to 1 Dec 2026 | Expired on save | **Pass** |
| 8 | A contract from 1 Feb 2027 | New | **Pass** |
| 9 | Nightly job: two running contracts ending 30 Dec 2026 and 1 Jan 2027 | both Expiring Soon; the vehicle *Has Contracts to renew* | **Pass** |
| 10 | Nightly job: a running contract whose expiry day was moved into the past (TEST data) | Expired; the vehicle *Has Contracts Overdue* | **Pass** |
| 11 | The vehicle's counts | 5 contracts, 1 service | **Pass** |

**11 tests, all pass.** Browser checks for the owner: the board by State, the vehicle form's tables.

## 5 · Not built, and differences from Odoo

1. **The model's details show on the vehicle read-only** (lookups); Odoo copies them and lets a vehicle differ.
2. **Last Odometer is a roll-up of the readings**; a reading is added in the table, not typed on the vehicle; a lower
   reading is not refused.
3. **The renewal flags follow the latest-expiring contract that is not cancelled** (since the close-out, §6); no
   "Contract to Renew" activity. The 30 days are fixed (Odoo's setting default).
4. **The contract's status comes from its dates and the nightly job, plus *Cancel* and *Renew* buttons** (§6); Odoo's
   status bar is clickable.
5. **Driver History rows are not closed** (19.0 neither); the first row may lack the vehicle's name when the vehicle and
   its driver are saved at once (the name is set by a parallel workflow).
6. **Future driver planning, bikes, recurring cost generation, cost reports, vendor bills and the vehicle's fuel /
   power fields of its own** are not built.

## 6 · Close-out — 15 Dec 2026 (owner: "accept all recommendations")

| Built | Id | What it does |
|---|---|---|
| Button **Cancel** → workflow *Contracts: Cancel* | `6b207b02050e3b2a11d0ef60` → `6b207b02406cffbe8aab03c9` | on New, Running or Expired: Status Cancelled, Expiring Soon off. Confirm first |
| Button **Renew** → workflow *Contracts: Renew* | `6b207b026833155b66a657c7` → `6b207b0237de72479d02f3d5` | on Running or Expired with an expiry: a new contract for the same vehicle, type, vendor, reference, costs, frequency, responsible, services, company and terms, starting the day after the expiry; *name, expiry and status from the dates* then names it, sets the expiry a year on and the status. Odoo 19.0 has no Renew; this follows Odoo's older one |
| *Contracts: the vehicle's renewal flags* | `6b207acda7d279fdd1c23dda` | a contract's Status, Expiry Day, Vehicle or Expiring Soon changes: the vehicle's latest-expiring contract not cancelled decides — past its expiry: *Has Contracts Overdue* on, *to renew* off; under 30 days: *to renew* on, *overdue* off; otherwise or none: both off (19.0 `fleet_vehicle.py:297-328`). The nightly job's changes start it too |

Both buttons show on the views *Contracts* and *Expiring Soon*. Odoo's shipped vehicle states (New Request 4, To Order 5,
Registered 7, Downgraded 8) and service types (Omnium, Leasing — contract) were seeded; the 67 manufacturers were not.

| # | Test (TEST-35-01, today = day 9846) | Expected | Result |
|---|---|---|---|
| 12 | Cancel *next lease* (New, the latest, day 10259) | Cancel on and Renew off for a New contract; Cancelled; latest left *Leasing* (day 9863) → to renew on, overdue off | **Pass** |
| 13 | Renew *Leasing* (Running, to 1 Jan 2027) | new contract from 2 Jan 2027 to 2 Jan 2028, New, named, type and cost copied; both flags off | **Pass** |
| 14 | Cancel the renewal | to renew on, overdue off | **Pass** |
| 15 | Cancel *Leasing* and *insurance ending soon* | latest *lapses tonight* (day 9840, past) → overdue on, to renew off; Expiring Soon off on the cancelled | **Pass** |

Odoo's vehicle contract count leaves cancelled contracts out; Contract Count here still counts them.

**Role Fleet Manager** `89c639f6-cc9a-4c77-afe4-817b81e2587c` (no members): all eleven Fleet worksheets (edit, add);
Contacts and Companies (read).

## Whole-app browser test, 20 Dec 2026 — today's day number (`TEST-RUN-2026-12.md` F11-1)

A leasing contract made in the browser on 20 Dec, starting that day, got **Status New**; Odoo makes it Running. A date's
day number counts both ends (20 Dec 2026 is 9851), but *Today's day number* came from a date-diff to the current
date-time, which counted one lower, so today looked earlier than the start. The nightly job used the same step, so it
moved starts and expiries a day late.

| Workflow | Change |
|---|---|
| *Contracts: name, expiry and status from the dates* `6b2039cea7d279fdd1c02a35` | new code step **Today in Malaysia as a day number** after *Expiry day number*: the date in UTC+8, counted from 2000-01-01 with both ends; *Today's day number* `6b203a40a7d279fdd1c02fa7` is now a formula over its output `today` |
| *Contracts: expiring and expired each night* `6b203a51a7d279fdd1c03310` | the same code step first; *Today's day number* `6b203a68a7d279fdd1c033da` a formula over it |

Made with hap-cli, both published 13:25 app time; backups `build/backups/wf_<id>_before_today_daynum_*.json`. A code
step's output exists only after a test run (`flow_node.test_code`): a formula that reads it before then fails to publish
("step(s) have no valid operation"). Retested in the browser: a new Omnium contract for TEST QA 1234 starting today →
**Running**; Renew → a renewal from 2027-12-21 to 2028-12-21, New; Cancel → Cancelled. The contract made before the
fix stays New until the job's next run (00:50, 21 Dec).

