// The look of every email EMS sends. The words come from the step before; this step only dresses them: heading, box with the key facts, button, signature, footer.
// Same code in every workflow, only the part "THIS EMAIL" differs. Colours: brand guide of MINGDAO / NOCOLY (brand blue 1677FF, text link 0060E7, ground F5F9FE).
// No line break may stand in the result: the platform turns each one into <br/>. ES5 only (Node 10).
function text(v) { return v === undefined || v === null ? '' : String(v).replace(/\r/g, '').trim(); }
function esc(v) { return text(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function day(v) { var m = text(v).match(/(\d{4})-(\d\d)-(\d\d)/); return m ? m[3] + '/' + m[2] + '/' + m[1] : text(v); }
// The same words in every email (rules: mail/README.md)
var ASK = 'Do you have a question, or should something be changed? Just reply to this email.';
function pdf(what) { return 'The ' + what + ' is attached as a PDF.'; }
function flat(v) {                                    // a field that arrives as a list or an object: its text
  while (v && typeof v === 'object') v = Object.prototype.toString.call(v) === '[object Array]' ? v[0] : (v.value || v.name || '');
  var s = text(v); if (/^[\[{]/.test(s)) { try { return flat(JSON.parse(s)); } catch (e) {} }
  return s === 'null' || s === 'undefined' ? '' : s;
}
function num(v) { return parseFloat(flat(v).replace(/[^0-9.\-]/g, '')) || 0; }
function money(n, symbol) { var p = Math.abs(n).toFixed(2).split('.'); return (flat(symbol) || 'RM') + ' ' + (n < 0 ? '-' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + p[1]; }
function call(v) { return (flat(v).match(/\+?\d[\d ()-]{6,}\d/) || [''])[0]; }                  // the phone number in a line of contact data
// A closing that stands in a typed text ("Best regards," with or without a name under it) is used in place of ours: no email closes twice
var CLOSE = /^((?:(?:best|kind|kindest|warm|warmest|with (?:best|kind)) (?:regards|wishes)|regards|(?:yours )?(?:sincerely|faithfully|truly)|many thanks|thank you|thanks|cheers|see you soon|best)[ \t]*([,.!]?))[ \t]*(?:\n([^\n]{1,60}(?:\n[^\n]{1,60}){0,4}))?$/i;
function design(o) {
  var F = "font-family:Inter,-apple-system,'Segoe UI',Roboto,Arial,'Microsoft YaHei',sans-serif;", ink = '#0B1F3A', soft = '#5B6B82';
  var link = '', label = '', name = '', body = [];
  text(o.words).replace(/\r/g, '').split(/\n{2,}/).forEach(function (p) {
    p = p.trim(); if (!p) return;
    var sign = p.match(/(?:^|\n)--\s*\n([\s\S]*)$/); if (sign) { name = sign[1].trim(); p = p.slice(0, p.length - sign[0].length).trim(); if (!p) return; }
    var l = p.match(/^([^\n:]{2,40}):\s*(https?:\/\/\S+)$/); if (l && !link) { label = l[1]; link = l[2]; return; }
    body.push(p);
  });
  var close = 'Kind regards,', end = (body[body.length - 1] || '').match(CLOSE);
  if (end && (end[3] ? end[3].charAt(0) === end[3].charAt(0).toUpperCase() : end[2] === ',' || /regards|wishes|sincerely|faithfully|truly/i.test(end[1]))) { body.pop(); close = end[1]; if (end[3]) name = end[3] + (name ? '\n' + name : ''); }
  var linked = function (t) { return esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#0060E7;text-decoration:underline">$1</a>').replace(/\n/g, '<br/>'); };
  var P = body.map(function (p) { return '<p style="margin:0 0 16px 0;' + F + 'font-size:16px;line-height:1.6;color:#26364D">' + linked(p) + '</p>'; });
  var facts = (o.facts || []).filter(function (f) { return text(f[1]); }).map(function (f, i, a) {
    var line = i < a.length - 1 ? 'border-bottom:1px solid #DCE8FA;' : '';
    return '<tr><td style="' + line + 'white-space:nowrap;padding:11px 0;' + F + 'font-size:14px;line-height:1.4;color:' + soft + '">' + esc(f[0]) + '</td><td align="right" style="' + line + 'padding:11px 0 11px 16px;' + F + 'font-size:' + (f[2] ? '20px' : '15px') + ';' + (/\S{25}/.test(text(f[1])) ? 'word-break:break-all;' : '') + 'line-height:1.4;font-weight:' + (f[2] ? '700' : '600') + ';color:' + ink + '">' + esc(f[1]) + '</td></tr>';
  }).join('');
  var box = facts ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F5F9FE;border-radius:10px;margin:6px 0 22px 0"><tr><td style="padding:7px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + facts + '</table></td></tr></table>' : '';
  var button = link ? '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:2px 0 10px 0"><tr><td align="center" bgcolor="#1677FF" style="border-radius:8px"><a href="' + esc(link) + '" target="_blank" style="display:inline-block;padding:14px 30px;' + F + 'font-size:16px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:8px">' + esc(o.button || label) + '</a></td></tr></table><p style="margin:0 0 22px 0;' + F + 'font-size:13px;line-height:1.5;color:' + soft + '">If the button does not open, use this link:<br/><a href="' + esc(link) + '" style="color:#0060E7;word-break:break-all">' + esc(link) + '</a></p>' : '';
  var files = o.files ? '<p style="margin:0 0 22px 0;' + F + 'font-size:14px;line-height:1.5;color:' + soft + '">' + esc(o.files) + '</p>' : '';
  var who = name.split('\n').map(text).filter(Boolean); if (text(o.company) && who.indexOf(text(o.company)) < 0) who.push(text(o.company));
  var bye = '<p style="margin:4px 0 0 0;' + F + 'font-size:16px;line-height:1.6;color:#26364D">' + esc(close) + who.map(function (w, i) { return '<br/>' + (i ? '<span style="font-size:14px;color:' + soft + '">' + esc(w) + '</span>' : '<strong style="color:' + ink + '">' + esc(w) + '</strong>'); }).join('') + '</p>';
  var foot = [text(o.company) ? '<strong style="color:#26364D">' + esc(o.company) + '</strong>' : '', esc(text(o.address).replace(/\s*\n\s*/g, ', ')), [esc(call(o.phone)), esc(o.email)].filter(Boolean).join(' &nbsp;|&nbsp; ')].filter(Boolean);
  return '<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:#EEF3FA">' + esc(o.preview || text(o.words).replace(/^[^\n]{0,60},\s*\n+/, '').replace(/\s+/g, ' ').slice(0, 90)) + '</div>'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#EEF3FA"><tr><td align="center" style="padding:24px 10px">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#FFFFFF;border-radius:14px;border:1px solid #DDE6F3;text-align:left">'
    + (!text(o.company) ? '' : '<tr><td bgcolor="#1677FF" style="border-radius:13px 13px 0 0;padding:18px 28px;' + F + 'font-size:17px;font-weight:700;color:#FFFFFF">' + esc(o.company) + '</td></tr>')
    + '<tr><td style="padding:28px 28px 26px 28px"><h1 style="margin:0 0 18px 0;' + F + 'font-size:25px;line-height:1.25;font-weight:700;color:' + ink + '">' + esc(o.title) + '</h1>'
    + (P[0] || '') + (P[1] || '') + box + button + P.slice(2).join('') + files + bye + '</td></tr>'
    + (!foot.length ? '' : '<tr><td style="border-top:1px solid #E6EDF7;padding:16px 28px 20px 28px;' + F + 'font-size:13px;line-height:1.6;color:' + soft + '">' + foot.join('<br/>') + '</td></tr>')
    + '</table></td></tr></table>';
}
