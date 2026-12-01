# Rules for work on the WMS POC

For everyone who works on this POC: people, and AI sessions such as Claude Code or Codex. Read this page and [`STATUS.md`](STATUS.md) before you change anything.

The rules in the repository's root `CLAUDE.md` (Never, Always, Saving controls) apply to the POC app too, except those about ERP Master's build scripts and `nocoly/build/ids.json`.

## Before you start

1. Take the next step from `STATUS.md`. Write your role, your name and the date under **Working on it**, for example `Builder (Travis), 27 Nov 2026`, and clear it when you stop. Use the same `Role (Name)` in the **Who** column of the log and on the **Last updated** line.
   - **Set your name once** on your computer: `git config --global wmspoc.name "<your name>"`.
   - **AI sessions fill it in for you.** They read `git config wmspoc.name`, or `git config user.name` if that is empty, and ask you only when both are empty.
   - **Write only your own name,** never someone else's. Older rows name roles only.
2. One Builder works in the POC app at a time, and never with several AI agents in parallel. HAP does not protect concurrent edits: a later save silently overwrites an earlier one.
3. Read every element (field, business rule, button, workflow, view, page) again before you change or delete it, even one you made. Someone may have changed it in the UI since.

## Where you may change things

- **The POC app:** yes, within the current stage of [`PLAN.md`](PLAN.md).
- **The EMS master:** never, not even to fix a fault you find. Record the fault in `STATUS.md` for the EMS App Owner.
- **Anything else** (other apps, organisation settings, external services, messages to the client): only after the POC Lead approves that action.
- **Deleting in the POC app:** only what the current stage lists. Anything else is disabled or renamed `ZZ obsolete – …`, and reported.

## How to build

- **Native first.** Use native field types, views, business rules, buttons and workflow nodes. Use a Code Block step, plugin view or Compute only when native cannot do it, and write the reason in `STATUS.md`.
- **Keep the demos simple:** few roles and worksheets. Show what the platform can do, not production depth.
- **Plans go by stage, each with a "done when"**, never by week or date.
- **Stock changes only by posting** (receipt, delivery, scrap, count apply). Never edit Stock Balances or the Stock Ledger directly. See the Inventory build rules in [`EMS-BASELINE.md`](EMS-BASELINE.md#inventory-build-rules).
- **HAP CLI on Windows:** set `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1`.
- **English base, Chinese only in the language pack.** A field added with the HAP CLI or API gets a Chinese placeholder hint by default (the Chinese for "Enter a number", "Please select", "Please select date" or "Please select a member"), which then shows to English users. Set an English `hint` when you add the field (or right after, with `hap app-editor` `field.update`), and put the Chinese in the language pack.
- **Role buttons are set in the role editor, not the CLI.** `hap app role create-fine` and `set-permissions` drop button settings, and `hap app role permissions` reads them as empty. After rebuilding a role with the CLI, switch its buttons off again in the role editor (Action tab) and check them in the role preview.
  - **Giving a role one more sheet** (checked 30 Nov 2026, hap-cli 0.9.18): `hap app role set-permissions <app> <role> --permission-way 0 -P '[<one sheet rule>]'` changes only that sheet. The other sheets' rules and button settings stayed as they were: compared whole before and after, and checked in the role preview. Button settings of the sheet you list are still not written.
  - **Do not save a role in the role editor without checking it first.** On 30 Nov the editor showed Sales Manager's Transfer as Edit All and Delete All, while the stored rule and the role preview are read-only. Saving there could widen the role.
- **The role preview applies to your whole account.** While "Select Role" previews a role, admin calls from the CLI are refused. End the preview before you run the CLI.
- **A count step needs its action when it is added.** `hap workflow node add <flow> --type 9` without `-a 107 --app-id <sheet>` answers HTTP 500. It also leaves the flow's draft unreadable, so every later read answers HTTP 500. Discard the draft with `hap workflow rollback <flow> -y` (no version id); the published version keeps running. A flow that was never published cannot be discarded that way.
- **A relation field's list of existing records ignores the role's record range** (checked 30 Nov 2026). It follows the field's own setting, Operation Settings → Select existing records: **All** or **Viewable** (`advancedSetting.searchrange` "1" or "0"; the HAP CLI writes "1" for a new relation field). On every form that portal users fill in, set **Viewable**, and narrow the list with a Link View or a filter. After changing a form, reload open portal pages before you test: an open page may keep the old settings.
- **Records written with an app's authorization key** (API V3) show Created by **API** and have no Owner (checked 1 Dec 2026). A flow that copies the creator into a member field, such as the online order intake's Salesperson, writes API there too.
- **Never delete a workflow that calls a sub-process copy** made with `hap workflow copy --sub-process`. Deleting it also deletes the copy's nested sub-processes, which the original flow may share (this broke Check Availability once, on 29 Nov 2026). Turn the flow off instead.
- **References:**
  - known CLI traps: `nocoly/TRAPS-HAP-CLI-0.9.md` on branch `claude/ems-parallel-build`;
  - what native HAP can do: `nocoly/native-replica/native-catalogue/` on branch `claude/odoo-native-replica`.

## How to check

- **A success message is not proof.** Read the result back, and check every finished step in the HAP UI with the role that will use it. Never claim a UI check you did not do.
- **A timeout often means the change was made.** Read back before you retry.
- **Keep facts apart:**
  - *Verified*, with the date and how it was checked;
  - *Client request*;
  - *Documented*, from the help pages and not tested here;
  - *Assumption*.

## What goes into this repository

- English only.
- No client name while the repository is public. Use the code name "WMS POC".
- No passwords, API keys, tokens, AppKey/Sign pairs or personal contact details. Write where a secret is kept, never the secret.
- No export packages (`.mdy`) or other binaries. They carry the app's configuration and records.
- Roles, plus the name each person sets for themselves in `STATUS.md` (see **Before you start**). The repository is public, so that name is public too: a first name or a nickname is enough. No other personal details.
- Commit to branch `claude/wms-poc`, or another branch the POC Lead agrees. The repository owner merges.

## When you stop

Update `STATUS.md`:
- the **Last updated** line at the top, with the date and who you are, for example `Last updated: 29 Nov 2026, by Builder (Travis).` Change it on every update, however small, so the file always shows who touched it last;
- what you did;
- what you verified, and how;
- what is still open;
- the next step.
