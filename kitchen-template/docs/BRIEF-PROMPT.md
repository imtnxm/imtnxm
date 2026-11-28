# Token-light brief prompt

Paste this, then the client's site text and/or screenshots. It returns only JSON, so output is a few hundred tokens.

```
Return ONLY a JSON object for clients/<slug>/client.json, no commentary. Use only facts visible in the
material below; use "" when unknown. Never invent reviews, ratings, licence numbers, prices or years.
Keys: name, city, state (QLD|NSW|VIC|SA|WA|TAS|ACT|NT), url, contact{phone,phoneDisplay,email},
licence, abn, proof{rating,reviewCount,reviewsUrl,yearsTrading,kitchensCompleted},
reviews[{quote,name,suburb,project}] (only verbatim reviews shown on their site),
images.projects[{file:"project-1.jpg",alt,tags[],style}] (alt = what the photo shows, 1 sentence),
images.heroAlt. Set claims.licensed / claims.insured to true ONLY if their site says so.
Pick "theme" from: slate-oak, navy-copper, forest-brass, charcoal-sage, espresso-clay, whichever suits their
existing branding.

MATERIAL:
<paste here>
```

Then save the JSON as `clients/<slug>/client.json`, run `node build.js <slug> --preview`, and read the warnings.
