// THIS EMAIL: to an applicant: a stage is reached, a refusal, or an interview. A text that somebody typed or changed stays word for word
var job = text(input.job), company = text(input.company) || text(input.anycompany), own = company === text(input.anycompany), words = text(input.body), meeting = text(input.kind) === 'interview', firm = company.replace(/\.$/, '');      // own: the contact data read are this company's
var m, facts = [], preview = '', forJob = job ? ' for the job "' + job + '"' : '';
function sign(c) { var l = text(c).split('\n').filter(function (x) { return x.trim() && x.trim() !== company && !/^Email: /.test(x); }); return '\n\n--\n' + (l[0] || 'The HR Team'); }
function contact(c) { facts = [['Your contact', sign(c).slice(5)], ['Email', (text(c).match(/^Email: (\S+)$/m) || [])[1]]]; }
if (m = words.match(/^Hello,\n\nWe confirm we successfully received your application[^\n]*\.\n\nWe will come back to you shortly\.\n\nYour Contact:\n([\s\S]+?)\n\nWhat is the next step\?\nWe usually answer applications within a few days\.\n\nFeel free to contact us if you want a faster feedback or if you don't get news from us quickly enough \(just reply to this email\)\.$/)) {
  contact(m[1]); preview = 'We have received your application.';
  words = 'Hello,\n\nThank you for your application' + forJob + '. We have received it, and we usually answer within a few days.\n\n' + ASK + sign(m[1]);
} else if (m = words.match(/^Congratulations!\nYour resume has been positively reviewed\.\n\nWe just reviewed your resume, and it caught our attention\.[^\n]+\n\nYou will soon be contacted by:\n([\s\S]+?)\n\nSee you soon,\nThe HR Team\n\nWhat is the next step\?\nWe usually answer applications within a few days\.\nThe next step is either a call or a meeting in our offices\.\n\nFeel free to contact us if you want a faster feedback or if you don't get news from us quickly enough \(just reply to this email\)\.$/)) {
  contact(m[1]); preview = 'Good news about your application.';
  words = 'Hello,\n\nGood news: we have read your application' + forJob + ' and would like to talk with you.\n\nWe will contact you soon to agree on a call or a meeting in our office.\n\n' + ASK + sign(m[1]);
} else if (m = words.match(/^Hello,\n\nThank you for your interest in joining the [^\n]*team\. We wanted to let you know that, although your resume is competitive, our hiring team reviewed your application and did not select it for further consideration\.\n\nPlease note that recruiting is hard, and we can make mistakes\. Do not hesitate to reply to this email if you think we made a mistake, or if you want more information about our decision\.\n\nWe will, however, keep your resume on record and get in touch with you about future opportunities that may be a better fit for your skills and experience\.\n\nWe wish you all the best in your job search and hope we will have the chance to consider you for another role in the future\.\n\nThank you,\n([\s\S]+)$/)) {
  preview = 'Thank you for your interest in ' + firm + '.';
  words = 'Hello,\n\nThank you for your interest in ' + firm + '. We have read your application' + forJob + ' with care, and we are sorry to tell you that we have not chosen it this time.\n\n' +
    'Would you like to know more about our decision, or do you think we made a mistake? Just reply to this email.\n\nWe will keep your resume and contact you when a job comes up that fits you better.\n\nWe wish you all the best in your job search.' + sign(m[1]);
} else if (m = words.match(/^Dear [^\n]*,\n\nWe would like to thank you for your interest and your time\.\nWe wish you all the best in your future endeavors\.\n\nBest\n([\s\S]+)$/)) {
  preview = 'Thank you for your interest in ' + firm + '.';
  words = 'Hello,\n\nThank you for your interest in ' + company + ' and for your time.\n\nWe wish you all the best for the future.' + sign(m[1]);
} else if (m = words.match(/^Dear [^\n]*,\n\nWe would like to meet you about your application[^\n]*\.\n\n(?:Date: [^\n]*\n*)?(?:Place: [^\n]*\n*)?Please reply to this email if this time does not suit you\.\n\nSee you soon,\n([\s\S]+)$/)) {
  words = 'Hello,\n\nWe would like to meet you and talk about your application' + forJob + '.\n\n' + ASK + sign(m[1]);
}
if (meeting) {
  var place = text(input.place), link = text(input.link) || (place.match(/https?:\/\/[^\s<>"]+/) || [''])[0], from = text(input.start), to = text(input.end), date = new Date(from.slice(0, 10) + 'T00:00:00Z');
  var clock = function (t) { var h = +t.slice(11, 13); return ('0' + (h % 12 || 12)).slice(-2) + t.slice(13, 16) + (h < 12 ? ' AM' : ' PM'); }, one = from.slice(0, 10) === to.slice(0, 10);
  if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
  if (link) { place = place.replace(link, '').replace(/^[\s,:(-]+|[\s,:(-]+$/g, '') || 'Online'; }
  if (/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(from)) facts = [['Date', day(from) + ' (' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date.getUTCDay()] + ')'], ['Time', clock(from) + ' to ' + (one ? '' : day(to) + ', ') + clock(to)], ['Place', place]];
  else facts = [['Date', input.when], ['Place', place]];
  preview = (/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(from) ? day(from) + ' ' + clock(from) : text(input.when)) + (place ? ', ' + place : '');      // the same date and hour as in the box
}
output = { html: design({
  company: company, email: own ? flat(input.company_email) : '', phone: own ? flat(input.phone) : '', address: own ? flat(input.address) : '', words: words + (meeting && link && words.indexOf(link) < 0 ? '\n\nJoin the interview: ' + link : ''),
  title: text(input.subject).replace(/^Your Job Application/, 'Your application') || 'Your application', preview: preview, facts: facts }) };
