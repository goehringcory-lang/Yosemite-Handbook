// The words for the pages on land and life. s: scenes; tell: words for a group; know: how we know; sure: [level, text]; deep: for the experienced ranger; src: [label, url]
const DOI = 'https://doi.org/';
export const CH = [
  {
    id: 'rock',
    nav: 'Rock',
    jumps: [['Film: how Yosemite formed', 'making']],
    theme:
      'Yosemite’s granite is a crowd of separate magma batches that cooled miles underground, over millions of years.',
    s: [
      {
        k: 'rockmap',
        t: 'A puzzle of buried rooms',
        b: ['About 35', 'separate bodies of granite in the park'],
        p: 'From a distance it all looks like one grey rock. Mapped up close, it is a jigsaw. Each color here is a different family of rock. The granites formed as hot, mushy magma that never reached the surface. They crystallized miles down, and erosion has since stripped away everything above them. Click the map to name the rock at any spot.',
      },
      {
        k: 'rockbuild',
        t: 'Watch the granite arrive',
        b: ['20 million years', 'from the first big pulse to the last'],
        p: 'Move the slider to add rock in the order it arrived. The western foothill rocks came first. El Capitan’s granite followed about 105 million years ago. Then came the giant bullseye under Tuolumne Meadows, which formed from the outside in: oldest at the rim, youngest in the center.',
      },
      {
        k: 'rocktime',
        t: 'One “pluton” took 4 million years',
        b: ['92.8 to 88.8', 'million years ago: ages within the Half Dome rock alone'],
        p: 'Geologists once pictured one huge balloon of magma rising and freezing. A single body that size should cool in less than half a million years. But crystals inside the Half Dome Granodiorite differ in age by about 4 million years. So it was built in many small batches, added one after another. Many geologists now think the balloon was never there.',
      },
    ],
    tell: {
      hook: 'Everyone put a hand on the rock. You are touching the inside of a volcano’s plumbing, and it took longer to build than humans have existed.',
      say: 'Find the speckles. Every one is a crystal that grew slowly in the dark, miles beneath a mountain range that no longer exists. Big crystals had time to grow. In the Tuolumne high country, some grew as long as your finger. And this was not one pool of magma. It was batch after batch, for millions of years.',
      ask: 'Compare two rocks within ten steps of each other. What is different: the color, the size of the crystals, or the amount of black? What might that tell you about how each one cooled?',
      door: 'Geologists still argue about how much liquid magma was ever down there at one time. It may never have been a “chamber” at all.',
    },
    know: 'Field geologists walked and mapped the contacts between rocks. Lab teams then dated tiny zircon crystals, which trap uranium as they grow. Uranium turns into lead at a known rate, so each crystal is a clock.',
    sure: [
      ['Strong', 'The ages and the outside-in pattern at Tuolumne are measured directly.'],
      ['Debated', 'How big each batch was, and how mushy, is an active argument among geologists.'],
    ],
    deep: [
      'Tuolumne Intrusive Suite: about 95 to 85 million years, roughly a third of the park (Coleman and others 2004; NPS).',
      'El Capitan is not one rock. Mapping its face found seven granitic units that arrived in pulses over about 3 million years (Putnam and others 2015).',
      'El Capitan Granite dates from its west end and its summit match within error at about 105.5 million years (Ingalls 2011).',
      'The dark “map of North America” on El Capitan’s face is a diorite that intruded the paler granite around it, so it is younger.',
      'The oldest rocks here are the metamorphic rocks at the park’s edges: sea-floor and shoreline sediments, 400 to 500 million years old, cooked by the granite.',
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
    theme: 'Only 20,000 years ago, ice nearly 4,000 feet thick filled canyons you can walk through today.',
    s: [
      {
        k: 'ice',
        t: 'Put the ice back',
        b: ['70%', 'of today’s park was under ice'],
        p: 'This is the last great ice advance, called the Tioga, at its peak around 20,000 years ago. The highest summits stuck out like islands. Look at the Grand Canyon of the Tuolumne: that glacier was close to 4,000 feet deep and ran nearly 50 miles. Move the slider to let it melt.',
      },
      {
        k: 'valleyage',
        t: 'A young valley in old rock',
        b: ['About 5 million', 'years since the Valley’s deep cutting began'],
        p: 'The rock is around 100 million years old, but the Valley is far younger. A 2022 study measured when buried rock cooled as the canyon was cut above it. Most of the depth came in the last 10 million years, and probably in the last 5. Rivers started the job. Glaciers joined about 2.5 million years ago. The flat floor is a fill: it hides up to about 2,000 feet of sediment.',
      },
      {
        k: 'lyell',
        t: 'What is left',
        b: ['67 to 78%', 'of the Lyell and Maclure glaciers’ area is gone since 1883'],
        p: 'Two glaciers remain below Mount Lyell, near the top of this view. John Muir proved in 1872 that the Maclure was moving, about an inch a day. In 2012 it was just as fast. By 2022 it had slowed to about ¾ inch. The Lyell has essentially stopped, which means it no longer behaves like a glacier. A 2025 study found that Sierra glaciers survived every warm spell since the ice age. If they vanish, people will see an ice-free Sierra for the first time.',
      },
    ],
    tell: {
      hook: 'Look up at the rim. Now picture ice over your head, creeping downhill day and night.',
      say: 'Twenty thousand years ago a river of ice came down this drainage. It was thick enough to bury most of the skyline, but not all of it. The sharp, splintered peaks you see stood above the ice. The smooth, rounded ones were underneath. You can still read the old ice level from the shape of the mountains.',
      ask: 'Which summits around us look jagged and which look polished? Where would you draw the top of the ice?',
      door: 'The ice left Yosemite Valley about 15,000 years ago. The Lyell Glacier is the last page of that story. Will the children in this group be able to visit it?',
    },
    know: 'Mappers traced ridges of rubble (moraines) and the line on the peaks where polish gives way to broken rock. Boulders dropped by the ice are dated by counting atoms made by cosmic rays since the rock was exposed.',
    sure: [
      ['Strong', 'Where the ice reached is well mapped across most of the park.'],
      [
        'Probable',
        'The ice surface you see is our estimate, stretched between the mapped edges. Its deepest point (about 4,300 ft) is close to the published figure of nearly 1,200 m (3,900 ft). The order of melting is an illustration.',
      ],
      [
        'Debated',
        'How far down Yosemite Valley the Tioga ice went. The mapped end near Bridalveil Meadow is marked as uncertain.',
      ],
      [
        'Probable',
        'The Valley’s age: rapid cutting likely began 5 to 4 million years ago, but the range allows 10 to 4.',
      ],
    ],
    deep: [
      'The Tioga peak was about 21,000 to 18,000 years ago. The ice had pulled back to the highest cirques by about 15,000 years ago (USGS SIM 3414).',
      'Earlier glaciations were larger. The Tioga ice did not overtop the Valley rim.',
      'Western glaciers were about seven times longer than the ones that flowed east.',
      'Sierra glaciers lost 65 to 89% of their 1903 area by 2021 (OEHHA 2026).',
      'Older talks say the glaciers melted away about 5,000 years ago and then re-formed. The 2025 cosmogenic study contradicts that.',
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
    theme: 'The Valley walls are still being carved, about once a week, and heat and water are both at work.',
    s: [
      {
        k: 'rfmap',
        t: 'Every fall on record',
        b: ['1,759', 'recorded slides and falls, 1857 to 2025'],
        p: 'Each dot is a recorded event, sized by how much rock came down. Play the years. The sudden rush after 2000 is mostly people paying closer attention, not the cliffs speeding up. That is worth telling visitors: a rising count can be a rising number of watchers.',
      },
      {
        k: 'rfmonth',
        t: 'Big ones favor storms',
        b: ['56%', 'of large rockfalls come in December through April'],
        p: 'Many talks say most rockfalls happen in winter and early spring. That is true for the big ones. Count every event and winter’s share is about what you would expect by chance: 47% of events in five months that make up 42% of the year. Small falls happen all year, including on hot, clear afternoons.',
      },
      {
        k: 'rftrig',
        t: 'The cliff that breathes',
        b: ['Nearly ½ inch', 'how far one granite sheet swung open in a day'],
        p: 'Scientists wired a 20-ton flake of granite and watched it for years. Every hot afternoon it bowed away from the cliff, and every night it closed. Over seasons, the crack grew. That helps explain falls that seem to have no trigger. The chart shows what the record lists as the cause.',
      },
    ],
    tell: {
      hook: 'Stop and listen. Somewhere in this park, a cliff will probably drop rock this week.',
      say: 'We talk about Yosemite as if it is finished. It is not. Around 57 rockfalls and slides are recorded here in a typical year. Rain and snowmelt push water into cracks. Summer sun bends the outer sheets of granite back and forth like a paperclip. The pile of boulders at the base of each cliff is a record of every time it let go.',
      ask: 'Look at the slope below the cliff. Which boulders have lichen and trees on them, and which are clean and pale? Which fell most recently?',
      door: 'We still cannot predict the day a slab will fall. What would you measure if it were your job?',
    },
    know: 'Park staff and geologists log events that people see or hear, with dates back to 1857. Lasers scan the cliffs before and after to measure exactly what is missing.',
    sure: [
      ['Strong', 'Precipitation is the most common recorded trigger, and large events favor winter and spring.'],
      [
        'Limits',
        'Remote and night-time falls are missed. Fewer people are present in winter, so small winter falls are probably undercounted.',
      ],
      [
        'Preliminary',
        'Month and trigger shares are this project’s own count of the park database, not a published result.',
      ],
    ],
    deep: [
      'The park’s record shows about 57 events a year for 2009 to 2025, and about 50 if you count only rockfalls. The often-quoted “80 a year” does not match it.',
      '“More than half have no recognized trigger” does not match either: 23 to 29% are coded “unrecognized”. “Unknown” is a separate code that means too little information.',
      'About 15% of rockfalls with heat or no recognized trigger happened in the hottest hours of the hottest months. Chance would give about 6% (Collins & Stock 2016).',
      'The largest event in the modern record is Cookie Cliff in 1982, at about 48,000 cubic meters. Ahwiyah Point, beside Half Dome, dropped about 46,000 in March 2009.',
      'The 1996 Happy Isles fall landed with so much force that its air blast knocked down trees. One person died.',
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
    theme: 'Yosemite is warming mostly after dark.',
    s: [
      {
        k: 'clim_year',
        t: 'A normal year, month by month',
        b: ['89 °F and 29 °F', 'an average July afternoon and an average January night in the Valley'],
        p: 'The bars run from the average low to the average high of each month. Below them are the rain and the melted snow. Winter brings nearly all of it, and summer is almost dry.',
      },
      {
        k: 'temp',
        t: 'The nights changed first',
        b: ['+0.8 °F', 'per decade for nights at Hetch Hetchy since 1950'],
        p: 'Compare the two lines. Night-time lows have climbed steadily. Afternoon highs barely changed until about 1990, and have only lately begun to rise. A visitor in July would hardly notice, but the snow notices, and so does anything that needs a cold night to survive.',
      },
      {
        k: 'warm',
        t: 'Slide the life zones uphill',
        b: ['3.5 °F', 'colder for every 1,000 feet you climb, on average'],
        p: 'Mountains stack climates. Drive from the foothills to Tioga Pass and you cross as much change as a trip far to the north. Warm the park with the slider and each zone has to move up to stay at the same temperature. Watch what happens at the top. A mountain gets smaller as you climb it, and then it ends.',
      },
    ],
    tell: {
      hook: 'Who here slept with a window open last night? You felt the part of Yosemite that is changing fastest.',
      say: 'When people hear “warming” they think of hot afternoons. In Yosemite’s long weather records, the biggest change is at night. Warmer nights mean rain instead of snow. They mean snow that does not refreeze. Two weather stations, one in the Valley and one at Hetch Hetchy, have been telling us this for more than a hundred years, one thermometer reading at a time.',
      ask: 'What living things around us depend on a cold night? What would change for them if it never froze?',
      door: 'If each zone moves uphill, what do we owe the plants and animals that already live at the top?',
    },
    know: 'Volunteers and staff have read thermometers at Park Headquarters since 1905 and Hetch Hetchy since 1910. We compared each month with that month’s 1951 to 1980 average, and used only years with at least 11 good months.',
    sure: [
      ['Strong', 'Nights are warming. Both stations agree and the trend is far larger than the noise.'],
      [
        'Limits',
        'Park Headquarters has few complete recent years. Weather stations get moved and surrounded by buildings, which can also warm nights.',
      ],
      [
        'Illustration',
        'The zone slider is simple arithmetic, not a forecast. Real plants also depend on soil, water, fire and time.',
      ],
    ],
    deep: [
      'Published park-wide analysis: warming of about 1.9 °C per century since 1950 (Gonzalez and others 2018).',
      'Park Headquarters nights rose about 0.6 °F per decade since 1950. Its afternoon highs show no significant change.',
      'Zones used here follow the park’s vegetation descriptions: foothill, lower montane, upper montane, subalpine, alpine.',
      'The life zones are not lockstep escalators. See the page on mammals: some species went up, some went down, and many stayed.',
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
    theme: 'Snow is Yosemite’s biggest reservoir, and it now swings between feast and famine.',
    s: [
      {
        k: 'snowsat',
        t: 'Same week, two different planets',
        b: ['51 inches or 4', 'of water in the snow at Tuolumne Meadows, April 1 of 2023 and 2022'],
        p: 'Both halves of this picture are real satellite images taken on April 6. The left is 2022, a poor snow year. The right is 2023, the deepest in decades. Drag the slider to sweep between them. Every white pixel is water waiting to become a waterfall.',
      },
      {
        k: 'swe',
        t: 'Pick any winter',
        b: ['0.1 inch', 'of water left at Tuolumne Meadows on April 1, 2026'],
        p: 'Each line is one winter. It climbs as storms arrive and drops as the snow melts. Move the slider through the years and look for two things: how high the line gets, and when it hits zero. In 2023 the snow lasted into summer. In 2026 it was essentially gone by the first of April, the day when it is supposed to peak.',
      },
      {
        k: 'apr1',
        t: 'Is the high country safe?',
        b: ['−15%', 'per decade at Tuolumne Meadows since 1980'],
        p: 'A common talking point says snowpack is shrinking low down but growing up high. These automatic snow scales do not support that for recent decades. Most stations have declined, high ones included. Choose a station to see its own record, and notice how much one winter differs from the next.',
      },
    ],
    tell: {
      hook: 'What is the biggest reservoir in Yosemite? It is not Hetch Hetchy. Most years, it is what falls out of the sky and stays put.',
      say: 'Snow does a job no dam can do. It holds the water all winter and lets it go slowly, just as everything starts to grow. In April of 2023 the snow at Tuolumne Meadows held more than four feet of water. Not four feet of snow: four feet of water. Three years later, on the same date, it held a tenth of an inch.',
      ask: 'If the snow melts six weeks early, who feels it first: the river, the trees, the frogs, or the people downstream?',
      door: 'We used to describe a “normal” winter. Looking at these lines, would you still use that word?',
    },
    know: 'Snow pillows are large fluid-filled scales that weigh the snow above them all winter. Weight gives the amount of water, which matters more than depth.',
    sure: [
      ['Strong', 'The huge swings from year to year, and the direct satellite comparison.'],
      [
        'Probable',
        'The long decline. One station at a time, the trend is noisy, and only some are statistically clear.',
      ],
      [
        'Limits',
        'Pillows fail and get buried. Horse Meadow runs against the pattern and shows a rise; a few single years at other stations look like instrument errors.',
      ],
      ['Preliminary', 'These trends are this project’s own calculations from state data.'],
    ],
    deep: [
      'Between 1990 and 2026, all six pillows in and near the park at or above 8,600 feet declined, by 2 to 16% per decade.',
      'The park’s web page says high-elevation snowpack is increasing slightly. It relies on older, longer manual snow surveys. Both can be right for their own periods.',
      'Gin Flat, near 7,050 feet, sits close to the line where winter storms fall as rain or snow. It has fallen about 16% per decade since 1982.',
      'The Tuolumne Meadows April 1 record: highest in 1983 (52 inches), second in 2023 (51), lowest in 2026 (0.1), next lowest in 2015 (0.8).',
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
    theme: 'The Merced River is a clock, and it is running early.',
    s: [
      {
        k: 'hydro',
        t: 'A hundred years of rivers',
        b: ['April 12', 'the day half of 2026’s water had passed Happy Isles'],
        p: 'Each line is a year of the Merced River at Happy Isles. The hump is snowmelt. The marker shows the day when half the year’s water had gone by. Slide to 1997 for the January flood, then to 2017 for the biggest year. Then try 2026, when most of the water arrived early and the summer river was a trickle.',
      },
      {
        k: 'half',
        t: 'The clock moves forward',
        b: ['About 11 days', 'earlier, over 110 years'],
        p: 'Each dot is one year’s halfway day. Lower means earlier. There is a lot of scatter, because wet years run late and dry years run early. The slope underneath is the signal. The two earliest years in the whole record are 2026 and 2022.',
      },
      {
        k: 'wtemp',
        t: 'The summer river is warmer',
        b: ['+0.3 °F', 'per decade in late-summer water temperature'],
        p: 'Trout, insects and frogs live in this water. Its average July to September afternoon temperature has crept up, even after allowing for how much water was flowing. There is a 20-year hole in the record, so be careful with this one: a changed sensor could copy the same pattern.',
      },
    ],
    tell: {
      hook: 'That waterfall you came to see has a schedule. It has been changing its schedule for a century.',
      say: 'In 1915 someone started measuring the river at Happy Isles, and nobody ever stopped. That is over a hundred years of a river keeping its own diary. It says the spring flood is coming sooner. In 2026, half the year’s water had gone past by the middle of April. The falls still ran. They just ran for people who came early.',
      ask: 'Look at the banks. Can you find how high the water has been? What clues did it leave?',
      door: 'If the falls peak before school lets out, does a family’s idea of Yosemite change?',
    },
    know: 'A gauge records the height of the water all day, every day. Hydrologists wade in with meters to turn height into flow. No dam sits above Happy Isles, so the river there tells us about snow and rain, not engineers.',
    sure: [
      [
        'Strong',
        'The 2026 halfway day is the earliest of 110 measured years. Late-2026 values may still be adjusted slightly.',
      ],
      ['Probable', 'The long shift of about one day per decade, after allowing for wet and dry years.'],
      ['Unsure', 'The water temperature trend. It joins two blocks of years with a gap from 1993 to 2012.'],
      ['Preliminary', 'All three are this project’s calculations, not published studies.'],
    ],
    deep: [
      'Before 2026 the earliest halfway days were April 22 in 2022 and April 28 in 1951.',
      '2026 was not a dry year. Total flow was about average. It fell as rain and melted early.',
      'The largest daily flow was 9,030 cubic feet per second in January 1997, a warm rain on snow. Winter floods like that are not becoming more common in this record.',
      'In most years the waterfalls still peak in May. June peaks have become rarer.',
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
    theme: 'Yosemite’s summer smog got dramatically better. Its smoke did not.',
    s: [
      {
        k: 'ozcal',
        t: 'Thirty summers of air',
        b: ['101 days', 'over today’s ozone standard in 2002'],
        p: 'Every row is a year and every small square is a day, from January on the left to December on the right. Dark squares are days when ozone at Turtleback Dome was above 70 parts per billion, the current health standard. Watch the block of dark summers fade as you move down.',
      },
      {
        k: 'ozbar',
        t: 'A success you can count',
        b: ['57 to 5', 'average bad-ozone days a year, 2000–2008 and 2019–2025'],
        p: 'Ozone forms when sunlight cooks exhaust that drifts up from the Central Valley. Cleaner cars, trucks and industry cut the ingredients, and the mountain air followed. Switch to smoke and the story changes. Fine particles spike in big fire years.',
      },
    ],
    tell: {
      hook: 'I want to tell you about something that worked.',
      say: 'Twenty years ago, more than fifty days a year in this park had unhealthy ozone. Not beside a freeway. Here. The pollution blew in from the valley to the west. Then rules changed, engines got cleaner, and the air did what the scientists said it would. In the last few years there have been about five bad days a year.',
      ask: 'How far can you see today? What do you think is between you and that ridge: water, dust, smoke, or nothing?',
      door: 'We fixed one kind of dirty air by changing engines. What would it take to live well with smoke?',
    },
    know: 'A monitor on Turtleback Dome, near the Wawona Tunnel, has measured ozone every hour since the 1990s. We counted days when the highest 8-hour average went above 70 parts per billion.',
    sure: [
      ['Strong', 'The ozone decline is large and steady.'],
      [
        'Limits',
        'Smoke particles are measured only about every third day, so smoky days are undercounted. The 2025 ozone year covers 298 days.',
      ],
      [
        'Context',
        'The legal standard was looser in the early 2000s. We used today’s line for every year so they can be compared.',
      ],
    ],
    deep: [
      'Yosemite still appears on lists of the most ozone-polluted parks. Other parks improved too, so rankings can hold while the air gets better.',
      'The remaining high-ozone days in 2020 and 2021 fell in heavy smoke years. Smoke can add to ozone.',
      'Smoke has always been part of the Sierra. Before 1850, frequent fire meant frequent light smoke.',
    ],
    src: [
      ['Data: US EPA Air Quality System, site 06-043-0003', 'https://aqs.epa.gov/aqsweb/airdata/download_files.html'],
      ['NPS: Air quality in Yosemite', 'https://www.nps.gov/yose/learn/nature/airquality.htm'],
    ],
  },

  {
    id: 'fire',
    nav: 'Fire',
    theme: 'The strange thing about Yosemite’s forests is not that they burn. It is that we stopped them.',
    s: [
      {
        k: 'firemap',
        t: 'Ninety-seven years of fire',
        b: ['1930 to 2026', 'every mapped fire of about 5 acres or more'],
        p: 'Press play. For four decades almost nothing happens, because crews put the fires out. From the 1970s, managers let some lightning fires burn and lit others on purpose. Then come the giants: Ackerson in 1996 and the Rim Fire in 2013. Switch to “Times burned” to see how much ground has never burned.',
      },
      {
        k: 'fireint',
        t: 'What the tree scars say',
        b: ['10 years', 'the typical gap between fires at one spot, before 1905'],
        p: 'A tree that survives a fire keeps the scar, and the rings date it. Press play and watch one tree. In one old Yosemite forest, an area equal to the whole study site used to burn every 13 years. After 1905 the pace dropped so far that it would take 378 years. This forest was built by fire, and then the fire was taken away.',
      },
      {
        k: 'frid',
        t: 'How far behind are we?',
        b: ['54%', 'of pine and mixed-conifer forest is badly overdue'],
        p: 'Each bar is a kind of forest. The dark part has missed so many fires that it is far out of step with its past. The dry pine forests are furthest behind. High, cold forests changed little, because fire was always rare there. Switch to “Then and now” to see how long the gaps have become.',
      },
      {
        k: 'washburn',
        t: 'Mariposa Grove, 2022',
        b: ['0', 'mature sequoias lost in the Washburn Fire'],
        p: 'In July 2022 a wildfire ran at the most famous trees in the park. The grove holds more than 500 mature sequoias. Crews had been burning this area on purpose since the 1970s, so there was little for the fire to climb. Every mature sequoia survived.',
      },
      {
        k: 'firespread',
        t: 'Surface fire or crown fire?',
        b: ['Ladder fuels', 'carry flames from the ground into the treetops'],
        p: 'Choose how long it has been since the last fire and how hard the wind blows, then light it. After a short gap the flames stay low and the big pines live. After a long one, young firs give the fire a way up.',
      },
      {
        k: 'fireagain',
        t: 'Does fire stop fire?',
        b: ['3 to 8 times', 'less likely to burn again within ten years'],
        p: 'Ground that burned a few years ago has little left to carry a new fire. The effect fades as needles and brush build up again. In the Rim Fire, ground that had been thinned and burned on purpose seldom burned hot.',
      },
      {
        k: 'firestarts',
        t: 'Where and when fires start',
        b: ['July', 'the month with the most lightning fires'],
        p: 'Each dot is a fire with a known cause, 1980 to 2019. Lightning starts most of them, all over the high forests. People start many, lower down and close to roads.',
      },
      {
        k: 'firetime',
        t: 'Fire in Yosemite, year by year',
        b: ['4,000 years', 'of people using fire here'],
        p: 'Native people burned here for thousands of years. Then the burning stopped, and for most of a century crews put fires out. Since 1970 the park has been bringing fire back. Press play and follow it.',
      },
    ],
    tell: {
      hook: 'What if I told you the most unnatural thing in this forest is how many trees it has?',
      say: 'Look for a black scar at the base of an old pine. That tree survived a fire. Then another, and another. For centuries fire came through here about every ten years. Some was lightning. Some was lit by Native people who knew exactly what they were doing. It burned low, cleaned the floor and moved on. Then for most of a century, we put every fire out.',
      ask: 'Stand here and look at the small trees. If a fire came through today, how would it get from the ground into the tops of the big trees?',
      door: 'There will be fire here again. The choice is which kind. Which smoke would you rather breathe?',
    },
    know: 'Researchers cut thin wedges from scarred trees and match the rings to exact years. Since 1930 the park has mapped fire edges, first by hand and now from aircraft and satellites. Where a figure says that it is our own count or calculation, we made it from those maps and the park’s list of fires.',
    sure: [
      ['Strong', 'Fires were frequent before 1900 and nearly stopped after 1905 in the forests that were sampled.'],
      [
        'Strong',
        'Managed fire works. In Illilouette Creek, 40 years of it left more meadow, more shrubland and at least as much water in the streams.',
      ],
      ['Strong', 'Recently burned ground is less likely to burn again for some years, and tends to burn less hot.'],
      ['Limits', 'Fire maps before about 1970 miss many small fires. A mapped edge also hides patches that never burned.'],
      ['Limits', 'The causes of most fires before 1980 were not recorded. The drawing of a spreading fire shows an idea and is not a model.'],
      [
        'Preliminary',
        'The 54% figure, the chance of burning again, and the counts of where and when fires start are this project’s calculations from park records.',
      ],
    ],
    deep: [
      'Before 1905: median gap at one point 10 years, fire rotation 13 years. After: rotation 378 years (Scholl & Taylor 2010).',
      'A 400-year record shows burning roughly doubled in the late 1700s and early 1800s, then nearly vanished after 1900 (Taylor & Scholl 2012).',
      'Illilouette Creek after 40 years of managed fire: forest down 22%, shrubland up 24%, meadow up 200% (Boisramé and others 2017).',
      'Rim Fire, share burned at high severity: 38% of untreated ground, 49% of ground that had burned very hot before, 12% after planned burning alone, 1.5% after thinning and burning (Lydersen and others 2017).',
      'Lightning lit about 550 mapped or recorded fires in the park in both the 1970s and the 1980s.',
      'Washburn: about 1,977 hectares burned, after prescribed fire on 1,821 hectares since 1970 (Hankin and others 2023).',
    ],
    voice: {
      q: 'My grandfather, Chief Tenaya, kept the Valley clean',
      by: 'To-tu-ya, also called Maria Lebrado, Tenaya’s granddaughter, as her neighbor N. D. Chamberlain wrote it down (The Call of Gold, 1936)',
      now: 'She had left the Valley in 1851. When she came back in 1929 it looked brushy to her. Tribal crews burned piles of branches in the Valley again in December 2025.',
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
    theme: 'Learn a dozen trees, and they will tell you how high you are, how deep the snow gets and how hard the summer is.',
    s: [
      {
        k: 'trees_climb',
        t: 'Climb from the oaks to the last trees',
        b: ['29 kinds', 'of trees between 1,500 and 12,500 feet'],
        p: 'Pull the mountain past the ranger and watch the trees change. The trees are drawn to scale, and which ones stand where follows what field crews counted. Behind them stand the mountains you would see from each place, worked out from elevation data. Tap a tree to meet it.',
      },
      {
        k: 'trees_range',
        t: 'Every tree’s range, side by side',
        b: ['74 of 100', 'plots near 5,500 feet had incense-cedar'],
        p: 'Each row is one tree, from the lowest to the highest. The shape is thick where field crews met the tree often and thin where they rarely did. Slide the line to see who lives at one height, or tap a tree to see it alone.',
      },
      {
        k: 'trees_sides',
        t: 'Two sides of one mountain',
        b: ['500 feet', 'higher: where the same tree stands on the sunny side'],
        p: 'Slopes that face north stay cool and keep their snow. Slopes that face south bake. So one mountain wears its zones at a slant, and every tree climbs higher where the sun hits. Follow one tree at a time and see how far.',
      },
      {
        k: 'trees_map',
        t: 'Which tree leads where',
        b: ['111,000 acres', 'led by red fir, more than by any other tree'],
        p: 'The whole park, colored by the tree that covers the most ground in each patch of forest. Turn it and zoom in. Pick a color to see one tree alone, or tap any spot to ask what stands there.',
      },
      {
        k: 'trees_key',
        t: 'What tree is this?',
        b: ['3 needles', 'at 7,000 feet: nine times in ten, Jeffrey pine'],
        p: 'Say what the leaf looks like and how high you are, and the picture shows which trees it can be. Leaves, needles and cones are drawn at one scale. Tap a tree for its marks and its photo.',
      },
    ],
    tell: {
      hook: 'Find a bundle of pine needles on the ground and count them. Three? Then I can make a good guess about how high we are.',
      say: 'Down in the Merced canyon it is oaks and gray pine, standing apart in the grass. Climb to the Valley and ponderosa pine takes over. Climb again, into the deep snow, and it is red fir. Around Tuolumne Meadows lodgepole pine fills the flats, and up at the pass a whitebark pine leans away from the wind. Every thousand feet is about three and a half degrees cooler. Low down a tree has to get through a summer without rain. High up it has to carry the snow and do its growing in a short summer. No tree is good at everything, so each one has its own band of the mountain.',
      ask: 'Look at the tree beside you, then look uphill. What would stop this kind of tree from growing up there? And what would stop it further down?',
      door: 'Cold, snow and water drew these bands, and all three are changing. Which of these trees would you expect to meet here in a hundred years?',
    },
    know: 'From 1988 to 1993, and again in 1998 and 1999, field crews wrote down the trees on hundreds of plots in and around the park. A vegetation map drawn from air photographs of 1997 shows which tree leads in each patch of forest. We worked out the elevations from both, and compared them with published studies of Yosemite’s forests and with the park’s own books on trees. The views behind the climb are worked out from the elevation grid of the U.S. Geological Survey, with a height for every 33 feet of ground.',
    sure: [
      ['Strong', 'The order of the trees from the bottom to the top. Field plots, the park’s map and studies from 1989, 2010 and 2020 agree on it.'],
      ['Strong', 'A forest of the same kind stands higher on sunny slopes. The figure of 500 feet is our own average for 13 trees, and it is not published.'],
      ['Limits', 'Most plots were visited once, and a few trees turned up in fewer than ten of them. Their ranges are shown as dots.'],
      ['Debated', 'Where the alpine zone begins. Park pages say about 9,500 feet and forest scientists about 10,800. Tree line climbs and drops with slope and wind.'],
      [
        'Published',
        'The 24% decline in large trees comes from comparing two parkwide surveys with different methods (Lutz and others 2009).',
      ],
    ],
    deep: [
      'Eight types of forest, sorted first by elevation and then by the lie of the land: lower montane 1,200 to 1,900 meters, upper montane 1,900 to 2,500, subalpine 2,500 to 3,300 (Parker 1989).',
      'The trees sort themselves by how much water they can get and how much they go short of. Gray pine lives with the greatest shortage and whitebark pine with the smallest (Lutz and others 2010).',
      'Where each tree turned up most often on the plots: ponderosa pine near 5,250 feet (47 of 100), incense-cedar 5,500 (74), white fir 6,500 (54), Jeffrey pine 7,000 (44), red fir 7,250 (40), lodgepole 9,500 (68), whitebark 10,500 (40). Our own count.',
      'Whitebark pine at the Mount Gibbs plot has stayed near 1,040 living stems since 2003.',
      'The 2023 sugar pine survey measured 1,730 trees in 59 plots. 15% were dead.',
    ],
    voice: {
      q: 'The prime physical factor accounting for zonation is not altitude, or moisture, or soil, per se, but temperature.',
      by: 'Joseph Grinnell and Tracy Storer, Animal Life in the Yosemite, 1924',
      now: 'Scientists now put water beside temperature. What counts for a tree is how much water it needs in summer and how much of it the ground can give.',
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
        t: 'Ride the elevator',
        b: ['1,800 to 13,000 ft', 'five plant zones, stacked'],
        p: 'Move the slider from the hot foothills to the summits. The map lights up the land at that height, and the list shows which shrubs and flowers live there. Redbud and poppies low down give way to manzanita and snow plant, then to mountain heathers, then to cushions of flowers that hug the rock.',
      },
      {
        k: 'ranges',
        t: 'Everyone’s address',
        b: ['41 plants', 'by type, and the band of mountain each one calls home'],
        p: 'Each bar shows where nine out of ten records of a plant fall. The plants are sorted by type, and trees have their own page. Short bars are specialists and long bars are generalists. Click a plant to see the months when people record it. For flowers, that is close to a bloom calendar.',
      },
      {
        k: 'meadow',
        t: 'Small green places',
        b: ['3%', 'of the park is meadow. It holds about a third of the plant species'],
        p: 'The bright patches are mapped meadows, almost 3,000 of them. They are sponges. Snowmelt soaks in and leaks out slowly, keeping things green when the hills are brown. Yosemite Valley once had more than 700 acres of meadow. About 300 are left.',
      },
    ],
    tell: {
      hook: 'Without taking a step, you could guess your elevation right now. The plants are telling you.',
      say: 'If you see gray pine, you are low and hot. Black oak and ponderosa: about Valley height. Red fir with bright yellow-green lichen that stops at the winter snow line: around 7,000 feet. When the trees shrink down to your knees, you are near the edge of where trees can live. You can read a mountain like a thermometer.',
      ask: 'Find three different trees or shrubs. Which one looks built for dry heat, and which for heavy snow? What makes you say so?',
      door: 'Many of these plants reach higher or lower than anyone has written down. Your photo, with a location, can be a real scientific record.',
    },
    know: 'The ranges come from about 68,000 herbarium specimens and photo records with good locations. Elevation is read from a terrain model at each point.',
    sure: [
      ['Strong', 'The order of plants up the mountain.'],
      [
        'Limits',
        'Records show where people looked: roads, trails and summer weekends. They do not show how common a plant is, and they should not be used to show change.',
      ],
      ['Published', 'Meadow area and species share come from the National Park Service.'],
    ],
    deep: [
      'The park lists around 1,500 flowering plants.',
      'Meadows with pack-stock corrals above 7,400 feet averaged 7.25 non-native species. Trails averaged 1.6.',
      'Rare plant locations are deliberately left out of this handbook.',
      'In Illilouette Creek, meadow area tripled after 40 years of managed fire opened the forest.',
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
    theme: 'Birds answer fast. When snow, fire or people change, they are the first to vote.',
    s: [
      {
        k: 'birdfind',
        t: 'Where is everybody?',
        b: ['4,830', 'seven-minute listening counts, 2011 to 2024'],
        p: 'Choose a bird. The dots show where trained observers found it, and the profile shows how often at each elevation. Chickadees are everywhere. Others have narrow homes: try Hermit Warbler, then Clark’s Nutcracker.',
      },
      {
        k: 'birdyear',
        t: 'Watch one bird through time',
        b: ['12 to 25%, then 5 to 9%', 'share of counts with a Golden-crowned Kinglet, 2011–21 and 2022–24'],
        p: 'These lines show how often each bird turned up per hundred counts in each year. The kinglet dropped sharply after 2021. Black-backed Woodpecker jumped in 2016, three years after the Rim Fire. One caution: a bird can seem to vanish because of a late spring, a new crew or bad luck.',
      },
      {
        k: 'birdfire',
        t: 'After the burn',
        b: ['Down two-thirds, up nearly four times', 'Hermit Warbler and Lazuli Bunting after fire'],
        p: 'Three separate fires told the same story. Two warblers that live in the green canopy fell by about two-thirds where it burned. Lazuli Buntings, which love open brush, went up nearly fourfold. Fire does not simply hurt or help birds. It changes the guest list.',
      },
      {
        k: 'raven',
        t: 'The bird that was not here',
        b: ['1 raven', 'in all of Grinnell’s fieldwork, 1914 to 1920'],
        p: 'A century ago Joseph Grinnell’s team surveyed this country for years and saw a single raven, a winter wanderer in the foothills. In recent surveys ravens turned up at 44 of 75 sites. No other bird makes the point so plainly: they followed us.',
      },
      {
        k: 'birdnets',
        t: 'Open the nets',
        b: ['2,667 birds', 'caught, looked at and set free in 2025'],
        p: 'Every spring and summer scientists open fine nets in mountain meadows. Take birds out of them, twelve at a time. How many do you need before you know which kind is the most common?',
      },
    ],
    tell: {
      hook: 'Close your eyes for one minute. Hold up a finger for each different bird you hear.',
      say: 'That is how the science is done. People stand still in the same place at sunrise, for seven minutes, and write down everything they hear. They have done it almost five thousand times in this park. And birds turn out to be honest reporters. In years with little snow, they nest earlier. After a fire, one set moves out and another moves in within a season or two.',
      ask: 'How many did we get? Now try again facing the other way. What did we miss the first time?',
      door: 'Grinnell wrote that the value of his notes might not be realized until a century had passed. What will someone wish we had written down today?',
    },
    know: 'Observers from the Sierra Nevada Network return to 1,226 fixed points. At banding stations, birds are caught, ringed and released, which reveals age and nesting success.',
    sure: [
      ['Strong', 'Where common birds live, and the raven’s arrival.'],
      [
        'Probable',
        'Warbler declines after fire: consistent across three fires, but we did not separate mild from severe burns.',
      ],
      [
        'Unsure',
        'The kinglet drop. Surveys agree on 2022 to 2024, but another survey shows an earlier fall and recent public sightings hint at a rebound.',
      ],
      ['Preliminary', 'The fire and kinglet results are this project’s own analysis. Not published.'],
      ['Protected', 'Owls, hawks, falcons and other sensitive birds are left out on purpose.'],
    ],
    deep: [
      'In years with the least snow, birds bred about 18 days earlier than in the snowiest years (Saracco and others 2019).',
      'Nest success rose slightly from 1993 to 2017, at about 0.8% per year.',
      'After big snow winters, 28 of 32 common species above 5,900 feet were counted less often the next summer (this project, preliminary).',
      'Peregrine Falcons had vanished as nesters by the 1970s. In 2026 the park counted 18 nesting pairs.',
      'A long-term study found birds more abundant for decades after low and moderate fire (Ray and others 2025). Our short-term result covers fires that burned hotter.',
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
    theme: 'A century of warming did not push every animal uphill. Each one wrote its own answer.',
    s: [
      {
        k: 'mammap',
        t: 'Every mammal, on the map',
        b: ['87 mammals', 'on one map, counting three that are gone'],
        p: 'Pick an animal. The dots are where people have recorded it, and the color paints every place at the heights where it lives. Protected animals get no dots. Seven animals can also be switched back to the survey of 1914 to 1920, to see what changed.',
      },
      {
        k: 'grinslice',
        t: 'Grinnell’s slice across the Sierra',
        b: ['40 stations', 'from the Central Valley to Mono Lake, 1914 to 1920'],
        p: 'Joseph Grinnell’s team wrote down where each animal lived, and how high. This side view shows the country they worked in, from the edge of the San Joaquin Valley to Mono Lake. Pick an animal to see its heights then, and in the resurvey of 2003 to 2006.',
      },
      {
        k: 'mamcount',
        t: 'The scoreboard',
        b: ['14 of 30', 'species hardly moved'],
        p: 'If warming were the only force, every animal would march uphill. Ten species shrank their range, six spread, and fourteen stayed about the same. The high-country animals lost the most ground. The low-country animals did most of the gaining.',
      },
      {
        k: 'bears',
        t: 'What bears were eating',
        b: ['35% to 13%', 'human food in the diet of bears that used it'],
        p: 'A bear’s hair records its diet. Scientists tested hair from museum skins and from living bears. Human food rose from the open garbage dumps through the campground raids of the 1970s and 80s. Then came steel food lockers and strict rules, and it fell back to where it was in 1915.',
      },
    ],
    tell: {
      hook: 'There is a mouse trap line in this park that took ninety years to finish.',
      say: 'In 1914 a scientist named Joseph Grinnell came here with traps, notebooks and mules. He was not studying change. He was writing things down for people who were not born yet. Ninety years later, that was us. Scientists found his exact camps and set the traps again. The alpine chipmunk had climbed about two thousand feet. But a little shrew had gone the other way, down into the Valley. The mountain does not have one story. It has thirty.',
      ask: 'Choose an animal you have seen today. If this place got warmer, would it move up, move down or stay? What would it need?',
      door: 'Someone in 2114 will want to know what lived here today. What are you going to write down?',
    },
    know: 'Grinnell’s team kept field notes good enough to repeat. The resurvey used statistics that account for animals that were present but not caught.',
    sure: [
      ['Strong', 'The alpine chipmunk’s retreat and the overall mixed pattern.'],
      [
        'Limits',
        'The painted band shows elevation only, not good habitat. Traps differed between the eras, and shrews are hard to tell apart.',
      ],
      ['Probable', 'Warmer nights explain part of the pattern. Changes in plants and fire matter too.'],
      ['Published', 'Moritz and others 2008; bear diets by Hopkins and others 2014.'],
    ],
    deep: [
      'The 2008 study: half of 28 small mammals moved their upper limits up, by about 500 meters on average, as minimum temperature rose about 3 °C.',
      'Bear incidents fell from about 1,600 in 1998, with $660,000 in damage, to 76 in 2015.',
      'A Sierra Nevada red fox was photographed in the park in December 2014, the first confirmed in nearly a century.',
      'Bighorn sheep returned to the middle of the park in March 2015: nine ewes and three rams.',
      'Shadow chipmunk is the quiet worry: common in Grinnell’s notes and almost missing from the resurvey traps.',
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
    theme: 'We filled silent lakes with trout, lost the frogs, and learned how to bring them back.',
    s: [
      {
        k: 'lakes',
        t: 'Who lives in which water',
        b: ['29', 'frogs, toads, salamanders, fish and a turtle'],
        p: 'Pick an animal to see its water. Trout and other common animals get dots where people have recorded them. Protected animals show only as heights and habitat, with no sites. Waterfalls had kept fish out of the high lakes until people stocked more than 33 million. Trout eat tadpoles, and tadpoles up here need several summers to grow up.',
      },
      {
        k: 'frogs',
        t: 'Two stories of one frog',
        b: ['+11% a year', 'frog numbers across the park, 1993 to 2012'],
        p: 'Across the park the frog has been climbing back: about seven times more in twenty years, as fish were removed and some frogs gained resistance to a deadly fungus. But look at this one well-studied meadow. Counts soared, then collapsed during the drought years. Good news across a whole park can hide bad news in one place.',
      },
    ],
    tell: {
      hook: 'For ten thousand years, most of the lakes in this high country had no fish at all.',
      say: 'Waterfalls are a wall if you are a trout. So these lakes belonged to frogs. In 1924 the naturalists Grinnell and Storer wrote that walking the bank of a high pool was “announced by a series of splashes ten to twenty-five feet ahead.” They also wrote that once fish arrive in a lake, the frogs are nearly or quite eliminated. They knew. And we kept stocking for 66 more years: by hand, by mule, then by airplane. The frogs vanished from more than nine-tenths of their old home. Then crews took fish out of some lakes, and the splashes came back.',
      ask: 'Look into the water at the edge. What is moving? What would be missing if a hungry fish lived here?',
      door: 'Most of these lakes will always have fish. How should we choose which ones to give back?',
    },
    know: 'Crews walked the shore of more than 2,000 lakes and ponds and counted frogs, year after year. In one meadow, researchers mark each frog and look for the same ones again.',
    sure: [
      ['Strong', 'Trout and frogs rarely share a lake, and frogs recover when fish are removed.'],
      ['Strong', 'Reintroduction can work. Resistant frogs moved to empty lakes founded new populations.'],
      [
        'Limits',
        'The meadow chart shows captures per survey. The number of surveys fell in later years, so read the direction, not the exact size.',
      ],
      ['Protected', 'Frog locations are not shown.'],
    ],
    deep: [
      'Frogs increased about 11% a year, sevenfold in total, across 7,678 surveys at 2,154 waters (Knapp and others 2016).',
      '24 reintroductions at 12 sites over 17 years. Most established where the frogs had some resistance to chytrid fungus (Knapp and others 2024).',
      'Fish stocking ran from 1877 to 1990. Aircraft joined in 1952.',
      'The 1924 warning, in full: “the advent of fish in a lake sooner or later nearly or quite eliminates the frogs” (Grinnell & Storer).',
      'The meadow population: 72 captures per survey in 2013, and one per survey in 2022. The dataset’s authors use it to test drought and hard winters.',
      'Yosemite toad breeds in shallow snowmelt pools, so it depends on how long meadows stay wet.',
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
    theme: 'People have shaped this place for thousands of years, and the land still shows it.',
    s: [
      {
        k: 'pollen',
        t: 'Fire with a purpose',
        b: ['Centuries', 'of human burning, recorded in mud'],
        p: 'Mud at the bottom of ponds and meadows traps pollen and charcoal in order, year on year. At three sites in the park, the plants that grew are better explained by people burning than by climate alone. The bars show when. Two of the three end around 1850, when Native people were attacked and driven from their homes. The third fades by about 1880. As people were forced off the land, the fires they tended went out.',
      },
      {
        k: 'visits',
        t: 'From thousands to millions',
        b: ['5.0 million', 'visits in 2016, the busiest year'],
        p: 'In 1906 about 5,400 people visited. Follow the line and read history in it: the first cars, the Depression, the Second World War, the 1997 flood, the pandemic. Hover to read any year.',
      },
      {
        k: 'months',
        t: 'The season is stretching',
        b: ['136,000', 'visits in January 2025, twice the January of 1980'],
        p: 'Slide through the years and watch the shape. Summer is still the peak, but the spring and autumn shoulders have filled in. Rangers feel this as the season that no longer ends. So do bears, meadows and roads.',
      },
    ],
    tell: {
      hook: 'When the first tourists arrived, they said this valley looked like a park. They never asked who the gardeners were.',
      say: 'The open meadows and wide-spaced oaks that early visitors admired were not an accident. Native people burned this ground for food, for basket materials, for clear sight and travel. The evidence is in the mud and in the trees, and it is in the knowledge of the people themselves, who are still here. Seven tribes are formally associated with Yosemite today. In December 2025, a new cultural burning program lit its first fire in the park.',
      ask: 'What do you see here that a person may have made? Look at the trees, the openings and the rocks. How could you tell?',
      door: 'The best next step is not another fact from me. It is to hear it from the people whose home this is. Visit the Indian Village of Ahwahnee, and look for programs led by tribal members.',
    },
    know: 'Pollen and charcoal in mud cores are counted under a microscope and compared with what climate alone would predict. Visitor numbers come from the park’s monthly counts.',
    sure: [
      ['Probable', 'Human burning shaped these three sites. The timing carries an error of decades.'],
      ['Limits', 'Mud cannot say who or why. That knowledge belongs to the tribes and should come from them.'],
      ['Limits', 'Visit counts before 1979 come from a compiled public list, and counting methods changed over time.'],
    ],
    deep: [
      'The seven associated tribes: Bishop Paiute Tribe; Bridgeport Indian Colony; Mono Lake Kootzaduka’a Tribe; North Fork Rancheria of Mono Indians of California; Picayune Rancheria of the Chukchansi Indians; Southern Sierra Miwuk Nation (American Indian Council of Mariposa County); Tuolumne Band of Me-Wuk Indians.',
      'Burning signal by site: Woski Pond about 1290 to the 1850s, Wawona Meadow about 1590 to 1850, Swamp Lake about 1300 to 1500 and 1610 to 1880 (Klimaszewski-Patterson 2023).',
      'The December 2025 burn is described on the park’s “Little Fires” page, with the Meh-Su Crew and the Tuolumne Me-Wuk Corps.',
      'Visits passed one million in 1954 and four million in 1996.',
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
    theme: 'Pull on one thread in Yosemite and the whole mountain moves.',
    s: [
      {
        k: 'web',
        t: 'Follow a thread',
        b: ['One warm night', 'can end in a missing frog'],
        p: 'Choose any circle to see what it touches. Solid lines rest on published studies. Dashed lines are this project’s own findings or a reasonable expectation that has not been proven here. Try starting with warm nights and following it to the river, the fire and the frogs.',
      },
      {
        k: 'compare',
        t: 'Compare any two things',
        b: ['You choose', 'yearly records from every subject, side by side'],
        p: 'Pick two records and look for a pattern. Start with snow and the river’s halfway day: that link is real and easy to explain. Then try something silly. If ravens seem to track visitors, ask what else changed in those years. Two lines moving together is a question, not an answer.',
      },
    ],
    tell: {
      hook: 'Name something in Yosemite that you think has nothing to do with snow. I will try to prove you wrong.',
      say: 'Warm nights turn snow to rain. Less snow means the river runs early. A river that runs early is low and warm by August. Meadows dry sooner, and tadpoles that need several summers run out of water. Dry forests burn hotter. After the fire, one set of birds leaves and another arrives. And it all happens on ground carved by ice, in rock that took millions of years to cool.',
      ask: 'Pick one thing you can see from here. What two things does it depend on? What depends on it?',
      door: 'Nobody has finished drawing this map. Where would you add a line?',
    },
    know: 'Each link in the web comes from a page in this handbook. Click a link’s text to see how strong the evidence is.',
    sure: [
      ['Strong', 'Warm nights, snow and river timing; fire and forest; trout and frogs.'],
      [
        'Caution',
        'Things can move together by chance, or because a third thing drives both. The comparison tool shows a match. It never shows a cause.',
      ],
    ],
    deep: [
      'Snow and next summer’s birds: counts fall after big winters at 6,900 to 8,500 feet (this project, preliminary).',
      'Rockfall and visitors looked linked in our data. The link disappeared once each year got its own baseline.',
      'Managed fire in Illilouette Creek changed plants, soil moisture and streamflow together: the best local example of the whole web moving.',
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
    ['nights', 'snow', 1, 'Warmer nights turn some storms from snow to rain and stop snow from refreezing.'],
    ['snow', 'river', 1, 'Less snow, melting sooner, brings the river’s peak forward.'],
    ['snow', 'meadow', 1, 'Snowmelt keeps meadows wet into summer.'],
    [
      'snow',
      'birds',
      0,
      'Birds nest up to 18 days earlier in low-snow years (published). Counts are lower after big-snow winters (this project, preliminary).',
    ],
    [
      'snow',
      'fire',
      0,
      'When snow leaves early, forests have longer to dry. This is well shown across the western US. We have not tested it park-wide.',
    ],
    ['nights', 'ice', 1, 'The glaciers have thinned by 80 to 115 feet since 1933.'],
    ['ice', 'rock', 1, 'Ice carved and polished the granite, and left walls that now shed rock.'],
    [
      'nights',
      'mammals',
      1,
      'Minimum temperature rose about 3 °C while half of 28 small mammals moved their upper limits up.',
    ],
    ['fire', 'forest', 1, 'Frequent fire once kept forests open. Without it they filled with small trees.'],
    ['fire', 'meadow', 1, 'In Illilouette Creek, meadow area tripled after 40 years of managed fire.'],
    ['fire', 'river', 1, 'The same basin sent at least as much water downstream after fire opened its forest.'],
    [
      'fire',
      'birds',
      0,
      'Canopy warblers fall by two-thirds and buntings nearly quadruple (this project, preliminary).',
    ],
    ['fire', 'air', 1, 'Smoke days peak in big fire years.'],
    ['trout', 'frogs', 1, 'Trout eat tadpoles. Only five waters in the park have both.'],
    ['people', 'trout', 1, 'People stocked more than 33 million fish between 1877 and 1990.'],
    ['people', 'frogs', 1, 'Removing fish and returning resistant frogs rebuilds populations.'],
    ['people', 'fire', 1, 'Native people burned for centuries. Later managers put fires out for most of the 1900s.'],
    ['people', 'birds', 1, 'One raven in Grinnell’s surveys. Now they are found at 44 of 75 sites.'],
    [
      'meadow',
      'frogs',
      0,
      'Tadpoles need water that lasts for several summers. One meadow population collapsed during drought years.',
    ],
    ['people', 'mammals', 1, 'Food lockers cut human food in bears’ diets from 35% to 13%.'],
    ['people', 'air', 1, 'Cleaner engines cut bad ozone days from about 57 a year to about 5.'],
    ['forest', 'birds', 1, 'Hermit Warblers need green canopy. Black-backed Woodpeckers need burned trees.'],
    ['rock', 'meadow', 0, 'Glacier-scoured basins in the granite hold the wet ground where meadows form.'],
  ],
};
