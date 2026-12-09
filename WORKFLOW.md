# Changing the site

The loop is always the same:

```
edit something  →  (rebuild, if it was a page source)  →  commit  →  push  →  live in ~1 minute
```

GitHub Pages redeploys on every push to `main`. There is no build server and no
deploy step to trigger — pushing *is* deploying.

---

## What lives where

| You want to change | Edit | Rebuild? |
| --- | --- | --- |
| Project text, titles, methods, caveats | `src/parts/projects-built.js`, `src/parts/projects.js` | yes |
| Your name, email, location | `src/parts/site-data.js` | yes |
| Which maps appear on the Live maps page, and their blurbs | `src/parts/maps-data.js` | yes |
| Colours, type, spacing, layout | `src/parts/*.css` | yes |
| Page structure and wording outside the project data | `src/parts/*-body.html` | yes |
| A figure on a project page | the PNG in `maps/<project>/` | no |
| An interactive map: its styling, data or layers | the HTML in `viewers/` | no |

"Rebuild" means `python src/build.py`. It reads `src/parts/` and writes
`index.html` and `practice.html` at the repository root. Those two files are
generated: never edit them directly, because the next build overwrites them.

---

## Setting up, once

You need [Git](https://git-scm.com/download/win) and Python 3. If you would
rather not use a terminal, [GitHub Desktop](https://desktop.github.com/) handles
the clone, commit and push with buttons; you still run the build command, or skip
it entirely when you are only swapping figures.

```bat
git clone https://github.com/CollinCGIS/gis-portfolio
cd gis-portfolio
```

## The loop, in full

```bat
git pull                      :: always first — see the warning below
python src\build.py           :: only if you changed something in src\parts\
start index.html              :: look at it before you ship it
git add -A
git commit -m "What you changed"
git push
```

> **Always `git pull` first.** Claude pushes to this repository too. Starting from
> a stale copy means either a rejected push or, worse, a commit that reverts
> changes you did not know were there. One `git pull` avoids both.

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

Every push is a commit, so nothing is lost. To put the site back exactly as it
was before your last change:

```bat
git revert HEAD
git push
```

That makes a new commit undoing the previous one, which is safer than rewriting
history on a branch GitHub Pages is serving.
