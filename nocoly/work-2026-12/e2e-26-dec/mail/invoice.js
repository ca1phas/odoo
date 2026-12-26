// THIS EMAIL: an invoice or a credit note
var credit = text(input.kind) === 'credit note', paid = /already paid/.test(text(input.payment)) || (text(input.kind) !== 'credit note' && num(input.total) > 0.004 && text(input.amount_due) !== '' && Math.abs(num(input.amount_due)) < 0.005), due = day(input.due), number = text(input.number);
var today = new Date(new Date().getTime() + 8 * 3600000).toISOString().slice(0, 10), late = text(input.due).slice(0, 10) < today;           // the day in Malaysia
var total = money(num(input.total), input.symbol), part = !credit && !paid && Math.abs(num(input.amount_due) - num(input.total)) > 0.004, ref = credit || paid ? '' : text(input.payment_reference);
var ask = credit ? '' : paid ? ' It is already paid. Thank you!' : (due && !late ? ' Please pay it by ' + due : ' Please pay it as soon as you can') + (ref ? ' and give the payment reference below.' : '.');
output = { html: design({
  company: input.company, email: input.company_email, phone: input.phone, address: input.address, button: 'Pay now',
  words: 'Hello,\n\nHere is your ' + (credit ? 'credit note ' : 'invoice ') + number + '.' + ask + '\n\n' + text(input.pay) + '\n\n' + ASK + '\n\n' + text(input.signature),
  title: (credit ? 'Credit note ' : 'Invoice ') + number, preview: (credit ? 'Your credit note for ' : 'Your invoice for ') + total + (credit || paid || !due || late ? '.' : ', due on ' + due + '.'),
  facts: [part ? ['Amount due', money(num(input.amount_due), input.symbol), 1] : ['Total', total, 1], ['Total', part ? total : ''], ['Due date', credit || paid ? '' : due], ['Payment reference', ref], ['Your reference', input.reference]],
  files: pdf(credit ? 'credit note' : 'invoice') }) };
