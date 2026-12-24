import type { StaticRow } from './types';
import { fmt, staticBank, uniqueDistractors } from './helpers';

const rows: StaticRow[] = [];

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function sup(value: number) {
  return String(value).replace('-', '⁻').split('').map((c) => SUP[c] ?? c).join('');
}

function add(topic: string, prompt: string, correct: string, wrong: string[], explanation: string) {
  const [w1, w2, w3] = uniqueDistractors(correct, wrong);
  rows.push([topic, prompt, correct, w1, w2, w3, explanation]);
}

function addNum(topic: string, prompt: string, correct: number, wrong: number[], explanation: string, unit = '') {
  const withUnit = (value: number) => (unit ? `${fmt(value)} ${unit}` : fmt(value));
  const correctText = withUnit(correct);
  const candidates = wrong.map(withUnit).filter((text) => text !== correctText);
  for (const extra of [correct + 1, correct - 1, correct + 2, correct - 2, correct * 2, correct / 2, correct + 10, correct - 10]) {
    const text = withUnit(extra);
    if (text !== correctText && !candidates.includes(text)) candidates.push(text);
    if (candidates.length >= 6) break;
  }
  const [w1, w2, w3] = uniqueDistractors(correctText, candidates);
  rows.push([topic, prompt, correctText, w1, w2, w3, explanation]);
}

// ---------- Measurements & Units ----------
const dimensions: [string, string, string[]][] = [
  ['velocity', 'LT⁻¹', ['LT⁻²', 'L²T⁻¹', 'MLT⁻¹']],
  ['acceleration', 'LT⁻²', ['LT⁻¹', 'LT⁻³', 'MLT⁻²']],
  ['force', 'MLT⁻²', ['MLT⁻¹', 'ML²T⁻²', 'ML⁻¹T⁻²']],
  ['energy', 'ML²T⁻²', ['ML²T⁻¹', 'MLT⁻²', 'ML²T⁻³']],
  ['power', 'ML²T⁻³', ['ML²T⁻²', 'MLT⁻³', 'MLT⁻²']],
  ['pressure', 'ML⁻¹T⁻²', ['MLT⁻²', 'ML⁻¹T⁻¹', 'ML²T⁻²']],
  ['momentum', 'MLT⁻¹', ['MLT⁻²', 'ML²T⁻¹', 'MLT⁻³']],
  ['density', 'ML⁻³', ['ML⁻²', 'ML⁻¹', 'L³M⁻¹']],
  ['frequency', 'T⁻¹', ['T', 'LT⁻¹', 'T²']],
  ['impulse', 'MLT⁻¹', ['MLT⁻²', 'ML²T⁻¹', 'ML⁻¹T⁻¹']],
  ['work', 'ML²T⁻²', ['MLT⁻²', 'ML²T⁻³', 'ML²T⁻¹']],
  ['torque', 'ML²T⁻²', ['MLT⁻²', 'ML²T⁻³', 'ML⁻¹T⁻²']],
  ['surface tension', 'MT⁻²', ['MLT⁻²', 'ML⁻¹T⁻²', 'MT⁻¹']],
  ['coefficient of viscosity', 'ML⁻¹T⁻¹', ['MLT⁻¹', 'ML⁻²T⁻¹', 'ML⁻¹T⁻²']],
  ['gravitational constant', 'M⁻¹L³T⁻²', ['ML³T⁻²', 'M⁻¹L²T⁻²', 'MLT⁻²']],
  ['electric charge', 'IT', ['I²T', 'IT⁻¹', 'ILT']],
  ['potential difference', 'ML²T⁻³I⁻¹', ['ML²T⁻³I⁻²', 'ML²T⁻²I⁻¹', 'MLT⁻³I⁻¹']],
  ['resistance', 'ML²T⁻³I⁻²', ['ML²T⁻³I⁻¹', 'ML²T⁻³I⁻³', 'MLT⁻³I⁻²']],
];
for (const [quantity, dim, wrong] of dimensions) {
  add('Measurements & Units', `What is the dimension of ${quantity}?`, dim, wrong, `The dimension of ${quantity} is ${dim}. Derived quantities are built from mass, length, time and current.`);
}

const siUnits: [string, string, string[]][] = [
  ['force', 'newton', ['joule', 'watt', 'pascal']],
  ['energy', 'joule', ['newton', 'watt', 'ampere']],
  ['power', 'watt', ['joule', 'newton', 'volt']],
  ['pressure', 'pascal', ['newton', 'joule', 'watt']],
  ['frequency', 'hertz', ['decibel', 'watt', 'lumen']],
  ['electric charge', 'coulomb', ['ampere', 'volt', 'ohm']],
  ['potential difference', 'volt', ['ampere', 'ohm', 'watt']],
  ['resistance', 'ohm', ['volt', 'watt', 'coulomb']],
  ['capacitance', 'farad', ['henry', 'tesla', 'weber']],
  ['magnetic flux', 'weber', ['tesla', 'henry', 'farad']],
  ['magnetic flux density', 'tesla', ['weber', 'henry', 'coulomb']],
  ['inductance', 'henry', ['farad', 'tesla', 'weber']],
  ['radioactivity', 'becquerel', ['gray', 'sievert', 'curie']],
  ['luminous intensity', 'candela', ['lumen', 'lux', 'mole']],
  ['amount of substance', 'mole', ['kelvin', 'candela', 'gram']],
  ['temperature', 'kelvin', ['celsius', 'mole', 'joule']],
  ['electric current', 'ampere', ['coulomb', 'volt', 'ohm']],
  ['length', 'metre', ['gram', 'second', 'litre']],
  ['mass', 'kilogram', ['newton', 'gram', 'mole']],
  ['time', 'second', ['minute', 'hour', 'hertz']],
];
for (const [quantity, unit, wrong] of siUnits) {
  add('Measurements & Units', `What is the SI unit of ${quantity}?`, unit, wrong, `The SI unit of ${quantity} is the ${unit}.`);
}

for (const km of [2, 3, 4, 5, 7, 8, 9, 12, 15, 20]) {
  addNum('Measurements & Units', `Convert ${km} km to metres.`, km * 1000, [km * 100, km * 10, km * 10_000], `1 km = 1000 m, so ${km} km = ${km * 1000} m.`, 'm');
}
for (const g of [250, 500, 750, 1200, 1500, 2500, 4000, 5000]) {
  addNum('Measurements & Units', `Convert ${g} g to kilograms.`, g / 1000, [g * 1000, g / 100, g / 10], `1 kg = 1000 g, so ${g} g = ${fmt(g / 1000)} kg.`, 'kg');
}
for (const [mins] of [[5], [10], [12], [15], [20], [25], [30], [45], [60]].map((v) => [v[0]])) {
  addNum('Measurements & Units', `Convert ${mins} minutes to seconds.`, mins * 60, [mins * 6, mins * 100, mins * 360], `1 minute = 60 s, so ${mins} minutes = ${mins * 60} s.`, 's');
}
for (const speed of [18, 36, 54, 72, 90, 108, 126]) {
  addNum('Measurements & Units', `Express ${speed} km/h in metres per second.`, speed / 3.6, [speed * 3.6, speed / 60, speed * 10], `${speed} km/h = ${speed} × 1000/3600 = ${fmt(speed / 3.6)} m/s.`, 'm/s');
}
for (const [quantity, instrument, wrong] of [
  ['the thickness of a thin sheet', 'micrometer screw gauge', ['metre rule', 'measuring cylinder', 'beam balance']],
  ['the internal diameter of a test tube', 'vernier calipers', ['metre rule', 'beam balance', 'hygrometer']],
  ['atmospheric pressure', 'barometer', ['manometer', 'hydrometer', 'anemometer']],
  ['the relative density of a liquid', 'hydrometer', ['barometer', 'thermometer', 'calorimeter']],
  ['humidity of the air', 'hygrometer', ['barometer', 'anemometer', 'odometer']],
  ['wind speed', 'anemometer', ['barometer', 'hydrometer', 'spherometer']],
  ['electric current', 'ammeter', ['voltmeter', 'ohmmeter', 'galvanometer']],
  ['potential difference', 'voltmeter', ['ammeter', 'ohmmeter', 'rheostat']],
  ['resistance of a resistor', 'ohmmeter', ['ammeter', 'voltmeter', 'calorimeter']],
  ['the mass of a stone', 'beam balance', ['measuring cylinder', 'metre rule', 'barometer']],
  ['the volume of a liquid', 'measuring cylinder', ['beam balance', 'micrometer screw gauge', 'hygrometer']],
  ['temperature of a body', 'thermometer', ['barometer', 'anemometer', 'hydrometer']],
] as [string, string, string[]][]) {
  add('Measurements & Units', `Which instrument is most suitable for measuring ${quantity}?`, instrument, wrong, `A ${instrument} is used to measure ${quantity}.`);
}

for (const [prompt, correct, wrong, explanation] of [
  ['Which of these is a scalar quantity?', 'Speed', ['Velocity', 'Force', 'Acceleration'], 'Speed has magnitude only, so it is a scalar. Velocity, force and acceleration have direction.'],
  ['Which of these is a vector quantity?', 'Displacement', ['Distance', 'Mass', 'Time'], 'Displacement has both magnitude and direction, so it is a vector.'],
  ['Which of these is a fundamental quantity?', 'Mass', ['Force', 'Energy', 'Velocity'], 'Mass, length and time are fundamental. Force, energy and velocity are derived.'],
  ['Which of these is a derived quantity?', 'Pressure', ['Length', 'Time', 'Mass'], 'Pressure is obtained from force and area, so it is derived.'],
  ['The difference between the true value and the measured value of a quantity is called...', 'Error', ['Accuracy', 'Precision', 'Dimension'], 'Error = true value − measured value. Accuracy and precision describe how close measurements are.'],
  ['A zero error in an instrument is an example of...', 'Systematic error', ['Random error', 'Parallax error', 'Human error'], 'Zero error affects readings by a fixed amount in the same direction, so it is systematic.'],
  ['Errors that vary unpredictably from one reading to another are called...', 'Random errors', ['Systematic errors', 'Zero errors', 'Instrument errors'], 'Random errors arise from small chance variations and are reduced by taking many readings.'],
  ['The uncertainty caused by reading a scale at an angle is called...', 'Parallax error', ['Zero error', 'Systematic error', 'Calibration error'], 'Parallax error happens when the eye is not level with the scale mark being read.'],
  ['Which quantity has the same dimension as work?', 'Energy', ['Power', 'Force', 'Momentum'], 'Work and energy both have dimensions ML²T⁻² and are measured in joules.'],
] as [string, string, string[], string][]) {
  add('Measurements & Units', prompt, correct, wrong, explanation);
}

// ---------- Motion & Vectors ----------
let motionCount = 0;
for (let u = 0; u <= 12 && motionCount < 18; u += 1) {
  for (let a = 2; a <= 6 && motionCount < 18; a += 1) {
    const t = 2 + ((u + a) % 6);
    if (u === 0 && a === 2 && t === 5) continue;
    const v = u + a * t;
    addNum('Motion & Vectors', `A car starts with a velocity of ${u} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`, v, [u + a, a * t, v + a], `Using v = u + at, v = ${u} + ${a} × ${t} = ${v} m/s.`, 'm/s');
    motionCount += 1;
  }
}
let motion2Count = 0;
for (const u of [0, 2, 4, 6, 8, 10]) {
  for (const a of [2, 4, 6, 8]) {
    for (const t of [2, 3, 4, 5]) {
      if (motion2Count >= 18) break;
      if (u === 0 && a === 4 && t === 3) continue;
      if ((u + a + t) % 2 !== 0) continue;
      const s = u * t + 0.5 * a * t * t;
      addNum('Motion & Vectors', `A body starts with a velocity of ${u} m/s and moves with uniform acceleration of ${a} m/s² for ${t} s. Find the distance it covers.`, s, [u * t + a * t, 0.5 * a * t, s / 2, s + a, u * t], `Using s = ut + ½at², s = ${u}(${t}) + ½(${a})(${t})² = ${fmt(s)} m.`, 'm');
      motion2Count += 1;
    }
    if (motion2Count >= 18) break;
  }
  if (motion2Count >= 18) break;
}
for (const [u, v, a] of [[2, 10, 2], [3, 11, 2], [4, 12, 2], [5, 13, 2], [6, 14, 2], [0, 12, 2], [0, 16, 4], [4, 14, 3], [5, 15, 4], [2, 14, 4], [6, 18, 3], [0, 20, 5]]) {
  const s = (v * v - u * u) / (2 * a);
  addNum('Motion & Vectors', `A body accelerates uniformly from ${u} m/s to ${v} m/s at ${a} m/s². Find the distance covered.`, s, [s + 2, s / 2, s * 2, s - 2, (v - u) * a], `Using v² = u² + 2as, s = (v² − u²)/(2a) = (${v * v} − ${u * u})/${2 * a} = ${fmt(s)} m.`, 'm');
}
for (const u of [12, 16, 24, 28, 32, 36, 40]) {
  const h = (u * u) / 20;
  addNum('Motion & Vectors', `A stone is thrown vertically upward with a speed of ${u} m/s. What is the maximum height reached? (g = 10 m/s²)`, h, [h / 2, h * 2, u * 10], `At maximum height v = 0. Using v² = u² − 2gh, h = u²/(2g) = ${u * u}/20 = ${fmt(h)} m.`, 'm');
}
for (const u of [30, 40, 50, 60, 70, 80]) {
  addNum('Motion & Vectors', `A stone is thrown vertically upward with a speed of ${u} m/s. How long does it take to reach its highest point? (g = 10 m/s²)`, u / 10, [u / 20, u / 5, u / 100], `At the highest point v = 0. Using v = u − gt, t = u/g = ${u}/10 = ${fmt(u / 10)} s.`, 's');
}
for (const [d, t] of [[120, 2], [180, 3], [240, 4], [300, 5], [150, 2], [210, 3], [350, 5], [280, 4], [90, 1.5], [160, 2.5]]) {
  addNum('Motion & Vectors', `A car travels ${d} km in ${t} hours. What is its average speed?`, d / t, [d * t, d / (t + 1), d / t + 10], `Average speed = distance ÷ time = ${d}/${t} = ${fmt(d / t)} km/h.`, 'km/h');
}
for (const [n, t] of [[10, 20], [15, 30], [25, 50], [12, 24], [30, 60], [40, 80], [18, 36], [50, 100]]) {
  addNum('Motion & Vectors', `A pendulum completes ${n} oscillations in ${t} s. What is its frequency?`, n / t, [t / n, n * t, n / (2 * t)], `Frequency = number of oscillations ÷ time = ${n} ÷ ${t} = ${fmt(n / t)} Hz.`, 'Hz');
}
for (const [m, v] of [[2, 5], [3, 4], [4, 6], [5, 3], [6, 10], [8, 5], [10, 4], [12, 5], [0.5, 8], [2.5, 4]]) {
  addNum('Motion & Vectors', `What is the momentum of a ${m} kg body moving at ${v} m/s?`, m * v, [m + v, m * v * 2, (m * v) / 2], `Momentum = mass × velocity = ${m} × ${v} = ${fmt(m * v)} kg m/s.`, 'kg m/s');
}
for (const [m, v, t] of [[3, 6, 0.5], [4, 8, 0.4], [5, 10, 0.5], [2, 12, 0.5], [6, 6, 0.5], [8, 5, 0.8], [10, 4, 0.4], [4, 10, 0.5]] as [number, number, number][]) {
  if (m === 2 && v === 5 && t === 0.5) continue;
  const f = (m * v) / t;
  addNum('Motion & Vectors', `A body of mass ${m} kg moving at ${v} m/s is brought to rest in ${t} s. What is the average force acting on it?`, f, [m * v, f / 2, f * 2, f * t, f + m], `Impulse = change in momentum: F × ${t} = ${m} × ${v}, so F = ${m * v} ÷ ${t} = ${fmt(f)} N.`, 'N');
}
for (const [u, angleOk] of [[20, true], [30, true], [40, true], [50, true], [60, true]] as [number, boolean][]) {
  void angleOk;
  const range = (u * u) / 10;
  addNum('Motion & Vectors', `A projectile is launched at 45° with a speed of ${u} m/s. Find its horizontal range. (g = 10 m/s²)`, range, [range / 2, range * 2, u * 10], `R = u² sin 2θ / g. At 45°, sin 2θ = 1, so R = ${u * u}/10 = ${fmt(range)} m.`, 'm');
}
for (const [prompt, correct, wrong, explanation] of [
  ['On a velocity-time graph, the gradient of the line represents...', 'Acceleration', ['Displacement', 'Speed', 'Distance'], 'Gradient = change in velocity ÷ change in time = acceleration.'],
  ['On a distance-time graph, the gradient of the line represents...', 'Speed', ['Acceleration', 'Force', 'Momentum'], 'Gradient = change in distance ÷ change in time = speed.'],
  ['Newton\'s first law of motion is also known as the law of...', 'Inertia', ['Action and reaction', 'Momentum', 'Gravitation'], 'A body stays at rest or in uniform motion unless acted on by a resultant force. This property is inertia.'],
  ['Newton\'s third law states that...', 'For every action there is an equal and opposite reaction', ['A body stays at rest unless a force acts', 'Force equals mass times acceleration', 'Momentum is never conserved'], 'The third law says forces always occur in equal and opposite pairs acting on two different bodies.'],
  ['In simple harmonic motion, acceleration is maximum at the...', 'Extreme position', ['Equilibrium position', 'Midpoint', 'Point of zero displacement'], 'At the extreme position the displacement is maximum, so acceleration is maximum and velocity is zero.'],
  ['In simple harmonic motion, velocity is maximum at the...', 'Equilibrium position', ['Extreme position', 'Point of maximum acceleration', 'Turning point'], 'At equilibrium the displacement is zero, so the restoring force and acceleration are zero and speed is maximum.'],
  ['Which of these is a scalar?', 'Distance', ['Displacement', 'Velocity', 'Momentum'], 'Distance has magnitude only. Displacement, velocity and momentum are vectors.'],
  ['The area under a velocity-time graph represents...', 'Displacement', ['Acceleration', 'Force', 'Power'], 'Area = velocity × time = displacement.'],
  ['Uniform acceleration means that...', 'Velocity changes by equal amounts in equal time intervals', ['Velocity is constant', 'Speed is zero', 'Distance is constant'], 'Uniform acceleration means the rate of change of velocity is constant.'],
  ['The SI unit of momentum is...', 'kg m/s', ['kg m/s²', 'N s²', 'J/s'], 'Momentum = mass × velocity, so its unit is kg m/s (or N s).'],
] as [string, string, string[], string][]) {
  add('Motion & Vectors', prompt, correct, wrong, explanation);
}

// ---------- Gravitation & Circular Motion ----------
for (const [v, r] of [[12, 2], [16, 4], [20, 5], [15, 3], [24, 6], [18, 2], [30, 5], [14, 2], [21, 3], [28, 7]]) {
  if (v === 10 && r === 2) continue;
  const a = (v * v) / r;
  addNum('Gravitation & Circular Motion', `A body moves in a circle of radius ${r} m at a constant speed of ${v} m/s. What is its centripetal acceleration?`, a, [a / 2, v * r, a * 2], `Centripetal acceleration a = v²/r = ${v * v}/${r} = ${fmt(a)} m/s².`, 'm/s²');
}
for (const [m, v, r] of [[2, 6, 3], [3, 8, 4], [4, 10, 2], [5, 12, 3], [2, 10, 5], [6, 8, 4], [3, 12, 2], [8, 5, 2], [4, 6, 2]]) {
  const f = (m * v * v) / r;
  addNum('Gravitation & Circular Motion', `What is the centripetal force on a ${m} kg body moving in a circle of radius ${r} m at ${v} m/s?`, f, [f / 2, m * v * r, f * 2], `F = mv²/r = ${m} × ${v * v}/${r} = ${fmt(f)} N.`, 'N');
}
for (const [rpm, omega] of [[15, 'π/2 rad/s'], [30, 'π rad/s'], [45, '3π/2 rad/s'], [90, '3π rad/s'], [120, '4π rad/s'], [180, '6π rad/s'], [240, '8π rad/s'], [300, '10π rad/s'], [360, '12π rad/s'], [600, '20π rad/s']] as [number, string][]) {
  add('Gravitation & Circular Motion', `A wheel rotates at ${rpm} revolutions per minute. What is its angular velocity?`, omega, ['π rad/s', '2π rad/s', '4π rad/s', '8π rad/s', '10π rad/s', '12π rad/s'].filter((v) => v !== omega), `${rpm} rev/min = ${rpm / 60} rev/s. Each revolution is 2π rad, so ω = 2π × ${fmt(rpm / 60)} = ${omega}.`);
}
for (const n of [2, 3, 4, 5]) {
  const correct = `1/${n * n}`;
  add('Gravitation & Circular Motion', `If the distance between two masses is increased to ${n} times its original value, the gravitational force between them becomes...`, `${correct} of the original force`, ['1/2 of the original force', '1/4 of the original force', '1/16 of the original force', '1/9 of the original force'].filter((v) => !v.startsWith(correct)), `F is inversely proportional to r². Increasing r by a factor of ${n} divides F by ${n}² = ${n * n}, so the new force is ${correct} of the original.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['The universal gravitational constant G has the value...', '6.67 × 10⁻¹¹ N m² kg⁻²', ['9.8 m/s²', '6.67 × 10⁻¹¹ N m kg⁻¹', '3.0 × 10⁸ m/s'], 'G = 6.67 × 10⁻¹¹ N m² kg⁻² in SI units.'],
  ['The acceleration due to gravity at the earth\'s surface is approximately...', '9.8 m/s²', ['1.6 m/s²', '6.67 × 10⁻¹¹ m/s²', '98 m/s²'], 'Near the earth\'s surface g ≈ 9.8 m/s².'],
  ['The time period of a geostationary satellite is...', '24 hours', ['12 hours', '1 hour', '365 days'], 'A geostationary satellite revolves with the earth, so its period is 24 hours.'],
  ['The escape velocity from the earth\'s surface is about...', '11.2 km/s', ['7.9 km/s', '112 km/s', '1.1 km/s'], 'The minimum speed needed to escape the earth\'s gravity without further propulsion is about 11.2 km/s.'],
  ['An astronaut in an orbiting spacecraft feels weightless because...', 'the astronaut and the spacecraft are both in free fall around the earth', ['there is no gravity in space', 'the spacecraft is outside the earth\'s gravitational field', 'the astronaut has no mass in orbit'], 'Gravity still acts on both, but they fall together, so there is no normal reaction force.'],
  ['The centripetal force for a car rounding a bend on a level road is provided by...', 'friction between the tyres and the road', ['the weight of the car', 'the normal reaction alone', 'air resistance'], 'Friction between the tyres and the road acts towards the centre of the bend.'],
  ['A body moving in a circle at constant speed has...', 'changing velocity and acceleration towards the centre', ['constant velocity', 'zero acceleration', 'acceleration along the tangent'], 'Direction changes continuously, so velocity changes. The acceleration is directed towards the centre.'],
  ['The acceleration due to gravity above the earth\'s surface...', 'decreases as altitude increases', ['increases as altitude increases', 'remains the same at all heights', 'becomes zero at a small height'], 'Since g = GM/(R + h)², g decreases as height h increases.'],
  ['If the distance between two masses is doubled, the gravitational force becomes...', 'One quarter of the original force', ['Half of the original force', 'Twice the original force', 'Four times the original force'], 'F ∝ 1/r², so doubling r divides the force by 4.'],
  ['The gravitational force between two masses is proportional to...', 'the product of the masses', ['the sum of the masses', 'the square of the distance', 'the difference of the masses'], 'Newton\'s law: F = Gm₁m₂/r², so F is proportional to m₁m₂.'],
] as [string, string, string[], string][]) {
  add('Gravitation & Circular Motion', prompt, correct, wrong, explanation);
}

// ---------- Forces, Equilibrium & Machines ----------
for (const [f, d] of [[8, 0.5], [12, 0.4], [15, 0.6], [20, 0.3], [25, 0.4], [30, 0.5], [16, 0.25], [18, 0.5], [24, 0.2], [35, 0.4], [40, 0.5], [14, 0.3]]) {
  const m = f * d;
  addNum('Forces, Equilibrium & Machines', `A force of ${f} N acts on a spanner at a perpendicular distance of ${d} m from a nut. What is the moment of the force?`, m, [f + d, f / d, m * 2], `Moment = force × perpendicular distance = ${f} × ${d} = ${fmt(m)} N m.`, 'N m');
}
for (const [f1, d1, d2] of [[10, 0.6, 0.3], [12, 0.5, 0.2], [15, 0.4, 0.3], [20, 0.6, 0.4], [25, 0.4, 0.2], [30, 0.3, 0.5], [18, 0.5, 0.3], [24, 0.2, 0.4], [16, 0.6, 0.2], [40, 0.25, 0.5]]) {
  if (f1 === 20 && d1 === 0.4 && d2 === 0.2) continue;
  const f2 = (f1 * d1) / d2;
  addNum('Forces, Equilibrium & Machines', `A uniform beam is pivoted at its centre. A ${f1} N load is placed ${d1} m from the pivot on one side. What load placed ${d2} m from the pivot on the other side balances it?`, f2, [f1 * d1, f2 / 2, f1 + d1 + d2], `By the principle of moments, ${f1} × ${d1} = F × ${d2}, so F = ${fmt(f2)} N.`, 'N');
}
for (const [ma, vr] of [[3, 4], [3, 5], [2, 5], [5, 8], [2, 4], [4, 6], [3, 6], [5, 10]]) {
  const eff = (ma / vr) * 100;
  addNum('Forces, Equilibrium & Machines', `A machine has mechanical advantage ${ma} and velocity ratio ${vr}. What is its efficiency?`, eff, [eff / 2, eff + 10, (vr / ma) * 100], `Efficiency = (mechanical advantage ÷ velocity ratio) × 100 = (${ma} ÷ ${vr}) × 100 = ${fmt(eff)}%.`, '%');
}
for (const [n] of [[6], [5], [3], [2], [8], [10]].map((v) => [v[0]])) {
  addNum('Forces, Equilibrium & Machines', `A block and tackle has ${n} rope sections supporting the movable block. What is its velocity ratio?`, n, [n / 2, n * 2, n + 1], `For a block and tackle, velocity ratio = number of rope sections supporting the movable block = ${n}.`);
}
for (const [tool, leverClass] of [['a nutcracker', 'Second class'], ['a bottle opener', 'Second class'], ['a pair of tongs', 'Third class'], ['a fishing rod', 'Third class'], ['a pair of tweezers', 'Third class'], ['a wheelbarrow', 'Second class'], ['a see-saw', 'First class'], ['a pair of scissors', 'First class'], ['a crowbar', 'First class'], ['a beam balance', 'First class']] as [string, string][]) {
  add('Forces, Equilibrium & Machines', `${tool} is an example of which class of lever?`, leverClass, ['First class', 'Second class', 'Third class', 'Fourth class'].filter((v) => v !== leverClass), `In ${tool}, the lever is arranged as a ${leverClass.toLowerCase()} lever.`);
}
for (const [a, b, r] of [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]) {
  addNum('Forces, Equilibrium & Machines', `Two forces of ${a} N and ${b} N act at right angles to each other. Find the magnitude of their resultant.`, r, [a + b, r + 1, r - 1], `For perpendicular forces, R = √(${a}² + ${b}²) = √(${a * a} + ${b * b}) = ${r} N.`, 'N');
}
for (const [prompt, correct, wrong, explanation] of [
  ['A rigid body is in equilibrium when...', 'the sum of the forces is zero and the sum of the moments about any point is zero', ['only the sum of the forces is zero', 'only the sum of the moments is zero', 'all the forces act in the same direction'], 'For complete equilibrium both the resultant force and the resultant moment must be zero.'],
  ['A body is most stable when its centre of gravity is...', 'low and its base is wide', ['high and its base is narrow', 'high and its base is wide', 'low and its base is narrow'], 'A low centre of gravity and a wide base make a body difficult to topple.'],
  ['The moment of a couple is equal to...', 'force × distance between the two forces', ['force ÷ distance', 'force + distance', 'force × time'], 'Moment of a couple = one force × perpendicular distance between the two equal and opposite forces.'],
  ['Lami\'s theorem applies to...', 'three coplanar concurrent forces in equilibrium', ['two parallel forces only', 'forces acting on a couple only', 'a body moving with constant acceleration'], 'Lami\'s theorem relates three coplanar forces acting at a point in equilibrium to the sines of the angles between them.'],
  ['Which class of lever has the effort between the fulcrum and the load?', 'Third class', ['First class', 'Second class', 'Zero class'], 'In a third class lever the effort is applied between the fulcrum and the load, as in tongs.'],
  ['The velocity ratio of a pulley system with four rope sections is...', '4', ['2', '8', '1'], 'For a block and tackle, velocity ratio = number of rope sections supporting the movable block = 4.'],
] as [string, string, string[], string][]) {
  add('Forces, Equilibrium & Machines', prompt, correct, wrong, explanation);
}

// ---------- Work, Energy & Power ----------
for (const [f, d] of [[12, 4], [15, 6], [25, 4], [30, 6], [18, 5], [24, 8], [35, 3], [40, 7], [22, 9], [16, 12], [10, 15], [45, 4], [50, 6], [28, 5], [36, 5]]) {
  if (f === 20 && d === 5) continue;
  addNum('Work, Energy & Power', `A force of ${f} N moves a box through ${d} m in the direction of the force. Calculate the work done.`, f * d, [f + d, f * d * 2, f * d / 2], `Work = force × distance = ${f} × ${d} = ${f * d} J.`, 'J');
}
for (const [m, v] of [[1, 10], [3, 8], [4, 6], [2, 8], [5, 4], [6, 5], [4, 10], [2, 12], [8, 5], [10, 6], [3, 10], [5, 8], [1.5, 4], [0.5, 20]]) {
  if (m === 2 && v === 10) continue;
  const ke = 0.5 * m * v * v;
  addNum('Work, Energy & Power', `Calculate the kinetic energy of a ${m} kg body moving at ${v} m/s.`, ke, [m * v, ke / 2, ke * 2], `Kinetic energy = ½mv² = ½ × ${m} × ${v}² = ${fmt(ke)} J.`, 'J');
}
for (const [m, h] of [[2, 5], [3, 6], [4, 8], [6, 5], [10, 3], [2, 12], [5, 6], [8, 4], [12, 5], [3, 10], [7, 4], [1.5, 8], [4, 10], [9, 5]]) {
  if (m === 5 && h === 4) continue;
  const pe = m * 10 * h;
  addNum('Work, Energy & Power', `What is the potential energy of a ${m} kg body raised to a height of ${h} m? (g = 10 m/s²)`, pe, [m * h * 5, pe * 2, pe / 2], `Potential energy = mgh = ${m} × 10 × ${h} = ${fmt(pe)} J.`, 'J');
}
for (const [w, t] of [[400, 2], [900, 3], [1200, 4], [750, 5], [1500, 5], [300, 2], [1800, 6], [960, 4], [2400, 8], [500, 2]]) {
  if (w === 600 && t === 3) continue;
  addNum('Work, Energy & Power', `A machine does ${w} J of work in ${t} s. What is its power?`, w / t, [w * t, w / (t + 1), (w / t) * 2], `Power = work ÷ time = ${w} ÷ ${t} = ${fmt(w / t)} W.`, 'W');
}
for (const [f, v] of [[300, 10], [400, 15], [600, 10], [250, 20], [100, 20], [350, 30], [800, 15], [120, 25], [750, 20]]) {
  if (f === 500 && v === 20) continue;
  addNum('Work, Energy & Power', `A car moves at a steady speed of ${v} m/s against a resistive force of ${f} N. What power does the engine develop?`, f * v, [f + v, f * v / 2, f * v * 2], `Power = force × velocity = ${f} × ${v} = ${fmt(f * v)} W.`, 'W');
}
for (const [input, output] of [[600, 450], [800, 640], [1000, 850], [400, 320], [250, 200], [1200, 900], [500, 350], [900, 720]]) {
  const eff = (output / input) * 100;
  addNum('Work, Energy & Power', `A machine receives ${input} J of energy and gives out ${fmt(output)} J of useful work. What is its efficiency?`, eff, [eff / 2, eff + 10, (input / output) * 100], `Efficiency = (useful output ÷ total input) × 100 = (${output} ÷ ${input}) × 100 = ${fmt(eff)}%.`, '%');
}
for (const h of [5, 20, 45, 80, 125]) {
  const v = Math.sqrt(2 * 10 * h);
  addNum('Work, Energy & Power', `A body falls freely from a height of ${h} m. Find its speed just before it hits the ground. (g = 10 m/s²)`, v, [v / 2, v * 2, h * 10], `Loss in potential energy = gain in kinetic energy: mgh = ½mv², so v = √(2gh) = √(${2 * 10 * h}) = ${fmt(v)} m/s.`, 'm/s');
}
for (const [prompt, correct, wrong, explanation] of [
  ['A worker carries a load horizontally while applying an upward force. What is the work done by the upward force?', '0 J', ['500 J', '50 J', '10 J'], 'The upward force is perpendicular to the horizontal displacement, so the work done is zero.'],
  ['As a body falls freely from rest, which energy conversion takes place?', 'Potential energy to kinetic energy', ['Kinetic energy to potential energy', 'Chemical energy to heat energy', 'Heat energy to electrical energy'], 'As the body falls, it loses height (potential energy) and gains speed (kinetic energy).'],
  ['Which of these energy sources is renewable?', 'Wind', ['Coal', 'Crude oil', 'Natural gas'], 'Wind is constantly replaced by nature, so it is renewable. Coal, crude oil and natural gas are fossil fuels.'],
  ['The area under a force-distance graph represents...', 'Work done', ['Power developed', 'Acceleration', 'Momentum'], 'Work = force × distance, so the area under a force-distance graph is the work done.'],
  ['The unit of power is the...', 'watt', ['joule', 'newton', 'pascal'], 'Power is work done per second, measured in watts (J/s).'],
  ['The principle of conservation of energy states that energy...', 'cannot be created or destroyed, only changed from one form to another', ['can be created by machines', 'is always lost in every process', 'increases when work is done'], 'Energy may change form, but the total energy in an isolated system stays constant.'],
  ['A machine has efficiency 100% only when...', 'there are no energy losses such as friction', ['it has a velocity ratio of 1', 'it is made of metal', 'it moves very fast'], 'Real machines lose energy to friction and heat, so 100% efficiency is ideal only.'],
] as [string, string, string[], string][]) {
  add('Work, Energy & Power', prompt, correct, wrong, explanation);
}

// ---------- Friction & Elasticity ----------
for (const [f, n] of [[12, 40], [15, 50], [18, 60], [24, 80], [10, 25], [20, 50], [21, 70], [30, 90], [14, 35], [16, 50], [25, 100], [36, 120]]) {
  const mu = f / n;
  addNum('Friction & Elasticity', `A block of weight ${n} N needs a horizontal force of ${f} N just to start moving. What is the coefficient of limiting friction?`, mu, [mu * 2, f * n, mu + 0.1], `μ = limiting friction ÷ normal reaction = ${f} ÷ ${n} = ${fmt(mu)}.`);
}
for (const [f, eCm] of [[10, 2], [15, 3], [20, 4], [25, 5], [30, 5], [12, 4], [40, 8], [50, 10], [18, 6], [24, 8], [35, 7], [45, 9]]) {
  if (f === 10 && eCm === 2) continue;
  const k = f / (eCm / 100);
  addNum('Friction & Elasticity', `A spring extends by ${eCm} cm when a load of ${f} N hangs on it. What is the spring constant?`, k, [k * 100, f / eCm, k / 2], `e = ${eCm} cm = ${fmt(eCm / 100)} m. k = F ÷ e = ${f} ÷ ${fmt(eCm / 100)} = ${fmt(k)} N/m.`, 'N/m');
}
for (const [k, eCm] of [[100, 2], [200, 3], [150, 4], [250, 2], [300, 5], [120, 5], [80, 10], [400, 3], [220, 4], [160, 6]]) {
  if (k === 200 && eCm === 5) continue;
  const f = (k * eCm) / 100;
  addNum('Friction & Elasticity', `A spring of force constant ${k} N/m is stretched by ${fmt(eCm / 100)} m. What force is needed?`, f, [k * eCm, f * 2, k / (eCm / 100)], `F = ke = ${k} × ${fmt(eCm / 100)} = ${fmt(f)} N.`, 'N');
}
for (const [f, aMicro] of [[100, 2], [200, 4], [150, 5], [300, 6], [50, 2], [400, 8], [250, 5], [500, 10]]) {
  const stress = f / (aMicro * 1e-6);
  const stressText = `${fmt(stress / 1e7)} × 10⁷ Pa`;
  add('Friction & Elasticity', `A wire of cross-sectional area ${aMicro} × 10⁻⁶ m² is stretched by a force of ${f} N. What is the tensile stress?`, stressText, [`${fmt(stress / 1e6)} × 10⁶ Pa`, `${fmt(stress / 1e8)} × 10⁸ Pa`, `${fmt(f * aMicro)} Pa`], `Stress = force ÷ area = ${f} ÷ (${aMicro} × 10⁻⁶) = ${stressText}.`);
}
for (const [eCm, lM] of [[0.2, 2], [0.4, 4], [0.5, 5], [0.3, 3], [1.2, 6], [0.8, 8], [0.6, 4], [0.9, 3]]) {
  const strain = (eCm / 100) / lM;
  const strainText = fmt(strain, 4);
  const strainWrongs = [strain * 100, strain / 100, strain * 2, strain / 2, strain * 10].map((v) => fmt(v, 4)).filter((v) => v !== strainText);
  add('Friction & Elasticity', `A wire of length ${lM} m extends by ${eCm} cm under a load. Find the tensile strain.`, strainText, strainWrongs, `Strain = extension ÷ original length = ${fmt(eCm / 100, 4)} ÷ ${lM} = ${strainText}.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which statement about friction is correct?', 'Dynamic friction is usually slightly less than limiting static friction', ['Dynamic friction is always greater than limiting static friction', 'Static friction acts only when a body is already moving', 'Friction always helps motion'], 'Once a body starts to slide, the friction is usually slightly less than the maximum static friction.'],
  ['Which of these is a disadvantage of friction?', 'It causes wear of moving machine parts', ['It enables us to walk on the ground', 'It allows vehicle brakes to work', 'It lets us hold a pencil to write'], 'Friction between moving parts generates heat and wears the surfaces away.'],
  ['Which method is used to reduce friction between the moving parts of a machine?', 'Using ball bearings', ['Increasing the roughness of the surfaces', 'Pressing the surfaces harder together', 'Using sand between the surfaces'], 'Ball bearings replace sliding friction with much smaller rolling friction.'],
  ['The viscosity of a liquid generally...', 'decreases as temperature increases', ['increases as temperature increases', 'does not depend on temperature', 'becomes zero at low temperature'], 'When a liquid is heated, its molecules move faster and slip past each other more easily.'],
  ['A falling object reaches terminal velocity when...', 'the upward forces of upthrust and viscous drag balance its weight', ['its weight becomes zero', 'the viscous drag becomes zero', 'its acceleration is maximum'], 'At terminal velocity the resultant force is zero, so the object falls with constant speed.'],
  ['Stokes\' law states that the viscous drag on a small sphere is directly proportional to...', 'radius, velocity and coefficient of viscosity', ['the radius only', 'the velocity only', 'the mass of the sphere only'], 'F = 6πηrv, so the drag depends on viscosity η, radius r and velocity v.'],
  ['Young\'s modulus of a material is defined as...', 'stress ÷ strain', ['strain ÷ stress', 'force × extension', 'load ÷ area only'], 'Young\'s modulus = tensile stress ÷ tensile strain within the elastic limit.'],
  ['The elastic limit of a wire is the point beyond which...', 'the wire does not return to its original length when the load is removed', ['the wire breaks immediately', 'the extension is no longer proportional to the load', 'the wire becomes thinner'], 'Beyond the elastic limit, the wire undergoes permanent (plastic) deformation.'],
] as [string, string, string[], string][]) {
  add('Friction & Elasticity', prompt, correct, wrong, explanation);
}

// ---------- Pressure & Fluids ----------
for (const [f, a] of [[50, 0.02], [60, 0.03], [80, 0.04], [120, 0.03], [150, 0.05], [200, 0.04], [300, 0.06], [40, 0.01], [90, 0.02], [240, 0.08], [75, 0.025], [180, 0.09]]) {
  if (f === 100 && a === 0.02) continue;
  const p = f / a;
  addNum('Pressure & Fluids', `A force of ${f} N acts on an area of ${a} m². What is the pressure?`, p, [f * a, p / 2, p * 2], `Pressure = force ÷ area = ${f} ÷ ${a} = ${fmt(p)} Pa.`, 'Pa');
}
for (const h of [2, 3, 4, 6, 8, 10, 12, 15]) {
  const p = 1000 * 10 * h;
  addNum('Pressure & Fluids', `What is the pressure due to a column of water ${h} m deep? (density of water = 1000 kg/m³, g = 10 m/s²)`, p, [p / 2, p * 2, 1000 * h], `P = ρgh = 1000 × 10 × ${h} = ${p} Pa.`, 'Pa');
}
for (const h of [5, 10, 15, 20]) {
  const p = 800 * 10 * h;
  addNum('Pressure & Fluids', `What is the pressure due to a column of oil ${h} m deep? (density of oil = 800 kg/m³, g = 10 m/s²)`, p, [p / 2, p * 2, 800 * h], `P = ρgh = 800 × 10 × ${h} = ${p} Pa.`, 'Pa');
}
for (const v of [0.001, 0.003, 0.004, 0.005, 0.006, 0.008, 0.01]) {
  const up = 1000 * v * 10;
  const volText = v.toFixed(3);
  addNum('Pressure & Fluids', `A body displaces ${volText} m³ of water. What is the upthrust on it? (density of water = 1000 kg/m³, g = 10 m/s²)`, up, [up / 2, up * 2, 1000 * v], `Upthrust = ρVg = 1000 × ${volText} × 10 = ${fmt(up)} N.`, 'N');
}
for (const [f1, a1, a2] of [[50, 0.01, 0.5], [80, 0.02, 0.4], [120, 0.03, 0.6], [200, 0.04, 0.8], [60, 0.015, 0.45], [150, 0.05, 1], [40, 0.02, 0.2], [250, 0.05, 0.5]]) {
  const f2 = (f1 * a2) / a1;
  addNum('Pressure & Fluids', `In a hydraulic press, a force of ${f1} N is applied to a piston of area ${a1} m². What force is produced on a piston of area ${a2} m²?`, f2, [f1 * a2, f2 / 2, f1 + a2], `By Pascal\'s principle, F₁/A₁ = F₂/A₂, so F₂ = ${f1} × ${a2}/${a1} = ${fmt(f2)} N.`, 'N');
}
for (const [prompt, correct, wrong, explanation] of [
  ['A sharp knife cuts easily because...', 'the small area of the edge produces a large pressure', ['the large area of the edge produces a small pressure', 'the knife has no weight', 'friction on the knife is zero'], 'For the same force, a smaller area gives a much larger pressure.'],
  ['Atmospheric pressure at sea level is approximately...', '1.0 × 10⁵ Pa', ['1.0 × 10² Pa', '1.0 × 10⁹ Pa', '10 Pa'], 'Standard atmospheric pressure is about 101,325 Pa, or 1.0 × 10⁵ Pa.'],
  ['Which instrument is used to measure atmospheric pressure?', 'Barometer', ['Manometer', 'Hydrometer', 'Calorimeter'], 'A barometer measures atmospheric pressure, usually using a column of mercury.'],
  ['A body floats in a liquid when...', 'its weight is equal to the upthrust', ['its weight is greater than the upthrust', 'its density is greater than the liquid\'s density', 'there is no upthrust on it'], 'For a floating body, weight = upthrust = weight of the liquid displaced.'],
  ['The relative density of a substance is...', 'the ratio of its density to the density of water', ['the mass of the substance in kilograms', 'the weight of the substance in newtons', 'the volume of water it displaces'], 'Relative density compares the density of a substance with the density of water, so it has no unit.'],
  ['Which instrument is used to measure the relative density of a liquid?', 'Hydrometer', ['Barometer', 'Thermometer', 'Hygrometer'], 'A hydrometer floats at different depths in liquids of different densities.'],
  ['A barometer can be used as an altimeter because atmospheric pressure...', 'decreases as altitude increases', ['increases as altitude increases', 'is the same at all heights', 'depends only on temperature'], 'The pressure of the air falls with height, so a barometer can be calibrated to read altitude.'],
  ['A body suspended in a liquid displaces a volume of liquid. The upthrust on the body equals...', 'the weight of the liquid displaced', ['the mass of the body', 'the volume of the body', 'the weight of the body'], 'Archimedes\' principle: upthrust = weight of the fluid displaced.'],
] as [string, string, string[], string][]) {
  add('Pressure & Fluids', prompt, correct, wrong, explanation);
}

// ---------- Heat & Thermodynamics ----------
for (const [celsius, kelvin] of [[0, 273], [10, 283], [20, 293], [25, 298], [30, 303], [37, 310], [40, 313], [50, 323], [60, 333], [80, 353], [100, 373], [-10, 263], [-20, 253], [-40, 233]]) {
  addNum('Heat & Thermodynamics', `Convert ${celsius} °C to the Kelvin scale.`, kelvin, [celsius + 100, kelvin + 10, 273 - celsius], `Kelvin = Celsius + 273, so ${celsius} + 273 = ${kelvin} K.`, 'K');
}
for (const [kelvin, celsius] of [[300, 27], [310, 37], [320, 47], [350, 77], [373, 100], [263, -10], [253, -20], [290, 17]]) {
  addNum('Heat & Thermodynamics', `Convert ${kelvin} K to degrees Celsius.`, celsius, [kelvin + 273, kelvin - 300, 273 - kelvin], `Celsius = Kelvin − 273, so ${kelvin} − 273 = ${celsius} °C.`, '°C');
}
for (const [m, d] of [[0.5, 10], [1, 20], [2, 30], [3, 20], [5, 10], [1.5, 40], [2.5, 20], [4, 25], [0.8, 50], [2, 50], [3, 40], [5, 20]]) {
  const q = m * 4200 * d;
  addNum('Heat & Thermodynamics', `Calculate the heat energy needed to raise the temperature of ${fmt(m)} kg of water by ${d} °C. (Specific heat capacity of water = 4200 J kg⁻¹ K⁻¹)`, q, [q / 2, q * 2, m * 1000 * d], `Q = mcΔθ = ${fmt(m)} × 4200 × ${d} = ${q.toLocaleString('en-NG')} J.`, 'J');
}
for (const [m, d, c, name] of [[2, 20, 900, 'aluminium'], [3, 10, 900, 'aluminium'], [2, 30, 450, 'iron'], [4, 20, 450, 'iron'], [1, 50, 400, 'copper'], [2, 40, 400, 'copper'], [3, 15, 2000, 'oil'], [2, 25, 2000, 'oil']] as [number, number, number, string][]) {
  const q = m * c * d;
  addNum('Heat & Thermodynamics', `Calculate the heat needed to raise the temperature of ${m} kg of ${name} by ${d} °C. (Specific heat capacity of ${name} = ${c} J kg⁻¹ K⁻¹)`, q, [q / 2, q * 2, m * d], `Q = mcΔθ = ${m} × ${c} × ${d} = ${q.toLocaleString('en-NG')} J.`, 'J');
}
for (const m of [0.5, 1, 2, 3]) {
  const q = m * 2.26e6;
  addNum('Heat & Thermodynamics', `Calculate the heat needed to vaporise ${fmt(m)} kg of water at its boiling point. (Specific latent heat of vaporisation = 2.26 × 10⁶ J/kg)`, q, [q / 2, q * 2, m * 4200], `Q = mL = ${fmt(m)} × 2.26 × 10⁶ = ${q.toLocaleString('en-NG')} J.`, 'J');
}
for (const m of [0.5, 1, 2]) {
  const q = m * 3.34e5;
  addNum('Heat & Thermodynamics', `Calculate the heat needed to melt ${fmt(m)} kg of ice at 0 °C. (Specific latent heat of fusion of ice = 3.34 × 10⁵ J/kg)`, q, [q / 2, q * 2, m * 4200], `Q = mL = ${fmt(m)} × 3.34 × 10⁵ = ${q.toLocaleString('en-NG')} J.`, 'J');
}
for (const [q, d] of [[4200, 10], [8400, 20], [12600, 30], [21000, 50], [16800, 40], [25200, 30], [3360, 8], [6300, 15]]) {
  addNum('Heat & Thermodynamics', `A body absorbs ${q} J of heat and its temperature rises by ${d} °C. Find its heat capacity.`, q / d, [q * d, q / d / 2, (q / d) * 2], `Heat capacity C = Q ÷ Δθ = ${q} ÷ ${d} = ${fmt(q / d)} J/°C.`, 'J/°C');
}
for (const [alphaText, alpha, len, d] of [['1.2 × 10⁻⁵', 1.2e-5, 1, 100], ['1.2 × 10⁻⁵', 1.2e-5, 2, 50], ['2.4 × 10⁻⁵', 2.4e-5, 1, 100], ['1.7 × 10⁻⁵', 1.7e-5, 2, 100], ['2.0 × 10⁻⁵', 2e-5, 1, 200], ['1.2 × 10⁻⁵', 1.2e-5, 3, 100]] as [string, number, number, number][]) {
  const dl = alpha * len * d;
  const text = `${fmt(dl * 1000)} × 10⁻³ m`;
  add('Heat & Thermodynamics', `A metal rod of length ${len} m is heated through ${d} °C. If the linear expansivity is ${alphaText} °C⁻¹, find the increase in length.`, text, [`${fmt(dl * 100)} × 10⁻² m`, `${fmt(dl * 10)} × 10⁻¹ m`, `${fmt(dl * 10000)} × 10⁻⁴ m`], `ΔL = αLΔθ = ${alphaText} × ${len} × ${d} = ${text}.`);
}
for (const [p1, v1, p2] of [[100, 2, 200], [200, 3, 100], [150, 4, 300], [120, 5, 200], [80, 6, 240], [250, 2, 100], [100, 8, 400], [60, 10, 300]]) {
  const v2 = (p1 * v1) / p2;
  addNum('Heat & Thermodynamics', `A gas occupies ${v1} dm³ at a pressure of ${p1} kPa. Find its volume at ${p2} kPa if the temperature is constant.`, v2, [p1 * v1, v2 / 2, v2 * 2], `Boyle\'s law: P₁V₁ = P₂V₂, so V₂ = (${p1} × ${v1}) ÷ ${p2} = ${fmt(v2)} dm³.`, 'dm³');
}
for (const [v1, t1, t2] of [[3, 300, 400], [4, 300, 450], [2, 200, 300], [5, 250, 300], [6, 300, 350], [8, 200, 400], [3, 150, 250]]) {
  const v2 = (v1 * t2) / t1;
  addNum('Heat & Thermodynamics', `A gas occupies ${v1} dm³ at ${t1} K. Find its volume at ${t2} K if the pressure is constant.`, v2, [v1 * t1 / t2, v2 / 2, v2 * 2], `Charles\' law: V₁/T₁ = V₂/T₂, so V₂ = ${v1} × ${t2}/${t1} = ${fmt(v2)} dm³.`, 'dm³');
}
for (const [prompt, correct, wrong, explanation] of [
  ['Heat is best described as...', 'energy in transit because of a temperature difference', ['a measure of how hot a body is', 'the total kinetic energy of a body only', 'a substance that flows from hot to cold bodies'], 'Heat is energy transferred from a hotter body to a cooler body due to a temperature difference.'],
  ['The SI unit of temperature is...', 'kelvin', ['celsius', 'joule', 'calorie'], 'Kelvin is the SI base unit of temperature.'],
  ['Which method of heat transfer does not require a medium?', 'Radiation', ['Conduction', 'Convection', 'Diffusion'], 'Radiation transfers heat by electromagnetic waves and can travel through a vacuum.'],
  ['A vacuum flask reduces heat loss mainly by...', 'preventing conduction, convection and radiation', ['increasing the temperature of the contents', 'increasing evaporation', 'blocking only conduction'], 'The double walls, vacuum and shiny surfaces reduce conduction, convection and radiation.'],
  ['During melting, the temperature of a solid...', 'remains constant while heat is absorbed', ['rises steadily', 'falls steadily', 'rises then falls'], 'The heat absorbed is used to change state (latent heat), so temperature stays constant.'],
  ['The first law of thermodynamics is a statement of...', 'conservation of energy', ['conservation of mass', 'Boyle\'s law', 'the law of inertia'], 'Energy added as heat equals the increase in internal energy plus the work done by the system.'],
  ['In a gas, pressure is caused by...', 'collisions of gas molecules with the walls of the container', ['the weight of the gas molecules', 'gravity pulling the gas down', 'magnetic forces between molecules'], 'Gas molecules move randomly and collide with the container walls, producing pressure.'],
  ['Which quantity is measured in joules per kilogram?', 'Specific latent heat', ['Heat capacity', 'Specific heat capacity', 'Temperature'], 'Specific latent heat is energy per unit mass, measured in J/kg.'],
] as [string, string, string[], string][]) {
  add('Heat & Thermodynamics', prompt, correct, wrong, explanation);
}

// ---------- Waves & Sound ----------
for (const [f, lambda] of [[2, 5], [4, 3], [5, 4], [10, 2], [20, 0.5], [50, 0.2], [100, 0.3], [25, 4], [8, 12], [6, 15], [15, 2], [40, 0.5], [200, 0.15], [12, 2.5], [250, 0.4], [500, 0.68], [80, 0.25], [30, 1.5]]) {
  const v = f * lambda;
  addNum('Waves & Sound', `A wave has a frequency of ${f} Hz and a wavelength of ${fmt(lambda)} m. Find its speed.`, v, [f / lambda, f + lambda, v * 2], `Speed = frequency × wavelength = ${f} × ${fmt(lambda)} = ${fmt(v)} m/s.`, 'm/s');
}
for (const [f, v] of [[2, 10], [5, 20], [10, 30], [4, 16], [8, 24], [25, 100], [50, 150], [20, 80], [15, 45], [12, 60]]) {
  const lambda = v / f;
  addNum('Waves & Sound', `A wave of frequency ${f} Hz travels at ${v} m/s. Find its wavelength.`, lambda, [v * f, lambda * 2, lambda / 2], `Wavelength = speed ÷ frequency = ${v} ÷ ${f} = ${fmt(lambda)} m.`, 'm');
}
for (const [f] of [[2], [4], [5], [10], [20], [50], [100], [0.5]] as [number][]) {
  addNum('Waves & Sound', `A wave has a frequency of ${f} Hz. What is its period?`, 1 / f, [f, 1 / (2 * f), 2 / f], `Period T = 1/f = 1/${f} = ${fmt(1 / f)} s.`, 's');
}
for (const [t, v] of [[0.4, 340], [0.6, 340], [1.0, 340], [1.2, 340], [2.0, 340], [0.8, 340], [1.6, 340], [3.0, 340], [0.4, 330], [0.6, 330], [1.0, 330], [1.5, 330]]) {
  const d = (v * t) / 2;
  addNum('Waves & Sound', `A person claps and hears an echo after ${fmt(t)} s. If the speed of sound is ${v} m/s, how far is the wall?`, d, [v * t, d / 2, d * 2], `Distance to the wall = speed × time ÷ 2 = ${v} × ${fmt(t)} ÷ 2 = ${fmt(d)} m.`, 'm');
}
for (const [f] of [[680], [170], [340], [850], [1360], [510], [1700]] as [number][]) {
  const lambda = 340 / f;
  addNum('Waves & Sound', `The speed of sound in air is 340 m/s. Find the wavelength of a sound of frequency ${f} Hz.`, lambda, [340 * f, lambda * 2, lambda / 2], `Wavelength = speed ÷ frequency = 340 ÷ ${f} = ${fmt(lambda)} m.`, 'm');
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which of these is a longitudinal wave?', 'Sound wave', ['Light wave', 'Water wave on a surface', 'Radio wave'], 'In a sound wave the particles vibrate along the direction of travel, so it is longitudinal.'],
  ['Which of these is a transverse wave?', 'Light wave', ['Sound wave', 'Compression wave in air', 'Ultrasonic wave in air'], 'In a transverse wave the particles vibrate at right angles to the direction of travel.'],
  ['The loudness of a sound depends on its...', 'amplitude', ['frequency', 'wavelength', 'speed'], 'Greater amplitude means more energy, so the sound is louder.'],
  ['The pitch of a sound depends on its...', 'frequency', ['amplitude', 'speed', 'wavelength'], 'A higher frequency gives a higher pitch.'],
  ['The quality or timbre of a sound depends on its...', 'harmonics (overtones)', ['frequency only', 'amplitude only', 'speed'], 'Different instruments produce different mixtures of harmonics, giving each a distinct timbre.'],
  ['An echo is produced by...', 'reflection of sound', ['refraction of sound', 'diffraction of sound', 'absorption of sound'], 'Sound reflects from a hard surface and returns to the listener as an echo.'],
  ['The distance between two consecutive crests of a wave is the...', 'wavelength', ['amplitude', 'period', 'frequency'], 'Wavelength is the distance between two successive crests or troughs.'],
  ['Sound cannot travel through...', 'a vacuum', ['water', 'steel', 'air'], 'Sound needs a material medium; it cannot travel through a vacuum.'],
  ['The Doppler effect is the change in...', 'observed frequency due to relative motion', ['amplitude due to temperature', 'speed of light in a vacuum', 'wavelength due to a vacuum'], 'The Doppler effect is the apparent change in frequency when the source and observer move relative to each other.'],
  ['A node in a stationary wave is a point of...', 'zero displacement', ['maximum displacement', 'maximum pressure', 'maximum amplitude'], 'At a node the two waves always cancel, so displacement is zero.'],
] as [string, string, string[], string][]) {
  add('Waves & Sound', prompt, correct, wrong, explanation);
}

// ---------- Light & Optics ----------
for (const [n, v] of [[1.5, 2e8], [2, 1.5e8], [1.2, 2.5e8], [1.25, 2.4e8], [3, 1e8], [1.6, 1.875e8], [2.5, 1.2e8]] as [number, number][]) {
  const speedText = `${fmt(v / 1e8)} × 10⁸ m/s`;
  add('Light & Optics', `The speed of light in air is 3 × 10⁸ m/s. If the refractive index of a medium is ${n}, find the speed of light in the medium.`, speedText, [`${fmt(3 * n)} × 10⁸ m/s`, `${fmt(v / 2e8)} × 10⁸ m/s`, `${fmt(3 / (n * 10))} × 10⁸ m/s`], `v = c/n = 3 × 10⁸ ÷ ${n} = ${speedText}.`);
}
for (const [u, v] of [[10, 10], [12, 12], [20, 20], [30, 30], [10, 15], [15, 10], [12, 6], [6, 12], [20, 30], [30, 20], [12, 4], [4, 12], [8, 8], [15, 30]]) {
  const f = (u * v) / (u + v);
  addNum('Light & Optics', `An object is placed ${u} cm from a converging lens and its image is formed ${v} cm from the lens. Find the focal length of the lens.`, f, [f * 2, f / 2, u + v], `Using 1/f = 1/u + 1/v, f = uv/(u + v) = ${u * v}/(${u + v}) = ${fmt(f)} cm.`, 'cm');
}
for (const [u, v] of [[5, 10], [10, 20], [15, 30], [20, 40], [10, 15], [12, 18], [8, 24], [25, 50], [6, 18]]) {
  const m = v / u;
  addNum('Light & Optics', `An object is placed ${u} cm from a lens and its image is formed at ${v} cm from the lens. Find the linear magnification.`, m, [u / v, m * 2, u + v], `Magnification m = v/u = ${v}/${u} = ${fmt(m)}.`);
}
for (const f of [5, 10, 20, 25, 40, 50, 12.5]) {
  const power = 100 / f;
  addNum('Light & Optics', `Find the power of a lens of focal length ${fmt(f)} cm.`, power, [f / 100, power * 2, 100 * f], `Power P = 1/f (in metres) = 100/f(cm) = 100/${fmt(f)} = ${fmt(power)} D.`, 'D');
}
for (const [nText, c, sinText] of [['2', 30, '1/2'], ['√2', 45, '1/√2'], ['1.5', 41.8, '0.667']] as [string, number, string][]) {
  add('Light & Optics', `If the refractive index of a medium is ${nText}, what is the critical angle for total internal reflection from the medium to air?`, `${c}°`, ['45°', '60°', '30°', '90°', '41.8°'].filter((v) => v !== `${c}°`), `sin C = 1/n. For n = ${nText}, sin C ≈ ${sinText}, so C = ${c}°.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['The angle of incidence is equal to the angle of reflection. This is the law of...', 'reflection', ['refraction', 'diffraction', 'polarisation'], 'The law of reflection states that angle of incidence equals angle of reflection.'],
  ['The bending of light as it passes from one medium to another is called...', 'refraction', ['reflection', 'diffraction', 'dispersion'], 'Refraction is the change in direction of light due to a change in speed between media.'],
  ['The splitting of white light into its component colours is called...', 'dispersion', ['refraction', 'reflection', 'diffraction'], 'Different colours have different refractive indices, so they bend by different amounts and separate.'],
  ['Total internal reflection can occur when light travels from...', 'a denser medium to a optically less dense medium', ['a less dense medium to a denser medium', 'a vacuum into glass', 'air into water'], 'Total internal reflection requires light to travel from a denser medium towards a less dense medium at an angle above the critical angle.'],
  ['A real image formed by a converging lens is...', 'inverted and can be projected on a screen', ['always upright and virtual', 'invisible', 'formed behind the lens only'], 'A real image is formed when rays actually meet after passing through the lens; it is inverted and can be projected.'],
  ['A person who cannot see distant objects clearly has...', 'short sight (myopia)', ['long sight (hyperopia)', 'colour blindness', 'astigmatism'], 'Short sight is corrected with a diverging (concave) lens.'],
  ['The image formed by a plane mirror is...', 'virtual, upright and laterally inverted', ['real and inverted', 'real and upright', 'virtual and upside down'], 'A plane mirror forms a virtual, upright image of the same size, laterally inverted.'],
  ['The unit of power of a lens is the...', 'dioptre', ['watt', 'joule', 'candela'], 'Lens power is measured in dioptres (D), where P = 1/f in metres.'],
] as [string, string, string[], string][]) {
  add('Light & Optics', prompt, correct, wrong, explanation);
}

// ---------- Electrostatics & Capacitors ----------
for (const [q1, q2, r, f] of [[2, 2, 0.2, 0.9], [3, 2, 0.3, 0.6], [2, 4, 0.2, 1.8], [3, 3, 0.3, 0.9], [4, 2, 0.4, 0.45], [5, 2, 0.3, 1.0], [2, 3, 0.1, 5.4], [4, 3, 0.2, 2.7], [1, 4, 0.2, 0.9], [3, 4, 0.4, 0.675]] as [number, number, number, number][]) {
  const fText = fmt(f);
  add('Electrostatics & Capacitors', `Two point charges of ${q1} μC and ${q2} μC are placed ${r} m apart in air. Find the electrostatic force between them. (k = 9 × 10⁹ N m² C⁻²)`, `${fText} N`, [`${fmt(f * 2)} N`, `${fmt(f / 2)} N`, `${fmt(f * 10)} N`, `${fmt(f / 10)} N`], `F = kq₁q₂/r² = 9 × 10⁹ × (${q1} × 10⁻⁶)(${q2} × 10⁻⁶) ÷ ${r}² = ${fText} N.`);
}
for (const [q, v] of [[20, 10], [30, 15], [40, 20], [50, 25], [60, 30], [15, 5], [25, 10], [12, 6], [45, 9], [80, 40]]) {
  const c = q / v;
  addNum('Electrostatics & Capacitors', `A capacitor stores a charge of ${q} μC when the potential difference across it is ${v} V. Find its capacitance.`, c, [q * v, c / 2, c * 2], `C = Q/V = ${q} μC ÷ ${v} V = ${fmt(c)} μF.`, 'μF');
}
for (const [q, v] of [[20, 10], [30, 15], [40, 20], [50, 25], [60, 30], [15, 5], [25, 10], [12, 6], [45, 9], [80, 40]]) {
  void q;
  const c = q / v;
  const e = 0.5 * c * v * v;
  addNum('Electrostatics & Capacitors', `Find the energy stored in a ${fmt(c)} μF capacitor charged to ${v} V.`, e, [e / 2, e * 2, c * v], `Energy = ½CV² = ½ × ${fmt(c)} × ${v}² = ${fmt(e)} μJ.`, 'μJ');
}
for (const [v, d] of [[100, 2], [200, 4], [150, 3], [300, 5], [250, 2], [400, 8], [120, 6], [180, 3]]) {
  const e = v / (d / 1000);
  addNum('Electrostatics & Capacitors', `The potential difference between two parallel plates ${d} mm apart is ${v} V. Find the electric field strength between the plates.`, e, [v * d, e / 10, e * 10], `E = V/d = ${v} ÷ ${fmt(d / 1000)} = ${e.toLocaleString('en-NG')} V/m.`, 'V/m');
}
for (const [q, f] of [[2, 0.01], [3, 0.015], [4, 0.02], [5, 0.025], [6, 0.03], [2, 0.02], [3, 0.03]]) {
  const e = f / (q * 1e-6);
  const eText = `${fmt(e / 1e3)} × 10³ N/C`;
  add('Electrostatics & Capacitors', `A charge of ${q} μC experiences a force of ${f} N in an electric field. Find the electric field strength.`, eText, [`${fmt(e / 1e4)} × 10⁴ N/C`, `${fmt(e / 1e2)} × 10² N/C`, `${fmt(f * q)} × 10⁶ N/C`], `E = F/q = ${f} ÷ (${q} × 10⁻⁶) = ${eText}.`);
}
for (const [c1, c2] of [[2, 3], [3, 6], [4, 12], [6, 3], [10, 10], [20, 5], [30, 60], [4, 4], [5, 5], [8, 8], [2, 6], [6, 6]]) {
  addNum('Electrostatics & Capacitors', `Two capacitors of ${c1} μF and ${c2} μF are connected in parallel. Find the effective capacitance.`, c1 + c2, [c1 * c2, (c1 * c2) / (c1 + c2), Math.abs(c1 - c2)], `For capacitors in parallel, C = C₁ + C₂ = ${c1} + ${c2} = ${c1 + c2} μF.`, 'μF');
  const series = (c1 * c2) / (c1 + c2);
  addNum('Electrostatics & Capacitors', `Two capacitors of ${c1} μF and ${c2} μF are connected in series. Find the effective capacitance.`, series, [c1 + c2, c1 * c2, series * 2], `For capacitors in series, 1/C = 1/C₁ + 1/C₂, so C = C₁C₂/(C₁ + C₂) = ${c1 * c2}/${c1 + c2} = ${fmt(series)} μF.`, 'μF');
}
for (const [prompt, correct, wrong, explanation] of [
  ['Electric charge is measured in...', 'coulombs', ['volts', 'amperes', 'ohms'], 'The SI unit of electric charge is the coulomb (C).'],
  ['Like charges...', 'repel each other', ['attract each other', 'have no effect on each other', 'always cancel out'], 'Like charges repel while opposite charges attract.'],
  ['The electric field inside a hollow charged conductor in equilibrium is...', 'zero', ['maximum', 'uniform and non-zero', 'infinite'], 'Charge resides on the outer surface and the field inside the hollow conductor is zero.'],
  ['Capacitance is defined as...', 'charge stored per unit potential difference', ['energy stored per unit charge', 'force per unit charge', 'current per unit voltage'], 'C = Q/V, so capacitance is charge per unit potential difference.'],
  ['The dielectric material between capacitor plates serves to...', 'increase the capacitance', ['decrease the capacitance', 'stop the capacitor from charging', 'convert charge to current'], 'A dielectric reduces the electric field for the same charge, increasing capacitance.'],
  ['Which unit is equivalent to a farad?', 'coulomb per volt', ['volt per coulomb', 'joule per coulomb', 'ampere per second'], 'C = Q/V, so farad = coulomb/volt.'],
] as [string, string, string[], string][]) {
  add('Electrostatics & Capacitors', prompt, correct, wrong, explanation);
}

// ---------- Current Electricity & Cells ----------
for (const [i, r] of [[0.5, 4], [1, 5], [2, 3], [3, 4], [4, 2], [5, 6], [2, 10], [1.5, 8], [0.5, 12], [4, 5], [3, 10], [2.5, 4], [6, 3], [1, 20]]) {
  addNum('Current Electricity & Cells', `A current of ${fmt(i)} A flows through a resistor of ${r} Ω. Find the potential difference across the resistor.`, i * r, [i + r, i / r, i * r * 2], `V = IR = ${fmt(i)} × ${r} = ${fmt(i * r)} V.`, 'V');
}
for (const [v, i] of [[12, 2], [24, 3], [6, 1.5], [15, 5], [9, 3], [20, 4], [36, 6], [18, 2], [10, 2], [30, 5]]) {
  addNum('Current Electricity & Cells', `A potential difference of ${v} V is applied across a device and a current of ${fmt(i)} A flows through it. Find the power consumed.`, v * i, [v + i, (v * i) / 2, v / i], `P = VI = ${v} × ${fmt(i)} = ${fmt(v * i)} W.`, 'W');
}
for (const [i, r] of [[2, 5], [3, 4], [4, 3], [5, 2], [2, 10], [0.5, 8], [6, 2], [1.5, 10], [4, 5], [3, 6]]) {
  addNum('Current Electricity & Cells', `Calculate the power dissipated in a ${r} Ω resistor carrying a current of ${fmt(i)} A.`, i * i * r, [i * r, i * i * r * 2, i * r * r], `P = I²R = ${fmt(i)}² × ${r} = ${fmt(i * i * r)} W.`, 'W');
}
for (const [v, r] of [[12, 4], [24, 8], [6, 3], [15, 5], [20, 10], [9, 3], [36, 6], [10, 5], [18, 9], [30, 15]]) {
  addNum('Current Electricity & Cells', `A ${v} V supply is connected across a ${r} Ω resistor. Find the power dissipated in the resistor.`, (v * v) / r, [v * r, (v * v) / r / 2, ((v * v) / r) * 2], `P = V²/R = ${v}² ÷ ${r} = ${fmt((v * v) / r)} W.`, 'W');
}
for (const [r1, r2] of [[2, 3], [4, 5], [6, 4], [10, 15], [8, 12], [5, 7], [12, 18], [3, 9], [14, 6], [20, 30]]) {
  addNum('Current Electricity & Cells', `Two resistors of ${r1} Ω and ${r2} Ω are connected in series. Find their effective resistance.`, r1 + r2, [r1 * r2, (r1 * r2) / (r1 + r2), Math.abs(r1 - r2)], `For resistors in series, R = R₁ + R₂ = ${r1} + ${r2} = ${r1 + r2} Ω.`, 'Ω');
}
for (const [r1, r2] of [[2, 2], [4, 4], [6, 6], [2, 6], [3, 6], [4, 12], [10, 10], [20, 5], [30, 60], [8, 8], [5, 20]]) {
  const rp = (r1 * r2) / (r1 + r2);
  addNum('Current Electricity & Cells', `Two resistors of ${r1} Ω and ${r2} Ω are connected in parallel. Find their effective resistance.`, rp, [r1 + r2, r1 * r2, rp * 2], `For resistors in parallel, R = R₁R₂/(R₁ + R₂) = ${r1 * r2}/${r1 + r2} = ${fmt(rp)} Ω.`, 'Ω');
}
for (const [i, t] of [[2, 5], [3, 4], [4, 10], [5, 2], [0.5, 20], [1.5, 4], [6, 5], [2, 15], [0.2, 30]]) {
  addNum('Current Electricity & Cells', `A current of ${fmt(i)} A flows for ${t} s. Find the quantity of charge that passes.`, i * t, [i + t, i / t, i * t * 2], `Q = It = ${fmt(i)} × ${t} = ${fmt(i * t)} C.`, 'C');
}
for (const [emf, ir, i] of [[12, 1, 2], [15, 2, 3], [24, 3, 4], [20, 2, 5], [12, 0.5, 4], [9, 1.5, 2], [18, 1, 5], [10, 0.5, 6], [6, 1, 4]]) {
  const terminal = emf - ir * i;
  addNum('Current Electricity & Cells', `A cell of emf ${emf} V and internal resistance ${fmt(ir)} Ω supplies a current of ${i} A. Find its terminal potential difference.`, terminal, [emf + ir * i, ir * i, emf / i], `V = E − Ir = ${emf} − (${fmt(ir)} × ${i}) = ${fmt(terminal)} V.`, 'V');
}
for (const [v, i, t] of [[12, 2, 5], [24, 3, 4], [6, 1.5, 10], [15, 5, 2], [20, 4, 5], [9, 3, 10], [36, 6, 2], [10, 2, 30]]) {
  const energy = v * i * t;
  addNum('Current Electricity & Cells', `An electric appliance operates at ${v} V and draws a current of ${fmt(i)} A for ${t} s. Find the electrical energy consumed.`, energy, [v * i, energy / 2, v * i + t], `Energy = VIt = ${v} × ${fmt(i)} × ${t} = ${fmt(energy)} J.`, 'J');
}
for (const [prompt, correct, wrong, explanation] of [
  ['In a series circuit, the current is...', 'the same through every component', ['different through each component', 'zero in each component', 'largest in the largest resistor'], 'In a series circuit there is only one path, so the current is the same everywhere.'],
  ['In a parallel circuit, the potential difference across each branch is...', 'the same', ['different', 'zero', 'always the sum of the branch voltages'], 'All branches in parallel are connected across the same two nodes, so the voltage is the same.'],
  ['An ammeter is connected in...', 'series with the circuit', ['parallel with the circuit', 'series with the voltmeter', 'parallel with the resistor only'], 'An ammeter has very low resistance and is placed in series to measure current.'],
  ['A voltmeter is connected in...', 'parallel with the component', ['series with the circuit', 'series with the ammeter', 'series with the battery only'], 'A voltmeter has very high resistance and is placed in parallel to measure potential difference.'],
  ['The resistance of a metallic conductor increases when its...', 'length increases', ['cross-sectional area increases', 'temperature decreases', 'thickness increases'], 'Resistance is directly proportional to length and inversely proportional to cross-sectional area.'],
  ['Which of these materials is the best conductor of electricity?', 'Copper', ['Rubber', 'Glass', 'Dry wood'], 'Copper is a metal with free electrons that move easily, so it conducts well.'],
  ['A diode conducts electricity...', 'in one direction only', ['in both directions equally', 'only when heated', 'only in alternating current'], 'A diode has low resistance in forward bias and very high resistance in reverse bias.'],
  ['The unit of electrical resistance is the...', 'ohm', ['volt', 'ampere', 'coulomb'], 'Resistance is measured in ohms (Ω), where Ω = V/A.'],
] as [string, string, string[], string][]) {
  add('Current Electricity & Cells', prompt, correct, wrong, explanation);
}

// ---------- Magnetism & Electromagnetic Induction ----------
for (const [b, a] of [[0.2, 2], [0.5, 4], [0.4, 5], [0.8, 3], [1.2, 2], [0.6, 6], [0.3, 10], [1.5, 4], [0.25, 8], [0.5, 0.6], [0.9, 3], [0.15, 20]]) {
  const flux = b * a;
  addNum('Magnetism & Electromagnetic Induction', `A magnetic field of flux density ${fmt(b)} T passes perpendicularly through an area of ${fmt(a)} m². Find the magnetic flux through the area.`, flux, [flux * 2, flux / 2, b + a], `Flux Φ = BA = ${fmt(b)} × ${fmt(a)} = ${fmt(flux)} Wb.`, 'Wb');
}
for (const [n, flux, t] of [[10, 0.2, 2], [20, 0.5, 4], [50, 0.1, 2], [100, 0.2, 5], [10, 0.4, 2], [25, 0.8, 4], [40, 0.3, 6], [60, 0.1, 3]]) {
  const emf = (n * flux) / t;
  addNum('Magnetism & Electromagnetic Induction', `A coil of ${n} turns experiences a change of magnetic flux of ${fmt(flux)} Wb in ${t} s. Find the induced emf.`, emf, [emf / 2, emf * 2, n * flux + t], `E = NΔΦ/Δt = ${n} × ${fmt(flux)} ÷ ${t} = ${fmt(emf)} V.`, 'V');
}
for (const [np, ns, vp] of [[100, 200, 120], [200, 100, 240], [50, 100, 60], [100, 50, 220], [400, 100, 240], [100, 500, 12], [250, 1000, 60], [200, 800, 50]]) {
  const vs = (vp * ns) / np;
  addNum('Magnetism & Electromagnetic Induction', `A transformer has ${np} turns in its primary coil and ${ns} turns in its secondary coil. If the primary voltage is ${vp} V, find the secondary voltage.`, vs, [vs / 2, vs * 2, vp], `Vs/Vp = Ns/Np, so Vs = ${vp} × ${ns}/${np} = ${fmt(vs)} V.`, 'V');
}
for (const [b, i, l] of [[0.5, 2, 0.4], [0.8, 3, 0.5], [1.2, 4, 0.2], [0.4, 5, 0.6], [0.6, 4, 0.5], [1.5, 2, 0.8], [0.5, 6, 0.5], [0.25, 4, 2], [0.3, 5, 1]]) {
  const f = b * i * l;
  addNum('Magnetism & Electromagnetic Induction', `A straight conductor of length ${fmt(l)} m carries a current of ${i} A in a magnetic field of flux density ${fmt(b)} T. The conductor is perpendicular to the field. Find the force on it.`, f, [f / 2, f * 2, b + i + l], `F = BIL = ${fmt(b)} × ${i} × ${fmt(l)} = ${fmt(f)} N.`, 'N');
}
for (const [prompt, correct, wrong, explanation] of [
  ['Lenz\'s law relates the induced current to the...', 'direction that opposes the change producing it', ['magnitude of the magnetic field only', 'resistance of the coil only', 'frequency of the alternating current'], 'Lenz\'s law says the induced emf acts in a direction that opposes the change in flux that caused it.'],
  ['Fleming\'s right-hand rule gives the direction of...', 'induced current', ['magnetic force on a current', 'magnetic field around a wire', 'electric current in a cell'], 'Fleming\'s right-hand rule is used for induced current in a moving conductor.'],
  ['Fleming\'s left-hand rule gives the direction of...', 'force on a current-carrying conductor', ['induced current', 'magnetic flux', 'emf in a transformer'], 'Fleming\'s left-hand rule gives the direction of the motor force on a conductor carrying current in a magnetic field.'],
  ['A step-up transformer increases...', 'voltage and decreases current', ['voltage and increases current', 'power output', 'frequency'], 'A step-up transformer increases voltage; by energy conservation the secondary current is smaller.'],
  ['The core of a transformer is laminated to reduce...', 'eddy current losses', ['hysteresis only', 'magnetic flux', 'the turns ratio'], 'Laminations break up eddy currents and reduce energy loss as heat.'],
  ['An electromagnet is made by...', 'passing current through a coil wound around a soft iron core', ['passing current through a glass rod', 'heating a steel bar strongly', 'placing a magnet in water'], 'A coil carrying current around a soft iron core becomes strongly magnetised while current flows.'],
  ['Magnetic field lines...', 'run from north to south outside a magnet', ['run from south to north outside a magnet', 'cross each other', 'begin and end in mid-air'], 'Outside a magnet, field lines go from the north pole to the south pole and do not cross.'],
  ['Electromagnetic induction occurs when...', 'there is a change in magnetic flux linked with a conductor', ['a steady current flows in a wire', 'a magnet is stationary near a coil', 'a conductor has zero resistance'], 'A changing flux through a circuit induces an emf in it.'],
] as [string, string, string[], string][]) {
  add('Magnetism & Electromagnetic Induction', prompt, correct, wrong, explanation);
}

// ---------- Modern Physics & Electronics ----------
for (const [h, t] of [[2, 4], [3, 6], [4, 8], [5, 10], [8, 16], [10, 20], [12, 24], [8, 24], [4, 12], [6, 12], [5, 20], [2, 10]]) {
  if (h === 6 && t === 24) continue;
  const n = t / h;
  const fraction = `1/${2 ** n}`;
  add('Modern Physics & Electronics', `A radioactive element has a half-life of ${h} hours. What fraction of the original sample remains after ${t} hours?`, fraction, ['1/4', '1/8', '1/16', '1/32', '1/2'].filter((v) => v !== fraction), `${t} hours is ${t} ÷ ${h} = ${n} half-lives, so the fraction remaining is (½)${sup(n)} = ${fraction}.`);
}
for (const [m, h, t] of [[16, 2, 4], [32, 3, 9], [64, 4, 8], [80, 5, 10], [120, 6, 12], [48, 3, 12], [100, 2, 10]]) {
  const n = t / h;
  const remaining = m / 2 ** n;
  addNum('Modern Physics & Electronics', `A radioactive sample of mass ${m} g has a half-life of ${h} hours. What mass remains after ${t} hours?`, remaining, [remaining * 2, remaining / 2, m / n], `After ${n} half-lives, mass = ${m} ÷ 2${sup(n)} = ${fmt(remaining)} g.`, 'g');
}
for (const [f, e] of [[5e14, 3.3e-19], [1e15, 6.6e-19], [2e15, 1.32e-18], [3e15, 1.98e-18], [4e15, 2.64e-18], [5e15, 3.3e-18], [1e14, 6.6e-20], [2.5e15, 1.65e-18]] as [number, number][]) {
  const fText = f >= 1e15 ? `${f / 1e15} × 10¹⁵` : f >= 1e14 ? `${f / 1e14} × 10¹⁴` : `${f}`;
  const eText = `${fmt(e / 10 ** Math.floor(Math.log10(e)))} × 10${sup(Math.floor(Math.log10(e)))} J`;
  add('Modern Physics & Electronics', `Find the energy of a photon of frequency ${fText} Hz. (h = 6.6 × 10⁻³⁴ J s)`, eText, [`${fmt(e * 2 / 10 ** Math.floor(Math.log10(e)))} × 10${sup(Math.floor(Math.log10(e)))} J`, `${fmt(e / 2 / 10 ** Math.floor(Math.log10(e)))} × 10${sup(Math.floor(Math.log10(e)))} J`, `${fmt(f / 1e14)} × 10⁻¹⁹ J`], `E = hf = 6.6 × 10⁻³⁴ × ${fText} = ${eText}.`);
}
for (const [dm, e] of [[0.001, 9e13], [0.002, 1.8e14], [0.003, 2.7e14], [0.005, 4.5e14], [0.01, 9e14], [0.004, 3.6e14]]) {
  const coeff = e / 10 ** Math.floor(Math.log10(e));
  const exp = Math.floor(Math.log10(e));
  const eText = `${fmt(coeff)} × 10${sup(exp)} J`;
  add('Modern Physics & Electronics', `Calculate the energy released when a mass of ${dm.toFixed(3)} kg is completely converted into energy. (c = 3 × 10⁸ m/s)`, eText, [`${fmt(coeff * 2)} × 10${sup(exp)} J`, `${fmt(coeff / 2)} × 10${sup(exp)} J`, `${fmt(coeff)} × 10${sup(exp - 1)} J`], `E = mc² = ${dm.toFixed(3)} × (3 × 10⁸)² = ${eText}.`);
}
for (const [name, z, a] of [['carbon-14', 6, 14], ['sodium-23', 11, 23], ['chlorine-35', 17, 35], ['uranium-235', 92, 235], ['oxygen-16', 8, 16], ['nitrogen-14', 7, 14], ['hydrogen-1', 1, 1], ['helium-4', 2, 4], ['aluminium-27', 13, 27], ['calcium-40', 20, 40], ['iron-56', 26, 56], ['copper-63', 29, 63], ['silver-108', 47, 108], ['iodine-131', 53, 131], ['radon-222', 86, 222]] as [string, number, number][]) {
  addNum('Modern Physics & Electronics', `How many neutrons are in an atom of ${name}?`, a - z, [z, a, a + z], `${name} has mass number ${a} and atomic number ${z}. Neutrons = ${a} − ${z} = ${a - z}.`);
  addNum('Modern Physics & Electronics', `How many protons are in an atom of ${name}?`, z, [a - z, a, z + 2], `${name} has atomic number ${z}, so it has ${z} protons.`);
}
for (const [prompt, correct, wrong, explanation] of [
  ['Which radioactive radiation consists of positively charged particles?', 'Alpha radiation', ['Beta radiation', 'Gamma radiation', 'X-rays'], 'Alpha particles are helium nuclei with two protons and two neutrons, so they carry a positive charge.'],
  ['The energy of the sun is produced mainly by...', 'nuclear fusion of hydrogen nuclei', ['chemical burning of coal', 'nuclear fission of uranium', 'combustion of hydrogen gas in oxygen'], 'In the sun, light nuclei of hydrogen fuse to form helium at very high temperature and release large amounts of energy.'],
  ['The mass defect of a nucleus is converted into...', 'the binding energy of the nucleus', ['protons only', 'heat lost to space only', 'radiant energy of light'], 'The missing mass (mass defect) is equivalent to the binding energy that holds the nucleons together, ΔE = Δmc².'],
  ['The de Broglie wavelength of a moving particle is given by...', 'h ÷ p, where h is Planck\'s constant and p is momentum', ['h × p', 'p ÷ h', 'h ÷ c'], 'De Broglie proposed λ = h/p. Electron diffraction experiments confirmed the wave nature of particles.'],
  ['Which statement about an n-type semiconductor is correct?', 'It is made by doping silicon with a pentavalent element such as phosphorus', ['It is made by doping silicon with a trivalent element such as boron', 'Its majority charge carriers are holes', 'It has no free charge carriers'], 'A pentavalent donor atom such as phosphorus adds an extra electron to the silicon lattice, so electrons are the majority carriers.'],
  ['A diode is used in a circuit for...', 'rectification', ['amplification', 'storing charge', 'increasing frequency'], 'A diode conducts in one direction only, so it converts alternating current into direct current.'],
  ['Which material has the largest energy band gap?', 'An insulator', ['A conductor', 'A semiconductor', 'A metal alloy'], 'Insulators have a wide band gap, so electrons cannot easily cross it. Conductors have overlapping or very small gaps.'],
  ['The uncertainty principle states that it is impossible to determine both the...', 'position and momentum of a particle with unlimited accuracy at the same time', ['mass and charge of an electron at the same time', 'wavelength and frequency of a wave at the same time', 'energy and charge of a photon at the same time'], 'Heisenberg showed that the more accurately position is known, the less accurately momentum can be known.'],
  ['Gamma radiation is...', 'electromagnetic radiation with no charge', ['a stream of electrons', 'a stream of helium nuclei', 'a stream of protons'], 'Gamma rays are high-energy electromagnetic waves with no charge and no mass.'],
  ['Beta particles are...', 'fast-moving electrons', ['helium nuclei', 'protons', 'electromagnetic waves'], 'Beta radiation consists of high-speed electrons emitted from the nucleus when a neutron changes into a proton.'],
  ['Isotopes of an element have...', 'the same number of protons but different numbers of neutrons', ['the same number of neutrons but different protons', 'different numbers of electrons in every case', 'the same mass number always'], 'Isotopes have the same atomic number but different mass numbers because their neutron counts differ.'],
  ['Nuclear fission is the...', 'splitting of a heavy nucleus into lighter nuclei', ['joining of light nuclei into a heavier nucleus', 'loss of electrons from an atom', 'emission of light by an atom'], 'Fission splits a heavy nucleus such as uranium-235 and releases energy and neutrons.'],
  ['A transistor is often used as...', 'an amplifier or a switch', ['a rectifier only', 'a capacitor', 'a transformer'], 'Transistors can amplify small signals or act as electronic switches.'],
  ['The photoelectric effect occurs when...', 'light of suitable frequency ejects electrons from a metal surface', ['a metal is heated in air', 'two metals are joined', 'a magnet moves near a wire'], 'Photoelectrons are emitted only when the incident light has frequency above the threshold frequency.'],
] as [string, string, string[], string][]) {
  add('Modern Physics & Electronics', prompt, correct, wrong, explanation);
}

const rewordedPrompts: Record<string, string> = {
  'What is the dimension of force?': 'Which expression gives the dimension of force?',
  'What is the SI unit of force?': 'Which unit is the SI unit of force?',
  'Which of these is a vector quantity?': 'Which quantity listed below is a vector?',
  'Which of these is a derived quantity?': 'Which quantity listed below is a derived quantity?',
  'On a velocity-time graph, the gradient of the line represents...': 'The gradient of a velocity-time graph gives...',
  'An astronaut in an orbiting spacecraft feels weightless because...': 'Why does an astronaut in an orbiting spacecraft feel weightless?',
  'a wheelbarrow is an example of which class of lever?': 'What class of lever is a wheelbarrow?',
  'A rigid body is in equilibrium when...': 'For a rigid body in equilibrium, which condition holds?',
  'A body is most stable when its centre of gravity is...': 'For maximum stability, a body should have its centre of gravity...',
  'Which class of lever has the effort between the fulcrum and the load?': 'Which lever class places the effort between the fulcrum and the load?',
  'As a body falls freely from rest, which energy conversion takes place?': 'When a body falls freely from rest, which energy change occurs?',
  'Which of these energy sources is renewable?': 'Which energy source from this list is renewable?',
  'The area under a force-distance graph represents...': 'The area under a force-distance graph gives...',
  'Which statement about friction is correct?': 'Which of these statements about friction is true?',
  'Which of these is a disadvantage of friction?': 'Which of these is a drawback of friction?',
  'Which method is used to reduce friction between the moving parts of a machine?': 'Which method is used to reduce friction between moving machine parts?',
  'The viscosity of a liquid generally...': 'The viscosity of a liquid usually...',
  'A falling object reaches terminal velocity when...': 'A falling object attains terminal velocity when...',
  'The elastic limit of a wire is the point beyond which...': 'Beyond the elastic limit of a wire, the wire...',
  'A sharp knife cuts easily because...': 'Why does a sharp knife cut easily?',
  'Atmospheric pressure at sea level is approximately...': 'Standard atmospheric pressure at sea level is about...',
  'Which instrument is used to measure atmospheric pressure?': 'Which instrument measures atmospheric pressure?',
  'A body floats in a liquid when...': 'A body will float in a liquid if...',
  'The relative density of a substance is...': 'Relative density of a substance is defined as...',
  'Which instrument is used to measure the relative density of a liquid?': 'Which instrument measures the relative density of a liquid?',
  'A barometer can be used as an altimeter because atmospheric pressure...': 'A barometer can serve as an altimeter because atmospheric pressure...',
  'Heat is best described as...': 'Heat is best defined as...',
  'Which of these is a longitudinal wave?': 'Which of these waves is longitudinal?',
  'The image formed by a plane mirror is...': 'The image produced by a plane mirror is...',
  'Capacitance is defined as...': 'Capacitance is given by...',
  'An electromagnet is made by...': 'An electromagnet is produced by...',
  'Which radioactive radiation consists of positively charged particles?': 'Which radioactive radiation is made of positively charged particles?',
  'The energy of the sun is produced mainly by...': 'The sun produces its energy mainly by...',
  'The mass defect of a nucleus is converted into...': 'In nuclear reactions, the mass defect is converted into...',
  'The de Broglie wavelength of a moving particle is given by...': 'The de Broglie wavelength of a moving particle equals...',
  'Which statement about an n-type semiconductor is correct?': 'Which statement is true for an n-type semiconductor?',
  'A diode is used in a circuit for...': 'In a circuit, a diode is used for...',
  'Which material has the largest energy band gap?': 'Which material has the widest energy band gap?',
  'The uncertainty principle states that it is impossible to determine both the...': 'The uncertainty principle says it is impossible to know both the...',
  'The photoelectric effect occurs when...': 'The photoelectric effect happens when...',
};
const finalRows: StaticRow[] = rows.map((row) => {
  const reworded = rewordedPrompts[row[1]];
  if (!reworded) return row;
  const copy = [...row] as StaticRow;
  copy[1] = reworded;
  return copy;
});

export const extraPhysicsQuestions = staticBank('physics', 'genp', finalRows);
