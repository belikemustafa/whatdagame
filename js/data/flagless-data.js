/**
 * Flagless — 42 world countries with ultra-clean geometric SVG flags & progressive hints.
 */
(function (global) {
  const H3 = (a, b, c) => `<rect width="90" height="20" fill="${a}"/><rect y="20" width="90" height="20" fill="${b}"/><rect y="40" width="90" height="20" fill="${c}"/>`;
  const V3 = (a, b, c) => `<rect width="30" height="60" fill="${a}"/><rect x="30" width="30" height="60" fill="${b}"/><rect x="60" width="30" height="60" fill="${c}"/>`;
  const H2 = (a, b) => `<rect width="90" height="30" fill="${a}"/><rect y="30" width="90" height="30" fill="${b}"/>`;
  const NORD = (bg, fg, inner) => `<rect width="90" height="60" fill="${bg}"/><rect x="24" width="12" height="60" fill="${fg}"/><rect y="24" width="90" height="12" fill="${fg}"/>${inner ? `<rect x="27" width="6" height="60" fill="${inner}"/><rect y="27" width="90" height="6" fill="${inner}"/>` : ''}`;

  const COUNTRIES = [
    { name: 'Japan', region: 'East Asia', capital: 'Tokyo', pop: '122.5M', svg: '<rect width="90" height="60" fill="#ffffff"/><circle cx="45" cy="30" r="16" fill="#bc002d"/>' },
    { name: 'France', region: 'Western Europe', capital: 'Paris', pop: '66.6M', svg: V3('#002395','#ffffff','#ed2939') },
    { name: 'Italy', region: 'Southern Europe', capital: 'Rome', pop: '58.7M', svg: V3('#009246','#ffffff','#ce2b37') },
    { name: 'Germany', region: 'Central Europe', capital: 'Berlin', pop: '84.2M', svg: H3('#18181b','#dd0000','#ffce00') },
    { name: 'Ireland', region: 'Northern Europe', capital: 'Dublin', pop: '5.4M', svg: V3('#169b62','#ffffff','#ff883e') },
    { name: 'Sweden', region: 'Northern Europe', capital: 'Stockholm', pop: '10.6M', svg: NORD('#006aa7','#fecc00') },
    { name: 'Norway', region: 'Northern Europe', capital: 'Oslo', pop: '5.6M', svg: NORD('#ba0c2f','#ffffff','#00205b') },
    { name: 'Denmark', region: 'Northern Europe', capital: 'Copenhagen', pop: '6.0M', svg: NORD('#c60c30','#ffffff') },
    { name: 'Finland', region: 'Northern Europe', capital: 'Helsinki', pop: '5.6M', svg: NORD('#ffffff','#003580') },
    { name: 'Iceland', region: 'North Atlantic', capital: 'Reykjavik', pop: '400K', svg: NORD('#02529c','#ffffff','#dc1e35') },
    { name: 'Switzerland', region: 'Central Europe', capital: 'Bern', pop: '9.0M', svg: '<rect width="90" height="60" fill="#d52b1e"/><rect x="39" y="13" width="12" height="34" fill="#ffffff"/><rect x="28" y="24" width="34" height="12" fill="#ffffff"/>' },
    { name: 'Netherlands', region: 'Western Europe', capital: 'Amsterdam', pop: '18.1M', svg: H3('#ae1c28','#ffffff','#21468b') },
    { name: 'Belgium', region: 'Western Europe', capital: 'Brussels', pop: '11.8M', svg: V3('#18181b','#fae042','#ed2939') },
    { name: 'Poland', region: 'Central Europe', capital: 'Warsaw', pop: '37.5M', svg: H2('#ffffff','#dc143c') },
    { name: 'Ukraine', region: 'Eastern Europe', capital: 'Kyiv', pop: '37.0M', svg: H2('#0057b7','#ffd700') },
    { name: 'Austria', region: 'Central Europe', capital: 'Vienna', pop: '9.2M', svg: H3('#ed2939','#ffffff','#ed2939') },
    { name: 'Indonesia', region: 'Southeast Asia', capital: 'Jakarta', pop: '287.9M', svg: H2('#ce1126','#ffffff') },
    { name: 'India', region: 'South Asia', capital: 'New Delhi', pop: '1.48B', svg: `${H3('#ff9933','#ffffff','#138808')}<circle cx="45" cy="30" r="7" fill="none" stroke="#000080" stroke-width="2"/><circle cx="45" cy="30" r="2" fill="#000080"/>` },
    { name: 'Brazil', region: 'South America', capital: 'Brasilia', pop: '218M', svg: '<rect width="90" height="60" fill="#009c3b"/><polygon points="45,8 80,30 45,52 10,30" fill="#ffdf00"/><circle cx="45" cy="30" r="12" fill="#002776"/><path d="M34 27 Q45 33 56 29" stroke="#ffffff" stroke-width="2.2" fill="none"/>' },
    { name: 'Canada', region: 'North America', capital: 'Ottawa', pop: '41.6M', svg: '<rect width="22" height="60" fill="#d80621"/><rect x="22" width="46" height="60" fill="#ffffff"/><rect x="68" width="22" height="60" fill="#d80621"/><path d="M45 15 L48 24 L56 23 L51 30 L55 36 L47 35 L47 45 L43 45 L43 35 L35 36 L39 30 L34 23 L42 24 Z" fill="#d80621"/>' },
    { name: 'United States', region: 'North America', capital: 'Washington, D.C.', pop: '349M', svg: '<rect width="90" height="60" fill="#ffffff"/>' + [0,1,2,3,4,5,6].map(i=>`<rect y="${i*9.2}" width="90" height="4.6" fill="#b22234"/>`).join('') + '<rect width="38" height="32" fill="#3c3b6e"/><circle cx="10" cy="9" r="2" fill="#fff"/><circle cx="19" cy="9" r="2" fill="#fff"/><circle cx="28" cy="9" r="2" fill="#fff"/><circle cx="14.5" cy="16" r="2" fill="#fff"/><circle cx="23.5" cy="16" r="2" fill="#fff"/><circle cx="10" cy="23" r="2" fill="#fff"/><circle cx="19" cy="23" r="2" fill="#fff"/><circle cx="28" cy="23" r="2" fill="#fff"/>' },
    { name: 'United Kingdom', region: 'Western Europe', capital: 'London', pop: '69.1M', svg: '<rect width="90" height="60" fill="#012169"/><path d="M0 0 L90 60 M90 0 L0 60" stroke="#ffffff" stroke-width="10"/><path d="M0 0 L90 60 M90 0 L0 60" stroke="#c8102e" stroke-width="4"/><path d="M45 0 V60 M0 30 H90" stroke="#ffffff" stroke-width="16"/><path d="M45 0 V60 M0 30 H90" stroke="#c8102e" stroke-width="9"/>' },
    { name: 'South Korea', region: 'East Asia', capital: 'Seoul', pop: '51.6M', svg: '<rect width="90" height="60" fill="#ffffff"/><path d="M45 16 A14 14 0 0 1 45 44 A7 7 0 0 1 45 30 A7 7 0 0 0 45 16 Z" fill="#cd2e3a"/><path d="M45 44 A14 14 0 0 1 45 16 A7 7 0 0 0 45 30 A7 7 0 0 1 45 44 Z" fill="#0047a0"/><g stroke="#18181b" stroke-width="2.6"><line x1="16" y1="14" x2="26" y2="21"/><line x1="13" y1="18" x2="23" y2="25"/><line x1="64" y1="21" x2="74" y2="14"/><line x1="67" y1="25" x2="77" y2="18"/><line x1="16" y1="46" x2="26" y2="39"/><line x1="64" y1="39" x2="74" y2="46"/></g>' },
    { name: 'China', region: 'East Asia', capital: 'Beijing', pop: '1.41B', svg: '<rect width="90" height="60" fill="#de2910"/><polygon points="18,10 20.5,17.5 28,17.5 22,22 24,29.5 18,25 12,29.5 14,22 8,17.5 15.5,17.5" fill="#ffde00"/><circle cx="33" cy="11" r="2.2" fill="#ffde00"/><circle cx="37" cy="17" r="2.2" fill="#ffde00"/><circle cx="37" cy="24" r="2.2" fill="#ffde00"/><circle cx="33" cy="30" r="2.2" fill="#ffde00"/>' },
    { name: 'Turkey', region: 'Eurasia', capital: 'Ankara', pop: '87.6M', svg: '<rect width="90" height="60" fill="#e30a17"/><circle cx="38" cy="30" r="14" fill="#ffffff"/><circle cx="42" cy="30" r="11.2" fill="#e30a17"/><polygon points="55,30 61,27 59,33 64,37 57,36" fill="#ffffff"/>' },
    { name: 'Greece', region: 'Southern Europe', capital: 'Athens', pop: '10.3M', svg: '<rect width="90" height="60" fill="#0d5eaf"/>' + [1,3,5,7].map(i=>`<rect y="${i*6.67}" width="90" height="6.67" fill="#ffffff"/>`).join('') + '<rect width="34" height="33.3" fill="#0d5eaf"/><rect x="13.5" width="7" height="33.3" fill="#ffffff"/><rect y="13.3" width="34" height="7" fill="#ffffff"/>' },
    { name: 'Spain', region: 'Southern Europe', capital: 'Madrid', pop: '49.1M', svg: '<rect width="90" height="15" fill="#aa151b"/><rect y="15" width="90" height="30" fill="#f1bf00"/><rect y="45" width="90" height="15" fill="#aa151b"/><rect x="20" y="23" width="10" height="14" rx="2" fill="#aa151b"/>' },
    { name: 'Portugal', region: 'Southern Europe', capital: 'Lisbon', pop: '10.6M', svg: '<rect width="36" height="60" fill="#006600"/><rect x="36" width="54" height="60" fill="#ff0000"/><circle cx="36" cy="30" r="10" fill="#ffdf00"/><rect x="32" y="25" width="8" height="10" rx="2" fill="#ff0000"/>' },
    { name: 'Argentina', region: 'South America', capital: 'Buenos Aires', pop: '46.2M', svg: `${H3('#75aadb','#ffffff','#75aadb')}<circle cx="45" cy="30" r="6.5" fill="#f6b40e"/>` },
    { name: 'Mexico', region: 'North America', capital: 'Mexico City', pop: '131M', svg: `${V3('#006847','#ffffff','#ce1126')}<circle cx="45" cy="30" r="7" fill="#8b5a2b"/>` },
    { name: 'Nigeria', region: 'West Africa', capital: 'Abuja', pop: '237M', svg: V3('#008751','#ffffff','#008751') },
    { name: 'Egypt', region: 'North Africa', capital: 'Cairo', pop: '117M', svg: `${H3('#ce1126','#ffffff','#18181b')}<circle cx="45" cy="30" r="5" fill="#c09300"/>` },
    { name: 'South Africa', region: 'Southern Africa', capital: 'Pretoria', pop: '64.0M', svg: '<rect width="90" height="30" fill="#e03c31"/><rect y="30" width="90" height="30" fill="#001489"/><path d="M0 0 L38 30 L0 60" stroke="#ffb81c" stroke-width="10" fill="#18181b"/><path d="M0 0 L42 30 H90 M0 60 L42 30" stroke="#ffffff" stroke-width="14" fill="none"/><path d="M0 0 L42 30 H90 M0 60 L42 30" stroke="#007749" stroke-width="9" fill="none"/>' },
    { name: 'Thailand', region: 'Southeast Asia', capital: 'Bangkok', pop: '71.6M', svg: '<rect width="90" height="10" fill="#a51931"/><rect y="10" width="90" height="10" fill="#ffffff"/><rect y="20" width="90" height="20" fill="#2d2a4a"/><rect y="40" width="90" height="10" fill="#ffffff"/><rect y="50" width="90" height="10" fill="#a51931"/>' },
    { name: 'Vietnam', region: 'Southeast Asia', capital: 'Hanoi', pop: '101M', svg: '<rect width="90" height="60" fill="#da251d"/><polygon points="45,14 49,26 62,26 51.5,33.5 55.5,46 45,38.5 34.5,46 38.5,33.5 28,26 41,26" fill="#ffff00"/>' },
    { name: 'Bangladesh', region: 'South Asia', capital: 'Dhaka', pop: '176M', svg: '<rect width="90" height="60" fill="#006a4e"/><circle cx="41" cy="30" r="15" fill="#f42a41"/>' },
    { name: 'Pakistan', region: 'South Asia', capital: 'Islamabad', pop: '252M', svg: '<rect width="23" height="60" fill="#ffffff"/><rect x="23" width="67" height="60" fill="#01411c"/><circle cx="56" cy="30" r="13" fill="#ffffff"/><circle cx="60" cy="27" r="11" fill="#01411c"/><polygon points="65,20 67,25 72,25 68,28 69,33 65,30 61,33 62,28 58,25 63,25" fill="#ffffff"/>' },
    { name: 'Colombia', region: 'South America', capital: 'Bogota', pop: '53.0M', svg: '<rect width="90" height="30" fill="#fcd116"/><rect y="30" width="90" height="15" fill="#003893"/><rect y="45" width="90" height="15" fill="#ce1126"/>' },
    { name: 'Chile', region: 'South America', capital: 'Santiago', pop: '19.7M', svg: '<rect width="90" height="30" fill="#ffffff"/><rect y="30" width="90" height="30" fill="#d52b1e"/><rect width="30" height="30" fill="#0039a6"/><polygon points="15,7 17.5,14 24,14 19,18 21,24 15,20 9,24 11,18 6,14 12.5,14" fill="#ffffff"/>' },
    { name: 'Jamaica', region: 'Caribbean', capital: 'Kingston', pop: '2.8M', svg: '<rect width="90" height="60" fill="#009b3a"/><polygon points="0,0 45,30 0,60" fill="#18181b"/><polygon points="90,0 45,30 90,60" fill="#18181b"/><path d="M0 0 L90 60 M90 0 L0 60" stroke="#fed100" stroke-width="9"/>' },
    { name: 'Czechia', region: 'Central Europe', capital: 'Prague', pop: '10.9M', svg: '<rect width="90" height="30" fill="#ffffff"/><rect y="30" width="90" height="30" fill="#d7141a"/><polygon points="0,0 45,30 0,60" fill="#11457e"/>' },
    { name: 'Morocco', region: 'North Africa', capital: 'Rabat', pop: '38.1M', svg: '<rect width="90" height="60" fill="#c1272d"/><polygon points="45,16 48.5,26.5 59.5,26.5 50.5,33 54,43.5 45,37 36,43.5 39.5,33 30.5,26.5 41.5,26.5" fill="none" stroke="#006233" stroke-width="2.6"/>' }
  ];

  global.FLAGLESS_DATA = COUNTRIES;
})(window);
