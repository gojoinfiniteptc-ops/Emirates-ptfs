export type LanguageCode = 'en' | 'ar' | 'fr' | 'es' | 'de' | 'hi' | 'ja' | 'zh';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'ar', label: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'fr', label: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'es', label: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'de', label: 'DE', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'hi', label: 'HI', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'ja', label: 'JA', nativeName: '日本語', dir: 'ltr' },
  { code: 'zh', label: 'ZH', nativeName: '中文', dir: 'ltr' },
];

export interface TranslationBundle {
  nav: {
    home: string;
    destinations: string;
    experience: string;
    skywards: string;
    careers: string;
    joinDiscord: string;
  };
  hero: {
    tagline: string;
    slide1Title: string;
    slide1Sub: string;
    slide2Title: string;
    slide2Sub: string;
    slide3Title: string;
    slide3Sub: string;
    slide4Title: string;
    slide4Sub: string;
    exploreCta: string;
    discordCta: string;
  };
  booking: {
    tabSearch: string;
    tabManage: string;
    tabStatus: string;
    tabCheckIn: string;
    from: string;
    to: string;
    date: string;
    cabin: string;
    passengers: string;
    searchBtn: string;
    resultsTitle: string;
    reserveSeat: string;
    noResults: string;
    refPlaceholder: string;
    retrieveBtn: string;
    checkInBtn: string;
    boardingPassTitle: string;
  };
  homeSections: {
    featuredTitle: string;
    featuredSub: string;
    skywardsKicker: string;
    skywardsTitle: string;
    skywardsSub: string;
    skywardsBtn: string;
    visionTitle: string;
    visionSub: string;
    communityTitle: string;
    communitySub: string;
    communityBtn: string;
  };
  pages: {
    destinationsTitle: string;
    destinationsSub: string;
    experienceTitle: string;
    experienceSub: string;
    skywardsTitle: string;
    skywardsSub: string;
    careersTitle: string;
    careersSub: string;
    termsTitle: string;
    termsSub: string;
    backHome: string;
  };
  footer: {
    tagline: string;
    exploreHeading: string;
    communityHeading: string;
    preferencesHeading: string;
    discordLabel: string;
    termsButton: string;
    lightMode: string;
    darkMode: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    nav: {
      home: 'Book',
      destinations: 'Where We Fly',
      experience: 'Experience',
      skywards: 'Skywards',
      careers: 'Careers',
      joinDiscord: 'Join Discord',
    },
    hero: {
      tagline: 'Fly Better with Emirates PTFS',
      slide1Title: 'Make Up Your Next Journey',
      slide1Sub: 'Step aboard Emirates PTFS for curated virtual luxury, punctual departures, and warm hospitality across the skies.',
      slide2Title: '16 Destinations in the Middle East & Beyond',
      slide2Sub: 'From our flagship Dubai hub to scenic coastal gateways, explore scheduled PTFS routes designed for unforgettable flying.',
      slide3Title: 'No, You Are Not Dreaming',
      slide3Sub: 'Private suites, twilight departures, and dedicated cabin hosts turning every virtual flight into an occasion.',
      slide4Title: 'You Have Arrived the Moment You Board',
      slide4Sub: 'Enjoy seamless check-in, ICE inflight entertainment, and Skywards PTFS rewards on every journey.',
      exploreCta: 'Explore Destinations',
      discordCta: 'Join Official Discord',
    },
    booking: {
      tabSearch: 'Search Flights',
      tabManage: 'Manage Booking',
      tabStatus: 'Flight Status',
      tabCheckIn: 'Check-In',
      from: 'Departure Airport',
      to: 'Arrival Airport',
      date: 'Departure Date',
      cabin: 'Cabin Class',
      passengers: 'Passengers',
      searchBtn: 'Search Flights',
      resultsTitle: 'Available Emirates PTFS Flights',
      reserveSeat: 'Reserve Seat',
      noResults: 'Showing our signature hub connections for your selected route.',
      refPlaceholder: 'Enter booking reference (e.g. EKP-2026)',
      retrieveBtn: 'Retrieve Booking',
      checkInBtn: 'Complete Online Check-In',
      boardingPassTitle: 'Emirates PTFS Digital Boarding Pass',
    },
    homeSections: {
      featuredTitle: 'Crafted for Every Mile in the Sky',
      featuredSub: 'Discover what makes Emirates PTFS the benchmark of hospitality, inflight entertainment, and community aviation.',
      skywardsKicker: 'Emirates Skywards PTFS',
      skywardsTitle: 'Earn Skywards Miles Every Day',
      skywardsSub: 'Collect virtual miles on every hosted flight, unlock Silver, Gold, and Platinum tiers, and enjoy priority lounge calls.',
      skywardsBtn: 'Explore Skywards',
      visionTitle: 'Tomorrow Brings Us All Closer',
      visionSub: 'Connecting pilots, cabin crew, and passengers from every timezone in one welcoming PTFS community.',
      communityTitle: 'Board Our Official Discord Community',
      communitySub: 'Receive live flight announcements, private server links, crew applications, and Skywards tier updates directly on Discord.',
      communityBtn: 'Join Emirates PTFS Discord',
    },
    pages: {
      destinationsTitle: 'Where We Fly',
      destinationsSub: 'Explore our Middle East hub and worldwide Emirates PTFS destinations across every region.',
      experienceTitle: 'The Emirates PTFS Experience',
      experienceSub: 'Award-inspired hospitality, refined dining, and world-class ICE inflight entertainment in every cabin.',
      skywardsTitle: 'Emirates Skywards PTFS',
      skywardsSub: 'Rewarding every takeoff with tiered privileges, bonus miles, and priority boarding.',
      careersTitle: 'Elevate Your Career',
      careersSub: 'One crew. One sky. Endless possibilities across Cabin Crew, Flight Operations, Ground Services, and Events.',
      termsTitle: 'Terms & Conditions',
      termsSub: 'Community guidelines, virtual reservation policies, and official non-affiliation notice for Emirates Group PTFS.',
      backHome: 'Back to Home',
    },
    footer: {
      tagline: 'Fly Better — Premier Virtual Aviation Community on PTFS.',
      exploreHeading: 'Explore Emirates PTFS',
      communityHeading: 'Community & Support',
      preferencesHeading: 'Appearance & Language',
      discordLabel: 'Official Discord Server',
      termsButton: 'Terms & Conditions',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
    },
  },
  ar: {
    nav: {
      home: 'احجز',
      destinations: 'وجهاتنا',
      experience: 'تجربة السفر',
      skywards: 'سكاي واردز',
      careers: 'الوظائف',
      joinDiscord: 'انضم لديسكورد',
    },
    hero: {
      tagline: 'تميّز دائمًا مع طيران الإمارات PTFS',
      slide1Title: 'اصنع رحلتك القادمة معنا',
      slide1Sub: 'استمتع بفخامة السفر الافتراضي والضيافة الراقية والمواعيد الدقيقة على متن رحلات الإمارات PTFS.',
      slide2Title: '١٦ وجهة في الشرق الأوسط والعالم',
      slide2Sub: 'من مقرنا الرئيسي في دبي إلى أجمل المطارات العالمية، استكشف شبكة رحلات PTFS المجدولة.',
      slide3Title: 'لا، أنت لا تحلم',
      slide3Sub: 'أجنحة خاصة وإقلاعات مسائية ساحرة وطاقم ضيافة مكرّس لجعل كل رحلة تجربة لا تُنسى.',
      slide4Title: 'تصل إلى وجهتك لحظة صعودك الطائرة',
      slide4Sub: 'تمتع بإجراءات سفر سلسة ونظام الترفيه الجوي ومكافآت سكاي واردز PTFS في كل رحلة.',
      exploreCta: 'استكشف الوجهات',
      discordCta: 'انضم إلى ديسكورد الرسمي',
    },
    booking: {
      tabSearch: 'البحث عن رحلات',
      tabManage: 'إدارة الحجز',
      tabStatus: 'حالة الرحلة',
      tabCheckIn: 'إنجاز إجراءات السفر',
      from: 'مطار المغادرة',
      to: 'مطار الوصول',
      date: 'تاريخ المغادرة',
      cabin: 'درجة السفر',
      passengers: 'المسافرون',
      searchBtn: 'ابحث عن الرحلات',
      resultsTitle: 'رحلات الإمارات PTFS المتاحة',
      reserveSeat: 'احجز مقعدك',
      noResults: 'نعرض لك أبرز رحلاتنا المجدولة من مقرنا الرئيسي.',
      refPlaceholder: 'أدخل رمز الحجز (مثال: EKP-2026)',
      retrieveBtn: 'استرجاع الحجز',
      checkInBtn: 'إتمام تسجيل الدخول',
      boardingPassTitle: 'بطاقة صعود الإمارات PTFS الرقمية',
    },
    homeSections: {
      featuredTitle: 'صُممت لكل ميل في السماء',
      featuredSub: 'اكتشف ما يجعل الإمارات PTFS المعيار الأرقى للضيافة والترفيه الجوي ومجتمع الطيران الافتراضي.',
      skywardsKicker: 'سكاي واردز الإمارات PTFS',
      skywardsTitle: 'اكسب أميال سكاي واردز كل يوم',
      skywardsSub: 'اجمع الأميال الافتراضية في كل رحلة وارتقِ إلى الفئة الفضية والذهبية والبلاتينية.',
      skywardsBtn: 'اكتشف سكاي واردز',
      visionTitle: 'الغد يقرّبنا أكثر',
      visionSub: 'نجمع الطيارين وطاقم الضيافة والمسافرين من كل أنحاء العالم في مجتمع PTFS واحد.',
      communityTitle: 'انضم إلى مجتمع ديسكورد الرسمي',
      communitySub: 'احصل على إعلانات الرحلات المباشرة وروابط السيرفر وطلبات التوظيف مباشرة عبر ديسكورد.',
      communityBtn: 'انضم إلى ديسكورد الإمارات PTFS',
    },
    pages: {
      destinationsTitle: 'وجهاتنا حول العالم',
      destinationsSub: 'استكشف مقرنا في الشرق الأوسط وشبكة وجهات الإمارات PTFS في كل الأقاليم.',
      experienceTitle: 'تجربة الإمارات PTFS',
      experienceSub: 'ضيافة فاخرة ومأكولات مختارة وأفضل ترفيه جوي في كل درجة سفر.',
      skywardsTitle: 'سكاي واردز الإمارات PTFS',
      skywardsSub: 'مكافآت حصرية ومزايا الفئات وأولوية الصعود مع كل إقلاع.',
      careersTitle: 'ارتقِ بمسيرتك المهنية',
      careersSub: 'طاقم واحد. سماء واحدة. إمكانيات لا حدود لها في الضيافة والعمليات الجوية والخدمات الأرضية.',
      termsTitle: 'الشروط والأحكام',
      termsSub: 'قواعد المجتمع وسياسات الحجز الافتراضي وإشعار عدم الانتساب الرسمي لمجموعة الإمارات PTFS.',
      backHome: 'العودة للرئيسية',
    },
    footer: {
      tagline: 'تميّز دائمًا — مجتمع الطيران الافتراضي الرائد على PTFS.',
      exploreHeading: 'استكشف الإمارات PTFS',
      communityHeading: 'المجتمع والدعم',
      preferencesHeading: 'المظهر واللغة',
      discordLabel: 'سيرفر ديسكورد الرسمي',
      termsButton: 'الشروط والأحكام',
      lightMode: 'الوضع الفاتح',
      darkMode: 'الوضع الداكن',
    },
  },
  fr: {
    nav: {
      home: 'Réserver',
      destinations: 'Destinations',
      experience: 'Expérience',
      skywards: 'Skywards',
      careers: 'Carrières',
      joinDiscord: 'Rejoindre Discord',
    },
    hero: {
      tagline: 'Voyagez mieux avec Emirates PTFS',
      slide1Title: 'Imaginez Votre Prochain Voyage',
      slide1Sub: 'Montez à bord d’Emirates PTFS pour un luxe virtuel d’exception, des départs ponctuels et un accueil chaleureux.',
      slide2Title: '16 Destinations au Moyen-Orient et au-delà',
      slide2Sub: 'De notre hub de Dubaï aux escales côtières, explorez nos liaisons PTFS programmées.',
      slide3Title: 'Non, Vous Ne Rêvez Pas',
      slide3Sub: 'Suites privées, décollages au crépuscule et équipage dédié pour transformer chaque vol virtuel.',
      slide4Title: 'Vous Êtes Arrivé Dès L’Embarquement',
      slide4Sub: 'Enregistrement fluide, divertissement ICE à bord et miles Skywards PTFS à chaque trajet.',
      exploreCta: 'Explorer les Destinations',
      discordCta: 'Discord Officiel',
    },
    booking: {
      tabSearch: 'Rechercher un vol',
      tabManage: 'Gérer la réservation',
      tabStatus: 'Statut du vol',
      tabCheckIn: 'Enregistrement',
      from: 'Départ',
      to: 'Destination',
      date: 'Date de départ',
      cabin: 'Classe de cabine',
      passengers: 'Passagers',
      searchBtn: 'Rechercher',
      resultsTitle: 'Vols Emirates PTFS Disponibles',
      reserveSeat: 'Réserver ce siège',
      noResults: 'Affichage de nos liaisons principales depuis le hub.',
      refPlaceholder: 'Référence de réservation (ex. EKP-2026)',
      retrieveBtn: 'Retrouver',
      checkInBtn: 'Valider l’enregistrement',
      boardingPassTitle: 'Carte d’Embarquement Emirates PTFS',
    },
    homeSections: {
      featuredTitle: 'Conçu Pour Chaque Mille dans le Ciel',
      featuredSub: 'Découvrez l’hospitalité, le divertissement à bord et la passion communautaire d’Emirates PTFS.',
      skywardsKicker: 'Emirates Skywards PTFS',
      skywardsTitle: 'Cumulez des Miles Skywards Chaque Jour',
      skywardsSub: 'Gagnez des miles virtuels sur chaque vol et débloquez les statuts Silver, Gold et Platinum.',
      skywardsBtn: 'Découvrir Skywards',
      visionTitle: 'Demain Nous Rapproche Tous',
      visionSub: 'Réunir pilotes, équipages de cabine et passagers dans une communauté PTFS accueillante.',
      communityTitle: 'Rejoignez Notre Communauté Discord',
      communitySub: 'Annonces de vols en direct, liens de serveur privé, recrutements et mises à jour Skywards.',
      communityBtn: 'Rejoindre le Discord Emirates PTFS',
    },
    pages: {
      destinationsTitle: 'Nos Destinations',
      destinationsSub: 'Explorez notre hub du Moyen-Orient et toutes nos escales Emirates PTFS.',
      experienceTitle: 'L’Expérience Emirates PTFS',
      experienceSub: 'Hospitalité raffinée, gastronomie soignée et divertissement ICE dans chaque cabine.',
      skywardsTitle: 'Emirates Skywards PTFS',
      skywardsSub: 'Récompensez chaque décollage avec des privilèges exclusifs et des miles bonus.',
      careersTitle: 'Élevez Votre Carrière',
      careersSub: 'Un équipage. Un ciel. Des possibilités infinies en cabine, cockpit, escale et événements.',
      termsTitle: 'Conditions Générales',
      termsSub: 'Règlement communautaire, réservations virtuelles et mention officielle de non-affiliation.',
      backHome: 'Retour à l’accueil',
    },
    footer: {
      tagline: 'Fly Better — Communauté d’aviation virtuelle d’excellence sur PTFS.',
      exploreHeading: 'Explorer Emirates PTFS',
      communityHeading: 'Communauté & Aide',
      preferencesHeading: 'Apparence & Langue',
      discordLabel: 'Serveur Discord Officiel',
      termsButton: 'Conditions Générales',
      lightMode: 'Mode Clair',
      darkMode: 'Mode Sombre',
    },
  },
  es: {
    nav: {
      home: 'Reservar',
      destinations: 'Destinos',
      experience: 'Experiencia',
      skywards: 'Skywards',
      careers: 'Carreras',
      joinDiscord: 'Unirse a Discord',
    },
    hero: {
      tagline: 'Vuela Mejor con Emirates PTFS',
      slide1Title: 'Crea Tu Próximo Viaje',
      slide1Sub: 'Sube a bordo de Emirates PTFS para disfrutar de lujo virtual, puntualidad y hospitalidad inigualable.',
      slide2Title: '16 Destinos en Oriente Medio y el Mundo',
      slide2Sub: 'Desde nuestro hub en Dubái hasta rutas costeras, explora todos nuestros vuelos programados en PTFS.',
      slide3Title: 'No, No Estás Soñando',
      slide3Sub: 'Suites privadas, despegues nocturnos y tripulación dedicada en cada vuelo comunitario.',
      slide4Title: 'Has Llegado Desde el Momento en que Embarcas',
      slide4Sub: 'Check-in fluido, entretenimiento ICE a bordo y recompensas Skywards PTFS en cada ruta.',
      exploreCta: 'Explorar Destinos',
      discordCta: 'Discord Oficial',
    },
    booking: {
      tabSearch: 'Buscar Vuelos',
      tabManage: 'Gestionar Reserva',
      tabStatus: 'Estado del Vuelo',
      tabCheckIn: 'Check-In',
      from: 'Origen',
      to: 'Destino',
      date: 'Fecha de salida',
      cabin: 'Clase',
      passengers: 'Pasajeros',
      searchBtn: 'Buscar Vuelos',
      resultsTitle: 'Vuelos Disponibles de Emirates PTFS',
      reserveSeat: 'Reservar Asiento',
      noResults: 'Mostrando nuestras conexiones principales desde el hub.',
      refPlaceholder: 'Código de reserva (ej. EKP-2026)',
      retrieveBtn: 'Consultar',
      checkInBtn: 'Completar Check-In',
      boardingPassTitle: 'Tarjeta de Embarque Emirates PTFS',
    },
    homeSections: {
      featuredTitle: 'Diseñado Para Cada Milla en el Cielo',
      featuredSub: 'Descubre la hospitalidad, el entretenimiento y la aviación comunitaria de Emirates PTFS.',
      skywardsKicker: 'Emirates Skywards PTFS',
      skywardsTitle: 'Gana Millas Skywards Cada Día',
      skywardsSub: 'Acumula millas virtuales en cada vuelo y desbloquea los niveles Silver, Gold y Platinum.',
      skywardsBtn: 'Explorar Skywards',
      visionTitle: 'El Mañana Nos Acerca a Todos',
      visionSub: 'Conectando pilotos, tripulación y pasajeros en una comunidad PTFS acogedora.',
      communityTitle: 'Únete a Nuestro Discord Oficial',
      communitySub: 'Recibe anuncios de vuelos, enlaces privados, solicitudes de tripulación y eventos.',
      communityBtn: 'Entrar al Discord Emirates PTFS',
    },
    pages: {
      destinationsTitle: 'Dónde Volamos',
      destinationsSub: 'Explora nuestro hub en Oriente Medio y los destinos globales de Emirates PTFS.',
      experienceTitle: 'La Experiencia Emirates PTFS',
      experienceSub: 'Hospitalidad de alto nivel, gastronomía y entretenimiento ICE en cada cabina.',
      skywardsTitle: 'Emirates Skywards PTFS',
      skywardsSub: 'Premiando cada despegue con privilegios exclusivos y millas de bonificación.',
      careersTitle: 'Eleva Tu Carrera',
      careersSub: 'Una tripulación. Un cielo. Infinitas posibilidades en Cabina, Operaciones y Eventos.',
      termsTitle: 'Términos y Condiciones',
      termsSub: 'Normas de la comunidad, políticas de reserva virtual y aviso oficial de no afiliación.',
      backHome: 'Volver al Inicio',
    },
    footer: {
      tagline: 'Fly Better — Comunidad líder de aviación virtual en PTFS.',
      exploreHeading: 'Explorar Emirates PTFS',
      communityHeading: 'Comunidad y Soporte',
      preferencesHeading: 'Apariencia e Idioma',
      discordLabel: 'Servidor Oficial de Discord',
      termsButton: 'Términos y Condiciones',
      lightMode: 'Modo Claro',
      darkMode: 'Modo Oscuro',
    },
  },
  de: {
    nav: {
      home: 'Buchen',
      destinations: 'Reiseziele',
      experience: 'Erlebnis',
      skywards: 'Skywards',
      careers: 'Karriere',
      joinDiscord: 'Discord beitreten',
    },
    hero: {
      tagline: 'Fly Better mit Emirates PTFS',
      slide1Title: 'Gestalten Sie Ihre Nächste Reise',
      slide1Sub: 'Erleben Sie virtuellen Luxus, pünktliche Abflüge und herzliche Gastfreundschaft bei Emirates PTFS.',
      slide2Title: '16 Ziele im Nahen Osten & Weltweit',
      slide2Sub: 'Von unserem Drehkreuz Dubai bis zu malerischen Küstenflughäfen auf PTFS.',
      slide3Title: 'Nein, Sie Träumen Nicht',
      slide3Sub: 'Private Suiten, stimmungsvolle Nachtstarts und eine engagierte Kabinencrew auf jedem Flug.',
      slide4Title: 'Angekommen Sobald Sie Einsteigen',
      slide4Sub: 'Reibungsloser Check-in, ICE-Bordunterhaltung und Skywards PTFS Meilen auf jeder Strecke.',
      exploreCta: 'Ziele entdecken',
      discordCta: 'Offizieller Discord',
    },
    booking: {
      tabSearch: 'Flüge suchen',
      tabManage: 'Buchung verwalten',
      tabStatus: 'Flugstatus',
      tabCheckIn: 'Check-in',
      from: 'Abflughafen',
      to: 'Zielflughafen',
      date: 'Abflugdatum',
      cabin: 'Reiseklasse',
      passengers: 'Passagiere',
      searchBtn: 'Flüge finden',
      resultsTitle: 'Verfügbare Emirates PTFS Flüge',
      reserveSeat: 'Sitz reservieren',
      noResults: 'Anzeige unserer wichtigsten Hub-Verbindungen.',
      refPlaceholder: 'Buchungscode (z. B. EKP-2026)',
      retrieveBtn: 'Aufrufen',
      checkInBtn: 'Online Check-in abschließen',
      boardingPassTitle: 'Emirates PTFS Bordkarte',
    },
    homeSections: {
      featuredTitle: 'Gemacht für Jede Meile am Himmel',
      featuredSub: 'Entdecken Sie Gastfreundschaft, Bordunterhaltung und Gemeinschaft bei Emirates PTFS.',
      skywardsKicker: 'Emirates Skywards PTFS',
      skywardsTitle: 'Sammeln Sie Täglich Skywards Meilen',
      skywardsSub: 'Sammeln Sie virtuelle Meilen und erreichen Sie die Statusstufen Silver, Gold und Platinum.',
      skywardsBtn: 'Skywards entdecken',
      visionTitle: 'Morgen Bringt Uns Alle Näher',
      visionSub: 'Piloten, Kabinencrew und Passagiere vereint in einer starken PTFS-Community.',
      communityTitle: 'Treten Sie Unserem Discord Bei',
      communitySub: 'Live-Flugankündigungen, private Serverlinks, Bewerbungen und Community-Events.',
      communityBtn: 'Emirates PTFS Discord öffnen',
    },
    pages: {
      destinationsTitle: 'Unsere Reiseziele',
      destinationsSub: 'Entdecken Sie unser Drehkreuz im Nahen Osten und globale Emirates PTFS Strecken.',
      experienceTitle: 'Das Emirates PTFS Erlebnis',
      experienceSub: 'Erstklassige Gastfreundschaft, Kulinarik und ICE-Unterhaltung in jeder Kabine.',
      skywardsTitle: 'Emirates Skywards PTFS',
      skywardsSub: 'Jeder Start bringt Bonusmeilen, Lounge-Vorteile und bevorzugtes Boarding.',
      careersTitle: 'Starten Sie Ihre Karriere',
      careersSub: 'Eine Crew. Ein Himmel. Vielfältige Rollen in Kabine, Cockpit, Bodenbetrieb und Events.',
      termsTitle: 'Allgemeine Geschäftsbedingungen',
      termsSub: 'Community-Richtlinien, virtuelle Buchungsregeln und offizieller Hinweis zur Unabhängigkeit.',
      backHome: 'Zur Startseite',
    },
    footer: {
      tagline: 'Fly Better — Führende virtuelle Airline-Community auf PTFS.',
      exploreHeading: 'Emirates PTFS entdecken',
      communityHeading: 'Community & Hilfe',
      preferencesHeading: 'Design & Sprache',
      discordLabel: 'Offizieller Discord-Server',
      termsButton: 'AGB & Bedingungen',
      lightMode: 'Heller Modus',
      darkMode: 'Dunkler Modus',
    },
  },
  hi: {
    nav: {
      home: 'बुक करें',
      destinations: 'गंतव्य',
      experience: 'अनुभव',
      skywards: 'स्काईवर्ड्स',
      careers: 'करियर',
      joinDiscord: 'डिस्कॉर्ड जुड़ें',
    },
    hero: {
      tagline: 'Emirates PTFS के साथ बेहतर उड़ान भरें',
      slide1Title: 'अपनी अगली यात्रा की शुरुआत करें',
      slide1Sub: 'Emirates PTFS पर शानदार वर्चुअल लक्ज़री, समय पर प्रस्थान और बेहतरीन आतिथ्य का अनुभव लें।',
      slide2Title: 'मध्य पूर्व और विश्व भर में 16 गंतव्य',
      slide2Sub: 'हमारे दुबई हब से लेकर खूबसूरत तटीय हवाई अड्डों तक PTFS मार्गों का अन्वेषण करें।',
      slide3Title: 'नहीं, आप सपना नहीं देख रहे',
      slide3Sub: 'प्राइवेट सुइट्स, शाम की उड़ानें और समर्पित केबिन क्रू हर उड़ान को खास बनाते हैं।',
      slide4Title: 'बोर्ड करते ही आपकी मंज़िल शुरू',
      slide4Sub: 'आसान चेक-इन, ICE इनफ्लाइट मनोरंजन और हर यात्रा पर स्काईवर्ड्स PTFS माइल्स पाएं।',
      exploreCta: 'गंतव्य देखें',
      discordCta: 'आधिकारिक डिस्कॉर्ड',
    },
    booking: {
      tabSearch: 'उड़ान खोजें',
      tabManage: 'बुकिंग प्रबंधित करें',
      tabStatus: 'उड़ान स्थिति',
      tabCheckIn: 'चेक-इन',
      from: 'प्रस्थान हवाई अड्डा',
      to: 'आगमन हवाई अड्डा',
      date: 'प्रस्थान तिथि',
      cabin: 'केबिन श्रेणी',
      passengers: 'यात्री',
      searchBtn: 'उड़ान खोजें',
      resultsTitle: 'उपलब्ध Emirates PTFS उड़ानें',
      reserveSeat: 'सीट आरक्षित करें',
      noResults: 'आपके मार्ग के लिए प्रमुख हब उड़ानें दिखाई जा रही हैं।',
      refPlaceholder: 'बुकिंग संदर्भ दर्ज करें (जैसे EKP-2026)',
      retrieveBtn: 'बुकिंग देखें',
      checkInBtn: 'ऑनलाइन चेक-इन पूरा करें',
      boardingPassTitle: 'Emirates PTFS डिजिटल बोर्डिंग पास',
    },
    homeSections: {
      featuredTitle: 'आसमान के हर मील के लिए तैयार',
      featuredSub: 'जानिए क्या Emirates PTFS को वर्चुअल एविएशन आतिथ्य का सर्वश्रेष्ठ मानक बनाता है।',
      skywardsKicker: 'Emirates Skywards PTFS',
      skywardsTitle: 'हर दिन स्काईवर्ड्स माइल्स कमाएं',
      skywardsSub: 'हर उड़ान पर वर्चुअल माइल्स अर्जित करें और सिल्वर, गोल्ड व प्लैटिनम स्तर अनलॉक करें।',
      skywardsBtn: 'स्काईवर्ड्स देखें',
      visionTitle: 'आने वाला कल हमें और करीब लाता है',
      visionSub: 'हर टाइमज़ोन के पायलट, केबिन क्रू और यात्रियों को एक समुदाय में जोड़ते हुए।',
      communityTitle: 'हमारे आधिकारिक डिस्कॉर्ड से जुड़ें',
      communitySub: 'लाइव उड़ान घोषणाएं, प्राइवेट सर्वर लिंक, क्रू आवेदन और इवेंट अपडेट सीधे डिस्कॉर्ड पर पाएं।',
      communityBtn: 'Emirates PTFS डिस्कॉर्ड जुड़ें',
    },
    pages: {
      destinationsTitle: 'हमारी उड़ानें कहाँ जाती हैं',
      destinationsSub: 'मध्य पूर्व हब और विश्वव्यापी Emirates PTFS गंतव्यों का अन्वेषण करें।',
      experienceTitle: 'Emirates PTFS अनुभव',
      experienceSub: 'हर केबिन में उत्कृष्ट आतिथ्य, स्वादिष्ट भोजन और विश्व-स्तरीय ICE मनोरंजन।',
      skywardsTitle: 'Emirates Skywards PTFS',
      skywardsSub: 'हर उड़ान के साथ बोनस माइल्स और प्राथमिकता बोर्डिंग का आनंद लें।',
      careersTitle: 'अपने करियर को नई ऊँचाई दें',
      careersSub: 'एक क्रू। एक आसमान। केबिन क्रू, फ्लाइट ऑपरेशंस और ग्राउंड सेवाओं में अवसर।',
      termsTitle: 'नियम एवं शर्तें',
      termsSub: 'Emirates Group PTFS के सामुदायिक दिशानिर्देश, वर्चुअल बुकिंग नीति और गैर-संबद्धता सूचना।',
      backHome: 'होम पर वापस जाएं',
    },
    footer: {
      tagline: 'Fly Better — PTFS पर प्रीमियम वर्चुअल एविएशन समुदाय।',
      exploreHeading: 'Emirates PTFS देखें',
      communityHeading: 'समुदाय और सहायता',
      preferencesHeading: 'थीम और भाषा',
      discordLabel: 'आधिकारिक डिस्कॉर्ड सर्वर',
      termsButton: 'नियम एवं शर्तें',
      lightMode: 'लाइट मोड',
      darkMode: 'डार्क मोड',
    },
  },
  ja: {
    nav: {
      home: '予約',
      destinations: '就航地',
      experience: '機内体験',
      skywards: 'スカイワーズ',
      careers: '採用情報',
      joinDiscord: 'Discordに参加',
    },
    hero: {
      tagline: 'Emirates PTFSで、より良い空の旅を',
      slide1Title: '次の旅を、ここから描く',
      slide1Sub: 'Emirates PTFSで上質なバーチャル体験、定時運航、温かいおもてなしをお楽しみください。',
      slide2Title: '中東と世界を結ぶ16の就航地',
      slide2Sub: 'ドバイ・ハブから海辺のリゾートまで、PTFSの定期路線をご案内します。',
      slide3Title: '夢ではありません',
      slide3Sub: 'プライベートスイート、黄昏の離陸、専任クルーが特別な空の旅を演出します。',
      slide4Title: '搭乗した瞬間から、旅は始まる',
      slide4Sub: 'スムーズなチェックイン、ICE機内エンターテインメント、スカイワーズ特典をお届けします。',
      exploreCta: '就航地を見る',
      discordCta: '公式Discordへ',
    },
    booking: {
      tabSearch: 'フライト検索',
      tabManage: '予約管理',
      tabStatus: '運航状況',
      tabCheckIn: 'チェックイン',
      from: '出発空港',
      to: '到着空港',
      date: '出発日',
      cabin: '搭乗クラス',
      passengers: '搭乗人数',
      searchBtn: 'フライトを検索',
      resultsTitle: 'Emirates PTFS 運航予定便',
      reserveSeat: '座席を予約',
      noResults: 'ハブ空港発着の主要便を表示しています。',
      refPlaceholder: '予約番号を入力 (例: EKP-2026)',
      retrieveBtn: '予約を表示',
      checkInBtn: 'オンラインチェックイン',
      boardingPassTitle: 'Emirates PTFS デジタル搭乗券',
    },
    homeSections: {
      featuredTitle: '空のすべてのマイルに上質を',
      featuredSub: 'Emirates PTFSのおもてなし、機内エンターテインメント、コミュニティの魅力をご紹介します。',
      skywardsKicker: 'Emirates Skywards PTFS',
      skywardsTitle: '毎日スカイワーズ・マイルを獲得',
      skywardsSub: '毎回のフライトでバーチャルマイルを貯めて、シルバー・ゴールド・プラチナを目指しましょう。',
      skywardsBtn: 'スカイワーズを見る',
      visionTitle: '明日は、私たちをもっと近づける',
      visionSub: '世界中のパイロット、客室乗務員、乗客がひとつにつながるPTFSコミュニティ。',
      communityTitle: '公式Discordコミュニティへ搭乗',
      communitySub: 'フライト案内、プライベートサーバー情報、クルー募集、最新イベントをDiscordでお届けします。',
      communityBtn: 'Emirates PTFS Discordに参加',
    },
    pages: {
      destinationsTitle: '就航地ネットワーク',
      destinationsSub: '中東ハブをはじめ、世界各地のEmirates PTFS路線をご紹介します。',
      experienceTitle: 'Emirates PTFSの機内体験',
      experienceSub: 'すべてのクラスで洗練されたおもてなし、機内食、ICEエンターテインメントをご提供。',
      skywardsTitle: 'Emirates Skywards PTFS',
      skywardsSub: '離陸のたびにボーナスマイルと優先搭乗特典が貯まります。',
      careersTitle: 'キャリアをさらなる高みへ',
      careersSub: 'ひとつのクルー、ひとつの空。客室乗務員、運航、地上職、イベントチームで募集中。',
      termsTitle: '利用規約',
      termsSub: 'Emirates Group PTFSのコミュニティ規約、バーチャル予約規定、非提携に関する公式表記。',
      backHome: 'ホームへ戻る',
    },
    footer: {
      tagline: 'Fly Better — PTFS最高峰のバーチャル航空コミュニティ。',
      exploreHeading: 'Emirates PTFSを探す',
      communityHeading: 'コミュニティとサポート',
      preferencesHeading: '外観と言語',
      discordLabel: '公式Discordサーバー',
      termsButton: '利用規約 (T&C)',
      lightMode: 'ライトモード',
      darkMode: 'ダークモード',
    },
  },
  zh: {
    nav: {
      home: '预订',
      destinations: '航线目的地',
      experience: '飞行体验',
      skywards: 'Skywards 会员',
      careers: '加入我们',
      joinDiscord: '加入 Discord',
    },
    hero: {
      tagline: '与 Emirates PTFS 一起飞悦卓越',
      slide1Title: '开启您的下一段精彩旅程',
      slide1Sub: '登上 Emirates PTFS，体验精致虚拟奢华、准点起飞与无微不至的空中待客之道。',
      slide2Title: '中东及全球 16 个精选目的地',
      slide2Sub: '从迪拜旗舰枢纽出发，探索遍布 PTFS 世界的定期航线与海滨门户。',
      slide3Title: '不，您并非在梦中',
      slide3Sub: '私人包间、暮色起飞与专业机组人员，让每一次虚拟飞行都成为难忘盛事。',
      slide4Title: '登机一刻，即已抵达',
      slide4Sub: '享受流畅值机、ICE 机上娱乐系统与每程可赚取的 Skywards PTFS 里程。',
      exploreCta: '探索目的地',
      discordCta: '官方 Discord',
    },
    booking: {
      tabSearch: '搜索航班',
      tabManage: '管理预订',
      tabStatus: '航班动态',
      tabCheckIn: '在线值机',
      from: '出发机场',
      to: '到达机场',
      date: '出发日期',
      cabin: '舱位等级',
      passengers: '乘客人数',
      searchBtn: '搜索航班',
      resultsTitle: '可预订的 Emirates PTFS 航班',
      reserveSeat: '预订座位',
      noResults: '为您展示来自迪拜枢纽的精选直飞航线。',
      refPlaceholder: '输入预订编号（例如 EKP-2026）',
      retrieveBtn: '查询预订',
      checkInBtn: '完成在线值机',
      boardingPassTitle: 'Emirates PTFS 电子登机牌',
    },
    homeSections: {
      featuredTitle: '为云端每一英里精心雕琢',
      featuredSub: '探索 Emirates PTFS 在空中服务、机上娱乐与虚拟航空社区中的卓越标准。',
      skywardsKicker: 'Emirates Skywards PTFS',
      skywardsTitle: '每一天都在赚取 Skywards 里程',
      skywardsSub: '搭乘官方航班累积虚拟里程，解锁银卡、金卡与白金卡专属礼遇。',
      skywardsBtn: '探索 Skywards',
      visionTitle: '明天让我们彼此更近',
      visionSub: '连接世界各地的飞行员、乘务组与乘客，共筑温暖包容的 PTFS 航空社区。',
      communityTitle: '加入我们的官方 Discord 社区',
      communitySub: '获取实时航班通知、私服链接、机组招募与 Skywards 会员升级资讯。',
      communityBtn: '加入 Emirates PTFS Discord',
    },
    pages: {
      destinationsTitle: '我们的航线网络',
      destinationsSub: '探索中东旗舰枢纽与遍布全球的 Emirates PTFS 目的地。',
      experienceTitle: 'Emirates PTFS 飞行体验',
      experienceSub: '各舱位均提供星级空中礼遇、精选美馔与卓越的 ICE 机上娱乐。',
      skywardsTitle: 'Emirates Skywards PTFS',
      skywardsSub: '每一次起飞都能收获奖励里程、贵宾厅优先权与专属礼遇。',
      careersTitle: '成就您的航空梦想',
      careersSub: '同一机组，同一片蓝天。涵盖客舱乘务、飞行运行、地勤服务与活动策划。',
      termsTitle: '条款与条件',
      termsSub: 'Emirates Group PTFS 社区准则、虚拟预订政策及官方非关联声明。',
      backHome: '返回首页',
    },
    footer: {
      tagline: 'Fly Better — PTFS 旗舰虚拟航空社区。',
      exploreHeading: '探索 Emirates PTFS',
      communityHeading: '社区与支持',
      preferencesHeading: '外观与语言',
      discordLabel: '官方 Discord 服务器',
      termsButton: '条款与条件 (T&C)',
      lightMode: '浅色模式',
      darkMode: '深色模式',
    },
  },
};
