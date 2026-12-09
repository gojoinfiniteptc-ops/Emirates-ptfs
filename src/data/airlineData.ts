import { WORLD_AIRPORTS } from './worldDestinations';

export type PageId =
  | 'home'
  | 'destinations'
  | 'experience'
  | 'skywards'
  | 'careers'
  | 'terms'
  | 'staff';

export type CabinClass = 'First Class' | 'Business Class' | 'Premium Economy' | 'Economy';

export type DestinationRegion =
  | 'Middle East'
  | 'Europe'
  | 'Asia'
  | 'Americas'
  | 'Africa'
  | 'Australasia';

export interface Airport {
  code: string;
  city: string;
  airportName: string;
  country: string;
  region: DestinationRegion;
  lat: number;
  lng: number;
  distanceKm: number;
  flightMinutes: number;
  flightTimeFromHub: string;
  weeklyFlights: number;
  milesFromHub: number;
  tagline: string;
  description: string;
  featuredImage: string;
  isHub?: boolean;
}

export interface ScheduledFlight {
  flightNo: string;
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  gate: string;
  terminal: string;
  status: 'Scheduled' | 'Boarding' | 'On Time' | 'Check-In Open' | 'Departed' | 'Delayed';
  baseMiles: number;
}

export interface BookingRecord {
  reference: string;
  passengerName: string;
  flightNo: string;
  from: string;
  to: string;
  date: string;
  cabin: CabinClass;
  passengers: number;
  seat: string;
  gate: string;
  milesEarned: number;
  checkedIn: boolean;
}

export interface CabinOffering {
  id: CabinClass;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  diningNote: string;
  loungeNote: string;
  multiplier: number;
}

export interface SkywardsTier {
  id: 'Blue' | 'Silver' | 'Gold' | 'Platinum';
  threshold: string;
  bonusMultiplier: number;
  gradient: string;
  summary: string;
  perks: string[];
}

export interface CareerRole {
  id: string;
  title: string;
  department: 'Cabin Crew' | 'Flight Operations' | 'Ground Services' | 'Community & Events';
  location: string;
  commitment: string;
  summary: string;
  requirements: string[];
  benefits: string[];
}

export const AIRPORTS: Airport[] = WORLD_AIRPORTS;

export const SCHEDULED_FLIGHTS: ScheduledFlight[] = [
  {
    flightNo: 'EKP 001',
    from: 'DXB',
    to: 'LHR',
    departTime: '07:45 UTC',
    arriveTime: '15:15 UTC',
    duration: '7h 30m',
    gate: 'A11',
    terminal: 'Terminal 3',
    status: 'Check-In Open',
    baseMiles: 3450,
  },
  {
    flightNo: 'EKP 201',
    from: 'DXB',
    to: 'JFK',
    departTime: '08:30 UTC',
    arriveTime: '22:45 UTC',
    duration: '14h 15m',
    gate: 'A02',
    terminal: 'Terminal 3',
    status: 'Boarding',
    baseMiles: 6850,
  },
  {
    flightNo: 'EKP 073',
    from: 'DXB',
    to: 'CDG',
    departTime: '09:15 UTC',
    arriveTime: '16:30 UTC',
    duration: '7h 15m',
    gate: 'B08',
    terminal: 'Terminal 3',
    status: 'On Time',
    baseMiles: 3300,
  },
  {
    flightNo: 'EKP 312',
    from: 'DXB',
    to: 'HND',
    departTime: '11:20 UTC',
    arriveTime: '21:00 UTC',
    duration: '9h 40m',
    gate: 'A06',
    terminal: 'Terminal 3',
    status: 'On Time',
    baseMiles: 4950,
  },
  {
    flightNo: 'EKP 414',
    from: 'DXB',
    to: 'SYD',
    departTime: '14:10 UTC',
    arriveTime: '04:05 UTC',
    duration: '13h 55m',
    gate: 'C04',
    terminal: 'Terminal 3',
    status: 'Scheduled',
    baseMiles: 7500,
  },
  {
    flightNo: 'EKP 354',
    from: 'DXB',
    to: 'SIN',
    departTime: '15:30 UTC',
    arriveTime: '22:55 UTC',
    duration: '7h 25m',
    gate: 'B14',
    terminal: 'Terminal 3',
    status: 'Scheduled',
    baseMiles: 3650,
  },
  {
    flightNo: 'EKP 815',
    from: 'DXB',
    to: 'RUH',
    departTime: '16:40 UTC',
    arriveTime: '18:35 UTC',
    duration: '1h 55m',
    gate: 'C12',
    terminal: 'Terminal 3',
    status: 'Check-In Open',
    baseMiles: 1200,
  },
  {
    flightNo: 'EKP 500',
    from: 'DXB',
    to: 'BOM',
    departTime: '18:05 UTC',
    arriveTime: '21:15 UTC',
    duration: '3h 10m',
    gate: 'B03',
    terminal: 'Terminal 3',
    status: 'On Time',
    baseMiles: 1750,
  },
  {
    flightNo: 'EKP 763',
    from: 'DXB',
    to: 'JNB',
    departTime: '19:45 UTC',
    arriveTime: '03:55 UTC',
    duration: '8h 10m',
    gate: 'A16',
    terminal: 'Terminal 3',
    status: 'Scheduled',
    baseMiles: 4000,
  },
  {
    flightNo: 'EKP 261',
    from: 'DXB',
    to: 'GRU',
    departTime: '21:00 UTC',
    arriveTime: '12:15 UTC',
    duration: '15h 15m',
    gate: 'A04',
    terminal: 'Terminal 3',
    status: 'Scheduled',
    baseMiles: 7600,
  },
  {
    flightNo: 'EKP 002',
    from: 'LHR',
    to: 'DXB',
    departTime: '13:40 UTC',
    arriveTime: '21:10 UTC',
    duration: '7h 30m',
    gate: 'T3-G7',
    terminal: 'Heathrow T3',
    status: 'Check-In Open',
    baseMiles: 3450,
  },
];

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    reference: 'EKP-2026',
    passengerName: 'Capt. Zayed Al-Mansoor',
    flightNo: 'EKP 001',
    from: 'DXB',
    to: 'LHR',
    date: '2026-12-12',
    cabin: 'First Class',
    passengers: 1,
    seat: '1A (Private Suite)',
    gate: 'A11',
    milesEarned: 6900,
    checkedIn: true,
  },
];

export const CABIN_OFFERINGS: CabinOffering[] = [
  {
    id: 'First Class',
    title: 'First Class Private Suites',
    subtitle: 'Your own private sanctuary above the clouds',
    description:
      'Close the floor-to-ceiling suite doors, adjust ambient mood lighting, and enjoy bespoke dine-on-demand service curated by our trained Emirates PTFS cabin hosts.',
    highlights: [
      'Private enclosed suite with personal virtual concierge',
      'Complimentary First Class Discord lounge access & priority boarding',
      'Signature multi-course Arabic mezze and gourmet à la carte menu',
      'Double Skywards Miles on every international flight',
    ],
    diningNote: 'On-demand gourmet dining plated with Royal Doulton fine china.',
    loungeNote: 'Priority boarding call 15 minutes before general departure.',
    multiplier: 2.0,
  },
  {
    id: 'Business Class',
    title: 'Business Class',
    subtitle: 'Effortless comfort from lounge to landing',
    description:
      'Relax in wide, cream-leather seating with direct aisle access, social onboard lounge hospitality, and tailored attention from our dedicated Emirates PTFS cabin crew.',
    highlights: [
      'Priority check-in lane and dedicated boarding zone',
      'Curated regional multi-course dining & mocktail bar',
      'Full access to ICE inflight music & route briefing channels',
      '1.5x Skywards Miles accrual per flight',
    ],
    diningNote: 'Regionally inspired courses paired with signature refreshments.',
    loungeNote: 'Complimentary Business Lounge briefing access prior to pushback.',
    multiplier: 1.5,
  },
  {
    id: 'Premium Economy',
    title: 'Premium Economy',
    subtitle: 'Elevated space with refined cabin touches',
    description:
      'Settle into generous recline, wood-panel accents, and enhanced hospitality that bridges everyday value with signature Emirates PTFS style.',
    highlights: [
      'Dedicated forward cabin section with generous pitch',
      'Upgraded welcome beverage and plated meal service',
      'Priority baggage & swift disembarkation at arrival gate',
      '1.25x Skywards Miles earned on every journey',
    ],
    diningNote: 'Elevated plated courses with artisan desserts and tea service.',
    loungeNote: 'Dedicated Premium Economy check-in desk on opening.',
    multiplier: 1.25,
  },
  {
    id: 'Economy',
    title: 'Economy Class',
    subtitle: 'Warm hospitality in every seat',
    description:
      'Experience the benchmark of passenger service with attentive crew announcements, curated ICE entertainment playlists, and complimentary meals on every international route.',
    highlights: [
      'Warm welcome and full safety demonstration by trained crew',
      'Complimentary multi-course meal & beverage service',
      'Full ICE inflight entertainment & live route progress updates',
      'Earn full base Skywards Miles on every flight',
    ],
    diningNote: 'Complimentary freshly prepared main dishes and light refreshments.',
    loungeNote: 'Smooth group boarding organized cleanly by row number.',
    multiplier: 1.0,
  },
];

export const SKYWARDS_TIERS: SkywardsTier[] = [
  {
    id: 'Blue',
    threshold: '0 Tier Miles',
    bonusMultiplier: 1.0,
    gradient: 'from-[#1E3A5F] via-[#285082] to-[#132640]',
    summary: 'Your gateway into Emirates PTFS rewards from your very first international flight.',
    perks: [
      'Earn Skywards Miles on every scheduled worldwide route',
      'Instant digital Skywards member card via Discord',
      'Access to seasonal double-miles global route events',
    ],
  },
  {
    id: 'Silver',
    threshold: '15,000 Tier Miles',
    bonusMultiplier: 1.3,
    gradient: 'from-[#6B7280] via-[#9CA3AF] to-[#4B5563]',
    summary: 'Step into priority check-in, lounge previews, and 30% bonus miles.',
    perks: [
      '30% bonus Skywards Miles on all Emirates PTFS flights',
      'Priority Business Class check-in lanes at Dubai Terminal 3',
      'Complimentary seat preference reservation before boarding',
    ],
  },
  {
    id: 'Gold',
    threshold: '35,000 Tier Miles',
    bonusMultiplier: 1.75,
    gradient: 'from-[#C69C4E] via-[#E1BE74] to-[#8C6422]',
    summary: 'Signature golden-tier hospitality with lounge access and 75% bonus miles.',
    perks: [
      '75% bonus Skywards Miles on every flight across all cabins',
      'Guaranteed Business Lounge access & priority event boarding',
      'Complimentary cabin upgrade voucher every 5 flights',
    ],
  },
  {
    id: 'Platinum',
    threshold: '75,000 Tier Miles',
    bonusMultiplier: 2.0,
    gradient: 'from-[#2A2A2E] via-[#4C4C54] to-[#121215]',
    summary: 'Our highest invitation-grade tier with First Class privileges across six continents.',
    perks: [
      '100% bonus Skywards Miles on every Emirates PTFS flight',
      'Exclusive First Class Lounge & VIP escort at global gateways',
      'Direct invitation to private special-event routes and ceremonies',
    ],
  },
];

export const CAREER_ROLES: CareerRole[] = [
  {
    id: 'cabin-crew',
    title: 'Cabin Crew & Hospitality Host',
    department: 'Cabin Crew',
    location: 'Dubai Hub (DXB) · Global Routes',
    commitment: '2+ Weekly Flights',
    summary:
      'Deliver the signature Emirates PTFS onboard experience—welcoming passengers at the door, presenting safety briefings, and hosting First, Business, and Economy dining service.',
    requirements: [
      'Active member of the Emirates PTFS Discord server',
      'Polite, clear written communication and professional demeanor',
      'Completed Cabin Hospitality orientation training session',
    ],
    benefits: [
      'Official Emirates PTFS Crew uniform & Discord rank insignia',
      'Fast-track promotion pathway to Purser & Cabin Manager',
      'Double Skywards Miles when travelling off-duty',
    ],
  },
  {
    id: 'flight-officer',
    title: 'First Officer & Line Captain',
    department: 'Flight Operations',
    location: 'Global 6-Continent Network',
    commitment: '3+ Weekly Rotations',
    summary:
      'Command smooth departures, precision approaches, and punctual schedules across our Middle East and worldwide international routes with professional radio discipline.',
    requirements: [
      'Proven flight handling and standard departure/arrival skills',
      'Pass the Emirates PTFS Flight Checkride with a Training Captain',
      'Strong teamwork with Dispatch and Ground Operations',
    ],
    benefits: [
      'Command flagship international and special event flights',
      'Structured progression from Second Officer to Senior Captain',
      'Access to Flight Deck briefing channels and roster priority',
    ],
  },
  {
    id: 'ground-agent',
    title: 'Airport Services & Gate Coordinator',
    department: 'Ground Services',
    location: 'Dubai Terminal 3 · International Outstations',
    commitment: 'Flexible Schedule',
    summary:
      'Orchestrate seamless check-in counters, verify Skywards boarding passes, manage jetbridge boarding calls, and coordinate smooth apron turnarounds.',
    requirements: [
      'Friendly, organized approach during high-traffic boarding waves',
      'Familiarity with international airport layouts and gate guidance',
      'Active presence on Discord during scheduled flight openings',
    ],
    benefits: [
      'Key leadership visibility across every major hub departure',
      'Advancement path to Station Manager & Operations Director',
      'Exclusive Ground Operations badge and staff perks',
    ],
  },
  {
    id: 'events-media',
    title: 'Events, Media & Route Planner',
    department: 'Community & Events',
    location: 'Remote · Official Discord',
    commitment: 'Weekly Community Drops',
    summary:
      'Capture cinematic aviation photography, design promotional campaigns, and coordinate themed community group flights across our worldwide route map.',
    requirements: [
      'Creative eye for screenshots, video clips, or event design',
      'Collaborative attitude and reliable weekly contribution',
      'Passion for Emirates PTFS brand quality and community growth',
    ],
    benefits: [
      'Showcase your photography directly on Emirates PTFS campaigns',
      'Priority access to private media flights and sunset shoots',
      'Direct collaboration with Emirates Group PTFS leadership',
    ],
  },
];

export const TERMS_SECTIONS = [
  {
    id: 'non-affiliation',
    number: '01',
    title: 'Independent Virtual Airline & Non-Affiliation Disclaimer',
    paragraphs: [
      'Emirates PTFS (operated under the community banner Emirates Group PTFS) is an independent, fan-created virtual aviation community operating through our official Discord server.',
      'We are not affiliated with, sponsored by, authorized by, or endorsed by the real Emirates Airline, The Emirates Group, dnata, or any of their subsidiaries or partners. All real-world trademarks, trade names, and brand concepts remain the property of their respective owners.',
      'No real-world airline tickets, commercial air transport, or paid real-world travel services are sold or provided through this website. Every flight booking, boarding pass, cabin upgrade, and Skywards Mile shown on this website is strictly virtual and for entertainment purposes only.',
    ],
  },
  {
    id: 'community-conduct',
    number: '02',
    title: 'Community Membership & Discord Conduct',
    paragraphs: [
      'Official Emirates PTFS flights, gate announcements, crew rosters, and community events are coordinated exclusively through our verified Discord server (https://discord.gg/b8M2KZnSFq).',
      'All passengers, guests, and staff members must follow Discord Terms of Service and the Emirates PTFS server rulebook at all times. Harassment, discrimination, disruption of hosted flights, impersonation of staff, or sharing malicious links will result in immediate removal from the community.',
      'Members must maintain respectful, realistic, and welcoming aviation roleplay during check-in, boarding, cruising, and disembarkation.',
    ],
  },
  {
    id: 'virtual-bookings',
    number: '03',
    title: 'Virtual Flight Reservations & Boarding Policy',
    paragraphs: [
      'Flight schedules and worldwide routes displayed on the Emirates PTFS website represent our real-world inspired global network and community timetables. Exact event launch times and server links are announced in our Discord flight schedule channels.',
      'Digital boarding passes generated through this website serve as virtual reservation confirmations for community convenience. Gate assignments, cabin seating, and departure times may be adjusted by Operations Staff depending on live event conditions.',
      'Passengers who wish to reserve First Class or Business Class seats during high-demand flights may be required to check in via the Discord event thread ahead of boarding.',
    ],
  },
  {
    id: 'skywards-rules',
    number: '04',
    title: 'Skywards Virtual Loyalty Program',
    paragraphs: [
      'Skywards Miles and Tier status (Blue, Silver, Gold, and Platinum) are non-monetary virtual community points awarded for active attendance on hosted Emirates PTFS flights and official events.',
      'Skywards Miles hold zero cash value, cannot be exchanged for real currency, and are non-transferable between accounts unless explicitly approved by Senior Management during an official community promotion.',
      'Emirates Group PTFS reserves the right to audit, adjust, or reset virtual mileage balances in cases of abuse, false flight logging, or server rule violations.',
    ],
  },
  {
    id: 'careers-staff',
    number: '05',
    title: 'Crew Recruitment, Training & Staff Expectations',
    paragraphs: [
      'All Emirates PTFS roles—including Cabin Crew, Pilots, Ground Staff, and Media Coordinators—are unpaid volunteer community positions.',
      'Applicants must complete the required recruitment application and orientation check via our official Discord server. Staff members are expected to uphold high standards of hospitality, punctuality, and fairness toward every passenger.',
      'Leadership reserves the right to reassign or revoke staff privileges if an active crew member becomes inactive without notice or breaches community guidelines.',
    ],
  },
  {
    id: 'intellectual-property',
    number: '06',
    title: 'Media, Screenshots & Website Content',
    paragraphs: [
      'Original aviation photography, custom promotional artwork, and community graphics showcased on this website were created for Emirates PTFS community use. Unauthorized redistribution or claiming community photography as your own outside Emirates PTFS is prohibited.',
      'If you believe any community-submitted artwork requires attribution adjustment or removal, please contact the Emirates Group PTFS administration team directly through our Discord support channel.',
    ],
  },
  {
    id: 'privacy-safety',
    number: '07',
    title: 'Privacy & Local Browser Preferences',
    paragraphs: [
      'This website does not collect, store on external servers, or sell sensitive personal information. Preferences such as Light/Dark theme selection, chosen display language, and sample virtual reservations remain locally within your browser session.',
      'Never share real-world private information (passwords, home addresses, financial details, or personal phone numbers) inside community chat or Discord channels.',
    ],
  },
  {
    id: 'amendments',
    number: '08',
    title: 'Updates to These Terms & Contact',
    paragraphs: [
      'Emirates Group PTFS may revise these Terms & Conditions at any time to reflect new community features or improved moderation policies. Continued participation in Emirates PTFS flights and services indicates acceptance of the latest terms.',
      'For questions, feedback, or support inquiries, open a ticket in our official Discord community at https://discord.gg/b8M2KZnSFq.',
    ],
  },
];
