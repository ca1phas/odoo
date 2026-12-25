import v
v.find('HR-B3',flow='HR-03',step=7,kind='bug',title='A job chosen later on an application brings no recruiter, department or company',
 happens='A walk-in entered without a job gets the job Field Technician afterwards. Recruiter, Department and Company stay empty for good.',
 should='They follow the job whenever it is chosen or changed, as for an application entered with a job (addons/hr_recruitment/models/hr_applicant.py:564-606, all three are computed from the job).',
 repeat='Applicants > New with only a name, save. Open it, choose a Job Position, save, wait 20 seconds.',
 cause='Proven: workflow "Applicants: a new applicant gets its stage, recruiter and department" 6b2037b837de72479d012c53 starts only when an application is made (trigger "created"), not when Job Position changes, and no other workflow or default does it.',
 where='Applicants; workflow 6b2037b837de72479d012c53',owner='Travis',
 effect='Nobody is responsible for the application, it is missing from the lists by department, and Create Employee makes an employee without department and HR responsible.',
 evidence=['Applicants 4b1d5b29 (Dina), '+'TEST UAT HR Eddy','shots/hr/HR-03-7.jpg'],seen_twice=True)
v.flow('HR-03','bug','Double applications are found, refusing and restoring work, and the target of the job goes down and up correctly. But an application that gets its job later stays without recruiter, department and company.',
 ['Applicants: TEST UAT HR Badrul, TEST UAT HR Badrul Hisham, TEST UAT HR Dina, TEST UAT HR Eddy','Refuse Reasons: TEST UAT HR chose somebody else'])
v.note('Refuse on an applicant opens with Send Email ticked. With an address and a reason that has a text, an email goes out unless it is unticked.')
v.save()
