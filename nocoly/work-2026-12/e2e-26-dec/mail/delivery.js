// THIS EMAIL: a delivery has left
var link = flat(input.link), order = flat(input.order);
var words = text(input.body).replace(/^Hello [^\n]*,/, 'Hello,')
  .replace(/We are glad to inform you that your order has been shipped\.( Your tracking reference is [^\n]+\.)?(?=\n|$)/, function () { return 'Good news: your order is on its way.' + (/^https?:\/\/\S+$/.test(link) ? '\n\nTrack your delivery: ' + link : ''); })
  .replace('Please find your delivery order attached for more details.', ASK).replace(/\n\nThank you,(\n[^\n]*)?$/, '');
output = { html: design({
  company: input.company, email: input.company_email, phone: input.phone, address: input.address, words: words,
  title: 'Delivery order ' + text(input.number), preview: 'Your order is on its way.',
  facts: [['Your order', /^S\d{4,}/.test(order) ? order : ''], ['Carrier', flat(input.carrier)], ['Tracking number', flat(input.tracking)]], files: pdf('delivery order') }) };
