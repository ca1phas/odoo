log('window: ' + (await vwin()).slice(0, 300)); await pic('close2');
const s = await api.get('Sessions', '42c4cbc1-179f-4cad-9f6d-4fcdcec84e87', ['Session ID', 'Status', 'Closing Cash Counted', 'Closing Difference', 'Closing Date', 'Journal Entries']); log(J(s)); log(errsNow());
