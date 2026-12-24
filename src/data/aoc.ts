export type AocSubjectId =
  | 'english'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'economics'
  | 'government'
  | 'literature'
  | 'general';

export interface AocVideo {
  id: string;
  title: string;
  duration: string;
}

export interface AocSubject {
  id: AocSubjectId;
  name: string;
  shortName: string;
  color: string;
  deep: string;
  focus: string;
  tips: string[];
  expectedQuestions: string[];
  videos: AocVideo[];
}

const v = (id: string, title: string, duration: string): AocVideo => ({ id, title, duration });

export const AOC_SUBJECTS: AocSubject[] = [
  {
    id: 'english',
    name: 'Use of English',
    shortName: 'English',
    color: '#a8e86a',
    deep: '#2f7d1c',
    focus: 'Comprehension, cloze, synonyms and antonyms, grammar and oral forms.',
    tips: [
      'Read the comprehension and cloze passages once for the main idea before you look at the questions.',
      'In synonyms and antonyms, replace the target word inside the sentence to test which option fits.',
      'Revise concord, prepositions and question tags with short drills. They repeat every year.',
      'Learn the vowel sounds, consonant sounds and stress patterns as a set, not as single words.',
      'For the Reading Text, know the plot, themes and major characters of the prescribed text.',
    ],
    expectedQuestions: [
      'What is the main idea of the passage, and which statement does the writer support?',
      'Which option best fills the gap in the cloze passage?',
      'Choose the option nearest in meaning to the word in capitals.',
      'Choose the option opposite in meaning to the word in capitals.',
      'Which of these sentences shows correct subject-verb agreement?',
      'Which word has the same vowel or consonant sound as the one in the question?',
      'In the sentence with a word in capitals, which question does the emphatic stress answer?',
      'In the prescribed text, why did the character take that action, and what does it show?',
    ],
    videos: [
      v('CZ5OsrWB4qc', 'Wounds to Wings: JAMB 2027 Novel Summary in 2 Minutes!', '2:50'),
      v('nusNAgpMw6M', '60 JAMB 2027 Use of English Expected Questions & Answers (Part 6A)', '31:33'),
      v('GFQELCIevdg', 'JAMB 2027 Use of English MOST IMPORTANT Areas for 95+', '14:42'),
      v('tacksBdJ1FU', 'Consonant Sounds Explained: Voiced, Voiceless, Place and Manner', '19:39'),
      v('in9mbAYLWhI', 'VOWEL SOUNDS: Monophthongs and Diphthongs Explained | JAMB & WAEC', '14:14'),
      v('8sei6_M_T-A', '40 Likely JAMB 2027 CBT English Questions & Answers', '43:57'),
      v('KsM3yHxN958', '40 Most Likely JAMB 2027 English Questions | Part 4B', '20:26'),
      v('EZk5l8lSoJk', '40 Most Likely JAMB 2027 English Questions | Part 4A', '27:18'),
      v('MFY79nzeP_0', '40 Sure JAMB 2027 Use of English Questions Solved (Part B)', '18:55'),
      v('USeBA_VM-Ys', 'Concord in English Language Explained (JAMB, NECO & WAEC)', '24:49'),
      v('64NkwFS6k6U', '40 SURE JAMB 2027 Use of English Questions and Answers', '41:05'),
      v('tH1qrmgkQ6c', 'JAMB 2027 English Questions (31–50) | Real UTME Questions Explained', '13:54'),
      v('mM9ozuwt7X4', 'Top 50 JAMB 2027 English Questions Exposed | Use of English', '41:55'),
      v('a71fmIWcIYE', 'Use of English: 50 Questions EXPOSED!! | JAMB 2027 Must Watch', '47:34'),
      v('0g8-vbtiU4A', 'Sure English Repeated Topics & Questions for JAMB/WAEC 2027', '33:21'),
      v('B8uXk0u39Rk', '99% likely WAEC NECO GCE 2026 English Questions', '29:29'),
      v('ufk9uCCJ8n0', 'Top 35 JAMB 2027 English Questions and Answers | 99% Predictions', '37:24'),
    ],
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Maths',
    color: '#ff9d6c',
    deep: '#b4441b',
    focus: 'Number work, algebra, geometry, calculus, statistics and probability.',
    tips: [
      'Master the core topics first: indices, logarithms, surds, percentages, algebra and equations.',
      'Write down the formula before you substitute values. It reduces careless errors.',
      'Practise past questions topic by topic, then take timed mixed sets.',
      'Learn the standard results for geometry, mensuration, differentiation and integration.',
      'Check your answer against the question: units, signs and rounding cause many lost marks.',
    ],
    expectedQuestions: [
      'Simplify an expression using the laws of indices or logarithms.',
      'Solve a quadratic equation or a pair of simultaneous equations.',
      'Find the sum, nth term or common difference of an arithmetic or geometric progression.',
      'Calculate the area, volume or surface area of a plane or solid shape.',
      'Find the gradient, midpoint, distance or equation of a straight line.',
      'Differentiate or integrate a simple algebraic or trigonometric function.',
      'Find the mean, median, mode or standard deviation of a data set.',
      'Calculate the probability of a simple or combined event.',
    ],
    videos: [
      v('RN8-LCJmPAc', 'JAMB 2027 Mathematics MOST IMPORTANT Areas for 90+', '8:04'),
      v('g5uowods7gk', '5 Top Mathematics Topics: Indices, Logarithms, Surds, Percentages, Algebra', '1:16:37'),
      v('cyj-nstb5D8', 'Top 10 Hottest JAMB WAEC Mathematics Topics - 2027 Syllabus', '50:33'),
      v('znDHbOgxOLM', 'Top 30 JAMB 2027 Mathematics Questions & Answers', '32:54'),
    ],
  },
  {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    color: '#ffd84e',
    deep: '#946600',
    focus: 'Measurements, mechanics, waves, electricity, modern physics and electronics.',
    tips: [
      'Start with measurements, units, scalars and vectors: they appear in almost every paper.',
      'Use the correct formula and check dimensions or units before you compute.',
      'Draw a simple diagram for forces, circuits, rays and waves.',
      'Practise graph work: gradient, area under the graph and intercepts.',
      'Revise the key definitions and laws word for word for objective questions.',
    ],
    expectedQuestions: [
      'What is the dimension or SI unit of a given physical quantity?',
      'Which of these quantities is a vector or a derived quantity?',
      'Solve a problem on uniformly accelerated motion or projectiles.',
      'Find the mechanical advantage, velocity ratio or efficiency of a machine.',
      'Calculate pressure, upthrust or the relative density of a body.',
      'Apply the gas laws or solve a quantity of heat problem.',
      'Calculate the frequency, wavelength or speed of a wave.',
      'Solve a problem on current, resistance, capacitance or electromagnetic induction.',
    ],
    videos: [
      v('ZpqyuXUOViQ', 'JAMB 2027 Physics MOST IMPORTANT Areas for 90+', '7:31'),
      v('894-DbvHMFY', 'Top 20 Likely Physics Questions on Measurements & Units', '25:18'),
    ],
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    shortName: 'Chemistry',
    color: '#ff8fb8',
    deep: '#a02b5b',
    focus: 'Separation, stoichiometry, bonding, acids, redox, organic chemistry and industry.',
    tips: [
      'Learn the mole calculations and the gas laws until they become automatic.',
      'Know the tests for gases, cations and anions, plus the colours of key precipitates.',
      'Revise the reactivity series, extraction of metals and electrolysis.',
      'For organic chemistry, learn the functional groups, their tests and their reactions.',
      'Balance equations and state symbols correctly in every calculation.',
    ],
    expectedQuestions: [
      'Separate a named mixture and explain the method.',
      'Calculate the mass, moles, concentration or volume of a substance in a reaction.',
      'Apply Graham, Boyle, Charles or the general gas law.',
      'Draw or describe the bonding in a named molecule or ionic compound.',
      'Identify the acid, base, salt or oxide type in a reaction.',
      'Balance a redox half-equation and identify the oxidizing or reducing agent.',
      'Name an organic compound and state the reaction of its functional group.',
      'Explain a process in the contact, Haber or Solvay method.',
    ],
    videos: [
      v('RT4QeEALa-Y', 'JAMB Chemistry 2027: 40 Most Expected Questions Solved (Part 4B)', '37:44'),
      v('FheBxjyIgnY', '40 Most Expected JAMB 2027 Chemistry Questions & Answers (Part 5B)', '34:15'),
      v('XkFJ5oCPvcg', '40 Most Expected JAMB 2027 Chemistry Questions & Answers - 5A', '25:05'),
      v('-oKLyOMIL1o', 'JAMB 2027 Chemistry MOST IMPORTANT Areas for 90+', '8:01'),
      v('06Sb1s5pTmg', 'Most Likely JAMB Chemistry Questions & Answers (19–32) | UTME 2027', '24:09'),
      v('4NL2_kAyenc', 'JAMB 2027 Chemistry: Top 35 Questions & Answers (1–18) | UTME Revision', '31:20'),
      v('i66_Fcp8K2Y', 'JAMB 2027 Chemistry: Most Repeated Topics & Likely Questions', '44:05'),
    ],
  },
  {
    id: 'biology',
    name: 'Biology',
    shortName: 'Biology',
    color: '#65d99a',
    deep: '#146b40',
    focus: 'Variety of organisms, form and function, ecology, heredity, evolution and biotechnology.',
    tips: [
      'Learn the characteristics of each kingdom and the examples of each group of organisms.',
      'Revise cell organelles with their functions, and the levels of cell organisation.',
      'Use diagrams for the human body systems: digestive, circulatory, respiratory, excretory and nervous systems.',
      'Practise genetics crosses, genotypes and phenotypic ratios.',
      'Know the ecological terms, disease agents and modes of transmission.',
    ],
    expectedQuestions: [
      'To which kingdom does a named organism belong?',
      'Which organelle is responsible for a named cell function?',
      'Explain a process in plant nutrition, transpiration or translocation.',
      'Which enzyme acts on a given food substance, and where does it act?',
      'Trace the path of blood through the heart or name the blood vessel described.',
      'Name the excretory organ or structure in a named organism.',
      'Work out a genetic cross, genotype ratio or probability.',
      'Classify an ecological relationship or explain energy flow in a food chain.',
      'Identify the cause, vector or prevention of a named disease.',
    ],
    videos: [
      v('8LBGFdNrmNc', '40 Likely JAMB Biology Questions & Solutions | UTME 2027', '30:15'),
      v('GFzc8loROWo', '40 Likely JAMB 2027 Biology Questions & Solutions', '40:14'),
      v('TImk9O7tY8I', '40 Most Likely JAMB 2027 BIOLOGY Questions & Answers - 4B', '32:06'),
      v('qxHMlUcBIHo', '40 Most Likely JAMB 2027 BIOLOGY Questions & Answers', '38:37'),
      v('V_jdYLiOamQ', 'Biology: Structure & Function of DNA Explained (2026 Guide)', '16:05'),
      v('90Y8MZSuw30', '40 Most Expected JAMB 2027 Biology Questions & Answers | Part 3B', '27:20'),
      v('QbQCOXx6ohs', '40 Most Likely JAMB 2027 Biology Questions & Answers', '26:28'),
      v('tngVsiGRtdQ', '30 Likely JAMB Biology Questions and Answers 2027', '34:52'),
      v('i8arrosalZU', 'Top JAMB 2027 Biology Topics & Questions Solved', '1:16:45'),
      v('oc7RaghY41A', 'JAMB 2026 Biology: Structure of Organisms, Reproduction, Growth & More', '51:18'),
    ],
  },
  {
    id: 'economics',
    name: 'Economics',
    shortName: 'Economics',
    color: '#ffbe55',
    deep: '#8d5600',
    focus: 'Basic concepts, demand and supply, production, markets, money and trade.',
    tips: [
      'Learn the definitions of basic economic concepts and the factors of production.',
      'Practise demand and supply shifts and price determination with small diagrams.',
      'Know the formulas for elasticity, cost, revenue and the multiplier.',
      'Revise market structures, money and banking, and public finance terms.',
      'Use the current Nigerian examples and data given in your textbook.',
    ],
    expectedQuestions: [
      'Define a basic economic concept or identify an example of it.',
      'Explain the effect of a shift in demand or supply on equilibrium price and quantity.',
      'Calculate elasticity, total cost, profit or the multiplier.',
      'Compare market structures such as perfect competition and monopoly.',
      'Explain the functions of money or the role of the central bank.',
      'Distinguish direct and indirect taxes or explain the national budget.',
      'Explain a reason for international trade or a term in the balance of payments.',
    ],
    videos: [
      v('9OgJsiuoIsA', '2027 JAMB Expected Economics Questions EXPOSED! | Questions & Answers', '21:21'),
      v('heqLXSC3Ghs', '2027 JAMB Expected Economics Questions EXPOSED! | Questions & Answers', '20:45'),
      v('rOA4vxkoFnY', '40 Most Likely JAMB 2027 Economics Questions & Answers', '35:00'),
      v('51omD2cd2do', '99% JAMB Repeated Topics in Economics (Part 1) | Must-Know Areas', '30:42'),
      v('gcPFpOeyPpc', 'JAMB 2026 ECONOMICS QUESTIONS', '1:00'),
      v('ez02qh6Cdpk', 'JAMB 2027 Economics Prep Questions & Answers | Must-Watch for High Score', '33:12'),
      v('RXXfQWswfwI', '99% Likely GCE 2026 Economics Theory Questions (Part 2)', '41:35'),
      v('svZSVw_neEw', 'Likely GCE 2026 Economics Theory Questions | Part 1', '32:26'),
      v('SzK5a5G506c', '99% Likely 2027 Economics Exam Questions | WAEC, NECO, JAMB, GCE', '36:15'),
    ],
  },
  {
    id: 'government',
    name: 'Government',
    shortName: 'Government',
    color: '#a998ff',
    deep: '#4a34b8',
    focus: 'Political concepts, constitutions, organs of government, Nigerian politics and world affairs.',
    tips: [
      'Learn the definitions and examples of political concepts such as sovereignty, power and legitimacy.',
      'Know the types and features of constitutions and federalism.',
      'Revise the three organs of government and the checks between them.',
      'Study the key events and institutions of Nigerian government and politics.',
      'Revise international organisations, foreign policy and public administration terms.',
    ],
    expectedQuestions: [
      'Define a political concept and choose the correct example.',
      'State a feature or merit of a named type of constitution.',
      'Explain the functions of one organ of government or the public service.',
      'Identify the power relationship between the federal and state governments.',
      'Name the branch or process responsible for a given political action.',
      'Explain a principle or feature of Nigerian foreign policy.',
      'Identify the role of a named international organisation.',
    ],
    videos: [
      v('4mdTO-WUiSM', '2027 JAMB Government Areas of Concentration EXPOSED! | Target 80+', '21:08'),
      v('_5qxZjZXJVQ', '40 Likely JAMB 2027 Government Questions & Answers | UTME EXPOSED!', '19:37'),
      v('YVR4UPeUkUI', 'JAMB Government 2027: 40 Most Expected Questions Solved (Part 4B)', '28:37'),
      v('Zyd2U3qKCbk', 'JAMB 2027 Government MOST IMPORTANT Areas for 90+', '10:58'),
      v('IXqeGvEuVvw', '40 Sure JAMB 2027 Government Questions & Answers | Score High Easily', '37:04'),
      v('1ytGmz8zass', 'Top 40 JAMB Government Questions Solved', '39:53'),
      v('Hv_b5_X3oqw', 'GCE 2026 Government Theory – Top Questions & Answers', '48:56'),
    ],
  },
  {
    id: 'literature',
    name: 'Literature in English',
    shortName: 'Literature',
    color: '#f29bd8',
    deep: '#9b2d7a',
    focus: 'Literary devices, drama, poetry, prose, oral literature and the prescribed texts.',
    tips: [
      'Know the approved prose, drama and poetry texts for the current UTME syllabus.',
      'Learn literary devices with an example from a text you have read.',
      'For drama, study the plot structure, characters, themes and dramatic techniques.',
      'For poetry, practise identifying figures of speech, tone, mood and poetic forms.',
      'Summarise each prescribed text in one page: plot, themes, characters and style.',
    ],
    expectedQuestions: [
      'Which literary device is used in a given line or passage?',
      'What is the theme or central message of the prescribed text?',
      'Why did a named character behave in a particular way?',
      'What is the significance of a specific event or scene?',
      'Choose the correct description of a literary term such as metaphor, satire or soliloquy.',
      'Identify the form or structure of a poem, play or novel.',
      'Which statement about the prescribed text is correct?',
    ],
    videos: [
      v('j49u_heXShI', 'JAMB 2027 Approved Texts: Novels, Drama & Poems', '3:35'),
      v('KWAnhKj77LI', 'JAMB 2027 Literature in English Most Important Areas To Score 95+', '9:39'),
      v('ntxMTMfSvtc', 'The Lekki Headmaster - 30 JAMB 2027 General Questions That MUST Come Out', '25:19'),
      v('B11tvlA4b9o', '40 Likely JAMB Literature in English Questions (Part 3B) | UTME 2027', '20:19'),
      v('vd_RYeUQZgQ', 'JAMB 2027 Approved Literature Texts | Official UTME 2027 Syllabus', '13:09'),
      v('_r5GGVixsbY', '40 MOST LIKELY JAMB 2027 Literature in English Questions & Answers', '36:14'),
      v('6JpYoeZ0a9U', 'Read Along: The Lekki Headmaster Part 2 | Recommended Novel Explained', '34:56'),
      v('-klpOhpdczQ', 'JAMB Literature 2027: 40 Most Likely Questions & Answers', '20:28'),
      v('xCs2Kw3vLBs', 'The Lekki Headmaster: 100 Likely JAMB Questions for 2027 (1–50 Explained)', '30:22'),
      v('ucMDibee3qo', 'Literature in English: Drama, Prose, Poetry & Literary Devices Explained', '31:42'),
      v('MWBJWt4EvwM', 'TOP 30 JAMB 2027 LITERATURE IN ENGLISH Questions You Must Practice', '29:43'),
      v('W4-nfxvpHps', 'THE LEKKI HEADMASTER in 5 Minutes - JAMB 2027 Literature', '5:15'),
      v('bFA67Cj5Fmw', 'OFFICIAL JAMB 2027 Literature Texts | Approved Prose, Drama & Poetry', '7:38'),
      v('LeaFTl2i-UI', 'Top GCE 2026 Literature in English Questions – Prose, Poetry, Drama Paper 2', '42:04'),
    ],
  },
  {
    id: 'general',
    name: 'Exam Tips & Updates',
    shortName: 'Exam Tips',
    color: '#8fd8ff',
    deep: '#15618a',
    focus: 'JAMB updates, study strategy, exam-day advice and extra subjects from the playlist.',
    tips: [
      'Check official JAMB channels for dates, cut-off marks and syllabus changes before you plan.',
      'Use a timetable that gives more time to weak subjects and regular past-question drills.',
      'In CBT practice, watch the clock and learn to skip and return to hard questions.',
      'Read the instructions on the exam day and confirm your details before you submit.',
      'Rest well before the exam. A calm mind recalls better than a tired one.',
    ],
    expectedQuestions: [
      'What is the current UTME exam date, registration process and cut-off mark?',
      'Which topics are most repeated in the official JAMB syllabus?',
      'How should I plan my study timetable and revision?',
      'What mistakes cost students marks on exam day?',
      'What are the rules and updates for the JAMB 2027 UTME?',
      'Which extra subjects in the playlist do I also need for my course?',
    ],
    videos: [
      v('CO5xfPlOQmc', 'Don’t Read Everything. Do this now!', '0:57'),
      v('rVT59VYBLJ4', 'Sure JAMB CBT Practice', '5:47'),
      v('2yq-u96O9gQ', 'JAMB 2027 BIG UPDATES! New Exam Date, New Rules & How to Score 300+', '11:59'),
      v('m7mkGLxWs5I', 'Upgrade Low JAMB 2027 UTME Score Now!', '7:10'),
      v('Rr8NqhLeozc', '40 Likely JAMB Commerce Questions & Solutions (Part B) | UTME 2027', '26:41'),
      v('tNgMaTfbndg', '40 JAMB 2027 CRK/CRS Questions & Solutions (Part 4B)', '31:46'),
      v('qVQMVe__f98', '18 Lies You Have Swallowed About JAMB 2027 Exam Day', '12:45'),
      v('jZslK4q16_8', '40 Likely JAMB CRS/CRK Questions & Answers | JAMB 2027 Revision', '24:26'),
      v('bWBtLjuzaqk', '30 Top JAMB 2027 Agricultural Science Questions & Answers', '24:37'),
      v('BJzAvwOGCBM', 'JAMB Insider Live Hacks to Scoring 350 in UTME', '0:47'),
      v('mB-t9ZGAHc0', 'JAMB 2027 Principles of Accounts | Top Repeated Topics You Must Master', '35:42'),
      v('VU44vEej40E', '10 Common JAMB Mistakes that can Cost You Admission This Year', '7:41'),
      v('OO_nzlU5YAk', 'Top 10 Hot CRK/CRS Topics for JAMB & WAEC 2027 Explained', '21:53'),
      v('wIW3KdlaL8s', 'Preparing for JAMB 2027 UTME | Everything You Must Know', '14:57'),
      v('_RtW5yL887U', 'No JAMB? No Problem! 10 Best JAMB Alternatives for 2027 Admission', '4:58'),
      v('ibnatZiGax4', 'OFFICIAL JAMB 2026 FREE SYLLABUS | What to Study & What to Skip', '1:24'),
      v('PvxxFAlC4jM', 'How to Register JAMB 2027 UTME | Step-by-Step Guide', '3:39'),
      v('eDgrrlFh1Jg', 'Myschool Vs AllCBTs: Which is Better for Exams?', '6:39'),
      v('HlHJ_vJ-ChA', 'OFFICIAL JAMB Cut Off Mark for 2027 | Check Your Course & School', '6:49'),
      v('mafjnnoGmZc', '2026 JAMB UTME Examination Dates', '2:38'),
      v('bYYz6qTCiIo', 'Top 3 FREE Online Tutorials for JAMBites', '3:27'),
      v('2hB5R2dnniY', 'How to Score 350+ in JAMB 2027', '3:13'),
      v('cgUZ5t54BQQ', 'Sure Marketing Objective Questions | Exam-Ready Past Questions', '35:52'),
      v('jY1_21ifLKg', 'Likely GCE 2026 Agricultural Science Exam Questions (Objectives)', '37:46'),
      v('fKeo3WskD64', 'Likely CRK (Christian Religious Knowledge) Objective & Theory Questions', '37:03'),
      v('mU_L1MxGl3E', 'GCE CRK & IRK Theory – Questions That Will Surely Come Out', '29:32'),
      v('nrIzsE1H7n0', '99% Likely GCE 2026 Geography Theory Questions', '42:27'),
      v('axgs-8EK1JQ', '99% Sure GCE 2026 Business Studies Theory Questions & Answers', '36:14'),
      v('mQS2zTulysQ', 'GCE 2026 Business Studies Management Paper 2 | Likely Questions', '19:39'),
      v('7qzL4ypFpaI', 'GCE 2026 Business Studies Management Likely Exam Questions | Paper 1', '23:22'),
    ],
  },
];

export const AOC_SUBJECT_MAP = Object.fromEntries(
  AOC_SUBJECTS.map((subject) => [subject.id, subject]),
) as Record<AocSubjectId, AocSubject>;

export const AOC_PLAYLIST_URL =
  'https://www.youtube.com/playlist?list=PLYrtVi_mzfHEc1kxm7sVP023iEEP2oue-';

export const AOC_TOTAL_VIDEOS = AOC_SUBJECTS.reduce((total, subject) => total + subject.videos.length, 0);
