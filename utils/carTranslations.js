/**
 * Local dictionary for translating car info to English.
 * Used when target language is English but stored data was scanned in French or Spanish.
 * Case-insensitive matching. Order matters: longer phrases first.
 */

const FR_TO_EN = [
  // Engine & powertrain
  ['Moteur Thermique', 'Thermal engine'],
  ['Moteur Électrique', 'Electric motor'],
  ['Moteur électrique', 'Electric motor'],
  ['Synchrone intégré à la boîte', 'Synchronous integrated in gearbox'],
  ['intégré à la boîte', 'integrated in gearbox'],
  ['Système Combiné', 'Combined system'],
  ['Hybride Rechargeable PHEV', 'Plug-in Hybrid PHEV'],
  ['Puissance totale', 'Total power'],
  ['Puissance thermique', 'Thermal power'],
  ['Puissance électrique', 'Electric power'],
  ['Couple total combiné', 'Total combined torque'],
  ['Couple moteur thermique', 'Thermal engine torque'],
  ['Couple moteur électrique', 'Electric motor torque'],
  ['Couple total', 'Total torque'],
  ['jusqu\'à', 'up to'],
  ['Régime max', 'Max rpm'],
  [' tr/min', ' rpm'],
  ['dès ', 'from '],
  ['Caractéristique :', 'Characteristic:'],
  ['frugalité', 'fuel efficiency'],
  ['Architecture :', 'Architecture:'],
  ['cylindres en ligne', 'inline cylinders'],

  // Transmission & drivetrain
  ['Transmission intégrale', 'All-wheel drive'],
  ['Agilité accrue', 'Increased agility'],
  ['Propulsion pure', 'Pure rear-wheel drive'],
  ['Traction avant (FWD)', 'Front-wheel drive (FWD)'],
  ['Traction avant', 'Front-wheel drive'],
  ['Manuelle à 5 rapports', '5-speed manual'],
  ['Manuelle à 6 rapports', '6-speed manual'],
  [' rapports avec Drivelogic', ' speeds with Drivelogic'],
  ['8 rapports', '8 speeds'],
  [' rapports', ' speeds'],
  ['Aide au démarrage en côte', 'Hill start assist'],

  // Performance
  ['secondes', 'seconds'],
  ['Limitée', 'Limited'],
  ['Pack Expérience M', 'M Driver\'s Package'],
  ['Mode Électrique seul', 'Electric-only mode'],
  ['Vitesse maximale', 'Top speed'],
  ['départ arrêté', 'standing start'],
  ['Poids à vide', 'Curb weight'],
  ['Rapport poids/puissance', 'Power-to-weight ratio'],
  [' kg/ch', ' kg/hp'],

  // Body & dimensions
  ['Berline', 'Sedan'],
  ['Break Touring', 'Touring'],
  ['Citadine 5 portes', '5-door hatchback'],
  ['Longueur :', 'Length:'],
  ['Largeur :', 'Width:'],
  ['Empattement :', 'Wheelbase:'],

  // Fuel & energy
  ['Autonomie électrique', 'Electric range'],
  ['Autonomie totale', 'Total range'],
  ['avec un plein', 'on a full tank'],
  ['Mixte WLTP', 'WLTP combined'],
  ['Mixte NEDC', 'NEDC combined'],
  ['Réel constaté', 'Real-world'],
  ['Réservoir', 'Tank'],
  [' Litres', ' Liters'],
  ['Électrique :', 'Electric:'],
  ['Batterie :', 'Battery:'],

  // Features & equipment
  ['Toit en carbone de série', 'Carbon roof standard'],
  ['Volant M avec touches M1/M2 rouges', 'M steering wheel with red M1/M2 buttons'],
  ['Disponible via palette gauche', 'Available via left paddle'],
  ['Palette gauche', 'Left paddle'],
  ['Palette', 'Paddle'],
  ['Freins M Compound (Acier', 'M Compound brakes (Steel'],
  ['Freins M Carbone-Céramique', 'M Carbon-Ceramic brakes'],
  ['Étriers Bleus', 'Blue calipers'],
  ['Étriers Rouges', 'Red calipers'],
  ['Étriers Dorés', 'Gold calipers'],
  ['Acier)', 'Steel)'],
  ['Option ', 'Optional '],
  ['Système tactile', 'Touchscreen system'],
  ['Design Phase 2 avec calandre affinée', 'Phase 2 design with refined grille'],
  ['calandre affinée', 'refined grille'],
  ['Carte Renault mains-libres', 'Renault hands-free card'],
  ['mains-libres', 'hands-free'],
  ['Régulateur et limiteur de vitesse', 'Cruise control and speed limiter'],
  ['étoiles au crash-test', 'stars in crash test'],
  ['Plastiques moussés en partie haute', 'Soft-touch plastics in upper section'],
  ['sellerie tissu haute densité', 'high-density fabric upholstery'],
  ['inserts en Fibre de Carbone', 'Carbon Fiber inserts'],
  ['Fibre de Carbone', 'Carbon Fiber'],
  ['Calandre', 'Grille'],
  ['avec signature', 'with signature'],

  // Market & availability
  ['Prix de base', 'Base price'],
  ['Jusqu\'à', 'Up to'],
  ['avec options', 'with options'],
  ['Présent', 'Present'],
  ['Disponible', 'Available'],
  ['Sortie fin', 'Release end of'],
  ['Fin ', 'End of '],
  ['Marché de l\'occasion', 'Used car market'],
  ['marché de l\'occasion', 'used car market'],
  ['Très large disponibilité', 'Widely available'],
  ['sur le marché de l\'occasion', 'on the used car market'],

  // Descriptions & history
  ['usage quotidien', 'daily use'],
  ['Grand Tourisme', 'Grand Touring'],
  ['Performance extrême', 'Extreme performance'],
  ['Jeunes permis', 'New drivers'],
  ['navetteurs quotidiens', 'Daily commuters'],
  ['usage extra-urbain', 'Extra-urban use'],
  ['berlines sportives', 'sports sedans'],
  ['berline', 'sedan'],
  ['référence mondiale', 'world reference'],
  ['Première M5 électrifiée', 'First electrified M5'],
  ['héritière du moteur', 'inheriting the engine'],
  ['adapté à une berline', 'adapted for a sedan'],
  ['groupe motopropulseur', 'powertrain'],
  ['La citadine française par excellence', 'The quintessential French hatchback'],
  ['citadine française', 'French hatchback'],
  ['par excellence', 'par excellence'],
  ['réputée pour', 'renowned for'],
  ['économie à la pompe', 'fuel economy'],
  ['à la pompe', 'at the pump'],
  ['Best-seller', 'Best-seller'],
  ['lignée', 'lineage'],
  ['domine le marché', 'dominates the market'],
  ['marché français', 'French market'],
  ['depuis ', 'since '],
  ['La lignée', 'The lineage'],

  // Emissions & misc
  ['Note :', 'Note:'],
  ['Excellent couple pour les reprises urbaines', 'Excellent torque for urban driving'],
  ['reprises urbaines', 'urban driving'],
  ['Mode ECO', 'ECO mode'],
  ['optimisation moteur', 'engine optimization'],
  ['Disponible via', 'Available via'],
  ['via palette', 'via paddle'],
  ['Toit carbone', 'Carbon roof'],
  ['Volant M spécifique', 'M-specific steering wheel'],
  ['Crit\'Air', 'Crit\'Air'],
  ['Net', 'Net'],
  ['Teintes classiques', 'Classic shades'],
];

const ES_TO_EN = [
  // Engine & powertrain
  ['Motor térmico', 'Thermal engine'],
  ['Motor eléctrico', 'Electric motor'],
  ['Sistema combinado', 'Combined system'],
  ['Híbrido enchufable PHEV', 'Plug-in Hybrid PHEV'],
  ['Potencia total', 'Total power'],
  ['Potencia térmica', 'Thermal power'],
  ['Potencia eléctrica', 'Electric power'],
  ['Par total combinado', 'Total combined torque'],
  ['Par motor térmico', 'Thermal engine torque'],
  ['Par motor eléctrico', 'Electric motor torque'],
  ['Par total', 'Total torque'],
  ['hasta', 'up to'],
  ['régimen máximo', 'Max rpm'],
  [' rpm', ' rpm'],
  ['desde ', 'from '],
  ['Característica:', 'Characteristic:'],
  ['cilindros en línea', 'inline cylinders'],

  // Transmission & drivetrain
  ['Tracción integral', 'All-wheel drive'],
  ['Mayor agilidad', 'Increased agility'],
  ['Tracción trasera pura', 'Pure rear-wheel drive'],
  ['Tracción delantera (FWD)', 'Front-wheel drive (FWD)'],
  ['Tracción delantera', 'Front-wheel drive'],
  ['Manual de 5 velocidades', '5-speed manual'],
  ['Manual de 6 velocidades', '6-speed manual'],
  [' velocidades con Drivelogic', ' speeds with Drivelogic'],
  ['8 velocidades', '8 speeds'],
  [' velocidades', ' speeds'],
  ['Asistencia al arranque en pendiente', 'Hill start assist'],

  // Performance
  ['segundos', 'seconds'],
  ['Limitada', 'Limited'],
  ['Pack Experiencia M', 'M Driver\'s Package'],
  ['Modo solo eléctrico', 'Electric-only mode'],
  ['Velocidad máxima', 'Top speed'],
  ['salida parada', 'standing start'],
  ['Peso en vacío', 'Curb weight'],
  ['Relación peso/potencia', 'Power-to-weight ratio'],
  [' kg/cv', ' kg/hp'],

  // Body & dimensions
  ['Berlina', 'Sedan'],
  ['Familiar', 'Touring'],
  ['Compacto 5 puertas', '5-door hatchback'],
  ['Longitud:', 'Length:'],
  ['Anchura:', 'Width:'],
  ['Distancia entre ejes:', 'Wheelbase:'],

  // Fuel & energy
  ['Autonomía eléctrica', 'Electric range'],
  ['Autonomía total', 'Total range'],
  ['con un depósito lleno', 'on a full tank'],
  ['Mixto WLTP', 'WLTP combined'],
  ['Mixto NEDC', 'NEDC combined'],
  ['Real constatado', 'Real-world'],
  ['Depósito', 'Tank'],
  [' litros', ' liters'],
  ['Eléctrico:', 'Electric:'],
  ['Batería:', 'Battery:'],

  // Features & equipment
  ['Techo de carbono de serie', 'Carbon roof standard'],
  ['Volante M con botones M1/M2 rojos', 'M steering wheel with red M1/M2 buttons'],
  ['Paleta izquierda', 'Left paddle'],
  ['Paleta', 'Paddle'],
  ['Acero)', 'Steel)'],
  ['Opción ', 'Optional '],
  ['Sistema táctil', 'Touchscreen system'],
  ['calandra afinada', 'refined grille'],
  ['Control de crucero y limitador de velocidad', 'Cruise control and speed limiter'],
  ['estrellas en crash test', 'stars in crash test'],
  ['Plásticos acolchados', 'Soft-touch plastics'],
  ['tapicería de tela', 'fabric upholstery'],
  ['alta densidad', 'high density'],
  ['inserciones de Fibra de Carbono', 'Carbon Fiber inserts'],
  ['Fibra de Carbono', 'Carbon Fiber'],
  ['Calandra', 'Grille'],

  // Market & availability
  ['Precio base', 'Base price'],
  ['Hasta', 'Up to'],
  ['con opciones', 'with options'],
  ['Presente', 'Present'],
  ['Disponible', 'Available'],
  ['Lanzamiento', 'Release'],
  ['fin de', 'end of'],
  ['Mercado de ocasión', 'Used car market'],
  ['mercado de ocasión', 'used car market'],
  ['Muy amplia disponibilidad', 'Widely available'],
  ['en el mercado de ocasión', 'on the used car market'],

  // Descriptions & history
  ['uso diario', 'daily use'],
  ['Gran Turismo', 'Grand Touring'],
  ['rendimiento extremo', 'Extreme performance'],
  ['conductores noveles', 'New drivers'],
  ['usuarios diarios', 'Daily commuters'],
  ['uso extraurbano', 'Extra-urban use'],
  ['berlinas deportivas', 'sports sedans'],
  ['berlina', 'sedan'],
  ['referencia mundial', 'world reference'],
  ['Primera M5 electrificada', 'First electrified M5'],
  ['heredera del motor', 'inheriting the engine'],
  ['adaptado a una berlina', 'adapted for a sedan'],
  ['grupo propulsor', 'powertrain'],
  ['La berlina francesa por excelencia', 'The quintessential French hatchback'],
  ['reconocida por', 'renowned for'],
  ['economía en combustible', 'fuel economy'],
  ['en combustible', 'at the pump'],
  ['Best-seller', 'Best-seller'],
  ['linaje', 'lineage'],
  ['domina el mercado', 'dominates the market'],
  ['mercado francés', 'French market'],
  ['desde ', 'since '],
  ['El linaje', 'The lineage'],

  // Misc
  ['Nota:', 'Note:'],
  ['Par excelente para reprises urbanas', 'Excellent torque for urban driving'],
  ['Modo ECO', 'ECO mode'],
  ['optimización del motor', 'engine optimization'],
  ['Disponible vía', 'Available via'],
  ['vía paleta', 'via paddle'],
  ['Techo carbono', 'Carbon roof'],
  ['Volante M específico', 'M-specific steering wheel'],
  ['Tonos clásicos', 'Classic shades'],
];

/**
 * Translates a single string to English (French or Spanish) using the local dictionaries.
 * @param {string} str - Input string (may contain French)
 * @returns {string} - Translated string
 */
function applyDictionary(str, dictionary) {
  let result = str;
  for (const [from, to] of dictionary) {
    const regex = new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, to);
  }
  return result;
}

export function translateStringToEn(str) {
  if (typeof str !== 'string') return str;
  return applyDictionary(applyDictionary(str, FR_TO_EN), ES_TO_EN);
}

/** @deprecated Use translateStringToEn */
export function translateStringFrToEn(str) {
  return translateStringToEn(str);
}

/**
 * Recursively translates all string values in a car data object to English (FR/ES → EN).
 * @param {*} data - Car data (object, array, or primitive)
 * @returns {*} - New structure with translated strings (shallow copy for objects/arrays)
 */
export function translateCarDataToEn(data) {
  if (typeof data === 'string') {
    return translateStringToEn(data);
  }
  if (Array.isArray(data)) {
    return data.map((item) => translateCarDataToEn(item));
  }
  if (data && typeof data === 'object') {
    const result = {};
    for (const key of Object.keys(data)) {
      result[key] = translateCarDataToEn(data[key]);
    }
    return result;
  }
  return data;
}

/** @deprecated Use translateCarDataToEn */
export function translateCarDataFrToEn(data) {
  return translateCarDataToEn(data);
}
