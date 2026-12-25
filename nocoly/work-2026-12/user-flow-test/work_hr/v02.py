import v
v.find('HR-B2',flow='HR-02',step=8,kind='bug',title='An applicant shows a next interview that nobody planned',
 happens='A To-Do planned with Schedule Activity makes Next Interview show today, the next quarter of an hour. Seen after the real interview was done (24 Dec 18:15) and on an applicant who never had an interview (18:30).',
 should='Next Interview shows the first planned meeting that is not done, and is empty without one.',
 repeat='Open an applicant, press Schedule Activity, choose To-Do, due in five days, save. After ten seconds look at Next Interview.',
 cause='Proven: workflow "Recruitment - The next interview" 6b2ac333f628c04aa3d14912, step "The first meeting that is not done", takes any scheduled activity of the applicant with a Meeting Start and does not ask for the type Meeting. The activity form gives every new activity a hidden Meeting Start (field 6ab2102be43d174ab3754828, now rounded up to 15 minutes). The due date of the to-do is overwritten as well: that is the finding of master about workflow 6b2c3db7e4b29d3f7dd7cd30.',
 where='Applicants > Next Interview; workflow 6b2ac333f628c04aa3d14912 on Activities',owner='Casimir',
 effect='A recruiter prepares for an interview that does not exist, or misses that none is planned.',
 evidence=['Applicants 4f6a52d7 (Aisyah), 0622adac (Badrul)','Activities 4b8ac8ce, b3e2a894','runs 6b2cf02af628c04aa373d2e7, 6b2cf03bffa867db910b1697','shots/hr/hr02-8-next.jpg, hr03-next.jpg'],seen_twice=True)
v.flow('HR-02','bug','From the job to the employee everything is carried over: stage, counts, hire date, CV, contact and first version. But a to-do on the applicant is taken for an interview and gets the wrong date.',
 ['Applicants: TEST UAT HR Aisyah','Employees: TEST UAT HR Aisyah','Recruitment Sources: LinkedIn (Field Technician)','Job Boards: TEST UAT HR Job board','Applicant Tags: TEST UAT HR Shortlist','Activities: Interview: TEST UAT HR Aisyah'])
v.note('Meeting on an applicant opens with Invite the Applicant ticked, so an invitation goes out unless somebody unticks it (seen in the window, not sent).')
v.save()
