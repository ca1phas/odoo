# The emails of EMS: one look for all

18 emails in 16 workflows, live since 26 December 2026: quotation and order confirmation 16:05, the other sixteen 16:30 to 16:36.
In front of each email step stands one new code step that dresses the words of the step before it. Recipients, copies, subject,
sender, reply address, attachments and conditions were not touched.

## Rules for the wording

1. Every email goes through design() in design.js. None has a look of its own.
2. Title = document and number: "Invoice INV/2026/00063". Without a number: "Statement of account". To applicants: "Your application:
   Sales Manager", "Your interview: Sales Manager". To a driver: "Vehicle JTR 2048".
3. The box, in this order: the amount, large ("Total"; "Amount due" when a part is paid; "Total due" on a statement), then dates
   ("Due date", "Valid until", "Delivery date", "Receipt date", "Payment date", "Statement date"), then references ("Payment
   reference", "Your reference"). What is empty is left out.
4. Dates DD/MM/YYYY, amounts RM 1,234.00.
5. Greeting: "Hello,". Question: "Do you have a question, or should something be changed? Just reply to this email." File: "The invoice is
   attached as a PDF." Signature: "Kind regards," then the person, if known, and the company.
6. What a person typed or changed stays word for word, with its own greeting and closing; then no second closing is added. Only the
   standard texts are replaced, by exact match.
7. One exception to 5: the refusal asks "Would you like to know more about our decision, or do you think we made a mistake? Just reply to
   this email."

## Change the look everywhere (in the folder uft)

1. Edit design.js (look, shared sentences) or the own part of one email.
2. node mail/try_all.js shots one: runs 35 variants through the live word steps with invented data, checks them and draws
   /dev/shm/mail-1.png. Without "one": a picture of every variant. node mail/same.js: does the quotation still look as in
   design.v1.js, the version that is live there?
3. python3 mail/apply.py all: tries every email as a draft and throws it away. python3 mail/apply.py all --publish: live.
   Single ones by name: python3 mail/apply.py invoice till --publish. What is up to date is not saved again.
4. python3 mail/runs.py "2026-12-26 16:30": runs of these workflows since then, and which failed.

Do not run apply_quotation.py again: it would add a second step. apply.py keeps the quotation and the order confirmation up to date too.
python3 mail/verify.py: the live workflows against the copy from before the change (mail/live).

mails.py says what each look step reads. When a colleague changes the words in a workflow: python3 mail/live.py, then step 2. A sentence
that is no longer recognised goes out as it is, in the same design.

## The emails

| Name for the script | Workflow | Id | New step | Version before | Own part |
|---|---|---|---|---|---|
| proforma | Sales - Send a pro-forma invoice | 6b2bc7ade4b29d3f7daa2959 | The look of the pro-forma email 6b2f7b10ffa867db91a648f1 | 6b2bc7fee4b29d3f7daa35b2 | proforma.js |
| till | Point of Sale - Send Receipt | 6b2b5f4ae4b29d3f7d432251 | The look of the receipt email 6b2f7b26f628c04aa337f99e | 6b2b9409fde3866cd81afa15 | till.js |
| einvoice-no | Point of Sale - A customer asks for an e-invoice | 6b2b5abae4b29d3f7d3f3c38 | The look of the email why not 6b2f7bf1fde3866cd808836c | 6b2b5e0effa867db9106dfc8 | einvoice.js |
| einvoice-late | Point of Sale - A customer asks for an e-invoice | 6b2b5abae4b29d3f7d3f3c38 | The look of the email that it takes longer 6b2f7bfaffa867db91a66ef2 | 6b2b5e0effa867db9106dfc8 | einvoice.js |
| einvoice-later | Point of Sale - The e-invoice a customer asked for is ready | 6b2b5bb9fde3866cd8efca16 | The look of the email that it takes longer 6b2f7c23fde3866cd8089446 | 6b2b5bdcffa867db9103f24f | einvoice.js |
| rfq | Purchase - Send RFQ | 6b2a8ad7ffa867db9166ae7f | The look of the email 6b2f7b80fde3866cd80876f5 | 6b2c73a6ffa867db91b1dc9f | purchase.js |
| purchase | Purchase - Send PO | 6b2a8b0fe4b29d3f7d891d94 | The look of the email 6b2f7b9dfde3866cd8087b57 | 6b2e6a3fbecccd95cfda02ee | purchase.js |
| reminder | Purchase - Send Reminder | 6b2bae4ff628c04aa386a5fe | The look of the email 6b2f7bb9fde3866cd8087eee | 6b2e6a50e4b29d3f7dfb9b8e | purchase.js |
| delivery | Inventory - A delivery that is done is emailed to the customer | 6b2b7bacf628c04aa3531394 | The look of the email 6b2f7bd3f628c04aa3380de0 | 6b2b7cc1fde3866cd804646d | delivery.js |
| driver | Fleet Sub - Email the driver of a vehicle | 6b2b5b6be4b29d3f7d3fd846 | The look of the email 6b2f7b69e4b29d3f7d16f207 | 6b2b5b7be4b29d3f7d3fe511 | driver.js |
| invoice | Send one invoice | 6aed2c1e9ba1780c7247436d | The look of the invoice email 6b2f7c3dfde3866cd80895d7 | 6b2ac069ffa867db918fcc41 | invoice.js |
| payment | Invoicing - Send Receipt | 6b2abf4abecccd95cfb2c1fa | The look of the email 6b2f7b39f628c04aa337fbbc | 6b2b9895fde3866cd821d126 | payment.js |
| statement | Invoicing Sub - Email a statement of account | 6b2ac606becccd95cfb9e29b | The look of the email 6b2f7b51f628c04aa337ffbf | 6b2ad5c0ffa867db91aca700 | statement.js |
| stage | Recruitment - Email of a stage | 6b2abd98e4b29d3f7db4e98d | The look of the email 6b2f7c54f628c04aa3383ca3 | 6b2ac31cbecccd95cfb7de7b | applicant.js |
| refusal | Refuse | 6b2037eea7d279fdd1bfd68a | The look of the email 6b2f7c6bffa867db91a68cc6 | 6b2b98c8ffa867db91205c0c | applicant.js |
| interview | Recruitment - Plan an interview | 6b2ac35dfde3866cd8701c52 | The look of the email 6b2f7c8af628c04aa33853e0 | 6b2b98c7becccd95cf3601c0 | applicant.js |
| moved | Activities - People are told when a meeting is moved | 6b2fb511becccd95cf01d1e8 | The look of the email 6b2fb5b3e4b29d3f7d28d8df | (new, 26 Dec 20:41) | applicant.js |
| quotation | Send Quotation | 6ab0aac1789584ded3230fe1 | The look of the quotation email 6b2f7528fde3866cd8080996 | 6b2bc749fde3866cd88adc80 | quotation.js |
| order | Send Quotation | 6ab0aac1789584ded3230fe1 | The look of the order email 6b2f752ffde3866cd8080d2a | 6b2bc749fde3866cd88adc80 | quotation.js |

`moved` goes to an applicant who was invited by email when the interview gets another time, place or link ("New time for your interview: …"). Its words step writes {ask}
where the shared question of rule 5 goes; mails.py puts it in.

**Take one back** (in the folder uft), with the id and the version before from the table:

    python3 -c "from fixlib import *; undo('WORKFLOW ID', 'VERSION BEFORE')"

The two e-invoice answers of one workflow go back together; so do the quotation and the order confirmation.

## Where the Send windows take their standard texts (not changed)

| Window | Field | Made in |
|---|---|---|
| Orders, Send | Message | function field Standard Message on Orders, 6b2aaa7bee32e0febcf07d8a |
| Orders, Send Pro-Forma Invoice | Pro-Forma Message | function field Standard Pro-Forma Message on Orders, 6b2bc06a60452c88e55807cb |
| Applicants, Refuse | Email Subject, Email Text | the chosen record of Refuse Reasons |
| Applicants, Meeting | Invitation | fixed default inside the button Meeting |
| Applicants, a new stage | no window | records of Recruitment Stages |
| Statements of Account | Message, no window | Reminder Levels, Message; written by Invoicing Sub - Make a statement of account |
| Vehicles, Email the Drivers | Email Subject, Email Text | no standard text |
| Invoices, Payments, Purchase Orders, Transfers, till | no text to type | code of the workflow |

These windows still show the old wording ("amounting in"). The improved words go out when nobody changes the text.

## Open

- The quotation and the order confirmation show "Your reference" above the date; rule 3 has the date first. In quotation.js swap the last
  two entries of facts, then: python3 mail/apply.py quotation order --publish
- The footer shows company and email address only, in all 18. design() also takes address and phone; HAP knows the fields (comment in
  mails.py), but no run has read them yet.
- No email was sent while building. Nobody has seen the sixteen in a real mailbox yet.
