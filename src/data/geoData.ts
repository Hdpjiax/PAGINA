export type SupportedCountry = "MX" | "US";

export interface CountryGeo {
  code: SupportedCountry;
  name: string;
  zipPlaceholder: string;
  states: {
    name: string;
    cities: string[];
  }[];
}

export const GEO_DATA: Record<SupportedCountry, CountryGeo> = {
  MX: {
    code: "MX",
    name: "México",
    zipPlaceholder: "06700",
    states: [
      {
        name: "Ciudad de México (CDMX)",
        cities: [
          "Cuauhtémoc",
          "Miguel Hidalgo",
          "Benito Juárez",
          "Coyoacán",
          "Álvaro Obregón",
          "Tlalpan",
        ],
      },
      {
        name: "Estado de México",
        cities: ["Naucalpan", "Huixquilucan", "Toluca", "Metepec", "Tlalnepantla"],
      },
      {
        name: "Jalisco",
        cities: ["Guadalajara", "Zapopan", "Tlaquepaque", "Puerto Vallarta"],
      },
      {
        name: "Nuevo León",
        cities: ["Monterrey", "San Pedro Garza García", "San Nicolás", "Guadalupe"],
      },
      {
        name: "Querétaro",
        cities: ["Santiago de Querétaro", "El Marqués", "Corregidora"],
      },
      {
        name: "Puebla",
        cities: ["Puebla", "San Andrés Cholula", "Atlixco"],
      },
      {
        name: "Yucatán",
        cities: ["Mérida", "Progreso", "Valladolid"],
      },
      {
        name: "Quintana Roo",
        cities: ["Cancún", "Playa del Carmen", "Tulum"],
      },
      {
        name: "Guanajuato",
        cities: ["León", "San Miguel de Allende", "Guanajuato"],
      },
      {
        name: "Baja California",
        cities: ["Tijuana", "Mexicali", "Ensenada"],
      },
    ],
  },
  US: {
    code: "US",
    name: "United States",
    zipPlaceholder: "10012",
    states: [
      {
        name: "New York",
        cities: ["New York", "Brooklyn", "Buffalo", "Rochester"],
      },
      {
        name: "California",
        cities: ["Los Angeles", "San Francisco", "San Diego", "San Jose"],
      },
      {
        name: "Texas",
        cities: ["Austin", "Dallas", "Houston", "San Antonio"],
      },
      {
        name: "Florida",
        cities: ["Miami", "Orlando", "Tampa", "Naples"],
      },
      {
        name: "Illinois",
        cities: ["Chicago", "Evanston", "Naperville"],
      },
      {
        name: "Washington",
        cities: ["Seattle", "Bellevue", "Tacoma"],
      },
      {
        name: "Massachusetts",
        cities: ["Boston", "Cambridge", "Brookline"],
      },
      {
        name: "Colorado",
        cities: ["Denver", "Boulder", "Aspen"],
      },
    ],
  },
};

export function isValidPostalCode(
  zip: string,
  country: SupportedCountry
): boolean {
  const clean = zip.trim();
  if (country === "MX") return /^\d{5}$/.test(clean);
  return /^\d{5}(-\d{4})?$/.test(clean);
}
