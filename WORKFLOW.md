# Changing the site

The loop is always the same:

```
edit something  →  commit  →  live in ~1 to 2 minutes
```

GitHub Pages redeploys on every push to `main`, and the **Build site** action
rebuilds the pages whenever anything in `src/` changes, so there is no deploy
step to trigger and nothing to run yourself. Committing *is* publishing.

---

## Editing from a browser, with nothing installed

This is the quickest way to change wording, colours or type. No clone, no
Python, no terminal.

1. Go to the repository on github.com and **press the full stop key** (`.`).
   The whole repository opens in a VS Code editor in your browser. (The long
   way round, if you prefer: change `github.com` to `github.dev` in the address
   bar.)
2. Open the file you want from the file tree on the left — see the table below
   for which one.
3. Edit it. It saves as you type.
4. Click the **source control** icon on the left bar (the branching arrows, with
   a badge showing how many files you changed), type a short message saying what
   you did, and click the **✓ Commit & Push** button.

About a minute later the **Build site** action reassembles `index.html` and
`practice.html` and commits them; Pages redeploys a few seconds after that.
Watch it under the **Actions** tab if you want to see it happen. If the action
fails, the site is left exactly as it was — a broken edit cannot take the site
down, it just does not get published.

For a single small change you can skip the editor entirely: open the file on
github.com, click the **pencil** icon, edit, and use **Commit changes** at the
bottom.

**Never edit `index.html` or `practice.html`.** They are built from `src/` and
the next build overwrites them. Everything you want to change is in `src/`.

---

## What lives where

| You want to change | Edit |
| --- | --- |
| Your name, email, phone, location | `src/parts/site-data.js` |
| The big heading and intro on each page | `src/parts/gallery-body.html` |
| Colours, fonts, the light and dark themes | `src/parts/style.css` |
| Heading sizes, spacing, card and page layout | `src/parts/gallery.css` |
| The consulting page's own styling | `src/parts/consult.css` |
| Project text, titles, methods, caveats | `src/parts/projects-built.js` |
| Which maps appear on the Live maps page, and their blurbs | `src/parts/maps-data.js` |
| The browser tab titles | `src/build.py` |
| A figure on a project page | the PNG in `maps/<project>/` |
| An interactive map: its styling, data or layers | the HTML in `viewers/` |

Everything under `src/` is rebuilt automatically on commit. The last two are
served as they are, so they need no build at all.

### The headings

The page headings and the paragraph under each are plain HTML in
`src/parts/gallery-body.html`:

```html
<a class="brand" href="#index">Project Gallery</a>      <!-- top-left, every page -->
<h1>Environmental GIS projects</h1>                     <!-- the gallery -->
<p class="lede">Analyses of heat, water, forest …</p>   <!-- the paragraph under it -->
<h1>Live web maps</h1>                                  <!-- the maps page -->
```

Search the file for the words you can see on the page and change them in place.

### The colours and fonts

Everything visual comes from a short list of custom properties at the top of
`src/parts/style.css`. Change one value and it updates everywhere it is used —
the links, the buttons, the legend swatches, the focus outlines:

```css
:root{
  --bg:#eef2f0;        /* page background      */
  --surface:#f9fbfa;   /* cards, panels        */
  --ink:#0e1d1a;       /* body text            */
  --ink-2:#4a5b57;     /* secondary text       */
  --line:#cdd8d4;      /* rules and borders    */
  --accent:#0b6b5c;    /* links, active states */
  --font-display:"Bricolage Grotesque", …     /* headings */
  --font-body:"IBM Plex Sans", …              /* body     */
  --font-mono:"IBM Plex Mono", …              /* labels   */
}
```

There are **three** blocks to keep in step: the `:root{…}` light theme, the
`@media (prefers-color-scheme: dark)` block, and the `:root[data-theme="dark"]`
block below it. The last two hold the same dark values — one for people whose
system is set to dark, one for the Theme button on the page. Change a colour in
only one and the site will look right until someone switches theme.

Heading *sizes* are in `src/parts/gallery.css`:

```css
.gh h1{font-size:clamp(2rem,5.5vw,3.1rem)}   /* min, preferred, max */
```

The three values are the smallest size, the size it wants at the current window
width, and the largest. Raising the last number makes the heading bigger on a
wide screen without affecting phones.

---

## Working on your own machine instead

Worth it when you want to *see* a change before anyone else can — a colour, a
layout, anything you will want to try three or four times. Editing in the
browser means a commit per attempt; editing locally means saving and pressing
refresh.

You need [Git](https://git-scm.com/download/win) and Python 3.
[GitHub Desktop](https://desktop.github.com/) handles the clone, commit and push
with buttons if you would rather not use a terminal.

```bat
git clone https://github.com/CollinCGIS/gis-portfolio
cd gis-portfolio
```

### The loop, in full

```bat
git pull                      :: always first — see the warning below
:: edit something under src\parts\
python src\build.py           :: only to preview locally; the action does this on commit
start index.html              :: look at it before you ship it
git add -A
git commit -m "What you changed"
git push
```

Building locally is optional. It is how you see the change before pushing — the
**Build site** action does exactly the same thing after you commit, and a build
you ran yourself just means the action finds nothing left to do.

> **Always `git pull` first.** The build action commits to this repository, and
> so does Claude. Starting from a stale copy means either a rejected push or,
> worse, a commit that reverts changes you did not know were there. One
> `git pull` avoids both.

---

## Changing a figure

The project pages show PNGs from `maps/<project>/figure_1.png` and so on. They
come from the print layouts in the QGIS projects.

1. Open the demo's `.qgz` in QGIS.
2. **Project → Layouts**, open the layout you want.
3. Change what you like. Set the title block — it currently reads
   `Prepared by ____ · ____`, waiting for your name and a date.
4. **Layout → Export as Image**, PNG at 300 dpi.
5. Save it over the matching file in `maps/<project>/`, keeping the name.
6. Commit and push. No rebuild — the page points at the file, not its contents.

To add a *fourth* figure to a project rather than replace one, save it as
`figure_4.png` and add an entry to that project's `maps:` array in
`src/parts/projects-built.js`:

```js
{src:'maps/culvert-inlet-screener/figure_4.png',
 alt:'What the figure shows, for screen readers',
 caption:'Figure 4 — what it shows and the one number that matters.'}
```

Then rebuild.

### Where to keep the QGIS projects

The five georeferenced demo projects are not in this repository — they are large
and they are inputs, not outputs. Keep them wherever you work, and treat this
repository as where their *results* get published. If you would rather version
them too, put them in a second repository rather than this one, so the site stays
small and quick to clone.

---

## Changing an interactive map

The four maps on the **Live maps** page are the four files in `viewers/`. There
is no map server anywhere: each file is one self-contained page with Leaflet,
the stylesheet, the data and the map configuration all inlined. Nothing is
fetched except the OpenStreetMap basemap tiles. Change the file, push, done —
the Live maps page and the project pages both frame the same file.

The page frames each viewer with `?embed=1`, which hides its header and findings
strip because the surrounding page already carries both. Opened on its own the
viewer shows everything.

### To restyle one by hand

Open the file and edit the `SITE_MAP` object near the bottom. It holds the layer
list, the styling function for each layer, the popup markup, the legend rows and
the four findings in the strip. Colours are CSS custom properties defined at the
top of the same file, so changing `--class1` there changes it in the legend and
on the map together.

### To rebuild one from QGIS instead

This is the route to take when you have styled a project properly in QGIS and
want that styling on the web rather than hand-editing JavaScript.

1. Install [qgis2web](https://plugins.qgis.org/plugins/qgis2web/) from
   **Plugins → Manage and Install Plugins**.
2. Style the layers in QGIS exactly as you want them on the web. Set each
   layer's name as you want it read, since qgis2web uses it in the layer list.
3. Under each layer's **Properties → Display**, set the HTML map tip — that
   becomes the popup. Under **Fields**, hide the columns you do not want shown.
4. **Web → qgis2web → Create web map**. Choose **Leaflet**. On the right, pick a
   basemap, tick *Add layers list*, *Add scale bar* and *Add measure tool* as you
   like, set **Extent** to *Fit to layers extent*, and set **Minify GeoJSON** on
   to keep the files small.
5. **Export**. It writes a *folder*, not a single file.
6. Copy that whole folder into `viewers/`, for example
   `viewers/culvert-qgis/`, and point the entry in `src/parts/maps-data.js` at
   `viewers/culvert-qgis/index.html`. Rebuild and push.

Two things to know before you commit to it. A qgis2web export does not honour
`?embed=1`, so either drop that from `MAPS_EMBED` in `src/parts/maps-data.js` or
leave the hand-built viewers on the Live maps page and link the qgis2web ones
from the project pages. And the export carries QGIS's look, not this site's, so
a mix of both will not match — worth doing all four at once if you do any.

### Where the links live

Each project's `links:` array in `src/parts/projects-built.js`:

```js
links:[['Interactive capacity viewer','viewers/culvert-capacity-viewer.html']],
```

To add, remove or reorder what appears on the Live maps page, edit
`src/parts/maps-data.js` and rebuild. Each entry needs a `viewer` path and a
`project` id matching an entry in `src/parts/projects-built.js`.

---

## Checking before you push

Open `index.html` from your disk and click through it. The whole site works from
the filesystem, framed maps included — the only thing that will not load is the
basemap if you are offline, and the viewer says so on the page when that happens.

Worth a look each time:

- the project you changed, and the one after it
- the Live maps page, if you touched `maps-data.js`
- one page at phone width — narrow the window until the layout stacks

If a page comes up blank, it is almost always a JavaScript syntax error in a
file you edited: a missing comma or an unescaped apostrophe in a string. Press
F12, read the first red line in the Console, and it names the file and line.

---

## If something goes wrong

Every change is a commit, so nothing is lost.

**From the browser.** Open the repository on github.com, click **Commits**, find
the one you want to undo, open it, and use the **Revert** button. GitHub makes a
new commit putting things back and the site rebuilds itself.

**From a clone:**

```bat
git revert HEAD
git push
```

Either way it is a new commit undoing the previous one, which is safer than
rewriting history on a branch GitHub Pages is serving.

**If the page looks unchanged**, check the **Actions** tab. A red cross on
"Build site" means the build failed and the old pages are still live — click
into the run and the log says which file and line. A green tick means it
published, so try a hard refresh (`Ctrl`+`F5`); browsers cache these pages hard.

**If a page comes up blank**, it is almost always a JavaScript syntax error in a
file you edited — a missing comma, or an apostrophe inside a `'…'` string that
needs to be written `\'`. Press `F12` and read the first red line in the
Console; it names the file and the line.
