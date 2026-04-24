// Top cities by state — real lat/lng coords. 3-5 cities per state (50 states + DC).
// Populations ~ 2023 Census estimates.

export interface City {
  id: string;          // unique: STATE-slug
  name: string;
  state: string;       // USPS
  population: number;
  lat: number;
  lng: number;
  isCapital?: boolean;
  buildSlots: number;  // derived from pop
}

function slots(pop: number): number {
  if (pop >= 1_000_000) return 5;
  if (pop >= 500_000) return 4;
  if (pop >= 100_000) return 3;
  return 2;
}

type Raw = [name: string, state: string, pop: number, lat: number, lng: number, cap?: boolean];

const RAW: Raw[] = [
  // AL
  ["Birmingham", "AL", 196644, 33.5186, -86.8104],
  ["Huntsville", "AL", 225564, 34.7304, -86.5861],
  ["Montgomery", "AL", 198525, 32.3792, -86.3077, true],
  ["Mobile", "AL", 184952, 30.6954, -88.0399],
  ["Tuscaloosa", "AL", 111338, 33.2098, -87.5692],

  // AK
  ["Anchorage", "AK", 291247, 61.2181, -149.9003],
  ["Fairbanks", "AK", 32515, 64.8378, -147.7164],
  ["Juneau", "AK", 31969, 58.3019, -134.4197, true],

  // AZ
  ["Phoenix", "AZ", 1650070, 33.4484, -112.0740, true],
  ["Tucson", "AZ", 547239, 32.2226, -110.9747],
  ["Mesa", "AZ", 511648, 33.4152, -111.8315],
  ["Chandler", "AZ", 280167, 33.3062, -111.8413],
  ["Gilbert", "AZ", 275411, 33.3528, -111.7890],

  // AR
  ["Little Rock", "AR", 201998, 34.7465, -92.2896, true],
  ["Fort Smith", "AR", 89550, 35.3859, -94.3985],
  ["Fayetteville", "AR", 95230, 36.0822, -94.1719],
  ["Springdale", "AR", 87325, 36.1867, -94.1288],
  ["Jonesboro", "AR", 80389, 35.8423, -90.7043],

  // CA
  ["Los Angeles", "CA", 3820914, 34.0522, -118.2437],
  ["San Diego", "CA", 1388320, 32.7157, -117.1611],
  ["San Jose", "CA", 969655, 37.3382, -121.8863],
  ["San Francisco", "CA", 808437, 37.7749, -122.4194],
  ["Sacramento", "CA", 525041, 38.5816, -121.4944, true],

  // CO
  ["Denver", "CO", 716577, 39.7392, -104.9903, true],
  ["Colorado Springs", "CO", 486248, 38.8339, -104.8214],
  ["Aurora", "CO", 386261, 39.7294, -104.8319],
  ["Fort Collins", "CO", 170376, 40.5853, -105.0844],
  ["Lakewood", "CO", 156798, 39.7047, -105.0814],

  // CT
  ["Bridgeport", "CT", 148654, 41.1865, -73.1952],
  ["New Haven", "CT", 135081, 41.3083, -72.9279],
  ["Stamford", "CT", 136309, 41.0534, -73.5387],
  ["Hartford", "CT", 121054, 41.7658, -72.6734, true],
  ["Waterbury", "CT", 114403, 41.5582, -73.0515],

  // DE
  ["Wilmington", "DE", 70851, 39.7391, -75.5398],
  ["Dover", "DE", 39403, 39.1582, -75.5244, true],
  ["Newark", "DE", 31454, 39.6837, -75.7497],

  // DC
  ["Washington", "DC", 671803, 38.9072, -77.0369, true],

  // FL
  ["Jacksonville", "FL", 985843, 30.3322, -81.6557],
  ["Miami", "FL", 455924, 25.7617, -80.1918],
  ["Tampa", "FL", 403364, 27.9506, -82.4572],
  ["Orlando", "FL", 320742, 28.5383, -81.3792],
  ["Tallahassee", "FL", 201731, 30.4383, -84.2807, true],

  // GA
  ["Atlanta", "GA", 510823, 33.7490, -84.3880, true],
  ["Augusta", "GA", 201554, 33.4735, -82.0105],
  ["Columbus", "GA", 202319, 32.4610, -84.9877],
  ["Macon", "GA", 157346, 32.8407, -83.6324],
  ["Savannah", "GA", 147780, 32.0809, -81.0912],

  // HI
  ["Honolulu", "HI", 350964, 21.3069, -157.8583, true],
  ["Hilo", "HI", 44186, 19.7297, -155.0900],
  ["Kailua", "HI", 38635, 21.4022, -157.7394],

  // ID
  ["Boise", "ID", 237446, 43.6150, -116.2023, true],
  ["Meridian", "ID", 134094, 43.6121, -116.3915],
  ["Nampa", "ID", 106410, 43.5407, -116.5635],
  ["Idaho Falls", "ID", 67067, 43.4917, -112.0339],

  // IL
  ["Chicago", "IL", 2664452, 41.8781, -87.6298],
  ["Aurora", "IL", 178353, 41.7606, -88.3201],
  ["Joliet", "IL", 150362, 41.5250, -88.0817],
  ["Naperville", "IL", 150245, 41.7508, -88.1535],
  ["Springfield", "IL", 114394, 39.7817, -89.6501, true],

  // IN
  ["Indianapolis", "IN", 880621, 39.7684, -86.1581, true],
  ["Fort Wayne", "IN", 270402, 41.0793, -85.1394],
  ["Evansville", "IN", 116486, 37.9716, -87.5711],
  ["South Bend", "IN", 103453, 41.6764, -86.2520],
  ["Carmel", "IN", 102910, 39.9784, -86.1180],

  // IA
  ["Des Moines", "IA", 212031, 41.5868, -93.6250, true],
  ["Cedar Rapids", "IA", 136467, 41.9779, -91.6656],
  ["Davenport", "IA", 101724, 41.5236, -90.5776],
  ["Sioux City", "IA", 85797, 42.4999, -96.4003],
  ["Iowa City", "IA", 75130, 41.6611, -91.5302],

  // KS
  ["Wichita", "KS", 397532, 37.6872, -97.3301],
  ["Overland Park", "KS", 197238, 38.9822, -94.6708],
  ["Kansas City", "KS", 156607, 39.1142, -94.6275],
  ["Olathe", "KS", 143014, 38.8814, -94.8191],
  ["Topeka", "KS", 126587, 39.0473, -95.6752, true],

  // KY
  ["Louisville", "KY", 633045, 38.2527, -85.7585],
  ["Lexington", "KY", 322570, 38.0406, -84.5037],
  ["Bowling Green", "KY", 74015, 36.9685, -86.4808],
  ["Owensboro", "KY", 60437, 37.7742, -87.1133],
  ["Frankfort", "KY", 28602, 38.2009, -84.8733, true],

  // LA
  ["New Orleans", "LA", 369749, 29.9511, -90.0715],
  ["Baton Rouge", "LA", 221453, 30.4515, -91.1871, true],
  ["Shreveport", "LA", 180481, 32.5252, -93.7502],
  ["Lafayette", "LA", 121129, 30.2241, -92.0198],
  ["Lake Charles", "LA", 80942, 30.2266, -93.2174],

  // ME
  ["Portland", "ME", 68408, 43.6591, -70.2568],
  ["Lewiston", "ME", 37121, 44.1004, -70.2148],
  ["Bangor", "ME", 31753, 44.8016, -68.7712],
  ["Augusta", "ME", 18899, 44.3106, -69.7795, true],

  // MD
  ["Baltimore", "MD", 569931, 39.2904, -76.6122],
  ["Columbia", "MD", 104681, 39.2037, -76.8610],
  ["Germantown", "MD", 91249, 39.1732, -77.2717],
  ["Silver Spring", "MD", 81015, 38.9907, -77.0261],
  ["Annapolis", "MD", 40812, 38.9784, -76.4922, true],

  // MA
  ["Boston", "MA", 650706, 42.3601, -71.0589, true],
  ["Worcester", "MA", 206518, 42.2626, -71.8023],
  ["Springfield", "MA", 153606, 42.1015, -72.5898],
  ["Cambridge", "MA", 117090, 42.3736, -71.1097],
  ["Lowell", "MA", 114804, 42.6334, -71.3162],

  // MI
  ["Detroit", "MI", 632464, 42.3314, -83.0458],
  ["Grand Rapids", "MI", 197416, 42.9634, -85.6681],
  ["Warren", "MI", 137294, 42.5145, -83.0147],
  ["Sterling Heights", "MI", 133306, 42.5803, -83.0302],
  ["Lansing", "MI", 112460, 42.7325, -84.5555, true],

  // MN
  ["Minneapolis", "MN", 425115, 44.9778, -93.2650],
  ["Saint Paul", "MN", 303176, 44.9537, -93.0900, true],
  ["Rochester", "MN", 121878, 44.0121, -92.4802],
  ["Duluth", "MN", 86372, 46.7867, -92.1005],
  ["Bloomington", "MN", 87398, 44.8408, -93.2983],

  // MS
  ["Jackson", "MS", 145995, 32.2988, -90.1848, true],
  ["Gulfport", "MS", 72105, 30.3674, -89.0928],
  ["Southaven", "MS", 57002, 34.9890, -89.9873],
  ["Hattiesburg", "MS", 48730, 31.3271, -89.2903],
  ["Biloxi", "MS", 46522, 30.3960, -88.8853],

  // MO
  ["Kansas City", "MO", 508090, 39.0997, -94.5786],
  ["St. Louis", "MO", 293310, 38.6270, -90.1994],
  ["Springfield", "MO", 169624, 37.2090, -93.2923],
  ["Columbia", "MO", 128555, 38.9517, -92.3341],
  ["Jefferson City", "MO", 42535, 38.5767, -92.1735, true],

  // MT
  ["Billings", "MT", 117116, 45.7833, -108.5007],
  ["Missoula", "MT", 76779, 46.8721, -113.9940],
  ["Great Falls", "MT", 60442, 47.5053, -111.2994],
  ["Bozeman", "MT", 56123, 45.6770, -111.0429],
  ["Helena", "MT", 33124, 46.5891, -112.0391, true],

  // NE
  ["Omaha", "NE", 486051, 41.2565, -95.9345],
  ["Lincoln", "NE", 291082, 40.8136, -96.7026, true],
  ["Bellevue", "NE", 63178, 41.1370, -95.8904],
  ["Grand Island", "NE", 53131, 40.9264, -98.3420],

  // NV
  ["Las Vegas", "NV", 656274, 36.1699, -115.1398],
  ["Henderson", "NV", 322178, 36.0395, -114.9817],
  ["Reno", "NV", 264165, 39.5296, -119.8138],
  ["North Las Vegas", "NV", 276645, 36.1989, -115.1175],
  ["Carson City", "NV", 58639, 39.1638, -119.7674, true],

  // NH
  ["Manchester", "NH", 115462, 42.9956, -71.4548],
  ["Nashua", "NH", 91322, 42.7654, -71.4676],
  ["Concord", "NH", 43976, 43.2081, -71.5376, true],
  ["Dover", "NH", 32700, 43.1979, -70.8737],

  // NJ
  ["Newark", "NJ", 307220, 40.7357, -74.1724],
  ["Jersey City", "NJ", 291657, 40.7178, -74.0431],
  ["Paterson", "NJ", 157927, 40.9168, -74.1718],
  ["Elizabeth", "NJ", 137298, 40.6640, -74.2107],
  ["Trenton", "NJ", 90871, 40.2171, -74.7429, true],

  // NM
  ["Albuquerque", "NM", 561008, 35.0844, -106.6504],
  ["Las Cruces", "NM", 114161, 32.3199, -106.7637],
  ["Rio Rancho", "NM", 107000, 35.2328, -106.6630],
  ["Santa Fe", "NM", 89008, 35.6870, -105.9378, true],
  ["Roswell", "NM", 47335, 33.3943, -104.5230],

  // NY
  ["New York", "NY", 8258035, 40.7128, -74.0060],
  ["Buffalo", "NY", 274678, 42.8864, -78.8784],
  ["Yonkers", "NY", 207657, 40.9312, -73.8987],
  ["Rochester", "NY", 207294, 43.1566, -77.6088],
  ["Albany", "NY", 100031, 42.6526, -73.7562, true],

  // NC
  ["Charlotte", "NC", 911311, 35.2271, -80.8431],
  ["Raleigh", "NC", 482295, 35.7796, -78.6382, true],
  ["Greensboro", "NC", 301115, 36.0726, -79.7920],
  ["Durham", "NC", 296186, 35.9940, -78.8986],
  ["Winston-Salem", "NC", 253319, 36.0999, -80.2442],

  // ND
  ["Fargo", "ND", 128831, 46.8772, -96.7898],
  ["Bismarck", "ND", 74138, 46.8083, -100.7837, true],
  ["Grand Forks", "ND", 58692, 47.9253, -97.0329],
  ["Minot", "ND", 48377, 48.2330, -101.2957],

  // OH
  ["Columbus", "OH", 913175, 39.9612, -82.9988, true],
  ["Cleveland", "OH", 362656, 41.4993, -81.6944],
  ["Cincinnati", "OH", 311097, 39.1031, -84.5120],
  ["Toledo", "OH", 265304, 41.6528, -83.5379],
  ["Akron", "OH", 188701, 41.0814, -81.5190],

  // OK
  ["Oklahoma City", "OK", 694800, 35.4676, -97.5164, true],
  ["Tulsa", "OK", 411401, 36.1540, -95.9928],
  ["Norman", "OK", 128026, 35.2226, -97.4395],
  ["Broken Arrow", "OK", 119014, 36.0526, -95.7908],
  ["Edmond", "OK", 97150, 35.6528, -97.4781],

  // OR
  ["Portland", "OR", 630498, 45.5051, -122.6750],
  ["Salem", "OR", 175535, 44.9429, -123.0351, true],
  ["Eugene", "OR", 176654, 44.0521, -123.0868],
  ["Gresham", "OR", 111053, 45.5001, -122.4302],
  ["Hillsboro", "OR", 106633, 45.5229, -122.9898],

  // PA
  ["Philadelphia", "PA", 1550542, 39.9526, -75.1652],
  ["Pittsburgh", "PA", 303255, 40.4406, -79.9959],
  ["Allentown", "PA", 125845, 40.6084, -75.4902],
  ["Erie", "PA", 93475, 42.1292, -80.0851],
  ["Harrisburg", "PA", 50099, 40.2732, -76.8867, true],

  // RI
  ["Providence", "RI", 190934, 41.8240, -71.4128, true],
  ["Warwick", "RI", 82823, 41.7001, -71.4162],
  ["Cranston", "RI", 81680, 41.7798, -71.4373],
  ["Pawtucket", "RI", 75604, 41.8787, -71.3826],

  // SC
  ["Charleston", "SC", 155369, 32.7765, -79.9311],
  ["Columbia", "SC", 137300, 34.0007, -81.0348, true],
  ["North Charleston", "SC", 116071, 32.8546, -79.9748],
  ["Mount Pleasant", "SC", 90801, 32.8323, -79.8284],
  ["Rock Hill", "SC", 76084, 34.9249, -81.0251],

  // SD
  ["Sioux Falls", "SD", 202078, 43.5446, -96.7311],
  ["Rapid City", "SD", 77503, 44.0805, -103.2310],
  ["Aberdeen", "SD", 28495, 45.4647, -98.4865],
  ["Pierre", "SD", 14091, 44.3683, -100.3509, true],

  // TN
  ["Nashville", "TN", 687788, 36.1627, -86.7816, true],
  ["Memphis", "TN", 628127, 35.1495, -90.0490],
  ["Knoxville", "TN", 198100, 35.9606, -83.9207],
  ["Chattanooga", "TN", 187030, 35.0456, -85.3097],
  ["Clarksville", "TN", 172952, 36.5298, -87.3595],

  // TX
  ["Houston", "TX", 2314157, 29.7604, -95.3698],
  ["San Antonio", "TX", 1495295, 29.4241, -98.4936],
  ["Dallas", "TX", 1302868, 32.7767, -96.7970],
  ["Austin", "TX", 979882, 30.2672, -97.7431, true],
  ["Fort Worth", "TX", 978468, 32.7555, -97.3308],

  // UT
  ["Salt Lake City", "UT", 204657, 40.7608, -111.8910, true],
  ["West Valley City", "UT", 140230, 40.6916, -112.0011],
  ["West Jordan", "UT", 116961, 40.6097, -111.9391],
  ["Provo", "UT", 115162, 40.2338, -111.6585],
  ["Orem", "UT", 94799, 40.2969, -111.6946],

  // VT
  ["Burlington", "VT", 44743, 44.4759, -73.2121],
  ["Essex", "VT", 22094, 44.4906, -73.1098],
  ["South Burlington", "VT", 20292, 44.4670, -73.1709],
  ["Montpelier", "VT", 7855, 44.2601, -72.5754, true],

  // VA
  ["Virginia Beach", "VA", 453649, 36.8529, -75.9780],
  ["Chesapeake", "VA", 251269, 36.7682, -76.2875],
  ["Norfolk", "VA", 232995, 36.8508, -76.2859],
  ["Richmond", "VA", 229395, 37.5407, -77.4360, true],
  ["Arlington", "VA", 238643, 38.8816, -77.0910],

  // WA
  ["Seattle", "WA", 755078, 47.6062, -122.3321],
  ["Spokane", "WA", 229071, 47.6588, -117.4260],
  ["Tacoma", "WA", 223305, 47.2529, -122.4443],
  ["Vancouver", "WA", 196442, 45.6387, -122.6615],
  ["Olympia", "WA", 55605, 47.0379, -122.9007, true],

  // WV
  ["Charleston", "WV", 46838, 38.3498, -81.6326, true],
  ["Huntington", "WV", 45110, 38.4192, -82.4452],
  ["Morgantown", "WV", 30347, 39.6295, -79.9559],
  ["Parkersburg", "WV", 29738, 39.2667, -81.5615],
  ["Wheeling", "WV", 26137, 40.0640, -80.7209],

  // WI
  ["Milwaukee", "WI", 561385, 43.0389, -87.9065],
  ["Madison", "WI", 272903, 43.0731, -89.4012, true],
  ["Green Bay", "WI", 107395, 44.5133, -88.0133],
  ["Kenosha", "WI", 98344, 42.5847, -87.8212],
  ["Racine", "WI", 76944, 42.7261, -87.7829],

  // WY
  ["Cheyenne", "WY", 65132, 41.1400, -104.8202, true],
  ["Casper", "WY", 58720, 42.8501, -106.3252],
  ["Laramie", "WY", 31407, 41.3114, -105.5911],
  ["Gillette", "WY", 33403, 44.2911, -105.5022],
];

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const CITIES: City[] = RAW.map(([name, state, pop, lat, lng, cap]) => ({
  id: `${state}-${slugify(name)}`,
  name,
  state,
  population: pop,
  lat,
  lng,
  isCapital: !!cap,
  buildSlots: slots(pop),
}));

export const CITIES_BY_STATE: Record<string, City[]> = CITIES.reduce((acc, c) => {
  (acc[c.state] ||= []).push(c);
  return acc;
}, {} as Record<string, City[]>);
