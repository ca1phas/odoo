# 34 · Recruitment — requirements, build and tests

| | |
|---|---|
| Odoo models | `hr.applicant` (Applicants) · `hr.recruitment.stage` · `hr.applicant.category` (Applicant Tags) · `hr.applicant.refuse.reason` · `hr.recruitment.degree` · `hr.recruitment.source` (on the CRM **Sources**) · `hr.job.platform` (Job Boards) · `hr.job` (recruitment fields added to Job Positions of 32) |
| Odoo menus | Recruitment › **Applications** (board by stage) · **Job Positions** · Configuration › **Stages**, **Tags**, **Refuse Reasons**, **Degrees**, **Sources**, **Job Boards** |
| Reference | **[19.0]** the source only: `addons/hr_recruitment/models/hr_applicant.py`, `hr_recruitment_stage.py`, `hr_applicant_category.py`, `hr_applicant_refuse_reason.py`, `hr_recruitment_degree.py`, `hr_recruitment_source.py`, `hr_job_platform.py`, `hr_job.py`, `hr_employee.py`; `wizard/applicant_refuse_reason.py`; `data/hr_recruitment_data.xml`. **19.0 has no `hr.candidate`**: the applicant holds the person's details itself |
| Status | **Built and tested through the API on 15 Dec 2026** — 11 tests, all pass. **Not UI-verified** |
| Live | App **EMS**, new section **Recruitment** `6b203750fe722508bbb60059`, at the foot of the menu |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026, 02:37–02:45 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| Applicant | `hr_applicant.py:26-137` | Applicant's Name, Email, Phone, LinkedIn Profile, Degree, Availability, **Stage** (default: the first unfolded stage for the job), Tags, Company, **Recruiter** (the job's), **Hire Date** (`date_closed`), **Evaluation** (`priority`: Normal · Good · Very Good · Excellent — stars), Job Position, Expected / Proposed salary, Department (the job's), **Kanban State** (In Progress · Ready for Next Stage · Waiting · Blocked), Refuse Reason, Refuse Date, Source / Medium (UTM), Interviewers, **Application Status** (Ongoing · Hired · Refused · Archived) |
| Stage change | `hr_applicant.py:607-613, 664-675` | Kanban State back to In Progress; into a stage with **Hired Stage** → Hire Date = now and the job's Target − 1 (if above 0); out of it → Hire Date cleared and Target + 1 |
| Refuse | `wizard/applicant_refuse_reason.py:116-144` | Refuse Reason (required), the applicant archived, Refuse Date = now (the email is optional — not built) |
| Create Employee | `hr_applicant.py:1007-1067` | shown once hired; makes an employee: name, job position and title, department, work email, private phone / email, company; links it (`hr_employee.py:9`, Applicants) |
| Stage | `hr_recruitment_stage.py:12-36` | Stage Name, Sequence (10), Job Specific, Requirements, Folded in Kanban, Hired Stage |
| Small models | `hr_applicant_category.py:13-22` · `hr_applicant_refuse_reason.py:12-15` · `hr_recruitment_degree.py:10-21` · `hr_recruitment_source.py:8-17` · `hr_job_platform.py:11-20` | Tags (unique) · Refuse Reasons (Description, Sequence 10, Active) · Degrees (unique name, Score 0–1, Sequence 1) · Sources (a UTM source, Job, Email alias) · Job Boards (Name, Email unique, Regex) |
| Job Position | `hr_recruitment/models/hr_job.py:38-101`; `hr/models/hr_job.py:21-35` | Recruiter and Target are in `hr` itself (built in 32); recruitment adds Interviewers, Job Location, Application Count, Hired (applicants with a hire date), sources |
| Shipped data | `hr_recruitment_data.xml:5-118` | stages New … Contract Signed (hired), six refuse reasons, four degrees, tags, job boards LinkedIn / Jobsdb / Indeed — **not seeded** (non-TEST data; for the owner) |

## 2 · Fields

| Worksheet | Id | Fields |
|---|---|---|
| **Applicants** (`hr_applicant`) | `6b2037886833155b66a649f8` | *Applicant's Name (title) · Evaluation (3 stars) · Email · Phone · LinkedIn Profile · Degree · Job Position (two-way → Job Positions › *Applications*) · Department · Stage · Kanban State · Recruiter · Interviewers · Tags · Company · Source (→ CRM Sources) · Medium (→ CRM Mediums) · Expected · Proposed · Availability · Hire Date · Application Status · Active · Refuse Reason · Refuse Date · Employee (two-way → Employees › *Applicants*) — the last seven read-only |
| **Recruitment Stages** | `6b2037586833155b66a649ce` | *Stage Name · Sequence · Job Specific · Folded in Kanban · Hired Stage · Requirements |
| **Applicant Tags** · **Refuse Reasons** · **Degrees** · **Job Boards** | `6b20375ba62994a5e39a51da` · `6b20375e6833155b66a649e0` · `6b2037617b41a95eb722cada` · `6b203765e65be97d24839206` | as §1 |
| **Recruitment Sources** | `6b203775050e3b2a11d0e19c` | Name (the source's, read-only) · *Source (→ the **existing CRM Sources**, one-way) · Job (two-way → Job Positions › *Recruitment Sources*) · Email |
| Job Positions (32) — added | — | Interviewers · Job Location (→ Contacts) · **Application Count** (active applications) · **Hired** (applications with status Hired) · Applications · Recruitment Sources (tables) |
| Employees (32) — added | — | Applicants (table) |

**No existing worksheet changed**: the relations to CRM Sources, Mediums and Contacts are one-way; Sources (1 control),
Mediums (2) and Contacts (61) were compared control by control before and after — no change.

## 3 · Automations — all published

| Workflow | Id | Does |
|---|---|---|
| **Applicants: a new applicant gets its stage, recruiter and department** | `6b2037b837de72479d012c53` | Active, Ongoing, In Progress; the first stage not folded by Sequence where empty; the job's department and company, and its recruiter where empty |
| **Applicants: a stage change hires or un-hires** | `6b2037cb37de72479d012d57` | Kanban State In Progress; into a hired stage: Hire Date now, Hired, the job's Target − 1 (if above 0); out of it: Hire Date cleared, Ongoing, Target + 1 |
| **Refuse** (button: fills Refuse Reason, required) | `6b2037ee7b41a95eb722cb09` → `6b2037eea7d279fdd1bfd68a` | no reason → a notice; else archived, Refuse Date now, Refused |
| **Restore** (button, asks first) | `6b2037ee6833155b66a64a8c` → `6b2037ee406cffbe8aa871ba` | active again, reason and date cleared; Hired or Ongoing |
| **Create Employee** (button, on while hired and no employee) | `6b2037ee050e3b2a11d0e1c0` → `6b2037ee7550ca82e6217343` | the company where empty; an employee with the name, job position, department, company, work email, private email and phone; linked back. The employee's own workflows (32) give it its version and job title |
| **Recruitment Sources: name from the source** | `6b20381337de72479d01301e` | Name = the CRM source's name |

Views: Applicants › **Applications** (board by Stage, active) `6b2038317b41a95eb722cb0f` · **All Applications**
`6b203831050e3b2a11d0e1c2` · **Refused and Archived** `6b2038316833155b66a64b50`; Recruitment Stages › **Stages**
`6b203833050e3b2a11d0e1c4`.

## 4 · Tests — 15 Dec 2026, 02:40–02:44 app time, through the API

TEST stages *TEST Recruit 34 - New* (0), *First Interview* (2), *Contract Signed* (5, folded, hired); refuse reason *TEST
Recruit 34 - does not fit*; a recruitment source on the existing *LinkedIn* source for job *TEST HR 32 - Engineer* (Target 2);
applicants *TEST Recruit 34 - Frank, Grace, Henry* for that job.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | Applicants made through the API | stage New, In Progress, Ongoing, active | **Pass** |
| 2 | The recruitment source's name | *LinkedIn* | **Pass** |
| 3 | Frank: Kanban State *Ready for Next Stage*, then to First Interview | stage moved; Kanban State In Progress | **Pass** |
| 4 | Frank to Contract Signed | Hire Date now, Hired; job Target 2 → 1; job Hired 1 | **Pass** |
| 5 | Create Employee on Frank | employee *TEST Recruit 34 - Frank*: job Engineer, job title, work and private email, private phone, company, Active, Employee type, one version; Frank's Employee set; the job's employees 1 → 2 | **Pass** |
| 6 | Grace to Contract Signed and back to First Interview | Hired, then Ongoing with no Hire Date; Target back to 1 | **Pass** |
| 7 | Refuse Henry with the reason | archived, Refused, Refuse Date | **Pass** |
| 8 | Restore Henry | active, Ongoing, reason and date cleared | **Pass** |
| 9 | Job counts | Application Count 3, Hired 1 | **Pass** |
| 10 | Buttons per record | Frank (hired, employee made): Refuse on, Create Employee off · Grace: Create Employee off | **Pass** |
| 11 | Sources, Mediums, Contacts after the build | unchanged | **Pass** |

**11 tests, all pass.** Browser checks for the owner: the Applications board, the Refuse form, the stars.

## 5 · Not built, and differences from Odoo

1. **No email** — no acknowledgement or refusal emails, no email aliases, no applications read from job boards' emails
   (Job Boards is a list, as the brief said).
2. **Job Specific stages are not used for the first stage**: the first unfolded stage of all is taken.
3. **The new employee gets no work contact** (Odoo makes a contact partner); the private address is not copied (the
   applicant has none here). **Since 20 Dec 2026** every new employee gets a work contact from *Employees: a new employee
   gets its work contact* (`32-employees.md` §3, `TEST-RUN-2026-12.md` F08-1); not yet tried through *Create Employee*.
4. **Odoo's priority is three stars** (0 = Normal) on a Rating field.
5. **Talent pools, duplicates, interviews and meetings, surveys, the job's alias, favourites, "new applications" counts
   and the website** are not built.
6. **Recruitment Sources' Name is a copy of the source's name**, refreshed when the source changes, not when the source
   is renamed.

## 6 · Close-out — 15 Dec 2026 (owner: "accept all recommendations")

**Seeded** (Odoo's data): stages New 0, Qualification 1, First Interview 2, Second Interview 3, Contract Proposal 4,
Contract Signed 5 (folded, hired); refuse reasons (6); degrees Graduate 0.50, Bachelor 0.70, Master 0.90, Doctoral 1.00;
tags Reserve, Manager, IT, Sales; job boards Linkedin, Jobsdb, Indeed with their address and name pattern. **Until the
TEST records go, *New* and *TEST Recruit 34 - New* both have sequence 0**, so a new applicant may get either.

**Role Recruiter** `27b54dfb-7cde-4120-8b23-29bd5756a44e` (no members): Applicants and Recruitment Stages (edit, add);
Applicant Tags, Refuse Reasons, Degrees, Job Boards, Recruitment Sources, Job Positions, Departments, Contacts (read);
Employees through *Employees (public)*, Hourly Cost hidden.
