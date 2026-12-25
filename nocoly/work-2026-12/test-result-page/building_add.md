
## Found 25 Dec 2026, while repairing the findings of the user-flow test

- **A code test changes the live step at once.** `flowNode/codeTest` (hap-cli `flow_node.test_code`, `hap workflow node
  test-code`) sent to a published workflow replaces the results of the step in the version that runs, without a publish.
  A trial with other code took away three results that later steps read, and fifteen runs failed between 12:39 and 12:48.
  Try code outside the app with node; send a code test only the step's own code, and look afterwards that every result a
  later step reads is still defined.
- **A batch update has the limit of a code step.** *Request a Count* on a product with more than 100 lots at one place
  failed with `批量动作来源数据太多` (20006) at the step that updates the records a search found (15:45). Feed such a step in
  portions, or with a sub-process.
- **The company's workflow runs of the month**: `hap --profile nocoly workflow stats -c <organisation id>` gives
  `useExecCount` and `limitExecCount` for all apps together. Browser tests of EMS used 3,000 to 13,000 an hour.
- **A plug-in view shows the commit named in its settings**, `advancedSetting.plugin_attachement_info` =
  `{"SourceType":0,"CommitId":"…"}`. `mdye push` alone changes nothing for the users; to go back, name the earlier commit.
