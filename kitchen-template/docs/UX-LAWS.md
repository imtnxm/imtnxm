# Why the template is built this way

Each decision maps to an established UX principle. Treat this as the reason to resist "improving" the structure per client.

| Law / principle | What it says | Where it shows up in the template |
| --- | --- | --- |
| **Jakob's Law** | People expect your site to work like others they know | Logo left, nav right, phone top bar, standard footer, FAQ accordions. No clever navigation |
| **Hick's Law** | More choices = slower decisions | Six nav links max, one primary button style on every page, funnel asks one question per screen |
| **Fitts's Law** | Big, close targets are easier to hit | 48px+ buttons and chips, sticky Call / Free consult bar on phones, full-width mobile CTAs |
| **Miller's Law / chunking** | Short lists are remembered | 3 services, 4 process steps, 3 to 4 trust items, 6 funnel steps |
| **Von Restorff (isolation effect)** | The odd one out is remembered | The accent colour is used only for actions. Nothing decorative is accent coloured |
| **Serial position effect** | First and last items stick | Trust and proof sit straight under the hero, a call to action closes the page |
| **Goal-gradient effect** | Effort rises near the goal | Funnel progress bar, first answer prefilled from the link the visitor clicked |
| **Zeigarnik effect** | Unfinished tasks nag | Step 1 of 6 is a single tap, so people start and want to finish. Answers survive a refresh |
| **Tesler's Law** | Complexity must live somewhere | The site absorbs it: auto-advance on tap, suburb prefilled from the hero, flexible phone format |
| **Postel's Law** | Be liberal in what you accept | Phone numbers accept spaces and brackets, errors say exactly what to fix |
| **Peak-end rule** | People remember the peak and the end | The thank-you screen says what happens next in three steps, not just "submitted" |
| **Aesthetic-usability effect** | Good-looking feels easier to use and more trustworthy | Calm palette, generous spacing, real photography. Tradie sites are mostly cluttered, so polish is a visible edge |
| **Law of Proximity / Common Region** | Grouped things read as related | Proof sits next to the buttons it supports, cards group each service |
| **Doherty Threshold** | Respond in under about 400ms | Static HTML, optimised WebP, no frameworks. Funnel steps change instantly |
| **Social proof (Cialdini)** | People follow similar others | Star rating above the headline, named suburb reviews. Only real ones ever appear |
| **Paradox of choice / defaults** | Too many options stall people | "Not sure yet" is an option on every question so nobody is stuck |

## Conversion tactics built in

- One primary action ("Book my free consult"), one backup (call). A booked consult is the step that leads to a signed job.
- A suburb field in the hero: a tiny first commitment that opens the funnel already started.
- Budget asked inside the funnel, never as a hard gate. It qualifies leads without scaring them off.
- Risk reversal in plain words: free, no obligation, written quote. Nothing is promised that the client has not confirmed.
- No pop-ups, no auto-playing media, no carousels. They cost trust and speed.

## What is not proven

This structure follows widely used best practice. It has not been A/B tested on kitchen renovation sites, so **never promise a client a specific lift in enquiries**. Say it is "built to convert", and track `lead_submit` and `call_click` so you can show real results later.
