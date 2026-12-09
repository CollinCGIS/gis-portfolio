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
| Which GIS Cloud maps appear, and their blurbs | `src/parts/maps-data.js` | yes |
| Colours, type, spacing, layout | `src/parts/*.css` | yes |
| Page structure and wording outside the project data | `src/parts/*-body.html` | yes |
| A figure on a project page | the PNG in `maps/<project>/` | no |
| An interactive viewer | the HTML in `viewers/` | no |
| A GIS Cloud map's styling or data | nothing here — change it in GIS Cloud | no |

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

## Changing an interactive viewer

Each file in `viewers/` is one self-contained page: Leaflet, the stylesheet, the
data and the map configuration, all inlined. Nothing is fetched except the
basemap tiles.

**To restyle one by hand**, open the file and edit the `SITE_MAP` object near the
bottom — it holds the layer list, the colours, the legend rows and the stats
strip. The colours are CSS custom properties defined at the top of the file, so
changing `--class1` there changes it in the legend and on the map together.

**To regenerate one from QGIS instead**, use the
[qgis2web](https://plugins.qgis.org/plugins/qgis2web/) plugin: style the layers
in QGIS, then **Web → qgis2web → Create web map**, choose Leaflet, and export.
It produces a folder rather than a single file, so put the whole folder in
`viewers/` and point the link at its `index.html`. You lose the shared look of
the current viewers and gain whatever you built in QGIS — a reasonable trade if
your QGIS styling has moved well past what these were built with.

The links to the viewers live in each project's `links:` array in
`src/parts/projects-built.js`:

```js
links:[['Interactive capacity viewer','viewers/culvert-capacity-viewer.html']],
```

---

## Changing a GIS Cloud map

Nothing in this repository changes. The **Live maps** page frames the maps live
from GIS Cloud, so whatever you do there appears on the site as soon as you
reload.

**From the Map Editor**, open the map and restyle layers directly — symbology,
labels, which layers are on by default, the legend text.

**From QGIS**, install the
[GIS Cloud Publisher](https://plugins.qgis.org/plugins/gis_cloud_publisher/)
plugin. It publishes a QGIS project to GIS Cloud with the symbology carried
across, and it can update an already-published map, or just specific layers,
as the project changes. Save the QGIS project locally first — the plugin needs
it saved to be able to update the map later.

Remember that a map must have **Publicly available** ticked, in **Map → Share or
Publish → General**, before it will render in a frame. A map that is private
shows an empty frame on the site.

To add, remove or reorder the maps on the Live maps page, edit
`src/parts/maps-data.js` and rebuild. Each entry needs the GIS Cloud map id,
which is the number at the end of its editor URL.

---

## Checking before you push

Open `index.html` from your disk and click through it. Everything works from the
filesystem except the GIS Cloud frames, which need the real site.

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
