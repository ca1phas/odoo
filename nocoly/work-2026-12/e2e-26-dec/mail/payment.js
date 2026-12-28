// THIS EMAIL: the receipt of a payment, the advice of one we made, or the confirmation of a refund
var title = flat(input.title) || 'Payment Receipt', name = title.charAt(0) + title.slice(1).toLowerCase(), amount = money(Math.abs(num(input.amount)), input.symbol);
var said = { 'Thank you for your payment': 'Thank you for your payment. We have received it.', 'We have processed your payment': 'We have made a payment to you.',
  'We have processed your refund': 'We have paid your refund.', 'Thank you for your refund': 'Thank you for your refund. We have received it.' };
var words = text(input.body).replace(/^Dear [^\n]*,/, 'Hello,')
  .replace(/(Thank you for your payment|We have processed your payment|We have processed your refund|Thank you for your refund) of [^\n]+? Please find the [^\n]+ attached\./, function (_, s) { return said[s]; })
  .replace('Do not hesitate to contact us if you have any questions.', ASK).replace(/\n\nBest regards,$/, '');
output = { html: design({
  company: input.company, email: input.company_email, phone: input.phone, address: input.address, words: words,
  title: name + ' ' + flat(input.number), preview: name + ' for ' + amount + '.',
  facts: [['Total', amount, 1], ['Payment date', day(flat(input.date))], ['Payment for', input.memo]], files: pdf(name.toLowerCase()) }) };
