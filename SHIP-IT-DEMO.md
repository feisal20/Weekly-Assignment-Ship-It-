# 7-minute Ship It demo

This is a speaking/run-of-show template. Replace bracketed notes with the team's real module name, SDG, URLs and PR evidence. Do not claim a test or live flow succeeded unless it has been run on the deployed build.

## 0:00–1:00 — Problem and SDG (1 minute)

“[Module] solves [specific user problem]. It contributes to UN SDG [number and name] by [specific outcome]. It is part of one Commonplace platform, sharing identity, profile information, notifications and domain events with the other modules.”

## 1:00–5:00 — Live main flow and risky rule (4 minutes)

1. Open the deployed Vercel URL and identify the running commit/deployment.
2. Demonstrate the module's normal user flow from start to completion.
3. Show one risky rule with its automated test and live evidence:
   - Events: capacity/last-seat RSVP must be enforced atomically (not implemented in this scaffold yet).
   - Learning: duplicate course completion does not issue a second skill-verification event.
   - Work: ranking uses verified Learning skills, not a user-entered claim.
   - Marketplace: show duplicate Paystack webhook delivery; only one paid transition/notification is processed.
   - Security: show the public case-code status flow and the report record with identifying fields absent. Never expose real sensitive reports in a cohort demo.
4. Show the related green CI test or PR proving the rule.

## 5:00–6:00 — Ecosystem connection (1 minute)

Trace the relevant event and shared data: `learning.skill.verified` → Work matching; `marketplace.order.paid` → seller notification; `membership.joined` → core notification; Security case actions → audit record. Explain which data is persisted by the production database implementation.

## 6:00–7:00 — Hard problem and resolution (1 minute)

“One difficult problem was [real problem]. We disagreed about [real trade-off]. We resolved it by [decision process and evidence], implemented [PR/commit], and verified it with [test/live result].”

## Questions to prepare for

- What happens if the same webhook arrives twice?
- What happens if two people try to RSVP for the last seat at the same time?
- How do you know a Work skill is verified?
- What information is stored with an anonymous report, and who can read it?
- How do feature flags behave when a module is disabled on only one side?
- Which CI check must pass before merge?
