import type { Question, StaticRow } from './types';
import { fmt, staticBank } from './helpers';

const rows: StaticRow[] = [];

function add(topic: string, prompt: string, correct: string, wrong: readonly string[], explanation: string) {
  if (wrong.includes(correct)) throw new Error(`extra biology duplicate option for: ${prompt}`);
  rows.push([topic, prompt, correct, wrong[0], wrong[1], wrong[2], explanation]);
}

function pairs(topic: string, entries: [string, string][]) {
  entries.forEach(([term, definition], index) => {
    const n = entries.length;
    const wrongDefs = [1, 2, 3].map((step) => entries[(index + step) % n][1]);
    add(topic, `Which of these best describes ${term}?`, definition, wrongDefs, `${term} is ${definition}.`);
    const wrongTerms = [1, 2, 3].map((step) => entries[(index + step) % n][0]);
    add(topic, `Which term is defined as: ${definition}?`, term, wrongTerms, `The term for this description is ${term}.`);
  });
}

// ---------- Variety of Organisms ----------
pairs('Variety of Organisms', [
  ['Taxonomy', 'the science of classifying living organisms'],
  ['Binomial nomenclature', 'the two-part naming system for species'],
  ['Kingdom Monera', 'the group of prokaryotic organisms without a true nucleus'],
  ['Virus', 'an acellular particle made of nucleic acid and a protein coat'],
  ['Bacterium', 'a single-celled prokaryote that may cause disease'],
  ['Protozoan', 'a single-celled eukaryotic animal-like protist'],
  ['Alga', 'a photosynthetic protist that usually lives in water'],
  ['Fungus', 'a eukaryotic organism that absorbs food from dead matter or a host'],
  ['Saprophyte', 'an organism that feeds on dead organic matter'],
  ['Parasite', 'an organism that lives in or on a host and harms it'],
  ['Bryophyte', 'a simple plant without true roots, stems or leaves, such as moss'],
  ['Pteridophyte', 'a flowerless plant with true vascular tissue, such as a fern'],
  ['Gymnosperm', 'a seed plant whose seeds are not enclosed in a fruit'],
  ['Angiosperm', 'a flowering plant whose seeds are enclosed in a fruit'],
  ['Arthropod', 'an invertebrate with a jointed exoskeleton and paired appendages'],
  ['Annelid', 'a segmented worm with a body cavity, such as an earthworm'],
  ['Mollusc', 'a soft-bodied invertebrate that usually has a shell'],
  ['Amphibian', 'a vertebrate that lives partly in water and partly on land'],
  ['Reptile', 'a cold-blooded vertebrate with dry scaly skin'],
  ['Mammal', 'a warm-blooded vertebrate with hair and mammary glands'],
]);

const kingdoms: [string, string][] = [
  ['Earthworm', 'Animalia'], ['Mushroom', 'Fungi'], ['Amoeba', 'Protista'], ['Bacterium', 'Monera'],
  ['Moss', 'Plantae'], ['Fern', 'Plantae'], ['Maize', 'Plantae'], ['Housefly', 'Animalia'],
  ['Spirogyra', 'Protista'], ['Paramecium', 'Protista'], ['Yeast', 'Fungi'], ['Rhizopus', 'Fungi'],
  ['Tilapia', 'Animalia'], ['Lizard', 'Animalia'], ['Eagle', 'Animalia'], ['Hibiscus', 'Plantae'],
  ['Toad', 'Animalia'], ['Cassava', 'Plantae'], ['Chlamydomonas', 'Protista'], ['Staphylococcus', 'Monera'],
];
const kingdomNames = ['Animalia', 'Plantae', 'Fungi', 'Protista', 'Monera'];
for (const [organism, kingdom] of kingdoms) {
  add(
    'Variety of Organisms',
    `To which kingdom does ${organism} belong?`,
    kingdom,
    kingdomNames.filter((name) => name !== kingdom),
    `${organism} belongs to kingdom ${kingdom}.`,
  );
}

// ---------- Cell Structure & Organisation ----------
pairs('Cell Structure & Organisation', [
  ['Cell membrane', 'the selectively permeable boundary that controls movement into and out of the cell'],
  ['Cell wall', 'the rigid outer layer that supports and protects plant cells'],
  ['Nucleus', 'the organelle that contains chromosomes and controls cell activities'],
  ['Mitochondrion', 'the organelle where aerobic respiration releases energy'],
  ['Chloroplast', 'the organelle that contains chlorophyll and carries out photosynthesis'],
  ['Ribosome', 'the small organelle where proteins are made'],
  ['Endoplasmic reticulum', 'the network of membranes that transports materials within the cell'],
  ['Golgi body', 'the organelle that packages and modifies proteins for secretion'],
  ['Lysosome', 'the organelle that contains enzymes to digest waste and worn-out parts'],
  ['Vacuole', 'the fluid-filled sac that stores water, food or waste'],
  ['Cytoplasm', 'the jelly-like fluid where cell reactions take place'],
  ['Prokaryote', 'a cell without a membrane-bound nucleus'],
  ['Eukaryote', 'a cell with a true nucleus and membrane-bound organelles'],
  ['Tissue', 'a group of similar cells carrying out the same function'],
  ['Organ', 'a group of tissues working together for a particular function'],
  ['Organ system', 'a group of organs that work together for a common purpose'],
  ['Differentiation', 'the process by which unspecialised cells become specialised'],
  ['Unicellular', 'an organism made of only one cell'],
  ['Multicellular', 'an organism made of many cells'],
  ['Cell theory', 'the idea that all living things are made of cells'],
]);

const magnificationCases: [number, number][] = [
  [20, 0.2], [40, 0.4], [50, 0.5], [15, 0.3], [25, 0.25], [30, 0.6], [60, 0.3], [45, 0.9],
];
magnificationCases.forEach(([image, actual], index) => {
  const magnification = image / actual;
  const topic = 'Cell Structure & Organisation';
  add(
    topic,
    `A specimen measures ${image} mm under a microscope and its actual size is ${actual} mm. What is the magnification?`,
    `${fmt(magnification)}×`,
    [`${fmt(actual / image)}×`, `${fmt(image + actual)}×`, `${fmt(image * actual)}×`, `${fmt(magnification / 2)}×`].filter((value, i, a) => value !== `${fmt(magnification)}×` && a.indexOf(value) === i),
    `Magnification = image size ÷ actual size = ${image} ÷ ${actual} = ${fmt(magnification)}×.`,
  );
  void index;
});

// ---------- Plant Nutrition & Transport ----------
pairs('Plant Nutrition & Transport', [
  ['Photosynthesis', 'the process by which green plants make food using light energy'],
  ['Chlorophyll', 'the green pigment that traps light energy for photosynthesis'],
  ['Stomata', 'the tiny openings on leaves that allow gas exchange'],
  ['Guard cells', 'the cells that open and close the stomata'],
  ['Xylem', 'the tissue that carries water and mineral salts from roots to leaves'],
  ['Phloem', 'the tissue that transports manufactured food around the plant'],
  ['Transpiration', 'the loss of water vapour from plant surfaces, mainly through leaves'],
  ['Root hair', 'the extension of a root epidermal cell that absorbs water and minerals'],
  ['Osmosis', 'the movement of water through a selectively permeable membrane from high to low water potential'],
  ['Diffusion', 'the movement of particles from a region of higher to lower concentration'],
  ['Active transport', 'the movement of substances against a concentration gradient using energy'],
  ['Turgid', 'the state of a plant cell swollen with water'],
  ['Flaccid', 'the state of a plant cell that has lost water and become limp'],
  ['Wilting', 'the drooping of a plant caused by loss of water'],
  ['Root cap', 'the structure that protects the tip of a growing root'],
  ['Meristem', 'the region of actively dividing cells in a plant'],
  ['Tap root', 'the main root that grows straight down with smaller lateral roots'],
  ['Fibrous root', 'many thin roots of similar size arising from the stem base'],
  ['Mineral salt', 'a nutrient absorbed from the soil for plant growth'],
  ['Translocation', 'the movement of food substances through the phloem'],
]);

const mineralDeficiency: [string, string][] = [
  ['Nitrogen', 'stunted growth and yellowing of leaves'],
  ['Phosphorus', 'poor root growth and purple leaves'],
  ['Potassium', 'yellowing and browning of leaf edges'],
  ['Magnesium', 'yellowing between leaf veins'],
  ['Calcium', 'weak stems and dying growing tips'],
  ['Iron', 'young leaves turning yellow'],
  ['Zinc', 'small malformed leaves'],
  ['Boron', 'death of growing points and hollow stems'],
];
mineralDeficiency.forEach(([mineral, symptom], index) => {
  const n = mineralDeficiency.length;
  add(
    'Plant Nutrition & Transport',
    `Which mineral deficiency causes ${symptom} in plants?`,
    mineral,
    [1, 2, 3].map((step) => mineralDeficiency[(index + step) % n][0]),
    `A lack of ${mineral.toLowerCase()} causes ${symptom}.`,
  );
  add(
    'Plant Nutrition & Transport',
    `What is a symptom of ${mineral.toLowerCase()} deficiency in plants?`,
    symptom,
    [1, 2, 3].map((step) => mineralDeficiency[(index + step) % n][1]),
    `${mineral} deficiency shows as ${symptom}.`,
  );
});

// ---------- Animal Nutrition ----------
pairs('Animal Nutrition', [
  ['Ingestion', 'the taking of food into the body'],
  ['Digestion', 'the breaking down of food into small soluble molecules'],
  ['Absorption', 'the taking of digested food into the blood or body cells'],
  ['Assimilation', 'the use of absorbed food to build new cells and tissues'],
  ['Egestion', 'the removal of undigested food from the body'],
  ['Enzyme', 'a biological catalyst that speeds up chemical reactions'],
  ['Amylase', 'the enzyme that digests starch into maltose'],
  ['Protease', 'the enzyme that digests proteins into amino acids'],
  ['Lipase', 'the enzyme that digests fats into fatty acids and glycerol'],
  ['Pepsin', 'the enzyme in the stomach that digests proteins'],
  ['Trypsin', 'the enzyme in the small intestine that digests proteins'],
  ['Bile', 'the green liquid that emulsifies fats'],
  ['Villus', 'the finger-like projection of the small intestine that increases absorption'],
  ['Peristalsis', 'the wave of muscular contraction that moves food along the gut'],
  ['Incisor', 'the chisel-shaped tooth for cutting food'],
  ['Canine', 'the pointed tooth for tearing food'],
  ['Molar', 'the broad tooth for grinding food'],
  ['Caries', 'tooth decay caused by bacterial action'],
  ['Ruminant', 'an animal with a four-chambered stomach that digests cellulose'],
  ['Balanced diet', 'a diet containing all food classes in the correct proportions'],
]);

const foodTests: [string, string, string, string][] = [
  ['Starch', 'Iodine solution', 'a blue-black colour', 'It turns blue-black with iodine solution.'],
  ['Reducing sugar', 'Benedict’s solution with heat', 'a brick-red precipitate', 'It gives a brick-red precipitate with Benedict’s solution on heating.'],
  ['Protein', 'Biuret reagent', 'a violet colour', 'It gives a violet colour with Biuret reagent.'],
  ['Fat', 'Sudan III or fat-spot paper', 'a red colour or translucent spot', 'It gives a red colour with Sudan III and a translucent spot on paper.'],
  ['Vitamin C', 'DCPIP solution', 'loss of the blue colour', 'It decolourises DCPIP solution.'],
];
foodTests.forEach(([food, reagent, result], index) => {
  const n = foodTests.length;
  add(
    'Animal Nutrition',
    `Which reagent is used to test for ${food.toLowerCase()} in food?`,
    reagent,
    [1, 2, 3].map((step) => foodTests[(index + step) % n][1]),
    `${food} is tested with ${reagent.toLowerCase()}.`,
  );
  add(
    'Animal Nutrition',
    `What is the positive result of the food test for ${food.toLowerCase()}?`,
    result,
    [1, 2, 3].map((step) => foodTests[(index + step) % n][2]),
    `${food} gives ${result}.`,
  );
});

const enzymes: [string, string, string][] = [
  ['Salivary amylase', 'the mouth', 'starch'],
  ['Pepsin', 'the stomach', 'protein'],
  ['Trypsin', 'the small intestine', 'peptide'],
  ['Pancreatic amylase', 'the small intestine', 'starch'],
  ['Lipase', 'the small intestine', 'fat'],
  ['Maltase', 'the small intestine', 'maltose'],
];
const enzymeSites = ['the mouth', 'the stomach', 'the small intestine', 'the liver'];
const enzymeSubstrates = ['starch', 'protein', 'peptide', 'fat', 'maltose', 'water'];
enzymes.forEach(([enzyme, site, substrate], index) => {
  add(
    'Animal Nutrition',
    `Where does the enzyme ${enzyme.toLowerCase()} act in the alimentary canal?`,
    site,
    enzymeSites.filter((item) => item !== site),
    `${enzyme} acts in ${site}.`,
  );
  add(
    'Animal Nutrition',
    `Which food substance does ${enzyme.toLowerCase()} digest?`,
    substrate,
    enzymeSubstrates.filter((item) => item !== substrate).slice(0, 3),
    `${enzyme} digests ${substrate}.`,
  );
  void index;
});

// ---------- Transport & Respiration ----------
pairs('Transport & Respiration', [
  ['Arterial blood', 'oxygenated blood carried away from the heart'],
  ['Venous blood', 'deoxygenated blood carried towards the heart'],
  ['Artery', 'the thick-walled vessel that carries blood away from the heart'],
  ['Vein', 'the thin-walled vessel with valves that carries blood to the heart'],
  ['Capillary', 'the tiny vessel with thin walls where exchange of materials occurs'],
  ['Haemoglobin', 'the red pigment in red blood cells that carries oxygen'],
  ['Plasma', 'the liquid part of blood that transports dissolved substances'],
  ['Platelet', 'the blood component that helps in blood clotting'],
  ['Phagocyte', 'the white blood cell that engulfs and destroys microorganisms'],
  ['Lymphocyte', 'the white blood cell that produces antibodies'],
  ['Heart', 'the muscular organ that pumps blood around the body'],
  ['Atrium', 'the upper chamber of the heart that receives blood'],
  ['Ventricle', 'the lower chamber of the heart that pumps blood out'],
  ['Valve', 'the structure in the heart and veins that prevents backflow of blood'],
  ['Pulmonary artery', 'the vessel that carries deoxygenated blood from the heart to the lungs'],
  ['Pulmonary vein', 'the vessel that carries oxygenated blood from the lungs to the heart'],
  ['Aerobic respiration', 'the release of energy from food using oxygen'],
  ['Anaerobic respiration', 'the release of energy from food without oxygen'],
  ['Gaseous exchange', 'the diffusion of oxygen and carbon dioxide across a respiratory surface'],
  ['Diaphragm', 'the muscular sheet that changes the volume of the chest during breathing'],
]);

const respiratoryOrgans: [string, string][] = [
  ['A fish', 'gills'], ['A tadpole', 'gills'], ['An adult frog', 'lungs and moist skin'],
  ['An earthworm', 'moist skin'], ['A grasshopper', 'tracheae'], ['A human being', 'lungs'],
  ['A leaf', 'stomata'], ['A woody stem', 'lenticels'], ['A root', 'root hairs'],
  ['An Amoeba', 'the body surface'], ['A tilapia', 'gills'], ['A housefly', 'tracheae'],
];
const organNames = ['gills', 'lungs', 'moist skin', 'tracheae', 'stomata', 'lenticels'];
for (const [organism, organ] of respiratoryOrgans) {
  const pool = organNames.includes(organ) ? organNames.filter((item) => item !== organ) : organNames.slice(0, 3);
  add(
    'Transport & Respiration',
    `Which structure is the main site of gaseous exchange in ${organism.toLowerCase()}?`,
    organ,
    pool.slice(0, 3),
    `${organism} exchanges gases mainly through ${organ}.`,
  );
}

const anaerobicProducts: [string, string][] = [
  ['Yeast', 'ethanol and carbon dioxide'],
  ['Human muscle cells', 'lactic acid'],
  ['Bacteria in a biogas digester', 'methane and carbon dioxide'],
  ['Waterlogged plant root cells', 'ethanol and carbon dioxide'],
  ['Some lactic acid bacteria', 'lactic acid'],
];
const anaerobicProductPool = [
  'ethanol and carbon dioxide',
  'lactic acid',
  'methane and carbon dioxide',
  'urea and water',
];
for (const [organism, product] of anaerobicProducts) {
  add(
    'Transport & Respiration',
    `What are the main products of anaerobic respiration in ${organism.toLowerCase()}?`,
    product,
    anaerobicProductPool.filter((item) => item !== product).slice(0, 3),
    `In ${organism.toLowerCase()}, anaerobic respiration produces ${product}.`,
  );
}

// ---------- Excretion, Support & Movement ----------
pairs('Excretion, Support & Movement', [
  ['Excretion', 'the removal of metabolic waste products from the body'],
  ['Ultrafiltration', 'the filtration of blood in the glomerulus under pressure'],
  ['Osmoregulation', 'the control of water and salt balance in the body'],
  ['Kidney', 'the organ that filters blood and forms urine'],
  ['Nephron', 'the functional unit of the kidney'],
  ['Ureter', 'the tube that carries urine from the kidney to the bladder'],
  ['Bladder', 'the muscular sac that stores urine temporarily'],
  ['Urethra', 'the tube that carries urine from the bladder out of the body'],
  ['Glomerulus', 'the tuft of capillaries where blood is filtered'],
  ['Malpighian tubule', 'the excretory organ of insects'],
  ['Flame cell', 'the excretory structure of flatworms such as the tapeworm'],
  ['Nephridium', 'the excretory organ of the earthworm'],
  ['Contractile vacuole', 'the structure in Amoeba that collects and expels excess water'],
  ['Stoma', 'the leaf pore through which excess water and gases leave'],
  ['Lenticel', 'the small opening in woody stems for gaseous exchange'],
  ['Skeleton', 'the framework of bones and cartilage that supports the body'],
  ['Exoskeleton', 'the hard outer covering that supports and protects some invertebrates'],
  ['Joint', 'the point where two bones meet'],
  ['Ligament', 'the tough tissue that joins bone to bone at a joint'],
  ['Tendon', 'the tough tissue that joins muscle to bone'],
  ['Muscle', 'the contractile tissue that produces movement'],
  ['Tropism', 'the growth movement of a plant towards or away from a stimulus'],
]);

const tropisms: [string, string][] = [
  ['Phototropism', 'light'], ['Geotropism', 'gravity'], ['Hydrotropism', 'water'],
  ['Chemotropism', 'chemicals'], ['Thigmotropism', 'touch'], ['Thermotropism', 'temperature'],
];
tropisms.forEach(([tropism, stimulus], index) => {
  const n = tropisms.length;
  add(
    'Excretion, Support & Movement',
    `Which stimulus causes ${tropism.toLowerCase()} in plants?`,
    stimulus,
    [1, 2, 3].map((step) => tropisms[(index + step) % n][1]),
    `${tropism} is a growth response to ${stimulus}.`,
  );
  add(
    'Excretion, Support & Movement',
    `Which tropism is a plant growth response to ${stimulus}?`,
    tropism,
    [1, 2, 3].map((step) => tropisms[(index + step) % n][0]),
    `${tropism} is the response to ${stimulus}.`,
  );
});

const excretoryProducts: [string, string][] = [
  ['A human being', 'urea'],
  ['A bird', 'uric acid'],
  ['A bony fish', 'ammonia'],
  ['A tadpole', 'ammonia'],
  ['An earthworm', 'urea'],
];
const wasteNames = ['urea', 'uric acid', 'ammonia', 'carbon dioxide', 'water'];
for (const [organism, waste] of excretoryProducts) {
  add(
    'Excretion, Support & Movement',
    `What is the main nitrogenous waste excreted by ${organism.toLowerCase()}?`,
    waste,
    wasteNames.filter((item) => item !== waste).slice(0, 3),
    `${organism} mainly excretes ${waste}.`,
  );
}

const muscleFacts: [string, string, string, string, string, string][] = [
  ['Which muscle bends the arm at the elbow?', 'Biceps', 'Triceps', 'Quadriceps', 'Hamstrings', 'The biceps contracts to bend the arm at the elbow.'],
  ['Which muscle straightens the arm at the elbow?', 'Triceps', 'Biceps', 'Deltoid', 'Trapezius', 'The triceps contracts to straighten the arm.'],
  ['Which group of muscles straightens the knee?', 'Quadriceps', 'Hamstrings', 'Biceps', 'Abdominals', 'The quadriceps muscles straighten the leg at the knee.'],
  ['Which group of muscles bends the knee?', 'Hamstrings', 'Quadriceps', 'Deltoids', 'Pectorals', 'The hamstrings bend the leg at the knee.'],
  ['Which type of muscle is found only in the heart?', 'Cardiac muscle', 'Skeletal muscle', 'Smooth muscle', 'Voluntary muscle', 'Cardiac muscle makes up the walls of the heart and works involuntarily.'],
  ['Which type of muscle is controlled consciously?', 'Skeletal muscle', 'Cardiac muscle', 'Smooth muscle', 'Involuntary muscle', 'Skeletal muscles are voluntary and move bones.'],
  ['Which type of muscle is found in the walls of the stomach and intestines?', 'Smooth muscle', 'Cardiac muscle', 'Skeletal muscle', 'Striated muscle', 'Smooth muscle is involuntary and lines many internal organs.'],
  ['What is the function of the skeleton?', 'Support, protection and movement', 'Digestion of food', 'Production of hormones', 'Storage of urine', 'The skeleton supports the body, protects organs and works with muscles for movement.'],
];
for (const [prompt, correct, w1, w2, w3, explanation] of muscleFacts) {
  add('Excretion, Support & Movement', prompt, correct, [w1, w2, w3], explanation);
}

// ---------- Reproduction & Growth ----------
pairs('Reproduction & Growth', [
  ['Asexual reproduction', 'reproduction involving one parent and no fusion of gametes'],
  ['Sexual reproduction', 'reproduction involving the fusion of male and female gametes'],
  ['Fertilisation', 'the fusion of a male and female gamete to form a zygote'],
  ['Zygote', 'the single cell formed when a sperm fuses with an egg'],
  ['Pollination', 'the transfer of pollen grains from the anther to the stigma'],
  ['Self-pollination', 'the transfer of pollen from the anther to the stigma of the same flower'],
  ['Cross-pollination', 'the transfer of pollen from the anther of one flower to the stigma of another'],
  ['Ovary', 'the part of the flower that contains the ovules and becomes the fruit'],
  ['Ovule', 'the part of the flower that contains the female gamete and becomes the seed'],
  ['Anther', 'the part of the stamen that produces pollen grains'],
  ['Stigma', 'the receptive surface of the carpel where pollen grains land'],
  ['Style', 'the stalk that connects the stigma to the ovary'],
  ['Seed', 'the fertilised ovule containing an embryo and food reserve'],
  ['Fruit', 'the mature ovary that protects and helps disperse seeds'],
  ['Cotyledon', 'the seed leaf that stores or absorbs food for the embryo'],
  ['Dispersal', 'the movement of seeds away from the parent plant'],
  ['Ovulation', 'the release of a mature egg from the ovary'],
  ['Menstruation', 'the shedding of the uterine lining when fertilisation does not occur'],
  ['Placenta', 'the organ that exchanges materials between the foetus and the mother'],
  ['Embryo', 'the young organism in the early stage of development'],
  ['Implantation', 'the attachment of the embryo to the wall of the uterus'],
  ['Mammary gland', 'the gland that produces milk for feeding the young'],
]);

const humanReproductionSites: [string, string][] = [
  ['Fertilisation', 'the fallopian tube'],
  ['Implantation', 'the uterus'],
  ['Ovulation', 'the ovary'],
  ['Sperm production', 'the testes'],
  ['Egg production', 'the ovary'],
  ['Menstruation', 'the uterus'],
  ['Milk production', 'the mammary glands'],
  ['Zygote formation', 'the fallopian tube'],
];
const siteNames = ['the fallopian tube', 'the uterus', 'the ovary', 'the testes', 'the mammary glands', 'the vagina'];
for (const [process, site] of humanReproductionSites) {
  add(
    'Reproduction & Growth',
    `Where does ${process.toLowerCase()} occur in the human reproductive system?`,
    site,
    siteNames.filter((item) => item !== site).slice(0, 3),
    `${process} occurs in ${site}.`,
  );
}

const seedDispersal: [string, string, string][] = [
  ['Coconut', 'water', 'The fibrous husk lets the coconut float on water to new shores.'],
  ['Dandelion fruit', 'wind', 'The feathery pappus helps the light fruit travel on the wind.'],
  ['Mango', 'animals', 'Animals eat the fleshy fruit and drop the seed elsewhere.'],
  ['Bean pod', 'explosive mechanism', 'The dry pod splits suddenly and throws the seeds out.'],
  ['Hibiscus seed', 'animals', 'The sticky seeds cling to animals and are carried away.'],
  ['Desmodium fruit', 'animals', 'The hairy pods stick to the fur of animals or clothing.'],
];
const dispersalAgents = ['wind', 'water', 'animals', 'explosive mechanism'];
for (const [seed, agent, explanation] of seedDispersal) {
  add(
    'Reproduction & Growth',
    `How is the ${seed.toLowerCase()} mainly dispersed?`,
    agent,
    dispersalAgents.filter((item) => item !== agent),
    explanation,
  );
}

const floweringFacts: [string, string, string, string, string, string][] = [
  ['Which part of the flower produces the male gamete?', 'Pollen grain', 'Ovule', 'Stigma', 'Petals', 'The pollen grain contains the male gamete.'],
  ['Which part of the flower contains the female gamete?', 'Ovule', 'Anther', 'Style', 'Sepal', 'The ovule contains the egg cell.'],
  ['What is the function of the petals in insect-pollinated flowers?', 'They attract insects', 'They produce pollen', 'They store food', 'They absorb water', 'Petals are brightly coloured and scented to attract insects.'],
  ['Which type of pollination produces genetically similar offspring?', 'Self-pollination', 'Cross-pollination', 'Insect pollination', 'Wind pollination', 'Self-pollination uses gametes from the same plant, so offspring are genetically similar.'],
  ['After fertilisation, what does the ovule become?', 'Seed', 'Fruit', 'Pollen', 'Petals', 'The ovule develops into the seed after fertilisation.'],
  ['After fertilisation, what does the ovary become?', 'Fruit', 'Seed', 'Style', 'Stigma', 'The ovary grows into the fruit around the seeds.'],
  ['Which condition is essential for seed germination?', 'Water', 'Light', 'Soil', 'Carbon dioxide', 'Water is needed to soften the seed and activate enzymes.'],
  ['What is the first structure to emerge during seed germination?', 'Radicle', 'Plumule', 'Cotyledon', 'Flower', 'The radicle emerges first and becomes the root system.'],
];
for (const [prompt, correct, w1, w2, w3, explanation] of floweringFacts) {
  add('Reproduction & Growth', prompt, correct, [w1, w2, w3], explanation);
}

// ---------- Coordination & Control ----------
pairs('Coordination & Control', [
  ['Stimulus', 'a change in the environment that causes a response'],
  ['Receptor', 'an organ or cell that detects a stimulus'],
  ['Effector', 'a muscle or gland that carries out a response'],
  ['Reflex action', 'an automatic rapid response to a stimulus that does not need thinking'],
  ['Reflex arc', 'the pathway taken by nerve impulses during a reflex action'],
  ['Neuron', 'the nerve cell that transmits impulses'],
  ['Sensory neuron', 'the neuron that carries impulses from receptors to the central nervous system'],
  ['Motor neuron', 'the neuron that carries impulses from the central nervous system to effectors'],
  ['Relay neuron', 'the neuron that links sensory and motor neurons in the spinal cord'],
  ['Synapse', 'the gap between two neurons across which impulses pass'],
  ['Cerebrum', 'the largest part of the brain concerned with thinking, memory and voluntary action'],
  ['Cerebellum', 'the part of the brain that controls balance and coordination'],
  ['Medulla oblongata', 'the part of the brain that controls involuntary actions such as heartbeat and breathing'],
  ['Spinal cord', 'the part of the central nervous system that coordinates reflex actions'],
  ['Hormone', 'a chemical messenger secreted by an endocrine gland into the blood'],
  ['Endocrine gland', 'a gland that secretes hormones directly into the blood'],
  ['Insulin', 'the hormone that lowers blood glucose level'],
  ['Glucagon', 'the hormone that raises blood glucose level'],
  ['Adrenaline', 'the hormone that prepares the body for emergency action'],
  ['Auxin', 'the plant hormone that controls growth responses to light and gravity'],
  ['Oestrogen', 'the female hormone that controls development of secondary sexual characteristics'],
  ['Homeostasis', 'the maintenance of a constant internal environment'],
]);

const eyeDefects: [string, string][] = [
  ['Short-sightedness (myopia)', 'concave lens'],
  ['Long-sightedness (hypermetropia)', 'convex lens'],
  ['Astigmatism', 'cylindrical lens'],
  ['Presbyopia', 'bifocal lens'],
  ['Cataract', 'surgery to replace the lens'],
];
const corrections = ['concave lens', 'convex lens', 'cylindrical lens', 'bifocal lens', 'surgery to replace the lens'];
for (const [defect, correction] of eyeDefects) {
  add(
    'Coordination & Control',
    `Which correction is used for ${defect}?`,
    correction,
    corrections.filter((item) => item !== correction).slice(0, 3),
    `${defect} is corrected with ${correction}.`,
  );
}

const glands: [string, string][] = [
  ['Pancreas', 'insulin'], ['Thyroid', 'thyroxine'], ['Adrenal gland', 'adrenaline'],
  ['Ovary', 'oestrogen'], ['Testis', 'testosterone'], ['Pituitary gland', 'growth hormone'],
  ['Parathyroid gland', 'parathormone'],
];
const hormoneNames = ['insulin', 'thyroxine', 'adrenaline', 'oestrogen', 'testosterone', 'growth hormone', 'parathormone'];
for (const [gland, hormone] of glands) {
  add(
    'Coordination & Control',
    `Which gland secretes ${hormone}?`,
    gland,
    glands.map((item) => item[0]).filter((item) => item !== gland).slice(0, 3),
    `The ${gland.toLowerCase()} secretes ${hormone}.`,
  );
  add(
    'Coordination & Control',
    `Which hormone is secreted by the ${gland.toLowerCase()}?`,
    hormone,
    hormoneNames.filter((item) => item !== hormone).slice(0, 3),
    `The ${gland.toLowerCase()} secretes ${hormone}.`,
  );
}

const senses: [string, string, string][] = [
  ['the eye', 'light', 'The eye contains photoreceptors that detect light.'],
  ['the ear', 'sound', 'The ear contains receptors that detect sound vibrations.'],
  ['the skin', 'touch and temperature', 'The skin has receptors for touch, pressure, pain and temperature.'],
  ['the tongue', 'taste', 'Taste buds on the tongue detect dissolved substances in food.'],
  ['the nose', 'smell', 'Receptors in the nose detect chemicals in the air.'],
];
const stimuli = ['light', 'sound', 'touch and temperature', 'taste', 'smell'];
for (const [organ, stimulus, explanation] of senses) {
  add(
    'Coordination & Control',
    `Which stimulus is detected by ${organ}?`,
    stimulus,
    stimuli.filter((item) => item !== stimulus),
    explanation,
  );
}

// ---------- Ecology ----------
pairs('Ecology', [
  ['Ecosystem', 'a community of living organisms interacting with their non-living environment'],
  ['Habitat', 'the place where an organism lives'],
  ['Population', 'a group of organisms of the same species living in the same area'],
  ['Community', 'all the populations of different species living together in an area'],
  ['Biotic factor', 'a living component of the environment that affects organisms'],
  ['Abiotic factor', 'a non-living physical or chemical component of the environment'],
  ['Producer', 'an organism that makes its own food by photosynthesis'],
  ['Consumer', 'an organism that feeds on other organisms'],
  ['Decomposer', 'an organism that breaks down dead matter and releases nutrients'],
  ['Food chain', 'a linear sequence showing the transfer of energy from one organism to another'],
  ['Food web', 'a network of interconnected food chains in an ecosystem'],
  ['Trophic level', 'the position an organism occupies in a food chain'],
  ['Herbivore', 'an animal that feeds mainly on plants'],
  ['Carnivore', 'an animal that feeds mainly on other animals'],
  ['Omnivore', 'an animal that feeds on both plants and animals'],
  ['Symbiosis', 'a close relationship between two organisms of different species'],
  ['Mutualism', 'a symbiotic relationship in which both organisms benefit'],
  ['Parasitism', 'a symbiotic relationship in which one organism benefits and the other is harmed'],
  ['Commensalism', 'a symbiotic relationship in which one organism benefits and the other is unaffected'],
  ['Competition', 'a struggle between organisms for the same limited resources'],
  ['Primary succession', 'the gradual colonisation of a bare area where no soil existed'],
  ['Secondary succession', 'the gradual replacement of a community after a disturbance that left soil'],
  ['Population density', 'the number of individuals of a species per unit area'],
  ['Carrying capacity', 'the maximum population size that an environment can support'],
]);

const energyCases: [number, number][] = [
  [10000, 100], [20000, 200], [50000, 500], [100000, 1000],
  [5000, 50], [40000, 400], [80000, 800], [25000, 250],
];
for (const [producerEnergy, secondaryEnergy] of energyCases) {
  const topic = 'Ecology';
  add(
    topic,
    `In a food chain, producers trap ${producerEnergy} kJ of energy. If only 10% of energy passes to each trophic level, how much energy reaches the secondary consumers?`,
    `${secondaryEnergy} kJ`,
    [`${secondaryEnergy * 10} kJ`, `${secondaryEnergy / 10} kJ`, `${secondaryEnergy * 5} kJ`, `${secondaryEnergy + 90} kJ`],
    `Each trophic level receives 10% of the energy above it: ${producerEnergy} → ${producerEnergy / 10} → ${secondaryEnergy} kJ.`,
  );
}

const symbiosisExamples: [string, string][] = [
  ['A lichen, which is an alga living with a fungus', 'Mutualism'],
  ['Rhizobium bacteria in the root nodules of a legume', 'Mutualism'],
  ['Protozoa that digest cellulose in the gut of a termite', 'Mutualism'],
  ['A remora fish carried by a shark', 'Commensalism'],
  ['An epiphyte growing on the branch of a tree', 'Commensalism'],
  ['A tapeworm living in the intestine of a human', 'Parasitism'],
  ['Mistletoe growing on a tree and taking nutrients from it', 'Parasitism'],
  ['Plasmodium living in the human body', 'Parasitism'],
  ['Two male lions fighting for the same territory', 'Competition'],
];
const relationships = ['Mutualism', 'Commensalism', 'Parasitism', 'Competition'];
for (const [example, relationship] of symbiosisExamples) {
  add(
    'Ecology',
    `Which type of ecological relationship is shown by ${example.toLowerCase()}?`,
    relationship,
    relationships.filter((item) => item !== relationship),
    `This is an example of ${relationship.toLowerCase()}.`,
  );
}

const ecologyFacts: [string, string, string, string, string, string][] = [
  ['Which of these is an abiotic factor in an ecosystem?', 'Soil temperature', 'Earthworms', 'Moulds', 'Grasses', 'Temperature is a non-living physical factor.'],
  ['Which of these is a biotic factor in an ecosystem?', 'Predation', 'Rainfall', 'Soil pH', 'Wind speed', 'Predation involves living organisms and is therefore biotic.'],
  ['Where does most energy in an ecosystem come from?', 'The sun', 'The soil', 'Decomposers', 'Rainwater', 'Producers trap light energy from the sun to make food.'],
  ['Why is only a small part of energy passed from one trophic level to the next?', 'Much energy is lost as heat and in waste', 'Producers stop making food', 'Animals refuse to eat', 'The sun stops shining', 'Most energy is used for life processes and lost as heat.'],
  ['Which organisms return nutrients to the soil?', 'Decomposers', 'Producers', 'Primary consumers', 'Herbivores', 'Decomposers break down dead bodies and waste and release nutrients.'],
  ['What normally happens to a population when it reaches carrying capacity?', 'Its growth slows down and levels off', 'It grows without limit', 'It becomes extinct at once', 'It doubles every day', 'At carrying capacity the environment can no longer support further growth.'],
];
for (const [prompt, correct, w1, w2, w3, explanation] of ecologyFacts) {
  add('Ecology', prompt, correct, [w1, w2, w3], explanation);
}

// ---------- Soil, Humans & Environment ----------
pairs('Soil, Humans & Environment', [
  ['Soil', 'the loose upper layer of the earth in which plants grow'],
  ['Humus', 'the dark dead organic matter in soil that improves fertility'],
  ['Weathering', 'the breakdown of rocks into smaller particles to form soil'],
  ['Soil erosion', 'the removal of the fertile top layer of soil by wind or water'],
  ['Soil conservation', 'the protection of soil from erosion and loss of fertility'],
  ['Afforestation', 'the planting of trees to protect soil and the environment'],
  ['Deforestation', 'the cutting down of trees without replacing them'],
  ['Contour ploughing', 'ploughing across a slope to reduce soil erosion'],
  ['Mulching', 'covering soil with plant material to conserve moisture and reduce erosion'],
  ['Irrigation', 'the artificial supply of water to farm land'],
  ['Pollution', 'the addition of harmful substances to the environment'],
  ['Pollutant', 'a substance that causes pollution'],
  ['Sanitation', 'the practice of keeping the environment clean to protect health'],
  ['Sewage', 'waste water and human waste from homes and industries'],
  ['Eutrophication', 'the enrichment of water with nutrients that causes excessive plant growth'],
  ['Global warming', 'the rise in average earth temperature caused by greenhouse gases'],
  ['Greenhouse gas', 'a gas such as carbon dioxide that traps heat in the atmosphere'],
  ['Ozone layer', 'the layer of the atmosphere that absorbs harmful ultraviolet rays'],
  ['Conservation', 'the careful protection and management of natural resources'],
  ['National park', 'a protected area set aside for wildlife and recreation'],
  ['Malaria', 'a disease transmitted by the bite of an infected female Anopheles mosquito'],
  ['Cholera', 'a water-borne disease caused by Vibrio cholerae'],
  ['Typhoid', 'a water-borne disease caused by Salmonella typhi'],
  ['HIV/AIDS', 'a disease caused by a virus that attacks the immune system'],
]);

const diseases: [string, string, string][] = [
  ['Malaria', 'Plasmodium', 'the bite of an infected female Anopheles mosquito'],
  ['Cholera', 'Vibrio cholerae', 'drinking water or food contaminated with faeces'],
  ['Typhoid', 'Salmonella typhi', 'food or water contaminated with faeces'],
  ['Tuberculosis', 'Mycobacterium tuberculosis', 'inhaling droplets released by an infected person'],
  ['Ringworm', 'a fungus', 'direct contact with infected skin or sharing items'],
  ['Measles', 'a virus', 'inhaling droplets from an infected person'],
  ['Yellow fever', 'a virus', 'the bite of an infected Aedes mosquito'],
  ['Sleeping sickness', 'Trypanosoma', 'the bite of an infected tsetse fly'],
];
const pathogens = ['Plasmodium', 'Vibrio cholerae', 'Salmonella typhi', 'Mycobacterium tuberculosis', 'a virus', 'a fungus', 'Trypanosoma'];
const modes = [
  'the bite of an infected female Anopheles mosquito',
  'drinking water or food contaminated with faeces',
  'food or water contaminated with faeces',
  'inhaling droplets released by an infected person',
  'direct contact with infected skin or sharing items',
  'inhaling droplets from an infected person',
  'the bite of an infected Aedes mosquito',
  'the bite of an infected tsetse fly',
];
for (const [disease, pathogen, mode] of diseases) {
  add(
    'Soil, Humans & Environment',
    `Which organism causes ${disease.toLowerCase()}?`,
    pathogen,
    pathogens.filter((item) => item !== pathogen).slice(0, 3),
    `${disease} is caused by ${pathogen}.`,
  );
  add(
    'Soil, Humans & Environment',
    `How is ${disease.toLowerCase()} mainly transmitted?`,
    mode,
    modes.filter((item) => item !== mode).slice(0, 3),
    `${disease} spreads through ${mode}.`,
  );
}

const soilFacts: [string, string, string, string, string, string][] = [
  ['Which soil type drains most quickly?', 'Sandy soil', 'Clay soil', 'Loam', 'Humus', 'Sandy soil has large particles and large air spaces, so water drains quickly.'],
  ['Which soil type is usually best for growing most crops?', 'Loam', 'Clay', 'Sand', 'Gravel', 'Loam is a balanced mixture of sand, clay and humus.'],
  ['Which soil type holds the most water?', 'Clay soil', 'Sandy soil', 'Loamy soil', 'Gravel', 'Clay has fine particles that hold a lot of water.'],
  ['Which practice best reduces soil erosion on a steep slope?', 'Contour ploughing', 'Burning vegetation', 'Deforestation', 'Overgrazing', 'Ploughing across the slope slows water flow and reduces erosion.'],
  ['Which gas is mainly responsible for global warming?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Argon', 'Carbon dioxide is the main greenhouse gas produced by burning fuels.'],
  ['Which human activity most directly increases soil erosion?', 'Deforestation', 'Planting cover crops', 'Building terraces', 'Mulching', 'Removing trees exposes soil to wind and rain.'],
];
for (const [prompt, correct, w1, w2, w3, explanation] of soilFacts) {
  add('Soil, Humans & Environment', prompt, correct, [w1, w2, w3], explanation);
}

// ---------- Heredity & Variation ----------
pairs('Heredity & Variation', [
  ['Heredity', 'the transmission of characters from parents to offspring'],
  ['Variation', 'the differences that exist among individuals of the same species'],
  ['Gene', 'the basic unit of heredity that controls a character'],
  ['Allele', 'one of the alternative forms of a gene'],
  ['Chromosome', 'the thread-like structure in the nucleus that carries genes'],
  ['Genotype', 'the genetic makeup of an organism'],
  ['Phenotype', 'the observable characteristics of an organism'],
  ['Dominant allele', 'an allele that expresses its effect even in the heterozygous state'],
  ['Recessive allele', 'an allele that is expressed only when both alleles are present'],
  ['Homozygous', 'having two identical alleles for a particular gene'],
  ['Heterozygous', 'having two different alleles for a particular gene'],
  ['Hybrid', 'the offspring of parents that differ in one or more characters'],
  ['Mutation', 'a sudden change in the genetic material of an organism'],
  ['Sex chromosome', 'a chromosome that determines whether an organism is male or female'],
  ['Autosome', 'a chromosome that is not a sex chromosome'],
  ['Pedigree', 'a diagram showing the inheritance of a trait through generations'],
  ['Blood group', 'a character controlled by multiple alleles, such as A, B and O'],
  ['Amniocentesis', 'a procedure used to detect some genetic disorders in a foetus'],
  ['Cloning', 'the production of genetically identical copies of an organism'],
  ['Genetic engineering', 'the deliberate modification of an organism genes'],
  ['Morphological variation', 'observable differences in size, shape or colour among individuals'],
  ['Physiological variation', 'differences in body processes such as blood group or enzyme activity'],
]);

const geneticsCases: [string, string, string, string, string, string][] = [
  ['In a cross between two heterozygous tall pea plants (Tt × Tt), what is the ratio of tall to short offspring?', '3 tall : 1 short', '1 tall : 1 short', '1 tall : 3 short', 'all tall', 'The genotypes are 1 TT : 2 Tt : 1 tt, so three are tall and one is short.'],
  ['In a cross between a heterozygous tall plant (Tt) and a short plant (tt), what is the ratio of tall to short offspring?', '1 tall : 1 short', '3 tall : 1 short', 'all tall', 'all short', 'Half the offspring receive T and half receive t, giving 1 tall : 1 short.'],
  ['In a cross between a homozygous tall plant (TT) and a short plant (tt), what are the offspring?', 'All tall (Tt)', 'All short (tt)', 'Half tall and half short', 'Three tall to one short', 'Every offspring receives T from one parent and t from the other, so all are Tt and tall.'],
  ['In a cross between two short pea plants (tt × tt), what are the offspring?', 'All short (tt)', 'All tall (TT)', 'Half tall and half short', 'Three tall to one short', 'Both parents can pass on only t, so all offspring are tt and short.'],
  ['What is the genotype ratio of a monohybrid cross Tt × Tt?', '1 TT : 2 Tt : 1 tt', '3 : 1', '1 : 1', '1 TT : 1 tt', 'A Punnett square for Tt × Tt gives 1 TT, 2 Tt and 1 tt.'],
  ['A heterozygous tall plant (Tt) is crossed with another heterozygous tall plant (Tt). What is the probability that an offspring is short?', '1/4', '1/2', '3/4', '1/3', 'Only the tt genotype is short, and it occurs in one of four outcomes.'],
  ['In a cross Aa × aa, what is the probability that an offspring shows the recessive phenotype?', '1/2', '1/4', '3/4', '0', 'Half the offspring are aa and show the recessive phenotype.'],
  ['In a cross Aa × Aa, what is the probability that an offspring is homozygous dominant?', '1/4', '1/2', '3/4', '1/3', 'Only one of the four outcomes is AA.'],
];
for (const [prompt, correct, w1, w2, w3, explanation] of geneticsCases) {
  add('Heredity & Variation', prompt, correct, [w1, w2, w3], explanation);
}

const bloodDonors: [string, string, string, string, string][] = [
  ['Group O recipient', 'O only', 'A or O', 'B or O', 'A, B, AB or O'],
  ['Group A recipient', 'A or O', 'O only', 'B or O', 'A, B, AB or O'],
  ['Group B recipient', 'B or O', 'O only', 'A or O', 'A, B, AB or O'],
  ['Group AB recipient', 'A, B, AB or O', 'O only', 'A or O', 'B or O'],
];
for (const [recipient, correct, w1, w2, w3] of bloodDonors) {
  add(
    'Heredity & Variation',
    `Which blood group(s) can be safely given to a ${recipient} in a transfusion?`,
    correct,
    [w1, w2, w3],
    `A ${recipient} can safely receive ${correct.toLowerCase()} blood.`,
  );
}

const variationFacts: [string, string, string, string, string, string][] = [
  ['Which of these is an example of morphological variation?', 'Difference in height among students', 'Difference in blood group', 'Difference in genotype', 'Difference in enzyme activity', 'Height is an observable bodily difference, so it is morphological variation.'],
  ['Which of these is an example of physiological variation?', 'Difference in blood group among people', 'Difference in skin colour', 'Difference in height', 'Difference in fingerprint pattern', 'Blood group is a difference in body processes, so it is physiological variation.'],
  ['Which of these is used in crime detection?', 'Fingerprints', 'Blood volume', 'Hair length', 'Height only', 'Fingerprint patterns are unique and are used to identify people.'],
  ['Which blood group is called the universal donor?', 'Group O', 'Group A', 'Group B', 'Group AB', 'Group O blood has no A or B antigens, so it can be given to all groups.'],
  ['Which blood group is called the universal recipient?', 'Group AB', 'Group O', 'Group A', 'Group B', 'Group AB has no antibodies against A or B, so it can receive any group.'],
  ['Which of these causes new variation in a population?', 'Mutation', 'Mitosis', 'Binary fission', 'Cloning', 'Mutation changes the genetic material and creates new alleles.'],
  ['Which of these is a sex-linked character?', 'Colour blindness', 'Height', 'Blood group', 'Skin colour', 'Colour blindness is controlled by a gene on the X chromosome.'],
  ['Which chromosomes determine sex in humans?', 'X and Y chromosomes', 'Autosomes', 'Chromosome 21 only', 'Mitochondrial DNA', 'Females have XX and males have XY sex chromosomes.'],
];
for (const [prompt, correct, w1, w2, w3, explanation] of variationFacts) {
  add('Heredity & Variation', prompt, correct, [w1, w2, w3], explanation);
}

// ---------- Evolution & Biotechnology ----------
pairs('Evolution & Biotechnology', [
  ['Evolution', 'the gradual change in organisms over long periods of time'],
  ['Adaptation', 'a feature that helps an organism survive in its environment'],
  ['Natural selection', 'the process by which organisms with useful variations survive and reproduce'],
  ['Struggle for existence', 'the competition among organisms for limited resources'],
  ['Survival of the fittest', 'the idea that organisms best adapted to their environment survive and reproduce'],
  ['Fossil', 'the preserved remains or trace of an organism that lived long ago'],
  ['Fossil record', 'the collection of fossils that shows the history of life on earth'],
  ['Homologous structure', 'body parts with the same basic plan in different organisms due to common ancestry'],
  ['Analogous structure', 'body parts with similar function but different basic structure'],
  ['Vestigial organ', 'a reduced organ that has lost most of its function during evolution'],
  ['Adaptive colouration', 'colouring that helps an organism blend with its surroundings or warn predators'],
  ['Mimicry', 'the resemblance of one organism to another or to an object for protection'],
  ['Comparative embryology', 'the study of similarities in embryos of different organisms as evidence for evolution'],
  ['Comparative anatomy', 'the study of similarities and differences in body structures as evidence for evolution'],
  ['Biotechnology', 'the use of living organisms or their parts to make useful products'],
  ['Recombinant DNA technology', 'the technique of joining DNA from different sources'],
  ['Fermentation', 'the use of microorganisms to break down substances and make products such as alcohol'],
  ['Tissue culture', 'the growing of cells or tissues in a nutrient medium outside the organism'],
  ['Transgenic organism', 'an organism that contains a gene from another species'],
  ['Biogas', 'a mixture of methane and carbon dioxide produced by bacterial breakdown of organic waste'],
  ['Vaccine', 'a preparation that stimulates the body to produce immunity to a disease'],
  ['Antibiotic', 'a substance produced by microorganisms that kills or stops the growth of bacteria'],
  ['Gene therapy', 'the treatment of a genetic disorder by correcting or replacing a faulty gene'],
]);

const evolutionEvidence: [string, string][] = [
  ['the forelimbs of humans, whales and bats', 'Homologous structures'],
  ['the wings of insects and the wings of birds', 'Analogous structures'],
  ['the human appendix', 'Vestigial organs'],
  ['the coccyx in humans', 'Vestigial organs'],
  ['the ear muscles of humans', 'Vestigial organs'],
  ['the flippers of penguins and dolphins', 'Analogous structures'],
  ['the bones of the forelimb in a human and a horse', 'Homologous structures'],
  ['the wings of bats and the forelimbs of humans', 'Homologous structures'],
  ['the eye of an octopus and the eye of a fish', 'Analogous structures'],
];
const evidenceTypes = ['Homologous structures', 'Analogous structures', 'Vestigial organs', 'Fossil record'];
for (const [example, evidence] of evolutionEvidence) {
  add(
    'Evolution & Biotechnology',
    `What type of evolutionary evidence is provided by ${example}?`,
    evidence,
    evidenceTypes.filter((item) => item !== evidence),
    `This is an example of ${evidence.toLowerCase()}.`,
  );
}

const scientists: [string, string][] = [
  ['Jean-Baptiste Lamarck', 'the theory of inheritance of acquired characteristics'],
  ['Charles Darwin', 'the theory of natural selection'],
  ['Hugo de Vries', 'the mutation theory of evolution'],
  ['Gregor Mendel', 'the laws of inheritance'],
];
const theories = scientists.map((item) => item[1]);
for (const [scientist, theory] of scientists) {
  add(
    'Evolution & Biotechnology',
    `Which theory is associated with ${scientist}?`,
    theory,
    theories.filter((item) => item !== theory).slice(0, 3),
    `${scientist} is associated with ${theory}.`,
  );
}

const biotechProducts: [string, string][] = [
  ['bread', 'Yeast'],
  ['beer', 'Yeast'],
  ['yoghurt', 'Lactobacillus'],
  ['penicillin', 'Penicillium'],
  ['human insulin', 'Genetically modified bacteria'],
  ['citric acid', 'Aspergillus niger'],
];
const microbes = ['Yeast', 'Lactobacillus', 'Penicillium', 'Genetically modified bacteria', 'Aspergillus niger'];
for (const [product, organism] of biotechProducts) {
  add(
    'Evolution & Biotechnology',
    `Which microorganism is used in the production of ${product}?`,
    organism,
    microbes.filter((item) => item !== organism).slice(0, 3),
    `${organism} is used to produce ${product}.`,
  );
}

const biotechFacts: [string, string, string, string, string, string][] = [
  ['Bt maize is genetically modified to resist...', 'insect pests', 'drought only', 'herbicides only', 'fungal infections only', 'Bt maize carries a bacterial gene that makes it resistant to insect pests.'],
  ['Which nutrient is golden rice designed to provide?', 'Vitamin A', 'Vitamin C', 'Iron', 'Calcium', 'Golden rice is enriched with beta-carotene, which the body converts to vitamin A.'],
  ['How does a vaccine protect the body?', 'It stimulates the body to produce immunity', 'It kills all bacteria in the blood directly', 'It replaces faulty genes', 'It supplies extra nutrients', 'A vaccine trains the immune system to recognise and fight a pathogen.'],
  ['What is the main component of biogas?', 'Methane', 'Oxygen', 'Nitrogen', 'Hydrogen', 'Biogas is mainly methane and carbon dioxide.'],
  ['What is the main aim of gene therapy?', 'To correct or replace a faulty gene', 'To improve food taste', 'To increase blood volume', 'To clone an organism', 'Gene therapy treats genetic disorders by correcting or replacing faulty genes.'],
  ['Tissue culture is especially useful in agriculture for...', 'producing many identical plants quickly', 'making biogas', 'killing insect pests', 'extracting minerals from soil', 'Tissue culture multiplies plant cells into many identical plantlets.'],
  ['Which of these is a product of fermentation by yeast?', 'Ethanol', 'Antibiotic', 'Vaccine', 'Insulin', 'Yeast ferments sugar to ethanol and carbon dioxide.'],
];
for (const [prompt, correct, w1, w2, w3, explanation] of biotechFacts) {
  add('Evolution & Biotechnology', prompt, correct, [w1, w2, w3], explanation);
}

export const extraBiologyQuestions: Question[] = staticBank('biology', 'genb', rows);
