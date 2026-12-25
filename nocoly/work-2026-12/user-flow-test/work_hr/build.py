import json, flows_a, flows_b, flows_c, common
nc=lambda item, why: dict(item=item, why=why)
NOT=[
 nc('Emails to applicants: stage New with Send Email (Recruitment - Email of a stage), Send Email in the window of Refuse, Invite the Applicant in the window of Meeting', 'Would send a message out. The windows are opened and read, the options stay off, and no applicant gets an email address. That a hired applicant\'s address becomes the private email is therefore not tested either.'),
 nc('The night and hour schedules: Employees: update the current version each day; Time Off - Accrual allocations due tonight; Time Off - Balances that change today; Employees - Look for what ends each night; Employees - Look where everybody is each night; Employees - Who has left is archived each night; Expenses: statuses follow their journal entries', 'Schedules are not started by hand. Their logic is reached another way where that is possible (a version, an approval, a payment). If the test runs past midnight, their runs on our records are read in the history.'),
 nc('What each role may see and do (HR Officer, Employee, Time Off Officer, Recruiter, the expense roles), and the own page of an employee who signs in', 'Needs Select Role or another person\'s user. Role rights belong to the module master. Only one own claim is made, on TEST Expense 37 - Mona (manager), the employee record of the tester.'),
 nc('Notices to a recruiter, an interviewer, an employee or a second approver who is somebody else (Recruitment - A new recruiter is told, New interviewers are told, One interviewer is told; the notice to the employee when time off is answered)', 'Every person field gets the tester, and the app does not tell people about their own action. A colleague may not be bothered.'),
 nc('An approver and an officer who are two different people', 'Both approvals are given by the same user; that each button is offered to the right person only is read from its settings.'),
 nc('Generate for the whole company, a company-wide public holiday or a company-wide mandatory day in the future', 'Would change the time off of colleagues\' employees. Tried with chosen employees, the own departments and the own working schedule.'),
 nc('Adding or changing recruitment stages, among them a stage for one job only', 'Stages are configuration that may not be touched in this run. The stages that exist are used.'),
 nc('Applications that arrive by email, from a job board, a website form or a job alias; surveys', 'Not built: worksheets/34-recruitment.md section 5 items 1 and 5. Job Boards is a list only.'),
 nc('Accrual by the hour, day, week, half month, half year or year; yearly cap; carried-over days that expire; carry-over on another date; earning in hours', 'One plan with two monthly milestones, a carry-over limit and a cap stands for them; the refusals of the other frequencies are tried for Twice a month only.'),
 nc('Types counted as Worked Time, and Allow Employee Requests', 'Worked Time differs between Odoo 19.0 and the version the app follows, so there is no safe expectation; Allow Employee Requests needs a user with the role Employee.'),
 nc('What follows a deleted request, allocation, employee or type of time off', 'Delete is switched off there (BUSINESS-RULES.md DEL-01, DEL-02, N03), so no user gets to it.'),
 nc('Expenses - An approved expense its employee changes waits for approval again', 'The form locks a sent claim for its own employee, so this only catches changes made around the form.'),
 nc('Expenses by email, scanning a receipt, a receipt entered twice by file', 'Not built: worksheets/37-expenses.md section 6 item 13.'),
 nc('Company car, laptop and other equipment of an employee, also when he leaves', 'Belongs to the module service (vehicles, equipment).'),
 nc('Monthly timesheets and the approval of hours; reimbursements on a bank statement; bills and payments in depth', 'Belong to the modules project and finance. Here only the lines that time off and expenses make are checked.'),
 nc('Payroll, payslips, attendance, appraisals', 'Not in the app and not in the Odoo modules this part rebuilds.'),
]
out=dict(module='hr', flows=common.FLOWS, not_covered=NOT)
p='/tmp/claude-0/s/904649822862/scratchpad/uat/flows/hr.json'
json.dump(out, open(p,'w'), ensure_ascii=False, indent=1)
print(p, len(out['flows']), sum(len(f['steps']) for f in out['flows']))
