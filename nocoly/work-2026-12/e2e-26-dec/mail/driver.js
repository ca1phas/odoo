// THIS EMAIL: a message somebody typed to the driver of a vehicle: word for word
var plate = flat(input.plate), car = flat(input.vehicle).split('/').filter(function (x) { return x.trim() && x.trim() !== plate; }).join(' ');
output = { html: design({
  company: flat(input.company), email: flat(input.company_email), phone: flat(input.phone), address: flat(input.address), words: input.body,
  title: 'Vehicle ' + (plate || car), facts: [['Vehicle', car], ['Licence plate', plate]] }) };
