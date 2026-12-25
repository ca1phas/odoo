await ems.open('POS Presets','18800481-5984-4062-a979-40f630790f3e'); log(await ems.readForm()); await ems.shot('b9_preset'); log(await ems.buttons());
