# GIS portfolio

A static site: a project gallery, a consulting practice page, and three self-hosted
interactive web maps. No build step and no dependencies — every page is plain HTML,
CSS and JavaScript that a browser runs directly.

Live at **https://collincgis.github.io/gis-portfolio/**

| Path | What it is |
| --- | --- |
| `index.html` | Project gallery, including the **Live maps** page |
| `practice.html` | Consulting practice site |
| `maps/` | Figure images shown on the project pages |
| `viewers/` | Three self-contained Leaflet viewers, one file each |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## The embedded maps

The **Live maps** page frames four maps hosted on GIS Cloud. A GIS Cloud map renders
inside a frame only once it has been shared publicly from its Map Editor. Until then the
frame stays empty and the direct link under each map is the way in. Nothing in this
repository needs to change when those maps are shared.

## Updating the site

Replace the changed files and commit. GitHub Pages redeploys within a minute or two.

## A note on the data

Every site, measurement and result in the viewers and figures is synthetic. They were
generated to demonstrate the tools and describe no real place, asset or contamination.
The coordinates are real so the data behaves like GIS data, not because the sites are.
