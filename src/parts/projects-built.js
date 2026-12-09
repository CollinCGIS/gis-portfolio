/* Completed work: the GeoEng Toolkit tools, each a QGIS plugin and an ArcGIS Pro
   toolbox over one tested Python core, with a worked demo project.
   These prepend the planned catalogue in projects.js. */
window.PROJECTS_BUILT = [
{id:'groundwater-report-builder', n:'T1', title:'Groundwater Report Builder', theme:'Built tools', status:'complete',
 goal:'Turn monitoring well, water level and lab data into a complete groundwater monitoring report — flow direction, plume maps, trend tests and an HTML report — in one run.',
 location:'Demo: a fictional dry-cleaner site, eight years of semi-annual monitoring',
 methods:['Universal kriging','Ordinary kriging of log concentration','Mann-Kendall and Sen slope','MAROS trend classes'],
 data:[['Wells, water levels and lab results (tool inputs)',''],['EPA MCL screening levels, editable CSV',''],['Published as a QGIS plugin and an ArcGIS Pro toolbox','']],
 approach:['Water levels interpolated by universal kriging with a linear drift, with leave-one-out cross-validation reported; site-wide gradient and flow direction from a least-squares plane.','Concentrations kriged in log space, non-detects handled at one-half the reporting limit, surfaces clipped to the well hull plus a buffer.','Plume bands drawn at 1, 10, 100 and 1,000 times each screening level, with an exceedance table.','Mann-Kendall with exact probabilities up to ten samples and tie-corrected normal approximation beyond, classified by the MAROS decision rules.'],
 deliverables:['Groundwater elevation contours and flow arrows','Isoconcentration plume maps per analyte','Trend table with Sen slopes and MAROS classes','Self-contained HTML monitoring report','Figure layouts at 300 dpi'],
 caveat:'The demo site, its coordinates and all monitoring data are synthetic and describe no real place. The tool is real; the site is not. The data has since been placed at real coordinates in NAD83 / Pennsylvania North (EPSG:2271) by pure translation, so every distance and result is unchanged and the layers now line up with a basemap.',
 links:[['Interactive plume viewer','viewers/groundwater-plume-viewer.html']],
 maps:[
  {src:'maps/groundwater-report-builder/figure_1.png', alt:'Groundwater elevation contours with flow arrows and monitoring wells', caption:'Figure 1 — groundwater elevation contours, October 2026. Universal kriging of 15 water levels; site-wide gradient 0.0059 ft/ft toward S 44° E, r² 0.996.'},
  {src:'maps/groundwater-report-builder/figure_2.png', alt:'Tetrachloroethene plume map', caption:'Figure 2 — PCE plume. Exceeds its 5 µg/L MCL at 10 of 15 wells, up to 458 µg/L.'},
  {src:'maps/groundwater-report-builder/figure_3.png', alt:'Vinyl chloride plume map', caption:'Figure 3 — vinyl chloride. Increasing at 11 wells and now exceeding its 2 µg/L MCL as far as the furthest down-gradient well.'}]},

{id:'borehole-hub', n:'T2', title:'Borehole Hub', theme:'Built tools', status:'complete',
 goal:'Take AGS4 or DIGGS borehole data through to boring logs, cross-sections, 3D borings, subsurface surfaces and a liquefaction screening.',
 location:'Demo: a fictional waterfront site, 12 borings',
 methods:['AGS4 and DIGGS import','Layer-cake subsurface modelling','SPT liquefaction screening','3D geometry'],
 data:[['AGS4 (.ags) or DIGGS 2.x (.xml), or collar / layer / SPT tables',''],['Published as a QGIS plugin and an ArcGIS Pro toolbox','']],
 approach:['Import borehole data, build layer intervals as 3D lines and SPT tests as 3D points for the QGIS 3D view or ArcGIS Pro scenes.','Build a layer-cake subsurface model and cut cross-sections along any lines.','Contour top-of-unit, depth, thickness and groundwater surfaces.','Screen SPT liquefaction: factor of safety per test, then LPI and reconsolidation settlement per boring.'],
 deliverables:['One-page boring logs as PDF','Cross-sections along arbitrary alignments','Top-of-rock, thickness and groundwater contour maps','LPI and settlement by boring','Self-contained HTML data report'],
 caveat:'The demo site and all borehole data are synthetic. The liquefaction screening is a screening-level LPI calculation at an assumed PGA and magnitude, not a site-response analysis, and would not substitute for one.',
 links:[['Interactive borehole and liquefaction viewer','viewers/borehole-hub-viewer.html']],
 maps:[
  {src:'maps/borehole-hub/figure_1.png', alt:'Boring location plan', caption:'Figure 1 — boring location plan.'},
  {src:'maps/borehole-hub/figure_2.png', alt:'Subsurface cross-section', caption:'Figure 2 — cross-section. Fill over loose alluvial sand thickening toward the bulkhead, with a soft estuarine clay lens logged in 5 of 12 borings.'},
  {src:'maps/borehole-hub/figure_3.png', alt:'Liquefaction potential index map', caption:'Figure 3 — liquefaction screening at PGA 0.30 g, Mw 7.0. LPI ranges from 4 inland to 26 on the waterfront; five borings fall in the very high class.'}]},

{id:'pipeline-class-hca', n:'T3', title:'Pipeline Class Location and HCA', theme:'Built tools', status:'complete',
 goal:'Determine 49 CFR 192.5 class locations and 192.903 high consequence areas along a gas transmission line, and flag the segments needing a 192.611 design-pressure review.',
 location:'Demo: a fictional 9.16-mile transmission lateral',
 methods:['Sliding-mile dwelling unit counts','Potential impact radius','Regulatory class determination','Alignment sheet cartography'],
 data:[['Pipeline centreline, building footprints with dwelling units, identified sites',''],['49 CFR 192.5, 192.903 and 192.611',''],['Published as a QGIS plugin and an ArcGIS Pro toolbox','']],
 approach:['Count dwelling units in the sliding mile at every evaluation station and assign class locations against the Class 2 and Class 3 thresholds.','Compute the potential impact radius from diameter and MAOP, then determine HCAs by Method 1.','Compare study class against class of record and check MAOP against the design pressure for each new class.','Render a straight-line alignment sheet: buildings by station and offset, the sliding-mile count, and class, HCA and review status as stacked bands.'],
 deliverables:['Class location segments with stationing','HCA segments and potential impact zone','Evaluation station table','Alignment sheet at tabloid size','Design-pressure review list'],
 caveat:'The pipeline, buildings and records are synthetic. The output is a screening that supports a regulatory review; class determinations of record require field verification of occupancy and identified sites.',
 links:[['Interactive class and HCA viewer','viewers/pipeline-class-hca-viewer.html']],
 maps:[
  {src:'maps/pipeline-class-hca/figure_1.png', alt:'Class location and HCA alignment sheet', caption:'Figure 1 — alignment sheet. Ten pieces totalling 2.19 miles fall in a higher class than the class of record, and every one has an MAOP above the design pressure for its new class.'},
  {src:'maps/pipeline-class-hca/figure_2.png', alt:'Class location map', caption:'Figure 2 — class locations: 6.21 mi Class 1, 1.40 mi Class 2, 1.31 mi Class 3, 0.25 mi Class 4.'},
  {src:'maps/pipeline-class-hca/figure_3.png', alt:'High consequence area map', caption:'Figure 3 — high consequence areas, Method 1: 2.96 miles in 7 segments, with a potential impact radius of 524 ft on the 24-inch pipe and 717 ft on the 30-inch.'}]},

{id:'culvert-inlet-screener', n:'T4', title:'Culvert and Inlet Capacity Screener', theme:'Built tools', status:'complete',
 goal:'Delineate watersheds from a DEM, estimate peak flows, and screen culverts and curb inlets against FHWA capacity methods.',
 location:'Demo: a fictional road corridor, six culverts and six inlets',
 methods:['DEM watershed delineation','Rational method and NRCS TR-55','FHWA HDS-5 culvert hydraulics','HEC-22 inlet capacity'],
 data:[['DEM, culvert and inlet inventory, land cover',''],['FHWA HDS-5 and HEC-22',''],['Published as a QGIS plugin and an ArcGIS Pro toolbox','']],
 approach:['Delineate the contributing watershed and flow path for each structure from the DEM, with time of concentration.','Estimate peak flow by the rational method up to 100 acres and TR-55 above it, for storms from 2 to 100 years.','Compute headwater and capacity for each culvert under HDS-5 inlet and outlet control.','Screen curb inlets for interception, carryover and gutter spread against the allowable spread under HEC-22.'],
 deliverables:['Watershed and flow path layers','Culvert screening table with headwater and status','Performance curves per structure','Inlet spread and carryover table'],
 caveat:'Screening level only. Flows come from regional methods rather than a routed hydrologic model, and culvert hydraulics assume the inlet and barrel conditions entered. It identifies structures that need design attention; it does not design them.',
 links:[['Interactive capacity viewer','viewers/culvert-capacity-viewer.html']],
 maps:[
  {src:'maps/culvert-inlet-screener/figure_1.png', alt:'Watershed map with culverts', caption:'Figure 1 — watersheds delineated from the DEM. At the 25-year storm C-2 overtops the road and C-4 runs at 124% of capacity.'},
  {src:'maps/culvert-inlet-screener/figure_2.png', alt:'Culvert performance curves', caption:'Figure 2 — headwater against flow for each culvert, with the design storm marked.'},
  {src:'maps/culvert-inlet-screener/figure_3.png', alt:'Inlet screening map', caption:'Figure 3 — curb inlets. The upstream openings intercept only 20% to 46% of their flow, so gutter spread passes the 10 ft limit from I-3 to the sag inlet.'}]},

{id:'lead-service-line', n:'T5', title:'Lead Service Line Inventory Builder', theme:'Built tools', status:'complete',
 goal:'Build an EPA Lead and Copper Rule Improvements service line inventory, predict material for unknown lines, and schedule a ten-year replacement program.',
 location:'Demo: a fictional water system, 2,592 service lines',
 methods:['LCRI material categorisation','Predictive modelling with cross-validation','Replacement program scheduling','Public inventory output'],
 data:[['Service line records, parcels, water mains, install dates',''],['EPA Lead and Copper Rule Improvements',''],['Published as a QGIS plugin and an ArcGIS Pro toolbox','']],
 approach:['Categorise every line by LCRI rules across the utility and customer sides, including galvanized requiring replacement.','Fit a likelihood model for the unknown lines on the lines already identified, and report cross-validated performance.','Build work packages by street and neighbourhood, ranked, and schedule them to meet the statutory deadline.','Produce the public-facing inventory and the customer notification list.'],
 deliverables:['Service line inventory by LCRI category','Likelihood ratings for unknown lines','Ranked replacement work packages with years','Validation sample plan','Public inventory and notification list'],
 caveat:'Synthetic records throughout. The likelihood model reports an AUC of 0.99 on this demo, which is a property of synthetic data with clean structure — real utility records are messier and a real model would do considerably worse. Treat the number as a demonstration that the pipeline works, not as expected field performance.',
 links:[],
 maps:[
  {src:'maps/lead-service-line/figure_1.png', alt:'Service line inventory map', caption:'Figure 1 — inventory: 163 lead, 71 galvanized requiring replacement, 1,686 unknown, 672 non-lead.'},
  {src:'maps/lead-service-line/figure_2.png', alt:'Likelihood map for unknown service lines', caption:'Figure 2 — likelihood for the 1,686 unknown lines. Lines rated high are lead or GRR 70% of the time; lines rated low, 4%.'},
  {src:'maps/lead-service-line/figure_3.png', alt:'Replacement program map', caption:'Figure 3 — the ten-year replacement program: 1,920 lines in the pool, at least 192 a year to finish by November 2037.'}]}
];
