from fixlib import *
log_fix('crm','CRM-B17','done',
"The filters above All Opportunities work at once: choose a team, click beside the list, and only that team's opportunities are shown. The Query button is gone from this view.",
"All Opportunities 上方的筛选现在即选即生效：选好销售团队，点一下列表外面，就只显示该团队的商机。此视图不再有 Query 按钮。",
objects=['view Leads > All Opportunities (setting enablebtn 1 -> 0)'],
undo="set enablebtn of the view back to '1' (backup in fixes/backup)",
test='Browser: fault repeated first (first Query sent no team, second did); then without the button one team, two teams, revenue 5000 to 7000, filter cleared; My Pipeline compared',
seen='One team 73 -> 2, two teams 6, with revenue 1, cleared 73 again. Cause: the platform takes the chosen teams only when the list closes, and a press on Query is sent before that; My Pipeline, which has no Query button, never had the fault',
left='Other views in the app with a Query button and a filter on several related records may do the same; not looked at.',
records=[])
log_fix('crm','CRM-B14','done',
"Activities made by a plan are due at 09:00 of their day, and the reminder comes 15 minutes before the due time, so at 08:45 on the day itself and no longer the night before.",
"由计划产生的活动，到期时间是当天 09:00；提醒在到期前 15 分钟发出，也就是当天 08:45，不再是前一晚。",
objects=['workflow Create Activity from Typed Launch Step 6ab3688b94093ab76be38d5c (changed by the worker before)'],
undo="undo('6ab3688b94093ab76be38d5c','6b2b0c6dffa867db91d55d19')",
test='Browser: plans started for a contact and for an order, due times read; an activity by hand due 25 Dec 13:54, run history of Activity Due Reminder 6ab10ee694093ab76bcccf21',
seen='Plan activities due 28 Dec 2026 09:00 and 25 Mar 2027 09:00; the reminder for 13:54 ran at 13:39:00',
left='The reminder of a plan activity at 08:45 itself has not been seen yet: first one is TEST UAT CRM welcome call on 26 Dec. 26 planned activities made before the repair are still due at midnight and are reminded the night before.',
records=['TEST UAT CRM r3 reminder'])
