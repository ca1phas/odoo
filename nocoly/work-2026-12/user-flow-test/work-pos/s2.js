await ems.open('POS Configs', SHOP); log(await ems.buttons());
log((await T.open(TILL)).slice(0,900));
await ems.shot('fix-till0');
