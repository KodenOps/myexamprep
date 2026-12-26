import type { SubjectId } from '../types';
import { EXTRA_SYLLABUS } from './syllabus-extra';

export interface SyllabusTopic {
  title: string;
  detail: string;
}

export type EnglishPaperComponent =
  | 'Comprehension passage'
  | 'Cloze passage'
  | 'Reading text'
  | 'Sentence interpretation'
  | 'Antonyms'
  | 'Synonyms'
  | 'Basic grammar'
  | 'Vowels'
  | 'Consonants'
  | 'Rhymes'
  | 'Word stress'
  | 'Emphatic stress';

export interface SyllabusSection {
  title: string;
  topics: SyllabusTopic[];
}

export interface PaperPart {
  component: EnglishPaperComponent;
  questions: number;
}

export interface Syllabus {
  subject: SubjectId;
  year: string;
  official: string;
  file: string;
  intro: string;
  sections: SyllabusSection[];
  paper?: PaperPart[];
  paperTotal?: number;
  note?: string;
}

const BASE_SYLLABUS: Syllabus[] = [
  {
    subject: 'english',
    year: '2027',
    official: 'JAMB UTME Use of English syllabus',
    file: 'use-of-english-2027-syllabus.pdf',
    intro:
      'The paper checks how well you communicate in written and spoken English, and how well you use English for study at tertiary level. It has three sections.',
    sections: [
      {
        title: 'Section A: Comprehension',
        topics: [
          {
            title: 'Comprehension passages',
            detail:
              'Description, narration, exposition and argumentation or persuasion. Each passage is about 200 words and comes from a different discipline.',
          },
          {
            title: 'What the questions test',
            detail:
              'Main points and topic sentences, implied meaning, grammatical function of words and idioms, coherence, logical deduction, the approved reading text and synthesis of ideas.',
          },
          {
            title: 'Synthesis of ideas',
            detail: 'Combine separate pieces of information into one complete whole, as in a summary.',
          },
        ],
      },
      {
        title: 'Section B: Lexis and Structure',
        topics: [
          {
            title: 'Synonyms and antonyms',
            detail: 'Similar and opposite meanings of words in ordinary, figurative and idiomatic use.',
          },
          {
            title: 'Clause and sentence patterns',
            detail: 'Word classes and their functions, and the patterns that sentences follow.',
          },
          {
            title: 'Grammar',
            detail:
              'Mood, tense, aspect, number, agreement, degrees of comparison and question tags.',
          },
          {
            title: 'Mechanics and usage',
            detail:
              'Spelling and punctuation, plus ordinary, figurative and idiomatic usage in Standard British English.',
          },
        ],
      },
      {
        title: 'Section C: Oral Forms',
        topics: [
          {
            title: 'Vowels',
            detail: 'Monophthongs, diphthongs and triphthongs. You should tell the vowel types apart.',
          },
          {
            title: 'Consonants',
            detail: 'Consonant types and clusters, and how they are pronounced in connected speech.',
          },
          {
            title: 'Rhymes and homophones',
            detail: 'Words that rhyme, and words that sound the same but differ in meaning.',
          },
          {
            title: 'Word stress',
            detail: 'Stress in words of one syllable and in words of more than one syllable.',
          },
          {
            title: 'Emphatic stress',
            detail: 'Stress placed on words in a sentence to show emphasis.',
          },
        ],
      },
    ],
    paper: [
      { component: 'Comprehension passage', questions: 5 },
      { component: 'Cloze passage', questions: 10 },
      { component: 'Reading text', questions: 10 },
      { component: 'Sentence interpretation', questions: 5 },
      { component: 'Antonyms', questions: 5 },
      { component: 'Synonyms', questions: 5 },
      { component: 'Basic grammar', questions: 10 },
      { component: 'Vowels', questions: 2 },
      { component: 'Consonants', questions: 2 },
      { component: 'Rhymes', questions: 2 },
      { component: 'Word stress', questions: 2 },
      { component: 'Emphatic stress', questions: 2 },
    ],
    paperTotal: 60,
  },
  {
    subject: 'biology',
    year: '2027',
    official: 'JAMB UTME Biology syllabus',
    file: 'biology-2027-syllabus.pdf',
    intro:
      'The syllabus tests your knowledge of the diversity, interdependence and unity of life. It also tests how you apply biological ideas to health, the environment and the economy.',
    sections: [
      {
        title: 'A: Variety of Organisms',
        topics: [
          {
            title: 'Living organisms',
            detail:
              'Characteristics of life, cell structure and functions, and the levels of organisation: cell, tissue, organ, system and organism.',
          },
          {
            title: 'Evolution of organisms',
            detail:
              'Monera, Protista, Fungi and Plantae, from thallophytes to gymnosperms and angiosperms, then invertebrate and vertebrate animals.',
          },
          {
            title: 'Adaptations',
            detail:
              'Adaptive colouration, structural adaptations, and behavioural adaptations in social animals such as termites and bees.',
          },
        ],
      },
      {
        title: 'B: Form and Functions',
        topics: [
          {
            title: 'Internal structure',
            detail: 'Root, stem and leaf of a flowering plant, and the internal organs of a mammal.',
          },
          {
            title: 'Nutrition',
            detail:
              'Autotrophic and heterotrophic modes, photosynthesis and chemosynthesis, mineral requirements, food classes, food tests, teeth and the alimentary canal.',
          },
          {
            title: 'Transport',
            detail:
              'Need for transport, materials and channels, the mammalian circulatory system, xylem and phloem, diffusion, osmosis and transpiration pull.',
          },
          {
            title: 'Respiration',
            detail:
              'Respiratory organs and surfaces, gas exchange in plants and animals, aerobic and anaerobic respiration, glycolysis and the Krebs cycle.',
          },
          {
            title: 'Excretion',
            detail:
              'Contractile vacuole, flame cell, nephridium, Malpighian tubule, kidney, stoma and lenticel; excretory products of plants.',
          },
          {
            title: 'Support and movement',
            detail:
              'Tropic, tactic, nastic and sleep movements, supporting tissues, exoskeleton, endoskeleton and joints.',
          },
          {
            title: 'Reproduction',
            detail:
              'Asexual reproduction, sexual reproduction in flowering plants, pollination, fruits and seeds, and reproduction in mammals.',
          },
          {
            title: 'Growth',
            detail: 'Meaning of growth, seed germination and the conditions that germination needs.',
          },
          {
            title: 'Coordination and control',
            detail:
              'Nervous system, reflex action, the sense organs, animal and plant hormones, and homeostasis.',
          },
        ],
      },
      {
        title: 'C: Ecology',
        topics: [
          {
            title: 'Factors that affect distribution',
            detail: 'Abiotic factors such as temperature, light and soil, and biotic factors.',
          },
          {
            title: 'Interactions and energy flow',
            detail:
              'Symbiosis, parasitism and competition; food chains, food webs, trophic levels and nutrient cycles.',
          },
          {
            title: 'Habitats and biomes',
            detail:
              'Aquatic and terrestrial habitats, and Nigerian biomes from rainforest and savanna to desert and highlands.',
          },
          {
            title: 'Populations',
            detail:
              'Population density, competition, factors that change population size, and primary and secondary succession.',
          },
          {
            title: 'Soil',
            detail:
              'Soil types, structure, porosity, humus, soil components, soil fertility and soil conservation.',
          },
          {
            title: 'Humans and the environment',
            detail:
              'Common diseases, drug abuse, pollution and its control, sanitation, conservation, game reserves and national parks.',
          },
        ],
      },
      {
        title: 'D: Heredity and Variation',
        topics: [
          {
            title: 'Variation in populations',
            detail: 'Morphological and physiological variation, and its use in crime detection and blood transfusion.',
          },
          {
            title: 'Heredity',
            detail:
              'Heritable characters, chromosomes, probability and sex determination, sex-linked characters and applications in farming and medicine.',
          },
          {
            title: 'Biotechnology',
            detail: 'Applications in agriculture, medicine, pharmaceuticals and the food industry.',
          },
        ],
      },
      {
        title: 'E: Evolution',
        topics: [
          {
            title: 'Theories of evolution',
            detail: 'Lamarck, Darwin and the organic theory.',
          },
          {
            title: 'Evidence of evolution',
            detail:
              'Fossil records, comparative anatomy, physiology and embryology, and evidence from genetics and mutation.',
          },
        ],
      },
    ],
  },
  {
    subject: 'chemistry',
    year: '2027',
    official: 'JAMB UTME Chemistry syllabus',
    file: 'chemistry-2027-syllabus.pdf',
    intro:
      'The syllabus tests basic chemical principles, how you read chemical data, the links between chemistry and other sciences, and how chemistry is used in industry and daily life.',
    sections: [
      {
        title: 'Matter, Atoms and Bonding',
        topics: [
          {
            title: '1. Separation of mixtures and purification',
            detail:
              'Pure and impure substances, boiling and melting points, elements, compounds and mixtures, physical and chemical changes, evaporation, distillation, sublimation, filtration, crystallisation and chromatography.',
          },
          {
            title: '2. Chemical combination',
            detail:
              'Laws of definite, multiple and reciprocal proportions, conservation of matter, Gay-Lussac and Avogadro laws, formulae and equations, relative atomic mass, the mole and stoichiometry.',
          },
          {
            title: '3. Kinetic theory and gas laws',
            detail:
              'Change of state, Brownian motion, Boyle, Charles, Graham and Dalton laws, the ideal gas equation and vapour density.',
          },
          {
            title: '4. Atomic structure and bonding',
            detail:
              'Atomic models, electron configuration, isotopes, the periodic table, electrovalent and covalent bonds, hydrogen and metallic bonds, shapes of molecules and nuclear chemistry.',
          },
        ],
      },
      {
        title: 'Air, Water and the Environment',
        topics: [
          {
            title: '5. Air',
            detail: 'Gaseous constituents and their proportions, air as a mixture and uses of noble gases.',
          },
          {
            title: '6. Water',
            detail:
              'Composition, water as a solvent, hard and soft water, softening, water treatment, water of crystallisation and related phenomena.',
          },
          {
            title: '7. Solubility',
            detail:
              'Unsaturated, saturated and supersaturated solutions, solubility curves, solvents for fats, oils and paints, true solutions, suspensions and colloids.',
          },
          {
            title: '8. Environmental pollution',
            detail:
              'Sources and effects of air, water and soil pollutants, and control measures.',
          },
        ],
      },
      {
        title: 'Acids, Bases, Redox and Electrolysis',
        topics: [
          {
            title: '9. Acids, bases and salts',
            detail:
              'Properties and uses, indicators, basicity, types of salts, oxides, conductance, pH and pOH, titration and hydrolysis of salts.',
          },
          {
            title: '10. Oxidation and reduction',
            detail:
              'Oxygen, hydrogen and electron transfer, oxidation numbers, IUPAC naming, and tests for oxidising and reducing agents.',
          },
          {
            title: '11. Electrolysis',
            detail:
              'Electrolytes, Faraday laws, electrolysis of common solutions, uses, electrochemical cells, electrode potentials, corrosion and prevention.',
          },
        ],
      },
      {
        title: 'Energy, Rates and Equilibrium',
        topics: [
          {
            title: '12. Energy changes',
            detail:
              'Endothermic and exothermic reactions, entropy, and spontaneity using ΔG = ΔH − TΔS.',
          },
          {
            title: '13. Rates of reaction',
            detail:
              'Temperature, concentration, pressure, surface area and catalysts, rate curves and activation energy.',
          },
          {
            title: '14. Chemical equilibria',
            detail:
              'Reversible reactions, dynamic equilibrium, Le Chatelier principle and the equilibrium constant.',
          },
        ],
      },
      {
        title: 'Non-metals and Their Compounds',
        topics: [
          {
            title: '15. Non-metals',
            detail:
              'Hydrogen, halogens and chlorine, hydrogen chloride, oxygen and sulphur, nitrogen and its compounds, carbon and its allotropes, coal and coke.',
          },
        ],
      },
      {
        title: 'Metals and Their Compounds',
        topics: [
          {
            title: '16. Metals',
            detail:
              'General properties; sodium, calcium, aluminium, tin, iron and copper compounds; transition metals; alloys.',
          },
        ],
      },
      {
        title: 'Organic Chemistry and Industry',
        topics: [
          {
            title: '17. Organic compounds',
            detail:
              'Alkanes, alkenes, alkynes, benzene, alkanols, alkanals and alkanones, alkanoic acids, alkanoates, amines, carbohydrates, proteins and polymers.',
          },
          {
            title: 'Chemistry and industry',
            detail: 'Types of chemical industries, raw materials, relevance and biotechnology.',
          },
        ],
      },
    ],
  },
  {
    subject: 'physics',
    year: '2027',
    official: 'JAMB UTME Physics syllabus',
    file: 'physics-2027-syllabus.pdf',
    intro:
      'The syllabus tests physical laws, definitions and theories. It also tests your ability to solve problems with accuracy, precision and objectivity.',
    sections: [
      {
        title: 'Measurement, Motion and Machines',
        topics: [
          {
            title: '1. Measurements and units',
            detail:
              'Length, mass, time, fundamental and derived quantities, dimensions, limits of measurement, errors, significant figures and standard form.',
          },
          {
            title: '2. Scalars and vectors',
            detail: 'Scalars, vectors, relative velocity, resolution of vectors and graphical methods.',
          },
          {
            title: '3. Motion',
            detail:
              'Types of motion, forces, uniformly accelerated motion, projectiles, Newton laws, momentum, circular motion and simple harmonic motion.',
          },
          {
            title: '4. Gravitational field',
            detail:
              'Newton law of gravitation, gravitational potential, variation of g, mass and weight, escape velocity and parking orbit.',
          },
          {
            title: '5. Equilibrium of forces',
            detail:
              'Coplanar forces, triangle and polygon of forces, Lami theorem, moments, couples, centre of gravity and stability.',
          },
          {
            title: '6. Work, energy and power',
            detail:
              'Definitions, forms of energy, conservation and transformation of energy, energy sources, dams, nuclear and solar energy.',
          },
          {
            title: '7. Friction',
            detail:
              'Static and dynamic friction, coefficient of limiting friction, advantages and reduction of friction, viscosity, terminal velocity and Stoke law.',
          },
          {
            title: '8. Simple machines',
            detail: 'Types of machines, mechanical advantage, velocity ratio and efficiency.',
          },
          {
            title: '9. Elasticity',
            detail: 'Hooke law, elastic limit, yield and breaking points, Young modulus and the spring balance.',
          },
        ],
      },
      {
        title: 'Pressure, Heat and Matter',
        topics: [
          {
            title: '10. Pressure',
            detail:
              'Atmospheric pressure, barometers, manometers, variation with height, pressure in liquids and Pascal principle.',
          },
          {
            title: '11. Liquids at rest',
            detail: 'Density, relative density, upthrust, Archimedes principle and the law of floatation.',
          },
          {
            title: '12. Temperature and its measurement',
            detail:
              'Thermometric properties, calibration, Celsius and Kelvin scales, types of thermometers and scale conversion.',
          },
          {
            title: '13. Thermal expansion',
            detail: 'Expansion of solids and liquids, expansivities, applications and the anomalous expansion of water.',
          },
          {
            title: '14. Gas laws',
            detail:
              'Boyle, Charles and pressure laws, absolute zero, the general gas equation, PV = nRT and the Van der Waals gas.',
          },
          {
            title: '15. Quantity of heat',
            detail: 'Heat capacity, specific heat capacity, methods of mixtures, electrical method and Newton law of cooling.',
          },
          {
            title: '16. Change of state',
            detail:
              'Latent heat, specific latent heats of fusion and vaporisation, melting, evaporation, boiling and applications.',
          },
          {
            title: '17. Vapours',
            detail:
              'Saturated and unsaturated vapours, saturated vapour pressure, dew point, humidity, hygrometry and dew, mist, fog, clouds and rain.',
          },
          {
            title: '18. Structure of matter and kinetic theory',
            detail:
              'Atoms and molecules, Brownian motion, diffusion, surface tension, capillarity, adhesion and cohesion; assumptions of kinetic theory.',
          },
          {
            title: '19. Heat transfer',
            detail:
              'Conduction, convection and radiation, thermal conductivity, heat flux, thermos flask, land and sea breeze, combustion engines.',
          },
        ],
      },
      {
        title: 'Waves, Sound and Light',
        topics: [
          {
            title: '20. Waves',
            detail:
              'Wave motion, V = fλ, phase difference, the progressive wave equation, types of waves, reflection, refraction, diffraction, polarisation, interference, beats and the Doppler effect.',
          },
          {
            title: '21. Propagation of sound',
            detail: 'Need for a medium, speed of sound, echoes and reverberation.',
          },
          {
            title: '22. Characteristics of sound',
            detail:
              'Noise and musical notes, quality, pitch, intensity, loudness, harmonics, overtones and resonance in pipes.',
          },
          {
            title: '23. Light energy',
            detail: 'Sources of light, luminous objects, speed, frequency, wavelength, shadows, eclipses and the pin-hole camera.',
          },
          {
            title: '24. Reflection of light',
            detail:
              'Laws of reflection, images by plane, concave and convex mirrors, mirror formula, magnification and applications.',
          },
          {
            title: '25. Refraction of light',
            detail:
              'Laws of refraction, refractive index, Snell law, real and apparent depth, critical angle, total internal reflection, prisms and lenses.',
          },
          {
            title: '26. Optical instruments',
            detail:
              'Microscopes, telescopes, projectors, cameras and the human eye, lens power, angular magnification, near and far points and sight defects.',
          },
          {
            title: '27. Dispersion and the electromagnetic spectrum',
            detail:
              'Dispersion by a prism, colour mixing, colours of objects, the rainbow, and sources and uses of each radiation.',
          },
        ],
      },
      {
        title: 'Electricity and Magnetism',
        topics: [
          {
            title: '28. Electrostatics',
            detail:
              'Charges, charging by friction, contact and induction, the electroscope, Coulomb law, electric field and potential, discharge and lightning.',
          },
          {
            title: '29. Capacitors',
            detail:
              'Types and functions, parallel plate capacitors, capacitance, series and parallel arrangements and stored energy.',
          },
          {
            title: '30. Electric cells',
            detail:
              'Simple voltaic cell and its defects, Daniel and Leclanche cells, accumulators, maintenance and arrangement of cells.',
          },
          {
            title: '31. Current electricity',
            detail:
              'Emf, potential difference, internal resistance, Ohm law, resistivity, metre bridge, series and parallel resistors, potentiometer and Kirchhoff laws.',
          },
          {
            title: '32. Electrical energy and power',
            detail:
              'Energy and power, commercial units, power transmission, heating effects, house wiring and fuses.',
          },
          {
            title: '33. Magnets and magnetic fields',
            detail:
              'Natural and artificial magnets, making and demagnetising magnets, fields around currents and solenoids, and the earth magnetic field.',
          },
          {
            title: '34. Force on a current-carrying conductor',
            detail:
              'Force between parallel conductors, force on a moving charge, the d.c. motor, electromagnets, moving coil and moving iron instruments, shunts and multipliers.',
          },
          {
            title: '35. Electromagnetic induction',
            detail:
              'Faraday laws, Lenz law, a.c. and d.c. generators, transformers, inductance and eddy currents.',
          },
          {
            title: '36. Simple a.c. circuits',
            detail:
              'Peak and r.m.s. values, resistors, capacitors and inductors in a.c., R-L-C circuits, impedance, power factor and resonance.',
          },
          {
            title: '37. Conduction through liquids and gases',
            detail:
              'Electrolytes, electrolysis, Faraday laws, applications, and discharge through gases.',
          },
        ],
      },
      {
        title: 'Modern Physics and Electronics',
        topics: [
          {
            title: '38. Elementary modern physics',
            detail:
              'Bohr theory, energy levels and spectra, thermionic and photoelectric emission, Einstein equation, x-rays, radioactivity, half-life, fission and fusion, wave-particle duality and the uncertainty principle.',
          },
          {
            title: '39. Introductory electronics',
            detail:
              'Metals, semiconductors and insulators, intrinsic and extrinsic semiconductors, diodes in rectification and transistors in amplification.',
          },
        ],
      },
    ],
  },
];

export const SYLLABUS: Syllabus[] = [...BASE_SYLLABUS, ...EXTRA_SYLLABUS];

export const SYLLABUS_MAP: Record<string, Syllabus> = Object.fromEntries(
  SYLLABUS.map((entry) => [entry.subject, entry]),
);

export const SYLLABUS_TOPIC_COUNT = SYLLABUS.reduce(
  (sum, entry) => sum + entry.sections.reduce((count, section) => count + section.topics.length, 0),
  0,
);
