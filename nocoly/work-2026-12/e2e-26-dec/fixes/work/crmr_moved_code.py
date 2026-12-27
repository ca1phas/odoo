"""The code of the two steps that say what is new about a meeting (LOST-14). Tried offline by crmr_moved_check.js"""
NEWS = r"""// A meeting is new, was moved or got another place: do the people in it know that already, and what are they told?
// told = what they know, as this step wrote it last time (Meeting Told (Service)): [when, place, link, people]. Nothing there: a new meeting, which the notice of a new
// activity tells, or one from before 26 December 2026. Odoo: calendar.event.write writes to the attendees when the start changes and lies ahead.
// Out: note ('1': remember told) · tell ('1': it is news) · people ('1': this workflow tells them; '0': it was handed over in the same save, and the notice about that has
//      the new time, place and link) · words (the notice) · what (time, place, link: which of them changed) · start, end, when, place, link (for the email to an applicant)
function said(v) { v = String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim(); return v === 'null' || v === 'undefined' ? '' : v; }
function ticked(v) { v = said(v); return parseFloat(v) === 1 || v === 'true'; }
function two(n) { return ('0' + (n || 0)).slice(-2); }
function at(v) { var m = /(\d{4})-(\d\d?)-(\d\d?)(?:[ T]+(\d\d?):(\d\d))?/.exec(said(v)); return m ? m[1] + '-' + two(m[2]) + '-' + two(m[3]) + ' ' + two(m[4]) + ':' + two(m[5]) : ''; }
function day(t) { return t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4); }
function hour(t) { var h = Number(t.slice(11, 13)); return two(h % 12 || 12) + t.slice(13, 16) + (h < 12 ? ' AM' : ' PM'); }
function minutes(t) { return t ? Date.UTC(+t.slice(0, 4), t.slice(5, 7) - 1, +t.slice(8, 10), +t.slice(11, 13), +t.slice(14, 16)) / 60000 : NaN; }
var all = ticked(input.allday), from = at(input.start), to = at(input.end), place = said(input.place), link = said(input.link), now = at(input.now), people = said(input.people);
if (!to || (all ? to.slice(0, 10) < from.slice(0, 10) : to <= from)) to = '';
var one = !to || day(to) === day(from), when = !from ? '' : all ? day(from) + (one ? '' : ' to ' + day(to)) + ', all day' : day(from) + ' ' + hour(from) + (to ? ' to ' + (one ? '' : day(to) + ' ') + hour(to) : '');
var over = !from || (all ? (to || from).slice(0, 10) < now.slice(0, 10) : (to || from) < now);
var old = null; try { old = JSON.parse(said(input.told)); } catch (e) {} if (!old || old.length !== 4) old = null;
var fresh = !old && minutes(now) - minutes(at(input.made)) < 3;                      // just made
var time = !!old && old[0] !== when, room = !!old && old[1] !== place, join = !!old && old[2] !== link, other = !!old && old[3] !== people;
var news = !over && (old ? time || room || join : !fresh);
var gets = []; if (room && place) gets.push('a new place'); if (join && link) gets.push('a new link');
var lead = [time ? 'has been moved' : '', gets.length ? 'has ' + gets.join(' and ') : ''].filter(Boolean).join(' and ') || 'has changed';
var gone = (room && !place ? ' It no longer takes place at ' + old[1] + '.' : '') + (join && !link ? ' The earlier link is no longer used.' : '');
output = {
  note: fresh || news || (other && !over) ? '1' : '0', tell: news ? '1' : '0', people: other ? '0' : '1',
  told: JSON.stringify([when, place, link, people]), what: [time ? 'time' : '', room ? 'place' : '', join ? 'link' : ''].filter(Boolean).join(',') || '-',
  words: 'Your meeting ' + lead + ': ' + said(input.about) + ', ' + (time ? 'now ' : '') + when + '.' + (said(input.doc) ? ' ' + said(input.doc) + '.' : '') + (place ? ' Place: ' + place + '.' : '') + gone + (link ? ' ' + link : ''),
  start: all || !to ? '-' : from + ':00', end: all || !to ? '-' : to + ':00',
  when: when.replace(/^(\d\d)\/(\d\d)\/(\d{4})/, function (d, a, b, c) { return d + ' (' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(Date.UTC(+c, b - 1, +a)).getUTCDay()] + ')' + (all ? '' : ','); }),
  place: place, link: link
};
"""
MAIL = r"""// The words of the email that tells an applicant the new time, place or link of the interview. what = which of them changed: time, place, link ('-': not known).
// {ask} is the question that stands in every email; the next step puts it in (mail/design.js). Out: send, subject, content, sender, reply.
function text(v) { v = v === undefined || v === null ? '' : String(v).trim(); return v === 'null' ? '' : v; }
function person(v) {                                                         // a member field gives names, as a list
  var t = text(v);
  if (t.charAt(0) === '[') { try { t = JSON.parse(t).map(function (x) { return typeof x === 'object' && x ? x.fullname || x.name || '' : x; }).join(', '); } catch (e) { t = ''; } }
  return t;
}
function address(v) { var m = text(v).match(/[^\s"',;<>\[\]{}:]+@[^\s"',;<>\[\]{}:]+\.[^\s"',;<>\[\]{}:]+/); return m ? m[0] : ''; }
var job = text(input.job), company = text(input.company) || text(input.anycompany), what = text(input.what).split(','), place = text(input.place), link = text(input.link);
function has(k) { return what.indexOf(k) >= 0; }
var time = has('time'), mine = 'our interview' + (job ? ' for the job "' + job + '"' : ''), title, say, parts = [];
if (time) parts.push('time'); if (has('place') && place) parts.push('place'); if (has('link') && link) parts.push('link to join');
if (time) {
  title = 'New time for your interview';
  say = 'We have moved y' + mine + '. ' + (parts.length > 1 ? 'These are the new ' + parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] + '; the earlier ones no longer apply.' : 'This is the new time; the earlier one no longer applies.');
} else if (has('place') || has('link')) {
  title = 'New ' + (has('place') ? 'place' : 'link') + ' for your interview';
  say = 'Y' + mine + (parts.length ? ' has a new ' + parts.join(' and a new ') : link ? ' will be online' : ' no longer takes place where we wrote before') + '. The time stays the same.';
} else { title = 'Your interview has changed'; say = 'Something about y' + mine + ' has changed. This is how it is now.'; }
output = { send: address(input.email) ? '1' : '0', subject: title + (job ? ': ' + job : ''), content: 'Hello,\n\n' + say + '\n\n{ask}\n\n--\n' + (person(input.recruiter) || 'The HR Team'), sender: company || 'The HR Team', reply: address(input.person) || address(input.companyemail) };
"""
if __name__ == '__main__':
    import json, sys; json.dump({'NEWS': NEWS, 'MAIL': MAIL}, open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/crmr_moved_code.json', 'w'))
