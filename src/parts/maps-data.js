/* Live web maps hosted on GIS Cloud.

   Each entry is one published map. `id` is the GIS Cloud map id; `project` ties
   it to the matching entry in projects-built.js so the project page can show it
   too. The embed URL is GIS Cloud's own iframe renderer, documented at
   manual.giscloud.com, and it only returns a map once the map has been shared
   publicly from the Map Editor. Until then the frame stays blank and the direct
   link below it is the way in. */
window.MAPS_DATA = [
  {
    id: '3400933',
    project: 'pipeline-class-hca',
    title: 'Pipeline class location and HCA screening',
    subtitle: 'Ridgeline Lateral 300',
    place: 'Prince Edward County, Virginia',
    crs: 'NAD83 / Virginia South (ftUS), EPSG:2284',
    blurb: 'A 9.2-mile gas transmission line screened against 49 CFR 192. Class locations are ' +
           'coloured 1 to 4 by the sliding-mile dwelling-unit count; high consequence areas follow ' +
           'Method 1 of 192.903. Click a class segment and it tells you which rule produced it.',
    layers: ['Class locations 1 to 4', 'High consequence areas', 'Potential impact zone',
             'Pipeline centreline', 'Identified sites, counted and excluded', 'Towns and subdivisions'],
    reads: 'Click a class or HCA segment for the determination behind it.'
  },
  {
    id: '3400932',
    project: 'groundwater-report-builder',
    title: 'Groundwater plume and trend screening',
    subtitle: 'Former Building C dry cleaner',
    place: 'near Milton, Pennsylvania',
    crs: 'NAD83 / Pennsylvania North (ftUS), EPSG:2271',
    blurb: 'An October 2026 monitoring event for a chlorinated solvent release. PCE is contoured at ' +
           'one and ten times its MCL, the water table is mapped at half-foot intervals, and all ' +
           'fifteen wells are symbolised by which federal limits they exceed.',
    layers: ['PCE plume at 1x and 10x the MCL', 'Vinyl chloride plume', 'Water table contours',
             'Flow direction', 'Monitoring wells by exceedance', 'Site features and ISCO area'],
    reads: 'Click a well for its full analyte table against the MCLs.'
  },
  {
    id: '3400802',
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
    id: '3400825',
    project: 'borehole-hub',
    title: 'Geotechnical boring program',
    subtitle: 'Harbor Point Terminal',
    place: 'Havre de Grace waterfront, Maryland',
    crs: 'NAD83 / Maryland (ftUS), EPSG:2248',
    blurb: 'Twelve boring logs behind a proposed warehouse. Depth to bedrock is interpolated into a ' +
           'seven-step surface with contours, and each boring is coloured by its liquefaction ' +
           'potential index.',
    layers: ['Depth to bedrock', 'Top of rock contours', 'Liquefaction potential zones',
             'Borings by LPI class', 'Cross-section lines', 'Site features'],
    reads: 'Click a boring for depth, groundwater, rock, blow counts and settlement.'
  }
];

/* GIS Cloud's iframe renderer. Options are the ones its own Embed tab offers. */
window.MAPS_EMBED = function(id){
  return 'https://editor.giscloud.com/rest/1/maps/' + id +
         '/render.iframe?toolbar=1&popups=1&layerlist=1';
};
window.MAPS_DIRECT = function(id){
  return 'https://editor.giscloud.com/map/' + id;
};
