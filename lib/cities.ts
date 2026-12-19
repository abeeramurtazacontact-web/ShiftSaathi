export interface City {
  name: string;
  lat: number;
  lng: number;
  province: string;
}

/** Major Pakistani cities with coordinates for distance estimation. */
export const CITIES: City[] = [
  { name: "Karachi", lat: 24.8607, lng: 67.0011, province: "Sindh" },
  { name: "Lahore", lat: 31.5204, lng: 74.3587, province: "Punjab" },
  { name: "Islamabad", lat: 33.6844, lng: 73.0479, province: "Federal" },
  { name: "Rawalpindi", lat: 33.5651, lng: 73.0169, province: "Punjab" },
  { name: "Faisalabad", lat: 31.418, lng: 73.079, province: "Punjab" },
  { name: "Multan", lat: 30.1575, lng: 71.5249, province: "Punjab" },
  { name: "Peshawar", lat: 34.0151, lng: 71.5249, province: "Khyber Pakhtunkhwa" },
  { name: "Quetta", lat: 30.1798, lng: 66.975, province: "Balochistan" },
  { name: "Hyderabad", lat: 25.396, lng: 68.3578, province: "Sindh" },
  { name: "Gujranwala", lat: 32.1877, lng: 74.1945, province: "Punjab" },
  { name: "Sialkot", lat: 32.4945, lng: 74.5229, province: "Punjab" },
  { name: "Bahawalpur", lat: 29.3956, lng: 71.6836, province: "Punjab" },
  { name: "Sargodha", lat: 32.0836, lng: 72.6711, province: "Punjab" },
  { name: "Sukkur", lat: 27.7052, lng: 68.8574, province: "Sindh" },
  { name: "Larkana", lat: 27.5609, lng: 68.2264, province: "Sindh" },
  { name: "Sheikhupura", lat: 31.7131, lng: 73.9783, province: "Punjab" },
  { name: "Jhang", lat: 31.2681, lng: 72.3181, province: "Punjab" },
  { name: "Rahim Yar Khan", lat: 28.4212, lng: 70.2989, province: "Punjab" },
  { name: "Mardan", lat: 34.1989, lng: 72.0231, province: "Khyber Pakhtunkhwa" },
  { name: "Gujrat", lat: 32.5731, lng: 74.0789, province: "Punjab" },
  { name: "Kasur", lat: 31.1181, lng: 74.4503, province: "Punjab" },
  { name: "Dera Ghazi Khan", lat: 30.0489, lng: 70.6455, province: "Punjab" },
  { name: "Sahiwal", lat: 30.6682, lng: 73.1114, province: "Punjab" },
  { name: "Okara", lat: 30.8138, lng: 73.4534, province: "Punjab" },
  { name: "Wah Cantt", lat: 33.7714, lng: 72.7496, province: "Punjab" },
  { name: "Abbottabad", lat: 34.1688, lng: 73.2215, province: "Khyber Pakhtunkhwa" },
  { name: "Mirpur Khas", lat: 25.5276, lng: 69.0122, province: "Sindh" },
  { name: "Nawabshah", lat: 26.2442, lng: 68.4100, province: "Sindh" },
  { name: "Mingora (Swat)", lat: 34.7795, lng: 72.3600, province: "Khyber Pakhtunkhwa" },
  { name: "Chiniot", lat: 31.7167, lng: 72.9781, province: "Punjab" },
];

export const CITY_NAMES = CITIES.map((c) => c.name);

function toRadians(deg: number) {
  return (deg * Math.PI) / 180;
}

/** Great-circle distance in km. */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) {
  const R = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Approximate road distance between two Pakistani cities.
 * Uses great-circle distance with a 1.28 road-winding factor.
 * Local (same-city) moves default to a 12 km intra-city distance.
 */
export function estimateDistanceKm(fromCity: string, toCity: string) {
  if (!fromCity || !toCity) return 0;
  if (fromCity === toCity) return 12;
  const from = CITIES.find((c) => c.name === fromCity);
  const to = CITIES.find((c) => c.name === toCity);
  if (!from || !to) return 0;
  return Math.round(haversineKm(from, to) * 1.28);
}
