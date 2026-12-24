import type { StaticRow } from './types';
import { fmt, staticBank, uniqueDistractors } from './helpers';

const rows: StaticRow[] = [];

function add(topic: string, prompt: string, correct: string, wrong: string[], explanation: string) {
  const [w1, w2, w3] = uniqueDistractors(correct, wrong);
  rows.push([topic, prompt, correct, w1, w2, w3, explanation]);
}

function addNum(topic: string, prompt: string, correct: number, wrong: number[], explanation: string, unit = '') {
  const withUnit = (value: number) => (unit ? `${fmt(value)} ${unit}` : fmt(value));
  const correctText = withUnit(correct);
  const candidates = wrong.map(withUnit).filter((text) => text !== correctText);
  for (const extra of [correct + 1, correct - 1, correct + 2, correct * 2, correct / 2, correct + 10]) {
    const text = withUnit(extra);
    if (text !== correctText && !candidates.includes(text)) candidates.push(text);
    if (candidates.length >= 6) break;
  }
  const [w1, w2, w3] = uniqueDistractors(correctText, candidates);
  rows.push([topic, prompt, correctText, w1, w2, w3, explanation]);
}

// ---------- Separation & Purification ----------
const separationMethods: [string, string, string][] = [
  ['sand and water', 'Filtration', 'The sand is insoluble and stays on the filter paper while water passes through as the filtrate.'],
  ['iron filings and sulphur powder', 'Magnetic separation', 'Only the iron filings are attracted by a magnet, leaving the sulphur behind.'],
  ['iodine and sand', 'Sublimation', 'Iodine sublimes on heating and the vapour is collected as solid iodine, leaving the sand.'],
  ['ammonium chloride and sodium chloride', 'Sublimation', 'Ammonium chloride sublimes on heating while sodium chloride remains behind.'],
  ['ethanol and water', 'Fractional distillation', 'Ethanol and water have different boiling points, so they separate on a fractionating column.'],
  ['crude oil', 'Fractional distillation', 'The fractions of crude oil have different boiling point ranges and separate on a fractionating column.'],
  ['immiscible oil and water', 'Separating funnel', 'The two liquids form immiscible layers of different densities and are tapped off separately.'],
  ['ink dyes', 'Paper chromatography', 'The dyes move up the paper at different rates because of their different solubilities and attractions.'],
  ['copper(II) sulphate solution', 'Crystallisation', 'Evaporating the solution to saturation and then cooling gives crystals of copper(II) sulphate.'],
  ['salt solution', 'Evaporation to dryness', 'The water evaporates and the dissolved salt is recovered as a solid.'],
  ['salt from sea water', 'Evaporation / crystallisation', 'Sea water is evaporated in shallow pans to obtain salt crystals.'],
  ['chaff and grain', 'Winnowing', 'The lighter chaff is blown away from the heavier grains by wind or air from a fan.'],
  ['sand and gravel', 'Sieving', 'The different particle sizes are separated by a sieve with suitable mesh size.'],
  ['cream from milk', 'Centrifugation', 'The denser milk is thrown outwards faster than the lighter cream when spun at high speed.'],
  ['a mixture of two miscible liquids with close boiling points', 'Fractional distillation', 'The fractionating column gives repeated condensation and vaporisation, separating liquids with close boiling points.'],
] as [string, string, string][];
for (const [mixture, method, explanation] of separationMethods) {
  add('Separation & Purification', `Which method is most suitable for separating ${mixture}?`, method, ['Filtration', 'Sublimation', 'Chromatography', 'Separating funnel', 'Magnetic separation', 'Crystallisation'].filter((v) => v !== method), explanation);
}

const apparatusUses: [string, string, string[]][] = [
  ['holding a filter paper during filtration', 'filter funnel', ['condenser', 'separating funnel', 'evaporating dish']],
  ['condensing vapour into liquid during distillation', 'Liebig condenser', ['filter funnel', 'separating funnel', 'burette']],
  ['separating two immiscible liquids', 'separating funnel', ['filter funnel', 'Liebig condenser', 'pipette']],
  ['evaporating a solution to obtain crystals', 'evaporating dish', ['burette', 'condenser', 'filter funnel']],
  ['measuring a fixed volume of liquid accurately', 'pipette', ['measuring cylinder', 'beaker', 'evaporating dish']],
  ['measuring approximate volumes of liquid', 'measuring cylinder', ['pipette', 'burette', 'filter funnel']],
  ['heating a solid strongly in air', 'crucible', ['filter funnel', 'condenser', 'burette']],
  ['testing for gases in the laboratory', 'gas jar', ['crucible', 'pipette', 'condenser']],
] as [string, string, string[]][];
for (const [use, apparatus, wrong] of apparatusUses) {
  add('Separation & Purification', `Which apparatus is used for ${use}?`, apparatus, wrong, `A ${apparatus} is used for ${use}.`);
}

for (const [prompt, correct, wrong, explanation] of [
  ['Which of these is a pure substance?', 'Distilled water', ['Sea water', 'Air', 'Brass'], 'Distilled water contains only water molecules. Sea water, air and brass are mixtures.'],
  ['A solid that sublimes on heating is...', 'Ammonium chloride', ['Sodium chloride', 'Copper(II) sulphate', 'Potassium nitrate'], 'Ammonium chloride changes directly from solid to gas on heating and back to solid on cooling.'],
  ['In paper chromatography, the solvent moves up the paper while the components separate because of differences in their...', 'solubility and attraction to the paper', ['melting points only', 'densities only', 'masses only'], 'Components move at different rates depending on how soluble they are and how strongly they are attracted to the paper.'],
  ['The ratio of the distance moved by a solute to the distance moved by the solvent in chromatography is called...', 'Rf value', ['melting point', 'retention volume', 'solubility product'], 'Rf = distance moved by solute ÷ distance moved by solvent.'],
  ['A mixture of ethanol and water can be separated by fractional distillation because the two liquids have different...', 'boiling points', ['densities', 'colours', 'melting points'], 'Fractional distillation separates liquids with different boiling points.'],
  ['The liquid collected after distillation is called the...', 'distillate', ['residue', 'filtrate', 'sublimate'], 'The condensed liquid collected is the distillate while the liquid left in the flask is the residue.'],
  ['The liquid that passes through the filter paper during filtration is called the...', 'filtrate', ['residue', 'distillate', 'condensate'], 'The clear liquid that passes through the filter paper is the filtrate.'],
  ['Which technique is used to separate a mixture of benzoic acid and sodium chloride?', 'Sublimation', ['Filtration', 'Centrifugation', 'Winnowing'], 'Benzoic acid sublimes on heating while sodium chloride does not.'],
  ['Rock salt containing sand can be purified by first dissolving in water, filtering and then...', 'evaporating the filtrate', ['subliming the residue', 'using a magnet', 'centrifuging the filter paper'], 'The sand is removed as the residue; evaporating the filtrate recovers the salt.'],
  ['Water can be obtained from salt solution by...', 'simple distillation', ['filtration', 'sublimation', 'magnetic separation'], 'Distillation evaporates water and condenses it as pure water, leaving the salt behind.'],
  ['The separation of a mixture of two miscible liquids with boiling points 78 °C and 100 °C is best done by...', 'fractional distillation', ['filtration', 'decantation', 'sublimation'], 'Fractional distillation separates liquids with different boiling points, such as ethanol (78 °C) and water (100 °C).'],
  ['Which pair of liquids forms two layers that can be separated with a separating funnel?', 'Water and kerosene', ['Water and ethanol', 'Ethanol and acetone', 'Water and vinegar'], 'Water and kerosene are immiscible and form two layers of different density.'],
  ['Which of these processes yields pure water from sea water?', 'Distillation', ['Sedimentation', 'Decantation', 'Chlorination'], 'Distillation removes dissolved salts and gives pure water.'],
  ['Which of these is a homogeneous mixture?', 'Salt solution', ['Sand and water', 'Oil and water', 'Iron filings and sulphur'], 'Salt solution has uniform composition throughout. The others are heterogeneous mixtures.'],
  ['A saturated solution is one that...', 'cannot dissolve more solute at that temperature', ['contains no solute', 'contains too much water', 'can dissolve any amount of solute'], 'At a given temperature, a saturated solution has dissolved the maximum amount of solute it can hold.'],
  ['Which method would you use to recover solid sodium chloride from its aqueous solution?', 'Evaporation to dryness', ['Filtration', 'Magnetic separation', 'Fractional distillation'], 'Sodium chloride is non-volatile and stays behind as a solid when the water evaporates.'],
] as [string, string, string[], string][]) {
  add('Separation & Purification', prompt, correct, wrong, explanation);
}

// ---------- Stoichiometry & Gas Laws ----------
const compounds: [string, number][] = [
  ['H₂O', 18], ['CO₂', 44], ['NaCl', 58.5], ['CaCO₃', 100], ['NaOH', 40], ['H₂SO₄', 98],
  ['HCl', 36.5], ['Na₂CO₃', 106], ['CuSO₄', 160], ['O₂', 32], ['NH₃', 17], ['CH₄', 16],
  ['KOH', 56], ['MgO', 40], ['CaO', 56], ['NaHCO₃', 84], ['KNO₃', 101], ['Ca(OH)₂', 74],
];
for (const [formula, mm] of compounds) {
  for (const k of [0.5, 1, 2]) {
    const mass = mm * k;
    addNum('Stoichiometry & Gas Laws', `Calculate the number of moles in ${fmt(mass)} g of ${formula}. (Molar mass of ${formula} = ${mm} g/mol)`, mass / mm, [mass * mm, (mass / mm) + 1, (mass / mm) / 2], `Number of moles = mass ÷ molar mass = ${fmt(mass)} ÷ ${mm} = ${fmt(mass / mm)} mol.`, 'mol');
  }
}
for (const [formula, mm] of compounds.slice(0, 16)) {
  const n = 0.5 + (mm % 3) * 0.5;
  addNum('Stoichiometry & Gas Laws', `What is the mass of ${fmt(n)} mol of ${formula}? (Molar mass of ${formula} = ${mm} g/mol)`, n * mm, [n * mm * 2, n * mm / 2, n + mm], `Mass = number of moles × molar mass = ${fmt(n)} × ${mm} = ${fmt(n * mm)} g.`, 'g');
}
for (const n of [0.5, 1, 2, 2.5, 3, 4, 5]) {
  addNum('Stoichiometry & Gas Laws', `Calculate the volume occupied by ${fmt(n)} mol of a gas at STP. (Molar volume = 22.4 dm³/mol)`, n * 22.4, [n * 22.4 * 2, n * 22.4 / 2, n * 24], `Volume = moles × 22.4 dm³ = ${fmt(n)} × 22.4 = ${fmt(n * 22.4)} dm³.`, 'dm³');
}
for (const v of [11.2, 22.4, 33.6, 44.8, 56, 67.2]) {
  addNum('Stoichiometry & Gas Laws', `How many moles of a gas are present in ${fmt(v)} dm³ at STP? (Molar volume = 22.4 dm³/mol)`, v / 22.4, [v * 22.4, v / 11.2, v + 22.4], `Moles = volume ÷ 22.4 = ${fmt(v)} ÷ 22.4 = ${fmt(v / 22.4)} mol.`, 'mol');
}
for (const [p1, v1, p2] of [[100, 2, 200], [200, 3, 100], [150, 4, 300], [120, 5, 200], [80, 6, 240], [250, 2, 100], [100, 8, 400], [60, 10, 300], [90, 4, 120], [75, 6, 150]]) {
  const v2 = (p1 * v1) / p2;
  addNum('Stoichiometry & Gas Laws', `A gas occupies ${v1} dm³ at a pressure of ${p1} kPa. Find its volume at ${p2} kPa if the temperature is constant.`, v2, [p1 * v1, v2 / 2, v2 * 2], `Boyle's law: P₁V₁ = P₂V₂, so V₂ = (${p1} × ${v1}) ÷ ${p2} = ${fmt(v2)} dm³.`, 'dm³');
}
for (const [v1, t1, t2] of [[3, 300, 400], [4, 300, 450], [2, 200, 300], [5, 250, 300], [6, 300, 350], [8, 200, 400], [3, 150, 250], [10, 300, 360]]) {
  const v2 = (v1 * t2) / t1;
  addNum('Stoichiometry & Gas Laws', `A gas occupies ${v1} dm³ at ${t1} K. Find its volume at ${t2} K if the pressure is constant.`, v2, [v1 * t1 / t2, v2 / 2, v2 * 2], `Charles's law: V₁/T₁ = V₂/T₂, so V₂ = ${v1} × ${t2}/${t1} = ${fmt(v2)} dm³.`, 'dm³');
}
for (const [p1, t1, t2] of [[100, 300, 400], [200, 300, 450], [150, 300, 350], [120, 300, 400], [250, 300, 360], [90, 270, 360]]) {
  const p2 = (p1 * t2) / t1;
  addNum('Stoichiometry & Gas Laws', `A fixed volume of gas exerts a pressure of ${p1} kPa at ${t1} K. Find its pressure at ${t2} K.`, p2, [p1 * t1 / t2, p2 / 2, p2 * 2], `Pressure law: P₁/T₁ = P₂/T₂, so P₂ = ${p1} × ${t2}/${t1} = ${fmt(p2)} kPa.`, 'kPa');
}
for (const n of [0.5, 1, 2, 3, 4]) {
  add('Stoichiometry & Gas Laws', `How many molecules are in ${n} mol of a substance? (Avogadro constant = 6.02 × 10²³ mol⁻¹)`, `${fmt(n * 6.02, 2)} × 10²³ molecules`, [`${fmt(n * 3.01, 2)} × 10²³ molecules`, `${fmt(n * 12.04, 2)} × 10²³ molecules`, `${fmt(n * 22.4, 2)} × 10²³ molecules`], `${n} mol × 6.02 × 10²³ = ${fmt(n * 6.02, 2)} × 10²³ molecules.`);
}
for (const [n, v] of [[0.1, 0.5], [0.2, 0.4], [0.5, 1], [0.25, 2], [0.4, 0.8], [0.15, 3], [0.3, 1.5], [0.6, 2], [0.75, 2.5], [1, 4]]) {
  addNum('Stoichiometry & Gas Laws', `A solution contains ${fmt(n)} mol of solute in ${fmt(v)} dm³ of solution. Calculate its concentration.`, n / v, [n * v, (n / v) * 2, (n / v) / 2], `Concentration = moles ÷ volume = ${fmt(n)} ÷ ${fmt(v)} = ${fmt(n / v)} mol/dm³.`, 'mol/dm³');
}
for (const [c, v] of [[0.1, 0.5], [0.2, 2], [0.5, 1], [1, 0.25], [0.4, 0.5], [0.25, 4], [0.5, 3], [0.05, 2]]) {
  addNum('Stoichiometry & Gas Laws', `Calculate the number of moles of solute in ${fmt(v)} dm³ of ${fmt(c)} mol/dm³ solution.`, c * v, [c + v, c / v, c * v * 2], `Moles = concentration × volume = ${fmt(c)} × ${fmt(v)} = ${fmt(c * v)} mol.`, 'mol');
}
for (const [element, compound, pct] of [
  ['hydrogen', 'H₂O', 11.1], ['oxygen', 'H₂O', 88.9], ['carbon', 'CO₂', 27.3], ['oxygen', 'CO₂', 72.7],
  ['nitrogen', 'NH₃', 82.4], ['hydrogen', 'NH₃', 17.6], ['nitrogen', 'NO₂', 30.4], ['oxygen', 'NO₂', 69.6],
  ['sulphur', 'H₂SO₄', 32.7], ['oxygen', 'H₂SO₄', 65.3], ['hydrogen', 'H₂SO₄', 2.0],
  ['sodium', 'NaCl', 39.3], ['chlorine', 'NaCl', 60.7], ['calcium', 'CaCO₃', 40.0], ['carbon', 'CaCO₃', 12.0],
  ['oxygen', 'CaCO₃', 48.0], ['nitrogen', 'HNO₃', 22.2], ['calcium', 'CaO', 71.4], ['magnesium', 'MgO', 60.0],
  ['iron', 'Fe₂O₃', 70.0],
] as [string, string, number][]) {
  add('Stoichiometry & Gas Laws', `Find the percentage by mass of ${element} in ${compound}.`, `${pct}%`, [`${pct / 2}%`, `${pct + 10}%`, `${100 - pct === pct ? pct + 5 : 100 - pct}%`], `Percentage of ${element} = (mass of ${element} in one mole ÷ molar mass of ${compound}) × 100 = ${pct}%.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['At constant temperature, the volume of a fixed mass of gas is inversely proportional to its pressure. This is...', 'Boyle\'s law', ['Charles\'s law', 'Pressure law', 'Avogadro\'s law'], 'Boyle\'s law states P₁V₁ = P₂V₂ at constant temperature.'],
  ['The volume of a fixed mass of gas is directly proportional to its absolute temperature at constant pressure. This is...', 'Charles\'s law', ['Boyle\'s law', 'Pressure law', 'Dalton\'s law'], 'Charles\'s law states V₁/T₁ = V₂/T₂ at constant pressure.'],
  ['The pressure of a fixed mass of gas is directly proportional to its absolute temperature at constant volume. This is...', 'Pressure law', ['Boyle\'s law', 'Charles\'s law', 'Avogadro\'s law'], 'The pressure law states P₁/T₁ = P₂/T₂ at constant volume.'],
  ['Equal volumes of all gases at the same temperature and pressure contain equal numbers of molecules. This is...', 'Avogadro\'s law', ['Boyle\'s law', 'Charles\'s law', 'Graham\'s law'], 'Avogadro\'s law relates equal volumes of gases to equal numbers of molecules under the same conditions.'],
  ['The molar volume of any gas at STP is approximately...', '22.4 dm³', ['24.0 dm³', '11.2 dm³', '44.8 dm³'], 'One mole of any gas occupies about 22.4 dm³ at standard temperature and pressure.'],
  ['Standard temperature and pressure (STP) refers to...', '0 °C and 1 atm', ['25 °C and 1 atm', '0 °C and 2 atm', '100 °C and 1 atm'], 'STP is 0 °C (273 K) and 1 atmosphere (101.3 kPa).'],
  ['The empirical formula of a compound gives...', 'the simplest whole-number ratio of atoms', ['the actual number of atoms', 'the molar mass', 'the percentage by volume'], 'The empirical formula shows the simplest ratio of atoms in a compound.'],
  ['A compound contains 40% carbon, 6.7% hydrogen and 53.3% oxygen by mass. Its empirical formula is...', 'CH₂O', ['C₂H₄O', 'CHO', 'CH₄O'], 'Moles: C = 40/12 = 3.33, H = 6.7/1 = 6.7, O = 53.3/16 = 3.33. Ratio 1 : 2 : 1 gives CH₂O.'],
  ['The relative molecular mass of a gas can be found from its vapour density by multiplying by...', '2', ['4', '1', '22.4'], 'Relative molecular mass = 2 × vapour density.'],
  ['The number of moles of a substance is equal to...', 'mass ÷ molar mass', ['mass × molar mass', 'volume × pressure', 'mass ÷ volume'], 'Number of moles n = mass (g) ÷ molar mass (g/mol).'],
] as [string, string, string[], string][]) {
  add('Stoichiometry & Gas Laws', prompt, correct, wrong, explanation);
}

// ---------- Atomic Structure & Periodicity ----------
const elements: [string, string, number][] = [
  ['hydrogen', 'H', 1], ['helium', 'He', 2], ['lithium', 'Li', 3], ['beryllium', 'Be', 4], ['boron', 'B', 5],
  ['carbon', 'C', 6], ['nitrogen', 'N', 7], ['oxygen', 'O', 8], ['fluorine', 'F', 9], ['neon', 'Ne', 10],
  ['sodium', 'Na', 11], ['magnesium', 'Mg', 12], ['aluminium', 'Al', 13], ['silicon', 'Si', 14], ['phosphorus', 'P', 15],
  ['sulphur', 'S', 16], ['chlorine', 'Cl', 17], ['argon', 'Ar', 18], ['potassium', 'K', 19], ['calcium', 'Ca', 20],
];
for (const [name, symbol, z] of elements) {
  addNum('Atomic Structure & Periodicity', `What is the atomic number of ${name}?`, z, [z + 1, z - 1, z + 2], `${name} has the symbol ${symbol} and atomic number ${z}.`);
  add('Atomic Structure & Periodicity', `Which element has the symbol ${symbol}?`, name.charAt(0).toUpperCase() + name.slice(1), elements.filter((e) => e[0] !== name).slice(0, 3).map((e) => e[0].charAt(0).toUpperCase() + e[0].slice(1)), `The symbol ${symbol} stands for ${name}.`);
}
for (const [z, config] of [[3, '2, 1'], [4, '2, 2'], [5, '2, 3'], [6, '2, 4'], [7, '2, 5'], [8, '2, 6'], [9, '2, 7'], [11, '2, 8, 1'], [12, '2, 8, 2'], [13, '2, 8, 3'], [15, '2, 8, 5'], [16, '2, 8, 6'], [17, '2, 8, 7'], [19, '2, 8, 8, 1'], [20, '2, 8, 8, 2']] as [number, string][]) {
  add('Atomic Structure & Periodicity', `What is the electronic configuration of an atom with atomic number ${z}?`, config, ['2, 8', '2, 8, 8', '2, 7, 1', '2, 6, 2'].filter((v) => v !== config), `Fill the shells in order: 2, 8, 8, ... For Z = ${z}, the configuration is ${config}.`);
}
for (const [config, group, period] of [['2, 1', 1, 2], ['2, 4', 4, 2], ['2, 7', 7, 2], ['2, 8, 1', 1, 3], ['2, 8, 3', 3, 3], ['2, 8, 5', 5, 3], ['2, 8, 7', 7, 3], ['2, 8, 8, 1', 1, 4], ['2, 8, 8, 2', 2, 4]] as [string, number, number][]) {
  addNum('Atomic Structure & Periodicity', `An element has the electronic configuration ${config}. In which group of the periodic table is it?`, group, [period, group + 1, 8 - group], `The outermost shell has ${group} electron${group === 1 ? '' : 's'}, so the element is in group ${group}.`);
  addNum('Atomic Structure & Periodicity', `An element has the electronic configuration ${config}. In which period of the periodic table is it?`, period, [group, period + 1, period - 1], `The element has ${period} occupied shells, so it is in period ${period}.`);
}
for (const [symbol, z, a] of [['C', 6, 14], ['Na', 11, 23], ['Cl', 17, 37], ['O', 8, 18], ['U', 92, 235], ['N', 7, 15], ['H', 1, 3], ['Al', 13, 27], ['S', 16, 34], ['K', 19, 39], ['Ca', 20, 40], ['Fe', 26, 56]] as [string, number, number][]) {
  addNum('Atomic Structure & Periodicity', `How many neutrons are in an atom of ${symbol}-${a}? (Atomic number of ${symbol} = ${z})`, a - z, [z, a, a + z], `Neutrons = mass number − atomic number = ${a} − ${z} = ${a - z}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['The mass number of an atom is the sum of...', 'protons and neutrons', ['protons and electrons', 'neutrons and electrons', 'protons only'], 'Mass number A = number of protons + number of neutrons.'],
  ['Isotopes of an element have the same...', 'atomic number but different mass numbers', ['mass number but different atomic numbers', 'number of neutrons but different protons', 'mass and atomic number'], 'Isotopes have the same number of protons but different numbers of neutrons.'],
  ['Which particles are found in the nucleus of an atom?', 'Protons and neutrons', ['Protons and electrons', 'Electrons only', 'Neutrons and electrons'], 'The nucleus contains protons and neutrons, while electrons orbit outside it.'],
  ['In the periodic table, elements are arranged in order of increasing...', 'atomic number', ['atomic mass', 'density', 'number of neutrons'], 'Modern periodic law arranges elements by increasing atomic number.'],
  ['Which element has the highest electronegativity?', 'Fluorine', ['Chlorine', 'Oxygen', 'Nitrogen'], 'Fluorine is the most electronegative element.'],
  ['Moving down a group in the periodic table, atomic radius generally...', 'increases', ['decreases', 'stays the same', 'becomes zero'], 'Adding electron shells increases the size of the atom down a group.'],
  ['Moving across a period from left to right, ionization energy generally...', 'increases', ['decreases', 'stays constant', 'becomes zero'], 'Nuclear charge increases while shielding stays similar, so electrons are held more tightly across a period.'],
  ['Which of these is a noble gas?', 'Argon', ['Chlorine', 'Nitrogen', 'Oxygen'], 'Argon belongs to group 0 (group 18), the noble gases.'],
  ['The number of electrons in the outermost shell of a sodium atom (atomic number 11) is...', '1', ['2', '8', '11'], 'Sodium has configuration 2, 8, 1, so it has one valence electron.'],
  ['Which of these is a metalloid?', 'Silicon', ['Sodium', 'Chlorine', 'Copper'], 'Silicon has properties between metals and non-metals, so it is a metalloid.'],
  ['The group number of an element is determined by the number of...', 'electrons in its outermost shell', ['electron shells', 'neutrons', 'protons in the nucleus'], 'Elements in the same group have the same number of valence electrons.'],
  ['The period number of an element is determined by the number of...', 'occupied electron shells', ['valence electrons', 'protons', 'neutrons'], 'The number of occupied shells gives the period of the element.'],
] as [string, string, string[], string][]) {
  add('Atomic Structure & Periodicity', prompt, correct, wrong, explanation);
}

// ---------- Chemical Bonding & Structure ----------
for (const [compound, bond] of [
  ['NaCl', 'Ionic bond'], ['MgO', 'Ionic bond'], ['CaCl₂', 'Ionic bond'], ['KBr', 'Ionic bond'], ['Na₂O', 'Ionic bond'],
  ['CH₄', 'Covalent bond'], ['H₂O', 'Covalent bond'], ['CO₂', 'Covalent bond'], ['NH₃', 'Covalent bond'], ['HCl', 'Covalent bond'],
  ['Cl₂', 'Covalent bond'], ['O₂', 'Covalent bond'], ['NH₄⁺ in NH₄Cl', 'Dative covalent bond'], ['Copper metal', 'Metallic bond'], ['Sodium metal', 'Metallic bond'],
] as [string, string][]) {
  add('Chemical Bonding & Structure', `What type of bond is present in ${compound}?`, bond, ['Ionic bond', 'Covalent bond', 'Metallic bond', 'Dative covalent bond'].filter((v) => v !== bond), `${compound} contains ${bond.toLowerCase()}${bond.endsWith('s') ? 's' : 'ing'}.`);
}
for (const [molecule, shape] of [['CH₄', 'Tetrahedral'], ['NH₃', 'Trigonal pyramidal'], ['H₂O', 'Bent (V-shaped)'], ['CO₂', 'Linear'], ['BF₃', 'Trigonal planar'], ['BeCl₂', 'Linear'], ['PCl₅', 'Trigonal bipyramidal'], ['SF₆', 'Octahedral']] as [string, string][]) {
  add('Chemical Bonding & Structure', `What is the molecular shape of ${molecule}?`, shape, ['Tetrahedral', 'Trigonal pyramidal', 'Bent (V-shaped)', 'Linear', 'Trigonal planar', 'Octahedral'].filter((v) => v !== shape), `According to VSEPR theory, ${molecule} has a ${shape.toLowerCase()} shape.`);
}
for (const [molecule, bp, lp] of [['H₂O', 2, 2], ['NH₃', 3, 1], ['CH₄', 4, 0], ['CO₂', 2, 0], ['BF₃', 3, 0], ['PCl₅', 5, 0], ['SF₆', 6, 0]] as [string, number, number][]) {
  addNum('Chemical Bonding & Structure', `How many lone pairs of electrons are on the central atom of ${molecule}?`, lp, [bp, lp + 1, lp + 2], `${molecule} has ${bp} bonding pair${bp === 1 ? '' : 's'} and ${lp} lone pair${lp === 1 ? '' : 's'} on the central atom.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these molecules is polar?', 'H₂O', ['CO₂', 'CH₄', 'CCl₄'], 'Water has a bent shape and unequal sharing of electrons, so it has a dipole moment and is polar.'],
  ['Which of these molecules is non-polar?', 'CO₂', ['H₂O', 'NH₃', 'HCl'], 'Carbon dioxide is linear and the dipoles cancel, so the molecule is non-polar.'],
  ['A covalent bond is formed by...', 'sharing of electrons between atoms', ['transfer of electrons from one atom to another', 'loss of protons', 'attraction between ions'], 'A covalent bond is formed when atoms share one or more pairs of electrons.'],
  ['An ionic bond is formed by...', 'transfer of electrons from a metal atom to a non-metal atom', ['sharing of electrons between two non-metals', 'sharing of electrons between two metals', 'gain of neutrons'], 'Ionic bonding involves the complete transfer of electrons to form oppositely charged ions.'],
  ['Which force exists between water molecules?', 'Hydrogen bonding', ['Ionic bonding', 'Metallic bonding', 'Covalent bonding'], 'Strong hydrogen bonds form between water molecules because hydrogen is attached to oxygen.'],
  ['Which of these has a giant covalent structure?', 'Diamond', ['Sodium chloride', 'Carbon dioxide', 'Iodine'], 'Diamond is a giant covalent network of carbon atoms, giving it a very high melting point.'],
  ['Which property supports the idea that ions are present in sodium chloride?', 'It conducts electricity when molten or dissolved in water', ['It is a gas at room temperature', 'It does not dissolve in water', 'It has a low melting point'], 'Molten or dissolved sodium chloride conducts electricity because its ions are free to move.'],
  ['Which of these is a dative covalent bond?', 'The bond from nitrogen to a hydrogen ion in NH₄⁺', ['The bond between two hydrogen atoms in H₂', 'The bond between Na⁺ and Cl⁻ in NaCl', 'The bond between two chlorine atoms in Cl₂'], 'A dative bond forms when one atom provides both electrons for the shared pair, as in NH₄⁺.'],
  ['Which type of bonding exists in metals?', 'Metallic bonding', ['Ionic bonding', 'Covalent bonding', 'Hydrogen bonding'], 'Metal atoms release valence electrons into a sea of delocalised electrons, forming metallic bonds.'],
  ['The bond angle in a tetrahedral molecule such as methane is approximately...', '109.5°', ['120°', '180°', '90°'], 'Methane has four bonding pairs with no lone pairs, giving a tetrahedral angle of 109.5°.'],
  ['The bond angle in a water molecule is approximately...', '104.5°', ['109.5°', '120°', '180°'], 'Two lone pairs compress the H–O–H bond angle in water to about 104.5°.'],
  ['The bond angle in a molecule of ammonia is approximately...', '107°', ['104.5°', '120°', '180°'], 'One lone pair compresses the H–N–H angle in ammonia to about 107°.'],
  ['Why does graphite conduct electricity?', 'It has delocalised electrons that can move between layers', ['It contains ions that can move', 'It has free protons', 'It is a gas'], 'Each carbon in graphite forms three bonds, leaving one delocalised electron per atom to carry current.'],
  ['Which structure do simple molecular substances such as iodine have?', 'Simple molecular', ['Giant ionic', 'Giant covalent', 'Giant metallic'], 'Iodine forms discrete I₂ molecules held together by weak van der Waals forces.'],
  ['Which of these is an example of an allotrope of carbon?', 'Graphite', ['Silicon dioxide', 'Sodium chloride', 'Ammonia'], 'Diamond, graphite and fullerene are allotropes of carbon.'],
] as [string, string, string[], string][]) {
  add('Chemical Bonding & Structure', prompt, correct, wrong, explanation);
}

// ---------- Air, Water & Solubility ----------
for (const [component, pct] of [['nitrogen', 78], ['oxygen', 21], ['argon', 0.9], ['carbon dioxide', 0.03]] as [string, number][]) {
  add('Air, Water & Solubility', `What is the approximate percentage by volume of ${component} in clean dry air?`, `${pct}%`, ['78%', '21%', '0.9%', '0.03%', '50%', '10%'].filter((v) => v !== `${pct}%`), `Clean dry air contains about ${pct}% ${component} by volume.`);
}
for (const [gas, use] of [
  ['oxygen', 'Supporting respiration in hospitals'], ['nitrogen', 'Providing an inert atmosphere in food packaging'],
  ['carbon dioxide', 'Filling fire extinguishers'], ['helium', 'Filling balloons and airships'],
  ['argon', 'Filling electric filament lamps'], ['neon', 'Making advertising signs'],
  ['chlorine', 'Disinfecting drinking water'], ['sulphur dioxide', 'Preserving fruit juices'],
] as [string, string][]) {
  add('Air, Water & Solubility', `Which of these is a common use of ${gas}?`, use, ['Filling balloons and airships', 'Making fertilizers', 'Supporting combustion', 'Providing an inert atmosphere', 'Filling electric lamps'].filter((v) => v !== use), `${gas.charAt(0).toUpperCase() + gas.slice(1)} is used for: ${use.toLowerCase()}.`);
}
for (const [waterType, cause, removal] of [
  ['Temporary hardness', 'dissolved calcium and magnesium hydrogen carbonates', 'boiling'],
  ['Permanent hardness', 'dissolved calcium and magnesium sulphates or chlorides', 'adding washing soda or ion-exchange'],
] as [string, string, string][]) {
  add('Air, Water & Solubility', `${waterType} of water is caused by...`, cause, ['dissolved sodium chloride only', 'dissolved oxygen', 'suspended sand particles'], `${waterType} is due to ${cause}. It is removed by ${removal}.`);
  add('Air, Water & Solubility', `How can ${waterType.toLowerCase()} be removed from water?`, removal, ['filtration', 'sedimentation', 'chlorination'], `${waterType} is removed by ${removal}.`);
}
for (const [step, purpose] of [['sedimentation', 'allowing heavy suspended particles to settle'], ['filtration', 'removing fine suspended solid particles'], ['chlorination', 'killing harmful micro-organisms'], ['boiling', 'killing germs and removing temporary hardness']] as [string, string][]) {
  add('Air, Water & Solubility', `What is the main purpose of ${step} in water treatment?`, purpose, ['adding colour to water', 'increasing the salt content', 'softening water permanently', 'adding minerals for taste'], `${step.charAt(0).toUpperCase() + step.slice(1)} is used for ${purpose}.`);
}
for (const [substance, property] of [['sodium carbonate (Na₂CO₃·10H₂O)', 'efflorescent'], ['sodium hydroxide', 'deliquescent'], ['calcium chloride', 'deliquescent'], ['concentrated sulphuric acid', 'hygroscopic'], ['copper(II) sulphate crystals', 'efflorescent']] as [string, string][]) {
  add('Air, Water & Solubility', `What is the classification of ${substance} with respect to moisture in air?`, property, ['efflorescent', 'deliquescent', 'hygroscopic', 'anhydrous'].filter((v) => v !== property), `${substance} is ${property}: ${property === 'efflorescent' ? 'it loses water of crystallisation to the air' : property === 'deliquescent' ? 'it absorbs so much water that it dissolves in it' : 'it absorbs water vapour without dissolving in it'}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these is an example of a solution?', 'Salt dissolved in water', ['Sand suspended in water', 'Oil mixed with water', 'Smoke in air'], 'A solution is a homogeneous mixture of solute and solvent; salt in water is homogeneous.'],
  ['In a solution of salt and water, the salt is the...', 'solute', ['solvent', 'solution', 'suspension'], 'The substance dissolved is the solute; the liquid that dissolves it is the solvent.'],
  ['The solubility of most solids in water generally...', 'increases as temperature increases', ['decreases as temperature increases', 'is independent of temperature', 'becomes zero when heated'], 'Most solids dissolve more in hot water than in cold water.'],
  ['The solubility of a gas in water generally...', 'decreases as temperature increases', ['increases as temperature increases', 'is independent of temperature', 'increases with a decrease in pressure'], 'Gases are less soluble in warm water, which is why warm drinks go flat faster.'],
  ['An unsaturated solution is one that...', 'can still dissolve more solute at that temperature', ['cannot dissolve any more solute', 'contains more solute than it can normally hold', 'contains no solvent'], 'An unsaturated solution has not reached its solubility limit at that temperature.'],
  ['The Tyndall effect is shown by...', 'colloids', ['solutions', 'pure liquids', 'compounds'], 'Colloidal particles scatter a beam of light, so the path of light becomes visible.'],
  ['Which test confirms the presence of water?', 'Anhydrous copper(II) sulphate turns from white to blue', ['A glowing splint relights', 'Limewater turns milky', 'Damp red litmus turns blue'], 'Water turns anhydrous white copper(II) sulphate blue as it forms the hydrated salt.'],
  ['Which of these water samples is the purest?', 'Distilled water', ['Rain water', 'River water', 'Sea water'], 'Distilled water contains no dissolved salts or suspended particles.'],
  ['Which gas makes up the largest part of clean dry air?', 'Nitrogen', ['Oxygen', 'Carbon dioxide', 'Argon'], 'Nitrogen makes up about 78% of clean dry air by volume.'],
  ['A mixture of two liquids that dissolves completely in each other is described as...', 'miscible', ['immiscible', 'saturated', 'efflorescent'], 'Miscible liquids dissolve in each other; immiscible liquids form separate layers.'],
  ['Which one of these is a colloid?', 'Milk', ['Salt solution', 'Copper(II) sulphate solution', 'Distilled water'], 'Milk is a colloid of fat droplets dispersed in water; it shows the Tyndall effect.'],
  ['When a saturated solution is cooled, crystals form because solubility...', 'decreases as temperature falls', ['increases as temperature falls', 'does not change', 'becomes infinite'], 'A solution saturated at a higher temperature becomes supersaturated on cooling, so excess solute crystallises out.'],
] as [string, string, string[], string][]) {
  add('Air, Water & Solubility', prompt, correct, wrong, explanation);
}

// ---------- Acids, Bases & Salts ----------
for (let n = 1; n <= 13; n += 1) {
  add('Acids, Bases & Salts', `What is the pH of a solution with hydrogen ion concentration [H⁺] = 1 × 10⁻${n} mol/dm³?`, String(n), [String(14 - n), String(n + 1), String(n - 1), String(14 + n), String(n + 2)], `pH = −log[H⁺] = −log(10⁻${n}) = ${n}.`);
}
for (let n = 1; n <= 8; n += 1) {
  add('Acids, Bases & Salts', `What is the pH of a solution with hydroxide ion concentration [OH⁻] = 1 × 10⁻${n} mol/dm³?`, String(14 - n), [String(n), String(n + 1), String(n - 1), String(14 + n), String(n + 2)], `pOH = −log[OH⁻] = ${n}. pH = 14 − pOH = ${14 - n}.`);
}
for (const ph of [2, 3, 4, 5, 9, 10, 11, 12]) {
  add('Acids, Bases & Salts', `A solution has a pH of ${ph}. What is its hydrogen ion concentration?`, `1 × 10⁻${ph} mol/dm³`, [`1 × 10⁻${14 - ph} mol/dm³`, `1 × 10${ph} mol/dm³`, `${ph} mol/dm³`], `[H⁺] = 10^(−pH) = 10⁻${ph} = 1 × 10⁻${ph} mol/dm³.`);
}
for (const [label, ph] of [['0.01 M HCl', 2], ['0.001 M HCl', 3], ['0.001 M NaOH', 11], ['0.01 M NaOH', 12], ['0.0001 M HCl', 4], ['0.0001 M NaOH', 10]] as [string, number][]) {
  add('Acids, Bases & Salts', `What is the pH of a ${label} solution at 25 °C?`, String(ph), [String(14 - ph), String(ph + 1), String(7)], `For ${label}, the relevant ion concentration gives pH = ${ph}.`);
}
for (const [acid, basicity] of [['HCl', 1], ['HNO₃', 1], ['CH₃COOH', 1], ['H₂SO₄', 2], ['H₂CO₃', 2], ['H₃PO₄', 3]] as [string, number][]) {
  addNum('Acids, Bases & Salts', `What is the basicity of ${acid}?`, basicity, [basicity + 1, basicity - 1, 14 - basicity], `The basicity of ${acid} is the number of replaceable hydrogen ions per molecule, which is ${basicity}.`);
}
for (const [acid, strength] of [['HCl', 'Strong acid'], ['H₂SO₄', 'Strong acid'], ['HNO₃', 'Strong acid'], ['CH₃COOH', 'Weak acid'], ['H₂CO₃', 'Weak acid'], ['H₃PO₄', 'Weak acid'], ['citric acid', 'Weak acid']] as [string, string][]) {
  add('Acids, Bases & Salts', `${acid} is classified as a...`, strength, ['Strong acid', 'Weak acid', 'Strong base', 'Weak base'].filter((v) => v !== strength), `${acid} is a ${strength.toLowerCase()} because it ${strength === 'Strong acid' ? 'ionises completely in water' : 'ionises only partially in water'}.`);
}
for (const [base, strength] of [['NaOH', 'Strong base'], ['KOH', 'Strong base'], ['Ca(OH)₂', 'Strong base'], ['NH₃', 'Weak base'], ['Mg(OH)₂', 'Weak base']] as [string, string][]) {
  add('Acids, Bases & Salts', `${base} is classified as a...`, strength, ['Strong base', 'Weak base', 'Strong acid', 'Weak acid'].filter((v) => v !== strength), `${base} is a ${strength.toLowerCase()}.`);
}
for (const [indicator, acidColour, baseColour] of [['litmus', 'red', 'blue'], ['methyl orange', 'red', 'yellow'], ['phenolphthalein', 'colourless', 'pink']] as [string, string, string][]) {
  add('Acids, Bases & Salts', `What is the colour of ${indicator} in an acidic solution?`, acidColour, [baseColour, 'green', 'purple'], `${indicator.charAt(0).toUpperCase() + indicator.slice(1)} is ${acidColour} in acid and ${baseColour} in alkali.`);
  add('Acids, Bases & Salts', `What is the colour of ${indicator} in an alkaline solution?`, baseColour, [acidColour, 'green', 'orange'], `${indicator.charAt(0).toUpperCase() + indicator.slice(1)} is ${baseColour} in alkali and ${acidColour} in acid.`);
}
for (const [salt, type] of [['NaCl', 'Normal salt'], ['Na₂SO₄', 'Normal salt'], ['NaHSO₄', 'Acid salt'], ['Na₂CO₃', 'Normal salt'], ['NaHCO₃', 'Acid salt'], ['Basic lead carbonate', 'Basic salt'], ['KAl(SO₄)₂·12H₂O', 'Double salt']] as [string, string][]) {
  add('Acids, Bases & Salts', `What type of salt is ${salt}?`, type, ['Normal salt', 'Acid salt', 'Basic salt', 'Double salt'].filter((v) => v !== type), `${salt} is classified as a ${type.toLowerCase()}.`);
}
for (const [salt, use] of [['sodium chloride', 'preserving food and seasoning'], ['sodium hydrogen carbonate', 'baking powder and antacid'], ['sodium carbonate', 'softening hard water and making glass'], ['ammonium chloride', 'dry cells and soldering flux'], ['copper(II) sulphate', 'Bordeaux mixture fungicide'], ['calcium sulphate', 'plaster of Paris']] as [string, string][]) {
  add('Acids, Bases & Salts', `Which of these is a use of ${salt}?`, use, ['making fertilizers', 'bleaching fabrics', 'filling balloons', 'making electric wires'].filter((v) => v !== use), `${salt.charAt(0).toUpperCase() + salt.slice(1)} is used for ${use}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['An acid is a substance that...', 'donates a proton (H⁺) to another substance', ['accepts a proton from another substance', 'always contains carbon', 'turns blue litmus red in water only'], 'According to Brønsted–Lowry theory, an acid is a proton donor.'],
  ['A base is a substance that...', 'accepts a proton (H⁺) from another substance', ['donates a proton to another substance', 'always dissolves in water', 'contains oxygen'], 'A Brønsted–Lowry base is a proton acceptor.'],
  ['An alkali is a base that...', 'is soluble in water', ['is insoluble in water', 'contains no hydroxide ions', 'has a pH below 7'], 'An alkali is a soluble base that releases hydroxide ions in water.'],
  ['Which reaction produces a salt and water only?', 'Neutralisation', ['Combustion', 'Fermentation', 'Sublimation'], 'Acid + base → salt + water is neutralisation.'],
  ['Acid + metal → ?', 'Salt + hydrogen gas', ['Salt + water', 'Salt + carbon dioxide', 'Salt + oxygen'], 'Acids react with reactive metals to give a salt and hydrogen gas.'],
  ['Acid + metal carbonate → ?', 'Salt + water + carbon dioxide', ['Salt + hydrogen', 'Salt + oxygen', 'Salt + chlorine'], 'An acid reacts with a carbonate to produce a salt, water and carbon dioxide.'],
  ['Which gas makes limewater turn milky?', 'Carbon dioxide', ['Hydrogen', 'Oxygen', 'Ammonia'], 'Carbon dioxide reacts with limewater to form a white precipitate of calcium carbonate.'],
  ['Which gas turns damp red litmus paper blue?', 'Ammonia', ['Chlorine', 'Hydrogen', 'Carbon dioxide'], 'Ammonia is basic and turns damp red litmus paper blue.'],
  ['The pH of pure water at 25 °C is...', '7', ['1', '14', '0'], 'Pure water is neutral with pH 7 at 25 °C.'],
  ['A substance with a pH of 3 is...', 'acidic', ['neutral', 'basic', 'alkaline'], 'A pH below 7 indicates an acidic solution.'],
  ['Acid rain is mainly caused by the release of...', 'sulphur dioxide and nitrogen oxides', ['carbon monoxide and methane', 'oxygen and nitrogen', 'argon and helium'], 'SO₂ and NOₓ dissolve in rain water to form sulphurous, sulphuric and nitric acids.'],
  ['What is the reaction between an acid and a base called?', 'Neutralisation', ['Oxidation', 'Reduction', 'Hydrolysis'], 'Neutralisation is acid + base → salt + water.'],
] as [string, string, string[], string][]) {
  add('Acids, Bases & Salts', prompt, correct, wrong, explanation);
}

// ---------- Redox & Electrolysis ----------
for (const [element, compound, ox] of [
  ['sulphur', 'H₂SO₄', '+6'], ['sulphur', 'SO₂', '+4'], ['sulphur', 'H₂S', '−2'], ['sulphur', 'SO₃', '+6'],
  ['manganese', 'KMnO₄', '+7'], ['manganese', 'MnO₂', '+4'], ['chromium', 'K₂Cr₂O₇', '+6'],
  ['nitrogen', 'HNO₃', '+5'], ['nitrogen', 'NO₂', '+4'], ['nitrogen', 'NH₃', '−3'], ['nitrogen', 'NO₃⁻', '+5'], ['nitrogen', 'NO₂⁻', '+3'],
  ['carbon', 'CO₂', '+4'], ['carbon', 'CH₄', '−4'], ['carbon', 'CO', '+2'],
  ['chlorine', 'HClO₄', '+7'], ['chlorine', 'NaClO', '+1'], ['chlorine', 'HCl', '−1'],
  ['iron', 'Fe₂O₃', '+3'], ['iron', 'FeSO₄', '+2'], ['copper', 'CuSO₄', '+2'], ['phosphorus', 'H₃PO₄', '+5'],
  ['oxygen', 'H₂O₂', '−1'], ['hydrogen', 'NaH', '−1'], ['oxygen', 'OF₂', '+2'], ['sulphur', 'Na₂S₂O₃', '+2'],
] as [string, string, string][]) {
  add('Redox & Electrolysis', `What is the oxidation number of ${element} in ${compound}?`, ox, ['+1', '+2', '+3', '+4', '+5', '+6', '+7', '−1', '−2', '−3', '0'].filter((v) => v !== ox), `Assign oxidation numbers using the usual rules: the oxidation number of ${element} in ${compound} is ${ox}.`);
}
for (const [reaction, oxidized, reduced] of [
  ['Zn + CuSO₄ → ZnSO₄ + Cu', 'Zinc', 'Copper(II) ions'],
  ['Fe + CuSO₄ → FeSO₄ + Cu', 'Iron', 'Copper(II) ions'],
  ['Mg + 2HCl → MgCl₂ + H₂', 'Magnesium', 'Hydrogen ions'],
  ['2Na + Cl₂ → 2NaCl', 'Sodium', 'Chlorine'],
  ['2Mg + O₂ → 2MgO', 'Magnesium', 'Oxygen'],
  ['Fe + S → FeS', 'Iron', 'Sulphur'],
  ['H₂ + Cl₂ → 2HCl', 'Hydrogen', 'Chlorine'],
] as [string, string, string][]) {
  const redoxPool = ['Zinc', 'Iron', 'Magnesium', 'Sodium', 'Copper(II) ions', 'Hydrogen ions', 'Chlorine', 'Oxygen', 'Sulphur', 'Hydrogen', 'Water', 'Carbon dioxide', 'Nitrogen'];
  add('Redox & Electrolysis', `In the reaction ${reaction}, which substance is oxidized?`, oxidized, redoxPool.filter((v) => v !== oxidized), `${oxidized} loses electrons (oxidation number increases) and is therefore oxidized.`);
  add('Redox & Electrolysis', `In the reaction ${reaction}, which substance is reduced?`, reduced, redoxPool.filter((v) => v !== reduced), `${reduced} gains electrons (oxidation number decreases) and is therefore reduced.`);
}
for (const [substance, role] of [['KMnO₄', 'Oxidizing agent'], ['K₂Cr₂O₇', 'Oxidizing agent'], ['Cl₂', 'Oxidizing agent'], ['O₂', 'Oxidizing agent'], ['HNO₃', 'Oxidizing agent'], ['CO', 'Reducing agent'], ['H₂', 'Reducing agent'], ['Carbon', 'Reducing agent'], ['Zinc', 'Reducing agent']] as [string, string][]) {
  add('Redox & Electrolysis', `In redox reactions, ${substance} commonly acts as a...`, role, ['Oxidizing agent', 'Reducing agent', 'Catalyst only', 'Neutral substance'].filter((v) => v !== role), `${substance} acts as a ${role.toLowerCase()} because it ${role === 'Oxidizing agent' ? 'gains electrons' : 'loses electrons'}.`);
}
for (const [electrolyte, cathode, anode] of [
  ['molten sodium chloride', 'Sodium', 'Chlorine'],
  ['dilute sodium chloride solution (graphite electrodes)', 'Hydrogen', 'Oxygen'],
  ['concentrated sodium chloride solution (graphite electrodes)', 'Hydrogen', 'Chlorine'],
  ['acidified water (graphite electrodes)', 'Hydrogen', 'Oxygen'],
  ['aqueous copper(II) sulphate (graphite electrodes)', 'Copper', 'Oxygen'],
  ['aqueous copper(II) sulphate (copper electrodes)', 'Copper', 'Copper dissolves'],
] as [string, string, string][]) {
  add('Redox & Electrolysis', `During the electrolysis of ${electrolyte}, what is produced at the cathode?`, cathode, [anode, 'Sodium', 'Hydrogen', 'Oxygen', 'Chlorine'].filter((v) => v !== cathode), `The cathode attracts positive ions, so ${cathode.toLowerCase()} is deposited or released at the cathode.`);
  add('Redox & Electrolysis', `During the electrolysis of ${electrolyte}, what is produced at the anode?`, anode, [cathode, 'Hydrogen', 'Oxygen', 'Chlorine', 'Copper'].filter((v) => v !== anode), `The anode attracts negative ions, so ${anode.toLowerCase()} is produced at the anode.`);
}
for (const [i, t] of [[2, 965], [3, 965], [1, 965], [2, 1930], [4, 965], [5, 386]]) {
  addNum('Redox & Electrolysis', `A current of ${i} A flows through an electrolyte for ${t} s. Calculate the quantity of electricity passed.`, i * t, [i + t, i * t * 2, t / i], `Q = It = ${i} × ${t} = ${i * t} C.`, 'C');
}
for (const [faradays, mass] of [[1, 31.75], [2, 63.5], [4, 127], [0.5, 15.875], [3, 95.25]]) {
  addNum('Redox & Electrolysis', `Calculate the mass of copper deposited when ${fmt(faradays)} F of electricity passes through copper(II) sulphate solution. (Cu = 63.5, 2 electrons per Cu atom)`, mass, [mass * 2, mass / 2, faradays * 63.5], `1 F deposits half a mole of copper = 31.75 g. So ${fmt(faradays)} F deposits ${fmt(mass)} g.`, 'g');
}
for (const [prompt, correct, wrong, explanation] of [
  ['Oxidation is best defined as...', 'loss of electrons', ['gain of electrons', 'gain of protons', 'loss of neutrons'], 'OILRIG: Oxidation Is Loss of electrons; Reduction Is Gain of electrons.'],
  ['Reduction is best defined as...', 'gain of electrons', ['loss of electrons', 'loss of oxygen only', 'gain of neutrons'], 'Reduction is the gain of electrons by a species.'],
  ['An oxidizing agent is a substance that...', 'gains electrons and is reduced', ['loses electrons and is oxidized', 'does not change', 'gains protons only'], 'An oxidizing agent accepts electrons from another species and is itself reduced.'],
  ['A reducing agent is a substance that...', 'loses electrons and is oxidized', ['gains electrons and is reduced', 'always contains oxygen', 'accepts protons only'], 'A reducing agent donates electrons and is itself oxidized.'],
  ['Rusting of iron requires...', 'oxygen and water', ['oxygen only', 'water only', 'carbon dioxide only'], 'Iron rusts when both oxygen and water are present.'],
  ['Iron can be protected from rusting by...', 'galvanising with zinc', ['washing with water', 'exposing it to moist air', 'coating it with salt'], 'Zinc coating (galvanising) protects iron because zinc corrodes in preference to iron.'],
  ['In electrolysis, oxidation occurs at the...', 'anode', ['cathode', 'electrolyte', 'battery'], 'At the anode, negative ions lose electrons (oxidation). Reduction occurs at the cathode.'],
  ['In a Daniell cell, the anode is made of...', 'zinc', ['copper', 'carbon', 'lead'], 'Zinc is more reactive and loses electrons, so it forms the negative electrode (anode) in a Daniell cell.'],
  ['Which of these is used as an oxidizing agent in the laboratory preparation of chlorine from hydrochloric acid?', 'Manganese(IV) oxide', ['Zinc', 'Copper', 'Sodium chloride'], 'MnO₂ oxidises HCl to chlorine in the laboratory.'],
  ['Electroplating is an application of...', 'electrolysis', ['filtration', 'distillation', 'sublimation'], 'Electroplating uses electrolysis to deposit a thin layer of metal on another surface.'],
] as [string, string, string[], string][]) {
  add('Redox & Electrolysis', prompt, correct, wrong, explanation);
}

// ---------- Energy, Rates & Equilibrium ----------
for (const [process, type] of [['Combustion of methane', 'Exothermic'], ['Neutralisation of an acid with a base', 'Exothermic'], ['Freezing of water', 'Exothermic'], ['Condensation of steam', 'Exothermic'], ['Respiration', 'Exothermic'], ['Photosynthesis', 'Endothermic'], ['Melting of ice', 'Endothermic'], ['Boiling of water', 'Endothermic'], ['Thermal decomposition of calcium carbonate', 'Endothermic'], ['Dissolving ammonium chloride in water', 'Endothermic']] as [string, string][]) {
  add('Energy, Rates & Equilibrium', `Is ${process.toLowerCase()} an exothermic or endothermic process?`, type, ['Exothermic', 'Endothermic', 'Neither exothermic nor endothermic', 'Both'].filter((v) => v !== type), `${process} is ${type.toLowerCase()} because it ${type === 'Exothermic' ? 'releases heat to the surroundings' : 'absorbs heat from the surroundings'}.`);
}
const shiftLabel: Record<string, string> = {
  Forward: 'Shifts to the right (forward)',
  Backward: 'Shifts to the left (backward)',
  'No change': 'No change in equilibrium position',
};
const shiftOptions = ['Shifts to the right (forward)', 'Shifts to the left (backward)', 'No change in equilibrium position', 'The reaction stops completely'];
for (const [reaction, change, shift] of [
  ['N₂ + 3H₂ ⇌ 2NH₃ (exothermic)', 'increase in pressure', 'Forward'],
  ['N₂ + 3H₂ ⇌ 2NH₃ (exothermic)', 'increase in temperature', 'Backward'],
  ['N₂O₄ ⇌ 2NO₂ (endothermic)', 'increase in temperature', 'Forward'],
  ['N₂O₄ ⇌ 2NO₂ (endothermic)', 'increase in pressure', 'Backward'],
  ['2SO₂ + O₂ ⇌ 2SO₃ (exothermic)', 'increase in pressure', 'Forward'],
  ['2SO₂ + O₂ ⇌ 2SO₃ (exothermic)', 'increase in temperature', 'Backward'],
  ['H₂ + I₂ ⇌ 2HI', 'increase in pressure', 'No change'],
  ['N₂ + 3H₂ ⇌ 2NH₃ (exothermic)', 'removal of ammonia', 'Forward'],
] as [string, string, string][]) {
  add('Energy, Rates & Equilibrium', `For the reaction ${reaction}, what happens to the equilibrium position when there is an ${change}?`, shiftLabel[shift], shiftOptions.filter((v) => v !== shiftLabel[shift]), `By Le Chatelier's principle, the equilibrium shifts ${shift.toLowerCase()} to oppose the ${change}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['A catalyst increases the rate of a reaction by...', 'lowering the activation energy', ['increasing the activation energy', 'changing the products', 'increasing the temperature'], 'A catalyst provides an alternative pathway with lower activation energy.'],
  ['In the Haber process for making ammonia, the catalyst used is...', 'iron', ['vanadium(V) oxide', 'platinum', 'nickel'], 'Finely divided iron is the catalyst in the Haber process.'],
  ['In the contact process for making sulphuric acid, the catalyst used is...', 'vanadium(V) oxide', ['iron', 'platinum', 'nickel'], 'V₂O₅ catalyses the conversion of SO₂ to SO₃ in the contact process.'],
  ['Which of these factors does NOT increase the rate of a chemical reaction?', 'Increasing the particle size of a solid', ['Increasing temperature', 'Adding a catalyst', 'Increasing concentration of a reactant'], 'Smaller particles give a larger surface area and faster reaction; larger particles slow it down.'],
  ['The minimum energy particles must have for a successful collision is called...', 'activation energy', ['bond energy', 'ionization energy', 'free energy'], 'Activation energy is the minimum energy needed for a reaction to occur.'],
  ['Breaking a chemical bond...', 'absorbs energy', ['releases energy', 'does not change energy', 'always releases heat'], 'Bond breaking is endothermic; bond forming is exothermic.'],
  ['In an exothermic reaction, the enthalpy change ΔH is...', 'negative', ['positive', 'zero', 'always greater than 100 kJ'], 'Exothermic reactions release heat, so ΔH is negative.'],
  ['A reaction reaches dynamic equilibrium when...', 'the forward and reverse rates are equal', ['the forward reaction stops', 'all reactants are used up', 'the concentration of products is zero'], 'At equilibrium both reactions continue at equal rates, so concentrations stay constant.'],
  ['Increasing temperature increases reaction rate mainly because...', 'more particles have energy above the activation energy', ['the activation energy becomes zero', 'the particles become larger', 'the reaction becomes exothermic'], 'Higher temperature gives more particles sufficient kinetic energy to react, and collisions are more frequent.'],
  ['Which of these is an example of a reversible reaction?', 'N₂ + 3H₂ ⇌ 2NH₃', ['2H₂ + O₂ → 2H₂O', 'CH₄ + 2O₂ → CO₂ + 2H₂O', 'Zn + 2HCl → ZnCl₂ + H₂'], 'The Haber reaction is reversible and reaches equilibrium under suitable conditions.'],
  ['The rate of a reaction is generally expressed as...', 'change in concentration of a reactant or product per unit time', ['total mass of reactants', 'temperature of the mixture', 'total volume of products'], 'Rate = change in concentration ÷ time.'],
  ['In an endothermic reaction...', 'heat is absorbed from the surroundings', ['heat is released to the surroundings', 'no heat change occurs', 'the products have less enthalpy than reactants'], 'Endothermic reactions absorb heat, so the surroundings cool.'],
] as [string, string, string[], string][]) {
  add('Energy, Rates & Equilibrium', prompt, correct, wrong, explanation);
}

// ---------- Non-metals & Their Compounds ----------
for (const [gas, test, result] of [
  ['oxygen', 'a glowing splint is put into the gas', 'The splint relights'],
  ['hydrogen', 'a lighted splint is brought to the gas', 'A pop sound is heard'],
  ['carbon dioxide', 'the gas is bubbled through limewater', 'Limewater turns milky'],
  ['ammonia', 'the gas is tested with damp red litmus paper', 'The litmus turns blue'],
  ['chlorine', 'the gas is tested with damp blue litmus paper', 'The litmus is bleached'],
  ['sulphur dioxide', 'the gas is bubbled through acidified potassium dichromate(VI)', 'The orange solution turns green'],
  ['hydrogen sulphide', 'the gas is tested with lead(II) acetate paper', 'The paper turns black'],
  ['hydrogen chloride', 'a glass rod dipped in ammonia solution is brought near it', 'White fumes are formed'],
  ['nitrogen dioxide', 'the gas is observed', 'A brown gas is seen'],
] as [string, string, string][]) {
  add('Non-metals & Their Compounds', `How is ${gas} tested in the laboratory?`, test, ['a glowing splint is put into the gas', 'a lighted splint is brought to the gas', 'the gas is bubbled through limewater', 'the gas is tested with damp red litmus paper', 'a glass rod dipped in ammonia solution is brought near it'].filter((v) => v !== test), `Test for ${gas}: ${test}; ${result}.`);
  add('Non-metals & Their Compounds', `What is the result of the laboratory test for ${gas}?`, result, ['The splint relights', 'A pop sound is heard', 'Limewater turns milky', 'The litmus turns blue', 'The litmus is bleached', 'White fumes are formed'].filter((v) => v !== result), `The test for ${gas} gives: ${result.toLowerCase()}.`);
}
for (const [gas, preparation] of [
  ['oxygen', 'heating hydrogen peroxide with manganese(IV) oxide catalyst'],
  ['ammonia', 'heating ammonium chloride with calcium hydroxide'],
  ['chlorine', 'oxidising hydrochloric acid with manganese(IV) oxide'],
  ['carbon dioxide', 'reacting calcium carbonate with dilute hydrochloric acid'],
  ['hydrogen', 'reacting zinc with dilute hydrochloric acid'],
  ['sulphur dioxide', 'reacting copper with concentrated sulphuric acid'],
  ['hydrogen sulphide', 'reacting iron(II) sulphide with dilute hydrochloric acid'],
] as [string, string][]) {
  add('Non-metals & Their Compounds', `Which method is used to prepare ${gas} in the laboratory?`, preparation, ['heating hydrogen peroxide with manganese(IV) oxide catalyst', 'heating ammonium chloride with calcium hydroxide', 'oxidising hydrochloric acid with manganese(IV) oxide', 'reacting calcium carbonate with dilute hydrochloric acid', 'reacting zinc with dilute hydrochloric acid', 'reacting copper with concentrated sulphuric acid'].filter((v) => v !== preparation), `${gas.charAt(0).toUpperCase() + gas.slice(1)} is prepared in the laboratory by ${preparation}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which halogen is the most reactive?', 'Fluorine', ['Chlorine', 'Bromine', 'Iodine'], 'Reactivity of halogens decreases down the group, so fluorine is the most reactive.'],
  ['Which halogen is a liquid at room temperature?', 'Bromine', ['Fluorine', 'Chlorine', 'Iodine'], 'Bromine is a reddish-brown liquid at room temperature; fluorine and chlorine are gases and iodine is a solid.'],
  ['Chlorine water is used for...', 'disinfecting water and bleaching', ['making fertilizers', 'filling balloons', 'extinguishing fires'], 'Chlorine kills germs and bleaches damp litmus through its oxidising action.'],
  ['Bleaching powder is produced by passing chlorine over...', 'slaked lime', ['quicklime', 'sodium hydroxide', 'limestone'], 'Chlorine reacts with dry slaked lime (calcium hydroxide) to form bleaching powder.'],
  ['Which gas is used in the Haber process along with nitrogen?', 'Hydrogen', ['Oxygen', 'Chlorine', 'Argon'], 'N₂ + 3H₂ ⇌ 2NH₃: hydrogen and nitrogen are the raw materials.'],
  ['Ammonia is a...', 'colourless gas with a pungent smell', ['brown gas with a sweet smell', 'greenish-yellow gas', 'colourless odourless gas'], 'Ammonia is a colourless gas with a characteristic pungent smell and is very soluble in water.'],
  ['Ammonia is very soluble in water because it forms...', 'hydrogen bonds with water', ['ionic bonds with water', 'a suspension in water', 'a gas layer on water'], 'Hydrogen bonding between NH₃ and water makes ammonia extremely soluble.'],
  ['Which of these is a use of ammonia?', 'Manufacturing fertilizers', ['Filling balloons', 'Bleaching fabrics', 'Making electric wires'], 'Ammonia is used to make nitrogenous fertilizers such as ammonium sulphate and urea.'],
  ['Which of these is a use of oxygen?', 'Supporting respiration in hospitals', ['Filling advertising signs', 'Making fertilizers', 'Extinguishing fires'], 'Oxygen is used in hospitals for patients with breathing difficulty and in welding.'],
  ['Which gas is used in fire extinguishers?', 'Carbon dioxide', ['Oxygen', 'Hydrogen', 'Methane'], 'Carbon dioxide is denser than air and does not support combustion, so it smothers fire.'],
  ['Which gas belongs to group 0 (the noble gases) of the periodic table?', 'Helium', ['Nitrogen', 'Chlorine', 'Hydrogen'], 'Helium is in group 0 (group 18), the noble gases.'],
  ['Why are noble gases unreactive?', 'They have complete outermost electron shells', ['They have one valence electron', 'They easily lose electrons', 'They are radioactive'], 'Noble gases have stable complete outer shells, so they rarely form bonds.'],
  ['Which of these is an allotrope of carbon?', 'Diamond', ['Silicon dioxide', 'Sulphur', 'Phosphorus'], 'Diamond, graphite and fullerene are different structural forms (allotropes) of carbon.'],
  ['Which property of graphite makes it useful as a lubricant?', 'Its layers slide over each other easily', ['It is hard and rigid', 'It dissolves in water', 'It is a gas'], 'Graphite has weakly bonded layers that slide over one another, making it slippery.'],
  ['Which gas is responsible for the greenhouse effect when released in excess?', 'Carbon dioxide', ['Nitrogen', 'Oxygen', 'Argon'], 'Carbon dioxide traps infrared radiation and contributes to the greenhouse effect.'],
  ['Acid rain is mainly caused by oxides of...', 'sulphur and nitrogen', ['carbon and hydrogen', 'sodium and magnesium', 'helium and neon'], 'Sulphur dioxide and nitrogen oxides dissolve in rain water to form acids.'],
  ['Which gas makes up about 21% of clean dry air?', 'Oxygen', ['Nitrogen', 'Carbon dioxide', 'Argon'], 'Oxygen makes up about 21% of clean dry air by volume.'],
  ['Which of these gases is used in the manufacture of nitric acid by the Ostwald process?', 'Ammonia', ['Oxygen', 'Sulphur dioxide', 'Methane'], 'The Ostwald process oxidises ammonia to nitric acid.'],
  ['Which non-metal is a yellow solid at room temperature?', 'Sulphur', ['Carbon', 'Phosphorus', 'Iodine'], 'Sulphur is a yellow solid; carbon is black, phosphorus is white or red, and iodine is grey-black.'],
  ['Which non-metal burns in oxygen with a violet flame?', 'Sulphur', ['Carbon', 'Iron', 'Magnesium'], 'Sulphur burns in oxygen with a pale blue-violet flame to form sulphur dioxide.'],
  ['Which of these is an oxidizing gas that bleaches damp litmus?', 'Chlorine', ['Hydrogen', 'Nitrogen', 'Oxygen'], 'Chlorine bleaches damp litmus by oxidation.'],
  ['Which gas is used in electric filament lamps to prevent oxidation of the filament?', 'Argon', ['Chlorine', 'Oxygen', 'Carbon dioxide'], 'Argon is inert and prevents the hot filament from burning away.'],
  ['What is formed when carbon burns in a limited supply of oxygen?', 'Carbon monoxide', ['Carbon dioxide', 'Methane', 'Oxygen'], 'Incomplete combustion of carbon produces toxic carbon monoxide.'],
] as [string, string, string[], string][]) {
  add('Non-metals & Their Compounds', prompt, correct, wrong, explanation);
}

// ---------- Metals & Their Compounds ----------
for (const [metal, use] of [
  ['copper', 'making electric wires'], ['aluminium', 'making aircraft bodies and foil'], ['iron', 'making bridges and building frames'],
  ['zinc', 'galvanising iron to prevent rusting'], ['lead', 'making car battery plates'], ['silver', 'making mirrors and jewellery'],
  ['gold', 'making jewellery and coins'], ['magnesium', 'making flares'], ['tungsten', 'making electric filament lamps'], ['tin', 'coating food cans'],
] as [string, string][]) {
  add('Metals & Their Compounds', `Which of these is a common use of ${metal}?`, use, ['making electric wires', 'making aircraft bodies and foil', 'galvanising iron to prevent rusting', 'making car battery plates', 'making electric filament lamps'].filter((v) => v !== use), `${metal.charAt(0).toUpperCase() + metal.slice(1)} is used for ${use}.`);
}
for (const [alloy, composition] of [['brass', 'Copper and zinc'], ['bronze', 'Copper and tin'], ['steel', 'Iron and carbon'], ['stainless steel', 'Iron, chromium and nickel'], ['solder', 'Lead and tin'], ['duralumin', 'Aluminium, copper and magnesium'], ['pewter', 'Tin and lead'], ['bell metal', 'Copper and tin']] as [string, string][]) {
  add('Metals & Their Compounds', `What are the main metals in ${alloy}?`, composition, ['Copper and zinc', 'Copper and tin', 'Iron and carbon', 'Iron, chromium and nickel', 'Lead and tin', 'Aluminium, copper and magnesium'].filter((v) => v !== composition), `${alloy.charAt(0).toUpperCase() + alloy.slice(1)} contains mainly ${composition.toLowerCase()}.`);
}
for (const [ore, metal, method] of [['haematite (Fe₂O₃)', 'Iron', 'Blast furnace using coke'], ['bauxite (Al₂O₃·2H₂O)', 'Aluminium', 'Electrolysis of molten alumina dissolved in cryolite'], ['galena (PbS)', 'Lead', 'Roasting in air then reduction with carbon'], ['chalcopyrite (CuFeS₂)', 'Copper', 'Roasting then reduction'], ['rock salt (NaCl)', 'Sodium', 'Electrolysis of molten sodium chloride']] as [string, string, string][]) {
  add('Metals & Their Compounds', `Which metal is extracted from ${ore}?`, metal, ['Iron', 'Aluminium', 'Lead', 'Copper', 'Sodium', 'Zinc'].filter((v) => v !== metal), `${metal} is extracted from ${ore}.`);
  add('Metals & Their Compounds', `How is ${metal} extracted from its ore (${ore})?`, method, ['Blast furnace using coke', 'Electrolysis of molten alumina dissolved in cryolite', 'Roasting in air then reduction with carbon', 'Electrolysis of molten sodium chloride', 'Simply washing the ore with water'].filter((v) => v !== method), `${metal} is extracted by: ${method.toLowerCase()}.`);
}
for (const [compound, colour] of [['CuSO₄·5H₂O', 'Blue'], ['anhydrous CuSO₄', 'White'], ['FeSO₄·7H₂O', 'Pale green'], ['Fe₂(SO₄)₃', 'Yellow-brown'], ['KMnO₄', 'Purple'], ['K₂Cr₂O₇', 'Orange'], ['CuO', 'Black'], ['Cu₂O', 'Red'], ['Fe₂O₃', 'Red-brown'], ['ZnO (cold)', 'White']] as [string, string][]) {
  add('Metals & Their Compounds', `What is the colour of ${compound}?`, colour, ['Blue', 'White', 'Pale green', 'Yellow-brown', 'Purple', 'Orange', 'Black', 'Red', 'Red-brown', 'Green'].filter((v) => v !== colour), `${compound} is ${colour.toLowerCase()} in colour.`);
}
for (const [ion, observation] of [
  ['Na⁺', 'golden-yellow flame'], ['K⁺', 'lilac flame'], ['Ca²⁺', 'brick-red flame'], ['Cu²⁺', 'blue-green flame'],
  ['Fe²⁺ with NaOH solution', 'pale green precipitate'], ['Fe³⁺ with NaOH solution', 'reddish-brown precipitate'], ['Cu²⁺ with NaOH solution', 'blue gelatinous precipitate'],
  ['Zn²⁺ with NaOH solution', 'white precipitate soluble in excess'],
] as [string, string][]) {
  add('Metals & Their Compounds', `What is observed when ${ion} is tested as described?`, observation, ['golden-yellow flame', 'lilac flame', 'brick-red flame', 'blue-green flame', 'pale green precipitate', 'reddish-brown precipitate', 'blue gelatinous precipitate', 'white precipitate soluble in excess'].filter((v) => v !== observation), `The characteristic observation for ${ion} is: ${observation}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which metal is the most reactive among these?', 'Potassium', ['Iron', 'Copper', 'Silver'], 'Potassium is highest in the reactivity series among these metals, so it reacts most vigorously with water.'],
  ['Which metal does NOT react with dilute hydrochloric acid?', 'Copper', ['Magnesium', 'Zinc', 'Iron'], 'Copper is below hydrogen in the reactivity series, so it does not displace hydrogen from dilute acids.'],
  ['Which metal is extracted by electrolysis of its molten oxide?', 'Aluminium', ['Iron', 'Copper', 'Zinc'], 'Aluminium is too reactive to be extracted by reduction with carbon, so it is obtained by electrolysis of molten alumina.'],
  ['The reducing agent in the blast furnace for extracting iron is...', 'carbon (coke)', ['iron(III) oxide', 'limestone', 'oxygen'], 'Coke burns to carbon monoxide and carbon, which reduce iron(III) oxide to iron.'],
  ['Limestone is added to the blast furnace to...', 'remove acidic impurities as slag', ['provide oxygen', 'reduce iron oxide', 'cool the furnace'], 'Limestone decomposes to quicklime, which reacts with silica impurity to form slag.'],
  ['Which property makes aluminium useful for making cooking pots?', 'Good conductor of heat', ['It is magnetic', 'It is a poor conductor of heat', 'It is radioactive'], 'Aluminium conducts heat well and is light, so it is used for cookware.'],
  ['Which of these metals is stored in kerosene to prevent reaction with air and moisture?', 'Sodium', ['Copper', 'Iron', 'Silver'], 'Sodium reacts vigorously with air and water, so it is stored under kerosene.'],
  ['Which of these is an amphoteric oxide?', 'Aluminium oxide', ['Sodium oxide', 'Magnesium oxide', 'Carbon dioxide'], 'Aluminium oxide reacts with both acids and bases, so it is amphoteric.'],
  ['Which of these is an example of an alloy?', 'Brass', ['Copper', 'Zinc', 'Aluminium'], 'Brass is a mixture of copper and zinc, so it is an alloy.'],
  ['Alloying generally makes a metal...', 'harder and stronger', ['softer and weaker', 'more reactive with water', 'less dense than water'], 'Alloying improves properties such as hardness and resistance to corrosion.'],
  ['Which metal is galvanised to protect iron from rusting?', 'Zinc', ['Copper', 'Lead', 'Silver'], 'Zinc is used to galvanise iron because it corrodes in preference to iron.'],
  ['The extraction of iron from haematite takes place in a...', 'blast furnace', ['retort', 'Down\'s cell', 'fractionating column'], 'Haematite is reduced to iron in a blast furnace.'],
  ['Which gas is produced at the top of the blast furnace?', 'Carbon dioxide', ['Hydrogen', 'Chlorine', 'Oxygen'], 'Carbon dioxide is formed from the combustion of coke and the reduction reactions in the blast furnace.'],
  ['Which of these metals reacts with cold water to give hydrogen?', 'Sodium', ['Copper', 'Silver', 'Gold'], 'Sodium reacts vigorously with cold water to give hydrogen and sodium hydroxide.'],
  ['Copper(II) sulphate solution is blue because of the presence of...', 'hydrated copper(II) ions', ['sulphate ions', 'water molecules only', 'copper metal'], 'Hydrated Cu²⁺ ions are responsible for the blue colour of copper(II) sulphate solution.'],
  ['When copper(II) sulphate crystals are heated strongly, they turn white because they...', 'lose their water of crystallisation', ['gain oxygen', 'form copper metal', 'decompose to sulphur'], 'The blue pentahydrate loses water to form white anhydrous copper(II) sulphate.'],
  ['Rusting of iron is accelerated by...', 'presence of salt and moisture', ['dry air only', 'painting the surface', 'coating with grease'], 'Salt water speeds up rusting by improving conductivity and moisture retention.'],
  ['Which of these metals is found uncombined (native) in nature?', 'Gold', ['Sodium', 'Aluminium', 'Iron'], 'Gold is unreactive and occurs in the free state, while reactive metals occur as compounds.'],
] as [string, string, string[], string][]) {
  add('Metals & Their Compounds', prompt, correct, wrong, explanation);
}

// ---------- Organic Chemistry ----------
for (const [series, formula] of [['alkanes', 'CₙH₂ₙ₊₂'], ['alkenes', 'CₙH₂ₙ'], ['alkynes', 'CₙH₂ₙ₋₂'], ['alkanols', 'CₙH₂ₙ₊₁OH'], ['alkanoic acids', 'CₙH₂ₙ₊₁COOH'], ['alkanal', 'CₙH₂ₙO'], ['alkanones', 'CₙH₂ₙO'], ['esters', 'CₙH₂ₙ₊₁COOCₘH₂ₘ₊₁']] as [string, string][]) {
  add('Organic Chemistry', `What is the general molecular formula of ${series}?`, formula, ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙH₂ₙ₊₁OH', 'CₙH₂ₙ₊₁COOH'].filter((v) => v !== formula), `The general formula of ${series} is ${formula}.`);
}
for (const [name, formula] of [['methane', 'CH₄'], ['ethane', 'C₂H₆'], ['propane', 'C₃H₈'], ['butane', 'C₄H₁₀'], ['pentane', 'C₅H₁₂'], ['hexane', 'C₆H₁₄'], ['ethene', 'C₂H₄'], ['propene', 'C₃H₆'], ['ethyne', 'C₂H₂'], ['ethanol', 'C₂H₅OH'], ['ethanoic acid', 'CH₃COOH'], ['ethyl ethanoate', 'CH₃COOC₂H₅'], ['propan-2-ol', 'CH₃CH(OH)CH₃']] as [string, string][]) {
  add('Organic Chemistry', `What is the molecular formula of ${name}?`, formula, ['CH₄', 'C₂H₆', 'C₃H₈', 'C₄H₁₀', 'C₅H₁₂', 'C₂H₄', 'C₂H₂', 'C₂H₅OH', 'CH₃COOH'].filter((v) => v !== formula), `${name.charAt(0).toUpperCase() + name.slice(1)} has the formula ${formula}.`);
}
for (const [group, name] of [['—OH', 'Alcohol'], ['—COOH', 'Carboxylic acid'], ['—CHO', 'Aldehyde'], ['—CO—', 'Ketone'], ['—COO—', 'Ester'], ['—NH₂', 'Amine'], ['C=C', 'Alkene'], ['C≡C', 'Alkyne']] as [string, string][]) {
  add('Organic Chemistry', `Which functional group is present in ${name.toLowerCase()}s?`, group, ['—OH', '—COOH', '—CHO', '—CO—', '—COO—', '—NH₂', 'C=C', 'C≡C'].filter((v) => v !== group), `${name}s contain the ${group} functional group.`);
}
for (const [reagent, observation, classOf] of [['bromine water', 'The orange-brown colour is decolourised', 'Alkene'], ['acidified potassium manganate(VII)', 'The purple colour is decolourised', 'Alkene'], ['Fehling\'s solution', 'A brick-red precipitate is formed on heating', 'Aldehyde'], ['Tollens\' reagent', 'A silver mirror is formed', 'Aldehyde'], ['sodium metal', 'Effervescence of hydrogen gas', 'Alkanol'], ['sodium hydroxide solution', 'A white precipitate forms with aluminium ions', 'Aluminium salt'], ['iodoform test', 'A yellow precipitate is formed', 'Ethanol or ketone']] as [string, string, string][]) {
  add('Organic Chemistry', `What is observed when ${reagent} is added to a sample of ${classOf.toLowerCase()}?`, observation, ['No visible change occurs', 'A blue precipitate forms', 'The sample catches fire', 'A white precipitate dissolves in excess'], `Test with ${reagent}: ${observation.toLowerCase()} for ${classOf.toLowerCase()}.`);
}
for (const [reaction, product] of [
  ['ethene + hydrogen (nickel catalyst)', 'Ethane'],
  ['ethene + bromine water', '1,2-Dibromoethane'],
  ['ethene + water (phosphoric acid catalyst)', 'Ethanol'],
  ['ethanol + ethanoic acid (concentrated sulphuric acid)', 'Ethyl ethanoate'],
  ['ethanol oxidation (acidified potassium dichromate)', 'Ethanoic acid'],
  ['chlorine + methane in sunlight', 'Chloromethane and hydrogen chloride'],
  ['propene polymerisation', 'Polypropene'],
  ['glucose fermentation with yeast', 'Ethanol and carbon dioxide'],
] as [string, string][]) {
  add('Organic Chemistry', `What is the main product of the reaction: ${reaction}?`, product, ['Ethane', 'Ethanol', 'Ethanoic acid', 'Ethyl ethanoate', 'Polypropene', '1,2-Dibromoethane'].filter((v) => v !== product), `The reaction ${reaction} gives ${product.toLowerCase()}.`);
}
for (const [name, isomers] of [['butane (C₄H₁₀)', 2], ['pentane (C₅H₁₂)', 3], ['hexane (C₆H₁₄)', 5], ['propane (C₃H₈)', 1], ['ethane (C₂H₆)', 1]] as [string, number][]) {
  addNum('Organic Chemistry', `How many structural isomers does ${name} have?`, isomers, [isomers + 1, isomers - 1, isomers * 2], `${name.charAt(0).toUpperCase() + name.slice(1)} has ${isomers} structural isomer${isomers === 1 ? '' : 's'}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Alkanes are saturated hydrocarbons because they contain...', 'only single bonds between carbon atoms', ['at least one double bond', 'only triple bonds', 'a benzene ring'], 'Alkanes contain only single C–C and C–H bonds, so they are saturated.'],
  ['Which test distinguishes an alkene from an alkane?', 'Bromine water is decolourised by the alkene', ['Both decolourise bromine water', 'Neither decolourises bromine water', 'Only the alkane dissolves in water'], 'Alkenes have a C=C double bond and decolourise bromine water; alkanes do not.'],
  ['The reaction between an alcohol and a carboxylic acid produces...', 'an ester and water', ['an alkene and hydrogen', 'an aldehyde and oxygen', 'a salt and carbon dioxide'], 'Esterification: alcohol + carboxylic acid ⇌ ester + water.'],
  ['Fermentation of glucose is carried out by...', 'yeast enzymes under anaerobic conditions', ['heating strongly with sulphuric acid', 'passing electricity through glucose', 'adding bromine water'], 'Yeast ferments glucose to ethanol and carbon dioxide without oxygen.'],
  ['Crude oil is separated into fractions by...', 'fractional distillation', ['filtration', 'crystallisation', 'electrolysis'], 'The fractions have different boiling points and are separated by fractional distillation.'],
  ['As the boiling point of crude oil fractions increases, their...', 'molecule size and viscosity increase', ['molecule size decreases', 'colour becomes lighter', 'volatility increases'], 'Heavier fractions have larger molecules, higher boiling points and are more viscous.'],
  ['Cracking is used in the petroleum industry to...', 'convert large alkane molecules into smaller, more useful molecules', ['join small molecules into plastics', 'remove sulphur from petrol', 'turn petrol into diesel by cooling'], 'Cracking breaks long-chain hydrocarbons into shorter alkanes and alkenes.'],
  ['Which of these is a polymer?', 'Polyethene', ['Ethanol', 'Ethene', 'Ethanoic acid'], 'Polyethene is made by addition polymerisation of ethene monomers.'],
  ['The monomer for polypropene is...', 'propene', ['ethene', 'propane', 'propanoic acid'], 'Polypropene forms by addition polymerisation of propene (C₃H₆).'],
  ['Which of these is used to make PVC?', 'Chloroethene', ['Ethene', 'Ethane', 'Ethanol'], 'Chloroethene (vinyl chloride) polymerises to polyvinyl chloride (PVC).'],
  ['Soap is made from...', 'fat or oil and sodium hydroxide', ['ethanol and ethanoic acid', 'glucose and yeast', 'methane and chlorine'], 'Soap is formed by saponification of fats/oils with an alkali such as NaOH.'],
  ['The general formula of alkanoic acids is...', 'CₙH₂ₙ₊₁COOH', ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₊₁OH'], 'Alkanoic acids contain the —COOH group and have the formula CₙH₂ₙ₊₁COOH.'],
  ['Which of these compounds decolourises acidified potassium manganate(VII) solution?', 'Ethene', ['Ethane', 'Methane', 'Propane'], 'Ethene is an alkene and reduces purple acidified KMnO₄ to colourless Mn²⁺.'],
  ['Ethanol is oxidised by acidified potassium dichromate(VI) to give...', 'ethanoic acid', ['ethene only', 'ethane', 'ethyl ethanoate'], 'Oxidation of ethanol gives ethanoic acid via ethanal; acidified K₂Cr₂O₇ is an oxidizing agent.'],
  ['Which of these burns with a sooty flame?', 'Ethene', ['Methane', 'Ethane', 'Propane'], 'Alkenes have a higher carbon-to-hydrogen ratio than alkanes, so they burn with a sooty flame.'],
  ['The test for an unsaturation uses...', 'bromine water', ['limewater', 'Fehling\'s solution', 'anhydrous copper(II) sulphate'], 'Bromine water loses its orange-brown colour when added to an unsaturated compound.'],
] as [string, string, string[], string][]) {
  add('Organic Chemistry', prompt, correct, wrong, explanation);
}

// ---------- Chemistry, Industry & Environment ----------
for (const [process, rawMaterials, product, conditions] of [
  ['Contact process', 'Sulphur, air and water', 'Sulphuric acid', 'V₂O₅ catalyst, 450 °C, about 2 atm'],
  ['Haber process', 'Nitrogen and hydrogen', 'Ammonia', 'Iron catalyst, 450 °C, about 200 atm'],
  ['Solvay process', 'Sodium chloride, ammonia, carbon dioxide and limestone', 'Sodium carbonate', 'Ammoniated brine and CO₂'],
  ['Ostwald process', 'Ammonia and air', 'Nitric acid', 'Platinum–rhodium catalyst, about 900 °C'],
] as [string, string, string, string][]) {
  add('Chemistry, Industry & Environment', `What is the main product of the ${process}?`, product, ['Sulphuric acid', 'Ammonia', 'Sodium carbonate', 'Nitric acid'].filter((v) => v !== product), `The ${process} produces ${product.toLowerCase()}.`);
  add('Chemistry, Industry & Environment', `What are the main raw materials for the ${process}?`, rawMaterials, ['Sulphur, air and water', 'Nitrogen and hydrogen', 'Sodium chloride, ammonia, carbon dioxide and limestone', 'Ammonia and air'].filter((v) => v !== rawMaterials), `Raw materials for the ${process}: ${rawMaterials}.`);
  add('Chemistry, Industry & Environment', `Which catalyst and conditions are used in the ${process}?`, conditions, ['V₂O₅ catalyst, 450 °C, about 2 atm', 'Iron catalyst, 450 °C, about 200 atm', 'Platinum–rhodium catalyst, about 900 °C', 'No catalyst at room temperature'].filter((v) => v !== conditions), `The ${process} uses: ${conditions}.`);
}
for (const [product, rawMaterials] of [['glass', 'sand, limestone and soda ash'], ['cement', 'limestone and clay'], ['paper', 'wood pulp'], ['soap', 'fat or oil and sodium hydroxide'], ['urea fertilizer', 'ammonia and carbon dioxide']] as [string, string][]) {
  add('Chemistry, Industry & Environment', `What are the main raw materials used to make ${product}?`, rawMaterials, ['sand, limestone and soda ash', 'limestone and clay', 'wood pulp', 'fat or oil and sodium hydroxide', 'ammonia and carbon dioxide'].filter((v) => v !== rawMaterials), `${product.charAt(0).toUpperCase() + product.slice(1)} is made mainly from ${rawMaterials}.`);
}
for (const [pollutant, effect] of [['carbon monoxide', 'poisoning by binding to haemoglobin'], ['sulphur dioxide', 'acid rain'], ['CFCs', 'depletion of the ozone layer'], ['lead compounds', 'damage to the nervous system'], ['excess carbon dioxide', 'enhanced greenhouse effect'], ['oil spills', 'pollution of water and harm to aquatic life'], ['nitrogen oxides', 'acid rain and photochemical smog']] as [string, string][]) {
  add('Chemistry, Industry & Environment', `What is the main environmental effect of ${pollutant}?`, effect, ['acid rain', 'depletion of the ozone layer', 'enhanced greenhouse effect', 'damage to the nervous system', 'poisoning by binding to haemoglobin', 'pollution of water and harm to aquatic life'].filter((v) => v !== effect), `${pollutant.charAt(0).toUpperCase() + pollutant.slice(1)} causes: ${effect}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which gas is the main greenhouse gas produced by burning fossil fuels?', 'Carbon dioxide', ['Nitrogen', 'Oxygen', 'Argon'], 'Burning fossil fuels releases large amounts of carbon dioxide, a greenhouse gas.'],
  ['Which chemicals are mainly responsible for the depletion of the ozone layer?', 'Chlorofluorocarbons (CFCs)', ['Carbon dioxide and water vapour', 'Sulphur dioxide and ammonia', 'Nitrogen and oxygen'], 'CFCs release chlorine atoms that catalyses the breakdown of ozone in the stratosphere.'],
  ['Which gas is poisonous because it binds strongly to haemoglobin?', 'Carbon monoxide', ['Carbon dioxide', 'Nitrogen', 'Oxygen'], 'Carbon monoxide forms carboxyhaemoglobin and prevents oxygen transport in the blood.'],
  ['Sulphur dioxide pollution can be reduced by...', 'using scrubbers and low-sulphur fuels', ['adding more CO₂ to the air', 'burning more coal', 'releasing CFCs'], 'Scrubbers absorb SO₂ before it is released, and low-sulphur fuels produce less SO₂.'],
  ['Which of these is a biodegradable detergent?', 'A detergent with straight-chain hydrocarbons', ['A detergent with branched-chain hydrocarbons', 'A detergent containing CFCs', 'A detergent made only from plastics'], 'Straight-chain detergents are broken down by bacteria, so they are biodegradable.'],
  ['The main cause of acid rain is...', 'emission of sulphur dioxide and nitrogen oxides', ['emission of carbon dioxide only', 'release of helium into the air', 'use of oxygen in welding'], 'SO₂ and NOₓ dissolve in rain water to form acids such as sulphuric and nitric acids.'],
  ['Which of these is used in the treatment of drinking water to kill bacteria?', 'Chlorine', ['Oxygen', 'Hydrogen', 'Nitrogen'], 'Chlorine is added in small amounts to disinfect drinking water.'],
  ['The greenhouse effect is caused by gases that...', 'trap infrared radiation in the atmosphere', ['block ultraviolet radiation completely', 'reflect all sunlight back to space', 'remove oxygen from the air'], 'Greenhouse gases absorb and re-emit infrared radiation, warming the earth.'],
  ['Which process removes carbon dioxide from the atmosphere?', 'Photosynthesis', ['Respiration', 'Combustion', 'Fermentation'], 'Green plants use CO₂ in photosynthesis to make carbohydrates.'],
  ['Which of these is a renewable source of energy?', 'Solar energy', ['Petroleum', 'Coal', 'Natural gas'], 'Solar energy is continually replenished by the sun, unlike fossil fuels.'],
  ['The industrial preparation of nitric acid uses the...', 'Ostwald process', ['Haber process', 'Contact process', 'Solvay process'], 'The Ostwald process oxidises ammonia to nitric acid.'],
  ['The industrial preparation of sulphuric acid uses the...', 'Contact process', ['Haber process', 'Ostwald process', 'Solvay process'], 'The contact process catalyses SO₂ oxidation to SO₃ with V₂O₅.'],
] as [string, string, string[], string][]) {
  add('Chemistry, Industry & Environment', prompt, correct, wrong, explanation);
}

// ---------- Nuclear Chemistry ----------
for (const [prompt, correct, wrong, explanation] of [
  ['Which radiation consists of helium nuclei?', 'Alpha radiation', ['Beta radiation', 'Gamma radiation', 'X-rays'], 'An alpha particle is a helium nucleus (²⁴He) with two protons and two neutrons.'],
  ['Which radiation is a stream of fast-moving electrons?', 'Beta radiation', ['Alpha radiation', 'Gamma radiation', 'Neutron radiation'], 'Beta particles are high-speed electrons (⁰₋₁e) emitted from the nucleus.'],
  ['Which radiation is electromagnetic and has no charge?', 'Gamma radiation', ['Alpha radiation', 'Beta radiation', 'Proton radiation'], 'Gamma rays are high-energy electromagnetic waves with no mass and no charge.'],
  ['Which radiation has the greatest penetrating power?', 'Gamma radiation', ['Alpha radiation', 'Beta radiation', 'All have equal penetration'], 'Gamma rays penetrate most materials deeply; alpha can be stopped by paper and beta by a thin aluminium sheet.'],
  ['Which type of radiation can be stopped by a sheet of paper?', 'Alpha radiation', ['Beta radiation', 'Gamma radiation', 'X-rays'], 'Alpha particles are heavy and strongly ionising, so a sheet of paper stops them.'],
  ['Which radiation is deflected towards the positive plate in an electric field?', 'Beta radiation', ['Alpha radiation', 'Gamma radiation', 'Neutrons'], 'Beta particles are negatively charged electrons, so they deflect towards the positive plate.'],
  ['Which instrument is used to detect and count radioactivity?', 'Geiger–Müller tube', ['Barometer', 'Thermometer', 'Ammeter'], 'A Geiger–Müller tube detects ionising radiation as electrical pulses.'],
  ['The isotope used to treat thyroid disorders is...', 'Iodine-131', ['Carbon-14', 'Cobalt-60', 'Uranium-235'], 'Iodine-131 is taken up by the thyroid gland and used in diagnosis and treatment of thyroid disease.'],
  ['The isotope used to determine the age of archaeological samples is...', 'Carbon-14', ['Iodine-131', 'Cobalt-60', 'Radon-222'], 'Carbon-14 is radioactive and its decay in once-living material allows radiocarbon dating.'],
  ['The isotope used in radiotherapy for cancer treatment is...', 'Cobalt-60', ['Carbon-14', 'Iodine-131', 'Uranium-238'], 'Cobalt-60 emits gamma rays that are used to destroy cancer cells.'],
  ['Which of these is an application of radioactive tracers?', 'Studying the absorption of phosphorus by plants', ['Making electric wires', 'Bleaching cotton', 'Producing sound waves'], 'Phosphorus-32 is used as a tracer to follow the uptake of phosphorus by plants.'],
  ['Nuclear fusion is the process of...', 'joining light nuclei to form a heavier nucleus', ['splitting a heavy nucleus into lighter nuclei', 'losing electrons from atoms', 'emission of light from hot solids'], 'Fusion combines light nuclei such as hydrogen isotopes to form helium and releases energy.'],
  ['Nuclear fission is the process of...', 'splitting a heavy nucleus into lighter nuclei', ['joining light nuclei into a heavier one', 'gain of electrons by an atom', 'combustion of hydrogen in oxygen'], 'Fission splits a heavy nucleus such as uranium-235 and releases energy and neutrons.'],
  ['The energy released in nuclear reactions comes from...', 'conversion of mass defect into energy', ['burning of carbon compounds', 'ionisation of air', 'light emission by electrons'], 'The mass defect Δm is converted to energy according to E = Δmc².'],
  ['Which particles are emitted during the natural radioactive decay of uranium-238?', 'Alpha particles', ['Only beta particles', 'Only gamma rays', 'Neutrons only'], 'Uranium-238 decays mainly by alpha emission.'],
  ['Which of these is a use of radiation in medicine?', 'Sterilising surgical instruments', ['Galvanising iron', 'Making glass', 'Softening hard water'], 'Gamma radiation kills micro-organisms and is used to sterilise medical equipment.'],
] as [string, string, string[], string][]) {
  add('Nuclear Chemistry', prompt, correct, wrong, explanation);
}
for (const [h, t] of [[2, 4], [3, 6], [4, 8], [5, 10], [8, 16], [10, 20], [12, 24], [8, 24], [4, 12], [6, 12], [5, 20], [2, 10]]) {
  if (h === 6 && t === 24) continue;
  const n = t / h;
  const fraction = `1/${2 ** n}`;
  add('Nuclear Chemistry', `A radioactive element has a half-life of ${h} hours. What fraction of the original sample remains after ${t} hours?`, fraction, ['1/4', '1/8', '1/16', '1/32', '1/2'].filter((v) => v !== fraction), `${t} hours is ${n} half-lives, so the fraction remaining is 1/2${supText(n)} = ${fraction}.`);
}
for (const [m, h, t] of [[16, 2, 4], [32, 3, 9], [64, 4, 8], [80, 5, 10], [120, 6, 12], [48, 3, 12], [100, 2, 10]]) {
  const n = t / h;
  const remaining = m / 2 ** n;
  addNum('Nuclear Chemistry', `A radioactive sample of mass ${m} g has a half-life of ${h} hours. What mass remains after ${t} hours?`, remaining, [remaining * 2, remaining / 2, m / n], `After ${n} half-lives, mass = ${m} ÷ 2${supText(n)} = ${fmt(remaining)} g.`, 'g');
}
for (const [parent, daughter, particle] of [['²³⁸U', '²³⁴Th', 'α'], ['²³⁴Th', '²³⁴Pa', 'β'], ['²¹⁴Bi', '²¹⁴Po', 'β'], ['²¹⁰Po', '²⁰⁶Pb', 'α'], ['¹⁴C', '¹⁴N', 'β'], ['³²P', '³²S', 'β']] as [string, string, string][]) {
  add('Nuclear Chemistry', `In the nuclear decay ${parent} → ${daughter} + ?, which particle is emitted?`, particle === 'α' ? 'An alpha particle (²⁴He)' : 'A beta particle (⁰₋₁e)', ['An alpha particle (²⁴He)', 'A beta particle (⁰₋₁e)', 'A neutron (¹₀n)', 'A proton (¹₁H)'].filter((v) => v !== (particle === 'α' ? 'An alpha particle (²⁴He)' : 'A beta particle (⁰₋₁e)')), `Balancing mass number and atomic number shows that an ${particle === 'α' ? 'alpha' : 'beta'} particle is emitted.`);
}

// ---------- Additional practice questions ----------
for (const [formula, mm] of compounds) {
  add('Stoichiometry & Gas Laws', `What is the molar mass of ${formula}?`, `${mm} g/mol`, [`${mm + 2} g/mol`, `${mm * 2} g/mol`, `${mm - 2} g/mol`], `Add the relative atomic masses in one mole of ${formula}: molar mass = ${mm} g/mol.`);
}
for (const [formula, mm] of compounds.slice(0, 12)) {
  for (const k of [1.5, 2.5, 3]) {
    const mass = mm * k;
    addNum('Stoichiometry & Gas Laws', `Calculate the amount in moles of ${fmt(mass)} g of ${formula}. (Molar mass of ${formula} = ${mm} g/mol)`, mass / mm, [mass * mm, (mass / mm) + 1, (mass / mm) / 2], `Number of moles = mass ÷ molar mass = ${fmt(mass)} ÷ ${mm} = ${fmt(mass / mm)} mol.`, 'mol');
  }
}
for (const [v1, c1, v2] of [[25, 0.1, 20], [20, 0.1, 25], [25, 0.2, 100], [50, 0.1, 25], [20, 0.2, 50], [25, 0.2, 50], [10, 0.5, 25], [15, 0.4, 20], [25, 0.15, 50], [40, 0.25, 100]]) {
  const c2 = (v1 * c1) / v2;
  addNum('Acids, Bases & Salts', `In a titration, ${v1} cm³ of ${fmt(c1)} mol/dm³ hydrochloric acid neutralises ${v2} cm³ of sodium hydroxide solution. Find the concentration of the sodium hydroxide solution.`, c2, [c1 * v2 / v1, c2 / 2, c2 * 2], `Using C₁V₁ = C₂V₂ for a 1:1 reaction: C₂ = (${v1} × ${fmt(c1)}) ÷ ${v2} = ${fmt(c2)} mol/dm³.`, 'mol/dm³');
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these mixtures can be separated by simple filtration?', 'Sand and water', ['Salt and water', 'Ethanol and water', 'Oil and water'], 'Sand is insoluble in water and is collected on the filter paper, while water passes through as the filtrate.'],
  ['A separating funnel works because the liquids being separated are...', 'immiscible and form two layers', ['miscible with similar boiling points', 'both solids at room temperature', 'chemically identical'], 'Immiscible liquids form separate layers of different density that can be tapped off one by one.'],
  ['Which method can separate a mixture of common salt and ammonium chloride?', 'Sublimation', ['Filtration', 'Decantation', 'Magnetic separation'], 'Ammonium chloride sublimes on heating while common salt remains behind.'],
  ['Which technique is used to obtain pure crystals of copper(II) sulphate from its solution?', 'Crystallisation', ['Sublimation', 'Filtration', 'Chromatography'], 'The solution is evaporated to saturation and allowed to cool so crystals form slowly.'],
  ['Which of these is used to separate a mixture of two miscible liquids that boil at different temperatures?', 'Fractional distillation', ['Separating funnel', 'Sublimation', 'Magnetic separation'], 'Fractional distillation separates miscible liquids with different boiling points.'],
  ['The substance left on the filter paper after filtration is called the...', 'residue', ['filtrate', 'distillate', 'sublimate'], 'The insoluble solid collected on the filter paper is the residue.'],
  ['Which of these is a method of purifying a solid by making it dissolve and then crystallising again?', 'Recrystallisation', ['Filtration', 'Sublimation', 'Magnetic separation'], 'Recrystallisation dissolves the impure solid in a suitable solvent and crystallises the pure solid on cooling.'],
  ['Which method uses the different rates of movement of substances on absorbent paper?', 'Paper chromatography', ['Filtration', 'Distillation', 'Sublimation'], 'Paper chromatography separates substances based on how fast they move along the paper with the solvent.'],
  ['Which of these is an example of a chemical change?', 'Rusting of iron', ['Melting of ice', 'Dissolving salt in water', 'Evaporation of water'], 'Rusting produces new substances (hydrated iron(III) oxide), so it is a chemical change.'],
  ['Which of these is an example of a physical change?', 'Evaporation of petrol', ['Combustion of methane', 'Rusting of iron', 'Fermentation of glucose'], 'Evaporation changes state without producing a new substance.'],
  ['Which method can separate iron filings from a mixture of iron filings and copper turnings?', 'Using a magnet', ['Filtration', 'Distillation', 'Chromatography'], 'Iron is magnetic, so a magnet attracts the iron filings and leaves the copper turnings.'],
  ['Which of these is not an element?', 'Water', ['Oxygen', 'Hydrogen', 'Carbon'], 'Water is a compound of hydrogen and oxygen, not an element.'],
] as [string, string, string[], string][]) {
  add('Separation & Purification', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['The bond in a molecule of hydrogen chloride is formed by...', 'sharing of one pair of electrons', ['transfer of one electron', 'transfer of two electrons', 'overlap of three electron pairs'], 'Hydrogen and chlorine share one pair of electrons to form a single covalent bond.'],
  ['Which of these pairs of elements would most readily form an ionic compound?', 'Sodium and chlorine', ['Hydrogen and chlorine', 'Carbon and hydrogen', 'Oxygen and hydrogen'], 'Sodium is a reactive metal and chlorine is a reactive non-metal, so they transfer electrons to form NaCl.'],
  ['Which of these does not conduct electricity when solid?', 'Sodium chloride', ['Copper', 'Aluminium', 'Graphite'], 'In solid sodium chloride the ions are fixed in a lattice and cannot move. Metals and graphite have mobile electrons.'],
  ['The strong electrostatic attraction between oppositely charged ions is called...', 'ionic bond', ['covalent bond', 'metallic bond', 'hydrogen bond'], 'Ionic bonds hold oppositely charged ions together in a giant ionic lattice.'],
  ['Which property is typical of simple molecular substances?', 'Low melting and boiling points', ['High melting points', 'Conduct electricity when solid', 'Form giant lattices'], 'Simple molecular substances have weak intermolecular forces that are easily overcome.'],
  ['Which of these explains why magnesium oxide has a high melting point?', 'Strong electrostatic forces between Mg²⁺ and O²⁻ ions in a giant lattice', ['Weak van der Waals forces between molecules', 'Metallic bonding between metal atoms', 'Hydrogen bonding between molecules'], 'Magnesium oxide is a giant ionic lattice with strong ionic bonds that need a lot of energy to break.'],
  ['Which molecule contains a triple covalent bond?', 'Ethyne', ['Ethene', 'Ethane', 'Hydrazine'], 'Ethyne has a carbon–carbon triple bond, C≡C.'],
  ['How many electron pairs are shared between the carbon and oxygen atoms in a molecule of CO₂?', 'Four (two in each C=O bond)', ['Two', 'Three', 'Six'], 'Each C=O double bond has two shared pairs, and there are two double bonds, giving four shared pairs in total.'],
  ['Which of these is an example of a giant molecular (macromolecular) structure?', 'Silicon dioxide', ['Iodine', 'Carbon dioxide', 'Sodium chloride'], 'Silicon dioxide is a giant covalent network; iodine and carbon dioxide are simple molecular, and sodium chloride is ionic.'],
  ['Which intermolecular force is strongest in liquid hydrogen fluoride?', 'Hydrogen bonding', ['Van der Waals forces', 'Dipole–dipole attraction only', 'Ionic attraction'], 'Hydrogen fluoride molecules form strong hydrogen bonds through H–F···H–F interactions.'],
] as [string, string, string[], string][]) {
  add('Chemical Bonding & Structure', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Temporary hardness of water is removed by...', 'boiling', ['adding more calcium sulphate', 'filtration through sand', 'adding sodium chloride'], 'Boiling decomposes calcium and magnesium hydrogen carbonates into insoluble carbonates that settle out.'],
  ['Permanent hardness of water can be removed by...', 'adding washing soda or using an ion-exchange resin', ['boiling only', 'adding common salt', 'passing the water through filter paper'], 'Washing soda precipitates calcium and magnesium ions; ion-exchange resins replace them with sodium or hydrogen ions.'],
  ['Which of these gases dissolves in water to form an acidic solution?', 'Carbon dioxide', ['Oxygen', 'Nitrogen', 'Hydrogen'], 'Carbon dioxide dissolves in water to form weakly acidic carbonic acid.'],
  ['Which of these is the main reason drinking water is chlorinated?', 'To kill disease-causing micro-organisms', ['To improve its taste', 'To remove suspended sand', 'To increase its hardness'], 'Chlorine is a disinfectant that kills bacteria and other micro-organisms in water.'],
  ['The process by which water vapour changes to liquid water is called...', 'condensation', ['evaporation', 'sublimation', 'filtration'], 'Condensation is the change from gas to liquid as water vapour cools.'],
  ['Which of these is a greenhouse gas?', 'Methane', ['Nitrogen', 'Oxygen', 'Argon'], 'Methane is a greenhouse gas that absorbs infrared radiation.'],
  ['Which procedure would you use to obtain clean water from muddy water?', 'Sedimentation, filtration and then chlorination', ['Distillation only after adding salt', 'Adding sulphuric acid', 'Adding more mud'], 'Sedimentation settles particles, filtration removes fine solids and chlorination kills germs.'],
  ['Which of these substances is deliquescent?', 'Calcium chloride', ['Sodium carbonate crystals', 'Copper(II) sulphate crystals', 'Sodium chloride'], 'Calcium chloride absorbs water vapour from the air and dissolves in the absorbed water.'],
] as [string, string, string[], string][]) {
  add('Air, Water & Solubility', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these salts is a normal salt?', 'Sodium sulphate (Na₂SO₄)', ['Sodium hydrogen sulphate (NaHSO₄)', 'Sodium hydrogen carbonate (NaHCO₃)', 'Basic lead carbonate'], 'Na₂SO₄ contains no replaceable hydrogen and no hydroxide, so it is a normal salt.'],
  ['Which of these salts is an acid salt?', 'Sodium hydrogen carbonate (NaHCO₃)', ['Sodium carbonate (Na₂CO₃)', 'Sodium chloride (NaCl)', 'Sodium sulphate (Na₂SO₄)'], 'NaHCO₃ still has a replaceable hydrogen atom, so it is an acid salt.'],
  ['Which reaction is used to prepare a salt from an insoluble base?', 'Adding the base to an acid followed by filtration and evaporation', ['Adding water to the base', 'Heating the base alone', 'Passing chlorine over the base'], 'An insoluble base neutralises an acid; excess base is filtered off and the salt solution evaporated.'],
  ['Which one of these is a strong acid?', 'Hydrochloric acid', ['Ethanoic acid', 'Carbonic acid', 'Citric acid'], 'Hydrochloric acid ionises completely in water, so it is a strong acid.'],
  ['Which of these is a weak base?', 'Ammonia solution', ['Sodium hydroxide solution', 'Potassium hydroxide solution', 'Barium hydroxide solution'], 'Ammonia only partially reacts with water to form ammonium and hydroxide ions, so it is a weak base.'],
  ['Universal indicator turns which colour in a neutral solution?', 'Green', ['Red', 'Purple', 'Yellow'], 'Universal indicator is green at pH 7, which is neutral.'],
  ['Universal indicator turns red in a solution of pH...', '1', ['7', '10', '14'], 'Strongly acidic solutions give a red colour with universal indicator.'],
  ['Which of these substances will react with dilute sulphuric acid to produce hydrogen gas?', 'Zinc', ['Copper', 'Silver', 'Gold'], 'Zinc is above hydrogen in the reactivity series and displaces hydrogen from dilute acid.'],
  ['What is formed when dilute nitric acid reacts with calcium carbonate?', 'Calcium nitrate, water and carbon dioxide', ['Calcium nitrate and hydrogen', 'Calcium oxide and water', 'Calcium chloride and oxygen'], 'Acid + carbonate → salt + water + carbon dioxide.'],
  ['Which of these is a use of sulphuric acid?', 'Making fertilizers and car batteries', ['Filling balloons', 'Bleaching clothes', 'Making glass from sand'], 'Sulphuric acid is used in fertilizer manufacture, car batteries and many industrial processes.'],
] as [string, string, string[], string][]) {
  add('Acids, Bases & Salts', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these is an oxidising agent?', 'Acidified potassium manganate(VII)', ['Zinc', 'Carbon monoxide', 'Hydrogen'], 'Acidified KMnO₄ accepts electrons and is reduced, so it oxidises other substances.'],
  ['Which of these is a reducing agent?', 'Carbon monoxide', ['Chlorine', 'Acidified potassium dichromate(VI)', 'Oxygen'], 'Carbon monoxide removes oxygen from metal oxides, so it acts as a reducing agent.'],
  ['The oxidation number of an element in its free, uncombined state is...', '0', ['+1', '−1', '+2'], 'Atoms in an element have equal electronegativity, so the oxidation number is zero.'],
  ['In the compound Na₂O, the oxidation number of oxygen is...', '−2', ['+2', '−1', '0'], 'Sodium is +1 in its compounds; for Na₂O, oxygen is −2.'],
  ['During electrolysis of acidified water, the gas produced at the cathode is...', 'Hydrogen', ['Oxygen', 'Chlorine', 'Carbon dioxide'], 'Hydrogen ions accept electrons at the cathode to form hydrogen gas.'],
  ['Why is cryolite added to molten alumina during the extraction of aluminium?', 'It lowers the melting point of alumina', ['It increases the melting point', 'It reduces alumina to aluminium', 'It colours the aluminium'], 'Cryolite dissolves alumina and lowers the operating temperature needed for electrolysis.'],
  ['In electrolysis, the electrode connected to the negative terminal of the battery is the...', 'cathode', ['anode', 'catalyst', 'electrolyte'], 'The cathode is the negative electrode where reduction occurs.'],
  ['Which of these is an example of corrosion?', 'Rusting of iron', ['Melting of iron', 'Sublimation of iodine', 'Dissolving sugar in water'], 'Rusting is the slow oxidation of iron in the presence of air and water.'],
] as [string, string, string[], string][]) {
  add('Redox & Electrolysis', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['For a reaction to occur, reacting particles must...', 'collide with energy at least equal to the activation energy', ['collide with any energy', 'avoid each other', 'always be in the gaseous state'], 'Effective collisions must have enough energy to overcome the activation energy barrier.'],
  ['Powdered calcium carbonate reacts faster than lumps of the same mass because powder has a larger...', 'surface area', ['activation energy', 'molar mass', 'volume'], 'A larger surface area exposes more particles for collisions.'],
  ['If the pressure of a gaseous reaction is increased, the rate usually...', 'increases', ['decreases', 'stays the same', 'becomes zero'], 'Higher pressure brings gas particles closer together, increasing collision frequency.'],
  ['Which of these is not affected by adding a catalyst?', 'The enthalpy change of the reaction', ['The reaction rate', 'The activation energy', 'The route of the reaction'], 'A catalyst changes the pathway and activation energy but does not alter the overall enthalpy change.'],
  ['In a chemical equilibrium, the concentrations of reactants and products...', 'remain constant over time', ['always become equal', 'continue to change steadily', 'fall to zero'], 'At equilibrium the rates of the forward and reverse reactions are equal, so concentrations remain constant.'],
  ['Which of these is an exothermic reaction?', 'Combustion of coal', ['Thermal decomposition of limestone', 'Electrolysis of water', 'Melting of ice'], 'Combustion releases heat to the surroundings, so it is exothermic.'],
  ['The symbol ΔH is negative for...', 'an exothermic reaction', ['an endothermic reaction', 'any reaction at equilibrium', 'a reaction with no energy change'], 'Exothermic reactions release heat, so the enthalpy change ΔH is negative.'],
  ['Which of these will shift the equilibrium of N₂ + 3H₂ ⇌ 2NH₃ to the right?', 'Increasing pressure', ['Adding a catalyst', 'Increasing temperature', 'Removing nitrogen'], 'There are fewer gas molecules on the right, so increasing pressure favours the forward reaction.'],
] as [string, string, string[], string][]) {
  add('Energy, Rates & Equilibrium', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these is a use of chlorine?', 'Bleaching and disinfecting', ['Extinguishing fires', 'Filling balloons', 'Making fertilisers'], 'Chlorine bleaches damp fabrics and kills germs in water.'],
  ['Which of these is a use of nitrogen?', 'Providing an inert atmosphere in food packaging', ['Bleaching fabrics', 'Supporting respiration', 'Filling fire extinguishers'], 'Nitrogen is unreactive and displaces oxygen, so it helps preserve packaged food.'],
  ['Which gas is produced when ammonium chloride is heated?', 'Ammonia and hydrogen chloride', ['Oxygen and hydrogen', 'Chlorine and water', 'Carbon dioxide and ammonia'], 'NH₄Cl → NH₃ + HCl on heating; the gases recombine on cooling.'],
  ['Which of these is a laboratory test for sulphur dioxide?', 'It turns acidified potassium dichromate(VI) paper from orange to green', ['It turns limewater milky', 'It relights a glowing splint', 'It gives a pop sound with a lighted splint'], 'SO₂ reduces orange acidified K₂Cr₂O₇ to green Cr³⁺.'],
  ['Which of these is a property of concentrated sulphuric acid?', 'It is a strong dehydrating agent', ['It is a weak acid', 'It turns blue litmus green', 'It is a reducing agent throughout'], 'Concentrated H₂SO₄ removes water from compounds, so it is a strong dehydrating agent.'],
  ['Copper reacts with concentrated nitric acid to produce...', 'Copper(II) nitrate, nitrogen dioxide and water', ['Copper(II) nitrate and hydrogen', 'Copper oxide and oxygen', 'Copper(II) sulphate and hydrogen'], 'Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂ + 2H₂O; brown NO₂ gas is released.'],
  ['Which of these is a noble gas used in coloured advertising lights?', 'Neon', ['Hydrogen', 'Chlorine', 'Oxygen'], 'Neon produces a bright orange-red glow when a current passes through it.'],
  ['What happens when hydrogen gas is passed over heated copper(II) oxide?', 'Copper is formed and water is produced', ['Copper and oxygen are formed', 'Copper(II) hydroxide is formed', 'No reaction occurs'], 'CuO is reduced by hydrogen: CuO + H₂ → Cu + H₂O.'],
  ['Which of these non-metals is a liquid at room temperature?', 'Bromine', ['Chlorine', 'Iodine', 'Sulphur'], 'Bromine is the only non-metal that is a liquid at room temperature.'],
  ['Which gas is used in the manufacture of ammonia?', 'Nitrogen', ['Chlorine', 'Carbon dioxide', 'Argon'], 'Nitrogen and hydrogen are combined in the Haber process to form ammonia.'],
] as [string, string, string[], string][]) {
  add('Non-metals & Their Compounds', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these metals is a liquid at room temperature?', 'Mercury', ['Sodium', 'Potassium', 'Magnesium'], 'Mercury is the only metal that is liquid at room temperature.'],
  ['Which metal is used as the cathode in a dry cell?', 'Zinc', ['Copper', 'Manganese(IV) oxide', 'Graphite'], 'The zinc container serves as the negative electrode (anode) of a dry cell; manganese(IV) oxide is the depolariser.'],
  ['Which of these is a property of metals?', 'They are good conductors of electricity', ['They are all gases at room temperature', 'They are brittle and non-lustrous', 'They are always insulators'], 'Metals have mobile electrons and are generally good conductors of heat and electricity.'],
  ['Which alloy is used to make aircraft bodies because it is light and strong?', 'Duralumin', ['Brass', 'Bronze', 'Solder'], 'Duralumin is an aluminium alloy that is light, strong and corrosion resistant.'],
  ['Which metal is obtained by the electrolysis of fused sodium chloride?', 'Sodium', ['Magnesium', 'Copper', 'Iron'], 'Down\'s cell electrolyses molten NaCl to produce sodium at the cathode and chlorine at the anode.'],
  ['Which of these metals is used in the thermite welding of railway tracks?', 'Aluminium', ['Copper', 'Lead', 'Silver'], 'Aluminium powder reduces iron(III) oxide in the thermite process, producing very high temperatures.'],
  ['Which metal is present in haemoglobin?', 'Iron', ['Magnesium', 'Calcium', 'Potassium'], 'Haemoglobin contains iron, which binds oxygen in the blood.'],
  ['Which metal is present at the centre of the chlorophyll molecule?', 'Magnesium', ['Iron', 'Copper', 'Zinc'], 'Chlorophyll is a magnesium-containing complex essential for photosynthesis.'],
  ['Which of these metals is coated on iron to make galvanised iron?', 'Zinc', ['Copper', 'Tin', 'Silver'], 'Galvanised iron has a thin coating of zinc that protects it from rusting.'],
  ['Which of these metals reacts fastest with dilute hydrochloric acid?', 'Magnesium', ['Copper', 'Silver', 'Gold'], 'Magnesium is high in the reactivity series and reacts rapidly with dilute acid to give hydrogen.'],
] as [string, string, string[], string][]) {
  add('Metals & Their Compounds', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which homologous series contains the functional group —CHO?', 'Alkanals', ['Alkanols', 'Alkanoic acids', 'Alkanones'], 'Alkanals contain the carbonyl group attached to hydrogen, —CHO.'],
  ['Which homologous series has the general formula CₙH₂ₙ?', 'Alkenes', ['Alkanes', 'Alkynes', 'Alkanols'], 'Alkenes are unsaturated hydrocarbons with one C=C double bond and formula CₙH₂ₙ.'],
  ['Which of these is an isomer of butane?', '2-Methylpropane', ['Propane', 'Pentane', 'Propene'], 'Butane and 2-methylpropane both have the molecular formula C₄H₁₀.'],
  ['Which of these compounds is an alkanol?', 'Ethanol', ['Ethanal', 'Ethanoic acid', 'Ethyl ethanoate'], 'Ethanol (C₂H₅OH) contains the —OH functional group, so it is an alkanol.'],
  ['Which reagent is used to test for an aldehyde by forming a silver mirror?', 'Tollens\' reagent', ['Bromine water', 'Limewater', 'Anhydrous copper(II) sulphate'], 'Aldehydes reduce Tollens\' reagent (ammoniacal silver nitrate) to metallic silver, forming a mirror.'],
  ['Which of these is produced when ethanol burns completely in oxygen?', 'Carbon dioxide and water', ['Carbon monoxide and hydrogen', 'Ethene and water', 'Ethanoic acid only'], 'Complete combustion of an alcohol gives carbon dioxide and water.'],
  ['Which type of reaction is the conversion of ethene to polyethene?', 'Addition polymerisation', ['Condensation polymerisation', 'Esterification', 'Hydrolysis'], 'Many ethene monomers join by addition polymerisation to form polyethene.'],
  ['Which of these is an unsaturated hydrocarbon?', 'Ethyne', ['Ethane', 'Propane', 'Butane'], 'Ethyne contains a triple bond between its carbon atoms, so it is unsaturated.'],
  ['Which of these is used in making soap from vegetable oil?', 'Sodium hydroxide', ['Hydrochloric acid', 'Sodium chloride', 'Calcium oxide'], 'Vegetable oil (a fat) reacts with sodium hydroxide in saponification to form soap.'],
  ['Which of these is a petroleum fraction with the highest boiling point?', 'Bitumen', ['Petroleum gas', 'Petrol', 'Kerosene'], 'Bitumen has the largest molecules and the highest boiling point among the fractions shown.'],
] as [string, string, string[], string][]) {
  add('Organic Chemistry', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these is a major cause of water pollution near industrial areas?', 'Discharge of untreated industrial effluent', ['Planting trees around factories', 'Boiling drinking water', 'Adding chlorine to water'], 'Untreated waste water from factories contains harmful chemicals and heavy metals that pollute rivers.'],
  ['Which of these is converted to sulphur trioxide in the contact process?', 'Sulphur dioxide', ['Sulphur', 'Hydrogen sulphide', 'Sulphuric acid'], 'In the contact process, SO₂ is oxidised to SO₃ over a V₂O₅ catalyst.'],
  ['Which of these is used as the nitrogen source in the Haber process?', 'Air', ['Water', 'Coal', 'Limestone'], 'Nitrogen is obtained from air, while hydrogen comes mainly from natural gas.'],
  ['Which of these gases is mainly responsible for global warming?', 'Carbon dioxide', ['Nitrogen', 'Oxygen', 'Argon'], 'Carbon dioxide is the main greenhouse gas emitted by human activities.'],
  ['Which of these is a renewable fuel produced from crops?', 'Ethanol from sugarcane', ['Petrol from crude oil', 'Kerosene from crude oil', 'Diesel from crude oil'], 'Ethanol made by fermenting sugarcane is a renewable biofuel.'],
  ['Which of these is a way of reducing carbon dioxide emissions from vehicles?', 'Using catalytic converters and cleaner fuels', ['Burning more petrol', 'Removing exhaust systems', 'Adding chlorofluorocarbons'], 'Catalytic converters and cleaner fuels reduce harmful emissions from vehicles.'],
  ['Which process is used to manufacture sodium carbonate by the Solvay method?', 'Reaction of ammoniated brine with carbon dioxide', ['Electrolysis of sodium chloride solution', 'Heating sodium bicarbonate strongly', 'Oxidation of sodium metal'], 'In the Solvay process, ammoniated brine reacts with CO₂ and sodium hydrogen carbonate precipitates, then is heated to give Na₂CO₃.'],
  ['Which of these is the main raw material for making cement?', 'Limestone and clay', ['Sand and soda ash', 'Wood pulp', 'Crude oil'], 'Cement is made by heating limestone and clay together in a kiln.'],
] as [string, string, string[], string][]) {
  add('Chemistry, Industry & Environment', prompt, correct, wrong, explanation);
}
for (const [prompt, correct, wrong, explanation] of [
  ['The atomic number of an atom is the number of...', 'protons in its nucleus', ['neutrons in its nucleus', 'protons and neutrons together', 'electrons in its outer shell only'], 'Atomic number Z equals the number of protons in the nucleus.'],
  ['The mass number of an atom is the total number of...', 'protons and neutrons in its nucleus', ['protons only', 'neutrons only', 'electrons only'], 'Mass number A = number of protons + number of neutrons.'],
  ['Which of these particles has no charge?', 'Neutron', ['Proton', 'Electron', 'Sodium ion'], 'A neutron is electrically neutral, while protons are positive and electrons are negative.'],
  ['In the nucleus of an atom, which force holds protons and neutrons together?', 'Strong nuclear force', ['Electrostatic repulsion', 'Gravitational force only', 'Magnetic force'], 'The strong nuclear force overcomes electrostatic repulsion between protons at short nuclear distances.'],
  ['Which of these is a use of radioactive isotopes in agriculture?', 'Using tracers to study fertilizer uptake by crops', ['Making glass', 'Bleaching flour', 'Extracting aluminium'], 'Radioactive tracers such as phosphorus-32 help study how plants absorb fertilizers.'],
  ['Which of these radiations is most ionising?', 'Alpha radiation', ['Beta radiation', 'Gamma radiation', 'X-rays'], 'Alpha particles are large and slow, so they cause the most ionisation per unit distance.'],
  ['Which of these is a safety precaution when handling radioactive materials?', 'Using lead shields and tongs', ['Storing them in an open glass jar', 'Holding them with bare hands', 'Heating them in a flame'], 'Lead shielding absorbs radiation and tongs keep a safe distance from the source.'],
  ['Which of these statements about nuclear waste is correct?', 'It remains radioactive for a long time and must be stored safely', ['It is harmless after one day', 'It can be poured into rivers safely', 'It can be burnt like ordinary waste'], 'Radioactive waste must be stored in sealed containers in safe places until its activity falls to a safe level.'],
] as [string, string, string[], string][]) {
  add('Nuclear Chemistry', prompt, correct, wrong, explanation);
}

function supText(n: number) {
  const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  return String(n).split('').map((c) => SUP[c] ?? c).join('');
}

export const extraChemistryQuestions = staticBank('chemistry', 'genc', rows);
