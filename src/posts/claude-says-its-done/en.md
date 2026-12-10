---
title: Claude Says It's Done. Is It?
date: 2026-12-09
summary: The small wrap-up habit I run before closing any Claude Code session, and a question for you.
---

## TL;DR

- A Claude Code session usually ends on a confident "Done!", and that's exactly where things slip: uncommitted work, tests that ran before the last edit, questions never answered, promises never kept.
- Before I close a session, I run a small wrap-up that asks "are we actually done?", names anything still open with its next step, and never fixes anything on its own.
- The simple version is open source as `/sessions:done`. At the end I ask how you close your sessions.

You know the message.

"Done! I've implemented the change, updated the tests, and everything passes."

It reads like a finished job. You close the tab and move on.

A week later you find out what "done" meant. The change was never committed. The tests passed, but they ran before the last edit. The question you asked halfway through never got an answer. And that "I'll also update the README" from an hour into the session? It never happened.

None of that is the model lying. The end of a session is just where things slip, because the last reply always sounds final.

This isn't a best practice. It's a habit that works for me, and at the end I'll ask how you do it.

## Why the end of a session is where things slip

Most of my work happens in several Claude Code sessions at once, a ticket per session, sometimes more than one session per ticket. Every one of them ends the same way: a tidy summary of what was done.

The summary is honest about what it mentions. The problem is what it doesn't mention:

- the file that was edited after the last test run
- the branch that was never pushed
- the question I asked in passing that got lost under a longer answer
- the "let me also..." that turned into nothing

I started calling those **dangling intentions**: things either of us said would happen, that never did. Git won't show them. A TODO file won't either. They only live in the conversation, and the conversation is about to be closed.

## The habit: ask "are we actually done?"

So I built a wrap-up skill and I run it at the end of every session. Mine is called `/end`. It does one job first: **a loose-ends audit.**

It walks through what the session touched and gives each item a real state: done, not applicable, or left open, with the reason. The questions are boring on purpose:

- Is the work committed?
- Did the build and tests run after the last change, not before it?
- Did I ask something that never got answered?
- Did either of us say "I'll also..." and then not do it?

Then it ends with one plain line: done, or not done with the list of what's open.

Here's an example of what that looks like:

```
Working tree    left open: 2 files changed, not committed
Build / tests   left open: tests ran before the last edit
Questions       done
Promises        left open: "I'll also update the README" never happened

Not done: 3 items open.
Next: commit, rerun the tests, update the README.
```

## Three rules that make it work

**1. Never round up.** "Probably fine" is not done. If the tests didn't run after the last edit, that's an open item, even if they'd almost certainly pass.

**2. Never leave a row out to make the report look clean.** An item that was honestly skipped is fine. An item that silently disappeared is the whole problem this habit exists to fix.

**3. Report, don't fix.** The wrap-up doesn't commit, push or change anything on its own. It tells me what's open and suggests the next step, and I decide. A wrap-up that quietly "finishes" things for me would just move the loose ends somewhere I can't see them.

And one mindset change: **a wrap-up that finds something open is the habit working, not failing.** That's the item that would otherwise have surprised me next week.

## It grew, and then it split

Over time `/end` took on a second job: deciding what from the session is worth remembering. A correction I gave becomes a rule for next time. A useful fact gets saved. If work is still open, it writes a short handoff so a fresh session can pick it up.

It got thorough enough that running it just to save my place in the middle of a task felt like too much. So in July I moved the mid-task save into a separate, lighter skill, and kept `/end` for actually closing things out.

That's my version, and it's wired into my own setup. The one I'm sharing is the small core of it.

## Try it: `/done`

`/done` is the loose-ends audit on its own: the four questions, the three rules, and a plain verdict at the end. It installs as part of a small Claude Code plugin:

```
/plugin install sessions --marketplace EriWinckler/claude-code-skills
```

(That one-step form needs Claude Code 2.1.275 or later; the README has the two-step version for older ones.) Then run `/sessions:done` at the end of a session.

## One more thing it does

When nothing is left open, `/done` does one last thing: it leaves a tiny note saying "this session is finished". Just the session's id and the time, nothing from the conversation.

On its own, that note does nothing.

But it had a side effect I didn't expect. Once every finished session carries that note, **the sessions without one are exactly my unfinished work.** At the end of the day that turned out to be the most useful list I have.

## So, how do you close a session?

I'm genuinely curious how other people handle this:

- When Claude says "done", do you take it at its word, or do you check?
- What's on your checklist before you close a session?
- Have you been bitten by a "done" that wasn't?

**How do you wrap up your AI coding sessions?** Tell me on [LinkedIn](https://www.linkedin.com/in/eridan-winckler). I'd really like to know what works for you.

Code and README: https://github.com/EriWinckler/claude-code-skills
