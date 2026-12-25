const id='660bb0a7-d2f8-4f8c-a779-70f5cd6bf7f6';
log(await api.get('Manufacturing Orders',id,['Reference','State','MO Readiness','Has Sub-Assemblies']));
log((await api.related('Manufacturing Orders',id,'Component Moves',['Product','Demand','Reserved Quantity','Status'])).map(m=>[m.Product,m.Demand,m['Reserved Quantity'],m.Status].join(' ')));
