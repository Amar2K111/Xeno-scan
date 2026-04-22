const CONTENT_DATA_FR = {
  guides: [
    { 
      id: 'g1', 
      title: "Vérifier l'historique d'une occasion", 
      subtitle: "Guide d'achat", 
      icon: "search-circle", 
      color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1512314889357-e157c22f938d?q=80&w=300&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "Avant d'acheter, demandez le rapport Histovec (gratuit). Vérifiez la cohérence du kilométrage sur les anciens rapports de contrôle technique."
    },
    { 
      id: 'g2', 
      title: "Préparer sa voiture pour l'hiver", 
      subtitle: "Entretien", 
      icon: "snow", 
      color: "#0ea5e9",
      image: "https://images.unsplash.com/photo-1607204343234-23d3efa7f06f?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "Vérifiez l'état de votre batterie. Remplacez votre lave-glace par un mélange antigel et vérifiez vos pneus."
    },
    { 
      id: 'g3', 
      title: "Économiser 15% de carburant", 
      subtitle: "Eco-conduite", 
      icon: "leaf", 
      color: "#10b981",
      image: "https://images.unsplash.com/photo-1644246905181-c3753e9a82bd?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "Anticipez les ralentissements pour utiliser le frein moteur. Coupez le moteur lors d'arrêts de plus de 30 secondes."
    },
    { 
      id: 'g4', 
      title: "La courroie de distribution", 
      subtitle: "Mécanique", 
      icon: "settings", 
      color: "#ef4444",
      image: "https://plus.unsplash.com/premium_photo-1658527057580-f473648a16d9?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "C'est la pièce la plus critique. Si elle casse, le moteur est souvent détruit. Elle se change tous les 5 à 10 ans."
    },
    { 
      id: 'g5', 
      title: "Vendre sa voiture au meilleur prix", 
      subtitle: "Conseil", 
      icon: "cash", 
      color: "#8b5cf6",
      image: "https://plus.unsplash.com/premium_photo-1661290470322-a313098e7c2a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8dmVuZHJlJTIwdm9pdHVyZXxlbnwwfDB8MHx8fDA%3D",
      content: "Faites un nettoyage professionnel. Une voiture propre se vend 10 à 15% plus cher."
    }
  ],
  vraiFaux: [
    { 
      id: 'vf1', 
      title: "Le SP98 donne-t-il plus de puissance ?", 
      subtitle: "Carburant", 
      icon: "water", 
      color: "#3b82f6",
      image: "https://plus.unsplash.com/premium_photo-1661962311915-916344dcba01?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8Y2FyYnVyYW50fGVufDB8MHwwfHx8MA%3D%3D",
      content: "FAUX pour la majorité des voitures. Le SP98 est plus résistant à l'auto-inflammation. Il n'est utile que pour les sportives."
    },
    { 
      id: 'vf2', 
      title: "Chauffer le moteur à l'arrêt ?", 
      subtitle: "Mythe", 
      icon: "thermometer", 
      color: "#f97316",
      image: "https://plus.unsplash.com/premium_photo-1682141708282-3a4f7023e1bb?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "FAUX. Faire tourner un moteur au ralenti à froid est mauvais : la pression d'huile est basse."
    },
    { 
      id: 'vf3', 
      title: "L'électrique pollue plus que le diesel ?", 
      subtitle: "Écologie", 
      icon: "battery-charging", 
      color: "#10b981",
      image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "FAUX (sur le cycle de vie). Une voiture électrique devient plus propre après environ 30 000 km."
    },
    { 
      id: 'vf4', 
      title: "Les pneus 4 saisons sont parfaits ?", 
      subtitle: "Sécurité", 
      icon: "partly-sunny", 
      color: "#06b6d4",
      image: "https://images.unsplash.com/photo-1645445522156-9ac06bc7a767?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "VRAI ET FAUX. C'est un compromis. Ils n'égaleront jamais un pneu été pur ou un pneu neige pur."
    },
    { 
      id: 'vf5', 
      title: "La climatisation consomme trop ?", 
      subtitle: "Consommation", 
      icon: "ice-cream", 
      color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1587121892719-1711ec9cc798?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "VRAI. Elle peut augmenter la consommation de 10% en ville."
    }
  ],
  tendances: [
    { 
      id: 't1', 
      title: "Top 10 des voitures les plus fiables", 
      subtitle: "Classement 2024", 
      icon: "medal", 
      color: "#ef4444",
      image: "https://plus.unsplash.com/premium_photo-1664910416949-e3cee84a817e?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "Toyota et Lexus dominent encore les débats cette année. La fiabilité hybride reste inégalée."
    },
    { 
      id: 't2', 
      title: "L'invasion des marques chinoises", 
      subtitle: "Marché", 
      icon: "trending-up", 
      color: "#10b981",
      image: "https://images.unsplash.com/photo-1727098353953-929512ce7b90?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "MG, BYD, et Lynk & Co ne sont plus des inconnus. Ils bousculent les prix historiques."
    },
    { 
      id: 't3', 
      title: "Le futur du carburant de synthèse", 
      subtitle: "Innovation", 
      icon: "flask", 
      color: "#6366f1",
      image: "https://plus.unsplash.com/premium_photo-1692360473103-a64095c501e2?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "Porsche et Ferrari poussent pour les 'e-fuels' pour garder les moteurs thermiques neutres en carbone."
    },
    { 
      id: 't4', 
      title: "La fin des écrans géants ?", 
      subtitle: "Design", 
      icon: "desktop", 
      color: "#8b5cf6",
      image: "https://plus.unsplash.com/premium_photo-1661604158852-5ee4a9ab0e88?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "Certains constructeurs reviennent à des boutons physiques pour la sécurité."
    },
    { 
      id: 't5', 
      title: "Le boom des Youngtimers", 
      subtitle: "Collection", 
      icon: "car-sport", 
      color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1558528860-db33b3b26aa0?q=80&w=500&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      content: "Les voitures des années 90 voient leurs cotes exploser (E46, 205 GTI)."
    }
  ]
};

const CONTENT_DATA_EN = {
  guides: [
    { id: 'g1', title: "Check a used car's history", subtitle: "Buying guide", icon: "search-circle", color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=800",
      content: "Before buying, request the Histovec report (free). Check mileage consistency across previous inspection reports." },
    { id: 'g2', title: "Prepare your car for winter", subtitle: "Maintenance", icon: "snow", color: "#0ea5e9",
      image: "https://images.unsplash.com/photo-1486496146582-9ffcd0b2b2b7?q=80&w=800",
      content: "Check your battery. Replace washer fluid with antifreeze mix and check your tires." },
    { id: 'g3', title: "Save 15% on fuel", subtitle: "Eco-driving", icon: "leaf", color: "#10b981",
      image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800",
      content: "Anticipate slowdowns to use engine braking. Turn off the engine for stops over 30 seconds." },
    { id: 'g4', title: "The timing belt", subtitle: "Mechanics", icon: "settings", color: "#ef4444",
      image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=800",
      content: "It's the most critical part. If it breaks, the engine is often destroyed. Replace every 5 to 10 years." },
    { id: 'g5', title: "Sell your car at the best price", subtitle: "Advice", icon: "cash", color: "#8b5cf6",
      image: "https://images.unsplash.com/photo-1553440569-bcc63803a83d?q=80&w=800",
      content: "Get a professional clean. A clean car sells for 10 to 15% more." }
  ],
  vraiFaux: [
    { id: 'vf1', title: "Does SP98 give more power?", subtitle: "Fuel", icon: "water", color: "#3b82f6",
      image: "https://images.unsplash.com/photo-1599403213344-33824f29a007?q=80&w=800",
      content: "FALSE for most cars. SP98 resists auto-ignition better. Only useful for sportier cars." },
    { id: 'vf2', title: "Warm up the engine at idle?", subtitle: "Myth", icon: "thermometer", color: "#f97316",
      image: "https://images.unsplash.com/photo-1504215680048-b13c5483f99e?q=80&w=800",
      content: "FALSE. Idling a cold engine is bad: oil pressure is low." },
    { id: 'vf3', title: "Does electric pollute more than diesel?", subtitle: "Ecology", icon: "battery-charging", color: "#10b981",
      image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=800",
      content: "FALSE (over lifecycle). An electric car becomes cleaner after about 30,000 km." },
    { id: 'vf4', title: "Are all-season tires perfect?", subtitle: "Safety", icon: "partly-sunny", color: "#06b6d4",
      image: "https://images.unsplash.com/photo-1545093149-618ce3bcf49d?q=80&w=800",
      content: "BOTH. It's a compromise. They'll never match a pure summer or pure winter tire." },
    { id: 'vf5', title: "Does AC use too much?", subtitle: "Consumption", icon: "ice-cream", color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1520031441872-265e4ff70366?q=80&w=800",
      content: "TRUE. It can increase consumption by 10% in the city." }
  ],
  tendances: [
    { id: 't1', title: "Top 10 most reliable cars", subtitle: "2024 ranking", icon: "medal", color: "#ef4444",
      image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=800",
      content: "Toyota and Lexus still lead this year. Hybrid reliability remains unmatched." },
    { id: 't2', title: "The rise of Chinese brands", subtitle: "Market", icon: "trending-up", color: "#10b981",
      image: "https://images.unsplash.com/photo-1694632839446-e555776d755c?q=80&w=800",
      content: "MG, BYD, and Lynk & Co are no longer unknowns. They're shaking up historic prices." },
    { id: 't3', title: "The future of synthetic fuel", subtitle: "Innovation", icon: "flask", color: "#6366f1",
      image: "https://images.unsplash.com/photo-1619682817481-e994891cd1f5?q=80&w=800",
      content: "Porsche and Ferrari push for 'e-fuels' to keep combustion engines carbon neutral." },
    { id: 't4', title: "The end of giant screens?", subtitle: "Design", icon: "desktop", color: "#8b5cf6",
      image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=800",
      content: "Some brands are returning to physical buttons for safety." },
    { id: 't5', title: "The Youngtimer boom", subtitle: "Collection", icon: "car-sport", color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1541443131876-44b03de101c5?q=80&w=800",
      content: "90s cars are seeing their values soar (E46, 205 GTI)." }
  ]
};

const CONTENT_DATA_ES = {
  guides: [
    { id: 'g1', title: "Verificar el historial de un coche de ocasión", subtitle: "Guía de compra", icon: "search-circle", color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=800",
      content: "Antes de comprar, solicita el informe Histovec (gratis). Verifica la coherencia del kilometraje en informes de inspección anteriores." },
    { id: 'g2', title: "Preparar tu coche para el invierno", subtitle: "Mantenimiento", icon: "snow", color: "#0ea5e9",
      image: "https://images.unsplash.com/photo-1486496146582-9ffcd0b2b2b7?q=80&w=800",
      content: "Revisa la batería. Sustituye el líquido del limpiaparabrisas por anticongelante y revisa los neumáticos." },
    { id: 'g3', title: "Ahorrar un 15% de combustible", subtitle: "Eco-conducción", icon: "leaf", color: "#10b981",
      image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800",
      content: "Anticipa las frenadas para usar el freno motor. Apaga el motor en paradas de más de 30 segundos." },
    { id: 'g4', title: "La correa de distribución", subtitle: "Mecánica", icon: "settings", color: "#ef4444",
      image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=800",
      content: "Es la pieza más crítica. Si se rompe, el motor suele quedar destrozado. Se cambia cada 5 a 10 años." },
    { id: 'g5', title: "Vender tu coche al mejor precio", subtitle: "Consejo", icon: "cash", color: "#8b5cf6",
      image: "https://images.unsplash.com/photo-1553440569-bcc63803a83d?q=80&w=800",
      content: "Haz una limpieza profesional. Un coche limpio se vende un 10-15% más caro." }
  ],
  vraiFaux: [
    { id: 'vf1', title: "¿El SP98 da más potencia?", subtitle: "Combustible", icon: "water", color: "#3b82f6",
      image: "https://images.unsplash.com/photo-1599403213344-33824f29a007?q=80&w=800",
      content: "FALSO para la mayoría. El SP98 resiste mejor la autoinflamación. Solo útil en deportivos." },
    { id: 'vf2', title: "¿Calentar el motor en ralentí?", subtitle: "Mito", icon: "thermometer", color: "#f97316",
      image: "https://images.unsplash.com/photo-1504215680048-b13c5483f99e?q=80&w=800",
      content: "FALSO. Dejar el motor en ralentí en frío es malo: la presión del aceite es baja." },
    { id: 'vf3', title: "¿El eléctrico contamina más que el diésel?", subtitle: "Ecología", icon: "battery-charging", color: "#10b981",
      image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=800",
      content: "FALSO (en ciclo de vida). Un eléctrico es más limpio tras unos 30.000 km." },
    { id: 'vf4', title: "¿Los neumáticos 4 estaciones son perfectos?", subtitle: "Seguridad", icon: "partly-sunny", color: "#06b6d4",
      image: "https://images.unsplash.com/photo-1545093149-618ce3bcf49d?q=80&w=800",
      content: "VERDADERO Y FALSO. Es un compromiso. Nunca igualarán un neumático de verano o invierno puro." },
    { id: 'vf5', title: "¿El aire acondicionado consume demasiado?", subtitle: "Consumo", icon: "ice-cream", color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1520031441872-265e4ff70366?q=80&w=800",
      content: "VERDADERO. Puede aumentar el consumo un 10% en ciudad." }
  ],
  tendances: [
    { id: 't1', title: "Top 10 coches más fiables", subtitle: "Clasificación 2024", icon: "medal", color: "#ef4444",
      image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=800",
      content: "Toyota y Lexus siguen liderando este año. La fiabilidad híbrida es insuperable." },
    { id: 't2', title: "La invasión de las marcas chinas", subtitle: "Mercado", icon: "trending-up", color: "#10b981",
      image: "https://images.unsplash.com/photo-1694632839446-e555776d755c?q=80&w=800",
      content: "MG, BYD y Lynk & Co ya no son desconocidos. Están revolucionando los precios históricos." },
    { id: 't3', title: "El futuro del combustible sintético", subtitle: "Innovación", icon: "flask", color: "#6366f1",
      image: "https://images.unsplash.com/photo-1619682817481-e994891cd1f5?q=80&w=800",
      content: "Porsche y Ferrari apuestan por los 'e-fuels' para mantener los motores térmicos neutros en carbono." },
    { id: 't4', title: "¿El fin de las pantallas gigantes?", subtitle: "Diseño", icon: "desktop", color: "#8b5cf6",
      image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=800",
      content: "Algunos fabricantes vuelven a los botones físicos por seguridad." },
    { id: 't5', title: "El auge de los Youngtimers", subtitle: "Colección", icon: "car-sport", color: "#f59e0b",
      image: "https://images.unsplash.com/photo-1541443131876-44b03de101c5?q=80&w=800",
      content: "Los coches de los 90 ven dispararse sus cotizaciones (E46, 205 GTI)." }
  ]
};

export function getContentData(lang) {
  if (lang === 'fr') return CONTENT_DATA_FR;
  if (lang === 'es') return CONTENT_DATA_ES;
  return CONTENT_DATA_EN;
}

export const CONTENT_DATA = CONTENT_DATA_FR;