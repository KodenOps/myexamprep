import type { SubjectId } from '../types';
import { SUBJECTS } from './subjects';
import type { AocSubject, AocVideo } from './aoc';

const v = (id: string, title: string, duration: string): AocVideo => ({ id, title, duration });

function make(
  id: SubjectId,
  tips: string[],
  expectedQuestions: string[],
  videos: AocVideo[],
): AocSubject {
  const meta = SUBJECTS[id];
  return {
    id,
    name: meta.name,
    shortName: meta.shortName,
    color: meta.color,
    deep: meta.deep,
    focus: meta.blurb,
    tips,
    expectedQuestions,
    videos,
  };
}

/**
 * AOC videos for the arts, commercial and language subjects.
 * Sources: the all-subject JAMB playlist and YouTube course playlists checked in December 2026.
 */
export const EXTRA_AOC_SUBJECTS: AocSubject[] = [
  make(
    'commerce',
    [
      'Learn the difference between trade and the aids to trade. Exams ask you to classify them.',
      'Know the functions of commerce and the divisions of trade: home trade, foreign trade, import and export.',
      'Revise e-commerce, the history of commerce in Nigeria and the factors that affect its growth.',
    ],
    [
      'Which activity is an aid to trade: banking, insurance, warehousing or all of the above?',
      'What is the main difference between home trade and foreign trade?',
      'State two functions of commerce in an economy.',
    ],
    [
      v('Rr8NqhLeozc', '40 Likely JAMB Commerce Questions & Solutions (Part B) | UTME 2027', '26:41'),
      v('cJk0P_Uw4eQ', 'JAMB Commerce 2027 Syllabus & Area of Concentration', '9:05'),
      v('TEQsQxb814o', 'JAMB Commerce 2027 EP 1 - Introduction to Commerce + Likely Exam Questions', '13:18'),
      v('KwHyNqwhV2o', 'JAMB/WAEC Commerce 2027 EP 2 - Functions of Commerce + Likely Exam Questions', '19:43'),
      v('OqQMM16L8q4', 'JAMB Commerce 2027 EP 3 - Divisions of Commerce + Likely Exam Questions', '17:14'),
    ],
  ),
  make(
    'principles-of-accounts',
    [
      'Master the accounting equation and the double entry rule before you attempt final accounts.',
      'Practise preparing the trial balance, then finding and correcting errors.',
      'Know the year-end adjustments: depreciation, bad debts, provisions, accruals and prepayments.',
    ],
    [
      'Which account is debited and which is credited in a given transaction?',
      'Prepare the trading, profit and loss account and the statement of financial position.',
      'Which type of error does not affect the trial balance?',
    ],
    [
      v('mB-t9ZGAHc0', 'JAMB 2027 Principles of Accounts | Top Repeated Topics You Must Master', '35:42'),
      v('lLV8UAbMD-0', 'NEW Updated JAMB 2027 Accounts Syllabus', '6:13'),
      v('9LsH1WeeB0k', 'JAMB Principles of Accounting: Trading, Profit & Loss Account Explained', '29:48'),
      v('w_YDm7s0e3g', 'Principles of Accounting: Bank Reconciliation Simplified for JAMB', '31:50'),
      v('LRBPBs1Hy3Y', 'Accounting Concepts, Policies and Conventions (Part 1)', '22:33'),
    ],
  ),
  make(
    'christian-religious-studies',
    [
      'Read each Bible passage in its context. Questions often ask for the teaching and the lesson.',
      'Know the leadership qualities of Joseph, Moses, Joshua, Deborah, Gideon and Samson.',
      'Revise the covenant, divine providence, parental responsibility and the teachings of Jesus.',
    ],
    [
      'What lesson did Amos teach about the sovereignty of God and social justice?',
      'State two leadership qualities of Moses that a leader should copy.',
      'Which event shows the parental responsibility of Eli or Samuel?',
    ],
    [
      v('F2BYuhjqDl4', 'JAMB 2027 CRS Syllabus & Areas of Concentration', '17:30'),
      v('OO_nzlU5YAk', 'Top 10 Hot CRK/CRS Topics for JAMB & WAEC 2027 Explained', '21:53'),
      v('tNgMaTfbndg', '40 JAMB 2027 CRK/CRS Questions & Solutions (Part 4B)', '31:46'),
      v('jZslK4q16_8', '40 Likely JAMB CRS/CRK Questions & Answers | JAMB 2027 Revision', '24:26'),
      v('TJCOuR6-ppI', 'JAMB CRS 2027 EP 1 - Sovereignty of God + Teaching of Prophet Amos', '15:44'),
      v('M8AT2VczBhU', 'JAMB CRS Syllabus 2027 (Updated) | Area of Concentration', '4:05'),
    ],
  ),
  make(
    'islamic-studies',
    [
      'Learn the names of the surahs and the main themes of the Quran passages in the syllabus.',
      'Revise the five pillars, the life of Prophet Muhammad and the early Islamic community.',
      'Practise past questions on Hadith, Islamic law, ethics and Islam in Nigeria.',
    ],
    [
      'What are the conditions and lessons of the five pillars of Islam?',
      'Identify the surah and the main teaching of the quoted Quran passage.',
      'What is the difference between the Makkan and Madinan surahs?',
    ],
    [
      v('euwkKFtMm-g', 'NEW JAMB 2027 Islamic Studies Syllabus', '5:29'),
      v('XyMXjeEZHgU', "JAMB 2025 IRS Tutorial: Revelation of the Qur'an I", '18:00'),
      v('A6HHMQ_a1Qc', "JAMB 2025 IRS Tutorial: Tafsir of the Qur'an", '21:09'),
      v('KkgYr60uV60', 'JAMB 2024 Islamic Studies Part 2 - Past Questions & Answers', '23:41'),
      v('I26ojJNJ3qc', 'JAMB 2025 Islamic Studies (IRS) Past Questions: Top 20 Questions', '14:21'),
    ],
  ),
  make(
    'geography',
    [
      'Practise map reading: scale, bearing, distance, relief and grid references.',
      'Learn the causes and effects of weather, climate change, erosion, flooding and tectonics.',
      'Know the geography of Nigeria: relief, drainage, vegetation, population and resources.',
    ],
    [
      'Calculate the distance between two points on a map using the scale.',
      'Explain how relief and climate affect population distribution in Nigeria.',
      'Which human activity causes soil erosion, and how can farmers reduce it?',
    ],
    [
      v('dhkC6gbJ6J8', 'NEW JAMB 2027 Geography Syllabus', '5:38'),
      v('FPjJaozSrg4', 'JAMB Geography Past Questions and Answers Prep', '1:45:04'),
      v('nrIzsE1H7n0', '99% Likely GCE 2026 Geography Theory Questions', '42:27'),
      v('G7gzk_qjULg', 'Basic Concept of Map Reading (SS 1, JAMB Tutorial)', '13:57'),
      v('9f6I26bDcy0', 'Weather and Climate (SS 1, JAMB Tutorial)', '25:16'),
      v('5iQGJ6Bd_1Y', 'Earths Internal Processes - Earthquakes (SS 3, JAMB Tutorial)', '17:42'),
    ],
  ),
  make(
    'history',
    [
      'Build a timeline first. Link each event to the century and the leader in charge.',
      'Know the causes, key people and results of nationalism and independence movements.',
      'Use source questions to practise identifying bias, reliability and the origin of evidence.',
    ],
    [
      'State two causes of the Nigerian Civil War.',
      'Why did the National Congress of British West Africa fail to stop colonial rule?',
      'What was the effect of the trans-Saharan trade on West African kingdoms?',
    ],
    [
      v('y7k8Fvsv-r4', 'NEW JAMB 2027 History Syllabus', '5:35'),
      v('tdFBhoDWz9k', 'Compulsory History Past Questions and Answers | WAEC JAMB POST UTME', '3:51'),
      v('SuGgEnC1ZDU', 'The Entire History of Nigeria in 17 Minutes', '18:13'),
      v('fGBFLlVGoA0', 'Nationalism Continued (SS 3, JAMB Tutorial)', '8:01'),
      v('E6d7kFiNBiw', 'Post Independence: Political Instability in Nigeria | WAEC NECO JAMB', '11:38'),
    ],
  ),
  make(
    'agricultural-science',
    [
      'Learn the soil textural classes, the soil profile and how soil pH affects crop growth.',
      'Know the farm tools and machines, and the crops or animals best suited to each season.',
      'Revise pests, diseases, their control and the routine management of farm animals.',
    ],
    [
      'Which soil type drains fastest, and why does it need organic matter?',
      'State two advantages of mechanised farming and two problems it causes.',
      'Name two pests or diseases of a named crop and one control method for each.',
    ],
    [
      v('oZ7CutiuWKE', 'NEW JAMB 2027 Agriculture Syllabus', '5:42'),
      v('bWBtLjuzaqk', '30 Top JAMB 2027 Agricultural Science Questions & Answers', '24:37'),
      v('DO_5dWig6Ms', '40 Likely JAMB Agriculture Questions & Answers (Part 4B)', '41:12'),
      v('4lNxLtzcgdE', 'JAMB 2025 Agricultural Science Tutorial: Agricultural Ecology', '15:45'),
      v('Itbf9yNrgLE', 'Crop Production | Agricultural Science | WAEC, NECO & JAMB', '9:45'),
    ],
  ),
  make(
    'fine-arts',
    [
      'Learn the elements of art and the principles of design with one example for each.',
      'Know the main periods of art history and the features of traditional Nigerian art.',
      'Practise describing materials, tools and methods for drawing, painting, sculpture and design.',
    ],
    [
      'Which element of art is created when a line closes or an area is enclosed?',
      'State two differences between sculpture and painting.',
      'Which famous Nigerian art tradition is known for its bronze heads, and where was it found?',
    ],
    [
      v('Uk3XIw6Md_M', '2022 Fine Art JAMB Past Questions and Solutions', '1:30:29'),
      v('kgOEzCKlWqg', 'Fine Art: Introduction to the Study of Art I', '25:36'),
      v('3G0hOCbjQWw', 'Fine Art: History of Art - Prehistoric Art', '24:02'),
      v('9EPTM91TBDU', 'The Principles of Design | Free Course', '21:47'),
      v('HK0oEiLXWQ0', '7 Elements of Art | Free Drawing Class for Beginners', '21:36'),
    ],
  ),
  make(
    'computer-studies',
    [
      'Know the difference between hardware and software, and examples of each.',
      'Revise the computer generation table, input and output devices, and storage units.',
      'Learn the basics of networking, internet services, cybersecurity and algorithms.',
    ],
    [
      'Which device is used to enter data, and what does the CPU do with it?',
      'What is the difference between RAM and ROM?',
      'State two ways to protect a computer from malware.',
    ],
    [
      v('6pxJYiChbfw', 'NEW JAMB 2027 Computer Studies Syllabus', '5:23'),
      v('VMBNGoXqzCY', 'JAMB Computer Studies 2022 Model I - Full Video', '1:03:57'),
      v('yId-nBBh5qE', '2025 Computer Studies Syllabus + Most Repeated Topics in JAMB', '12:19'),
      v('ZRzJZdsZSbg', 'How to Use the Computer in Your JAMB Exam (JAMB 2026)', '14:28'),
      v('6yfxOlRF2Og', 'Computer System Software (SS 1, JAMB Tutorial)', '4:18'),
    ],
  ),
  make(
    'french',
    [
      'Learn the alphabet, accents and pronunciation first. Read every French word aloud.',
      'Revise regular -er, -ir and -re verbs in the present tense, plus avoir and être.',
      'Practise short comprehension passages and the question words qui, que, où and quand.',
    ],
    [
      'Choose the correct verb form to complete the French sentence with avoir or être.',
      'What does the French question word où ask for?',
      'Which option is the correct translation of the given English sentence?',
    ],
    [
      v('2BsCc1GK9mg', 'NEW JAMB 2027 French Syllabus', '5:11'),
      v('yKvwBZlyJlo', 'JAMB French Quiz 2026 | 10 Repeated Questions You MUST Know', '9:41'),
      v('Sk6YQynZ1h8', 'Learn French from Zero - French Absolute Beginners Guide', '1:07:59'),
      v('fczq-XzFrg4', 'Learning French for Beginners - Alphabet & Pronunciation', '45:33'),
    ],
  ),
  make(
    'hausa',
    [
      'Start with greetings, tones and common nouns. Hausa is a tonal language.',
      'Learn the noun classes and the common pronouns before you build sentences.',
      'Read short passages aloud and practise the comprehension question types in the past papers.',
    ],
    [
      'Which Hausa greeting is used in the morning, and how do you reply?',
      'Translate the short Hausa sentence into English.',
      'Choose the correct pronoun for the person named in the question.',
    ],
    [
      v('YjCa46JyZ-g', 'How to Speak Hausa for Beginners: Greetings', '5:57'),
      v('GQFsy8_rBR8', 'Learn 100 Essential Hausa Words for Beginners', '10:23'),
      v('m7lddNfxqRI', 'Learn Hausa: 40 Easy Questions and Answers | Beginner Lesson', '29:17'),
      v('Drrf7HsF1JE', 'Learn Greetings in Hausa the Easy Way Ep 1', '8:38'),
      v('YH-oTi-K38A', 'Learn Hausa Alphabets A-Z in Minutes', '3:47'),
    ],
  ),
  make(
    'igbo',
    [
      'Learn the Igbo alphabet and the vowel harmony rules. They explain many spelling choices.',
      'Practise common greetings, pronouns and question words with short sentences.',
      'Read comprehension passages aloud and revise the main literary terms in Igbo.',
    ],
    [
      'Which Igbo greeting do you use in the morning, and what does it mean?',
      'Choose the correct pronoun or verb form to complete the Igbo sentence.',
      'What is the main idea of the short Igbo passage?',
    ],
    [
      v('pVGmhcYM4LU', 'Learn the Igbo Language Alphabet: Full Lesson', '36:01'),
      v('yVvwN6vdI7E', '60 Phrases and Short Sentences to Help You Speak Igbo', '20:11'),
      v('edJS9-Cn8PA', 'Useful Everyday Questions & Answers in Igbo Language', '12:56'),
      v('rP_vzfxJ6RM', 'How to Form Igbo Sentences with Ease', '17:08'),
      v('h_OjvXS48Pw', '60 Igbo Words for Beginners', '20:31'),
    ],
  ),
  make(
    'yoruba',
    [
      'Learn the Yoruba alphabet, tones and greetings. The tone changes the meaning of a word.',
      'Revise pronouns, common verbs and simple sentence patterns.',
      'Practise JAMB comprehension and vocabulary questions in Yoruba.',
    ],
    [
      'Which Yoruba greeting fits a person greeting an elder in the morning?',
      'Choose the option that correctly translates the Yoruba sentence.',
      'What do the tone marks tell you about how a Yoruba word is said?',
    ],
    [
      v('xHv5nrZ1J4g', 'Last-Minute Yoruba Language UTME/JAMB Practice Questions', '15:03'),
      v('zIxKjFGf__o', 'Yoruba Lessons Episode 1: Greetings & Simple Conversations', '16:13'),
      v('692CNoRCN8U', 'Learn the Yoruba Alphabet in Under 10 Minutes', '10:45'),
      v('yBVfMhq3dM4', 'Basic Principles for Learning Yoruba Language', '17:35'),
      v('nte028PyXI8', '50 Common Yoruba Words to Boost Your Vocabulary', '8:24'),
    ],
  ),
  make(
    'arabic',
    [
      'Learn the Arabic alphabet and the three short vowels before you read full words.',
      'Study pronouns, the definite article and the basic nominal sentence.',
      'Practise reading comprehension and translation with short passages from the past papers.',
    ],
    [
      'Which Arabic letter has no English sound, and how is it pronounced?',
      'Choose the correct pronoun for the word given in the question.',
      'Translate the short Arabic sentence into English.',
    ],
    [
      v('XC62pWvw4b0', 'Learn Arabic from Zero #1 Lesson', '18:49'),
      v('LOvqeLy9oB8', '100 Most Common Arabic Words | Learn Arabic for Beginners', '11:43'),
      v('c-7SVieC_04', 'How to Read Arabic? The Alphabet - Lesson 1', '13:57'),
      v('hELcpY5pnz0', 'Arabic Pronouns Made Easy | Arabic Grammar for Beginners', '11:09'),
      v('w8PSwET814E', 'Learn Arabic Grammar in 2 Hours! Complete Beginner Guide', '2:09:02'),
    ],
  ),
  make(
    'music',
    [
      'Learn the elements of music: pitch, rhythm, melody, harmony, dynamics, texture and form.',
      'Practise reading the treble and bass staffs, note values and key signatures.',
      'Know the main Nigerian musical instruments, genres and the features of each musical form.',
    ],
    [
      'How many beats does a semibreve, minim or crotchet get in a given time signature?',
      'Name two Nigerian instruments and the family each belongs to.',
      'What is the difference between binary and ternary musical form?',
    ],
    [
      v('AmC_qmSODEk', 'Basic Music Theory Concepts Every Beginner Needs', '6:02'),
      v('T27UKc7M848', 'How to Read Music for Beginners - Basic Music Theory Lesson 1', '16:13'),
      v('_VvKeiwddPI', 'Music Theory Complete Course - Everything You Need to Know', '2:52:15'),
      v('GoUQ_WHCe48', "A Beginner's Guide to Four-Part Harmony", '28:04'),
      v('VPfmDZkyQU8', 'What is Form in Music? | Building Blocks of Music', '5:11'),
    ],
  ),
  make(
    'home-economics',
    [
      'Revise the classes of food, their functions, sources and deficiency diseases.',
      'Know fibres, fabric care, pattern drafting and basic sewing equipment.',
      'Learn home management, budgeting, consumer rights and family life in a Nigerian home.',
    ],
    [
      'Which food class builds and repairs the body, and which foods supply it?',
      'State two ways to care for a cotton garment so it lasts longer.',
      'What is the difference between a need and a want in consumer education?',
    ],
    [
      v('r7Bc_5h2_VA', 'Home Economics 2023 JAMB UTME Past Questions and Answers', '1:14:05'),
      v('z8UZa422vaw', '2025 JAMB Syllabus for Home Economics + Most Repeated Topics', '10:40'),
      v('LEr7SylWwFM', 'Home Economics: Introduction to Home Economics', '30:17'),
      v('giIAFjZEQ_M', 'Home Economics: Introduction to Home Economics II', '33:55'),
      v('hAOBiWR7fu8', 'Home Economics: Structure, Parts and Functions of the Human Body', '30:16'),
      v('oDzHrZigq4c', 'Home Economics: Fashion Design - Pattern Making Basics', '5:50'),
    ],
  ),
  make(
    'physical-health-education',
    [
      'Learn the components of physical fitness and how each one is tested.',
      'Revise the rules and safety measures for common sports, plus first aid for injuries.',
      'Know the body systems, nutrition, health habits and the meaning of physical education.',
    ],
    [
      'Which component of fitness is tested with a shuttle run or a 50-metre dash?',
      'State two safety rules for a named sport.',
      'What are the three main types of muscles, and where is each found?',
    ],
    [
      v('9gmY-oaN0K4', 'NEW Updated JAMB 2027 PHE Syllabus', '6:36'),
      v('l7CEvXSBe_g', 'Physical and Health Education: Physical Fitness Components and Tests', '9:14'),
      v('Mf_Ru60Ytns', 'Physical Education: Health Education - Key Topics', '3:47'),
      v('3yGP-TI7mDo', 'Physical and Health Education: Basic Athletics - Running Techniques', '7:24'),
      v('DONAJE3qvPc', 'Physical and Health Education: Boxing and Wrestling Safety Rules', '10:36'),
      v('H6SepY0w-pM', 'Physical and Health Education: Introduction to Physical Education', '7:22'),
    ],
  ),
];
