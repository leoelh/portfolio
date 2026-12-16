---
title: "How I built a lead-to-meeting funnel with Meta Lead Ads and WhatsApp"
slug: whatsapp-lead-to-meeting-funnel
lang: en
translation: fr/blog/tunnel-meta-lead-ads-whatsapp
description: "The 27-step WhatsApp automation that took a study abroad agency's lead-to-customer conversion from 2% to 5%, and how it keeps messaging costs down."
date: 2026-12-14
order: 6
author: Mohamed Elhayyany
tags: [automation, WhatsApp API, Meta Lead Ads, lead generation, Morocco]
related: /work/welblane-funnel/
---

# How I built a lead-to-meeting funnel with Meta Lead Ads and WhatsApp

Wel'blane is a study abroad agency working with Moroccan students and their parents. They were getting leads from Meta ads, but too few of those leads became customers: about **2%**.

The ads were doing their job: people were filling in the form. So the place to look was everything that happened after that. How fast does a lead hear back? Are their details even correct? How many steps stand between the form and a real conversation?

The goal agreed with management was 5%. Here is the system that got there.

## The idea: answer while they still care

Someone who has just filled in a form is at the peak of their interest. Every hour after that, they get a little colder. So the first rule was simple: the lead should hear from us on WhatsApp within moments, with their own details, and with one easy next step.

WhatsApp was the obvious channel. In Morocco, it is where people reply.

## The flow, step by step

The automation runs in the eGrow CRM and has 27 steps. In plain terms:

1. **A lead fills in the Facebook or Instagram form.**
2. **The CRM fetches their answers** and creates the contact, or updates it if they already exist, so nobody is duplicated.
3. **They receive a WhatsApp message showing the details they gave**, with two buttons:
   - **"المعلومات صحيحة"** (the details are correct)
   - **"بغيت نصحح شي معلومة"** (I want to fix something)

If the details are correct:

4. They are asked about their **availability** for a consultation.
5. They receive **instructions to install Zoom**, so the meeting does not start with ten minutes of technical problems.
6. The contact is tagged **#meet_confirmed**.
7. The flow **waits until 15:00 the next day** and sends a reminder.
8. It **checks whether the meeting is today.** If it is not, it waits a day.
9. It **waits until 20:50** and sends the meeting link.

If something needs fixing:

4. They receive a short message saying the team will contact them.
5. The contact is tagged **#fix_info**, and the team calls them personally.

If they do not reply at all within 2 hours:

4. The flow checks their status.
5. If they are still silent, they receive a reminder to confirm their details.

The "fix" branch matters more than it looks. Wrong phone numbers and mistyped details are one of the quiet ways leads get lost. Asking people to confirm their own information catches those errors on the first message instead of on a failed call.

## Keeping WhatsApp costs down

On the WhatsApp Business API, the messages you start (templates) are the ones you pay for. But when a person replies or taps a button, it opens a window in which you can send normal messages.

So the flow **alternates template and normal messages, step by step, on purpose**. Each button tap opens a window, and the next step uses it instead of paying for another template. This became even more important after Meta's WhatsApp pricing change in October 2026: a long sequence of templates gets expensive quickly, while a flow designed around the customer's replies stays cheap.

## Small details that made a difference

- **The messages are written in natural Darija**, not formal Arabic or French. People reply to messages that sound like a person.
- **The buttons do the work.** Nobody has to type anything to move forward. One tap confirms, one tap asks for help.
- **The reminder timing is fixed, not relative.** A reminder at a sensible hour the next day, then the link just before the meeting, instead of messages arriving at random times.
- **I tested everything with Meta's Lead Ads Testing Tool before touching a real lead.** A broken automation on live leads burns the exact people you paid to reach.

## The result

Lead-to-customer conversion went from **2% to 5%**, meeting the target agreed with management.

The automation was one part of a bigger plan I designed and presented to the agency's management: separate targeting for students and for parents (they have different questions and different worries), a CRM pipeline, a KPI dashboard, and a 30/60/90 day roadmap from acquisition through to referrals.

## What to take from this

If your ads bring leads but not customers, look at the first hour after the form, not at the ads. Most of the loss happens there. Answer fast, on the channel people actually use, with their own details and one clear next step. Then make every step after that cost as little effort for them, and as little money for you, as possible.

---

*I build automations like this one for businesses that sell on WhatsApp. If your leads go cold before anyone calls them, [let's talk](/contact/).*
