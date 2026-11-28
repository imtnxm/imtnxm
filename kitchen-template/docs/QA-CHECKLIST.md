# QA checklist (before any client sees a production build)

**Facts**
- [ ] Every claim confirmed by the client: licensed, insured, years, counts, rating, "from" price.
- [ ] Licence number matches the regulator's public register.
- [ ] Phone and email are the client's, and tapped from a phone they open the dialler / mail app.
- [ ] No placeholder text anywhere (search the build for "Describe the photo", "example", "test").

**Form (the most important thing)**
- [ ] `formEndpoint` is set to the CLIENT's own form account.
- [ ] Submit a real test through all 6 steps on mobile. The enquiry arrives in their inbox, complete.
- [ ] Failure message tested (turn off network, submit): it tells the visitor to call or email instead.
- [ ] A test enquiry on the live domain after launch, not just the preview.

**Content and design**
- [ ] Photos are the client's own, correct and well cropped on mobile and desktop.
- [ ] All images have meaningful `alt` text.
- [ ] Build output has no warnings.
- [ ] Looks right at 390px and 1360px wide, no sideways scroll.
- [ ] Contrast warnings from the build are resolved (colour theme).

**Launch**
- [ ] `url` set, build is the production one (not `--preview`), no "Design preview" bar.
- [ ] Domain points at the host, HTTPS works, www and non-www both work.
- [ ] `sitemap.xml` and `robots.txt` present, site submitted in Google Search Console.
- [ ] Tracking: `lead_submit` and `call_click` events fire (add their GTM ID if they use one).
- [ ] Client owns their hosting, form and domain logins. Handover note sent.
