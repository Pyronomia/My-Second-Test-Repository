// Curated global dataset with ISO numeric IDs matching world-atlas/countries-110m.json
// and ISO2 codes matching flag-icons. Capital coordinates are [longitude, latitude].

export const REGIONS = ["All", "Africa", "Americas", "Asia", "Europe", "Oceania"];

export const COUNTRIES = [
  // AFRICA (24)
  { isoNumeric: "566", iso2: "ng", name: "Nigeria", capital: "Abuja", region: "Africa", subregion: "West Africa", coords: [7.49, 9.06], hint: "A planned central city chosen in 1991 to replace Lagos." },
  { isoNumeric: "818", iso2: "eg", name: "Egypt", capital: "Cairo", region: "Africa", subregion: "North Africa", coords: [31.24, 30.04], hint: "Set along the Nile Delta near the Great Pyramids of Giza." },
  { isoNumeric: "710", iso2: "za", name: "South Africa", capital: "Pretoria", region: "Africa", subregion: "Southern Africa", coords: [28.19, -25.75], hint: "Its administrative capital, famous for purple jacaranda trees." },
  { isoNumeric: "404", iso2: "ke", name: "Kenya", capital: "Nairobi", region: "Africa", subregion: "East Africa", coords: [36.82, -1.29], hint: "Nicknamed the Green City in the Sun, beside a national park." },
  { isoNumeric: "288", iso2: "gh", name: "Ghana", capital: "Accra", region: "Africa", subregion: "West Africa", coords: [-0.19, 5.6], hint: "A lively coastal capital along the Gulf of Guinea." },
  { isoNumeric: "504", iso2: "ma", name: "Morocco", capital: "Rabat", region: "Africa", subregion: "North Africa", coords: [-6.85, 34.02], hint: "An Atlantic royal city — not Marrakech or Casablanca!" },
  { isoNumeric: "231", iso2: "et", name: "Ethiopia", capital: "Addis Ababa", region: "Africa", subregion: "East Africa", coords: [38.74, 9.03], hint: "Its name translates to 'New Flower' and hosts the African Union." },
  { isoNumeric: "012", iso2: "dz", name: "Algeria", capital: "Algiers", region: "Africa", subregion: "North Africa", coords: [3.06, 36.75], hint: "Known as 'the White' for its gleaming Mediterranean hillside." },
  { isoNumeric: "788", iso2: "tn", name: "Tunisia", capital: "Tunis", region: "Africa", subregion: "North Africa", coords: [10.18, 36.81], hint: "A historic port city close to ancient Carthage." },
  { isoNumeric: "686", iso2: "sn", name: "Senegal", capital: "Dakar", region: "Africa", subregion: "West Africa", coords: [-17.47, 14.72], hint: "Africa's westernmost major city on the Cape Verde peninsula." },
  { isoNumeric: "834", iso2: "tz", name: "Tanzania", capital: "Dodoma", region: "Africa", subregion: "East Africa", coords: [35.74, -6.17], hint: "An inland central capital — not coastal Dar es Salaam." },
  { isoNumeric: "800", iso2: "ug", name: "Uganda", capital: "Kampala", region: "Africa", subregion: "East Africa", coords: [32.58, 0.35], hint: "Built on rolling hills overlooking Lake Victoria." },
  { isoNumeric: "646", iso2: "rw", name: "Rwanda", capital: "Kigali", region: "Africa", subregion: "East Africa", coords: [30.06, -1.95], hint: "Celebrated as one of the cleanest cities in Africa." },
  { isoNumeric: "716", iso2: "zw", name: "Zimbabwe", capital: "Harare", region: "Africa", subregion: "Southern Africa", coords: [31.05, -17.83], hint: "Called 'the Sunshine City' in the northeast highlands." },
  { isoNumeric: "024", iso2: "ao", name: "Angola", capital: "Luanda", region: "Africa", subregion: "Central Africa", coords: [13.23, -8.84], hint: "A bustling Atlantic port founded in 1576." },
  { isoNumeric: "120", iso2: "cm", name: "Cameroon", capital: "Yaoundé", region: "Africa", subregion: "Central Africa", coords: [11.5, 3.85], hint: "Spreads across seven lush hills — not port city Douala." },
  { isoNumeric: "384", iso2: "ci", name: "Côte d'Ivoire", capital: "Yamoussoukro", region: "Africa", subregion: "West Africa", coords: [-5.28, 6.82], hint: "An inland political capital famous for a colossal basilica." },
  { isoNumeric: "450", iso2: "mg", name: "Madagascar", capital: "Antananarivo", region: "Africa", subregion: "East Africa", coords: [47.51, -18.88], hint: "Often shortened to 'Tana', perched high in the central hills." },
  { isoNumeric: "516", iso2: "na", name: "Namibia", capital: "Windhoek", region: "Africa", subregion: "Southern Africa", coords: [17.08, -22.56], hint: "Set in the cool central highlands between desert regions." },
  { isoNumeric: "072", iso2: "bw", name: "Botswana", capital: "Gaborone", region: "Africa", subregion: "Southern Africa", coords: [25.91, -24.65], hint: "Sits in the southeast near the South African border." },
  { isoNumeric: "508", iso2: "mz", name: "Mozambique", capital: "Maputo", region: "Africa", subregion: "Southern Africa", coords: [32.59, -25.97], hint: "A lively southern port facing the Indian Ocean." },
  { isoNumeric: "894", iso2: "zm", name: "Zambia", capital: "Lusaka", region: "Africa", subregion: "Southern Africa", coords: [28.28, -15.42], hint: "A fast-growing plateau hub in the south-central region." },
  { isoNumeric: "729", iso2: "sd", name: "Sudan", capital: "Khartoum", region: "Africa", subregion: "North Africa", coords: [32.56, 15.5], hint: "Where the Blue Nile and White Nile dramatically meet." },
  { isoNumeric: "466", iso2: "ml", name: "Mali", capital: "Bamako", region: "Africa", subregion: "West Africa", coords: [-8.0, 12.64], hint: "A vibrant riverside capital along the Niger River." },

  // EUROPE (28)
  { isoNumeric: "250", iso2: "fr", name: "France", capital: "Paris", region: "Europe", subregion: "Western Europe", coords: [2.35, 48.86], hint: "The City of Light, straddling the River Seine." },
  { isoNumeric: "826", iso2: "gb", name: "United Kingdom", capital: "London", region: "Europe", subregion: "Northern Europe", coords: [-0.13, 51.51], hint: "Home to Big Ben and the River Thames." },
  { isoNumeric: "276", iso2: "de", name: "Germany", capital: "Berlin", region: "Europe", subregion: "Central Europe", coords: [13.4, 52.52], hint: "Famous for the Brandenburg Gate and its historic wall." },
  { isoNumeric: "380", iso2: "it", name: "Italy", capital: "Rome", region: "Europe", subregion: "Southern Europe", coords: [12.5, 41.9], hint: "The Eternal City, home to the Colosseum." },
  { isoNumeric: "724", iso2: "es", name: "Spain", capital: "Madrid", region: "Europe", subregion: "Southern Europe", coords: [-3.7, 40.42], hint: "Europe's high-altitude central Iberian capital." },
  { isoNumeric: "620", iso2: "pt", name: "Portugal", capital: "Lisbon", region: "Europe", subregion: "Southern Europe", coords: [-9.14, 38.72], hint: "Known for yellow hillside trams and Atlantic tiles." },
  { isoNumeric: "528", iso2: "nl", name: "Netherlands", capital: "Amsterdam", region: "Europe", subregion: "Western Europe", coords: [4.9, 52.37], hint: "Ringed by scenic canals, bicycles, and tulip markets." },
  { isoNumeric: "056", iso2: "be", name: "Belgium", capital: "Brussels", region: "Europe", subregion: "Western Europe", coords: [4.35, 50.85], hint: "Hosts the headquarters of the European Union." },
  { isoNumeric: "756", iso2: "ch", name: "Switzerland", capital: "Bern", region: "Europe", subregion: "Central Europe", coords: [7.45, 46.95], hint: "A medieval alpine city framed by the Aare River — not Zurich." },
  { isoNumeric: "040", iso2: "at", name: "Austria", capital: "Vienna", region: "Europe", subregion: "Central Europe", coords: [16.37, 48.21], hint: "Classical music capital along the Danube River." },
  { isoNumeric: "616", iso2: "pl", name: "Poland", capital: "Warsaw", region: "Europe", subregion: "Central Europe", coords: [21.01, 52.23], hint: "Rising along the Vistula with a colorful rebuilt Old Town." },
  { isoNumeric: "752", iso2: "se", name: "Sweden", capital: "Stockholm", region: "Europe", subregion: "Northern Europe", coords: [18.07, 59.33], hint: "Spread across 14 islands connected by bridges." },
  { isoNumeric: "578", iso2: "no", name: "Norway", capital: "Oslo", region: "Europe", subregion: "Northern Europe", coords: [10.75, 59.91], hint: "Sits at the head of a sweeping fjord in the south." },
  { isoNumeric: "208", iso2: "dk", name: "Denmark", capital: "Copenhagen", region: "Europe", subregion: "Northern Europe", coords: [12.57, 55.68], hint: "Home to Nyhavn harbor and the Little Mermaid statue." },
  { isoNumeric: "246", iso2: "fi", name: "Finland", capital: "Helsinki", region: "Europe", subregion: "Northern Europe", coords: [24.94, 60.17], hint: "A sleek design hub on the Gulf of Finland." },
  { isoNumeric: "372", iso2: "ie", name: "Ireland", capital: "Dublin", region: "Europe", subregion: "Northern Europe", coords: [-6.26, 53.35], hint: "Lively literary city bisected by the River Liffey." },
  { isoNumeric: "300", iso2: "gr", name: "Greece", capital: "Athens", region: "Europe", subregion: "Southern Europe", coords: [23.73, 37.98], hint: "Crowned by the ancient Parthenon atop the Acropolis." },
  { isoNumeric: "203", iso2: "cz", name: "Czechia", capital: "Prague", region: "Europe", subregion: "Central Europe", coords: [14.44, 50.08], hint: "Famous for its Astronomical Clock and Charles Bridge." },
  { isoNumeric: "348", iso2: "hu", name: "Hungary", capital: "Budapest", region: "Europe", subregion: "Central Europe", coords: [19.04, 47.5], hint: "Two twin riverbanks united across the Danube." },
  { isoNumeric: "642", iso2: "ro", name: "Romania", capital: "Bucharest", region: "Europe", subregion: "Eastern Europe", coords: [26.1, 44.43], hint: "Once called the 'Little Paris' of Eastern Europe." },
  { isoNumeric: "804", iso2: "ua", name: "Ukraine", capital: "Kyiv", region: "Europe", subregion: "Eastern Europe", coords: [30.52, 50.45], hint: "Golden-domed historic city along the Dnipro River." },
  { isoNumeric: "191", iso2: "hr", name: "Croatia", capital: "Zagreb", region: "Europe", subregion: "Southern Europe", coords: [15.98, 45.81], hint: "An inland northern city of Austro-Hungarian charm." },
  { isoNumeric: "352", iso2: "is", name: "Iceland", capital: "Reykjavik", region: "Europe", subregion: "Northern Europe", coords: [-21.94, 64.15], hint: "The world's northernmost capital of a sovereign state." },
  { isoNumeric: "100", iso2: "bg", name: "Bulgaria", capital: "Sofia", region: "Europe", subregion: "Eastern Europe", coords: [23.32, 42.7], hint: "Nestled below the forested slopes of Mount Vitosha." },
  { isoNumeric: "688", iso2: "rs", name: "Serbia", capital: "Belgrade", region: "Europe", subregion: "Southern Europe", coords: [20.46, 44.81], hint: "Its name translates to 'White City', where two rivers merge." },
  { isoNumeric: "703", iso2: "sk", name: "Slovakia", capital: "Bratislava", region: "Europe", subregion: "Central Europe", coords: [17.11, 48.15], hint: "Sits on the Danube right next to both Austria and Hungary." },
  { isoNumeric: "705", iso2: "si", name: "Slovenia", capital: "Ljubljana", region: "Europe", subregion: "Southern Europe", coords: [14.51, 46.06], hint: "Famous for a green dragon emblem and pedestrian bridges." },
  { isoNumeric: "643", iso2: "ru", name: "Russia", capital: "Moscow", region: "Europe", subregion: "Eastern Europe", coords: [37.62, 55.76], hint: "Known for Red Square and St. Basil's colorful domes." },

  // ASIA (26)
  { isoNumeric: "392", iso2: "jp", name: "Japan", capital: "Tokyo", region: "Asia", subregion: "East Asia", coords: [139.69, 35.69], hint: "A glowing Pacific metropolis on the island of Honshu." },
  { isoNumeric: "156", iso2: "cn", name: "China", capital: "Beijing", region: "Asia", subregion: "East Asia", coords: [116.41, 39.9], hint: "Home to the Forbidden City and near the Great Wall." },
  { isoNumeric: "410", iso2: "kr", name: "South Korea", capital: "Seoul", region: "Asia", subregion: "East Asia", coords: [126.98, 37.57], hint: "A high-tech capital framed by ancient royal palaces." },
  { isoNumeric: "356", iso2: "in", name: "India", capital: "New Delhi", region: "Asia", subregion: "South Asia", coords: [77.21, 28.61], hint: "Designed with grand boulevards and India Gate." },
  { isoNumeric: "764", iso2: "th", name: "Thailand", capital: "Bangkok", region: "Asia", subregion: "Southeast Asia", coords: [100.5, 13.76], hint: "Famous for ornate riverfront temples and lively street food." },
  { isoNumeric: "704", iso2: "vn", name: "Vietnam", capital: "Hanoi", region: "Asia", subregion: "Southeast Asia", coords: [105.85, 21.03], hint: "Northern capital known for Hoan Kiem Lake — not Ho Chi Minh City." },
  { isoNumeric: "360", iso2: "id", name: "Indonesia", capital: "Jakarta", region: "Asia", subregion: "Southeast Asia", coords: [106.85, -6.21], hint: "A vast coastal hub on the northwest coast of Java." },
  { isoNumeric: "608", iso2: "ph", name: "Philippines", capital: "Manila", region: "Asia", subregion: "Southeast Asia", coords: [120.98, 14.6], hint: "A historic bayfront city on the island of Luzon." },
  { isoNumeric: "458", iso2: "my", name: "Malaysia", capital: "Kuala Lumpur", region: "Asia", subregion: "Southeast Asia", coords: [101.69, 3.14], hint: "Skyline anchored by the gleaming twin Petronas Towers." },
  { isoNumeric: "586", iso2: "pk", name: "Pakistan", capital: "Islamabad", region: "Asia", subregion: "South Asia", coords: [73.05, 33.68], hint: "A modern green planned capital beside the Margalla Hills." },
  { isoNumeric: "050", iso2: "bd", name: "Bangladesh", capital: "Dhaka", region: "Asia", subregion: "South Asia", coords: [90.41, 23.81], hint: "Bustling river delta city nicknamed the City of Mosques." },
  { isoNumeric: "524", iso2: "np", name: "Nepal", capital: "Kathmandu", region: "Asia", subregion: "South Asia", coords: [85.32, 27.72], hint: "Sits in a scenic valley surrounded by Himalayan peaks." },
  { isoNumeric: "144", iso2: "lk", name: "Sri Lanka", capital: "Sri Jayawardenepura Kotte", region: "Asia", subregion: "South Asia", coords: [79.9, 6.89], hint: "Its official administrative suburb just east of Colombo." },
  { isoNumeric: "792", iso2: "tr", name: "Türkiye", capital: "Ankara", region: "Asia", subregion: "Western Asia", coords: [32.86, 39.93], hint: "Central Anatolian capital — not historic Istanbul!" },
  { isoNumeric: "682", iso2: "sa", name: "Saudi Arabia", capital: "Riyadh", region: "Asia", subregion: "Middle East", coords: [46.68, 24.71], hint: "A desert metropolis rising from the central plateau." },
  { isoNumeric: "784", iso2: "ae", name: "United Arab Emirates", capital: "Abu Dhabi", region: "Asia", subregion: "Middle East", coords: [54.37, 24.45], hint: "The federal island capital — not neighboring Dubai!" },
  { isoNumeric: "634", iso2: "qa", name: "Qatar", capital: "Doha", region: "Asia", subregion: "Middle East", coords: [51.53, 25.29], hint: "A futuristic bay city stretching along the Persian Gulf." },
  { isoNumeric: "364", iso2: "ir", name: "Iran", capital: "Tehran", region: "Asia", subregion: "Middle East", coords: [51.39, 35.69], hint: "Backed by the dramatic snow-capped Alborz Mountains." },
  { isoNumeric: "368", iso2: "iq", name: "Iraq", capital: "Baghdad", region: "Asia", subregion: "Middle East", coords: [44.36, 33.32], hint: "Historic center of learning straddling the Tigris River." },
  { isoNumeric: "400", iso2: "jo", name: "Jordan", capital: "Amman", region: "Asia", subregion: "Middle East", coords: [35.91, 31.95], hint: "A warm limestone hillside city near the Dead Sea." },
  { isoNumeric: "422", iso2: "lb", name: "Lebanon", capital: "Beirut", region: "Asia", subregion: "Middle East", coords: [35.5, 33.89], hint: "A Mediterranean coastal capital framed by cedar mountains." },
  { isoNumeric: "398", iso2: "kz", name: "Kazakhstan", capital: "Astana", region: "Asia", subregion: "Central Asia", coords: [71.43, 51.13], hint: "A futuristic northern steppe city once named Nur-Sultan." },
  { isoNumeric: "860", iso2: "uz", name: "Uzbekistan", capital: "Tashkent", region: "Asia", subregion: "Central Asia", coords: [69.24, 41.3], hint: "The largest city in Central Asia, blending Silk Road and modern." },
  { isoNumeric: "496", iso2: "mn", name: "Mongolia", capital: "Ulaanbaatar", region: "Asia", subregion: "East Asia", coords: [106.92, 47.92], hint: "Known as the world's coldest national capital." },
  { isoNumeric: "116", iso2: "kh", name: "Cambodia", capital: "Phnom Penh", region: "Asia", subregion: "Southeast Asia", coords: [104.92, 11.56], hint: "Sits where the Mekong and Tonle Sap rivers meet." },
  { isoNumeric: "418", iso2: "la", name: "Laos", capital: "Vientiane", region: "Asia", subregion: "Southeast Asia", coords: [102.63, 17.97], hint: "A tranquil riverside capital beside the Mekong border." },

  // AMERICAS (24)
  { isoNumeric: "840", iso2: "us", name: "United States", capital: "Washington, D.C.", region: "Americas", subregion: "North America", coords: [-77.04, 38.91], hint: "A federal district along the Potomac — not New York." },
  { isoNumeric: "124", iso2: "ca", name: "Canada", capital: "Ottawa", region: "Americas", subregion: "North America", coords: [-75.7, 45.42], hint: "On the border of Ontario and Quebec — not Toronto." },
  { isoNumeric: "484", iso2: "mx", name: "Mexico", capital: "Mexico City", region: "Americas", subregion: "North America", coords: [-99.13, 19.43], hint: "One of the largest cities on Earth, built on a high valley." },
  { isoNumeric: "076", iso2: "br", name: "Brazil", capital: "Brasília", region: "Americas", subregion: "South America", coords: [-47.88, -15.79], hint: "Airplane-shaped modernist capital — not Rio de Janeiro." },
  { isoNumeric: "032", iso2: "ar", name: "Argentina", capital: "Buenos Aires", region: "Americas", subregion: "South America", coords: [-58.38, -34.6], hint: "Birthplace of tango on the wide Río de la Plata." },
  { isoNumeric: "170", iso2: "co", name: "Colombia", capital: "Bogotá", region: "Americas", subregion: "South America", coords: [-74.07, 4.71], hint: "A high-altitude Andean capital framed by green peaks." },
  { isoNumeric: "152", iso2: "cl", name: "Chile", capital: "Santiago", region: "Americas", subregion: "South America", coords: [-70.67, -33.45], hint: "Nestled in a valley beneath the towering snow-dusted Andes." },
  { isoNumeric: "604", iso2: "pe", name: "Peru", capital: "Lima", region: "Americas", subregion: "South America", coords: [-77.04, -12.05], hint: "A Pacific cliffside capital famed for world-class cuisine." },
  { isoNumeric: "218", iso2: "ec", name: "Ecuador", capital: "Quito", region: "Americas", subregion: "South America", coords: [-78.47, -0.18], hint: "Sits high in the Andes almost directly on the Equator." },
  { isoNumeric: "862", iso2: "ve", name: "Venezuela", capital: "Caracas", region: "Americas", subregion: "South America", coords: [-66.9, 10.48], hint: "Set in a valley separated from the Caribbean by Mount Ávila." },
  { isoNumeric: "858", iso2: "uy", name: "Uruguay", capital: "Montevideo", region: "Americas", subregion: "South America", coords: [-56.16, -34.9], hint: "A breezy coastal capital facing Buenos Aires across the bay." },
  { isoNumeric: "600", iso2: "py", name: "Paraguay", capital: "Asunción", region: "Americas", subregion: "South America", coords: [-57.58, -25.26], hint: "One of South America's oldest riverside capitals." },
  { isoNumeric: "068", iso2: "bo", name: "Bolivia", capital: "Sucre", region: "Americas", subregion: "South America", coords: [-65.26, -19.04], hint: "The whitewashed constitutional capital (La Paz is seat of government)." },
  { isoNumeric: "192", iso2: "cu", name: "Cuba", capital: "Havana", region: "Americas", subregion: "Caribbean", coords: [-82.37, 23.11], hint: "Famous for pastel colonial facades and classic vintage cars." },
  { isoNumeric: "214", iso2: "do", name: "Dominican Republic", capital: "Santo Domingo", region: "Americas", subregion: "Caribbean", coords: [-69.93, 18.49], hint: "Oldest continuously inhabited European settlement in the Americas." },
  { isoNumeric: "388", iso2: "jm", name: "Jamaica", capital: "Kingston", region: "Americas", subregion: "Caribbean", coords: [-76.79, 18.0], hint: "Nestled between the Blue Mountains and a natural harbor." },
  { isoNumeric: "332", iso2: "ht", name: "Haiti", capital: "Port-au-Prince", region: "Americas", subregion: "Caribbean", coords: [-72.31, 18.59], hint: "Faces the Gulf of Gonâve on the western coast." },
  { isoNumeric: "188", iso2: "cr", name: "Costa Rica", capital: "San José", region: "Americas", subregion: "Central America", coords: [-84.09, 9.93], hint: "Sits in the lush Central Valley surrounded by volcanoes." },
  { isoNumeric: "591", iso2: "pa", name: "Panama", capital: "Panama City", region: "Americas", subregion: "Central America", coords: [-79.52, 8.98], hint: "Modern skyline flanking the Pacific mouth of its famous canal." },
  { isoNumeric: "320", iso2: "gt", name: "Guatemala", capital: "Guatemala City", region: "Americas", subregion: "Central America", coords: [-90.51, 14.63], hint: "Its name mirrors the country it anchors in the highlands." },
  { isoNumeric: "340", iso2: "hn", name: "Honduras", capital: "Tegucigalpa", region: "Americas", subregion: "Central America", coords: [-87.21, 14.07], hint: "Often nicknamed 'Tegus', built across steep hillside valleys." },
  { isoNumeric: "558", iso2: "ni", name: "Nicaragua", capital: "Managua", region: "Americas", subregion: "Central America", coords: [-86.24, 12.11], hint: "Stretches along the southern shore of a giant namesake lake." },
  { isoNumeric: "222", iso2: "sv", name: "El Salvador", capital: "San Salvador", region: "Americas", subregion: "Central America", coords: [-89.22, 13.69], hint: "Rests at the foot of a dramatic nearby volcano." },
  { isoNumeric: "328", iso2: "gy", name: "Guyana", capital: "Georgetown", region: "Americas", subregion: "South America", coords: [-58.16, 6.8], hint: "Known for breezy wooden architecture along the Demerara River." },

  // OCEANIA (6)
  { isoNumeric: "036", iso2: "au", name: "Australia", capital: "Canberra", region: "Oceania", subregion: "Australia & New Zealand", coords: [149.13, -35.28], hint: "A purpose-built bush capital — neither Sydney nor Melbourne!" },
  { isoNumeric: "554", iso2: "nz", name: "New Zealand", capital: "Wellington", region: "Oceania", subregion: "Australia & New Zealand", coords: [174.78, -41.29], hint: "The windy harbor capital at the bottom of the North Island." },
  { isoNumeric: "598", iso2: "pg", name: "Papua New Guinea", capital: "Port Moresby", region: "Oceania", subregion: "Melanesia", coords: [147.18, -9.44], hint: "A sunny coastal capital facing the Coral Sea." },
  { isoNumeric: "242", iso2: "fj", name: "Fiji", capital: "Suva", region: "Oceania", subregion: "Melanesia", coords: [178.44, -18.14], hint: "A tropical harbor city on the southeast shore of Viti Levu." },
  { isoNumeric: "090", iso2: "sb", name: "Solomon Islands", capital: "Honiara", region: "Oceania", subregion: "Melanesia", coords: [159.95, -9.43], hint: "Located on the north coast of Guadalcanal island." },
  { isoNumeric: "548", iso2: "vu", name: "Vanuatu", capital: "Port Vila", region: "Oceania", subregion: "Melanesia", coords: [168.32, -17.73], hint: "A scenic waterfront harbor town on Efate island." },
];

export const ALL_CAPITALS = COUNTRIES.map((c) => c.capital);

export function getCountriesByRegion(region) {
  if (!region || region === "All") return COUNTRIES;
  return COUNTRIES.filter((c) => c.region === region);
}

export function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Pick 3 clever distractors (preferring same region first for realistic difficulty)
export function buildQuestionChoices(country) {
  const sameRegion = COUNTRIES.filter(
    (c) => c.region === country.region && c.capital !== country.capital
  );
  const otherRegions = COUNTRIES.filter(
    (c) => c.region !== country.region && c.capital !== country.capital
  );

  const pool = [
    ...shuffle(sameRegion).slice(0, 2),
    ...shuffle(otherRegions).slice(0, 2),
  ];

  // Guarantee exactly 3 unique wrong options
  const distractors = [];
  const used = new Set([country.capital]);
  for (const candidate of shuffle([...pool, ...otherRegions, ...sameRegion])) {
    if (distractors.length >= 3) break;
    if (!used.has(candidate.capital)) {
      used.add(candidate.capital);
      distractors.push(candidate.capital);
    }
  }

  return shuffle([country.capital, ...distractors]);
}
