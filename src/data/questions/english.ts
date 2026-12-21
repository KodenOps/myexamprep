import type { Question, StaticRow } from './types';
import { staticBank } from './helpers';

/*
 * Use of English bank, aligned with the 2027 UTME syllabus:
 * Section A: Comprehension and Summary (comprehension, cloze test)
 * Section B: Lexis and Structure (sentence interpretation, synonyms, antonyms, grammar)
 * Section C: Oral Forms (vowels, consonants, rhymes, word stress, emphatic stress)
 */

const PASSAGE_A =
  'Many students believe that longer study hours always bring better results. Research on learning suggests otherwise. After a certain point, a tired mind stops storing what it reads. Short, focused sessions with brief rests are more useful than hours of restless revision. Explaining a topic to another person also exposes gaps in understanding. The brain must work with the idea, not merely look at it. In the examination hall, a student who has practised recall will think more clearly than one who has only read and highlighted notes. Study smart, not just long.';

const PASSAGE_B =
  'When the rain finally stopped, Tola ran to the stream behind the market. As a child, she had caught small fish there with a cloth tied to two sticks. Now a concrete wall stood in its place, and trucks were pouring sand beside it. An old fisherman sat on a stool nearby, folding his empty net. He told Tola that the fish had left long before the machines came. Tola looked at the muddy water for a moment, then opened her notebook and began to sketch the stream as she remembered it.';

const compRow = (
  passage: string,
  question: string,
  correct: string,
  w1: string,
  w2: string,
  w3: string,
  explanation: string,
): StaticRow => [
  'Comprehension',
  `Read the passage and answer the question.

${passage}

${question}`,
  correct,
  w1,
  w2,
  w3,
  explanation,
];

const comprehensionRows: StaticRow[] = [
  compRow(
    PASSAGE_A,
    'What is the main point of the passage?',
    'Short, focused study with active recall is more effective than long hours of passive reading.',
    'Long study hours always produce better results.',
    'Students should never take a short rest during revision.',
    'Highlighting notes is the best way to prepare for examinations.',
    'The whole passage argues against endless study hours and recommends focused sessions, rests, explanation and recall practice.',
  ),
  compRow(
    PASSAGE_A,
    "What does the sentence 'After a certain point, a tired mind stops storing what it reads' suggest?",
    'Beyond a limit, extra study time gives little benefit.',
    'Reading for long hours damages the brain permanently.',
    'Students should stop studying completely before examinations.',
    'Writing is always easier than reading.',
    'The sentence says a tired mind stops storing what it reads, so more hours after that point add little.',
  ),
  compRow(
    PASSAGE_A,
    'Why does the writer recommend explaining a topic to another person?',
    'It reveals what the learner does not yet understand.',
    'It helps the learner pass time between lessons.',
    'It allows the listener to copy the notes of the learner.',
    'It removes the need for rest during study.',
    'The passage says explaining a topic exposes gaps in understanding.',
  ),
  compRow(
    PASSAGE_A,
    "The expression 'Study smart, not just long' means that students should...",
    'study in an effective way instead of only increasing their hours.',
    'choose an easier subject to study.',
    'avoid taking any rest during revision.',
    'study only for examinations.',
    'The writer wants effective study methods, not simply more hours at the desk.',
  ),
  compRow(
    PASSAGE_A,
    "What is the writer's attitude towards long hours of restless revision?",
    'Critical',
    'Enthusiastic',
    'Indifferent',
    'Amused',
    'The writer says short focused sessions are more useful than hours of restless revision, so the attitude is critical.',
  ),
  compRow(
    PASSAGE_B,
    'Why did Tola run to the stream?',
    'To visit a place she remembered from her childhood.',
    'To buy fish at the market.',
    'To help the trucks pour sand.',
    'To meet her friends for a swim.',
    'The passage says that as a child she had caught fish there, so she returned to a place from her past.',
  ),
  compRow(
    PASSAGE_B,
    'What change had taken place at the stream?',
    'Construction work was replacing the natural stream.',
    'The fish had multiplied in the water.',
    'The market women had built a new wall.',
    'A new school had been built beside the water.',
    'A concrete wall now stood in place of the stream and trucks were pouring sand beside it.',
  ),
  compRow(
    PASSAGE_B,
    'What does the fishermans statement suggest?',
    'The fish had disappeared before the construction started.',
    'The machines had caught plenty of fish.',
    'He had never fished in the stream.',
    'Tola had taken all the fish from the stream.',
    'He says the fish had left long before the machines came, so the loss came before the construction.',
  ),
  compRow(
    PASSAGE_B,
    'Why did Tola begin to sketch the stream?',
    'To keep a record of how it used to look.',
    'To sell the drawing at the market.',
    'To show the fisherman how to fold his net.',
    'To help the trucks measure the sand.',
    'She sketched the stream as she remembered it, which shows she wanted to preserve the memory.',
  ),
  compRow(
    PASSAGE_B,
    'What is the tone of the passage?',
    'Nostalgic',
    'Angry',
    'Humorous',
    'Frightened',
    'The passage is about a childhood place that has changed, and Tola sketches it as she remembered it. The tone is wistful or nostalgic.',
  ),
];

const clozeRow = (
  sentence: string,
  correct: string,
  w1: string,
  w2: string,
  w3: string,
  explanation: string,
): StaticRow => [
  'Cloze Test',
  `Choose the option that best fills the gap.

"${sentence}"`,
  correct,
  w1,
  w2,
  w3,
  explanation,
];

const clozeRows: StaticRow[] = [
  clozeRow(
    'Public speaking is a skill that ______ with practice.',
    'improves',
    'removes',
    'arrives',
    'argues',
    'A skill gets better with practice, so the correct verb is "improves".',
  ),
  clozeRow(
    'Many people feel ______ before they address an audience, but this feeling is not unusual.',
    'nervous',
    'hungry',
    'angry',
    'thirsty',
    'The clause "this feeling is not unusual" points to fear or tension before speaking, so "nervous" fits.',
  ),
  clozeRow(
    'The first step is to prepare a clear ______ and to know the topic well.',
    'message',
    'excuse',
    'journey',
    'penalty',
    'A speaker prepares a clear message that the audience can understand.',
  ),
  clozeRow(
    'A speaker who reads every word from a script may sound ______.',
    'dull',
    'bright',
    'careful',
    'polite',
    'Reading word for word can make a speech sound boring, so "dull" fits the contrast with lively speaking.',
  ),
  clozeRow(
    'A speaker who understands the ideas can speak with ______.',
    'confidence',
    'silence',
    'anger',
    'doubt',
    'Understanding the ideas helps a speaker feel sure, so the speaker talks with confidence.',
  ),
  clozeRow(
    'It also helps to look at the ______ and to pause after an important point.',
    'listeners',
    'ceiling',
    'clock',
    'shoes',
    'A speaker looks at the audience, that is, the listeners, to connect with them.',
  ),
  clozeRow(
    'A short pause gives the audience time to ______ and makes the message easier to remember.',
    'think',
    'forget',
    'leave',
    'shout',
    'A pause lets the audience take in the point and think about it.',
  ),
  clozeRow(
    'The speaker should also speak clearly and ______ enough for everyone at the back of the hall to hear.',
    'loudly',
    'quietly',
    'softly',
    'silently',
    'People at the back can hear only if the speaker uses enough voice, that is, speaks loudly enough.',
  ),
  clozeRow(
    'Finally, speakers should welcome questions, because questions show what the audience has ______.',
    'understood',
    'forgotten',
    'locked',
    'refused',
    'Questions from the audience show how much of the message they have understood.',
  ),
  clozeRow(
    'With regular practice, most people can become ______ speakers.',
    'confident',
    'silent',
    'absent',
    'careless',
    'Practice builds skill and ease, so most people can become confident speakers.',
  ),
];

const interpretationRows: StaticRow[] = [
  [
    'Sentence Interpretation',
    'What does this sentence mean? "The manager made a decision that was a bitter pill to swallow."',
    'It was a decision that was difficult to accept.',
    'It was a decision that was easy to ignore.',
    'It was a decision that tasted sweet to everyone.',
    'It was a decision about buying medicine.',
    'A bitter pill to swallow is an idiom for something unpleasant that one must accept.',
  ],
  [
    'Sentence Interpretation',
    'What does this sentence mean? "Since his appointment, Audu throws his weight around."',
    'Audu uses his position to behave in an arrogant way.',
    'Audu is physically very strong and active.',
    'Audu exercises regularly to keep fit.',
    'Audu is generous with his money.',
    'To throw your weight around means to use your power or position to bully or impress others.',
  ],
  [
    'Sentence Interpretation',
    'What does this sentence mean? "After the quarrel, the two brothers buried the hatchet."',
    'They made peace after the quarrel.',
    'They hid a weapon in the ground.',
    'They dug a deep hole together.',
    'They continued to fight each other.',
    'To bury the hatchet means to end a quarrel and make peace.',
  ],
  [
    'Sentence Interpretation',
    'What does this sentence mean? "The deadline is around the corner."',
    'It is very near.',
    'It is very far away.',
    'It has already passed.',
    'It is no longer important.',
    'Something around the corner is close at hand, so the deadline is near.',
  ],
  [
    'Sentence Interpretation',
    'What does this sentence mean? "The plan to cut school fees turned out to be a red herring."',
    'It was a misleading idea that distracted people.',
    'It was a popular plan that helped many students.',
    'It was a secret plan kept from parents.',
    'It was a costly plan that failed.',
    'A red herring is a false or distracting idea that draws attention away from the real issue.',
  ],
  [
    'Sentence Interpretation',
    'What does this sentence mean? "The new teacher is a breath of fresh air."',
    'She brings a pleasant and refreshing change.',
    'She is very strict with students.',
    'She talks too much in class.',
    'She often catches a cold.',
    'A breath of fresh air describes a person or thing that brings a welcome, refreshing change.',
  ],
  [
    'Sentence Interpretation',
    'What does this sentence mean? "The company is on the brink of collapse."',
    'The company is very close to collapse.',
    'The company has fully recovered.',
    'The company is growing very fast.',
    'The company has just been opened.',
    'On the brink of means very close to a particular situation, here collapse.',
  ],
  [
    'Sentence Interpretation',
    'What does this sentence mean? "He took the criticism with a grain of salt."',
    'He did not take the criticism completely seriously.',
    'He became very angry about the criticism.',
    'He added salt to his food before eating.',
    'He accepted every word of the criticism.',
    'To take something with a grain of salt means to treat it with doubt and not accept it fully.',
  ],
];

const synonymRows: StaticRow[] = [
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The teacher praised her DILIGENT attitude."', 'hardworking', 'lazy', 'talkative', 'careless', 'Diligent means showing steady, careful effort, that is, hardworking.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The witness gave a CANDID account of the event."', 'frank', 'shy', 'dishonest', 'lengthy', 'Candid means open and honest, that is, frank.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The manager made a LUCID presentation."', 'clear', 'noisy', 'bitter', 'boring', 'Lucid means easy to understand, that is, clear.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The old man was OBSTINATE and refused to change his mind."', 'stubborn', 'flexible', 'polite', 'generous', 'Obstinate means refusing to change ones mind, that is, stubborn.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The village was TRANQUIL at dawn."', 'peaceful', 'crowded', 'noisy', 'stormy', 'Tranquil means calm and quiet, that is, peaceful.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "Her METICULOUS notes helped her revise."', 'careful', 'reckless', 'impatient', 'cheerful', 'Meticulous means giving great attention to detail, that is, careful.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The traders feared the IMMINENT storm."', 'impending', 'distant', 'harmless', 'imaginary', 'Imminent means about to happen very soon, that is, impending.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The new policy was AMBIGUOUS."', 'unclear', 'certain', 'brief', 'truthful', 'Ambiguous means having more than one possible meaning, that is, unclear.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The chairman made a TEDIOUS speech."', 'boring', 'exciting', 'brief', 'useful', 'Tedious means long and tiresome, that is, boring.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "He was RELUCTANT to lend his book."', 'unwilling', 'eager', 'proud', 'grateful', 'Reluctant means not willing to do something.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The doctor remained SCEPTICAL about the quick recovery."', 'doubtful', 'certain', 'excited', 'generous', 'Sceptical means having doubts, that is, doubtful.'],
  ['Synonyms', 'Choose the option nearest in meaning to the word in capitals: "The team showed ZEALOUS support for the project."', 'enthusiastic', 'indifferent', 'hostile', 'sleepy', 'Zealous means full of energy and eager interest, that is, enthusiastic.'],
];

const antonymRows: StaticRow[] = [
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The rainfall was ABUNDANT this year."', 'scarce', 'plentiful', 'common', 'ample', 'Abundant means present in large quantity. Its opposite is scarce.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "He is a HUMBLE leader."', 'arrogant', 'modest', 'simple', 'meek', 'Humble means not proud. Its opposite is arrogant.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The hotel room was SPACIOUS."', 'cramped', 'roomy', 'wide', 'large', 'Spacious means having plenty of space. Its opposite is cramped.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The results were ENCOURAGING."', 'discouraging', 'promising', 'hopeful', 'positive', 'Encouraging gives hope. Its opposite is discouraging.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The water in the glass was TRANSPARENT."', 'opaque', 'clear', 'open', 'see-through', 'Transparent allows light through so objects can be seen. Opaque does not allow light through.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "Attendance at the meeting was VOLUNTARY."', 'compulsory', 'optional', 'willing', 'free', 'Voluntary means by choice. Its opposite is compulsory.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The new bridge is TEMPORARY."', 'permanent', 'brief', 'short-lived', 'fleeting', 'Temporary lasts for a limited time. Its opposite is permanent.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The shopkeeper was GENEROUS to the children."', 'stingy', 'kind', 'liberal', 'giving', 'Generous means willing to give freely. Its opposite is stingy.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The chairman was COURTEOUS to the visitors."', 'rude', 'polite', 'respectful', 'friendly', 'Courteous means polite and respectful. Its opposite is rude.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The army ADVANCED towards the border."', 'retreated', 'marched', 'moved', 'charged', 'Advanced means moved forward. Its opposite is retreated.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The teacher gave a BRIEF explanation."', 'lengthy', 'short', 'quick', 'concise', 'Brief means short. Its opposite is lengthy.'],
  ['Antonyms', 'Choose the option opposite in meaning to the word in capitals: "The medicine made the patient DROWSY."', 'alert', 'sleepy', 'tired', 'sluggish', 'Drowsy means sleepy. Its opposite is alert.'],
];

const grammarRows: StaticRow[] = [
  ['Grammar & Structure', 'Each of the students ___ a locker.', 'has', 'have', 'having', 'are having', '"Each" is singular, so it takes the singular verb "has".'],
  ['Grammar & Structure', 'Neither the teacher nor the students ___ present.', 'were', 'was', 'is', 'has been', 'With "neither...nor", the verb agrees with the nearer subject, "students" (plural).'],
  ['Grammar & Structure', 'The news ___ surprising.', 'was', 'were', 'have been', 'are', '"News" looks plural but is an uncountable singular noun.'],
  ['Grammar & Structure', 'Ten kilometres ___ a long walk.', 'is', 'are', 'were', 'have been', 'A distance seen as one amount takes a singular verb.'],
  ['Grammar & Structure', 'If I ___ you, I would apologise.', 'were', 'was', 'am', 'would be', 'Use "were" in the unreal conditional "If I were you".'],
  ['Grammar & Structure', 'By the time we arrived, the film ___.', 'had started', 'has started', 'starts', 'will start', 'The past perfect shows an action completed before another past action.'],
  ['Grammar & Structure', 'He is the tallest boy in the class, ___?', "isn't he", 'is he', "doesn't he", "hasn't he", 'The statement uses "is" and is positive, so the tag is negative: "isn\'t he?".'],
  ['Grammar & Structure', 'Hardly had she sat down ___ the bell rang.', 'when', 'than', 'then', 'that', 'The fixed pattern is "Hardly had... when...".'],
  ['Grammar & Structure', 'It is time we ___ a decision.', 'made', 'make', 'will make', 'have made', 'After "It is time", use the past simple for present meaning.'],
  ['Grammar & Structure', 'Many a student ___ made this mistake.', 'has', 'have', 'are', 'were', '"Many a" is followed by a singular noun and a singular verb.'],
  ['Grammar & Structure', 'The number of applicants ___ increased.', 'has', 'have', 'are', 'were', '"The number of" takes a singular verb.'],
  ['Grammar & Structure', 'No sooner had they left ___ it began to rain.', 'than', 'when', 'then', 'that', 'The fixed pattern is "No sooner had... than...".'],
  ['Grammar & Structure', 'She asked me where I ___.', 'lived', 'live', 'am living', 'will live', 'In reported speech, the present tense usually shifts back to the past.'],
  ['Grammar & Structure', 'This is the man ___ car was stolen.', 'whose', 'who', 'which', 'whom', '"Whose" shows possession before a noun.'],
  ['Grammar & Structure', 'If you had studied harder, you ___ the examination.', 'would have passed', 'would pass', 'will pass', 'pass', 'The third conditional uses "would have" plus a past participle for an unreal past result.'],
  ['Grammar & Structure', 'The students have finished, ___?', "haven't they", 'have they', "don't they", "didn't they", 'The statement uses "have" and is positive, so the tag is negative: "haven\'t they?".'],
  ['Grammar & Structure', 'She is good ___ mathematics.', 'at', 'in', 'on', 'for', 'The correct collocation is "good at" a skill or subject.'],
  ['Grammar & Structure', 'The thief was accused ___ stealing.', 'of', 'for', 'with', 'about', 'The correct pattern is "accused of" a crime.'],
  ['Grammar & Structure', 'He is married ___ my cousin.', 'to', 'with', 'by', 'for', 'The correct collocation is "married to" someone.'],
  ['Grammar & Structure', '___ his illness, he came to school.', 'Despite', 'Despite of', 'Although', 'Even though', '"Despite" is followed by a noun or noun phrase. "Although" and "even though" need a clause.'],
  ['Grammar & Structure', 'He bought ___ eggs for the recipe.', 'a dozen', 'a dozen of', 'two dozens', 'dozen', 'We say "a dozen eggs", with the plural noun directly after "dozen" and no "of".'],
  ['Grammar & Structure', 'Choose the correct spelling of the word that means repeated unwanted behaviour.', 'harassment', 'harrassment', 'harrasment', 'harassement', 'The correct spelling is "harassment": one r and two s letters after "ha".'],
  ['Grammar & Structure', 'In the sentence "She sings beautifully", the word "beautifully" is an ___.', 'adverb', 'adjective', 'noun', 'pronoun', '"Beautifully" tells us how she sings, so it modifies the verb "sings" and is an adverb.'],
  ['Grammar & Structure', 'He behaves as if he ___ the owner.', 'were', 'was', 'is', 'has been', 'Use "were" after "as if" in an unreal comparison.'],
];

const oralRows: StaticRow[] = [
  ['Oral Forms', 'Which word has the same vowel sound as the vowel in "seat"?', 'meet', 'sit', 'set', 'sat', '"Seat" and "meet" both have the long /iː/ sound.'],
  ['Oral Forms', 'Which of these words has a different vowel sound: paid, said, bed, head?', 'paid', 'said', 'bed', 'head', '"Paid" has the diphthong /eɪ/. "Said", "bed" and "head" have the short /e/ sound.'],
  ['Oral Forms', 'Which word has the same vowel sound as the vowel in "cart"?', 'heart', 'cat', 'cut', 'cot', '"Cart" and "heart" both have the long /ɑː/ sound.'],
  ['Oral Forms', 'Which of these words has a different vowel sound: put, cut, but, nut?', 'put', 'cut', 'but', 'nut', '"Put" has the short /ʊ/ sound. "Cut", "but" and "nut" have the short /ʌ/ sound.'],
  ['Oral Forms', 'Which word has the same consonant sound as the "ti" in "nation"?', 'machine', 'king', 'gate', 'bottle', 'The "ti" in "nation" and the "ch" in "machine" are both pronounced /ʃ/.'],
  ['Oral Forms', 'Which word has the same consonant sound as the "ch" in "church"?', 'watch', 'ship', 'judge', 'cat', '"Church" and "watch" both contain the /tʃ/ sound.'],
  ['Oral Forms', 'Which word has a different consonant sound from the others?', 'this', 'thin', 'thick', 'think', '"This" begins with the voiced /ð/ sound. The other three words begin with the voiceless /θ/ sound.'],
  ['Oral Forms', 'Which word has the same consonant sound as the "ph" in "photo"?', 'rough', 'rope', 'very', 'goat', 'The "ph" in "photo" and the "gh" in "rough" are both pronounced /f/.'],
  ['Oral Forms', 'Which pair of words are homophones: flower / flour, ship / sheep, cat / cart, live / leave?', 'flower / flour', 'ship / sheep', 'cat / cart', 'live / leave', '"Flower" and "flour" sound the same but are spelt differently and have different meanings.'],
  ['Oral Forms', 'Which pair of words are homophones: break / brake, food / foot, bird / beard, seat / sit?', 'break / brake', 'food / foot', 'bird / beard', 'seat / sit', '"Break" and "brake" sound the same but are spelt differently and have different meanings.'],
  ['Oral Forms', 'Which word rhymes with "moon"?', 'noon', 'mop', 'man', 'mat', '"Moon" and "noon" have the same ending sound /uːn/.'],
  ['Oral Forms', 'Which word rhymes with "rain"?', 'train', 'ran', 'ring', 'run', '"Rain" and "train" have the same ending sound /eɪn/.'],
  ['Oral Forms', 'Which word is stressed on the second syllable?', 'begin', 'table', 'apple', 'doctor', '"Be-GIN" has stress on the second syllable. The other words are stressed on the first syllable.'],
  ['Oral Forms', 'Which word is stressed on the first syllable?', 'photograph', 'photographer', 'photographic', 'photography', '"PHO-to-graph" is stressed on the first syllable. The other forms place the main stress later.'],
  ['Oral Forms', 'In the sentence "The student BOUGHT the book", the word in capitals carries the emphatic stress. Which question does the sentence answer?', 'Did the student steal the book?', 'Who bought the book?', 'What did the student buy?', 'When did the student buy the book?', 'The stress on BOUGHT contrasts buying with stealing, so it answers the question about stealing.'],
  ['Oral Forms', 'In the sentence "The teacher wants MY pen", the word in capitals carries the emphatic stress. Which question does the sentence answer?', 'Does the teacher want his pen?', 'Who wants my pen?', 'What does the teacher want?', 'Where is my pen?', 'The stress on MY contrasts my pen with his pen, so it answers the question about his pen.'],
];

export const englishQuestions: Question[] = [
  ...staticBank('english', 'comp', comprehensionRows),
  ...staticBank('english', 'cloze', clozeRows),
  ...staticBank('english', 'interp', interpretationRows),
  ...staticBank('english', 'syn', synonymRows),
  ...staticBank('english', 'ant', antonymRows),
  ...staticBank('english', 'gram', grammarRows),
  ...staticBank('english', 'oral', oralRows),
];
