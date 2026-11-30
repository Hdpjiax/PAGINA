export type SupportedCountry = "MX" | "US";

export interface StateGeo {
  name: string;
  cities: string[];
}

export interface CountryGeo {
  code: SupportedCountry;
  name: string;
  zipPlaceholder: string;
  states: StateGeo[];
}

export const PHONE_COUNTRIES = [
  { code: "+52", label: "🇲🇽 +52 (MX)" },
  { code: "+1", label: "🇺🇸 +1 (US)" },
  { code: "+34", label: "🇪🇸 +34 (ES)" },
  { code: "+57", label: "🇨🇴 +57 (CO)" },
  { code: "+54", label: "🇦🇷 +54 (AR)" },
] as const;

export const GEO_DATA: Record<SupportedCountry, CountryGeo> = {
  MX: {
    code: "MX",
    name: "México",
    zipPlaceholder: "06700",
    states: [
      { name: "Aguascalientes", cities: ["Aguascalientes", "Jesús María", "Calvillo"] },
      { name: "Baja California", cities: ["Tijuana", "Mexicali", "Ensenada", "Playas de Rosarito"] },
      { name: "Baja California Sur", cities: ["La Paz", "Los Cabos", "Cabo San Lucas"] },
      { name: "Campeche", cities: ["San Francisco de Campeche", "Ciudad del Carmen"] },
      { name: "Chiapas", cities: ["Tuxtla Gutiérrez", "San Cristóbal de las Casas", "Tapachula"] },
      { name: "Chihuahua", cities: ["Chihuahua", "Ciudad Juárez", "Delicias"] },
      {
        name: "Ciudad de México",
        cities: [
          "Cuauhtémoc",
          "Miguel Hidalgo",
          "Benito Juárez",
          "Coyoacán",
          "Álvaro Obregón",
          "Tlalpan",
          "Iztapalapa",
          "Azcapotzalco",
          "Venustiano Carranza",
          "Gustavo A. Madero",
        ],
      },
      { name: "Coahuila", cities: ["Saltillo", "Torreón", "Monclova", "Piedras Negras"] },
      { name: "Colima", cities: ["Colima", "Manzanillo", "Villa de Álvarez"] },
      { name: "Durango", cities: ["Victoria de Durango", "Gómez Palacio", "Lerdo"] },
      {
        name: "Estado de México",
        cities: ["Naucalpan", "Huixquilucan", "Toluca", "Metepec", "Tlalnepantla", "Atizapán", "Ecatepec"],
      },
      { name: "Guanajuato", cities: ["León", "San Miguel de Allende", "Guanajuato", "Irapuato", "Celaya"] },
      { name: "Guerrero", cities: ["Acapulco", "Chilpancingo", "Zihuatanejo"] },
      { name: "Hidalgo", cities: ["Pachuca", "Tulancingo", "Tula de Allende"] },
      { name: "Jalisco", cities: ["Guadalajara", "Zapopan", "Tlaquepaque", "Tlajomulco", "Puerto Vallarta"] },
      { name: "Michoacán", cities: ["Morelia", "Uruapan", "Zamora", "Pátzcuaro"] },
      { name: "Morelos", cities: ["Cuernavaca", "Jiutepec", "Tepoztlán", "Cuautla"] },
      { name: "Nayarit", cities: ["Tepic", "Bahía de Banderas", "Nuevo Vallarta"] },
      { name: "Nuevo León", cities: ["Monterrey", "San Pedro Garza García", "San Nicolás", "Guadalupe", "Apodaca"] },
      { name: "Oaxaca", cities: ["Oaxaca de Juárez", "Salina Cruz", "Santa Cruz Huatulco"] },
      { name: "Puebla", cities: ["Puebla", "San Andrés Cholula", "San Pedro Cholula", "Atlixco"] },
      { name: "Querétaro", cities: ["Santiago de Querétaro", "El Marqués", "Corregidora", "San Juan del Río"] },
      { name: "Quintana Roo", cities: ["Cancún", "Playa del Carmen", "Tulum", "Cozumel"] },
      { name: "San Luis Potosí", cities: ["San Luis Potosí", "Soledad de Graciano Sánchez", "Ciudad Valles"] },
      { name: "Sinaloa", cities: ["Culiacán", "Mazatlán", "Los Mochis"] },
      { name: "Sonora", cities: ["Hermosillo", "Ciudad Obregón", "Nogales", "Guaymas"] },
      { name: "Tabasco", cities: ["Villahermosa", "Cárdenas", "Comalcalco"] },
      { name: "Tamaulipas", cities: ["Reynosa", "Tampico", "Matamoros", "Ciudad Victoria"] },
      { name: "Tlaxcala", cities: ["Tlaxcala", "Apizaco", "Huamantla"] },
      { name: "Veracruz", cities: ["Veracruz", "Xalapa", "Boca del Río", "Coatzacoalcos", "Orizaba"] },
      { name: "Yucatán", cities: ["Mérida", "Progreso", "Valladolid"] },
      { name: "Zacatecas", cities: ["Zacatecas", "Guadalupe", "Fresnillo"] },
    ],
  },
  US: {
    code: "US",
    name: "United States",
    zipPlaceholder: "10012",
    states: [
      { name: "Alabama", cities: ["Birmingham", "Montgomery", "Huntsville"] },
      { name: "Alaska", cities: ["Anchorage", "Fairbanks", "Juneau"] },
      { name: "Arizona", cities: ["Phoenix", "Scottsdale", "Tucson"] },
      { name: "Arkansas", cities: ["Little Rock", "Fayetteville", "Bentonville"] },
      { name: "California", cities: ["Los Angeles", "San Francisco", "San Diego", "San Jose", "Beverly Hills"] },
      { name: "Colorado", cities: ["Denver", "Boulder", "Aspen", "Colorado Springs"] },
      { name: "Connecticut", cities: ["Hartford", "New Haven", "Stamford", "Greenwich"] },
      { name: "Delaware", cities: ["Wilmington", "Dover", "Newark"] },
      { name: "District of Columbia", cities: ["Washington"] },
      { name: "Florida", cities: ["Miami", "Miami Beach", "Orlando", "Tampa", "Naples", "Palm Beach"] },
      { name: "Georgia", cities: ["Atlanta", "Savannah", "Alpharetta"] },
      { name: "Hawaii", cities: ["Honolulu", "Maui", "Kailua"] },
      { name: "Idaho", cities: ["Boise", "Meridian", "Sun Valley"] },
      { name: "Illinois", cities: ["Chicago", "Evanston", "Naperville", "Oak Brook"] },
      { name: "Indiana", cities: ["Indianapolis", "Carmel", "Fort Wayne"] },
      { name: "Iowa", cities: ["Des Moines", "Cedar Rapids", "Iowa City"] },
      { name: "Kansas", cities: ["Wichita", "Overland Park", "Kansas City"] },
      { name: "Kentucky", cities: ["Louisville", "Lexington", "Bowling Green"] },
      { name: "Louisiana", cities: ["New Orleans", "Baton Rouge", "Lafayette"] },
      { name: "Maine", cities: ["Portland", "Bangor", "Bar Harbor"] },
      { name: "Maryland", cities: ["Baltimore", "Bethesda", "Annapolis"] },
      { name: "Massachusetts", cities: ["Boston", "Cambridge", "Brookline", "Nantucket"] },
      { name: "Michigan", cities: ["Detroit", "Ann Arbor", "Grand Rapids"] },
      { name: "Minnesota", cities: ["Minneapolis", "Saint Paul", "Edina"] },
      { name: "Mississippi", cities: ["Jackson", "Biloxi", "Oxford"] },
      { name: "Missouri", cities: ["Kansas City", "St. Louis", "Springfield"] },
      { name: "Montana", cities: ["Bozeman", "Billings", "Missoula"] },
      { name: "Nebraska", cities: ["Omaha", "Lincoln", "Bellevue"] },
      { name: "Nevada", cities: ["Las Vegas", "Henderson", "Reno"] },
      { name: "New Hampshire", cities: ["Manchester", "Nashua", "Portsmouth"] },
      { name: "New Jersey", cities: ["Jersey City", "Hoboken", "Princeton", "Newark"] },
      { name: "New Mexico", cities: ["Santa Fe", "Albuquerque", "Taos"] },
      { name: "New York", cities: ["New York", "Brooklyn", "Manhattan", "Buffalo", "East Hampton"] },
      { name: "North Carolina", cities: ["Charlotte", "Raleigh", "Asheville", "Durham"] },
      { name: "North Dakota", cities: ["Fargo", "Bismarck", "Grand Forks"] },
      { name: "Ohio", cities: ["Columbus", "Cleveland", "Cincinnati"] },
      { name: "Oklahoma", cities: ["Oklahoma City", "Tulsa", "Norman"] },
      { name: "Oregon", cities: ["Portland", "Bend", "Eugene"] },
      { name: "Pennsylvania", cities: ["Philadelphia", "Pittsburgh", "King of Prussia"] },
      { name: "Rhode Island", cities: ["Providence", "Newport", "Warwick"] },
      { name: "South Carolina", cities: ["Charleston", "Columbia", "Greenville"] },
      { name: "South Dakota", cities: ["Sioux Falls", "Rapid City"] },
      { name: "Tennessee", cities: ["Nashville", "Memphis", "Knoxville"] },
      { name: "Texas", cities: ["Austin", "Dallas", "Houston", "San Antonio", "Plano"] },
      { name: "Utah", cities: ["Salt Lake City", "Park City", "Provo"] },
      { name: "Vermont", cities: ["Burlington", "Montpelier", "Stowe"] },
      { name: "Virginia", cities: ["Arlington", "Alexandria", "Richmond", "Charlottesville"] },
      { name: "Washington", cities: ["Seattle", "Bellevue", "Tacoma", "Spokane"] },
      { name: "West Virginia", cities: ["Charleston", "Morgantown"] },
      { name: "Wisconsin", cities: ["Milwaukee", "Madison", "Green Bay"] },
      { name: "Wyoming", cities: ["Jackson", "Cheyenne", "Casper"] },
    ],
  },
};

export interface ZipLookupResult {
  state: string;
  city: string;
  colonias: string[];
}

const LOCAL_ZIP_CACHE: Record<string, ZipLookupResult> = {
  "MX-06700": {
    state: "Ciudad de México",
    city: "Cuauhtémoc",
    colonias: ["Roma Norte", "Roma Sur"],
  },
  "MX-11560": {
    state: "Ciudad de México",
    city: "Miguel Hidalgo",
    colonias: ["Polanco", "Polanco III Sección", "Polanco IV Sección"],
  },
  "MX-03100": {
    state: "Ciudad de México",
    city: "Benito Juárez",
    colonias: ["Del Valle Centro", "Del Valle Norte"],
  },
  "MX-44100": {
    state: "Jalisco",
    city: "Guadalajara",
    colonias: ["Centro", "Americana", "Lafayette"],
  },
  "MX-64000": {
    state: "Nuevo León",
    city: "Monterrey",
    colonias: ["Centro", "Obispado", "Barrio Antiguo"],
  },
  "US-10012": {
    state: "New York",
    city: "New York",
    colonias: ["SoHo", "NoHo", "Greenwich Village"],
  },
  "US-90210": {
    state: "California",
    city: "Beverly Hills",
    colonias: ["Beverly Hills"],
  },
  "US-33139": {
    state: "Florida",
    city: "Miami Beach",
    colonias: ["South Beach", "Miami Beach"],
  },
};

export function findClosestStateName(
  country: SupportedCountry,
  rawState: string
): string {
  const normalized = rawState
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const states = GEO_DATA[country].states;
  const exact = states.find(
    (s) =>
      s.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") === normalized
  );
  if (exact) return exact.name;
  const partial = states.find((s) => {
    const sn = s.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return sn.includes(normalized) || normalized.includes(sn);
  });
  return partial ? partial.name : states[0].name;
}

export async function lookupPostalCode(
  zip: string,
  country: SupportedCountry
): Promise<ZipLookupResult | null> {
  const clean = zip.trim();
  if (!/^\d{5}$/.test(clean)) return null;

  const cacheKey = `${country}-${clean}`;

  try {
    const res = await fetch(
      `https://api.zippopotam.us/${country.toLowerCase()}/${clean}`
    );
    if (res.ok) {
      const data = (await res.json()) as {
        places?: { "place name": string; state: string }[];
      };
      if (data.places && data.places.length > 0) {
        const matchedState = findClosestStateName(
          country,
          data.places[0].state
        );
        const colonias = Array.from(
          new Set(data.places.map((p) => p["place name"]).filter(Boolean))
        );
        const stateObj = GEO_DATA[country].states.find(
          (s) => s.name === matchedState
        );
        const matchedCity =
          stateObj?.cities.find((c) =>
            colonias.some((col) => col.toLowerCase().includes(c.toLowerCase()))
          ) ??
          (country === "US"
            ? colonias[0]
            : stateObj?.cities[0] || colonias[0]);

        return {
          state: matchedState,
          city: matchedCity,
          colonias,
        };
      }
    }
  } catch {
    // Fallback to local cache
  }

  return LOCAL_ZIP_CACHE[cacheKey] ?? null;
}

export function isValidPostalCode(
  zip: string,
  country: SupportedCountry
): boolean {
  const clean = zip.trim();
  if (country === "MX") return /^\d{5}$/.test(clean);
  return /^\d{5}(-\d{4})?$/.test(clean);
}
