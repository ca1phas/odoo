from fixlib import *
log_fix('crm','CRM-B13','done',
"A plan started from the list Activity Plan Launches must say what it is for: About is required. Plans are offered only once that is known, so a plan for orders can no longer be started for nothing or for a contact.",
"从 Activity Plan Launches 列表启动计划时，必须填写 About（用途）。选定用途之后才会列出计划，所以订单用的计划不会再被用在空白或联系人上。",
objects=['field Activity Plan Launches > About 6b2b0a83ee32e0febcf0922e (required)','field Activity Plan Launches > Activity Plan 6ab362..3444 (picker offers nothing while the kind of document is not known)'],
undo='About: required off; Activity Plan: emptyRule of the second filter back from 3 to 1 (backup in fixes/backup)',
test='Browser: list with About empty; About = Lead without a lead; a contact plan for a contact; an order plan looked for on a contact and on an opportunity; plans started from an opportunity and from order S00888; run history',
seen='Empty: refused with "Please fill in About". Lead without a lead: "Choose what this plan is for." Order plans are not offered for a contact or an opportunity. The ordinary launches made their activities. Cause: the rule is skipped while all the fields it reads are hidden',
left='About offers Lead, but the field Lead is read-only on this form, so a plan for an opportunity can only be started from the opportunity itself (before today too). A plan chosen first and About changed afterwards is not checked again.',
records=['launches 00140, 00142, 00144 and two later ones','launch 46d7ae0a made before the change, about nothing'])
