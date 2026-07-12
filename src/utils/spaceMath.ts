// Constants and math functions for the Inner and Outer Solar System Simulator

export interface CelestialBodyData {
  id: string;
  name: string;
  realDistanceAU: number; // in Astronomical Units (AU)
  realRadiusKM: number;   // in Kilometers (KM)
  orbitalPeriodDays: number; // Orbital period in Earth days
  rotationPeriodHours: number; // Rotation on its axis in hours
  color: string;          // Primary color for rendering
  emissiveColor?: string; // Glowing color for Sun
  description: string;    // Brief description in French
  stats: {
    distanceSunReal: string; // Text representation of distance
    radiusReal: string;     // Text representation of radius
    gravity: string;        // Gravity in m/s^2
    tempRange: string;      // Temperature range in °C
    moons: number;          // Number of moons
    funFact: string;        // Fun fact in French
  };
}

export const CELESTIAL_BODIES: CelestialBodyData[] = [
  {
    id: "sun",
    name: "Soleil",
    realDistanceAU: 0,
    realRadiusKM: 696340,
    orbitalPeriodDays: 1, // Static at center
    rotationPeriodHours: 609.6, // 25.4 Earth days
    color: "#ffdd00",
    emissiveColor: "#ff5500",
    description: "L'étoile centrale de notre système solaire. Elle représente 99,86 % de la masse totale du système et fournit la lumière et la chaleur nécessaires à la vie sur Terre.",
    stats: {
      distanceSunReal: "0 km",
      radiusReal: "696 340 km",
      gravity: "274 m/s²",
      tempRange: "15 000 000 °C (centre) / 5 500 °C (surface)",
      moons: 0,
      funFact: "La lumière du Soleil met environ 8 minutes et 20 secondes pour nous parvenir sur Terre."
    }
  },
  {
    id: "mercury",
    name: "Mercure",
    realDistanceAU: 0.39,
    realRadiusKM: 2439.7,
    orbitalPeriodDays: 87.97,
    rotationPeriodHours: 1407.6, // 58.6 Earth days
    color: "#8a8d8f",
    description: "La planète la plus proche du Soleil et la plus petite du système solaire interne. Dépourvue d'atmosphère significative, elle subit des écarts thermiques extrêmes.",
    stats: {
      distanceSunReal: "57,9 millions km (0,39 UA)",
      radiusReal: "2 439 km (0,38 Terre)",
      gravity: "3,7 m/s²",
      tempRange: "-180 °C à 430 °C",
      moons: 0,
      funFact: "Une année sur Mercure ne dure que 88 jours terrestres, mais une seule journée (jour solaire) y dure 176 jours terrestres."
    }
  },
  {
    id: "venus",
    name: "Vénus",
    realDistanceAU: 0.72,
    realRadiusKM: 6051.8,
    orbitalPeriodDays: 224.7,
    rotationPeriodHours: -5832.5, // Retrograde rotation
    color: "#e3bb76",
    description: "Souvent qualifiée de 'sœur jumelle' de la Terre en raison de sa taille, elle est enveloppée d'une atmosphère dense de CO₂ provoquant un effet de serre incontrôlé.",
    stats: {
      distanceSunReal: "108,2 millions km (0,72 UA)",
      radiusReal: "6 051 km (0,95 Terre)",
      gravity: "8,87 m/s²",
      tempRange: "460 °C en moyenne",
      moons: 0,
      funFact: "Vénus tourne sur elle-même dans le sens inverse de la plupart des autres planètes (rotation rétrograde) et très lentement."
    }
  },
  {
    id: "earth",
    name: "Terre",
    realDistanceAU: 1.0,
    realRadiusKM: 6371.0,
    orbitalPeriodDays: 365.26,
    rotationPeriodHours: 24,
    color: "#2b82c9",
    description: "Notre planète bleue, la seule connue pour abriter la vie. Elle possède une atmosphère riche en azote et oxygène, et de vastes océans d'eau liquide.",
    stats: {
      distanceSunReal: "149,6 millions km (1,0 UA)",
      radiusReal: "6 371 km",
      gravity: "9,81 m/s²",
      tempRange: "-89 °C à 58 °C",
      moons: 1,
      funFact: "La Terre n'est pas une sphère parfaite ; sa rotation rapide provoque un léger aplatissement aux pôles."
    }
  },
  {
    id: "moon",
    name: "Lune",
    realDistanceAU: 1.0,
    realRadiusKM: 1737.4,
    orbitalPeriodDays: 27.32,
    rotationPeriodHours: 655.7,
    color: "#b0b3b5",
    description: "L'unique satellite naturel de la Terre. Elle influence les marées océaniques et stabilise l'inclinaison de l'axe de rotation terrestre.",
    stats: {
      distanceSunReal: "384 400 km (de la Terre)",
      radiusReal: "1 737 km (0,27 Terre)",
      gravity: "1,62 m/s²",
      tempRange: "-130 °C à 120 °C",
      moons: 0,
      funFact: "La Lune est en rotation synchrone avec la Terre, ce qui signifie qu'elle nous présente toujours la même face."
    }
  },
  {
    id: "mars",
    name: "Mars",
    realDistanceAU: 1.52,
    realRadiusKM: 3389.5,
    orbitalPeriodDays: 686.98,
    rotationPeriodHours: 24.6,
    color: "#c1440e",
    description: "La planète rouge. Son sol est riche en oxyde de fer, ce qui lui donne cette couleur caractéristique. Elle possède le plus grand volcan du système solaire, Olympus Mons.",
    stats: {
      distanceSunReal: "227,9 millions km (1,52 UA)",
      radiusReal: "3 389 km (0,53 Terre)",
      gravity: "3,71 m/s²",
      tempRange: "-140 °C à 20 °C",
      moons: 2,
      funFact: "Mars abrite le mont Olympe, un volcan bouclier trois fois plus haut que le mont Everest."
    }
  },
  {
    id: "jupiter",
    name: "Jupiter",
    realDistanceAU: 5.20,
    realRadiusKM: 69911,
    orbitalPeriodDays: 4332.59,
    rotationPeriodHours: 9.9,
    color: "#b07f35",
    description: "La plus grande planète du système solaire. C'est une géante gazeuse principalement composée d'hydrogène et d'hélium, célèbre pour sa Grande Tache Rouge, un ouragan géant actif depuis des siècles.",
    stats: {
      distanceSunReal: "778,5 millions km (5,2 UA)",
      radiusReal: "69 911 km (11 Terres)",
      gravity: "24,79 m/s²",
      tempRange: "-108 °C moyenne",
      moons: 95,
      funFact: "Jupiter tourne sur elle-même plus vite que n'importe quelle autre planète, bouclant une rotation en moins de 10 heures."
    }
  },
  {
    id: "saturn",
    name: "Saturne",
    realDistanceAU: 9.58,
    realRadiusKM: 58232,
    orbitalPeriodDays: 10759.22,
    rotationPeriodHours: 10.7,
    color: "#e2bf7d",
    description: "La deuxième plus grande planète du système solaire. Cette géante gazeuse est célèbre pour son majestueux système d'anneaux composé de particules de glace et de poussières.",
    stats: {
      distanceSunReal: "1,43 milliard km (9,58 UA)",
      radiusReal: "58 232 km (9 Terres)",
      gravity: "10,44 m/s²",
      tempRange: "-139 °C moyenne",
      moons: 146,
      funFact: "Saturne est si peu dense que si on pouvait la plonger dans une baignoire géante remplie d'eau, elle flotterait."
    }
  },
  {
    id: "uranus",
    name: "Uranus",
    realDistanceAU: 19.22,
    realRadiusKM: 25362,
    orbitalPeriodDays: 30688.5,
    rotationPeriodHours: -17.2,
    color: "#4b70dd",
    description: "Une géante de glace de couleur cyan due au méthane de son atmosphère. Sa caractéristique la plus frappante est son axe de rotation très incliné, qui est presque parallèle à son orbite.",
    stats: {
      distanceSunReal: "2,87 milliards km (19,2 UA)",
      radiusReal: "25 362 km (4 Terres)",
      gravity: "8,69 m/s²",
      tempRange: "-197 °C moyenne",
      moons: 28,
      funFact: "Uranus tourne sur le côté comme une boule de bowling roulant autour du Soleil, probablement suite à une collision géante."
    }
  },
  {
    id: "neptune",
    name: "Neptune",
    realDistanceAU: 30.05,
    realRadiusKM: 24622,
    orbitalPeriodDays: 60182.0,
    rotationPeriodHours: 16.1,
    color: "#274687",
    description: "La planète la plus éloignée du Soleil dans notre système solaire. De couleur bleue intense, c'est une géante de glace balayée par les vents les plus violents du système solaire.",
    stats: {
      distanceSunReal: "4,5 milliards km (30,0 UA)",
      radiusReal: "24 622 km (3,9 Terres)",
      gravity: "11,15 m/s²",
      tempRange: "-201 °C moyenne",
      moons: 16,
      funFact: "Les vents sur Neptune peuvent atteindre la vitesse supersonique de 2 100 km/h, soit près du double de la vitesse du son."
    }
  }
];

/**
 * Compresses orbital distances logarithmically to make both inner and outer planets fit on screen.
 * d_render = A * ln(d_real) + B
 * Formulated such that Mercury is around 3.3 and Neptune is around 25.0 units.
 */
export function scaleDistance(realDistanceAU: number): number {
  if (realDistanceAU <= 0) return 0;
  // A = 5.0, B = 8.0
  return 5.0 * Math.log(realDistanceAU) + 8.0;
}

/**
 * Exaggerates planetary radii using power functions so they are visible relative to each other,
 * preventing them from being microscopic dots while keeping their relative proportions readable.
 */
export function scaleRadius(realRadiusKM: number, isSun: boolean = false): number {
  if (isSun) return 2.2; // Dedicated size for the Sun
  
  const earthRadiusKM = 6371.0;
  const ratio = realRadiusKM / earthRadiusKM;

  // Use a softer curve for gas giants so they don't block the screen
  if (ratio > 2.0) {
    return 0.5 * Math.pow(ratio, 0.38);
  }
  return 0.5 * Math.pow(ratio, 0.6);
}
