const l=await api.related('Vehicles',CAR[3],'Contracts',['Name','Reference','Status','Contract Start Date','Contract Expiration Date']); for(const x of l) log(JSON.stringify(x).slice(0,250));
log(await costs(3)); await ems.shot('now');
