// the contact's phone field holds one number: leave out an extension or a second number typed behind it
const raw = String(input.phone || '').trim();
const main = raw.replace(/\s*(?:\(?\s*(?:ext(?:ension|n)?|samb(?:ungan)?|x)\.?\s*:?\s*\d|#|;|,|\/|分机|转).*$/i, '').trim();
output = { phone: main.replace(/\D/g, '').length >= 6 ? main : raw };
