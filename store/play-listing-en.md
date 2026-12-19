# NoSpend · Google Play store listing (en-US)

Draft for NoSpend v2 "No-Buy 2027" (branch `tbg/batch-1912`). **Nothing here is published.** Upload it together with the v2 web release
(harelos.github.io/nospend), not before: the screenshots show the impulse button, the presets and the Pro vault, which the live app does not have yet.

Price shown by the app comes from Google Play at runtime. Today Play sells **`pro_yearly` at $19.99/yr with a 7-day free trial (offer `trial7`, ACTIVE)**;
the brief suggested $14.99/yr. Changing it is a Play Console price change (owner's decision), the app needs no change for it. There is no lifetime product in Play;
the app hides it until one exists.

## App name (30/30)

```
NoSpend: No-Buy 2027 Challenge
```

## Short description (78/80)

```
Crush No-Spend January & 2027. Log resisted impulses & watch real cash add up.
```

## Full description (1986/4000)

```
January is when the money leaks get loud. NoSpend helps you plug them.

Pick a challenge, then do one simple thing every time you put something back: tap "I Resisted an Impulse", type what it was and what it cost. The number at the top of your screen grows. That number is real money you kept.

PICK YOUR CHALLENGE
• No-Buy January: 31 days to start 2027 with money in the bank. Pick it in December and warm up until Jan 1.
• 7-Day Impulse Reset: one week to break the late-night checkout habit.
• 2027 No-Buy Year: essentials only, everything else waits.

YOUR RED LIST AND GREEN LIST
Name the three traps that get you (takeout, Amazon at midnight, the coffee run). Name the essentials that never count against you (rent, groceries, bills). No guilt about the things you need.

THE BUTTON THAT FEELS GOOD
"I Resisted an Impulse": what you almost bought, what it cost, done in a few seconds. Watch your Total Cash Saved jump.

A CALENDAR THAT STAYS HONEST
One question a day: did you stay green? Green days fill your calendar. Slipped? Log it and move on. Tomorrow is green again. A daily 9 PM reminder goes into your own calendar with one tap.

SHARE YOUR PROGRESS
Make a story card in one tap: "Day 14 of No-Buy 2027 · $340 saved from resisted impulses."

PRIVATE BY DESIGN
No bank link. No account. No ads. Everything stays on your phone.

FREE
• Your current challenge (31 days, 7 days or the full year)
• The green/red calendar for this month
• Up to 5 resisted impulses

NOSPEND PRO
• Unlimited impulse vault
• Your running 2027 total and a savings goal that fills each time you resist
• Every month of 2027 on one screen, plus your biggest impulse triggers
• CSV and JSON backup

Pro is a yearly subscription through Google Play with a 7-day free trial. Cancel anytime in Google Play before the trial ends and you pay nothing.

NoSpend is a habit tracker, not a bank or a financial adviser. The amounts are the ones you type in.

Questions or ideas: support@tigerbrandsglobal.com
```

## Screenshots (5, 1080x1920 PNG, made by `node scripts/generate-store-shots.js`)

Seeded phone: No-Buy January, 14 green days in a row at $10/day + 7 resisted impulses ($272) = **$412** total cash saved, **14-day green streak**.

1. `01-cash-saved.png`: "$412 saved. Real cash." (home, hero counter)
2. `02-resist.png`: "Put it back? Log it in 3 seconds" (the I Resisted sheet)
3. `03-green-streak.png`: "14-day green streak" (January calendar + 2027 tracker)
4. `04-triggers-goal.png`: "See where your money tries to leak" (triggers, 2027 total, backup)
5. `05-challenges.png`: "No-Buy January. Or all of 2027." (the three presets)

## Keywords this listing targets

no buy challenge, no spend challenge, no spend january, no buy 2027, impulse spending, savings tracker, money saving challenge, spending tracker without bank link.

## Honesty checks

- No "best", no ratings, no download counts, no invented results.
- "Real cash" = the amounts the user types; the description says so.
- No bank link, no account, no ads: true for this build (localStorage only, no analytics IDs set).
- Trial and cancel wording matches Play's subscription rules.
