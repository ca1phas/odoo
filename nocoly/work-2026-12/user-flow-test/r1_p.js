const TPL=async()=>(await api.find('Projects',P,['Name','Is Template','Analytic Account','Task Count','Timesheets'],{where:{'Is Template':'on'},pageSize:30}));
