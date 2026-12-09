import { ASSETS } from './assets';
import type { Airport, DestinationRegion } from './airlineData';

interface RawDestination {
  code: string;
  city: string;
  airportName: string;
  country: string;
  region: DestinationRegion;
  lat: number;
  lng: number;
  weeklyFlights: number;
  tagline?: string;
}

const DXB_LAT = 25.2532;
const DXB_LNG = 55.3657;

export function calculateGreatCircleKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function estimateFlightMinutes(distanceKm: number): number {
  if (distanceKm <= 0) return 0;
  // Realistic commercial jet block time: ~830 km/h cruise + 35 mins taxi/climb/descent
  return Math.round((distanceKm / 830) * 60 + 35);
}

export function formatDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) return 'Global Hub';
  const hrs = Math.floor(totalMinutes / 60);
  const mins = Math.round((totalMinutes % 60) / 5) * 5;
  const adjHrs = mins === 60 ? hrs + 1 : hrs;
  const adjMins = mins === 60 ? 0 : mins;
  return `${adjHrs}h ${String(adjMins).padStart(2, '0')}m`;
}

const REGION_IMAGES: Record<DestinationRegion, string[]> = {
  'Middle East': [ASSETS.middleEastDestinations, ASSETS.nextJourney, ASSETS.apronFront],
  Europe: [ASSETS.tomorrowCloser, ASSETS.youArrived, ASSETS.partnerTarmac, ASSETS.scenicTaxiway],
  Asia: [ASSETS.bestIfe, ASSETS.notDreaming, ASSETS.tomorrowCloser, ASSETS.nextJourney],
  Americas: [ASSETS.tomorrowCloser, ASSETS.bestIfe, ASSETS.youArrived],
  Africa: [ASSETS.middleEastDestinations, ASSETS.scenicTaxiway, ASSETS.apronFront],
  Australasia: [ASSETS.bestIfe, ASSETS.notDreaming, ASSETS.partnerTarmac],
};

const RAW_DESTINATIONS: RawDestination[] = [
  // MIDDLE EAST (14)
  { code: 'DXB', city: 'Dubai', airportName: 'Dubai International Airport', country: 'United Arab Emirates', region: 'Middle East', lat: 25.2532, lng: 55.3657, weeklyFlights: 420, tagline: 'Flagship global hub connecting six continents nonstop.' },
  { code: 'RUH', city: 'Riyadh', airportName: 'King Khalid International Airport', country: 'Saudi Arabia', region: 'Middle East', lat: 24.9576, lng: 46.6988, weeklyFlights: 28 },
  { code: 'JED', city: 'Jeddah', airportName: 'King Abdulaziz International Airport', country: 'Saudi Arabia', region: 'Middle East', lat: 21.6796, lng: 39.1565, weeklyFlights: 21 },
  { code: 'DMM', city: 'Dammam', airportName: 'King Fahd International Airport', country: 'Saudi Arabia', region: 'Middle East', lat: 26.4712, lng: 49.7979, weeklyFlights: 28 },
  { code: 'MED', city: 'Medina', airportName: 'Prince Mohammad bin Abdulaziz Airport', country: 'Saudi Arabia', region: 'Middle East', lat: 24.5534, lng: 39.7051, weeklyFlights: 14 },
  { code: 'MCT', city: 'Muscat', airportName: 'Muscat International Airport', country: 'Oman', region: 'Middle East', lat: 23.5933, lng: 58.2844, weeklyFlights: 21 },
  { code: 'KWI', city: 'Kuwait City', airportName: 'Kuwait International Airport', country: 'Kuwait', region: 'Middle East', lat: 29.2266, lng: 47.9689, weeklyFlights: 28 },
  { code: 'BAH', city: 'Bahrain', airportName: 'Bahrain International Airport', country: 'Bahrain', region: 'Middle East', lat: 26.2708, lng: 50.6336, weeklyFlights: 21 },
  { code: 'DOH', city: 'Doha', airportName: 'Hamad International Airport', country: 'Qatar', region: 'Middle East', lat: 25.2731, lng: 51.6081, weeklyFlights: 21 },
  { code: 'AMM', city: 'Amman', airportName: 'Queen Alia International Airport', country: 'Jordan', region: 'Middle East', lat: 31.7226, lng: 35.9932, weeklyFlights: 14 },
  { code: 'BEY', city: 'Beirut', airportName: 'Beirut–Rafic Hariri International Airport', country: 'Lebanon', region: 'Middle East', lat: 33.8209, lng: 35.4884, weeklyFlights: 14 },
  { code: 'BGW', city: 'Baghdad', airportName: 'Baghdad International Airport', country: 'Iraq', region: 'Middle East', lat: 33.2625, lng: 44.2346, weeklyFlights: 10 },
  { code: 'BSR', city: 'Basra', airportName: 'Basra International Airport', country: 'Iraq', region: 'Middle East', lat: 30.5491, lng: 47.6621, weeklyFlights: 7 },
  { code: 'IKA', city: 'Tehran', airportName: 'Imam Khomeini International Airport', country: 'Iran', region: 'Middle East', lat: 35.4161, lng: 51.1522, weeklyFlights: 14 },

  // EUROPE (40)
  { code: 'LHR', city: 'London Heathrow', airportName: 'London Heathrow Airport', country: 'United Kingdom', region: 'Europe', lat: 51.47, lng: -0.4543, weeklyFlights: 42 },
  { code: 'LGW', city: 'London Gatwick', airportName: 'London Gatwick Airport', country: 'United Kingdom', region: 'Europe', lat: 51.1537, lng: -0.1821, weeklyFlights: 21 },
  { code: 'STN', city: 'London Stansted', airportName: 'London Stansted Airport', country: 'United Kingdom', region: 'Europe', lat: 51.885, lng: 0.235, weeklyFlights: 14 },
  { code: 'MAN', city: 'Manchester', airportName: 'Manchester Airport', country: 'United Kingdom', region: 'Europe', lat: 53.3537, lng: -2.275, weeklyFlights: 21 },
  { code: 'BHX', city: 'Birmingham', airportName: 'Birmingham Airport', country: 'United Kingdom', region: 'Europe', lat: 52.4539, lng: -1.748, weeklyFlights: 14 },
  { code: 'NCL', city: 'Newcastle', airportName: 'Newcastle International Airport', country: 'United Kingdom', region: 'Europe', lat: 55.0375, lng: -1.6917, weeklyFlights: 7 },
  { code: 'GLA', city: 'Glasgow', airportName: 'Glasgow Airport', country: 'United Kingdom', region: 'Europe', lat: 55.8719, lng: -4.4331, weeklyFlights: 14 },
  { code: 'EDI', city: 'Edinburgh', airportName: 'Edinburgh Airport', country: 'United Kingdom', region: 'Europe', lat: 55.95, lng: -3.3725, weeklyFlights: 7 },
  { code: 'DUB', city: 'Dublin', airportName: 'Dublin Airport', country: 'Ireland', region: 'Europe', lat: 53.4264, lng: -6.2499, weeklyFlights: 14 },
  { code: 'CDG', city: 'Paris', airportName: 'Paris Charles de Gaulle Airport', country: 'France', region: 'Europe', lat: 49.0097, lng: 2.5479, weeklyFlights: 21 },
  { code: 'LYS', city: 'Lyon', airportName: 'Lyon–Saint-Exupéry Airport', country: 'France', region: 'Europe', lat: 45.7256, lng: 5.0811, weeklyFlights: 7 },
  { code: 'NCE', city: 'Nice', airportName: 'Nice Côte d’Azur Airport', country: 'France', region: 'Europe', lat: 43.6584, lng: 7.2159, weeklyFlights: 7 },
  { code: 'FRA', city: 'Frankfurt', airportName: 'Frankfurt Airport', country: 'Germany', region: 'Europe', lat: 50.0379, lng: 8.5622, weeklyFlights: 21 },
  { code: 'MUC', city: 'Munich', airportName: 'Munich Airport', country: 'Germany', region: 'Europe', lat: 48.3538, lng: 11.7861, weeklyFlights: 14 },
  { code: 'DUS', city: 'Düsseldorf', airportName: 'Düsseldorf Airport', country: 'Germany', region: 'Europe', lat: 51.2895, lng: 6.7668, weeklyFlights: 14 },
  { code: 'HAM', city: 'Hamburg', airportName: 'Hamburg Airport', country: 'Germany', region: 'Europe', lat: 53.6304, lng: 9.9882, weeklyFlights: 14 },
  { code: 'ZRH', city: 'Zurich', airportName: 'Zurich Airport', country: 'Switzerland', region: 'Europe', lat: 47.4647, lng: 8.5492, weeklyFlights: 14 },
  { code: 'GVA', city: 'Geneva', airportName: 'Geneva Airport', country: 'Switzerland', region: 'Europe', lat: 46.2381, lng: 6.1089, weeklyFlights: 14 },
  { code: 'AMS', city: 'Amsterdam', airportName: 'Amsterdam Airport Schiphol', country: 'Netherlands', region: 'Europe', lat: 52.3105, lng: 4.7683, weeklyFlights: 19 },
  { code: 'BRU', city: 'Brussels', airportName: 'Brussels Airport', country: 'Belgium', region: 'Europe', lat: 50.9014, lng: 4.4844, weeklyFlights: 14 },
  { code: 'FCO', city: 'Rome', airportName: 'Leonardo da Vinci–Fiumicino Airport', country: 'Italy', region: 'Europe', lat: 41.8003, lng: 12.2389, weeklyFlights: 14 },
  { code: 'MXP', city: 'Milan', airportName: 'Milan Malpensa Airport', country: 'Italy', region: 'Europe', lat: 45.6301, lng: 8.7255, weeklyFlights: 14 },
  { code: 'VCE', city: 'Venice', airportName: 'Venice Marco Polo Airport', country: 'Italy', region: 'Europe', lat: 45.5053, lng: 12.3519, weeklyFlights: 7 },
  { code: 'BLQ', city: 'Bologna', airportName: 'Bologna Guglielmo Marconi Airport', country: 'Italy', region: 'Europe', lat: 44.5354, lng: 11.2887, weeklyFlights: 7 },
  { code: 'MAD', city: 'Madrid', airportName: 'Adolfo Suárez Madrid–Barajas Airport', country: 'Spain', region: 'Europe', lat: 40.4983, lng: -3.5676, weeklyFlights: 14 },
  { code: 'BCN', city: 'Barcelona', airportName: 'Josep Tarradellas Barcelona–El Prat Airport', country: 'Spain', region: 'Europe', lat: 41.2974, lng: 2.0833, weeklyFlights: 14 },
  { code: 'LIS', city: 'Lisbon', airportName: 'Humberto Delgado Airport', country: 'Portugal', region: 'Europe', lat: 38.7742, lng: -9.1342, weeklyFlights: 14 },
  { code: 'VIE', city: 'Vienna', airportName: 'Vienna International Airport', country: 'Austria', region: 'Europe', lat: 48.1103, lng: 16.5697, weeklyFlights: 14 },
  { code: 'PRG', city: 'Prague', airportName: 'Václav Havel Airport Prague', country: 'Czech Republic', region: 'Europe', lat: 50.1008, lng: 14.26, weeklyFlights: 7 },
  { code: 'WAW', city: 'Warsaw', airportName: 'Warsaw Chopin Airport', country: 'Poland', region: 'Europe', lat: 52.1657, lng: 20.9671, weeklyFlights: 7 },
  { code: 'BUD', city: 'Budapest', airportName: 'Budapest Ferenc Liszt International Airport', country: 'Hungary', region: 'Europe', lat: 47.4298, lng: 19.2611, weeklyFlights: 7 },
  { code: 'ATH', city: 'Athens', airportName: 'Athens International Airport', country: 'Greece', region: 'Europe', lat: 37.9364, lng: 23.9445, weeklyFlights: 7 },
  { code: 'LCA', city: 'Larnaca', airportName: 'Larnaca International Airport', country: 'Cyprus', region: 'Europe', lat: 34.8751, lng: 33.6249, weeklyFlights: 7 },
  { code: 'MLA', city: 'Malta', airportName: 'Malta International Airport', country: 'Malta', region: 'Europe', lat: 35.8575, lng: 14.4775, weeklyFlights: 7 },
  { code: 'IST', city: 'Istanbul', airportName: 'Istanbul Airport', country: 'Türkiye', region: 'Europe', lat: 41.2753, lng: 28.7519, weeklyFlights: 21 },
  { code: 'CPH', city: 'Copenhagen', airportName: 'Copenhagen Airport', country: 'Denmark', region: 'Europe', lat: 55.618, lng: 12.6508, weeklyFlights: 7 },
  { code: 'ARN', city: 'Stockholm', airportName: 'Stockholm Arlanda Airport', country: 'Sweden', region: 'Europe', lat: 59.6519, lng: 17.9186, weeklyFlights: 7 },
  { code: 'OSL', city: 'Oslo', airportName: 'Oslo Airport, Gardermoen', country: 'Norway', region: 'Europe', lat: 60.1976, lng: 11.1004, weeklyFlights: 7 },
  { code: 'DME', city: 'Moscow', airportName: 'Moscow Domodedovo Airport', country: 'Russia', region: 'Europe', lat: 55.4088, lng: 37.9063, weeklyFlights: 21 },
  { code: 'LED', city: 'St. Petersburg', airportName: 'Pulkovo Airport', country: 'Russia', region: 'Europe', lat: 59.8003, lng: 30.2625, weeklyFlights: 7 },

  // ASIA (41)
  { code: 'HND', city: 'Tokyo Haneda', airportName: 'Tokyo Haneda Airport', country: 'Japan', region: 'Asia', lat: 35.5494, lng: 139.7798, weeklyFlights: 7 },
  { code: 'NRT', city: 'Tokyo Narita', airportName: 'Narita International Airport', country: 'Japan', region: 'Asia', lat: 35.772, lng: 140.3929, weeklyFlights: 7 },
  { code: 'KIX', city: 'Osaka', airportName: 'Kansai International Airport', country: 'Japan', region: 'Asia', lat: 34.432, lng: 135.2304, weeklyFlights: 7 },
  { code: 'ICN', city: 'Seoul', airportName: 'Incheon International Airport', country: 'South Korea', region: 'Asia', lat: 37.4602, lng: 126.4407, weeklyFlights: 10 },
  { code: 'PEK', city: 'Beijing', airportName: 'Beijing Capital International Airport', country: 'China', region: 'Asia', lat: 40.0799, lng: 116.6031, weeklyFlights: 14 },
  { code: 'PVG', city: 'Shanghai', airportName: 'Shanghai Pudong International Airport', country: 'China', region: 'Asia', lat: 31.1443, lng: 121.8083, weeklyFlights: 14 },
  { code: 'CAN', city: 'Guangzhou', airportName: 'Guangzhou Baiyun International Airport', country: 'China', region: 'Asia', lat: 23.3959, lng: 113.308, weeklyFlights: 7 },
  { code: 'SZX', city: 'Shenzhen', airportName: 'Shenzhen Bao’an International Airport', country: 'China', region: 'Asia', lat: 22.6393, lng: 113.8107, weeklyFlights: 7 },
  { code: 'HKG', city: 'Hong Kong', airportName: 'Hong Kong International Airport', country: 'China', region: 'Asia', lat: 22.308, lng: 113.9185, weeklyFlights: 21 },
  { code: 'TPE', city: 'Taipei', airportName: 'Taiwan Taoyuan International Airport', country: 'Taiwan', region: 'Asia', lat: 25.0797, lng: 121.2342, weeklyFlights: 7 },
  { code: 'SIN', city: 'Singapore', airportName: 'Singapore Changi Airport', country: 'Singapore', region: 'Asia', lat: 1.3644, lng: 103.9915, weeklyFlights: 28 },
  { code: 'BKK', city: 'Bangkok', airportName: 'Suvarnabhumi Airport', country: 'Thailand', region: 'Asia', lat: 13.69, lng: 100.7501, weeklyFlights: 35 },
  { code: 'HKT', city: 'Phuket', airportName: 'Phuket International Airport', country: 'Thailand', region: 'Asia', lat: 8.1132, lng: 98.3169, weeklyFlights: 14 },
  { code: 'KUL', city: 'Kuala Lumpur', airportName: 'Kuala Lumpur International Airport', country: 'Malaysia', region: 'Asia', lat: 2.7456, lng: 101.7099, weeklyFlights: 21 },
  { code: 'CGK', city: 'Jakarta', airportName: 'Soekarno–Hatta International Airport', country: 'Indonesia', region: 'Asia', lat: -6.1256, lng: 106.6559, weeklyFlights: 14 },
  { code: 'DPS', city: 'Bali (Denpasar)', airportName: 'I Gusti Ngurah Rai International Airport', country: 'Indonesia', region: 'Asia', lat: -8.7482, lng: 115.1672, weeklyFlights: 14 },
  { code: 'MNL', city: 'Manila', airportName: 'Ninoy Aquino International Airport', country: 'Philippines', region: 'Asia', lat: 14.5086, lng: 121.0194, weeklyFlights: 18 },
  { code: 'CEB', city: 'Cebu', airportName: 'Mactan–Cebu International Airport', country: 'Philippines', region: 'Asia', lat: 10.3075, lng: 123.9794, weeklyFlights: 7 },
  { code: 'CRK', city: 'Clark', airportName: 'Clark International Airport', country: 'Philippines', region: 'Asia', lat: 15.186, lng: 120.56, weeklyFlights: 7 },
  { code: 'SGN', city: 'Ho Chi Minh City', airportName: 'Tan Son Nhat International Airport', country: 'Vietnam', region: 'Asia', lat: 10.8188, lng: 106.6519, weeklyFlights: 14 },
  { code: 'HAN', city: 'Hanoi', airportName: 'Noi Bai International Airport', country: 'Vietnam', region: 'Asia', lat: 21.2212, lng: 105.8072, weeklyFlights: 7 },
  { code: 'DAD', city: 'Da Nang', airportName: 'Da Nang International Airport', country: 'Vietnam', region: 'Asia', lat: 16.0439, lng: 108.1994, weeklyFlights: 4 },
  { code: 'PNH', city: 'Phnom Penh', airportName: 'Phnom Penh International Airport', country: 'Cambodia', region: 'Asia', lat: 11.5466, lng: 104.8441, weeklyFlights: 7 },
  { code: 'SAI', city: 'Siem Reap', airportName: 'Siem Reap–Angkor International Airport', country: 'Cambodia', region: 'Asia', lat: 13.369, lng: 104.222, weeklyFlights: 3 },
  { code: 'BOM', city: 'Mumbai', airportName: 'Chhatrapati Shivaji Maharaj International Airport', country: 'India', region: 'Asia', lat: 19.0896, lng: 72.8656, weeklyFlights: 35 },
  { code: 'DEL', city: 'New Delhi', airportName: 'Indira Gandhi International Airport', country: 'India', region: 'Asia', lat: 28.5562, lng: 77.1, weeklyFlights: 28 },
  { code: 'BLR', city: 'Bengaluru', airportName: 'Kempegowda International Airport', country: 'India', region: 'Asia', lat: 13.1986, lng: 77.7066, weeklyFlights: 21 },
  { code: 'HYD', city: 'Hyderabad', airportName: 'Rajiv Gandhi International Airport', country: 'India', region: 'Asia', lat: 17.2403, lng: 78.4294, weeklyFlights: 21 },
  { code: 'MAA', city: 'Chennai', airportName: 'Chennai International Airport', country: 'India', region: 'Asia', lat: 12.9941, lng: 80.1709, weeklyFlights: 21 },
  { code: 'CCU', city: 'Kolkata', airportName: 'Netaji Subhas Chandra Bose International Airport', country: 'India', region: 'Asia', lat: 22.6547, lng: 88.4467, weeklyFlights: 11 },
  { code: 'COK', city: 'Kochi', airportName: 'Cochin International Airport', country: 'India', region: 'Asia', lat: 10.152, lng: 76.4019, weeklyFlights: 14 },
  { code: 'AMD', city: 'Ahmedabad', airportName: 'Sardar Vallabhbhai Patel International Airport', country: 'India', region: 'Asia', lat: 23.0772, lng: 72.6347, weeklyFlights: 9 },
  { code: 'TRV', city: 'Thiruvananthapuram', airportName: 'Trivandrum International Airport', country: 'India', region: 'Asia', lat: 8.4821, lng: 76.9201, weeklyFlights: 7 },
  { code: 'KHI', city: 'Karachi', airportName: 'Jinnah International Airport', country: 'Pakistan', region: 'Asia', lat: 24.9065, lng: 67.1608, weeklyFlights: 21 },
  { code: 'LHE', city: 'Lahore', airportName: 'Allama Iqbal International Airport', country: 'Pakistan', region: 'Asia', lat: 31.5216, lng: 74.4036, weeklyFlights: 14 },
  { code: 'ISB', city: 'Islamabad', airportName: 'Islamabad International Airport', country: 'Pakistan', region: 'Asia', lat: 33.5607, lng: 72.8516, weeklyFlights: 14 },
  { code: 'PEW', city: 'Peshawar', airportName: 'Bacha Khan International Airport', country: 'Pakistan', region: 'Asia', lat: 33.9939, lng: 71.5146, weeklyFlights: 7 },
  { code: 'SKT', city: 'Sialkot', airportName: 'Sialkot International Airport', country: 'Pakistan', region: 'Asia', lat: 32.5356, lng: 74.3639, weeklyFlights: 7 },
  { code: 'DAC', city: 'Dhaka', airportName: 'Hazrat Shahjalal International Airport', country: 'Bangladesh', region: 'Asia', lat: 23.8433, lng: 90.3978, weeklyFlights: 21 },
  { code: 'CMB', city: 'Colombo', airportName: 'Bandaranaike International Airport', country: 'Sri Lanka', region: 'Asia', lat: 7.1808, lng: 79.8841, weeklyFlights: 21 },
  { code: 'MLE', city: 'Malé', airportName: 'Velana International Airport', country: 'Maldives', region: 'Asia', lat: 4.1918, lng: 73.5291, weeklyFlights: 28 },

  // AFRICA (23)
  { code: 'CAI', city: 'Cairo', airportName: 'Cairo International Airport', country: 'Egypt', region: 'Africa', lat: 30.1219, lng: 31.4056, weeklyFlights: 28 },
  { code: 'CMN', city: 'Casablanca', airportName: 'Mohammed V International Airport', country: 'Morocco', region: 'Africa', lat: 33.3675, lng: -7.5899, weeklyFlights: 7 },
  { code: 'TUN', city: 'Tunis', airportName: 'Tunis–Carthage International Airport', country: 'Tunisia', region: 'Africa', lat: 36.851, lng: 10.2272, weeklyFlights: 7 },
  { code: 'ALG', city: 'Algiers', airportName: 'Houari Boumediene Airport', country: 'Algeria', region: 'Africa', lat: 36.691, lng: 3.2154, weeklyFlights: 7 },
  { code: 'JNB', city: 'Johannesburg', airportName: 'O. R. Tambo International Airport', country: 'South Africa', region: 'Africa', lat: -26.1367, lng: 28.2411, weeklyFlights: 28 },
  { code: 'CPT', city: 'Cape Town', airportName: 'Cape Town International Airport', country: 'South Africa', region: 'Africa', lat: -33.9715, lng: 18.6021, weeklyFlights: 14 },
  { code: 'DUR', city: 'Durban', airportName: 'King Shaka International Airport', country: 'South Africa', region: 'Africa', lat: -29.6144, lng: 31.1197, weeklyFlights: 7 },
  { code: 'NBO', city: 'Nairobi', airportName: 'Jomo Kenyatta International Airport', country: 'Kenya', region: 'Africa', lat: -1.3192, lng: 36.9278, weeklyFlights: 14 },
  { code: 'EBB', city: 'Entebbe', airportName: 'Entebbe International Airport', country: 'Uganda', region: 'Africa', lat: 0.0424, lng: 32.4435, weeklyFlights: 7 },
  { code: 'DAR', city: 'Dar es Salaam', airportName: 'Julius Nyerere International Airport', country: 'Tanzania', region: 'Africa', lat: -6.8781, lng: 39.2026, weeklyFlights: 7 },
  { code: 'ADD', city: 'Addis Ababa', airportName: 'Addis Ababa Bole International Airport', country: 'Ethiopia', region: 'Africa', lat: 8.9779, lng: 38.7993, weeklyFlights: 7 },
  { code: 'LOS', city: 'Lagos', airportName: 'Murtala Muhammed International Airport', country: 'Nigeria', region: 'Africa', lat: 6.5774, lng: 3.3212, weeklyFlights: 7 },
  { code: 'ABV', city: 'Abuja', airportName: 'Nnamdi Azikiwe International Airport', country: 'Nigeria', region: 'Africa', lat: 9.0068, lng: 7.2632, weeklyFlights: 5 },
  { code: 'ACC', city: 'Accra', airportName: 'Kotoka International Airport', country: 'Ghana', region: 'Africa', lat: 5.6052, lng: -0.1668, weeklyFlights: 7 },
  { code: 'ABJ', city: 'Abidjan', airportName: 'Félix-Houphouët-Boigny International Airport', country: 'Côte d’Ivoire', region: 'Africa', lat: 5.2614, lng: -3.9263, weeklyFlights: 7 },
  { code: 'DSS', city: 'Dakar', airportName: 'Blaise Diagne International Airport', country: 'Senegal', region: 'Africa', lat: 14.67, lng: -17.0733, weeklyFlights: 4 },
  { code: 'CKY', city: 'Conakry', airportName: 'Ahmed Sékou Touré International Airport', country: 'Guinea', region: 'Africa', lat: 9.5769, lng: -13.612, weeklyFlights: 4 },
  { code: 'HRE', city: 'Harare', airportName: 'Robert Gabriel Mugabe International Airport', country: 'Zimbabwe', region: 'Africa', lat: -17.9318, lng: 31.0928, weeklyFlights: 7 },
  { code: 'LUN', city: 'Lusaka', airportName: 'Kenneth Kaunda International Airport', country: 'Zambia', region: 'Africa', lat: -15.3308, lng: 28.4526, weeklyFlights: 7 },
  { code: 'LAD', city: 'Luanda', airportName: 'Quatro de Fevereiro Airport', country: 'Angola', region: 'Africa', lat: -8.8584, lng: 13.2312, weeklyFlights: 7 },
  { code: 'MRU', city: 'Mauritius', airportName: 'Sir Seewoosagur Ramgoolam International Airport', country: 'Mauritius', region: 'Africa', lat: -20.4302, lng: 57.6836, weeklyFlights: 14 },
  { code: 'SEZ', city: 'Seychelles', airportName: 'Seychelles International Airport', country: 'Seychelles', region: 'Africa', lat: -4.6743, lng: 55.5218, weeklyFlights: 14 },
  { code: 'TNR', city: 'Antananarivo', airportName: 'Ivato International Airport', country: 'Madagascar', region: 'Africa', lat: -18.7969, lng: 47.4789, weeklyFlights: 4 },

  // AMERICAS (19)
  { code: 'JFK', city: 'New York JFK', airportName: 'John F. Kennedy International Airport', country: 'United States', region: 'Americas', lat: 40.6413, lng: -73.7781, weeklyFlights: 21 },
  { code: 'EWR', city: 'Newark', airportName: 'Newark Liberty International Airport', country: 'United States', region: 'Americas', lat: 40.6895, lng: -74.1745, weeklyFlights: 7 },
  { code: 'BOS', city: 'Boston', airportName: 'Boston Logan International Airport', country: 'United States', region: 'Americas', lat: 42.3656, lng: -71.0096, weeklyFlights: 7 },
  { code: 'IAD', city: 'Washington, D.C.', airportName: 'Washington Dulles International Airport', country: 'United States', region: 'Americas', lat: 38.9531, lng: -77.4565, weeklyFlights: 7 },
  { code: 'ORD', city: 'Chicago', airportName: 'O’Hare International Airport', country: 'United States', region: 'Americas', lat: 41.9742, lng: -87.9073, weeklyFlights: 7 },
  { code: 'MIA', city: 'Miami', airportName: 'Miami International Airport', country: 'United States', region: 'Americas', lat: 25.7959, lng: -80.287, weeklyFlights: 7 },
  { code: 'MCO', city: 'Orlando', airportName: 'Orlando International Airport', country: 'United States', region: 'Americas', lat: 28.4312, lng: -81.3081, weeklyFlights: 5 },
  { code: 'DFW', city: 'Dallas/Fort Worth', airportName: 'Dallas/Fort Worth International Airport', country: 'United States', region: 'Americas', lat: 32.8998, lng: -97.0403, weeklyFlights: 7 },
  { code: 'IAH', city: 'Houston', airportName: 'George Bush Intercontinental Airport', country: 'United States', region: 'Americas', lat: 29.9902, lng: -95.3368, weeklyFlights: 7 },
  { code: 'SEA', city: 'Seattle', airportName: 'Seattle–Tacoma International Airport', country: 'United States', region: 'Americas', lat: 47.4502, lng: -122.3088, weeklyFlights: 7 },
  { code: 'SFO', city: 'San Francisco', airportName: 'San Francisco International Airport', country: 'United States', region: 'Americas', lat: 37.6213, lng: -122.379, weeklyFlights: 7 },
  { code: 'LAX', city: 'Los Angeles', airportName: 'Los Angeles International Airport', country: 'United States', region: 'Americas', lat: 33.9416, lng: -118.4085, weeklyFlights: 7 },
  { code: 'YYZ', city: 'Toronto', airportName: 'Toronto Pearson International Airport', country: 'Canada', region: 'Americas', lat: 43.6777, lng: -79.6248, weeklyFlights: 7 },
  { code: 'YUL', city: 'Montreal', airportName: 'Montréal–Trudeau International Airport', country: 'Canada', region: 'Americas', lat: 45.4706, lng: -73.7408, weeklyFlights: 7 },
  { code: 'MEX', city: 'Mexico City', airportName: 'Mexico City International Airport', country: 'Mexico', region: 'Americas', lat: 19.4361, lng: -99.0719, weeklyFlights: 7 },
  { code: 'GRU', city: 'São Paulo', airportName: 'São Paulo/Guarulhos International Airport', country: 'Brazil', region: 'Americas', lat: -23.4356, lng: -46.4731, weeklyFlights: 7 },
  { code: 'GIG', city: 'Rio de Janeiro', airportName: 'Rio de Janeiro/Galeão International Airport', country: 'Brazil', region: 'Americas', lat: -22.8099, lng: -43.2506, weeklyFlights: 7 },
  { code: 'EZE', city: 'Buenos Aires', airportName: 'Ministro Pistarini International Airport', country: 'Argentina', region: 'Americas', lat: -34.8222, lng: -58.5358, weeklyFlights: 7 },
  { code: 'BOG', city: 'Bogotá', airportName: 'El Dorado International Airport', country: 'Colombia', region: 'Americas', lat: 4.7016, lng: -74.1469, weeklyFlights: 7 },

  // AUSTRALASIA (7)
  { code: 'SYD', city: 'Sydney', airportName: 'Sydney Kingsford Smith Airport', country: 'Australia', region: 'Australasia', lat: -33.9399, lng: 151.1753, weeklyFlights: 21 },
  { code: 'MEL', city: 'Melbourne', airportName: 'Melbourne Tullamarine Airport', country: 'Australia', region: 'Australasia', lat: -37.669, lng: 144.841, weeklyFlights: 14 },
  { code: 'BNE', city: 'Brisbane', airportName: 'Brisbane Airport', country: 'Australia', region: 'Australasia', lat: -27.3842, lng: 153.1175, weeklyFlights: 14 },
  { code: 'PER', city: 'Perth', airportName: 'Perth Airport', country: 'Australia', region: 'Australasia', lat: -31.9403, lng: 115.9669, weeklyFlights: 14 },
  { code: 'ADL', city: 'Adelaide', airportName: 'Adelaide Airport', country: 'Australia', region: 'Australasia', lat: -34.945, lng: 138.5306, weeklyFlights: 7 },
  { code: 'AKL', city: 'Auckland', airportName: 'Auckland Airport', country: 'New Zealand', region: 'Australasia', lat: -37.0082, lng: 174.785, weeklyFlights: 7 },
  { code: 'CHC', city: 'Christchurch', airportName: 'Christchurch International Airport', country: 'New Zealand', region: 'Australasia', lat: -43.4894, lng: 172.5322, weeklyFlights: 7 },
];

export const WORLD_AIRPORTS: Airport[] = RAW_DESTINATIONS.map((dest, idx) => {
  const isHub = dest.code === 'DXB';
  const distanceKm = isHub ? 0 : calculateGreatCircleKm(DXB_LAT, DXB_LNG, dest.lat, dest.lng);
  const flightMinutes = estimateFlightMinutes(distanceKm);
  const flightTimeFromHub = isHub ? 'Global Hub' : formatDuration(flightMinutes);
  const milesFromHub = isHub ? 0 : Math.max(850, Math.round((distanceKm * 0.621371) / 50) * 50);
  const pool = REGION_IMAGES[dest.region];
  const featuredImage = pool[idx % pool.length];

  return {
    code: dest.code,
    city: dest.city,
    airportName: dest.airportName,
    country: dest.country,
    region: dest.region,
    lat: dest.lat,
    lng: dest.lng,
    distanceKm,
    flightMinutes,
    flightTimeFromHub,
    weeklyFlights: dest.weeklyFlights,
    milesFromHub,
    tagline:
      dest.tagline ??
      `Direct Emirates PTFS service connecting Dubai with ${dest.city}, ${dest.country}.`,
    description: isHub
      ? 'Step into Terminal 3 in Dubai with dedicated First and Business lounges, seamless international connections, and signature hospitality across all six continents.'
      : `Fly between Dubai and ${dest.city} (${dest.airportName}) in ${flightTimeFromHub} with multi-course dining, ICE inflight entertainment, and full Skywards Miles.`,
    featuredImage,
    isHub,
  };
});
