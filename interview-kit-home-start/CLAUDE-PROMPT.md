# Prompt for Claude

Paste everything below the line into Claude. Attach every PNG in `media/stills/`. Do not attach the videos unless Claude asks. The videos are for you to drop into Keynote or PowerPoint after the deck exists.

---

You are designing a 16:9 interview slide deck for Joyce Ren. Build a real PowerPoint file (.pptx) she can present. If you cannot make a .pptx, make a single HTML file of 1920×1080 slides with left/right arrow keys.

This is an 8–10 minute portfolio presentation of one case study. She will talk. The slides stay quiet.

## Rules

- Use only the facts in this prompt. Do not invent metrics, quotes, users, screens, or outcomes.
- Use only the attached PNGs. Do not redraw the product, and do not generate new illustrations of the UI. Do not put the screens in a new device frame. The phone recordings are already full screens. The annotated layouts already include their notes and arrows.
- If a photo is slightly cropped at the edge, place it so the important UI is fully on the slide and the leftover edge can bleed off.
- A cursor sits on a few demo frames. Leave it.
- Some screens show prototype volunteer records, including names and contact fields. Leave them inside the image. Do not retype contact details onto the slide, and do not invent more volunteers.
- One idea per slide. Short titles. Almost no body paragraphs on the slide. The sentences in “Say” go in speaker notes, not on the slide.
- 12 main slides, then 3 appendix slides. Widescreen 13.333 × 7.5 inches.
- Visual system, taken from this case study:
  - Background: white `#FFFFFF`
  - Ink: `#1A1A1A`
  - Secondary text: `#4A6772`
  - Muted labels: `#A89E9D`
  - Accent: `#4E7B80`
  - Accent tint: `#F3F6F8`
  - Hairline: `#D4E0E2`
  - Type: Rethink Sans. If that font is missing, use Arial.
  - Big titles, lots of empty space, no drop shadows, no icons-for-decoration, no purple gradients, no orange, no 3D, no stock photography, no footer logo, no slide numbers that compete with the content.
  - The stills already use this blue-green. Do not recolor them.
- Her name is Joyce Ren. First person in the notes. She was a product designer on a team. She did not do this alone, and she did not solely cause the metrics.

## The story, in her words

Home Start is a San Diego–based nonprofit supporting families through housing, domestic violence services, and other essential programs. Behind each event is a single coordinator managing a large, fully in-person volunteer network. Joyce worked on an internal tool that centralizes volunteer data and sends personalized, privacy-safe messages.

Role: Product Designer. Team: 3 Designers, 8 Developers, PM & EM. Industry: NGO / Nonprofit Operations. Tools: Figma. Timeline: Nov 2025 – Feb 2026. Duration: 4 Weeks. State the timeline and the duration as two labeled facts. Do not explain why both are on the page.

Impact, stated exactly this way: the internal tool was shipped to Home Start and replaced scattered tooling with a single workflow. 15 hrs saved per week during peak event cycles. 75% less manual messaging effort. 200+ active volunteers managed in one place.

Problem: Manasi, Home Start’s manager, worked over 50 hours per week before major events. 60% of her time was spent on sending messages. She managed volunteers across disconnected tools: tracking records in Excel, drafting messages in Notes, and manually texting each person individually due to privacy constraints. Manual personalization created significant time overhead and human error risk.

How might we help Home Start centralize volunteer data and deliver personalized, privacy-safe communication at scale?

Two parts of the system, plus the behavior that makes them usable:

1. Privacy-safe messaging. The coordinator writes one message and sends it to a selected group. It arrives as individual texts, so phone numbers stay private and the message still feels personal. Search and tag-based filtering segment volunteers by event, role, or program. Templates include dynamic fields that customize each message.
2. A centralized volunteer database. Contact details, roles, tags, and history live in one searchable system. She can import and export spreadsheets. She can view, manage, and filter tags so segments stay precise.

How she worked: client-led workflow walkthroughs, cross-channel artifact audits, biweekly client check-ins, and constraint mapping across privacy, operational, and technical realities.

Three findings:
1. Manual segmentation was a key barrier.
2. Privacy constraints hindered bulk messaging.
3. Personalization directly drove engagement.

What the market is built for, and what Home Start needed:
- Market: volunteer self-service portals, feature-heavy CRM workflows, multi-admin organizations.
- Home Start: a single operator, high personalization, spreadsheet interoperability.

Three tradeoffs, each with the choice she shipped:
1. Full CRM vs spreadsheet-native model. Chose the lightweight model to reduce admin friction.
2. SMS compliance vs personalization depth. Automated dynamic templates while respecting privacy.
3. Manual segmentation vs automation. Automated filtering to streamline data access.

Design principles:
1. Automation of workflow.
2. Privacy and personalization by default.
3. Zero technical overhead.

Those became the core system: a structured volunteer tagging model, a broadcast-based SMS engine, and a lightweight data schema.

What testing changed on the phone. Early notes, verbatim:
- “A bit jarring that the ‘To’ icon leads to a separate page.”
- “What does the pencil mean? There is a mental disconnection w/ selecting users.”
- “Pop up blends too much with background.”
- “Needs more visual consistency with rounding, borders, etc.”
- “Needs a way to select/deselect all recipients.”

After: the recipient list can select or deselect everyone, and filters open as a sheet for event and status.

What testing changed on the volunteer list. Early notes, verbatim:
- “Need a way to select/deselect all.”
- “Needs way for Manasi to edit all the user information at once, instead of one by one on the cell.”
- “Revise hierarchy of category order; volunteer role may be more important to recognize.”

After: the list leads with name, status, and volunteer type, and a side panel edits the person, including tags, instead of editing cell by cell.

Takeaways: strong product design starts with understanding how people actually work. Embedding in Manasi’s daily workflow uncovered the real bottlenecks. The system was redesigned around them, reducing manual effort while preserving personal outreach. Constraints shaped the solution rather than limiting it. The impact stat for messaging is 75% less manual messaging effort. The takeaway on the site says manual effort was reduced by ~75%. Use the stat’s “75%” on the impact slide. Do not invent a second number.

Delivery: the visual and interaction design of the MVP was finalized and handed off to the development team. The roadmap targets full deployment of the mobile-friendly dashboard by Q2 2026. Analytics, templates, and scheduled messaging follow in V2. There is no public product URL. Do not invent one.

Contact if needed: joren@ucsd.edu.

## Slides

### 1. Title
On the slide: “Home Start”. Subtitle: “Shipping a centralized management system with automated communication.” Small line: “Joyce Ren · Product Designer · Nov 2025 – Feb 2026”.
Image: `01-cover-hero.png`, large, right side or full bleed behind very little type. It is a pale blue field and a tilted phone on Select Recipients.
Say: “This is Home Start, a San Diego nonprofit that supports families through housing, domestic violence services, and other essential programs. I was a product designer on the volunteer tool. Behind every event is one coordinator and a large, fully in-person volunteer network.”

### 2. What I walked into
On the slide: the facts only, in two quiet groups. Role, Product Designer. Team, 3 designers, 8 developers, PM and EM. Industry, NGO. Tools, Figma. Timeline, Nov 2025 – Feb 2026. Duration, 4 weeks. One line under them: “One coordinator. A fully in-person volunteer network.”
No image.
Say: “I was one of three designers, with eight developers, a PM, and an engineering manager. We worked in Figma. The case study lists the timeline as November 2025 through February 2026, and the duration as four weeks. The person at the center of it is one coordinator, running events with volunteers who show up in person.”

### 3. Impact
On the slide: three numbers, accent color, nothing else competing.
- 15 hrs / saved per week during peak event cycles
- 75% / less manual messaging effort
- 200+ / active volunteers in one place
Small caveat under them, in secondary text: “Shipped to Home Start. Team outcomes.”
Say: “I want to be precise. Our internal tool shipped and replaced scattered tooling with one workflow. During peak event cycles that was 15 hours a week saved, 75% less manual messaging, and 200-plus active volunteers in one place. I was one of three designers. I don’t claim those numbers as mine alone.”

### 4. The problem
On the slide: the sentence “60% of her time was spent on sending messages.” Then three short lines:
1. Records in Excel
2. Drafts in Notes
3. One text at a time
Say: “Manasi, Home Start’s manager, worked over 50 hours a week before a major event, and 60% of that time was sending messages. Records lived in Excel. Drafts lived in Notes. And because phone numbers had to stay private, she texted each volunteer herself. Personalization was the point, and it was also the overhead and the place mistakes crept in.”

### 5. The bet
On the slide: “One record. Private texts. Still personal.” Under it, three moves as a simple list, six words or so each:
- Write once, deliver one to one
- One searchable volunteer record
- Tags instead of hand-built lists
Say: “The question I designed against was: how might we help Home Start centralize volunteer data and deliver personalized, privacy-safe communication at scale? The same three things kept coming back. Segmentation by hand was the barrier. Privacy made a normal group text impossible. And personalization was what actually got people to respond. So the product had to do all three.”

### 6. Select and filter
On the slide: title “Find the right people first.” Images: `09-filter-sheet.png` and `10-filter-selected.png`, both large. They are portrait. Do not crop off Select Recipients or the filter sheet. A small accent line is allowed if it doesn’t cover the UI: “Event and status. Then everyone in that set.”
Say: “A send starts by choosing who it’s for. She filters by event and by status, new or returner, and the list becomes that group. Here that’s 24 interns, with select all and deselect all, so she isn’t checking names one by one. Search is there when she already knows who she means.”

### 7. Personalize at scale
On the slide: title “One template. A personal text.” Images: `11-personalize-compose.png` and `12-personalize-review.png`. A small accent line is allowed: “A field for the name. A preview before it sends.”
`13-personalize-success.png` is the sent state, a success message to 24 volunteers. Use it only if both other screens are already readable. Otherwise leave it out.
Say: “She writes the message once. Insert First Name drops a field into the sentence, so it isn’t a mail merge she has to understand. Before it sends, she sees the preview filled in, Hi John, and a note that personalized greetings are on. It still goes out as individual texts. The numbers never sit in a group thread.”

### 8. The spreadsheet
On the slide: title “The spreadsheet comes with her.” Images: `14-csv-import.png` and `15-csv-database.png`, full width, side by side if both stay readable. Do not retype anything inside the import review.
`16-csv-uploaded.png` is the same list with a “CSV Successfully Uploaded” banner. Use it instead of `15` only if you want the confirmation on the slide. Do not show all three.
Say: “She was not going to retype the volunteer file. Import and export are on the list. The review step tells her what the file will change, new people and updates, before she commits it. After that, contact details, status, type, event, and tags are one record she can search and filter. Reporting can go back out as a spreadsheet.”

### 9. What testing changed on the phone
On the slide: title “The send flow was hard to trust.” Image: `05-feedback-phones.png`, as large as it can be. Do not retype the five notes. If it fits without shrinking that image, put `06-phone-after.png` with it. The arrow on `06` is already the “after.” Do not draw another one.
Say: “The early compose screen made a simple job feel indirect. The To control jumped to another page, and the pencil didn’t read as choosing people. The filter popup disappeared into the background. Rounding and borders didn’t match. And there was no select all. The revision puts the list and the filters in one place: everyone in the set, or a sheet for event and status, and deselect all when the set is wrong.”

### 10. What testing changed on the list
On the slide: title “Edit the person, not the cell.” Image: `07-critique-list.png`. If it fits, `08-list-after.png` beside or below it. Do not retype the notes. Do not retype the contact fields in the edit panel.
`17-tags-profile.png` is the built profile from the tag demo, an edit panel where status and volunteer type can be removed. Use it instead of `08` only if the revised mock is too small to read. Do not show it and `08` together.
Say: “The first list was a grid of placeholders. She could export and import, but she couldn’t select everyone, and changing a person meant editing cell by cell. Role was also buried. The revision leads with name, status, and volunteer type, and opens the person in a panel. Tags come off with a tap instead of a spreadsheet edit. That’s the same idea as the messaging filters. The segments are data, not a list she rebuilds by hand.”

### 11. What I learned
On the slide: two lines only, accent on the second half of each.
- “Start from the day she was already having.”
- “Constraints shaped the system.”
A third, smaller line: “Personal outreach stayed. The manual work didn’t.”
Say: “Two things I would repeat. Design starts from how the work actually happens. I was in Manasi’s workflow with the rest of the team, and the bottlenecks were the product: Excel, Notes, and a text she sent by hand. We kept the message personal and took that manual effort down. And the constraints were the design. A full CRM would have given her more admin, so the model stays spreadsheet-native. Privacy ruled out a group text, so one message goes out as individual texts. Segmentation had been the slow part, so filtering is the system.”

### 12. Close
On the slide: “Shipped to Home Start.” Small line: “Design handed off. Mobile dashboard targeted for Q2 2026.” Nothing else.
Say: “The internal tool shipped and replaced the scattered workflow. The MVP visuals and interactions were handed to development. Full deployment of the mobile-friendly dashboard is targeted for Q2 2026, and V2 is analytics, templates, and scheduled messaging. Happy to go deeper on the messaging, the import, or what testing changed. joren@ucsd.edu if you need it.”

## Appendix, after a section divider titled “Backup”

### A. Insights
Image: `02-insights.png`. Title: “What discovery kept returning.”
Say: “We did client-led walkthroughs, looked across the tools she was already using, checked in every two weeks, and mapped the constraints: privacy, operations, and what engineering could support. Three findings. Segmentation by hand was the barrier. Privacy blocked bulk messaging. Personalization was what drove engagement.”

### B. The market
Image: `03-competitive.png`. Title: “Built for one operator.”
Do not retype the two columns. They already say the market and what Home Start needed.
Say: “Bloomerang, GivePulse, Salesforce, Mailchimp, Neon One. The market is self-service portals, heavy CRMs, and teams with lots of admins. Home Start is one person, who needs the message to feel personal, and who already lives in a spreadsheet. That’s why the tradeoff went to a lightweight model, dynamic templates that still respect privacy, and filters instead of segments she builds by hand.”

### C. Principles
Image: `04-principles.png`. Title: “Principles, then the system.”
Do not retype the two lists.
Say: “Automation of the workflow. Privacy and personalization by default. Zero technical overhead. Those became a tagging model, a broadcast SMS engine that still sends one to one, and a data schema light enough that the spreadsheet can move in and out.”

## Files

Stills are in `media/stills/`. Use these and no others.

- `01-cover-hero.png` — title visual, tilted phone on a pale blue field
- `02-insights.png` — three findings
- `03-competitive.png` — five products, then market vs Home Start
- `04-principles.png` — principles, then the core system
- `05-feedback-phones.png` — early message screens and the five notes
- `06-phone-after.png` — revised recipients list and the filter sheet
- `07-critique-list.png` — early volunteer table and the three notes
- `08-list-after.png` — revised list and the edit panel
- `09-filter-sheet.png` — demo, filters for event and status
- `10-filter-selected.png` — demo, 24 recipients selected
- `11-personalize-compose.png` — demo, First Name field in the message
- `12-personalize-review.png` — demo, preview and personalized greetings
- `13-personalize-success.png` — demo, sent to 24 volunteers. Optional.
- `14-csv-import.png` — demo, import review, new and updated
- `15-csv-database.png` — demo, the volunteer list with import and export
- `16-csv-uploaded.png` — demo, the list with the upload confirmation. Alternate for `15`.
- `17-tags-profile.png` — demo, edit panel with removable tags. Alternate for `08`.

Videos, for Joyce to embed herself, not for you to redraw:

- `media/videos/filter.mp4` — select and filter
- `media/videos/personalize.mp4` — the template, the preview, the send
- `media/videos/import-csv.mp4` — CSV import
- `media/videos/tag-system.mp4` — the record and the tags

When the file is done, give her the .pptx and do not summarize the case study again.
