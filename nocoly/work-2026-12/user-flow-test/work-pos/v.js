await ems.list('POS Payments','Unpaid Orders'); await sleep(1500); log((await ems.listRows()).slice(0,5)); log((await page.locator('body').innerText()).slice(0,500)); await ems.shot('fix-unpaid');
