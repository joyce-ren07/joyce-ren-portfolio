# Prompt for Claude

Paste everything below the line into Claude. Attach every PNG in `media/stills/`. Do not attach the videos unless Claude asks. The videos are for you to drop into Keynote or PowerPoint after the deck exists.

---

You are designing a 16:9 interview slide deck for Joyce Ren. Build a real PowerPoint file (.pptx) she can present. If you cannot make a .pptx, make a single HTML file of 1920×1080 slides with left/right arrow keys.

This is an 8–10 minute portfolio presentation of one case study. She will talk. The slides stay quiet.

## Rules

- Use only the facts in this prompt. Do not invent metrics, quotes, users, screens, or outcomes.
- Use only the attached PNGs. Do not redraw the product, and do not generate new illustrations of the UI.
- If a photo is slightly cropped at the edge, place it so the important UI is fully on the slide and the leftover edge can bleed off.
- One idea per slide. Short titles. Almost no body paragraphs on the slide. The sentences in “Say” go in speaker notes, not on the slide.
- 12 main slides, then 3 appendix slides. Widescreen 13.333 × 7.5 inches.
- Visual system, taken from her site:
  - Background: white `#FFFFFF`
  - Ink: `#191919`
  - Secondary text: `#606060`
  - Muted labels: `#A89E9D`
  - Accent: `#F0774C`
  - Accent tint: `#FDEFE9`
  - Hairline: `#E6E4E0`
  - Type: Rethink Sans. If that font is missing, use Arial.
  - Big titles, lots of empty space, no drop shadows, no icons-for-decoration, no purple gradients, no 3D, no stock photography, no footer logo, no slide numbers that compete with the content.
- Her name is Joyce Ren. First person in the notes. She was the product designer, working with founders and engineers. She did not do this alone, and she did not solely cause the metrics.

## The story, in her words

AutoInvent is an AI patent filing platform for founders and inventors. Over summer 2026 she worked directly with founders and engineers in weekly product decisions to redesign core workflows across invention, reinvention, and patent filing.

Role: Product Designer. Team: Founders & engineers. Tools: Figma, Claude Design & Code. Timeline: Summer 2026.

Impact, stated exactly this way: her work contributed to redesigning several of AutoInvent’s core workflows. During this period, the team saw 3k+ new weekly active users, a 30% increase in adoption, and a 20% decrease in drop-off rates.

Problem: patent workflows are high-stakes, unfamiliar, and easy to overwhelm with AI. AutoInvent was helping users discover patents, reinvent ideas, draft filings, and monitor competitors. The challenge was trust and agency. Users needed strong guidance without feeling like AI was taking over their invention.

Three tensions:
1. Core product architecture was fragmented across Dashboard, My Ideas, and filing states.
2. AI suggestions could feel too final, weakening user ownership.
3. Users struggled to stay engaged when patent discovery felt too broad and unstructured.

How might we help users navigate AI-assisted patenting without losing clarity, ownership, or momentum?

Three moves:
1. Unifying workflow architecture. Merged Dashboard and My Ideas into one system that matches the mental model idea, draft, filed.
2. Making AI feel steerable. Redesigned ReInvent so AI suggestions felt like starting points users could shape and stay in control of.
3. Designing for retention. An abandoned-patent browsing experience with a daily limit, so discovery leads to reinvention instead of burnout.

How she worked: lightweight and iterative, early-stage startup pace. She moved between user feedback, product conversations, and rapid design iteration. Decisions were grounded in 15+ user sessions, competitor patterns, and close collaboration with founders and engineers.

Design principles, each a tradeoff she pushed to the right:
1. Protect user agency. From “AI decides” toward “User decides.”
2. Break down complexity. From “One big leap” toward “Small steps.”
3. Make progress easy. From “Stalled” toward “Momentum.”

Decision 1. Users’ work was split across Dashboard and My Ideas, so it was unclear where something lived or what stage it was in. Originally, keeping Ideas and Patent Log separate was meant to protect low-pressure brainstorming. But it divided by mindset, whereas users think in terms of one invention moving forward. So now, an idea still feels low-stakes, but it progresses in the same place it gets filed from. Status sits on every item. Entry points distinguish ideate vs. ready to file. Two surfaces became one workflow: Idea → Draft → Ready to File → Filed to USPTO.

Decision 2. In the original ReInvent flow (revamping abandoned patents), AI suggestions felt like preset answers. In a product centered on originality and ownership, the system felt overly authoritative. Interview quotes, verbatim: “It feels like I’m picking the final thing to be generated.” “Editing feels hard because it requires reprompting.” The tension: AI creates the foundation, because assistance helps overcome the inertia of starting from scratch. But authorship has to stay with the user. A finished AI draft creates editing friction (where to start?) and sidelines user input. The move: split the draft into decisions. AI proposes claims; the user keeps, cuts, or adds each one, then sees what changed before filing. There is a chance for user input at each step, direct text editing instead of prompting, and a side-by-side confirm so people are not clicking back and forth.

Decision 3. The abandoned patent feed gave users a large opportunity space and too much to process. Retention dropped after 1–2 days, partly because the experience felt overwhelming. Quote, cleaned for speaking (the site duplicates two words; say it this way): “I scrolled lots of them at once and then barely opened it again.” Options she weighed:
- Unlimited wall: no limit, inconsistent use, then burnout.
- 100 per week: the whole week’s limit reached in the first 1–2 days. Active Monday and six dead days.
- 15 per day: the one she shipped. Action-driven, refilled every morning, consistent engagement and reinvention.
After: a visible end to the set (“Today’s 15 of 100,000+”), the limit resets daily, and claiming a patent holds it for 48 hours so the person follows through with the reinvention.

Designing with AI, her reflection: in a fast-paced startup, AI let her wear more hats. She used Claude to generate feature variants and prototypes engineers could build from, moving between design, prototyping, and product decisions in the same week. Its output skewed generic, so she kept asking how she could remain the driver of her own work. She got better at knowing when to restrain automation and protect craft.

Takeaways: clarity and conversion don’t have to conflict. She learned to add friction on purpose. When fewer clicks would weaken a patent or erode a user’s sense of ownership, confirmation steps and smaller decisions keep people confident and in control. Being a non-expert helped her spot where the product felt intimidating, and teaching herself the filing process showed her how the designs should guide users in parallel.

Close: autoinvent.com. The product has kept evolving since her work in Summer 2026. Contact if needed: joren@ucsd.edu.

## Slides

### 1. Title
On the slide: “AutoInvent”. Subtitle: “Building the first accessible AI patent platform.” Small line: “Joyce Ren · Product Designer · Summer 2026”.
Image: `01-cover-hero.png`, large, right side or full bleed behind very little type. It is a peach field, a folder labeled Patents, and patent cards fanned out.
Say: “This is AutoInvent, an AI patent platform for founders and inventors. I was the product designer for a summer, embedded with the founders and engineers.”

### 2. What I walked into
On the slide: four short facts only. Role, Product Designer. Team, Founders & engineers. Tools, Figma and Claude. Timeline, Summer 2026. One line under them: “Invention, reinvention, and filing.”
No image, or a very small crop of `02-scope.png` if it stays quiet. Do not let the diagram shrink the type.
Say: “I worked in the weekly product decisions, redesigning the core workflows. The map was three jobs: reinventing an abandoned patent with AI, organizing an idea as it becomes a filing, and discovery plus monitoring.”

### 3. Impact
On the slide: three numbers, accent color, nothing else competing.
- 3k+ / new weekly active users
- 30% / increase in adoption
- 20% / decrease in drop-off
Small caveat under them, in secondary text: “Team outcomes while these workflows were redesigned.”
Say: “I want to be precise. My work contributed to redesigning several core workflows. During that period the team saw 3k+ new weekly active users, adoption up 30%, and drop-off down 20%. I don’t claim those numbers as mine alone.”

### 4. The problem
On the slide: the sentence “Patent workflows are high-stakes, unfamiliar, and easy to overwhelm with AI.” Then three short lines:
1. Fragmented architecture
2. AI that felt too final
3. Discovery with no shape
Say: “People were trying to discover patents, reinvent ideas, draft filings, and watch competitors, all at once. The hard part was trust. They needed guidance without feeling like the AI had taken over the invention. The same three tensions kept coming up. The product was split across Dashboard, My Ideas, and filing states. Suggestions felt like finished answers, which weakened ownership. And the discovery feed was so broad that people didn’t come back.”

### 5. The bet
On the slide: “Clarity. Ownership. Momentum.” Under it, the three moves as a simple list, six words each:
- One workflow: idea, draft, filed
- AI you can steer
- A daily reason to return
Say: “The question I designed against was: how might we help people navigate AI-assisted patenting without losing clarity, ownership, or momentum? Those three words became the three projects.”

### 6. Decision 1 — one place for the invention
On the slide: title “One invention, one place.” Image: `05-decision-1-architecture.png`, as large as it can be. Do not retype the labels that are already in the image.
Say: “Work was split across Dashboard and My Ideas, so people couldn’t tell where something lived or what stage it was in. Separating ideas from the patent log was meant to keep brainstorming low-pressure. It actually split the product by mindset. Users think of one invention moving forward. So an idea still feels low-stakes, but it now progresses in the same place it gets filed from. Idea, draft, ready to file, filed to USPTO. Status is on every item.”

### 7. Decision 2 — AI felt like the author
On the slide: title “Suggestions felt like the final answer.” Image: `06-reinvent-before.png` on the left, `07-reinvent-quotes.png` on the right. The before image is the real old ReInvent screen: a patent on the left and an AI chat on the right that is already generating.
Say: “ReInvent turns an abandoned patent into a new idea. In the original flow, the AI led. You picked a direction and it wrote the thing. Two lines from interviews stuck. It feels like I’m picking the final thing to be generated. And editing feels hard because it requires reprompting. In a product about originality, an authoritative draft is the wrong default.”

### 8. Decision 2 — split the draft into decisions
On the slide: title “AI proposes. You decide.” Show `09-reinvent-steer.png` and `11-reinvent-compare.png`. If `11` feels too cropped, use `10-reinvent-after-diagram.png` instead of it. A small accent line is allowed: “Keep, cut, or add. Then see what changed.”
Say: “AI is still useful. It gets people past the blank page. But authorship has to stay with them. A finished draft makes editing worse, because you don’t know where to start. So I split the draft into decisions. You pick where you’d take the idea, you keep or remove each claim, you can type your own, and before anything is filed you see the original next to your version. Steering, not reprompting.”

### 9. Decision 3 — why people disappeared
On the slide: title “The feed burned out in two days.” Image: `13-discovery-options.png` full width. Optional small image `12-discovery-before-wall.png` only if it fits without shrinking the options chart. That PNG is the real earlier explorer, a wall of similar cards.
Say: “Abandoned patents are a huge space, and that was the problem. People scrolled a pile of them once and barely opened the product again. Retention was dropping after a day or two. I weighed three cadences. No limit, which meant inconsistent use and then burnout. A hundred a week, which people finished on Monday. Or fifteen a day, refilled every morning. I shipped fifteen a day.”

### 10. Decision 3 — a set you can finish
On the slide: title “Fifteen today. A hold if you mean it.” Images: `15-discovery-feed.png` and `16-discovery-hold.png`. Two short callouts if they don’t collide with the UI: “Today’s 15 of 100,000+” and “Hold for 48 hours.”
Say: “The set has a visible end, and it resets in the morning, so there’s a reason to come back tomorrow. If you claim one, it’s held for you for 48 hours and taken off everyone else’s wall. That hold is the bridge from browsing to actually reinventing. The product has moved since, but this is the behavior I was designing for.”

### 11. What I learned
On the slide: two lines only, accent on the second half of each.
- “Clarity and conversion don’t have to conflict.”
- “Add friction when a click would cost ownership.”
A third, smaller line: “I used Claude to prototype. I stayed the driver.”
Say: “Two things I would repeat. Clarity and conversion were not opposites. And some friction is the design. When one more easy click would weaken a patent or make the work feel like the AI’s, I added a confirmation or a smaller decision so the person stayed in control. I also used Claude every week to spin up variants and prototypes engineers could build from. The output skewed generic. The practice was knowing when to stop it and protect the craft. Being new to patent filing helped. I could feel where the product was intimidating, and learning the process myself showed me where the interface had to teach.”

### 12. Close
On the slide: “autoinvent.com”. Small line: “The product has kept evolving since Summer 2026.” Nothing else.
Say: “That’s the work. Happy to go deeper on any of the three decisions, or on how I was using Claude in the loop. The live product has changed since my summer there.”

## Appendix, after a section divider titled “Backup”

### A. Principles
Image: `03-principles.png`. Title: “Where I pushed the tradeoffs.”
Say: “Every principle was a tradeoff. Agency toward the user, complexity toward small steps, progress toward momentum.”

### B. Design system
Image: `04-design-system.png`. Title: “One language for act, AI, and confirmed.”
Say: “Each flow had its own components, colors, and error handling. I pulled them into semantic tokens and shared states, so it’s obvious what’s actionable, what’s AI-generated, and what’s saved. The chain is AI suggested, then keep edit or remove, then confirmed by you.”

### C. The real dashboard
Image: `17-workflow-statuses.png`. Title: “Idea and filing, same place.”
Say: “This is the shipped structure. My Ideas and the Patent Log on one dashboard, with status on the filing. Filed to USPTO sits on the card.”

## Files

Stills are in `media/stills/`. Use these and no others.

- `01-cover-hero.png` — title visual
- `02-scope.png` — reinvention, organization, discovery
- `03-principles.png` — three sliders
- `04-design-system.png` — color, components, states
- `05-decision-1-architecture.png` — before/after of Dashboard and My Ideas
- `06-reinvent-before.png` — old ReInvent, AI chat beside the patent
- `07-reinvent-quotes.png` — the two interview quotes
- `08-reinvent-tension.png` — foundation vs authorship vs splitting the draft
- `09-reinvent-steer.png` — “Where would you take it?”
- `10-reinvent-after-diagram.png` — keep / remove / add, then side-by-side confirm
- `11-reinvent-compare.png` — real side-by-side, “The original” and “Yours”
- `12-discovery-before-wall.png` — earlier endless explorer
- `13-discovery-options.png` — unlimited vs 100/week vs 15/day
- `14-discovery-after-diagram.png` — annotated daily set and 48-hour hold
- `15-discovery-feed.png` — real explorer, “Today’s 15 of 100,000+”
- `16-discovery-hold.png` — real detail, “Hold for 48 hours”
- `17-workflow-statuses.png` — real dashboard with an idea and a filed patent

Videos, for Joyce to embed herself, not for you to redraw:

- `media/videos/cover.mp4`
- `media/videos/workflow.mp4`
- `media/videos/reinvent.mp4`
- `media/videos/discovery.mp4`
- `media/videos/prelim-screen-recording.mov` is an earlier screen recording. Do not use it. It is not the case-study cut.

When the file is done, give her the .pptx and do not summarize the case study again.
