// Sources for the astronomy pages. Keys start with "ast" so they cannot collide with the handbook's own.
const WIKI = 'https://en.wikipedia.org/wiki/',
  NASA = 'https://science.nasa.gov/';

export const ASTRO_SOURCES = {
  // ---------- the sky's calendar and the patterns
  astIau: ['IAU: The constellations', 'https://iauarchive.eso.org/public/constellations/'],
  astArea: ['Wikipedia: Constellations by area', WIKI + 'List_of_constellations_by_area'],
  astTheoi: ['Theoi: Greek star myths', 'https://theoi.com/greek-mythology/star-myths.html'],
  // ---------- the Dippers and the pole
  astUmg: ['Wikipedia: Ursa Major moving group', WIKI + 'Ursa_Major_moving_group'],
  astMizar: ['Wikipedia: Mizar and Alcor', WIKI + 'Mizar_and_Alcor'],
  astDipper: ['Wikipedia: Big Dipper', WIKI + 'Big_Dipper'],
  astPolaris: ['Wikipedia: Polaris', WIKI + 'Polaris'],
  astPolarisRank: ['EarthSky: Polaris', 'https://earthsky.org/brightest-stars/polaris-the-present-day-north-star/'],
  astGuard: [
    'EarthSky: Kochab and Pherkad',
    'https://earthsky.org/brightest-stars/kochab-and-pherkad-guard-the-north-celestial-pole',
  ],
  // ---------- spring
  astArcturus: ['Wikipedia: Arcturus', WIKI + 'Arcturus'],
  astFair: [
    'Chicago History Museum: Arcturus and the 1933 fair',
    'https://www.chicagohistory.org/arcturus-and-art-deco-the-opening-of-the-1933-worlds-fair/',
  ],
  astSpica: ['Wikipedia: Spica', WIKI + 'Spica'],
  astRegulus: ['Astronomy: Regulus', 'https://www.astronomy.com/science/the-lions-pumpkin-shaped-heart/'],
  astVirgo: ['Wikipedia: Virgo Cluster', WIKI + 'Virgo_Cluster'],
  astM13: ['Wikipedia: Messier 13', WIKI + 'Messier_13'],
  // ---------- summer
  astVegaNasa: ['NASA: Vega, a corner of the Summer Triangle', NASA + 'universe/stars/summer-triangle-corner-vega/'],
  astVega: ['Wikipedia: Vega', WIKI + 'Vega'],
  astAltair: ['Wikipedia: Altair', WIKI + 'Altair'],
  astAltairImg: ['U.S. National Science Foundation release', 'https://www.eurekalert.org/news-releases/826387'],
  astDeneb: [
    'Sky & Telescope: Deneb',
    'https://skyandtelescope.org/astronomy-resources/stargazing-basics/learn-the-sky/meet-deneb-the-bright-but-distant-star/',
  ],
  astAntares: ['Wikipedia: Antares', WIKI + 'Antares'],
  astRift: [
    'EarthSky: The Great Rift',
    'https://earthsky.org/clusters-nebulae-galaxies/the-great-rift-in-the-milky-way/',
  ],
  // ---------- the pole's wobble
  astPrecess: ['NASA: From Stargazers to Starships, precession', 'https://pwg.gsfc.nasa.gov/stargaze/Sprecess.htm'],
  astThuban: ['EarthSky: Thuban', 'https://earthsky.org/brightest-stars/thuban-past-north-star/'],
  astIndestr: ['Wikipedia: The Indestructibles', WIKI + 'The_Indestructibles'],
  // ---------- fall
  astAndNasa: [
    'NASA: The history of the Andromeda Galaxy',
    NASA + 'missions/hubble/nasas-hubble-traces-hidden-history-of-andromeda-galaxy/',
  ],
  astAlgol: ['Wikipedia: Algol', WIKI + 'Algol'],
  // ---------- meteors
  astStreams: ['NASA JPL: Meteor streams and their parent bodies', 'https://ssd.jpl.nasa.gov/sb/meteor_streams.html'],
  astPerseid: ['NASA: Perseids', NASA + 'solar-system/meteors-meteorites/perseids/'],
  astGeminid: ['NASA: Geminids', NASA + 'solar-system/meteors-meteorites/geminids/'],
  astMeteor: ['NASA: Meteors and meteorites', NASA + 'solar-system/meteors-meteorites/facts/'],
  astMeteorHigh: [
    'EarthSky: How high meteors burn',
    'https://earthsky.org/space/at-what-altitude-do-meteors-become-incandescent/',
  ],
  astZhr: ['Wikipedia: Zenithal hourly rate', WIKI + 'Zenithal_hourly_rate'],
  astImo: ['International Meteor Organization: 2027 calendar', 'https://www.imo.net/files/meteor-shower/cal2027.pdf'],
  // ---------- planets, Moon and moving lights
  astTwinkle: ['EarthSky: Why planets don’t twinkle', 'https://earthsky.org/astronomy-essentials/why-dont-planets-twinkle-as-stars-do/'],
  astMoonPhase: ['NASA: Moon phases', NASA + 'moon/moon-phases/'],
  astMaria: ['OpenStax Astronomy: The lunar surface', 'https://openstax.org/books/astronomy-2e/pages/9-2-the-lunar-surface'],
  astEclipse27: ['Wikipedia: Solar eclipse of August 2, 2027', WIKI + 'Solar_eclipse_of_August_2,_2027'],
  astIss: ['NASA: What is the International Space Station?', 'https://www.nasa.gov/spot-the-station/what-is-the-international-space-station/'],
  astIssFacts: ['NASA: Space station facts and figures', 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/'],
  // ---------- stories
  astSaptarishi: ['Wikipedia: Saptarshi', WIKI + 'Saptarshi'],
  astArundhati: ['Wikipedia: Arundhati', WIKI + 'Arundhati_(Hinduism)'],
  astQixi: ['Wikipedia: Qixi Festival', WIKI + 'Qixi_Festival'],
  astMaui: ['Wikipedia: Manaiakalani', WIKI + 'Manaiakalani'],
  astHokulea: ['Polynesian Voyaging Society: Wayfinding', 'https://hokulea.com/polynesian-wayfin'],
  astEmu: ['CSIRO: The emu in the sky', 'https://www.atnf.csiro.au/daily-picture/2018/06/29/the-emu-in-the-sky/'],
  astAndes: [
    'LibreTexts: Dark constellations',
    'https://phys.libretexts.org/Workbench/De_Anza_-_ASTR10/15%3A_Milky_Way_Galaxy/15.07%3A_Dark_Constellations',
  ],
  astDhruva: ['Wikipedia: Dhruva', WIKI + 'Dhruva'],
  astMuseum: ['NPS: Yosemite Museum', 'https://www.nps.gov/places/000/yosemite-museum.htm'],
  astBirdpath: ['Folklore, volume 22: The Milky Way', 'https://www.folklore.ee/Folklore/vol22/milkyway.pdf'],
  // ---------- light, distance and the lives of stars
  astLightyear: ['NASA: What is a light-year?', NASA + 'exoplanets/what-is-a-light-year/'],
  astSun: ['NASA: Sun facts', NASA + 'sun/facts'],
  astVoyager: [
    'NASA JPL: Voyager 1 reaches one light-day',
    'https://www.jpl.nasa.gov/news/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/',
  ],
  astParker: [
    'NASA: Parker Solar Probe',
    NASA + 'science-research/heliophysics/nasas-parker-solar-probe-makes-history-with-closest-pass-to-sun/',
  ],
  astStars: ['NASA: Stars', NASA + 'universe/stars/'],
  astColor: ['Wikipedia: Stellar classification', WIKI + 'Stellar_classification'],
  astEmc: ['OpenStax Astronomy: Mass and energy', 'https://openstax.org/books/astronomy-2e/pages/16-2-mass-energy-and-the-theory-of-relativity'],
  astNeutron: ['NASA: Neutron stars', NASA + 'universe/stories/quick-reads/neutron-stars-are-weird/'],
  astGw: [
    'NASA HEASARC: The 2017 neutron star merger',
    'https://heasarc.gsfc.nasa.gov/docs/objects/heapow/archive/transients/gw170817_gold.html',
  ],
  astMilky: ['NASA: How big is the Milky Way?', NASA + 'universe/stories/quick-reads/how-big-is-our-galaxy-the-milky-way/'],
  astOlbers: ['Penn State: Olbers’ paradox', 'https://courses.ems.psu.edu/astro801/content/l10_p2.html'],
  astExo: [
    'NASA JPL: 6,000 planets beyond our solar system',
    'https://www.jpl.nasa.gov/news/nasas-tally-of-planets-outside-our-solar-system-reaches-6000/',
  ],
  // ---------- running a program
  astFaa: ['FAA: Laser safety and the law', 'https://www.faa.gov/about/initiatives/lasers/laws'],
  astCompend: [
    'NPS: Yosemite Superintendent’s Compendium',
    'https://www.nps.gov/yose/learn/management/upload/yose-compendium.pdf',
  ],
  astPon: [
    'NPS: The Power of Night handbook',
    'https://www.nps.gov/subjects/nightskies/upload/FINAL_NPS_The_Power_of_Night_Handbook_lowres_508.pdf',
  ],
  astTwilight: ['National Weather Service: Twilight', 'https://www.weather.gov/lmk/twilight-types'],
  astEarthShadow: ['Atmospheric Optics: Earth shadow', 'https://www.atoptics.co.uk/blog/earth-shadow/'],
};
