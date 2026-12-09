/* The live web maps, served from this repository.

   Each entry is one viewer in viewers/. They are self-contained Leaflet pages:
   Leaflet, the stylesheet, the config and the GeoJSON are all inlined into one
   file, so a viewer has no build step, no API key, no account and no monthly
   bill. The only thing it fetches is OpenStreetMap tiles, and it says so on the
   page if those are blocked.

   `project` ties the map to the matching entry in projects-built.js so the
   project page can show the same viewer under its write-up.

   To rebuild a viewer after editing it in QGIS, see WORKFLOW.md. */
window.MAPS_DATA = [
  {
    viewer: 'viewers/pipeline-class-hca-viewer.html',
    project: 'pipeline-class-hca',
    title: 'Pipeline class location and HCA screening',
    subtitle: 'Ridgeline Lateral 300',
    place: 'Prince Edward County, Virginia',
    crs: 'NAD83 / Virginia South (ftUS), EPSG:2284',
    blurb: 'A 9.2-mile gas transmission line screened against 49 CFR 192. Class locations are ' +
           'coloured 1 to 4 by the sliding-mile dwelling-unit count; high consequence areas follow ' +
           'Method 1 of 192.903. Click a class segment and it tells you which rule produced it.',
    layers: ['Class locations 1 to 4', 'High consequence areas', 'Pipeline centreline',
             'Buildings counted and excluded', 'Identified sites', 'Towns, parks, roads and creeks'],
    reads: 'Click a class or HCA segment for the determination behind it.'
  },
  {
    viewer: 'viewers/groundwater-plume-viewer.html',
    project: 'groundwater-report-builder',
    title: 'Groundwater plume and trend screening',
    subtitle: 'Former Building C dry cleaner',
    place: 'near Milton, Pennsylvania',
    crs: 'NAD83 / Pennsylvania North (ftUS), EPSG:2271',
    blurb: 'An October 2026 monitoring event for a chlorinated solvent release. Each contaminant is ' +
           'contoured at one and ten times its MCL, the water table is mapped at half-foot intervals, ' +
           'and all fifteen wells are symbolised by which federal limits they exceed.',
    layers: ['Plumes for PCE, TCE, cis-1,2-DCE and VC', 'Vinyl chloride in 2019 for comparison',
             'Water table contours', 'Flow direction', 'Monitoring wells by exceedance',
             'Site features and ISCO area'],
    reads: 'Switch contaminant in the rail, then click a well for its analyte table and VC trend.'
  },
  {
    viewer: 'viewers/culvert-capacity-viewer.html',
    project: 'culvert-inlet-screener',
    title: 'Culvert and inlet capacity screening',
    subtitle: 'Mill Run drainage study',
    place: 'near Marion, North Carolina',
    crs: 'NAD83 / North Carolina (ftUS), EPSG:2264',
    blurb: 'Six culverts and six curb inlets checked against the 25-year storm. Watersheds were ' +
           'delineated from a DEM and are coloured by the status of the culvert they drain to, from ' +
           'adequate through to overtopping.',
    layers: ['Watersheds by culvert status', 'Culverts screened', 'Curb inlets screened',
             'Longest flow paths', 'Land cover and runoff', 'Roads and creek'],
    reads: 'Click a culvert for design flow, headwater and capacity; an inlet for spread and bypass.'
  },
  {
    viewer: 'viewers/borehole-hub-viewer.html',
    project: 'borehole-hub',
    title: 'Geotechnical boring program',
    subtitle: 'Harbor Point Terminal',
    place: 'Havre de Grace waterfront, Maryland',
    crs: 'NAD83 / Maryland (ftUS), EPSG:2248',
    blurb: 'Twelve boring logs behind a proposed warehouse. Four surfaces are interpolated from the ' +
           'logs and switched from the rail — top of rock, depth to water, and the thickness of the ' +
           'alluvial sand and the estuarine clay — and each boring is coloured by its liquefaction ' +
           'potential index.',
    layers: ['Top of bedrock', 'Depth to water', 'Alluvial sand and estuarine clay thickness',
             'Liquefaction potential zones', 'Borings by LPI class', 'Cross-section lines'],
    reads: 'Click a boring for its full log, liquefaction index and SPT summary.'
  }
];

/* Both point at the same file. The framed copy asks the viewer to drop its own
   header and findings strip, because this page already states both; opened on
   its own it keeps them. */
window.MAPS_EMBED = function(m){ return m.viewer + '?embed=1'; };
window.MAPS_DIRECT = function(m){ return m.viewer; };
