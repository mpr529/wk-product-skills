<!-- The wording matches the wiki page "Required AI Log Fields Adopted by All Teams". When that page changes, change this file too. -->

# The AI log fields section of the governance file

Add or replace this section in the governance file. Keep every key, even when the answer is `not_sent_yet` or an empty list. Write IDs exactly as the code sends them.

````markdown
## AI log fields

```yaml
ai_log_fields:
  feature_id: your_feature_id        # exactly as sent in X-Workiva-Feature-ID
  team_id: your_team_id              # exactly as sent in X-Workiva-Team-ID
  status: seen_in_dev                # not_sent_yet | seen_in_dev | seen_in_production
  first_seen_in_dev: 2026-12-14
  in_ai_service_list: yes            # both IDs are in the AI service's list of valid IDs
  agents:
    - name: your-agent-name
  human_steps:
    - kind: app_runs_tool            # approval | question | app_runs_tool | ai_drafts_person_applies
      what: The app saves the item the AI proposed
      passes_header: yes             # yes | no | not_confirmed | not_needed
  id_test:
    - date: 2026-12-14
      environment: dev
      correlation_id: 00000000-0000-0000-0000-000000000000
      result: pass                   # pass, or what failed
```
````

| Key | What goes in it |
| :- | :- |
| `feature_id`, `team_id` | Exactly as sent in `X-Workiva-Feature-ID` and `X-Workiva-Team-ID`, or as set in the stored agent configuration. Fill them in as soon as they're in the code. Leave them empty until then |
| `status` | `not_sent_yet` until the ID shows up in dev, even if it's already in the code. `seen_in_dev` once it shows up in dev, `seen_in_production` after launch |
| `first_seen_in_dev` | The date the ID first showed up in dev. Leave empty until then |
| `in_ai_service_list` | `yes` when both IDs are in the AI service's list of valid IDs, otherwise `no` |
| `agents` | Every agent the feature runs. They share the feature ID |
| `human_steps` | One entry per human step: `kind`, `what` (in double quotes), and `passes_header` (`yes`, `no`, `not_confirmed` or `not_needed`) |
| `id_test` | One entry per test run: date, environment, the run's first correlation ID, and `pass` or what failed (in double quotes). An empty list, `[]`, until the first test |
