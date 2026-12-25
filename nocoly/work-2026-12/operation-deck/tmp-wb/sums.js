const foot = () => F().evaluate(() => { const t = document.querySelector('.dk-listbox tfoot, .dk-list tfoot'); return t ? t.innerText.replace(/\s+/g, ' ').trim() : ''; });
const look = async (ref, keep) => { await go(ref); await view('List'); if (!keep) { await clear(); } await sleep(300); await quiet(); log(ref + (keep ? ' (as opened)' : ' (no filter)'), await total(), await foot()); };
