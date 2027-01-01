// Exact arrival poses checked against the original artwork and shared radius-8 Movement.
// Optional start changes also repair the legacy standalone test; otherwise retain its old legal spawn.
const entries = {
 '01': {arrival:[992,1916,"up"],startDirection:'up'},
 '02': {arrival:[1599,1846,"up"],startDirection:'up'},
 '03': {arrival:[1004,1920,"up"],startDirection:'up',start:[1004,1920]},
 '04': {arrival:[295,1867,"up"],startDirection:'up'},
 '05': {arrival:[385,1688,"up"],startDirection:'up',start:[385,1688]},
 '06': {arrival:[359,1574,"up"],startDirection:'up',start:[359,1574]},
 '07': {arrival:[390,1590,"up"],startDirection:'up',start:[390,1590]},
 '08': {arrival:[296,1774,"up"],startDirection:'up',start:[296,1774]},
 '09': {arrival:[120,1930,"up"],startDirection:'up',start:[120,1930]},
 '10': {arrival:[253,1891,"up"],startDirection:'up'},
 '11': {arrival:[226,1810,"up"],startDirection:'up',start:[226,1810]},
 '12': {arrival:[393,1925,"up"],startDirection:'up'},
 '13': {arrival:[325,1722,"up"],startDirection:'up',start:[325,1722]},
 '14': {arrival:[382,1838,"up"],startDirection:'up',start:[382,1838]},
 '15': {arrival:[318,1837,"up"],startDirection:'up'},
 '16': {arrival:[985,1378,"up"],startDirection:'up'},
 '17': {arrival:[1669,1800,"up"],startDirection:'up'},
 '18': {arrival:[149,1861,"up"],startDirection:'up'},
 '19': {arrival:[829,1945,"up"],startDirection:'up'},
 '20': {arrival:[1018,1955,"up"],startDirection:'up'},
 '21': {arrival:[1520,1951,"up"],startDirection:'up'},
 '22': {arrival:[979,1955,"up"],startDirection:'up'},
 '23': {arrival:[1014,1957,"up"],startDirection:'up'},
 '24': {arrival:[125,1945,"up"],startDirection:'up'},
 '25': {arrival:[709,1949,"up"],startDirection:'up'},
 '26': {arrival:[1674,1780,"up"],startDirection:'up'},
 '27': {arrival:[327,1880,"up"],startDirection:'up'},
 '28': {arrival:[1649,1807,"up"],startDirection:'left'},
 '29': {arrival:[1390,1574,"left"],startDirection:'left'},
 '30': {arrival:[1012,1491,"up"],startDirection:'up'},
 '31': {arrival:[1530,1290,"left"],startDirection:'up'},
 '32': {arrival:[1552,1323,"left"],startDirection:'left'},
 '33': {arrival:[200,1930,"up"],startDirection:'up',start:[200,1930]},
 '34': {arrival:[1591,1938,"up"],startDirection:'up',start:[1591,1938]},
 '35': {arrival:[803,1937,"up"],startDirection:'up'},
 '36': {arrival:[1893,1929,"up"],startDirection:'up'},
 '37': {arrival:[1690,1830,"up"],startDirection:'up'},
 '38': {arrival:[1815,1899,"up"],startDirection:'up',start:[1815,1899]},
 '39': {arrival:[151,1979,"up"],startDirection:'up'},
 '40': {arrival:[137,1957,"up"],startDirection:'up'},
};

export function applyAcademyEntrancePose(map){
 const e=entries[map.academy];
 if(!e)throw Error('Missing reviewed academy entrance '+map.id);
 const [x,y,direction]=e.arrival;
 return {...map,...(e.start?{start:{x:e.start[0],y:e.start[1]}}:{}),
  startDirection:e.startDirection,
  arrival:Object.freeze({x,y,direction})};
}
