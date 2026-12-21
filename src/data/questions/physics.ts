import type { Question, StaticRow } from './types';
import { staticBank } from './helpers';

const rows: StaticRow[] = [
  // Mechanics
  ['Mechanics', 'What is the SI unit of force?', 'Newton', 'Joule', 'Watt', 'Pascal', 'Force is measured in newtons (N), where 1 N = 1 kg·m/s².'],
  ['Mechanics', 'A body moves with constant velocity. What is the net force acting on it?', 'Zero', 'Equal to its weight', 'Constant but non-zero', 'Equal to its mass', 'By Newton\'s first law, constant velocity means zero net force.'],
  ['Mechanics', 'A car starts from rest with acceleration 2 m/s². Find its speed after travelling 9 m.', '6 m/s', '18 m/s', '4.5 m/s', '36 m/s', 'Use v² = u² + 2as = 0 + 2(2)(9) = 36, so v = 6 m/s.'],
  ['Mechanics', 'What is the SI unit of momentum?', 'kg·m/s', 'N·m', 'kg·m/s²', 'J·s', 'Momentum = mass × velocity, so its unit is kg·m/s.'],
  ['Mechanics', 'Which statement best describes Newton\'s third law?', 'Action and reaction are equal and opposite and act on different bodies', 'A body stays at rest unless a force acts on it', 'Force equals mass times acceleration', 'Every action produces twice as much reaction', 'Action and reaction are equal, opposite, and act on two different bodies.'],
  ['Mechanics', 'A net force acts on a 5 kg mass and gives it an acceleration of 3 m/s². Find the force.', '15 N', '8 N', '1.67 N', '45 N', 'F = ma = 5 × 3 = 15 N.'],
  ['Mechanics', 'A projectile is at its highest point. Which statement is correct?', 'Its vertical velocity is zero, but its acceleration is g downwards', 'Both velocity and acceleration are zero', 'Its velocity is zero, but acceleration is upwards', 'Its acceleration changes direction', 'At the top, vertical velocity is momentarily zero. Gravity still acts downwards with acceleration g.'],
  ['Mechanics', 'How much work is done in lifting a 2 kg load through a height of 5 m? (g = 10 m/s²)', '100 J', '10 J', '25 J', '250 J', 'W = mgh = 2 × 10 × 5 = 100 J.'],
  ['Mechanics', 'A machine does 60 J of work in 3 s. What is its power?', '20 W', '180 W', '63 W', '0.05 W', 'Power = work ÷ time = 60 ÷ 3 = 20 W.'],
  ['Mechanics', 'Find the kinetic energy of a 4 kg body moving at 5 m/s.', '50 J', '20 J', '100 J', '10 J', 'KE = ½mv² = ½ × 4 × 5² = 50 J.'],
  ['Mechanics', 'Find the potential energy of a 3 kg body at a height of 4 m. (g = 10 m/s²)', '120 J', '30 J', '70 J', '12 J', 'PE = mgh = 3 × 10 × 4 = 120 J.'],
  ['Mechanics', 'The inertia of a body depends mainly on its...', 'Mass', 'Speed', 'Shape', 'Temperature', 'Inertia is the resistance to change in motion and depends on mass.'],
  ['Mechanics', 'A body moves in a circle at constant speed. Which quantity changes continuously?', 'Velocity', 'Speed', 'Mass', 'Kinetic energy', 'Velocity is a vector. Its direction changes along a circle, so velocity changes even when speed is constant.'],
  ['Mechanics', 'What is the SI unit of the moment of a force?', 'Newton metre', 'Newton', 'Joule per second', 'Pascal', 'Moment = force × perpendicular distance, measured in newton metres (N·m).'],
  ['Mechanics', 'A machine receives 500 J of energy and gives out 300 J of useful work. Find its efficiency.', '60%', '40%', '80%', '167%', 'Efficiency = (useful output ÷ total input) × 100% = (300 ÷ 500) × 100% = 60%.'],
  ['Mechanics', 'A force of 20 N acts on a 5 kg mass. Find the acceleration.', '4 m/s²', '100 m/s²', '25 m/s²', '0.25 m/s²', 'a = F/m = 20 ÷ 5 = 4 m/s².'],

  // Waves & Sound
  ['Waves & Sound', 'Which equation correctly relates wave speed, frequency and wavelength?', 'v = fλ', 'v = f/λ', 'v = λ/f', 'v = f + λ', 'Wave speed equals frequency multiplied by wavelength: v = fλ.'],
  ['Waves & Sound', 'A wave has frequency 50 Hz and wavelength 4 m. Find its speed.', '200 m/s', '54 m/s', '12.5 m/s', '0.08 m/s', 'v = fλ = 50 × 4 = 200 m/s.'],
  ['Waves & Sound', 'What is the period of a wave with frequency 20 Hz?', '0.05 s', '20 s', '0.2 s', '5 s', 'Period T = 1/f = 1/20 = 0.05 s.'],
  ['Waves & Sound', 'Sound waves in air are...', 'Longitudinal waves', 'Transverse waves', 'Electromagnetic waves', 'Stationary waves', 'Air particles vibrate parallel to the direction in which the sound travels.'],
  ['Waves & Sound', 'Why can sound not travel through a vacuum?', 'It needs particles to vibrate and carry the disturbance', 'It travels too fast in a vacuum', 'It changes into light', 'Gravity stops it', 'Sound is a mechanical wave. It needs a material medium.'],
  ['Waves & Sound', 'An echo is produced mainly by...', 'Reflection of sound', 'Refraction of sound', 'Diffraction of sound', 'Absorption of sound', 'An echo is sound reflected from a surface back to the listener.'],
  ['Waves & Sound', 'The pitch of a sound depends mainly on its...', 'Frequency', 'Amplitude', 'Speed', 'Quality', 'Higher frequency gives a higher pitch. Amplitude affects loudness.'],
  ['Waves & Sound', 'The loudness of a sound depends mainly on its...', 'Amplitude', 'Frequency', 'Wavelength', 'Speed', 'A larger amplitude carries more energy and sounds louder.'],
  ['Waves & Sound', 'The bending of waves when they pass from one medium into another is called...', 'Refraction', 'Reflection', 'Diffraction', 'Polarisation', 'Refraction is the change in direction caused by a change in wave speed between media.'],
  ['Waves & Sound', 'Which of these is a transverse wave?', 'Light wave', 'Sound wave in air', 'Compression wave in a spring', 'Ultrasound in water', 'In a transverse wave, particles vibrate at right angles to the wave direction. Light is transverse.'],
  ['Waves & Sound', 'The spreading of waves around an obstacle is called...', 'Diffraction', 'Reflection', 'Refraction', 'Absorption', 'Diffraction is the spreading of waves when they pass an edge or a narrow gap.'],
  ['Waves & Sound', 'Two waves of the same frequency meet out of phase and cancel each other. This is...', 'Destructive interference', 'Constructive interference', 'Refraction', 'Resonance', 'When waves meet in opposite phase, their displacements subtract: destructive interference.'],

  // Heat & Thermodynamics
  ['Heat & Thermodynamics', 'Heat is transferred through a solid metal bar mainly by...', 'Conduction', 'Convection', 'Radiation', 'Evaporation', 'In solids, heat travels by conduction as particles pass on vibration energy.'],
  ['Heat & Thermodynamics', 'What is the SI unit of heat energy?', 'Joule', 'Watt', 'Kelvin', 'Newton', 'Heat is a form of energy, measured in joules (J).'],
  ['Heat & Thermodynamics', 'Temperature is a measure of the average...', 'Kinetic energy of particles', 'Mass of particles', 'Volume of particles', 'Weight of a body', 'Temperature reflects the average random kinetic energy of the particles in a substance.'],
  ['Heat & Thermodynamics', 'How much heat is needed to raise the temperature of 2 kg of water by 10 °C? (c = 4200 J/kg°C)', '84,000 J', '8,400 J', '42,000 J', '840 J', 'Q = mcΔT = 2 × 4200 × 10 = 84,000 J.'],
  ['Heat & Thermodynamics', 'During melting, a solid absorbs heat but its temperature does not change. What is this heat called?', 'Latent heat of fusion', 'Specific heat capacity', 'Heat capacity', 'Latent heat of vaporisation', 'Latent heat of fusion changes a solid to a liquid at constant temperature.'],
  ['Heat & Thermodynamics', 'Convection currents in fluids are caused mainly by differences in...', 'Density', 'Colour', 'Mass', 'Electrical charge', 'Warmer fluid is less dense and rises, while cooler, denser fluid sinks.'],
  ['Heat & Thermodynamics', 'Why are everyday radiators painted black?', 'Black surfaces are good absorbers and emitters of radiation', 'Black surfaces reflect all heat', 'Black surfaces stop conduction', 'Black surfaces are good insulators', 'Dark, matte surfaces absorb and radiate heat well.'],
  ['Heat & Thermodynamics', 'A fixed mass of gas is kept at constant temperature. If its volume is halved, its pressure will...', 'Double', 'Halve', 'Stay the same', 'Become zero', 'Boyle\'s law: at constant temperature, PV is constant, so halving V doubles P.'],
  ['Heat & Thermodynamics', 'Which change happens to a gas when it is heated at constant volume?', 'Its pressure increases', 'Its pressure decreases', 'Its mass decreases', 'Its pressure stays constant', 'At constant volume, pressure is directly proportional to absolute temperature (P/T = constant).'],

  // Electricity & Magnetism
  ['Electricity & Magnetism', 'What is the SI unit of electric current?', 'Ampere', 'Volt', 'Ohm', 'Coulomb', 'Electric current is measured in amperes (A).'],
  ['Electricity & Magnetism', 'A 6 V battery is connected across a 3 Ω resistor. Find the current.', '2 A', '18 A', '0.5 A', '3 A', 'Ohm\'s law: I = V/R = 6 ÷ 3 = 2 A.'],
  ['Electricity & Magnetism', 'Two resistors of 3 Ω and 6 Ω are connected in parallel. Find their effective resistance.', '2 Ω', '9 Ω', '4.5 Ω', '18 Ω', '1/R = 1/3 + 1/6 = 1/2, so R = 2 Ω.'],
  ['Electricity & Magnetism', 'Two resistors of 4 Ω and 6 Ω are connected in series. Find their effective resistance.', '10 Ω', '2.4 Ω', '24 Ω', '5 Ω', 'For resistors in series, R = R₁ + R₂ = 4 + 6 = 10 Ω.'],
  ['Electricity & Magnetism', 'An appliance draws 2 A from a 240 V supply. What is its power?', '480 W', '120 W', '242 W', '48 W', 'P = VI = 240 × 2 = 480 W.'],
  ['Electricity & Magnetism', 'A 1000 W heater is used for 2 hours. How much electrical energy does it consume?', '2 kWh', '2000 kWh', '0.5 kWh', '2 J', 'Energy = power × time = 1 kW × 2 h = 2 kWh.'],
  ['Electricity & Magnetism', 'A fuse is connected in the...', 'Live wire', 'Neutral wire only', 'Earth wire only', 'Switch body', 'The fuse is placed in the live wire so it cuts off the supply if the current is too high.'],
  ['Electricity & Magnetism', 'What is the main purpose of the earth wire in a plug?', 'To give stray current a safe path to the ground', 'To increase the voltage', 'To store charge', 'To reduce the frequency', 'If the live wire touches the metal case, current flows safely to earth and the fuse blows.'],
  ['Electricity & Magnetism', 'A transformer works on the principle of...', 'Mutual induction', 'Electrostatic repulsion', 'Heating effect of current', 'Magnetic repulsion only', 'A changing current in the primary coil induces an e.m.f. in the secondary coil.'],
  ['Electricity & Magnetism', 'In a step-up transformer, the...', 'Secondary voltage is greater than the primary voltage', 'Secondary voltage is less than the primary voltage', 'Primary has more turns than the secondary', 'Frequency increases', 'A step-up transformer has more turns in the secondary coil, so it raises the voltage.'],
  ['Electricity & Magnetism', 'The magnetic field lines around a long straight current-carrying wire are...', 'Concentric circles around the wire', 'Straight lines parallel to the wire', 'Radial lines away from the wire', 'Straight lines at right angles to the wire', 'The field forms concentric circles centred on the wire.'],
  ['Electricity & Magnetism', 'Two like magnetic poles brought close together will...', 'Repel each other', 'Attract each other', 'Neutralise each other', 'Have no effect on each other', 'Like poles repel; unlike poles attract.'],
  ['Electricity & Magnetism', 'The electrostatic force between two point charges is inversely proportional to...', 'The square of the distance between them', 'The distance between them', 'The product of the charges', 'The square of each charge', 'Coulomb\'s law: F ∝ q₁q₂/r².'],

  // Optics
  ['Optics', 'In a uniform medium, light travels in...', 'Straight lines', 'Circles', 'Spirals', 'Parabolas', 'Light travels in straight lines in a homogeneous medium: rectilinear propagation.'],
  ['Optics', 'A ray strikes a plane mirror at 30° to the normal. What is the angle of reflection?', '30°', '60°', '90°', '15°', 'The angle of incidence equals the angle of reflection, both measured from the normal.'],
  ['Optics', 'The image formed by a plane mirror is...', 'Virtual, upright and laterally inverted', 'Real, inverted and magnified', 'Real and upright', 'Virtual and upside down', 'A plane mirror forms a virtual, upright image of the same size, with left and right swapped.'],
  ['Optics', 'Refraction of light occurs because light...', 'Changes speed when it enters a different medium', 'Is absorbed by the medium', 'Turns into sound', 'Loses its frequency', 'A change in speed at the boundary makes the ray bend.'],
  ['Optics', 'Total internal reflection can happen when light travels from...', 'A denser medium to a less dense medium at an angle above the critical angle', 'A less dense medium to a denser medium', 'A vacuum into glass', 'Any medium at any angle', 'Total internal reflection needs a denser-to-less-dense boundary and an angle above the critical angle.'],
  ['Optics', 'A convex lens is also called a...', 'Converging lens', 'Diverging lens', 'Plane lens', 'Cylindrical mirror', 'A convex lens bends parallel rays inward to a focus.'],
  ['Optics', 'Short-sightedness (myopia) is corrected with a...', 'Concave lens', 'Convex lens', 'Plane mirror', 'Prism only', 'A concave (diverging) lens moves the image back onto the retina.'],
  ['Optics', 'Which statement is true of a real image formed by a converging lens?', 'It is inverted and can be formed on a screen', 'It is always upright and virtual', 'It cannot be projected onto a screen', 'It is always the same size as the object', 'Real images from a converging lens are inverted and can be caught on a screen.'],
  ['Optics', 'What is the speed of light in a vacuum?', '3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10¹⁰ m/s', '330 m/s', 'Light travels at about 3 × 10⁸ metres per second in a vacuum.'],

  // Modern Physics
  ['Modern Physics', 'The photoelectric effect is the emission of electrons from a metal surface when...', 'Light of suitable frequency shines on it', 'The metal is cooled', 'A magnet is placed near it', 'The metal is dissolved in water', 'Light above a threshold frequency knocks electrons out of the metal.'],
  ['Modern Physics', 'The energy of a photon is given by...', 'E = hf', 'E = mc', 'E = ½mv²', 'E = mgh', 'Photon energy equals Planck\'s constant multiplied by frequency: E = hf.'],
  ['Modern Physics', 'Which description best fits Rutherford\'s nuclear model of the atom?', 'A small, dense, positively charged nucleus surrounded by electrons', 'A solid sphere with electrons embedded in it', 'A uniform cloud of positive charge with electrons mixed in', 'A nucleus made only of electrons', 'Rutherford proposed a tiny positive nucleus containing most of the atom\'s mass.'],
  ['Modern Physics', 'Isotopes of an element have the same...', 'Atomic number but different mass numbers', 'Mass number but different atomic numbers', 'Number of neutrons but different protons', 'Chemical symbol but different charges', 'Isotopes have the same number of protons but different numbers of neutrons.'],
  ['Modern Physics', 'An alpha particle is identical to...', 'A helium nucleus', 'An electron', 'A neutron', 'A hydrogen nucleus', 'An alpha particle has 2 protons and 2 neutrons: a helium nucleus.'],
  ['Modern Physics', 'An 80 g sample of a radioactive substance has a half-life of 3 days. What mass remains after 9 days?', '10 g', '20 g', '5 g', '40 g', '9 days is three half-lives: 80 → 40 → 20 → 10 g.'],
  ['Modern Physics', 'Nuclear fusion is the process in which...', 'Light nuclei join to form a heavier nucleus and release energy', 'A heavy nucleus splits into two lighter nuclei', 'Electrons jump between shells', 'A nucleus emits only gamma rays', 'Fusion combines light nuclei, such as hydrogen isotopes, and releases energy.'],

  // Pressure & Fluids
  ['Pressure & Fluids', 'Pressure is defined as...', 'Force per unit area', 'Force multiplied by area', 'Mass per unit volume', 'Work per unit time', 'Pressure = force ÷ area, measured in pascals (Pa).'],
  ['Pressure & Fluids', 'What is the SI unit of pressure?', 'Pascal', 'Newton', 'Joule', 'Bar', 'One pascal is one newton per square metre (1 Pa = 1 N/m²).'],
  ['Pressure & Fluids', 'The pressure at a point inside a liquid depends on...', 'Depth and density of the liquid', 'The shape of the container only', 'The total volume of liquid only', 'The colour of the liquid', 'Liquid pressure p = ρgh depends on density, gravity and depth, not on container shape.'],
  ['Pressure & Fluids', 'Which instrument is used to measure atmospheric pressure?', 'Barometer', 'Thermometer', 'Ammeter', 'Hygrometer', 'A barometer measures atmospheric pressure; a manometer measures gas pressure.'],
  ['Pressure & Fluids', 'Archimedes\' principle states that the upthrust on a body in a fluid equals...', 'The weight of the fluid displaced', 'The weight of the body', 'The volume of the body', 'The density of the fluid only', 'The upthrust equals the weight of the fluid pushed aside by the body.'],
  ['Pressure & Fluids', 'A hydraulic press works because pressure applied to an enclosed fluid is transmitted...', 'Equally in all directions', 'Only downwards', 'Only upwards', 'Only to the larger piston', 'This is Pascal\'s principle: pressure change is transmitted undiminished throughout an enclosed fluid.'],
];

export const physicsQuestions: Question[] = staticBank('physics', 'phy', rows);
