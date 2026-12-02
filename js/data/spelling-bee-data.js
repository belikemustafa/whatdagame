/**
 * Curated Spelling Bee honeycomb puzzles (14 verified hives).
 * Every puzzle has 1 required center letter, 6 outer letters, and verified everyday pangrams.
 */
(function (global) {
  const PUZZLES = [
    {
      id: 'bee-1', center: 'A', outer: ['C', 'E', 'L', 'N', 'P', 'T'],
      words: 'ACNE ALAE ALATE ANNA ANNAL ANTE CALL CALLA CANAL CANE CANNA CANT CAPE CAPLET CELLA CLAN CLAP CLEAN CLEAT ELAN ELATE ENACT LACE LACTATE LANCE LANCET LANE LATE LEAN LEANT LEAP LEAPT NAPE NATAL NEAP NEAT PACE PACT PAEAN PALACE PALATE PALE PALL PANE PANEL PANT PAPA PAPAL PATE PATEN PATENT PEAL PEAN PEAT PECAN PENAL PETAL PLACATE PLACE PLACENTA PLACENTAE PLAN PLANE PLANET PLANT PLATE PLATEN PLEA PLEAT TALC TALE TALL TAPA TAPE TEAL TEAT'.split(' ')
    },
    {
      id: 'bee-2', center: 'O', outer: ['B', 'E', 'L', 'R', 'S', 'T'],
      words: 'BLOB BLOBS BLOT BLOTS BOER BOERS BOLE BOLES BOLL BOLLS BOLSTER BOLSTERS BOLT BOLTER BOLTERS BOLTS BOOT BOOTS BORE BORER BORES BOSS BOSSES BOTS BROS EROSE LOBE LOBES LOBS LOBSTER LOBSTERS LOOSE LOOSER LOOT LOOTER LOOTERS LOOTS LORE LOSE LOSER LOSERS LOSES LOSS LOSSES LOST LOTS OBOE OBOES ORBS ORES ORLE REBOOT REBOOTS RETOOL RETOOLS ROBE ROBES ROBOT ROBOTS ROBS ROES ROLE ROLES ROLL ROLLER ROLLERS ROLLS ROOST ROOSTER ROOSTERS ROOSTS ROOT ROOTS ROSE ROSES ROSTER ROSTERS ROTE ROTES ROTO ROTOR ROTORS ROTS SLOB SLOBS SLOE SLOES SLOT SLOTS SOBER SOBERER SOBERS SOBS SOLE SOLES SOLO SOLOS SOOT SORB SORBS SORE SOREL SORER SORES SORT SORTER SORTERS SORTS SOTS STOLE STOOL STOOLS STORE STORES TOLE TOLL TOLLS TOOL TOOLS TOOT TOOTS TORE TORO TORS TORSO TORT TORTE TORTES TORTS TOSS TOSSES TOTE TOTES TOTS TROT TROTS'.split(' ')
    },
    {
      id: 'bee-3', center: 'R', outer: ['A', 'D', 'E', 'G', 'N', 'T'],
      words: 'AGER ANGER ANGERED ARDENT AREA ARENA ARETE ARRANGE ARRANGED DARE DARED DARN DARNED DART DARTED DARTER DEAR DEER DETER DRAG DRAT DREG EARN EARNED EARNER EATER ENTER ENTERED ERRAND ERRANT GANDER GARAGE GARDEN GARDENED GARDENER GARNER GARNERED GARNET GARTER GEAR GEARED GENDER GENDERED GENERA GENERATE GENERATED GRADE GRADED GRADER GRAN GRAND GRANDER GRANGE GRANT GRANTED GRANTEE GRANTER GRATE GRATED GRATER GREAT GREATER GREED GREEN GREENER GREET GREETED GREETER GRENADE NEAR NEARED NEARER NERD RADAR RAGE RAGED RAGGED RANG RANGE RANGED RANGER RANT RANTED RANTER RARE RARER RATE RATED RATER READ READER REAR REARED REED REGARD REGARDED REGENT REGRET REND RENDER RENDERED RENEGE RENEGED RENT RENTED RENTER REREAD RETARD RETREAD TARE TARN TART TARTAN TARTAR TARTER TEAR TENDER TENDERED TERRANE TERRE TRADE TRADED TRADER TREAD TREAT TREATED TREE TREED TREND TRENDED'.split(' ')
    },
    {
      id: 'bee-4', center: 'I', outer: ['C', 'G', 'H', 'L', 'N', 'T'],
      words: 'CHIC CHICHI CHILI CHILL CHILLING CHIN CHING CHINNING CHIT CHITIN CHITLING CILIA CLINIC CLING CLINGING CLINT GLINT GLINTING GLITCH GLITCHING HIGH HILI HILL HILLING HILT HINT HINTING HITCH HITCHING ICING INCH INCHING INNING ITCH ITCHING LICH LICIT LIGHT LIGHTING LIGHTNING LILT LILTING LINING LINT LITCHI NIGH NIGHT NIGHTING NILL NILLING THIN THING THINNING TICH TIGHT TIGHTING TILL TILLING TILT TILTING TING TINGING TINING TINNING TINT TINTING TITI TITLING'.split(' ')
    },
    {
      id: 'bee-5', center: 'M', outer: ['A', 'C', 'E', 'H', 'I', 'N'],
      words: 'ACME AHEM AMEN AMICE AMIE AMINE ANEMIA ANEMIC CAME CAMI CHIME CINEMA EMCEE EMIC ENEMA HEME HEMIC IMAM MACE MACHINE MACHINEMA MAIM MAIN MAMA MAMMA MANE MANIA MANIAC MANIC MEAN MEANIE MECCA MECHANIC MEME MENACE MICE MIEN MIME MIMIC MINCE MINE MINI MINIM MINIMA NAME NEEM NEMA'.split(' ')
    },
    {
      id: 'bee-6', center: 'U', outer: ['D', 'E', 'H', 'N', 'R', 'T'],
      words: 'DUDE DUET DUNE DUNT DURE ENDURE ENDURED ENURE ENURED HUNDRED HUNDREDTH HUNT HUNTED HUNTER HURT NEUTER NEUTERED NUDE NUDER RETURN RETURNED RETURNER RUDE RUDER RUED RUNE RUNT RUTH THUD THUNDER THUNDERED THUNDERER TRUE TRUED TRUER TRUTH TUNE TUNED TUNER TURN TURNED TURNER TURRET TURRETED TUTU UDDER UNDER UNDUE UNHURT UNNEEDED UNTRUE UNTUNE UNTUNED UNTURNED UTTER UTTERED UTTERER'.split(' ')
    },
    {
      id: 'bee-7', center: 'E', outer: ['A', 'B', 'D', 'L', 'O', 'R'],
      words: 'ABED ABLE ABLER ABODE ADOBE ADORE ADORED ADORER ADORABLE ALDER ALOE AREA AREOLA BABBLE BABBLED BABE BADE BALE BALED BALER BARE BARED BARER BARREL BARRELED BEAD BEADED BEAR BEARABLE BEARD BEARDED BEARER BEER BELLE BLED BLEED BLEEDER BOARDED BOARDER BODE BODED BOLDER BOLE BORE BORED BORER BREAD BRED BREED BREEDER DABBLE DABBLED DALE DARE DARED DARER DEAD DEAL DEALER DEAR DEARER DEBAR DEED DEEDED DEER DOLE DOLED DREAD DREADED EARL EBBED ELDER ERODE ERODED LABEL LABELED LABELER LADE LADED LADLE LADLED LEAD LEADED LEADER LEER LEERED LOBE LOBED LODE LORE OBOE OLDER OLEO ORDEAL READ READABLE READER REAL REALER REAR REARED REBEL REBELLED REDEAL REDO REED REEL REELED REELER RELOAD RELOADED ROBE ROBED RODE RODEO ROLE'.split(' ')
    },
    {
      id: 'bee-8', center: 'T', outer: ['A', 'E', 'H', 'R', 'S', 'W'],
      words: 'ARREST ARRESTEE ARTS ATTEST ATTESTS EAST EATER EATERS EATS ESTATE ESTATES HATE HATER HATERS HATES HATH HATS HEART HEARTH HEARTHS HEARTS HEAT HEATER HEATERS HEATS RATE RATER RATERS RATES RATH RATS REHEAT REHEATS REST RESTART RESTARTS RESTS RETE RETEST RETESTS RETREAT RETREATS SATE SATES SEAT SEATER SEATERS SEATS SETA SETAE SETS SHAT SHATTER SHATTERS SHEET SHEETS STAR STARE STARER STARERS STARES STARS START STARTER STARTERS STARTS STAT STATE STATER STATES STATS STEW STEWS STRAW STRAWS STREET STREETS STRESS STREW STREWS SWAT SWATH SWATHE SWATHES SWATHS SWATS SWEAT SWEATER SWEATERS SWEATS SWEET SWEETS TARE TARES TARS TART TARTAR TARTARS TARTER TARTS TASTE TASTER TASTERS TASTES TATER TATERS TATS TATTER TATTERS TAUT TAWS TEAR TEARS TEAS TEASE TEASER TEASERS TEASES TEAT TEATS TEETH TEETHE TEETHES TEST TESTA TESTAE TESTEE TESTER TESTERS TESTS TETHER TETHERS TETRA TETRAS THAT THAW THAWS THEATER THEATERS THEATRE THEATRES THEE THERE THESE THETA THETAS THEWS THREE THREES THREW THWART THWARTS TRASH TREAT TREATER TREATERS TREATS TREE TREES TRESS TSAR TSARS TWAS TWEET TWEETER TWEETERS TWEETS WART WARTS WASTE WASTER WASTERS WASTES WATER WATERS WATT WATTS WEATHER WEATHERS WEET WEST WETS WHAT WHEAT WHET WHETS WRATH WRATHS WREST WRESTS WREATH WREATHE WREATHES WREATHS'.split(' ')
    },
    {
      id: 'bee-9', center: 'I', outer: ['A', 'C', 'N', 'O', 'P', 'T'],
      words: 'ACTION ANION ANTIC ATTIC CATION CAPTION COITION CONIC ICON INCA INTO IONIC NATION NOTION ONION OPTIC OPTION PAIN PAINT PANIC PATINA PATIO PIANO PICNIC PINT PION PITA POINT POTION TACTIC TINT TITAN TITANIC TONIC TOPIC'.split(' ')
    },
    {
      id: 'bee-10', center: 'G', outer: ['A', 'E', 'I', 'L', 'N', 'S'],
      words: 'AGING ALIGN ALIGNS ANGEL ANGELS ANGLE ANGLES ANGLING EAGING EASEL EASING GAGA GAGE GAGES GAIN GAINS GALE GALES GALL GALLS GANG GANGS GEESE GELS GENE GENES GENIE GENIES GIGGLE GIGGLES GILL GILLS GLANS GLASS GLEAN GLEANING GLEANINGS GLEANS GLEN GLENS LAGGING LEASING LEASINGS LEGAL LEGALS LEGGING LEGGINGS LING LINGS NAGGING SAGA SAGAS SAGE SAGES SAGGING SANG SEALING SEALINGS SIGN SIGNAL SIGNALING SIGNALS SIGNAGE SIGNING SIGNS SING SINGE SINGES SINGING SINGLE SINGLES SINGS SLAG SLANG SLING SLINGS SNAG SNAGS'.split(' ')
    },
    {
      id: 'bee-11', center: 'L', outer: ['A', 'C', 'E', 'I', 'M', 'S'],
      words: 'AISLE AISLES ALAS ALMS CALL CALLS CALM CALMS CAMEL CAMELIA CAMELIAS CAMELS CELL CELLS CLAIM CLAIMS CLAM CLAMS CLASS CLIME CLIMES EMAIL EMAILS ELMS ISLE ISLES LACE LACES LAMA LAMAS LAME LAMES LASS LILAC LILACS LIMA LIMAS LIME LIMES LLAMA LLAMAS MAIL MAILS MALE MALES MALICE MALICES MALL MALLS MEAL MEALS MESCAL MILE MILES MILL MILLS SAIL SAILS SALAMI SALE SALES SCALE SCALES SEAL SEALS SILICA SIMILE SIMILES SLAM SLAMS SLICE SLICES SLIM SLIME SLIMES SLIMS SMALL SMILE SMILES'.split(' ')
    },
    {
      id: 'bee-12', center: 'P', outer: ['A', 'E', 'L', 'N', 'R', 'S'],
      words: 'ALPINE APEX APES APSE APSES LAPS LAPSE LAPSES LEAP LEAPS NAPE NAPES NAPS NEAP NEAPS PALE PALER PALES PALL PALLS PALS PANE PANEL PANELS PANES PANS PAPA PAPAS PAPER PAPERS PARE PARER PARES PARS PARSE PARSES PASS PASSER PEAL PEALS PEAR PEARL PEARLS PEARS PEAS PEEN PEENS PEER PEERS PENAL PENS PEPPER PEPPERS PERK PLAN PLANE PLANER PLANERS PLANES PLANNER PLANNERS PLANS PLEA PLEAS PLEASE PLEASES PREEN PREENS PREP PREPS PRESS RASP RASPS REAP REAPER REAPERS REAPS RELAPSE RELAPSES REPASS REPEAL REPEALS REPLAN REPLANS SEPAL SEPALS SLAP SLAPS SLEEP SLEEPER SLEEPERS SLEEPS SNAP SNAPPER SNAPPERS SNAPS SPAN SPANS SPARE SPARER SPARES SPARS SPARSE SPARSER SPEAR SPEARS SPREE SPREES'.split(' ')
    },
    {
      id: 'bee-13', center: 'D', outer: ['A', 'E', 'G', 'N', 'R', 'S'],
      words: 'AGED AGENDA AGENDAS AGER DANDER DANGER DANGERS DARE DARED DARES DARN DARNED DARNS DEAD DEAN DEANS DEAR DEARS DEED DEEDED DEEDS DEER DENSE DENSER DRAG DRAGS DREAD DREADED DREADS DREG DREGS EDGE EDGED EDGES ENDANGER ENDANGERED ENDANGERS ENDED ENDER GANDER GANDERS GARDEN GARDENED GARDENER GARDENERS GARDENS GRADE GRADED GRADER GRADERS GRADES GRAND GRANDER GRANDS NEED NEEDED NEEDS NERD NERDS RADAR RAGE RAGED RANGED READ READER READERS READS REED REEDS REGARD REGARDED REGARDS REND RENDER RENDERED RENDERS RENDS SADDER SAND SANDED SANDER SANDERS SANDS SEDAN SEDANS SEED SEEDED SEEDS SEND SENDER SENDERS SENDS SNARED'.split(' ')
    },
    {
      id: 'bee-14', center: 'K', outer: ['A', 'B', 'C', 'E', 'L', 'S'],
      words: 'BACK BACKLESS BACKS BAKE BAKES BALK BALKS BASK BASKS BEAK BEAKS BLACK BLACKS CAKE CAKES CASK CASKS CLACK CLACKS KALE KEEL KEELS LACK LACKS LAKE LAKES LEAK LEAKS LEEK LEEKS SACK SACKABLE SACKS SAKE SAKES SEEK SEEKS SLACK SLACKS SLEEK'.split(' ')
    }
  ];

  const SANITIZED = PUZZLES.map((p) => {
    const allowed = new Set([p.center, ...p.outer]);
    const valid = Array.from(
      new Set(
        p.words
          .map((w) => w.toUpperCase().trim())
          .filter((w) => w.length >= 4 && w.includes(p.center) && [...w].every((ch) => allowed.has(ch)))
      )
    ).sort();
    const pangrams = valid.filter((w) => new Set(w.split('')).size === 7);
    const maxScore = valid.reduce((acc, w) => acc + (w.length === 4 ? 1 : w.length) + (new Set(w).size === 7 ? 7 : 0), 0);
    return { id: p.id, center: p.center, outer: p.outer, words: valid, wordSet: new Set(valid), pangrams, maxScore };
  });

  // 5 progressive difficulty tiers for Audio Spelling Bee (matching the 5-round listen & spell mode)
  const AUDIO_TIERS = [
    // Tier 1 — Warmup
    [
      { word: 'APPLE', phonetic: 'AP-uhl', def: 'A crisp round fruit grown on orchard trees.', sent: 'She sliced a fresh _____ for her morning snack.' },
      { word: 'RIVER', phonetic: 'RIV-er', def: 'A large natural stream of flowing fresh water.', sent: 'Kayakers paddled smoothly down the winding _____.' },
      { word: 'CLOUD', phonetic: 'KLOWD', def: 'A visible mass of tiny water droplets floating in the sky.', sent: 'A silver _____ drifted quietly across the sun.' },
      { word: 'PIANO', phonetic: 'pee-AN-oh', def: 'A large keyboard musical instrument with hammers and strings.', sent: 'Soft jazz melodies echoed from the grand _____.' },
      { word: 'BREAD', phonetic: 'BRED', def: 'A baked staple food made from flour and water.', sent: 'Warm sourdough _____ filled the kitchen with aroma.' },
      { word: 'OCEAN', phonetic: 'OH-shuhn', def: 'A vast continuous body of saltwater covering most of Earth.', sent: 'Waves rolled steadily across the Pacific _____.' },
      { word: 'TIGER', phonetic: 'TY-ger', def: 'A powerful striped big cat native to Asia.', sent: 'The Bengal _____ moved silently through tall grass.' },
      { word: 'LEMON', phonetic: 'LEM-uhn', def: 'A bright yellow citrus fruit with tangy juice.', sent: 'Add a squeeze of _____ to brighten the tea.' }
    ],
    // Tier 2 — Tricky everyday spellings
    [
      { word: 'RHYTHM', phonetic: 'RITH-uhm', def: 'A strong, regular repeated pattern of movement or sound.', sent: 'The drummer locked into a hypnotic _____.' },
      { word: 'ISLAND', phonetic: 'EYE-luhnd', def: 'A tract of land completely surrounded by water.', sent: 'Ferries cross to the quiet volcanic _____ every hour.' },
      { word: 'RECEIPT', phonetic: 'ri-SEET', def: 'A printed or digital record confirming a purchase.', sent: 'Keep your _____ in case you want to exchange the jacket.' },
      { word: 'COMPASS', phonetic: 'KUM-puhs', def: 'A navigation instrument showing magnetic north.', sent: 'Hikers checked the _____ before crossing the ridge.' },
      { word: 'JOURNAL', phonetic: 'JUR-nuhl', def: 'A daily written record of thoughts, travel, or news.', sent: 'He sketched mountain peaks inside his leather _____.' },
      { word: 'LANTERN', phonetic: 'LAN-tern', def: 'A portable lamp enclosed in glass or metal.', sent: 'A warm brass _____ lit the campsite after dusk.' },
      { word: 'WHISTLE', phonetic: 'WIS-uhl', def: 'A clear high-pitched sound made through pursed lips or a small tube.', sent: 'The referee blew the _____ to start overtime.' },
      { word: 'AUTUMN', phonetic: 'AW-tuhm', def: 'The cool season between summer and winter when leaves fall.', sent: 'Crisp _____ air turned the maple trees crimson.' }
    ],
    // Tier 3 — Intermediate challenge
    [
      { word: 'CALENDAR', phonetic: 'KAL-uhn-der', def: 'A chart organizing the days, weeks, and months of a year.', sent: 'She circled the launch date on her wall _____.' },
      { word: 'DEFINITE', phonetic: 'DEF-uh-nit', def: 'Clearly stated, certain, and free from doubt.', sent: 'We finally have a _____ answer from the committee.' },
      { word: 'SEPARATE', phonetic: 'SEP-uh-rit', def: 'Set apart or distinct from another thing.', sent: 'Store the spices in _____ airtight glass jars.' },
      { word: 'SCISSORS', phonetic: 'SIZ-erz', def: 'A handheld cutting tool with two pivoted blades.', sent: 'Use sharp _____ to trim the origami border cleanly.' },
      { word: 'SYMPHONY', phonetic: 'SIM-fuh-nee', def: 'An elaborate musical composition for a full orchestra.', sent: 'The strings opened the _____ with a hushed chord.' },
      { word: 'TREASURE', phonetic: 'TREZH-er', def: 'A quantity of precious objects or something deeply valued.', sent: 'Divers discovered a sunken _____ off the coast.' },
      { word: 'HORIZON', phonetic: 'huh-RY-zuhn', def: 'The apparent line where the earth or sea meets the sky.', sent: 'Amber twilight glowed along the western _____.' },
      { word: 'NEIGHBOR', phonetic: 'NAY-ber', def: 'A person living next door or very close by.', sent: 'Our friendly _____ shared freshly picked figs.' }
    ],
    // Tier 4 — Hard spelling bee favorites
    [
      { word: 'LABYRINTH', phonetic: 'LAB-uh-rinth', def: 'An intricate network of winding paths and passages.', sent: 'Tourists wandered happily through the sunlit stone _____.' },
      { word: 'SILHOUETTE', phonetic: 'sil-oo-ET', def: 'The dark outline of a figure seen against a brighter backdrop.', sent: 'Pine trees formed a crisp _____ against the sunset.' },
      { word: 'PNEUMONIA', phonetic: 'noo-MOHN-yuh', def: 'An inflammatory lung infection affecting the air sacs.', sent: 'Modern antibiotics revolutionized the treatment of _____.' },
      { word: 'MILLENNIUM', phonetic: 'mi-LEN-ee-uhm', def: 'A period spanning one thousand years.', sent: 'Fireworks welcomed the dawn of a new _____.' },
      { word: 'CHAUFFEUR', phonetic: 'SHOH-fer', def: 'A person employed to drive a private motor car.', sent: 'The _____ waited neatly beside the hotel entrance.' },
      { word: 'GUARANTEE', phonetic: 'gair-uhn-TEE', def: 'A formal assurance that certain conditions will be fulfilled.', sent: 'Every handcrafted watch carries a ten-year _____.' },
      { word: 'CONSCIENCE', phonetic: 'KON-shuhns', def: 'An inner sense guiding right and wrong conduct.', sent: 'His _____ urged him to return the lost wallet.' },
      { word: 'RENAISSANCE', phonetic: 'REN-uh-sahns', def: 'A vibrant revival of art, architecture, and learning.', sent: 'Florence became the beating heart of the Italian _____.' }
    ],
    // Tier 5 — Champion round
    [
      { word: 'EPHEMERAL', phonetic: 'ih-FEM-er-uhl', def: 'Lasting for only a brief, fleeting span of time.', sent: 'Cherry blossoms are celebrated for their _____ beauty.' },
      { word: 'ACQUIESCE', phonetic: 'ak-wee-ES', def: 'To accept something reluctantly without protest.', sent: 'After hearing the evidence, the panel chose to _____.' },
      { word: 'BUREAUCRACY', phonetic: 'byoo-ROK-ruh-see', def: 'A system of administration structured around formal rules and officials.', sent: 'Digital forms cut months of paperwork out of the _____.' },
      { word: 'ONOMATOPOEIA', phonetic: 'on-uh-mat-uh-PEE-uh', def: 'A word that phonetically imitates the sound it describes.', sent: 'Words like buzz and sizzle are classic examples of _____.' },
      { word: 'CHRYSLER', phonetic: 'KRYS-ler', def: 'Wait — replaced below', sent: '' },
      { word: 'KALEIDOSCOPE', phonetic: 'kuh-LY-duh-skohp', def: 'An optical tube displaying shifting symmetrical color patterns.', sent: 'Stained glass cast a _____ of color across the floor.' },
      { word: 'PHARAOH', phonetic: 'FAIR-oh', def: 'A sovereign ruler of ancient Egypt.', sent: 'Hieroglyphs chronicled the reign of the young _____.' },
      { word: 'SURVEILLANCE', phonetic: 'ser-VAY-luhns', def: 'Close, continuous observation of a person or place.', sent: 'Satellites provide environmental _____ over rainforests.' },
      { word: 'CONNOISSEUR', phonetic: 'kon-uh-SUR', def: 'An expert judge in matters of fine taste or craft.', sent: 'A true tea _____ can recognize harvest regions by aroma.' }
    ].filter((x) => x.sent)
  ];

  global.SPELLING_BEE_DATA = SANITIZED;
  global.SPELLING_BEE_AUDIO = AUDIO_TIERS;
})(window);
