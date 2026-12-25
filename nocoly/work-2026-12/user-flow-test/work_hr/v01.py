import v
v.find('HR-B1',flow='HR-01',step=6,kind='bug',title='Two departments can be put above each other, and then both vanish from the Department Chart',
 happens='On department Operations its own child Workshop can be chosen as Parent Department. It is saved without a word. Complete Name becomes "Operations / Workshop / Operations", and the Department Chart shows neither of the two any more.',
 should='The choice is refused, as in Odoo: "You cannot create recursive departments." (addons/hr/models/hr_department.py:115-118).',
 repeat='Make department A, make department B with parent A, open A, choose B as Parent Department, save. Open Departments > Department Chart.',
 cause='Proven: the picker of Departments > Parent Department (field 6b202b546833155b66a64554) leaves out only the record itself (setting N67 of 24 Dec), not the departments below it, and no rule checks it.',
 where='Departments 6b202b54050e3b2a11d0dcda, field Parent Department',owner='Travis',
 effect='A slip with the parent hides a whole branch of the company from the chart, and nobody is told.',
 evidence=['shots/hr/HR-01-6.jpg','Departments c9ff349a (put right), 9619fcb4 and its child (repeat, archived)'],seen_twice=True)
v.find('HR-G1',flow='HR-01',step=10,kind='gap',title='The same job position can be made twice in one department',
 happens='A second job TEST UAT HR Team Leader in the same department is saved. Both are offered in every picker and split the counts of applicants and employees.',
 should='Refused: "The name of the job position must be unique per department in company!" (addons/hr/models/hr_job.py:42-45).',
 repeat='Employees > Job Positions > New with the name and department of a job that exists.',
 cause='Proven: Job Positions has no check on a double name (no unique field, no rule); employee tags, applicant tags, degrees and job boards have one.',
 where='Job Positions 6b202b61050e3b2a11d0dcea, field Job Position',owner='Travis',
 effect='Recruiters may work on two copies of one job, and the head count of each is wrong.',
 evidence=['shots/hr/HR-01-10.jpg','Job Positions 29ed558b (retired as "TEST UAT HR double job")'],seen_twice=True)
v.flow('HR-01','bug','The set-up works and the lists refuse doubles, but a department can be put under its own child, which hides both, and a job can be made twice. That a child department keeps the old complete name when its parent is renamed is a recorded difference.',
 ['Working Schedules: TEST UAT HR 44 hours','Departments: TEST UAT HR Operations, TEST UAT HR Workshop','Job Positions: TEST UAT HR Field Technician, TEST UAT HR Team Leader','Work Locations: TEST UAT HR Shah Alam office, TEST UAT HR Home','Employment Types, Employee Tags, Departure Reasons, Salary Structure Types, Job Tags: TEST UAT HR ...'])
v.note('A department\'s complete name does not follow when its parent is renamed (recorded: worksheets/32-employees.md section 6 item 6).')
v.save()
