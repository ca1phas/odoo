await ems.open('Transfers', 'a540d01f-ed0b-4a76-80f2-443f491c138c'); await sleep(3000); log(JSON.stringify(await ems.rows('Detailed Operations')).slice(0,900)); await ems.shot('byp2');
