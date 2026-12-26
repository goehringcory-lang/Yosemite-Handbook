// Sources for the page about bridges: a short key, its name, its address (see facts/sources.js).
// HAER is the Historic American Engineering Record of the National Park Service, kept by the Library of Congress. Each of its
// records holds a written history (Richard H. Quin, 1991), photographs, and drawings.
const record = (name, item) => [`HAER: ${name}`, `https://www.loc.gov/item/${item}/`];

export const BRIDGE_SOURCES = {
  br_overview: record('Yosemite National Park Roads and Bridges', 'ca1673'),
  br_stoneman: record('Stoneman Bridge', 'ca1642'),
  br_clark: record('Clark’s Bridge', 'ca1643'),
  br_happy: record('Happy Isles Bridge', 'ca1644'),
  br_tenaya: record('Tenaya Creek Bridge', 'ca1645'),
  br_ahwahnee: record('Ahwahnee Bridge', 'ca1646'),
  br_sugarpine: record('Sugar Pine Bridge', 'ca1647'),
  br_elcapitan: record('El Capitan Bridge', 'ca1648'),
  br_ycreek: record('Yosemite Creek Bridge', 'ca1649'),
  br_pohono: record('Pohono Bridge', 'ca1637'),
  br_bridalveil: record('Bridalveil Fall Bridge No. 2', 'ca1639'),
  br_sentinel: record('Sentinel Bridge', 'ca1641'),
  br_oldhappy: record('Old Happy Isles Bridge', 'ca1636'),
  br_cascade: record('Cascade Creek Bridge', 'ca1632'),
  br_wawona: record('Wawona Covered Bridge', 'ca1653'),
  br_roads: [
    'NPS: Highways in Harmony, Yosemite Roads and Bridges',
    'https://www.npshistory.com/publications/highways/yosemite/yosemite.pdf',
  ],
  br_inventory: ['National Bridge Inventory: Sentinel Bridge', 'https://bridgelookup.com/bridge/65272'],
  br_floods: [
    'California Nevada River Forecast Center: Historic crests at Pohono Bridge',
    'https://www.cnrfc.noaa.gov/obsRiver_hc.php?id=POHC1',
  ],
  br_washout: [
    'NPS archives: Pohono Bridge after the flood, January 17, 1938',
    'https://npgallery.nps.gov/AssetDetail/cc4caaabab4041b096398c208ffa90b4',
  ],
  br_marker: [
    'NPS: Yosemite Underwater, Twentieth Century Floods',
    'https://www.nps.gov/places/000/geology-tour-yosemite-underwater-twentieth-century-floods-stop-5.htm',
  ],
  br_gauging: [
    'NPS: Happy Isles Gauging Station Bridge Removal, in a list of park projects',
    'https://www.nps.gov/yose/learn/management/upload/Appendix_E_CumulativeActions.pdf',
  ],
  br_restore: [
    'NPS: Restoration Strategy for the Merced River (channel widths from Milestone 1978)',
    'https://www.nps.gov/yose/learn/nature/upload/Restoration-Strategy-for-the-Merced-River.pdf',
  ],
  br_usgs: ['Minear and Wright 2013, US Geological Survey: Merced River', 'https://pubs.usgs.gov/of/2013/1016'],
  br_rod: ['NPS: Merced River Plan, Record of Decision (2014)', 'https://www.nps.gov/yose/getinvolved/upload/MRP_ROD_package_Full_web.pdf'],
  br_trust: ['National Trust for Historic Preservation: Bridges of Yosemite Valley', 'https://savingplaces.org/places/bridges-of-yosemite-valley'],
  br_register: ['National Register of Historic Places: Yosemite Valley Bridges', 'https://npgallery.nps.gov/AssetDetail/NRIS/77000160'],
  br_study: ['NPS: Merced River Restoration Study', 'https://home.nps.gov/yose/learn/nature/mercedrestoration-study.htm'],
  br_projects: ['NPS: Merced River Restoration, Projects', 'https://home.nps.gov/yose/learn/nature/mercedrestoration-projects.htm'],
};
