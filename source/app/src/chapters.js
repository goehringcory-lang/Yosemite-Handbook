// The words for the pages on land and life. s: scenes; tell: words for a group; know: how we know; sure: [level, text]; deep: for the experienced ranger; src: [label, url]
const DOI = 'https://doi.org/';
export const CH = [
  {
    id: 'rock',
    nav: 'Rock',
    jumps: [['Film: how Yosemite formed', 'making']],
    theme:
      'Yosemite’s granite is not a single slab, but dozens of separate magma batches that cooled miles underground over millions of years.',
    s: [
      {
        k: 'rockmap',
        t: 'A puzzle of buried chambers',
        b: ['About 35', 'separate bodies of granite across the park'],
        p: 'From a distance, the cliffs look like one gray stone. Mapped up close, they form a jigsaw puzzle. Each color marks a distinct family of rock that began as hot, mushy magma miles underground and never reached the surface. Erosion later stripped away everything above them. Click the map to identify the rock at any spot.',
      },
      {
        k: 'rockbuild',
        t: 'Watch the granite arrive',
        b: ['20 million years', 'from the first major pulse to the last'],
        p: 'Drag the slider to add granite in the order it formed. Western foothill rocks arrived first, followed by El Capitan’s granite about 105 million years ago. Next came the giant bullseye beneath Tuolumne Meadows, assembled from the outside in: oldest at the rim, youngest at the center.',
      },
      {
        k: 'rocktime',
        t: 'One “pluton” took 4 million years',
        b: ['92.8 to 88.8', 'million years ago: crystal ages within Half Dome’s granite alone'],
        p: 'Geologists once pictured a pluton, an underground body of cooled magma, as one huge molten balloon rising and freezing at once. A single body that size would cool in less than half a million years, yet crystals inside the Half Dome Granodiorite span about 4 million years. That gap shows it grew from many smaller pulses added over time, and many geologists now doubt the giant balloon ever existed.',
      },
    ],
    tell: {
      hook: 'Place your hand on this granite. You are touching the frozen plumbing of ancient volcanoes, built over a span longer than humans have existed.',
      say: 'Look closely at the speckles. Every grain is a mineral crystal that grew slowly in darkness, miles beneath a mountain range that has vanished. Large crystals needed long stretches of time to grow; in the Tuolumne high country, some grew as long as your finger. And this granite never formed from one pool of magma, but from batch after batch over millions of years.',
      ask: 'Compare two rocks within ten steps of each other. How do their color, crystal size, and dark minerals differ, and what might those clues tell you about how each one cooled?',
      door: 'Geologists still debate how much liquid magma ever existed underground at once. A single giant “chamber” may never have been there at all.',
    },
    know: 'Field geologists walked the park mapping contacts between rock units. Laboratory teams then dated microscopic zircon crystals that trap uranium as they grow; because uranium decays into lead at a steady rate, each crystal acts as a clock.',
    sure: [
      ['Strong', 'The rock ages and the outside-in growth pattern at Tuolumne Meadows are measured directly.'],
      ['Debated', 'How large each magma batch was, and how molten it stayed, remains an active debate among geologists.'],
    ],
    deep: [
      'Tuolumne Intrusive Suite: about 95 to 85 million years old, covering roughly a third of the park (Coleman and others 2004; NPS).',
      'El Capitan is not one uniform rock. Mapping its face revealed seven granitic units that arrived in pulses over about 3 million years (Putnam and others 2015).',
      'El Capitan Granite dates from its west end and summit match within error at about 105.5 million years (Ingalls 2011).',
      'The dark “map of North America” across El Capitan’s face is younger diorite that intruded the paler granite around it.',
      'Yosemite’s oldest rocks are metamorphic layers along the park’s edges: ancient sea-floor and shoreline sediments, 400 to 500 million years old, baked by rising granite.',
    ],
    src: [
      ['Coleman, Gray & Glazner 2004, Geology', DOI + '10.1130/G20220.1'],
      [
        'Glazner and others 2004, GSA Today',
        'https://rock.geosociety.org/gsatoday/archive/14/4/pdf/i1052-5173-14-4-4.pdf',
      ],
      ['Putnam and others 2015, Geosphere (news release)', 'https://www.eurekalert.org/news-releases/686424'],
      [
        'Ingalls 2011, El Capitan zircon ages',
        'https://our.unc.edu/abstract/ingalls-a-study-of-the-temporal-evolution-of-the-el-capitan-granite-using-u-pb-zircon-geochronology',
      ],
      ['NPS: Granite', 'https://home.nps.gov/yose/learn/nature/granite.htm'],
      ['Map data: NPS digital geologic map of Yosemite', 'https://irma.nps.gov/DataStore/Reference/Profile/1041506'],
    ],
  },

  {
    id: 'ice',
    jumps: [['Film: how Yosemite formed', 'making']],
    nav: 'Ice',
    theme: 'Only 20,000 years ago, glacial ice nearly 4,000 feet thick filled canyons you can walk through today.',
    s: [
      {
        k: 'ice',
        t: 'Put the glaciers back',
        b: ['70%', 'of today’s park lay buried under ice'],
        p: 'This view restores the last great ice advance, called the Tioga glaciation, at its peak around 20,000 years ago. The highest peaks pierced the ice field like islands. In the Grand Canyon of the Tuolumne, glacial ice ran nearly 50 miles long and close to 4,000 feet deep. Drag the slider to watch it melt.',
      },
      {
        k: 'valleyage',
        t: 'A young valley in old rock',
        b: ['About 5 million', 'years since Yosemite Valley’s deep cutting began'],
        p: 'The granite is roughly 100 million years old, yet Yosemite Valley is far younger. A 2022 study measured when buried rock cooled as the canyon carved down above it, finding that most of the depth formed within the last 10 million years and probably within the last 5. Rivers started the canyon before glaciers joined about 2.5 million years ago, and today’s flat valley floor hides up to about 2,000 feet of sediment.',
      },
      {
        k: 'lyell',
        t: 'What remains',
        b: ['67 to 78%', 'of the Lyell and Maclure glaciers’ area has vanished since 1883'],
        p: 'Two glaciers linger beneath Mount Lyell near the top of this view. In 1872, John Muir proved the Maclure Glacier was moving about an inch a day; in 2012 it still matched that pace, but by 2022 it had slowed to about ¾ inch. The Lyell Glacier has essentially stopped moving and no longer behaves as an active glacier. A 2025 study found that Sierra Nevada glaciers survived every warm period since the ice age, meaning their loss would create an ice-free range for the first time in human history.',
      },
    ],
    tell: {
      hook: 'Look up at the canyon rim, then imagine solid ice rising above your head and creeping downhill day and night.',
      say: 'Twenty thousand years ago, a river of ice flowed down this drainage thick enough to bury most of the skyline. The sharp, splintered peaks stood above the glacier, while the smooth, rounded domes sat underneath it. Even today, you can read the ancient ice line directly from the shapes of the mountains.',
      ask: 'Which summits around us look jagged and which look rounded and polished? Where would you draw the top of the glacier?',
      door: 'Glaciers retreated from Yosemite Valley about 15,000 years ago, and the Lyell Glacier is the final chapter of that story. Will the children in this group ever get to visit it?',
    },
    know: 'Geologists traced ridges of glacier-carried rubble called moraines and mapped the trim line where smooth glacial polish meets frost-shattered rock. Cosmic rays create rare atoms in newly exposed boulders, letting scientists date when the ice dropped them.',
    sure: [
      ['Strong', 'The glacier’s extent is well mapped across most of the park.'],
      [
        'Probable',
        'The ice surface shown here is our estimate stretched between mapped edges. Its deepest point (about 4,300 ft) sits close to the published figure of nearly 1,200 m (3,900 ft), while the order of melting is an illustration.',
      ],
      [
        'Debated',
        'How far down Yosemite Valley the Tioga glacier reached; the mapped terminus near Bridalveil Meadow is marked as uncertain.',
      ],
      [
        'Probable',
        'Yosemite Valley’s age: rapid canyon-cutting likely began 5 to 4 million years ago, though the range allows 10 to 4 million years ago.',
      ],
    ],
    deep: [
      'The Tioga glacial peak occurred about 21,000 to 18,000 years ago, and ice had retreated to the highest cirques by about 15,000 years ago (USGS SIM 3414).',
      'Earlier glaciations were much larger; the Tioga glacier did not overtop the Yosemite Valley rim.',
      'Glaciers flowing west ran about seven times longer than those flowing east.',
      'Sierra Nevada glaciers lost 65 to 89% of their 1903 area by 2021 (OEHHA 2026).',
      'Older interpretive talks claimed the glaciers melted away about 5,000 years ago and re-formed later, a view contradicted by the 2025 cosmogenic study.',
    ],
    src: [
      ['Wahrhaftig, Stock and others, USGS SIM 3414', 'https://pubs.usgs.gov/sim/3414/sim3414_pamphlet.pdf'],
      ['NPS: Researching past glaciers', 'https://home.nps.gov/yose/learn/nature/tiogaglaciers.htm'],
      ['Jones and others 2025, Science Advances', DOI + '10.1126/sciadv.adx9442'],
      ['Cuffey and others 2022, GSA Bulletin', DOI + '10.1130/b36497.1'],
      ['How old is Yosemite Valley? UC Berkeley', 'https://news.berkeley.edu/2022/10/20/how-old-is-yosemite-valley/'],
      ['NPS: Glaciers and climate', 'https://www.nps.gov/yose/learn/nature/ccglaciers.htm'],
    ],
  },

  {
    id: 'rockfall',
    nav: 'Rockfall',
    theme: 'Yosemite Valley’s walls still carve themselves about once a week, driven by both water and heat.',
    s: [
      {
        k: 'rfmap',
        t: 'Every rockfall on record',
        b: ['1,759', 'recorded rockfalls and slides, 1857 to 2025'],
        p: 'Each dot marks a documented event, scaled by the volume of rock that fell. Play through the years. The surge after 2000 reflects closer observation rather than faster cliff erosion, a vital point to share with visitors: rising counts often mean more attentive watchers.',
      },
      {
        k: 'rfmonth',
        t: 'Large falls favor winter storms',
        b: ['56%', 'of large rockfalls occur from December through April'],
        p: 'Many talks say most rockfalls happen in winter and early spring, which holds true for large events. Count every recorded fall, however, and winter’s share nearly matches chance: 47% of events occur in five months that make up 42% of the year. Smaller rockfalls happen in every season, including hot, clear summer afternoons.',
      },
      {
        k: 'rftrig',
        t: 'The cliff that breathes',
        b: ['Nearly ½ inch', 'how far one granite sheet flexed open in a single day'],
        p: 'Scientists wired sensors onto a 20-ton flake of granite and monitored it for years. Every hot afternoon it bowed away from the cliff, and every night it closed back in, slowly prying the crack wider across seasons. That thermal wedging helps explain rockfalls with no obvious storm trigger. The chart shows the recorded causes.',
      },
    ],
    tell: {
      hook: 'Pause and listen. Somewhere in Yosemite, a cliff will likely shed rock this week.',
      say: 'People often speak of Yosemite as a finished sculpture, yet it is still changing. Park records log around 57 rockfalls and slides in a typical year. Rain and snowmelt wedge water into fractures, while summer sun bends outer granite sheets back and forth like a paperclip. The boulder slopes beneath each cliff keep a physical record of every release.',
      ask: 'Scan the talus slope below the cliff. Which boulders carry lichen and trees, and which look pale and freshly broken? Which fell most recently?',
      door: 'Geologists still cannot forecast the exact day a granite slab will let go. If monitoring cliffs were your job, what would you measure first?',
    },
    know: 'Park staff and geologists log rockfalls that people witness or hear, with records reaching back to 1857. Before-and-after laser scans measure precisely how much granite detached from a cliff face.',
    sure: [
      ['Strong', 'Precipitation is the most common recorded trigger, and large rockfalls favor winter and spring.'],
      [
        'Limits',
        'Remote and nighttime rockfalls often go unnoticed. Because fewer visitors are present in winter, small winter falls are probably undercounted.',
      ],
      [
        'Preliminary',
        'Monthly and trigger percentages are this project’s own counts from the park database, not a published study.',
      ],
    ],
    deep: [
      'Park records average about 57 events a year from 2009 to 2025, or about 50 counting only rockfalls; the often-repeated “80 a year” figure does not match the database.',
      '“More than half have no recognized trigger” is also inaccurate: 23 to 29% are coded “unrecognized,” while “Unknown” separately means too little information.',
      'About 15% of heat-driven or unrecognized-trigger rockfalls occurred during the hottest hours of the hottest months, compared with about 6% expected by chance (Collins & Stock 2016).',
      'The largest modern rockfall struck Cookie Cliff in 1982 at about 48,000 cubic meters; Ahwiyah Point beside Half Dome released about 46,000 cubic meters in March 2009.',
      'The 1996 Happy Isles rockfall hit with such force that its air blast flattened trees and killed one person.',
    ],
    src: [
      ['Wieczorek and others 2000, GSA Bulletin (Happy Isles)', DOI + '10.1130/0016-7606(2000)112<75:UJRFAH>2.0.CO;2'],
      ['Collins & Stock 2016, Nature Geoscience', DOI + '10.1038/ngeo2686'],
      ['Stock and others 2013, USGS Data Series 746', 'https://pubs.usgs.gov/ds/746/'],
      ['NPS: Rockfall', 'https://www.nps.gov/yose/learn/nature/rockfall.htm'],
      ['Data: NPS rockfall database, 1857–2025', ''],
    ],
  },

  {
    id: 'climate',
    nav: 'Climate',
    theme: 'Yosemite is warming fastest after dark, reshaping snow and mountain life from the ground up.',
    s: [
      {
        k: 'clim_year',
        t: 'A typical year, month by month',
        b: ['89 °F and 29 °F', 'an average July afternoon and January night in Yosemite Valley'],
        p: 'Each bar spans from the average low to the average high for that month, paired below with rain and melted snow. Winter storms deliver nearly all of Yosemite’s precipitation, leaving summers almost dry.',
      },
      {
        k: 'temp',
        t: 'Nights warmed first',
        b: ['+0.8 °F', 'per decade for nighttime lows at Hetch Hetchy since 1950'],
        p: 'Compare the two trend lines. Nighttime lows have climbed steadily, while afternoon highs barely shifted until about 1990 and only recently began rising. A July visitor might hardly notice, yet snowpack feels warmer nights immediately, along with every organism that relies on freezing darkness.',
      },
      {
        k: 'warm',
        t: 'Slide the life zones uphill',
        b: ['3.5 °F', 'cooler for every 1,000 feet you climb, on average'],
        p: 'Mountains stack climates vertically: driving from the foothills to Tioga Pass crosses as much temperature change as traveling far to the north. Warm the park with the slider and every zone shifts uphill to keep pace. Watch the summit: a mountain narrows as you climb, and then it runs out of room.',
      },
    ],
    tell: {
      hook: 'Who slept with a window open last night? You felt the part of Yosemite’s climate that is changing fastest.',
      say: 'When people hear “warming,” they picture blistering afternoons. In Yosemite’s century-long weather records, the strongest shift happens after dark. Warmer nights turn snow into rain and keep snowpack from refreezing. Two stations, one in Yosemite Valley and one at Hetch Hetchy, have documented this change for more than a hundred years, one thermometer reading at a time.',
      ask: 'Which living things around us depend on freezing nights? What changes for them when winter temperatures stay above freezing?',
      door: 'As climate zones move uphill, what do we owe the plants and animals already living at the mountain’s top?',
    },
    know: 'Volunteers and park staff have read thermometers at Park Headquarters since 1905 and at Hetch Hetchy since 1910. We compared each month against its 1951 to 1980 average and included only years with at least 11 complete months.',
    sure: [
      ['Strong', 'Nights are warming; both weather stations agree, and the trend stands far above year-to-year noise.'],
      [
        'Limits',
        'Park Headquarters has few complete recent years, and moving instruments or adding nearby buildings can also warm nighttime readings.',
      ],
      [
        'Illustration',
        'The elevation-zone slider uses straightforward arithmetic rather than a forecast; real plant communities also depend on soil, water, fire, and time.',
      ],
    ],
    deep: [
      'Published parkwide analysis reports warming of about 1.9 °C per century since 1950 (Gonzalez and others 2018).',
      'Nighttime lows at Park Headquarters rose about 0.6 °F per decade since 1950, while afternoon highs show no statistically significant change.',
      'Zones here follow Yosemite’s vegetation descriptions: foothill, lower montane, upper montane, subalpine, and alpine.',
      'Life zones do not ride uphill in lockstep; as the mammals page shows, some species moved up, some moved down, and many stayed put.',
    ],
    src: [
      ['Gonzalez and others 2018, Environmental Research Letters', DOI + '10.1088/1748-9326/aade09'],
      [
        'Data: NOAA GHCN-Daily, stations USC00049855 and USC00043939',
        'https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily',
      ],
    ],
  },

  {
    id: 'snow',
    nav: 'Snow',
    theme: 'Snow acts as Yosemite’s largest reservoir, and it now swings sharply between feast and famine.',
    s: [
      {
        k: 'snowsat',
        t: 'Same week, two different worlds',
        b: ['51 inches or 4', 'of water stored in snow at Tuolumne Meadows on April 1 of 2023 and 2022'],
        p: 'Both halves are real satellite images captured on April 6: 2022’s lean snowpack on the left and 2023’s deepest pack in decades on the right. Drag the slider to sweep between them. Every white pixel holds water waiting to feed rivers and waterfalls.',
      },
      {
        k: 'swe',
        t: 'Explore any winter',
        b: ['0.1 inch', 'of water left in the snow at Tuolumne Meadows on April 1, 2026'],
        p: 'Each curve traces one winter, climbing as storms pile up snow and dropping as spring melt runs off. Slide through the years and watch both peak height and melt-out date. In 2023 snow lasted into summer; in 2026 it had nearly vanished by April 1, the date when snowpack normally peaks.',
      },
      {
        k: 'apr1',
        t: 'Is high-elevation snowpack safe?',
        b: ['−15%', 'per decade at Tuolumne Meadows since 1980'],
        p: 'A common claim says snowpack is shrinking at low elevations while growing up high, yet these automated snow sensors do not bear that out over recent decades. Most stations show declines, high-elevation sites included. Select a station to inspect its record and see how wildly winters vary.',
      },
    ],
    tell: {
      hook: 'What is the largest reservoir in Yosemite? Not Hetch Hetchy. Most years, it is the snow that falls from the sky and stays all winter.',
      say: 'Snow does work no concrete dam can match, holding water through winter and releasing it slowly right as plants awaken. On April 1, 2023, the snowpack at Tuolumne Meadows held more than four feet of liquid water, not just four feet of snow. Three years later on the exact same date, it held a tenth of an inch.',
      ask: 'When snow melts six weeks early, who feels the shift first: the river, the trees, the frogs, or the communities downstream?',
      door: 'People used to talk easily about a “normal” winter. Looking at these curves, would you still use that word?',
    },
    know: 'Automated snow sensors called snow pillows are large fluid-filled bladders that weigh the snowpack above them all winter. Weight measures liquid water content, which matters far more than snow depth.',
    sure: [
      ['Strong', 'The dramatic year-to-year swings and the direct satellite comparison.'],
      [
        'Probable',
        'The long-term decline; looking at one station at a time, year-to-year noise is large and only some trends are statistically clear.',
      ],
      [
        'Limits',
        'Snow pillows can fail or become buried. Horse Meadow runs counter to the pattern with an upward trend, and a few single years at other sites appear to reflect instrument errors.',
      ],
      ['Preliminary', 'These trends are this project’s own calculations from state data.'],
    ],
    deep: [
      'Between 1990 and 2026, all six snow pillows in and near the park at or above 8,600 feet declined by 2 to 16% per decade.',
      'The park’s website notes a slight increase in high-elevation snowpack based on older, longer manual snow surveys; both findings can be accurate for their respective periods.',
      'Gin Flat, near 7,050 feet, sits close to the rain-snow boundary and has declined about 16% per decade since 1982.',
      'Tuolumne Meadows April 1 water content: highest in 1983 (52 inches), second in 2023 (51), lowest in 2026 (0.1), and second lowest in 2015 (0.8).',
    ],
    src: [
      ['Data: California Data Exchange Center snow pillows', 'https://cdec.water.ca.gov/'],
      ['Images: Copernicus Sentinel-2, April 6 2022 and 2023', 'https://registry.opendata.aws/sentinel-2-l2a-cogs/'],
      ['NPS: Snowpack and waterfalls', 'https://www.nps.gov/yose/learn/nature/ccsnowpack.htm'],
    ],
  },

  {
    id: 'rivers',
    nav: 'Rivers',
    theme: 'The Merced River keeps Yosemite’s seasonal clock, and it is running early.',
    s: [
      {
        k: 'hydro',
        t: 'A century of river flow',
        b: ['April 12', 'the date when half of 2026’s water had passed Happy Isles'],
        p: 'Each curve traces one year on the Merced River at Happy Isles, where the spring peak marks snowmelt and the marker notes when half the year’s water had passed. Slide to 1997 for the January flood, 2017 for the wettest year, and 2026, when water rushed through early and left the summer river a trickle.',
      },
      {
        k: 'half',
        t: 'The seasonal clock shifts earlier',
        b: ['About 11 days', 'earlier over 110 years of records'],
        p: 'Each dot marks one year’s halfway date; lower dots mean earlier runoff. Scatter is wide because wet years run late and dry years run early, yet the underlying slope reveals a clear shift. The two earliest years in the entire record are 2026 and 2022.',
      },
      {
        k: 'wtemp',
        t: 'Warmer summer water',
        b: ['+0.3 °F', 'per decade in late-summer water temperature'],
        p: 'Trout, aquatic insects, and frogs depend on cool water. Average July to September afternoon river temperatures have crept upward even after accounting for flow volume. Treat this chart with caution, however: a 20-year gap separates the record, and a sensor change could mimic the same trend.',
      },
    ],
    tell: {
      hook: 'Every waterfall you came to see runs on a schedule, and that schedule has been shifting for a century.',
      say: 'In 1915, hydrologists began measuring the Merced River at Happy Isles, and they never stopped. More than a hundred years of that river diary show spring runoff arriving sooner. In 2026, half the entire year’s water had already flowed past by mid-April. The waterfalls still thundered, just for visitors who arrived early.',
      ask: 'Examine the riverbanks around us. How high has the water risen this year, and what clues did it leave behind?',
      door: 'If Yosemite’s waterfalls peak before school lets out, how does a family’s experience of the park change?',
    },
    know: 'An automated gauge records river height around the clock, and hydrologists wade in with flow meters to convert height into volume. Because no dam sits above Happy Isles, this gauge reflects rain and snow directly rather than human water management.',
    sure: [
      [
        'Strong',
        'The 2026 halfway date is the earliest across 110 measured years, though late-2026 readings may still see slight adjustments.',
      ],
      ['Probable', 'The long-term shift of roughly one day earlier per decade after accounting for wet and dry years.'],
      ['Unsure', 'The water-temperature trend, which bridges a 20-year gap from 1993 to 2012.'],
      ['Preliminary', 'All three analyses are this project’s own calculations, not published studies.'],
    ],
    deep: [
      'Before 2026, the earliest halfway dates were April 22 in 2022 and April 28 in 1951.',
      '2026 was not a dry year overall; total volume matched the average, but precipitation fell as rain and melted early.',
      'The highest daily flow reached 9,030 cubic feet per second during a warm rain-on-snow storm in January 1997; winter floods of that scale are not increasing in this record.',
      'Most years, Yosemite’s waterfalls still peak in May, while June peaks have grown rarer.',
    ],
    src: [
      [
        'Data: USGS gauge 11264500, Merced River at Happy Isles',
        'https://waterdata.usgs.gov/monitoring-location/11264500/',
      ],
      ['Stewart, Cayan & Dettinger 2005, Journal of Climate', DOI + '10.1175/JCLI3321.1'],
    ],
  },

  {
    id: 'air',
    nav: 'Air',
    theme: 'Yosemite’s summer smog dropped dramatically, while wildfire smoke did not.',
    s: [
      {
        k: 'ozcal',
        t: 'Thirty summers of mountain air',
        b: ['101 days', 'above today’s ozone health standard in 2002'],
        p: 'Each row represents a year and each tiny square a day, from January on the left to December on the right. Dark squares mark days when ozone at Turtleback Dome exceeded 70 parts per billion, the current health standard. Watch the band of dark summers fade as you scan downward.',
      },
      {
        k: 'ozbar',
        t: 'A conservation success you can measure',
        b: ['57 to 5', 'average unhealthy ozone days a year, 2000–2008 and 2019–2025'],
        p: 'Ozone forms when sunlight reacts with exhaust drifting uphill from the Central Valley. Cleaner cars, trucks, and industry cut those ingredients, and Yosemite’s air responded. Switch to smoke, however, and the picture reverses: fine particles spike sharply during major wildfire seasons.',
      },
    ],
    tell: {
      hook: 'Let me share a rare environmental story about something that truly worked.',
      say: 'Twenty years ago, Yosemite saw more than fifty days a year with unhealthy ozone levels, not beside a freeway, but right here in the mountains. Exhaust blew east from the Central Valley. Then clean-air standards took hold, engines burned cleaner, and the sky responded just as scientists predicted. In recent years, the park has averaged about five unhealthy ozone days a year.',
      ask: 'How far can you see today? What do you think hangs between you and the farthest ridge: moisture, dust, smoke, or clear air?',
      door: 'We solved one air-quality problem by redesigning engines. What will it take to live well with wildfire smoke?',
    },
    know: 'An air-quality monitor atop Turtleback Dome, near the Wawona Tunnel, has measured ozone every hour since the 1990s. We counted every day whose highest 8-hour average exceeded 70 parts per billion.',
    sure: [
      ['Strong', 'The decline in ozone pollution is large and consistent.'],
      [
        'Limits',
        'Fine smoke particles are sampled only about every third day, so smoky days are undercounted. The 2025 ozone record covers 298 days.',
      ],
      [
        'Context',
        'The legal standard was looser in the early 2000s; we applied today’s threshold across every year for a fair comparison.',
      ],
    ],
    deep: [
      'Yosemite still appears on national lists of ozone-affected parks because other parks improved too, keeping relative rankings similar even as the air grew cleaner.',
      'The remaining high-ozone days in 2020 and 2021 coincided with heavy wildfire smoke, which can contribute to ozone formation.',
      'Smoke has always belonged to the Sierra Nevada; before 1850, frequent low-intensity fires brought frequent light smoke.',
    ],
    src: [
      ['Data: US EPA Air Quality System, site 06-043-0003', 'https://aqs.epa.gov/aqsweb/airdata/download_files.html'],
      ['NPS: Air quality in Yosemite', 'https://www.nps.gov/yose/learn/nature/airquality.htm'],
    ],
  },

  {
    id: 'fire',
    nav: 'Fire',
    theme: 'Yosemite’s forests evolved to burn regularly; the unusual century was the one when people stopped the flames.',
    s: [
      {
        k: 'firemap',
        t: 'Ninety-seven years of fire',
        b: ['1930 to 2026', 'every mapped fire of about 5 acres or larger'],
        p: 'Press Play. For four decades the map stays nearly blank as crews suppress every fire. Starting in the 1970s, managers let selected lightning fires burn and set prescribed fires on purpose, followed later by megafires such as Ackerson in 1996 and the Rim Fire in 2013. Switch to “Times burned” to see how much ground still awaits fire.',
      },
      {
        k: 'fireint',
        t: 'What tree scars reveal',
        b: ['10 years', 'the typical gap between fires at one spot before 1905'],
        p: 'A tree that survives fire seals the wound inside its growth rings, preserving an exact date. Press Play to follow one tree. In one old-growth Yosemite forest, an area equal to the whole study site once burned every 13 years; after 1905, fire suppression stretched that pace to 378 years. Fire shaped this forest, and then fire was removed.',
      },
      {
        k: 'frid',
        t: 'How far overdue is the forest?',
        b: ['54%', 'of pine and mixed-conifer forest is severely overdue for fire'],
        p: 'Each bar represents a forest type, with the dark segment showing ground that has missed so many fires it stands far out of balance with its past. Dry pine forests are furthest behind, while high, cold forests changed little because fire was always scarce there. Switch to “Then and now” to see how fire intervals have stretched.',
      },
      {
        k: 'washburn',
        t: 'Mariposa Grove, 2022',
        b: ['0', 'mature giant sequoias lost in the Washburn Fire'],
        p: 'In July 2022, wildfire raced toward Yosemite’s most famous grove of more than 500 mature giant sequoias. Because crews had conducted prescribed fires there since the 1970s, flames found little built-up fuel to climb. Every mature sequoia survived.',
      },
      {
        k: 'firespread',
        t: 'Surface fire or crown fire?',
        b: ['Ladder fuels', 'carry flames from the forest floor into the treetops'],
        p: 'Set the time since the last fire and the wind speed, then ignite the forest. After a short interval, flames stay low and mature pines survive; after a long gap, dense young firs act as ladder fuels carrying fire into the canopy.',
      },
      {
        k: 'fireagain',
        t: 'Does fire stop fire?',
        b: ['3 to 8 times', 'less likely to burn again within ten years'],
        p: 'Recently burned ground holds little fuel to carry another wildfire, an effect that fades as needles and brush accumulate again. During the Rim Fire, forests previously thinned and treated with prescribed fire rarely burned at high severity.',
      },
      {
        k: 'firestarts',
        t: 'Where and when fires ignite',
        b: ['July', 'the peak month for lightning-caused fires'],
        p: 'Each dot marks a fire with a recorded cause from 1980 to 2019. Lightning sparks most fires across the high forests, while people start many lower down and close to roads.',
      },
      {
        k: 'firetime',
        t: 'Fire in Yosemite, year by year',
        b: ['4,000 years', 'of people applying fire in Yosemite'],
        p: 'Native American people tended Yosemite with fire for thousands of years before suppression halted most burning for nearly a century. Since 1970, the park has worked to restore fire to the land. Press Play to follow the timeline.',
      },
    ],
    tell: {
      hook: 'What if the most unnatural feature in this forest is how many trees stand in it?',
      say: 'Look for a blackened scar at the base of an old pine. That tree survived fire after fire. For centuries, flames swept through here about every ten years, sparked by summer lightning or intentionally set by Native American people who understood this landscape deeply. Fire crept low across the needles, cleared dense brush, and moved on. Then, for most of a century, managers put every fire out.',
      ask: 'Look at the small trees crowded beneath the big pines. If fire arrived today, how could flames climb from the forest floor into the tallest crowns?',
      door: 'Fire will return to this forest; the only choice is which kind. Which smoke would you rather breathe?',
    },
    know: 'Researchers cut thin wedges from fire-scarred trees and match growth rings to exact calendar years. Since 1930, park staff have mapped fire perimeters, first by hand and now from aircraft and satellites. Where noted, counts and percentages here are our own calculations from those maps and park fire records.',
    sure: [
      ['Strong', 'Fires burned frequently before 1900 and nearly vanished after 1905 across sampled forests.'],
      [
        'Strong',
        'Managed fire works: after 40 years in Illilouette Creek, meadows expanded, shrubland grew, and streams carried at least as much water.',
      ],
      ['Strong', 'Recently burned ground is less likely to reburn for several years and tends to burn at lower severity.'],
      ['Limits', 'Fire maps before about 1970 omit many small burns, and mapped perimeters conceal unburned patches inside.'],
      ['Limits', 'Causes of most fires before 1980 went unrecorded. The spreading-fire interactive illustrates an ecological concept rather than a predictive model.'],
      [
        'Preliminary',
        'The 54% figure, reburn probabilities, and ignition counts are this project’s own calculations from park records.',
      ],
    ],
    deep: [
      'Before 1905: median fire interval at one point was 10 years and fire rotation was 13 years; afterward, rotation stretched to 378 years (Scholl & Taylor 2010).',
      'A 400-year tree-ring record shows burning roughly doubled in the late 1700s and early 1800s before nearly vanishing after 1900 (Taylor & Scholl 2012).',
      'Illilouette Creek after 40 years of managed fire: forest cover declined 22%, shrubland increased 24%, and meadow area rose 200% (Boisramé and others 2017).',
      'Rim Fire high-severity share: 38% on untreated ground, 49% on ground previously burned very hot, 12% after prescribed burning alone, and 1.5% after thinning plus burning (Lydersen and others 2017).',
      'Lightning ignited about 550 mapped or recorded fires inside the park in both the 1970s and the 1980s.',
      'Washburn Fire burned about 1,977 hectares following prescribed fires across 1,821 hectares since 1970 (Hankin and others 2023).',
    ],
    voice: {
      q: 'My grandfather, Chief Tenaya, kept the Valley clean',
      by: 'To-tu-ya, also called Maria Lebrado, Tenaya’s granddaughter, as her neighbor N. D. Chamberlain wrote it down (The Call of Gold, 1936)',
      now: 'She left Yosemite Valley in 1851; when she returned in 1929, the once-open valley looked choked with brush. In December 2025, Tribal crews burned brush piles in Yosemite Valley once again.',
    },
    src: [
      ['Scholl & Taylor 2010, Ecological Applications', DOI + '10.1890/08-2324.1'],
      ['Taylor & Scholl 2012, Forest Ecology and Management', DOI + '10.1016/j.foreco.2011.11.026'],
      ['Hankin and others 2023, Fire Ecology', DOI + '10.1186/s42408-023-00202-6'],
      ['Boisramé and others 2017, Ecosystems', DOI + '10.1007/s10021-016-0048-1'],
      ['Boisramé and others 2017, Forest Ecology and Management', DOI + '10.1016/j.foreco.2017.07.034'],
      ['N. D. Chamberlain 1936, The Call of Gold', 'https://www.yosemite.ca.us/library/call_of_gold/indian_anecdotes.html'],
      ['Data: NPS Yosemite fire history', 'https://irma.nps.gov/'],
    ],
  },

  {
    id: 'forest',
    nav: 'Trees',
    theme: 'Learn a dozen Yosemite trees, and they reveal your elevation, snow depth, and summer drought.',
    s: [
      {
        k: 'trees_climb',
        t: 'Climb from foothill oaks to treeline',
        b: ['29 species', 'of trees between 1,500 and 12,500 feet'],
        p: 'Pull the mountain past the ranger to watch the forest shift with elevation. Each tree is drawn to scale and placed where field crews recorded it, backed by the real skyline calculated from terrain data. Tap any tree to meet it.',
      },
      {
        k: 'trees_range',
        t: 'Every tree’s elevation band, side by side',
        b: ['74 of 100', 'survey plots near 5,500 feet held incense-cedar'],
        p: 'Each row traces one tree species from lowest to highest elevation, widening where crews encountered it frequently and narrowing where it grew scarce. Slide the elevation bar to see which trees share a band, or tap one species to inspect it alone.',
      },
      {
        k: 'trees_sides',
        t: 'Two faces of one mountain',
        b: ['500 feet', 'higher: where the same tree grows on sun-drenched south slopes'],
        p: 'North-facing slopes stay cool and hold snow longer, while south-facing slopes bake in direct sun. As a result, vegetation zones tilt across a mountain, allowing every species to climb higher on sunny aspects. Follow one tree at a time to measure the shift.',
      },
      {
        k: 'trees_map',
        t: 'Which tree dominates where',
        b: ['111,000 acres', 'dominated by red fir, more than any other tree in the park'],
        p: 'Explore the entire park colored by the dominant tree species in each forest stand. Rotate and zoom the map, pick a color to isolate one species, or tap any spot to see what grows there.',
      },
      {
        k: 'trees_key',
        t: 'Identify a Yosemite tree',
        b: ['3 needles', 'at 7,000 feet: nine times in ten, a Jeffrey pine'],
        p: 'Select the leaf shape and your elevation to narrow down which trees live there. Leaves, needles, and cones appear at one shared scale. Tap any species for its field marks and photograph.',
      },
    ],
    tell: {
      hook: 'Pick up a bundle of pine needles from the trail and count them. Three? That single clue narrows down how high we stand on this mountain.',
      say: 'Down in the Merced River canyon, oaks and gray pines stand spaced apart in dry grass. Climb to Yosemite Valley and ponderosa pine takes over; climb higher into deep winter snow and red fir rules. Around Tuolumne Meadows, lodgepole pine fills the flats, and near Tioga Pass, wind-sculpted whitebark pine clings to the crest. Temperatures drop about three and a half degrees every thousand feet. Low trees must survive rainless summer heat, while high trees must shoulder heavy snow and grow in a brief summer. Because no tree excels at everything, each species claims its own band on the mountain.',
      ask: 'Study the tree beside you, then look uphill. What would stop this tree species from growing higher, and what would stop it farther down?',
      door: 'Cold, snow, and water drew these forest bands, and all three are changing. Which of these trees do you expect to meet here a century from now?',
    },
    know: 'From 1988 to 1993, and again in 1998 and 1999, field crews inventoried trees across hundreds of plots in and around the park. A vegetation map interpreted from 1997 aerial photographs shows which species leads each forest stand. We calculated elevation bands from both sources, checked them against published forest studies and park tree guides, and generated the skyline views from US Geological Survey elevation grids spaced every 33 feet.',
    sure: [
      ['Strong', 'The sequence of tree zones from foothills to treeline; field plots, the park’s vegetation map, and studies from 1989, 2010, and 2020 agree.'],
      ['Strong', 'Identical forest types stand higher on sunny south-facing slopes; the 500-foot figure is our own average across 13 tree species and has not been published.'],
      ['Limits', 'Most plots were surveyed once, and a few rare species appeared in fewer than ten plots, so their ranges appear as dots.'],
      ['Debated', 'Where the alpine zone begins: park pages cite about 9,500 feet while forest ecologists cite about 10,800 feet, because treeline shifts with slope and wind.'],
      [
        'Published',
        'The 24% decline in large-diameter trees comes from comparing two parkwide surveys conducted with different methods (Lutz and others 2009).',
      ],
    ],
    deep: [
      'Eight forest types sort first by elevation and then by terrain: lower montane from 1,200 to 1,900 meters, upper montane from 1,900 to 2,500 meters, and subalpine from 2,500 to 3,300 meters (Parker 1989).',
      'Tree species separate along water availability and summer drought stress: gray pine endures the greatest water deficit, and whitebark pine the smallest (Lutz and others 2010).',
      'Peak plot frequency in our own count: ponderosa pine near 5,250 feet (47 of 100 plots), incense-cedar at 5,500 (74), white fir at 6,500 (54), Jeffrey pine at 7,000 (44), red fir at 7,250 (40), lodgepole pine at 9,500 (68), and whitebark pine at 10,500 (40).',
      'Whitebark pine at the Mount Gibbs monitoring plot has held steady near 1,040 living stems since 2003.',
      'The 2023 sugar pine inventory measured 1,730 trees across 59 plots and found 15% dead.',
    ],
    voice: {
      q: 'The prime physical factor accounting for zonation is not altitude, or moisture, or soil, per se, but temperature.',
      by: 'Joseph Grinnell and Tracy Storer, Animal Life in the Yosemite, 1924',
      now: 'Modern ecologists place water alongside temperature: what determines where a tree survives is the balance between summer water demand and what the soil can supply.',
    },
    src: [
      ['Lutz, van Wagtendonk & Franklin 2009, Forest Ecology and Management', DOI + '10.1016/j.foreco.2009.03.009'],
      ['Lutz, van Wagtendonk & Franklin 2010, Journal of Biogeography', DOI + '10.1111/j.1365-2699.2009.02268.x'],
      ['Data: Park vegetation plots, 1998 and 1999', DOI + '10.57830/2312926'],
      [
        'Data: USGS Sierra Nevada Forest Dynamics Plot Network',
        'https://www.sciencebase.gov/catalog/item/6941c550d4be0266e9e22fa7',
      ],
      ['Data: SIEN sugar pine inventory 2023', 'https://irma.nps.gov/'],
      ['Data: USGS 3D Elevation Program', 'https://www.usgs.gov/3d-elevation-program'],
    ],
  },

  {
    id: 'plants',
    nav: 'Plants',
    theme: 'Every thousand feet of climbing trades one community of plants for another.',
    s: [
      {
        k: 'elevator',
        t: 'Climb the plant zones',
        b: ['1,800 to 13,000 ft', 'five stacked plant zones'],
        p: 'Drag the slider from the hot foothills to the alpine summits. The map highlights terrain at each elevation while the list names its signature shrubs and wildflowers: redbud and poppies below give way to manzanita and snow plant, then mountain heathers, and finally cushion wildflowers hugging bare alpine rock.',
      },
      {
        k: 'ranges',
        t: 'Every plant’s mountain address',
        b: ['41 plants', 'grouped by form, with the elevation band each calls home'],
        p: 'Each bar spans where nine out of ten records of a plant occur, grouped by growth form (trees have their own page). Narrow bars mark specialists and wide bars mark generalists. Click any plant to view the months people record it, which serves as a rough bloom calendar for wildflowers.',
      },
      {
        k: 'meadow',
        t: 'Small green oases',
        b: ['3%', 'of the park is meadow, yet it supports about a third of Yosemite’s plant species'],
        p: 'Bright patches highlight nearly 3,000 mapped meadows across the park. Acting like living sponges, meadows soak up snowmelt and release it slowly, keeping vegetation lush long after surrounding slopes dry brown. Yosemite Valley once held more than 700 acres of meadow; about 300 acres remain today.',
      },
    ],
    tell: {
      hook: 'Without checking a map or watch, you can estimate your elevation right now simply by reading the plants around you.',
      say: 'Gray pine signals hot, dry foothills. California black oak and ponderosa pine mark Yosemite Valley’s elevation. Red fir draped in bright chartreuse wolf lichen that stops sharply at the winter snow line places you near 7,000 feet. When trees shrink to knee height, you stand at the upper limit of forest growth. A Sierra mountain reads like a living thermometer.',
      ask: 'Find three different trees or shrubs nearby. Which looks built to survive dry summer heat, and which to endure heavy snowpack? What clues tell you?',
      door: 'Many park plants grow higher or lower than scientists have documented. A clear photograph paired with a location can become a genuine scientific record.',
    },
    know: 'Elevation bands draw from about 68,000 herbarium specimens and georeferenced photo observations, matched against a digital terrain model at each point.',
    sure: [
      ['Strong', 'The elevation sequence of plant communities up the mountain.'],
      [
        'Limits',
        'Observation records cluster where people look: along roads, trails, and summer weekends. They do not measure abundance and cannot be used to prove population change.',
      ],
      ['Published', 'Meadow acreage and plant-species share come from the National Park Service.'],
    ],
    deep: [
      'Yosemite documents around 1,500 flowering plant species.',
      'Meadows with pack-stock corrals above 7,400 feet averaged 7.25 non-native plant species, compared with 1.6 along trails.',
      'Rare plant locations are intentionally withheld from this handbook to protect vulnerable populations.',
      'In Illilouette Creek, meadow area tripled after 40 years of managed fire reopened encroaching forest.',
    ],
    src: [
      ['NPS: Plants of Yosemite', 'https://www.nps.gov/yose/learn/nature/plants.htm'],
      ['NPS: Meadows', 'https://www.nps.gov/yose/learn/nature/meadows.htm'],
      ['Data: GBIF vascular plant records (CC BY-NC for many records)', 'https://www.gbif.org/'],
      ['Data: 1997 park vegetation map', 'https://irma.nps.gov/'],
    ],
  },

  {
    id: 'birds',
    nav: 'Birds',
    theme: 'Birds respond rapidly to change; when snow, fire, or human activity shifts, they are the first to register it.',
    s: [
      {
        k: 'birdfind',
        t: 'Where each bird lives',
        b: ['4,830', 'seven-minute listening surveys, 2011 to 2024'],
        p: 'Select a species to map where trained observers detected it and chart how often it appears at each elevation. Mountain chickadees thrive nearly everywhere, while specialists keep narrow homes: compare hermit warbler with Clark’s nutcracker.',
      },
      {
        k: 'birdyear',
        t: 'Follow one species across years',
        b: ['12 to 25%, then 5 to 9%', 'share of surveys detecting a golden-crowned kinglet, 2011–21 and 2022–24'],
        p: 'These lines track how often each bird appeared per hundred surveys each year. Golden-crowned kinglets dropped sharply after 2021, while black-backed woodpeckers surged in 2016, three years after the Rim Fire. Keep one caution in mind: a species can seem scarce because of a late spring, observer turnover, or chance.',
      },
      {
        k: 'birdfire',
        t: 'After the burn',
        b: ['Down two-thirds, up nearly four times', 'hermit warbler and lazuli bunting following fire'],
        p: 'Three separate wildfires revealed the same pattern. Two warblers tied to green forest canopy declined by about two-thirds where fire burned, while lazuli buntings, which favor open brush, increased nearly fourfold. Fire does not simply harm or help birds; it rewrites the guest list.',
      },
      {
        k: 'raven',
        t: 'The bird that arrived with us',
        b: ['1 raven', 'recorded across all of Grinnell’s fieldwork, 1914 to 1920'],
        p: 'A century ago, Joseph Grinnell’s survey team worked Yosemite for years and recorded just one common raven, a winter wanderer in the foothills. In recent surveys, ravens appeared at 44 of 75 sites. No other bird makes the link to human presence so unmistakable.',
      },
      {
        k: 'birdnets',
        t: 'Open the mist nets',
        b: ['2,667 birds', 'caught, examined, and released in 2025'],
        p: 'Every spring and summer, biologists open fine mist nets in mountain meadows. Draw birds from the nets twelve at a time: how many captures does it take before the most common species stands out?',
      },
    ],
    tell: {
      hook: 'Close your eyes for one minute and raise a finger for each distinct bird voice you hear.',
      say: 'That is exactly how park bird monitoring works. At sunrise, observers stand still at fixed points for seven minutes and record every species they hear or see, repeating the count nearly five thousand times across Yosemite. Birds prove to be responsive indicators: in low-snow years they nest earlier, and after wildfire one community moves out while another moves in within a season or two.',
      ask: 'How many species did we hear? Try listening again facing the opposite direction. What voices did we miss the first time?',
      door: 'Joseph Grinnell wrote that the true value of his field notes might not appear until a century had passed. What will future visitors wish we had written down today?',
    },
    know: 'Biologists with the Sierra Nevada Network revisit 1,226 fixed survey points across the park. At meadow banding stations, researchers safely capture, band, and release birds to measure survival, age, and nesting success.',
    sure: [
      ['Strong', 'Where common bird species live and the dramatic expansion of common ravens.'],
      [
        'Probable',
        'Canopy warbler declines after fire: consistent across three burns, though our count did not separate low- from high-severity fire.',
      ],
      [
        'Unsure',
        'The golden-crowned kinglet drop: park surveys agree on 2022 to 2024, yet another survey shows an earlier decline and recent public sightings hint at recovery.',
      ],
      ['Preliminary', 'The fire-response and kinglet results are this project’s own analysis and have not been published.'],
      ['Protected', 'Owls, hawks, falcons, and other sensitive birds are intentionally omitted.'],
    ],
    deep: [
      'In the lowest-snow years, birds bred about 18 days earlier than in the snowiest years (Saracco and others 2019).',
      'Nesting success edged upward from 1993 to 2017 at about 0.8% per year.',
      'Following heavy-snow winters, 28 of 32 common species above 5,900 feet were detected less often the next summer (this project, preliminary).',
      'Peregrine falcons had vanished as Yosemite nesters by the 1970s; in 2026, park biologists counted 18 nesting pairs.',
      'A long-term study found birds more abundant for decades after low- and moderate-severity fire (Ray and others 2025); our short-term count covers hotter burns.',
    ],
    src: [
      ['Saracco and others 2019, Global Change Biology', DOI + '10.1111/gcb.14538'],
      ['Ray and others 2025, Fire Ecology 21:56', DOI + '10.1186/s42408-025-00402-2'],
      ['Grinnell & Storer 1924, Animal Life in the Yosemite', 'https://npshistory.com/publications/yose/grinnell-storer/contents.htm'],
      ['Data: SIEN landbird monitoring 2011–2024', 'https://irma.nps.gov/'],
    ],
  },

  {
    id: 'mammals',
    nav: 'Mammals',
    theme: 'A century of warming did not push every mammal uphill; each species wrote its own response.',
    s: [
      {
        k: 'mammap',
        t: 'Every mammal on the map',
        b: ['87 mammals', 'mapped across the park, including three extirpated species'],
        p: 'Choose a species to see recorded sightings as dots and its elevation band shaded across the park; sensitive species appear without location dots. For seven species, switch back to the 1914 to 1920 survey to compare how ranges shifted.',
      },
      {
        k: 'grinslice',
        t: 'Grinnell’s transect across the Sierra Nevada',
        b: ['40 stations', 'from the Central Valley to Mono Lake, 1914 to 1920'],
        p: 'Joseph Grinnell’s survey team documented precisely where each mammal lived and at what elevation from the San Joaquin Valley across the crest to Mono Lake. Select a species to compare its 1914 to 1920 range with the 2003 to 2006 resurvey.',
      },
      {
        k: 'mamcount',
        t: 'The century scoreboard',
        b: ['14 of 30', 'mammal species barely shifted'],
        p: 'If warming acted alone, every animal would march straight uphill. Instead, ten species shrank their ranges, six expanded, and fourteen stayed roughly in place. High-country specialists lost the most ground, while low-elevation species accounted for most gains.',
      },
      {
        k: 'bears',
        t: 'What American black bears ate',
        b: ['35% to 13%', 'human food in the diets of bears that accessed it'],
        p: 'A bear’s hair preserves a chemical record of its diet. Analyzing hair from museum hides and living bears, scientists tracked human food rising from the era of open garbage dumps through campground raids of the 1970s and 1980s. Steel food lockers and strict storage rules drove human food back down to 1915 levels.',
      },
    ],
    tell: {
      hook: 'One scientific survey line in Yosemite took ninety years to finish.',
      say: 'In 1914, biologist Joseph Grinnell arrived with live traps, field notebooks, and pack mules. He was not measuring climate change; he was creating a baseline for people not yet born. Ninety years later, scientists returned to his exact campsites and repeated the survey. The alpine chipmunk had retreated uphill about two thousand feet, yet a tiny shrew had moved the opposite way, down into Yosemite Valley. The mountain does not tell one uniform story; it tells thirty.',
      ask: 'Think of an animal you saw today. As Yosemite warms, would it move up, move down, or stay put, and what habitat does it need?',
      door: 'A scientist in 2114 will wonder what lived here today. What observation will you record?',
    },
    know: 'Grinnell’s crew kept field notes detailed enough to replicate nearly a century later. Resurvey biologists paired field trapping with statistical models that account for animals present but not captured.',
    sure: [
      ['Strong', 'The alpine chipmunk’s upslope retreat and the varied, species-by-species pattern across mammals.'],
      [
        'Limits',
        'Shaded map bands show elevation only rather than habitat quality. Trap designs differed across eras, and shrew species remain difficult to distinguish.',
      ],
      ['Probable', 'Warmer nights explain part of the range shifts, alongside changes in vegetation and fire.'],
      ['Published', 'Small-mammal resurvey by Moritz and others 2008; bear diet analysis by Hopkins and others 2014.'],
    ],
    deep: [
      'In the 2008 resurvey, half of 28 small-mammal species shifted their upper elevation limits upward by an average of about 500 meters as minimum temperatures rose roughly 3 °C.',
      'Bear-human incidents dropped from about 1,600 in 1998, causing $660,000 in damage, to 76 in 2015.',
      'Remote cameras photographed a Sierra Nevada red fox in Yosemite in December 2014, the first confirmed sighting in nearly a century.',
      'Sierra Nevada bighorn sheep returned to the center of the park in March 2015 through a reintroduction of nine ewes and three rams.',
      'Shadow chipmunk raises quiet concern: common in Grinnell’s field notes, it was nearly absent from resurvey traps.',
    ],
    src: [
      ['GBIF: public records of Yosemite’s mammals, retrieved December 2026', 'https://www.gbif.org/'],
      ['Moritz and others 2011: the small mammal resurvey, final report', 'https://irma.nps.gov/DataStore/Reference/Profile/2169758'],
      ['California Fish and Wildlife: wildlife habitat relationships, species accounts', 'https://wildlife.ca.gov/Data/CWHR'],
      ['Rainey and others 2009: Yosemite bat survey', 'https://www.nps.gov/yose/learn/nature/upload/bats-usgs-2009.pdf'],
      ['NPS: Bats', 'https://www.nps.gov/yose/learn/nature/bats.htm'],
      ['Moritz and others 2008, Science', DOI + '10.1126/science.1163428'],
      [
        'Hopkins and others 2014, Frontiers in Ecology and the Environment',
        'https://news.ucsc.edu/2014/03/yosemite-bears.html',
      ],
      ['NPS: Bear facts', 'https://www.nps.gov/yose/learn/nature/bearfacts.htm'],
      ['Grinnell & Storer 1924', 'https://npshistory.com/publications/yose/grinnell-storer/contents.htm'],
      ['Grinnell & Storer 1924, introduction', 'https://npshistory.com/publications/yose/grinnell-storer/introduction.htm'],
    ],
  },

  {
    id: 'water',
    nav: 'Water life',
    theme: 'People stocked silent high-country lakes with trout, nearly lost the native frogs, and learned how to bring them back.',
    s: [
      {
        k: 'lakes',
        t: 'Who lives in which waters',
        b: ['29', 'species of frogs, toads, salamanders, fish, and a turtle'],
        p: 'Select an animal to explore its aquatic habitat. Trout and common species show recorded locations as dots, while protected amphibians display only elevation and habitat without site pins. Steep waterfalls kept fish out of Yosemite’s high lakes until people stocked more than 33 million trout, which prey on slow-growing tadpoles that need several summers to mature.',
      },
      {
        k: 'frogs',
        t: 'Two stories of one frog',
        b: ['+11% a year', 'Sierra Nevada yellow-legged frog growth across the park, 1993 to 2012'],
        p: 'Parkwide, frogs increased roughly sevenfold over twenty years as biologists removed introduced trout and some populations evolved resistance to deadly chytrid fungus. Yet one intensively studied meadow tells a starker tale: counts climbed and then collapsed during drought years. Broad parkwide recovery can mask local peril.',
      },
    ],
    tell: {
      hook: 'For ten thousand years, nearly every high-country lake in Yosemite held no fish at all.',
      say: 'Waterfalls stop trout cold, so Yosemite’s alpine lakes belonged to native frogs. In 1924, naturalists Joseph Grinnell and Tracy Storer wrote that walking along a high pool was “announced by a series of splashes ten to twenty-five feet ahead.” They also warned that once fish enter a lake, frogs vanish. Even knowing that, stocking continued for 66 more years by hand, mule, and airplane, wiping frogs from more than nine-tenths of their historic range. Once restoration crews removed trout from selected lakes, the splashes returned.',
      ask: 'Peer into the shallow water at the edge. What small creatures are moving, and what would disappear if hungry trout patrolled this pool?',
      door: 'Most stocked lakes will always hold fish. How should park stewards decide which waters to restore to native amphibians?',
    },
    know: 'Biologists walked the shorelines of more than 2,000 lakes and ponds year after year counting frogs. In one long-term study meadow, researchers mark individual frogs to track survival across droughts and winters.',
    sure: [
      ['Strong', 'Trout and native frogs rarely coexist in the same lake, and frogs rebound after fish removal.'],
      ['Strong', 'Reintroduction works: chytrid-resistant frogs translocated to fishless lakes established new breeding populations.'],
      [
        'Limits',
        'The meadow chart displays captures per survey; because survey effort declined in later years, read the overall trend rather than exact magnitudes.',
      ],
      ['Protected', 'Frog locations are withheld to protect endangered populations.'],
    ],
    deep: [
      'Frog abundance grew about 11% per year, a sevenfold increase overall, across 7,678 surveys at 2,154 waters (Knapp and others 2016).',
      'Twenty-four reintroductions across 12 sites over 17 years succeeded most often when frogs carried partial resistance to chytrid fungus (Knapp and others 2024).',
      'Fish stocking ran from 1877 to 1990, with aerial drops beginning in 1952.',
      'The full 1924 warning: “the advent of fish in a lake sooner or later nearly or quite eliminates the frogs” (Grinnell & Storer).',
      'In the long-term meadow study, captures fell from 72 per survey in 2013 to one per survey in 2022, helping researchers examine drought and severe-winter stress.',
      'Yosemite toads breed in shallow snowmelt pools and depend directly on how long mountain meadows stay wet.',
    ],
    src: [
      ['Evans & Wallis 1949: Fishes of Yosemite National Park', 'https://www.yosemite.ca.us/library/fishes/fishes.pdf'],
      ['GBIF: public records of Yosemite’s amphibians and fish, retrieved December 2026', 'https://www.gbif.org/'],
      ['USGS: National Hydrography Dataset', 'https://www.usgs.gov/national-hydrography/national-hydrography-dataset'],
      ['Knapp and others 2016, PNAS', DOI + '10.1073/pnas.1600983113'],
      ['Knapp and others 2024, Nature Communications', DOI + '10.1038/s41467-024-53608-4'],
      ['NPS: Aquatic restoration', 'https://www.nps.gov/yose/learn/nature/aquaticrestoration.htm'],
      ['NPS: Fish in Yosemite', 'https://www.nps.gov/yose/learn/nature/fish.htm'],
      [
        'Data: USGS frog demography, Yosemite 2003–2022',
        'https://www.sciencebase.gov/catalog/item/66be9541d34e0338828296e3',
      ],
    ],
  },

  {
    id: 'people',
    nav: 'People',
    theme: 'People have shaped Yosemite for thousands of years, and the living landscape still carries their mark.',
    s: [
      {
        k: 'pollen',
        t: 'Fire with a purpose',
        b: ['Centuries', 'of cultural burning recorded in meadow mud'],
        p: 'Sediment at the bottom of ponds and meadows traps pollen and charcoal layer by layer. At three Yosemite sites, the plant communities that thrived are better explained by human burning than by climate alone. Two records end around 1850, when Native American people were attacked and violently displaced from their homelands, and the third fades by about 1880 as tended fires went out.',
      },
      {
        k: 'visits',
        t: 'From thousands to millions',
        b: ['5.0 million', 'recreation visits in 2016, Yosemite’s busiest year'],
        p: 'In 1906, roughly 5,400 people visited Yosemite. Follow the curve to read a century of history in visitation: the arrival of automobiles, the Great Depression, World War II, the 1997 flood, and the pandemic. Hover over any year for its total.',
      },
      {
        k: 'months',
        t: 'The busy season is stretching',
        b: ['136,000', 'visits in January 2025, double January 1980'],
        p: 'Slide through the years to watch Yosemite’s annual rhythm change. Summer still peaks, yet spring and autumn shoulders have steadily filled in. Rangers experience a season that never truly pauses, and so do bears, meadows, and park roads.',
      },
    ],
    tell: {
      hook: 'When the first non-Native tourists arrived, they marveled that Yosemite Valley looked like a tended park, yet never asked who the stewards were.',
      say: 'The open meadows and wide-spaced oaks early visitors admired were no accident. Native American people cared for this land with cultural fire for food, basketry materials, clear sightlines, and travel. That stewardship lives in sediment cores, fire-scarred trees, and the living knowledge of the people themselves. Seven Tribes are traditionally associated with Yosemite today, and in December 2025, a new cultural burning program lit its first fire in the park.',
      ask: 'Look at the trees, clearings, and rocks around us. What features might carry the imprint of human care, and how could you tell?',
      door: 'The best next step is not another fact from me, but listening directly to the people whose homeland this is. Visit the Indian Village of Ahwahnee and look for programs led by Tribal members.',
    },
    know: 'Researchers examine pollen and charcoal trapped in dated mud cores under a microscope and test them against climate-only models. Visitation figures come from the National Park Service’s monthly counts.',
    sure: [
      ['Probable', 'Cultural burning shaped vegetation at these three sites, though sediment dating carries an uncertainty of decades.'],
      ['Limits', 'Mud cores cannot tell who burned or why; that cultural knowledge belongs to the Tribes and should come from them.'],
      ['Limits', 'Visitation totals before 1979 come from a compiled historical list, and counting methods evolved over time.'],
    ],
    deep: [
      'The seven traditionally associated Tribes: Bishop Paiute Tribe; Bridgeport Indian Colony; Mono Lake Kootzaduka’a Tribe; North Fork Rancheria of Mono Indians of California; Picayune Rancheria of the Chukchansi Indians; Southern Sierra Miwuk Nation (American Indian Council of Mariposa County); Tuolumne Band of Me-Wuk Indians.',
      'Cultural burning signals by site: Woski Pond about 1290 to the 1850s, Wawona Meadow about 1590 to 1850, and Swamp Lake about 1300 to 1500 and 1610 to 1880 (Klimaszewski-Patterson 2023).',
      'The December 2025 cultural burn is featured on the park’s “Little Fires” page, conducted with the Meh-Su Crew and the Tuolumne Me-Wuk Corps.',
      'Annual visitation crossed one million in 1954 and four million in 1996.',
    ],
    src: [
      ['Klimaszewski-Patterson 2023, Frontiers in Environmental Archaeology', DOI + '10.3389/fearc.2023.1251149'],
      [
        'NPS: Associated tribes and their history',
        'https://www.nps.gov/yose/learn/historyculture/associated-tribes.htm',
      ],
      ['Data: NPS visitor use statistics 1979–2025', 'https://irma.nps.gov/Stats/'],
      ['Visits 1906–1978, compiled list', 'https://nationalparked.com/yosemite/visitation-statistics'],
    ],
  },

  {
    id: 'links',
    nav: 'Connections',
    theme: 'Pull on a single thread in Yosemite, and the entire mountain responds.',
    s: [
      {
        k: 'web',
        t: 'Follow an ecological thread',
        b: ['One warm night', 'can ripple all the way to a missing frog'],
        p: 'Select any circle to trace what it affects. Solid lines rest on published research; dashed lines reflect this project’s own findings or well-grounded expectations not yet proven parkwide. Start with warm nights and trace the chain to the river, fire, and frogs.',
      },
      {
        k: 'compare',
        t: 'Compare any two records',
        b: ['You choose', 'yearly data from every chapter, plotted side by side'],
        p: 'Pair two annual records to search for patterns. Start with snowpack and the river’s halfway date, a clear physical link. Then test an unlikely pair: if ravens seem to track visitation, ask what else changed across those decades. Two lines moving together pose a question rather than proving a cause.',
      },
    ],
    tell: {
      hook: 'Name one thing in Yosemite you think has nothing to do with snow, and let’s see if we can connect them.',
      say: 'Warmer nights turn snow into rain. Less snow sends the Merced River rushing early, leaving August water low and warm. Meadows dry sooner, threatening tadpoles that need water for multiple summers, while drier forests burn hotter and reshape which birds return. Every link plays out across glacier-carved valleys cut into granite that took millions of years to cool.',
      ask: 'Choose one natural feature in view. What two forces does it rely on, and what relies on it in turn?',
      door: 'No one has finished mapping Yosemite’s web of connections. Where would you draw the next line?',
    },
    know: 'Every connection in this web draws directly from a chapter in this handbook. Click any connecting line’s text to review the strength of its evidence.',
    sure: [
      ['Strong', 'Links among warm nights, snowpack, and river timing; fire and forest structure; and introduced trout and native frogs.'],
      [
        'Caution',
        'Two trends can move together by coincidence or share an underlying driver. The comparison chart reveals correlation, never proof of cause.',
      ],
    ],
    deep: [
      'Snowpack and next summer’s birds: bird counts drop after heavy-snow winters between 6,900 and 8,500 feet (this project, preliminary).',
      'Rockfall counts and annual visits appeared correlated in raw data, yet the link disappeared once each year’s reporting baseline was accounted for.',
      'Managed fire in Illilouette Creek shifted vegetation, soil moisture, and streamflow together, offering the clearest local view of the whole ecological web moving in concert.',
    ],
    src: [
      ['Boisramé and others 2017, Ecosystems', DOI + '10.1007/s10021-016-0048-1'],
      ['Project notes: five discoveries, December 2026 (not published)', ''],
    ],
  },
];
export const WEB = {
  n: {
    // x,y in 0..100
    nights: ['Warm nights', 14, 14, 'climate'],
    snow: ['Snow', 36, 10, 'snow'],
    river: ['River timing', 60, 12, 'rivers'],
    air: ['Smoke and air', 86, 20, 'air'],
    fire: ['Fire', 70, 42, 'fire'],
    forest: ['Forest', 86, 62, 'forest'],
    birds: ['Birds', 62, 68, 'birds'],
    meadow: ['Meadows', 40, 46, 'plants'],
    frogs: ['Frogs', 22, 66, 'water'],
    trout: ['Trout', 8, 86, 'water'],
    mammals: ['Mammals', 10, 42, 'mammals'],
    people: ['People', 46, 88, 'people'],
    rock: ['Rock', 78, 90, 'rock'],
    ice: ['Glaciers', 30, 30, 'ice'],
  },
  e: [
    ['nights', 'snow', 1, 'Warmer nights turn winter storms from snow to rain and keep snowpack from refreezing.'],
    ['snow', 'river', 1, 'Less snow melting earlier shifts the Merced River’s peak runoff forward.'],
    ['snow', 'meadow', 1, 'Slow snowmelt keeps mountain meadows saturated well into summer.'],
    [
      'snow',
      'birds',
      0,
      'Birds nest up to 18 days earlier in low-snow years (published). Bird counts fall after big-snow winters (this project, preliminary).',
    ],
    [
      'snow',
      'fire',
      0,
      'Earlier snowmelt gives forests longer to dry, a well-documented pattern across the western US not yet tested parkwide here.',
    ],
    ['nights', 'ice', 1, 'Yosemite’s glaciers have thinned by 80 to 115 feet since 1933.'],
    ['ice', 'rock', 1, 'Glaciers carved and polished the granite, leaving steep walls that still shed rockfalls.'],
    [
      'nights',
      'mammals',
      1,
      'As minimum temperatures rose about 3 °C, half of 28 small-mammal species shifted their upper elevation limits upward.',
    ],
    ['fire', 'forest', 1, 'Frequent fire once kept forests open; suppressing it let dense young trees fill the understory.'],
    ['fire', 'meadow', 1, 'In Illilouette Creek, meadow area tripled after 40 years of managed fire.'],
    ['fire', 'river', 1, 'The same basin sent at least as much water downstream after fire opened its forest.'],
    [
      'fire',
      'birds',
      0,
      'Canopy warblers drop by two-thirds while brush-loving buntings nearly quadruple after fire (this project, preliminary).',
    ],
    ['fire', 'air', 1, 'Smoky air days spike during major wildfire years.'],
    ['trout', 'frogs', 1, 'Introduced trout prey on tadpoles; only five waters in Yosemite hold both.'],
    ['people', 'trout', 1, 'People stocked more than 33 million fish in park waters between 1877 and 1990.'],
    ['people', 'frogs', 1, 'Removing introduced fish and reintroducing chytrid-resistant frogs rebuilds native populations.'],
    ['people', 'fire', 1, 'Native American people burned these landscapes for centuries; later managers suppressed fires through most of the 1900s.'],
    ['people', 'birds', 1, 'Grinnell’s team saw one common raven; recent surveys recorded them at 44 of 75 sites.'],
    [
      'meadow',
      'frogs',
      0,
      'Tadpoles need water lasting several summers; one closely monitored meadow population collapsed during drought years.',
    ],
    ['people', 'mammals', 1, 'Bear-resistant food lockers cut human food in bears’ diets from 35% to 13%.'],
    ['people', 'air', 1, 'Cleaner engines cut unhealthy ozone days from about 57 a year to about 5.'],
    ['forest', 'birds', 1, 'Hermit warblers depend on green forest canopy, while black-backed woodpeckers rely on burned trees.'],
    ['rock', 'meadow', 0, 'Glacier-scoured basins in the granite hold the wet ground where mountain meadows form.'],
  ],
};
