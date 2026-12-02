/**
 * Linkless — 4x4 Word Connections puzzles (12 curated daily boards).
 * Tiers: 0 = Yellow (Straightforward), 1 = Green (Medium), 2 = Blue (Tricky), 3 = Purple (Devious).
 */
(function (global) {
  const PUZZLES = [
    {
      id: 'link-1',
      groups: [
        { tier: 0, title: 'COFFEE DRINKS', words: ['LATTE', 'MOCHA', 'ESPRESSO', 'CORTADO'] },
        { tier: 1, title: 'SOCIAL PLATFORMS', words: ['REDDIT', 'TIKTOK', 'DISCORD', 'BLUESKY'] },
        { tier: 2, title: 'CHESS PIECES', words: ['BISHOP', 'KNIGHT', 'ROOK', 'PAWN'] },
        { tier: 3, title: '___ BOARD', words: ['SKATE', 'KEY', 'SPRING', 'DASH'] }
      ]
    },
    {
      id: 'link-2',
      groups: [
        { tier: 0, title: 'PLANETS', words: ['MERCURY', 'VENUS', 'SATURN', 'NEPTUNE'] },
        { tier: 1, title: 'GEMS & MINERALS', words: ['OPAL', 'TOPAZ', 'GARNET', 'QUARTZ'] },
        { tier: 2, title: 'KEYBOARD SHORTCUT KEYS', words: ['SHIFT', 'OPTION', 'COMMAND', 'ESCAPE'] },
        { tier: 3, title: 'THINGS WITH KEYS', words: ['PIANO', 'FLORIDA', 'MAP', 'LOCK'] }
      ]
    },
    {
      id: 'link-3',
      groups: [
        { tier: 0, title: 'CITRUS FRUITS', words: ['LEMON', 'LIME', 'POMELO', 'YUZU'] },
        { tier: 1, title: 'MUSIC GENRES', words: ['JAZZ', 'REGGAE', 'TECHNO', 'SOUL'] },
        { tier: 2, title: 'WORLD CURRENCIES', words: ['YEN', 'PESO', 'FRANC', 'RUPEE'] },
        { tier: 3, title: 'WORDS AFTER "GOLD"', words: ['RUSH', 'MINE', 'FISH', 'MEDAL'] }
      ]
    },
    {
      id: 'link-4',
      groups: [
        { tier: 0, title: 'PASTA SHAPES', words: ['PENNE', 'FUSILLI', 'RIGATONI', 'ORZO'] },
        { tier: 1, title: 'CLOUD TYPES', words: ['CIRRUS', 'STRATUS', 'CUMULUS', 'NIMBUS'] },
        { tier: 2, title: 'PROGRAMMING LANGUAGES', words: ['RUST', 'SWIFT', 'PYTHON', 'KOTLIN'] },
        { tier: 3, title: 'PALINDROMES', words: ['KAYAK', 'RADAR', 'LEVEL', 'CIVIC'] }
      ]
    },
    {
      id: 'link-5',
      groups: [
        { tier: 0, title: 'CARD SUITS', words: ['HEART', 'SPADE', 'CLUB', 'DIAMOND'] },
        { tier: 1, title: 'OCEAN CREATURES', words: ['ORCA', 'MANTA', 'NARWHAL', 'OTTER'] },
        { tier: 2, title: 'CAMERA BRANDS', words: ['CANON', 'NIKON', 'LEICA', 'FUJI'] },
        { tier: 3, title: '___ LIGHT', words: ['FLASH', 'MOON', 'SPOT', 'TRAFFIC'] }
      ]
    },
    {
      id: 'link-6',
      groups: [
        { tier: 0, title: 'TREES', words: ['CEDAR', 'BIRCH', 'MAPLE', 'WILLOW'] },
        { tier: 1, title: 'GREEK LETTERS', words: ['ALPHA', 'DELTA', 'SIGMA', 'OMEGA'] },
        { tier: 2, title: 'UNITS OF TIME', words: ['EPOCH', 'DECADE', 'FORTNIGHT', 'MINUTE'] },
        { tier: 3, title: 'THINGS THAT CAN BE BROKEN', words: ['RECORD', 'PROMISE', 'ICE', 'NEWS'] }
      ]
    },
    {
      id: 'link-7',
      groups: [
        { tier: 0, title: 'BOARD GAMES', words: ['CATAN', 'CLUE', 'RISK', 'SORRY'] },
        { tier: 1, title: 'WEATHER EVENTS', words: ['SLEET', 'HAIL', 'SQUALL', 'DRIZZLE'] },
        { tier: 2, title: 'PIXAR FILMS', words: ['COCO', 'BRAVE', 'SOUL', 'UP'] },
        { tier: 3, title: '___ RING', words: ['BOXING', 'ONION', 'MOOD', 'EAR'] }
      ]
    },
    {
      id: 'link-8',
      groups: [
        { tier: 0, title: 'SPICES', words: ['CUMIN', 'SAFFRON', 'PAPRIKA', 'CLOVE'] },
        { tier: 1, title: 'STRINGS INSTRUMENTS', words: ['CELLO', 'VIOLA', 'HARP', 'BANJO'] },
        { tier: 2, title: 'ICONIC FONTS', words: ['HELVETICA', 'GARAMOND', 'FUTURA', 'ARIAL'] },
        { tier: 3, title: 'WORDS BEFORE "BOX"', words: ['SAND', 'JUKE', 'SHADOW', 'TOOL'] }
      ]
    },
    {
      id: 'link-9',
      groups: [
        { tier: 0, title: 'OLYMPIC SPORTS', words: ['FENCING', 'ROWING', 'JUDO', 'ARCHERY'] },
        { tier: 1, title: 'JAPANESE FOODS', words: ['RAMEN', 'MOCHI', 'TEMPURA', 'UDON'] },
        { tier: 2, title: 'SHADES OF BLUE', words: ['COBALT', 'CERULEAN', 'NAVY', 'AZURE'] },
        { tier: 3, title: '___ HOUSE', words: ['GREEN', 'POWER', 'LIGHT', 'OPERA'] }
      ]
    },
    {
      id: 'link-10',
      groups: [
        { tier: 0, title: 'DESSERTS', words: ['TIRAMISU', 'GELATO', 'CHURRO', 'ECLAIR'] },
        { tier: 1, title: 'SPACECRAFT & PROBES', words: ['VOYAGER', 'APOLLO', 'CASSINI', 'JUNO'] },
        { tier: 2, title: 'WEB BROWSERS', words: ['CHROME', 'SAFARI', 'FIREFOX', 'ARC'] },
        { tier: 3, title: 'THINGS WITH WINGS', words: ['BUFFALO', 'AIRPLANE', 'DRAGON', 'STAGE'] }
      ]
    },
    {
      id: 'link-11',
      groups: [
        { tier: 0, title: 'CHEESES', words: ['BRIE', 'GOUDA', 'FETA', 'GRUYERE'] },
        { tier: 1, title: 'MOUNTAIN RANGES', words: ['ANDES', 'ALPS', 'ROCKIES', 'URALS'] },
        { tier: 2, title: 'TYPES OF DANCES', words: ['SALSA', 'TANGO', 'WALTZ', 'SAMBA'] },
        { tier: 3, title: 'STARTS OF DAYS (ABBR.)', words: ['SUN', 'MON', 'WED', 'FRI'] }
      ]
    },
    {
      id: 'link-12',
      groups: [
        { tier: 0, title: 'TOOLS', words: ['WRENCH', 'CHISEL', 'PLIERS', 'MALLET'] },
        { tier: 1, title: 'FABRICS', words: ['DENIM', 'LINEN', 'VELVET', 'TWEED'] },
        { tier: 2, title: 'NOBEL CATEGORIES', words: ['PEACE', 'PHYSICS', 'MEDICINE', 'CHEMISTRY'] },
        { tier: 3, title: '___ STAR', words: ['ROCK', 'NORTH', 'FALLING', 'ALL'] }
      ]
    }
  ];

  global.LINKLESS_DATA = PUZZLES;
})(window);
