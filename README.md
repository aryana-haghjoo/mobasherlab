# Mobasher Group website

Website of the Extragalactic Astrophysics Research Group led by Bahram Mobasher
(Department of Physics & Astronomy, UC Riverside).

It is a plain static site (HTML, CSS and a little JavaScript) with **no build
step**. GitHub Pages serves the files as they are, so anyone in the group can
edit a page in the GitHub web editor and the change goes live in about a minute.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `research.html` | Research themes, figures and key papers |
| `surveys.html` | Surveys (GOODS, CANDELS, COSMOS, …) and facilities |
| `pi.html` | Bahram Mobasher: biography, centers, books, embedded CV |
| `people.html` | Current members and alumni |
| `publications.html` | Searchable paper list, read from `data/publications.json` |
| `teaching.html` | Courses and educational programs |
| `outreach.html` | Public outreach (ongoing programs; talks, events & media) |
| `404.html` | Not-found page |

Shared files: `assets/css/main.css` (all styling), `assets/js/main.js` (menu,
starfield, email buttons, figure zoom), `assets/js/publications.js`.

## Common edits

**Update Bahram's CV.** Replace `files/CV_Bahram_Mobasher.pdf` with the new
PDF (keep the file name), then in `pi.html` change the `?v=` value on the three
CV links to the first 10 characters of `sha1sum files/CV_Bahram_Mobasher.pdf`,
so browsers don't show a cached old copy. Appointments, education, honors and
committee service live only in the CV, not on the page.

**Add news.** Edit `data/news.json` only: add an entry at the top with a
`date` (`"YYYY-MM-DD"`, or `"YYYY-MM"`), a short `kind` label (`"New paper"`,
`"Congratulations"`, ...), one sentence of `text` and an optional `link`. The
home page column shows the newest four; `news.html` shows them all.

**Add an outreach activity.** In `outreach.html`, copy one `<li>` line in
the right list (ongoing programs, or talks/events/media) and edit it; newest
first.

**Add or update a group member.** In `people.html`, copy an existing
`<article class="person">` block. The comment at the top of the file explains
the steps: add a photo to `assets/img/people/` (resize it to about 640 px; the
large originals from phones are 4–5 MB), and encode the email address with the
one-line Python command given there. Move graduates to the alumni section and
add a row to the Ph.D. table.

Also add the new member to the `GROUP` list at the top of
`assets/js/publications.js` (surname and first initial, plus `from`, the year
they joined). The publications page lists only papers whose first author is a
group member, written while they were here. When someone leaves, set `until`
to the year they left plus one, so papers finished in the year after they left
still count.

**Change the menu or footer.** Edit them in `index.html` only, then run

```bash
python3 scripts/sync_layout.py
```

which copies them into every other page and highlights the current page's menu
link.

**After editing `main.css` or `main.js`**, bump the `?v=20261205` date on their
`<link>`/`<script>` tags (a find-and-replace across `*.html`) so browsers fetch
the new version instead of a cached copy.

## Publications

`data/publications.json` holds all refereed papers (up to 2000) matching
`author:"Mobasher, B"` in the NASA ADS astronomy database.
`.github/workflows/update-publications.yml` refreshes it every Monday and
commits the change. The page then shows only the group-led subset described
above.

The workflow needs an ADS API token stored as a repository secret:

1. Get a token at <https://ui.adsabs.harvard.edu/user/settings/token> (free ADS account).
2. In the repository: **Settings → Secrets and variables → Actions → New repository secret**,
   name `ADS_TOKEN`, value the token.
3. **Actions → Update publications from NASA ADS → Run workflow** to fetch immediately.

Without the secret the workflow does nothing and the current list stays as it
is. You can also run it locally: `ADS_TOKEN=... python3 scripts/update_publications.py`.

GitHub pauses scheduled workflows in repositories with no activity for 60 days.
If the list stops updating, re-enable the workflow on the Actions tab.

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

The publication list is loaded with `fetch`, so it needs this local server;
opening `index.html` straight from disk will not show it.

## Hosting on GitHub Pages

**Settings → Pages → Build and deployment → Deploy from a branch**, branch
`main`, folder `/ (root)`. The site appears at
`https://<owner>.github.io/<repository>/`. All links are relative, so the site
keeps working when the repository is renamed or transferred, and with a custom
domain.

### Transferring the repository

1. **Settings → General → Danger Zone → Transfer ownership**, enter the new
   owner's GitHub username. They must accept the transfer.
2. The new owner then adds the previous owner back under **Settings →
   Collaborators** (Write or Maintain access).
3. The new owner re-checks **Settings → Pages** and re-adds the `ADS_TOKEN`
   secret if it is missing.
4. The address changes to `https://<new-owner>.github.io/<repository>/`. GitHub
   redirects the repository's git and web URLs, but **not** the old Pages
   address, so update any links pointing to the old one.

## Private files

`_private/` holds source material that must not be published: the original
photo of Bahram and his full CV, which includes personal phone numbers. Git
ignores the folder, so it is never committed or put online. The site uses a
resized copy of the photo, `assets/img/site/bahram-mobasher.jpg`. Do not move
the CV into the published folders.

## Credits

Site background: a deep field from the Vera C. Rubin Observatory
(NOIRLab/NSF/AURA), the same image used on aryana-haghjoo.github.io. Survey
and research figures are from the group's papers and the survey teams credited
on each page. This version is a redesign of the earlier group site,
[srezaeeucr/groupwebsite](https://github.com/srezaeeucr/groupwebsite).
