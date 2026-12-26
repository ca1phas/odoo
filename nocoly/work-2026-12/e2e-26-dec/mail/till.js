// THIS EMAIL: the receipt of a sale, or of a refund, at the till
var sum = num(input.total) + num(input.rounding), refund = sum < 0, amount = money(Math.abs(sum));
var words = text(input.body).replace(/^Dear [^\n]*,/, 'Hello,')
  .replace(/Here is (?:your receipt|the receipt of your refund) \S+ amounting in RM [^\n]*\.(?=\n|$)/, refund ? 'Here is the receipt for your refund.' : 'Thank you for shopping with us. Here is your receipt.')
  .replace(/\n\nBest regards,(\n[^\n]*)?$/, '') + '\n\n' + ASK;
output = { html: design({
  company: flat(input.company) || 'The shop', email: flat(input.company_email), phone: flat(input.phone), address: flat(input.address), words: words,
  title: (refund ? 'Refund receipt ' : 'Receipt ') + flat(input.number), preview: (refund ? 'Your refund of ' : 'Your receipt for ') + amount + '.',
  facts: [['Total', amount, 1], ['Receipt date', day(flat(input.date))]], files: pdf('receipt') }) };
