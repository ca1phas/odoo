// THIS EMAIL: a statement of account, or a payment reminder
var reminder = /reminder/i.test(flat(input.title)), message = text(input.message), and = function (v) { return text(v).replace(/ /g, '\u00a0').split('\n').join(' and '); };
var words = text(input.body).replace(/^Dear [^\n]*,/, 'Hello,')
  .replace(/Your balance [^\n]*is [^\n]+ The attached statement lists every open item\.(?=\n\nDo not hesitate)/, message ? 'The statement lists every open item.' : 'Here is your statement of account. It lists every open item.')
  .replace(/Do not hesitate to contact us if you have any questions\.\n\nBest regards,$/, ASK);
output = { html: design({
  company: input.company, email: input.company_email, phone: input.phone, address: input.address, words: words,
  title: reminder ? 'Payment reminder' : 'Statement of account', preview: (reminder ? 'Still open: ' : 'Your balance: ') + and(input.total) + '.',
  facts: [['Total due', and(input.total), 1], ['Overdue', and(input.overdue)], ['Statement date', day(flat(input.date))]], files: pdf('statement') }) };
