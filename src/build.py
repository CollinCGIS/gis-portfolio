#!/usr/bin/env python3
"""Build the two site pages from the parts in this folder.

    python src/build.py

Writes index.html (the project gallery) and practice.html (the consulting site)
to the repository root, which is what GitHub Pages serves. Nothing else is
touched: the figures in maps/ and the viewers in viewers/ are files you manage
directly.

Everything is inlined into each page on purpose. One file per page means no
asset paths to get wrong, nothing to cache-bust, and a page you can open from
your own disk to check before you commit it.
"""
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
PARTS = HERE / 'parts'
ROOT = HERE.parent

FONTS = ("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;"
         "12..96,700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap")

RESET = """<style>
:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{margin:0;font:14px system-ui,-apple-system,"Segoe UI",sans-serif}
img{max-width:100%}
[hidden]{display:none!important}
</style>"""


def assemble(title, desc, css_files, body_file, js_files, out_name):
    head = (f"<title>{title}</title>\n"
            '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
            '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
            f'<link rel="stylesheet" href="{FONTS}">\n')
    css = "".join((PARTS / f).read_text(encoding='utf-8') for f in css_files)
    js = "".join("<script>\n" + (PARTS / f).read_text(encoding='utf-8') + "\n</script>\n"
                 for f in js_files)
    body = head + "<style>\n" + css + "\n</style>\n" + \
        (PARTS / body_file).read_text(encoding='utf-8') + "\n" + js

    doc = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
           '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
           f'<meta name="description" content="{desc}">\n'
           '<meta name="color-scheme" content="light dark">\n'
           f'{RESET}\n</head>\n<body>\n{body}</body>\n</html>\n')
    out = ROOT / out_name
    out.write_text(doc, encoding='utf-8')
    print(f'  {out_name:16s} {len(doc) // 1024:4d} KB')


def main():
    print('Building:')
    assemble(
        "GIS Project Gallery",
        "Environmental GIS projects on heat, water, forest, habitat and energy "
        "landscapes, each built on public data with its method and limitations stated.",
        ["style.css", "gallery.css"],
        "gallery-body.html",
        ["common.js", "site-data.js", "projects-built.js", "projects.js",
         "maps-data.js", "gallery.js"],
        "index.html",
    )

    # the consulting page keeps its interactive tools in a separate file and
    # drops them into a placeholder, so the two can be edited independently
    cbody = (PARTS / 'consult-body.html').read_text(encoding='utf-8')
    assert '<!--TOOLS_INNER-->' in cbody, 'consult-body.html lost its <!--TOOLS_INNER--> marker'
    (PARTS / 'consult-body.built.html').write_text(
        cbody.replace('<!--TOOLS_INNER-->',
                      (PARTS / 'tools-inner.html').read_text(encoding='utf-8')),
        encoding='utf-8')

    assemble(
        "Environmental GIS Consulting",
        "Spatial analysis for environmental and ecological work: remote sensing, lidar, "
        "habitat assessment, watershed analysis, siting studies and repeatable GIS workflows.",
        ["style.css", "style2.css", "consult.css"],
        "consult-body.built.html",
        ["lib.js", "demos-consult.js", "common.js", "gismath.js", "site-data.js",
         "tools.js", "consult.js"],
        "practice.html",
    )
    print('\nDone. Open index.html to check it, then commit and push.')


if __name__ == '__main__':
    main()
