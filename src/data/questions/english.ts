import type { Question, StaticRow } from './types';
import { makeQuestion, staticBank } from './helpers';

const VOCAB: [string, boolean, string, string, string, string][] = [
  // word, isSynonym, correct, wrong1, wrong2, wrong3
  ['abundant', true, 'plentiful', 'scarce', 'hidden', 'fragile'],
  ['candid', true, 'frank', 'shy', 'dishonest', 'careless'],
  ['diligent', true, 'hardworking', 'lazy', 'talkative', 'wealthy'],
  ['eloquent', true, 'fluent', 'silent', 'clumsy', 'angry'],
  ['frugal', true, 'thrifty', 'wasteful', 'generous', 'cheerful'],
  ['hostile', true, 'unfriendly', 'helpful', 'calm', 'curious'],
  ['lucid', true, 'clear', 'dark', 'noisy', 'bitter'],
  ['meticulous', true, 'careful', 'reckless', 'impatient', 'cheerful'],
  ['obstinate', true, 'stubborn', 'flexible', 'polite', 'generous'],
  ['placid', true, 'calm', 'violent', 'anxious', 'gloomy'],
  ['reluctant', true, 'unwilling', 'eager', 'proud', 'grateful'],
  ['sceptical', true, 'doubtful', 'certain', 'excited', 'generous'],
  ['tedious', true, 'boring', 'exciting', 'brief', 'useful'],
  ['tranquil', true, 'peaceful', 'stormy', 'crowded', 'noisy'],
  ['vibrant', true, 'lively', 'dull', 'fragile', 'ancient'],
  ['wary', true, 'cautious', 'reckless', 'cheerful', 'careless'],
  ['zealous', true, 'enthusiastic', 'indifferent', 'hostile', 'sleepy'],
  ['ambiguous', true, 'unclear', 'certain', 'brief', 'truthful'],
  ['abundant', false, 'scarce', 'plentiful', 'common', 'ample'],
  ['brave', false, 'cowardly', 'bold', 'fearless', 'daring'],
  ['conceal', false, 'reveal', 'hide', 'cover', 'shield'],
  ['expand', false, 'contract', 'grow', 'stretch', 'enlarge'],
  ['generous', false, 'stingy', 'kind', 'liberal', 'giving'],
  ['humble', false, 'arrogant', 'modest', 'simple', 'meek'],
  ['ancient', false, 'modern', 'old', 'aged', 'antique'],
  ['artificial', false, 'natural', 'fake', 'man-made', 'synthetic'],
  ['praise', false, 'criticise', 'admire', 'commend', 'applaud'],
  ['forbid', false, 'permit', 'ban', 'prohibit', 'prevent'],
  ['transparent', false, 'opaque', 'clear', 'see-through', 'open'],
  ['voluntary', false, 'compulsory', 'optional', 'willing', 'free'],
  ['optimistic', false, 'pessimistic', 'hopeful', 'positive', 'cheerful'],
  ['temporary', false, 'permanent', 'brief', 'short-lived', 'fleeting'],
];

const vocabulary: Question[] = VOCAB.map(([word, synonym, correct, w1, w2, w3], index) =>
  makeQuestion(
    'english',
    `english-vocab-${String(index + 1).padStart(2, '0')}`,
    'Vocabulary',
    synonym
      ? `Choose the word that is nearest in meaning to "${word}".`
      : `Choose the word that is most opposite in meaning to "${word}".`,
    correct,
    [w1, w2, w3],
    synonym
      ? `"${word}" means "${correct}". The other options do not carry the same meaning.`
      : `"${word}" and "${correct}" have opposite meanings. The other options are closer in meaning to "${word}".`,
  ),
);

const grammarRows: StaticRow[] = [
  ['Grammar & Concord', 'Each of the students ___ a locker.', 'has', 'have', 'having', 'are having', '"Each" is singular, so it takes the singular verb "has".'],
  ['Grammar & Concord', 'Neither the teacher nor the students ___ present.', 'were', 'was', 'is', 'has been', 'With "neither...nor", the verb agrees with the nearer subject, "students" (plural).'],
  ['Grammar & Concord', 'The news ___ surprising.', 'was', 'were', 'have been', 'are', '"News" looks plural but is an uncountable singular noun.'],
  ['Grammar & Concord', 'Ten kilometres ___ a long walk.', 'is', 'are', 'were', 'have been', 'A distance seen as one amount takes a singular verb.'],
  ['Grammar & Concord', 'If I ___ you, I would apologise.', 'were', 'was', 'am', 'would be', 'Use "were" in the unreal conditional "If I were you".'],
  ['Grammar & Concord', 'By the time we arrived, the film ___.', 'had started', 'has started', 'starts', 'will start', 'The past perfect shows an action completed before another past action.'],
  ['Grammar & Concord', 'He is the tallest boy in the class, ___?', "isn't he", "is he", "doesn't he", "hasn't he", 'The statement uses "is" and is positive, so the tag is negative: "isn\'t he?".'],
  ['Grammar & Concord', 'Hardly had she sat down ___ the bell rang.', 'when', 'than', 'then', 'that', 'The fixed pattern is "Hardly had... when...".'],
  ['Grammar & Concord', 'It is time we ___ a decision.', 'made', 'make', 'will make', 'have made', 'After "It is time", use the past simple for present meaning.'],
  ['Grammar & Concord', 'Many a student ___ made this mistake.', 'has', 'have', 'are', 'were', '"Many a" is followed by a singular noun and a singular verb.'],
  ['Grammar & Concord', 'The number of applicants ___ increased.', 'has', 'have', 'are', 'were', '"The number of" takes a singular verb.'],
  ['Grammar & Concord', 'A flock of birds ___ flying overhead.', 'was', 'were', 'have been', 'are', 'The subject is the collective noun "flock", which is singular here.'],
  ['Grammar & Concord', 'He behaves as if he ___ the owner.', 'were', 'was', 'is', 'has been', 'Use "were" after "as if" in an unreal comparison.'],
  ['Grammar & Concord', 'No sooner had they left ___ it began to rain.', 'than', 'when', 'then', 'that', 'The fixed pattern is "No sooner had... than...".'],
  ['Grammar & Concord', 'The students have finished, ___?', "haven't they", "have they", "don't they", "didn't they", 'The statement uses "have" and is positive, so the tag is negative: "haven\'t they?".'],
  ['Grammar & Concord', 'She asked me where I ___.', 'lived', 'live', 'am living', 'will live', 'In reported speech, the present tense usually shifts back to the past.'],
  ['Grammar & Concord', 'This is the man ___ car was stolen.', 'whose', 'who', 'which', 'whom', '"Whose" shows possession before a noun.'],
  ['Grammar & Concord', 'The book, ___ I bought yesterday, is interesting.', 'which', 'who', 'whose', 'whom', 'Use "which" for a thing in a relative clause.'],
];

const prepositionRows: StaticRow[] = [
  ['Prepositions', 'She is good ___ mathematics.', 'at', 'in', 'on', 'for', 'The correct collocation is "good at" a skill or subject.'],
  ['Prepositions', 'He is married ___ my cousin.', 'to', 'with', 'by', 'for', 'The correct collocation is "married to" someone.'],
  ['Prepositions', 'The thief was accused ___ stealing.', 'of', 'for', 'with', 'about', 'The correct pattern is "accused of" a crime.'],
  ['Prepositions', 'We congratulated her ___ her success.', 'on', 'for', 'about', 'with', 'The correct pattern is "congratulate someone on" something.'],
  ['Prepositions', 'The medicine is effective ___ malaria.', 'against', 'for', 'on', 'with', '"Effective against" means it works to fight the disease.'],
  ['Prepositions', 'He is not capable ___ doing the work.', 'of', 'to', 'for', 'in', 'The correct pattern is "capable of" doing something.'],
  ['Prepositions', 'She insisted ___ paying.', 'on', 'to', 'for', 'about', 'The correct pattern is "insist on" doing something.'],
  ['Prepositions', 'The teacher was angry ___ the noise.', 'about', 'on', 'to', 'of', 'We are "angry about" a situation or thing.'],
  ['Prepositions', 'The book consists ___ ten chapters.', 'of', 'in', 'with', 'from', 'The correct pattern is "consist of" parts.'],
  ['Prepositions', 'He arrived ___ the airport at 6 a.m.', 'at', 'in', 'on', 'to', 'Use "arrive at" a building or small place; "arrive in" a city or country.'],
  ['Prepositions', 'The meeting was postponed ___ next week.', 'until', 'at', 'in', 'for', 'The correct pattern is "postponed until" a later time.'],
  ['Prepositions', 'He is different ___ his brother.', 'from', 'than', 'to', 'with', 'The standard pattern is "different from".'],
];

const idiomRows: StaticRow[] = [
  ['Idioms & Expressions', 'What does "to bury the hatchet" mean?', 'To make peace after a quarrel', 'To hide a weapon', 'To dig a deep hole', 'To start a fight', 'Burying the hatchet is an idiom for ending a quarrel and making peace.'],
  ['Idioms & Expressions', 'What does "to beat about the bush" mean?', 'To avoid the main point', 'To search for food', 'To work very hard', 'To speak very loudly', 'The idiom describes someone who avoids coming to the main issue.'],
  ['Idioms & Expressions', 'What does "to be in hot water" mean?', 'To be in trouble', 'To be very warm', 'To be relaxing', 'To be confused', 'Being in hot water means being in a difficult or troublesome situation.'],
  ['Idioms & Expressions', 'What does "once in a blue moon" mean?', 'Very rarely', 'Every night', 'Very quickly', 'At noon', 'The idiom describes something that happens very seldom.'],
  ['Idioms & Expressions', 'What does "to spill the beans" mean?', 'To reveal a secret', 'To waste food', 'To make a mess', 'To tell a lie', 'Spilling the beans means letting a secret out.'],
  ['Idioms & Expressions', 'What does "a blessing in disguise" mean?', 'Something that seems bad but turns out well', 'A gift wrapped in secret', 'A prayer said quietly', 'A sudden accident', 'The idiom describes a hidden benefit from something that first looked unlucky.'],
  ['Idioms & Expressions', 'What does "to cost an arm and a leg" mean?', 'To be very expensive', 'To be painful', 'To be cheap', 'To be dangerous', 'The idiom means something costs a lot of money.'],
  ['Idioms & Expressions', 'What does "to turn a deaf ear" mean?', 'To ignore what is said', 'To lose your hearing', 'To listen closely', 'To speak softly', 'Turning a deaf ear means refusing to listen or pay attention.'],
  ['Idioms & Expressions', 'What does "to smell a rat" mean?', 'To suspect something is wrong', 'To keep a pet', 'To clean a kitchen', 'To feel hungry', 'Smelling a rat means suspecting trickery or a problem.'],
  ['Idioms & Expressions', 'What does "to make hay while the sun shines" mean?', 'To use an opportunity while it lasts', 'To farm in dry weather', 'To rest after hard work', 'To waste a sunny day', 'The idiom encourages you to act while conditions are favourable.'],
];

const oralRows: StaticRow[] = [
  ['Oral English', 'How many syllables are in the word "beautiful"?', 'Three', 'Two', 'Four', 'Five', '"Beau-ti-ful" has three syllables.'],
  ['Oral English', 'Which word is stressed on the second syllable?', 'begin', 'table', 'apple', 'doctor', '"Be-GIN" has stress on the second syllable; the other words are stressed first.'],
  ['Oral English', 'Which word has the same vowel sound as "seat"?', 'meet', 'sit', 'set', 'sat', '"Seat" and "meet" both have the long /iː/ sound.'],
  ['Oral English', 'Which word contains a diphthong?', 'boy', 'bit', 'bet', 'book', '"Boy" contains the diphthong /ɔɪ/, a glide from one vowel sound to another.'],
  ['Oral English', 'In "photograph", where does the main stress fall?', 'First syllable', 'Second syllable', 'Third syllable', 'Last syllable', '"PHO-to-graph" is stressed on the first syllable, unlike "pho-TO-gra-pher".'],
  ['Oral English', 'Which pair are homophones?', 'flower / flour', 'ship / sheep', 'cat / cart', 'live / leave', 'Homophones sound the same but differ in spelling and meaning: "flower" and "flour".'],
  ['Oral English', 'Which word contains the /ʃ/ sound?', 'nation', 'king', 'gate', 'bottle', 'The "ti" in "nation" is pronounced /ʃ/, as in "sh".'],
  ['Oral English', 'Which word has a silent letter?', 'knee', 'cat', 'book', 'table', 'The "k" in "knee" is silent.'],
  ['Oral English', 'How many consonant sounds are in the word "cat"?', 'Two', 'One', 'Three', 'Four', '"Cat" has two consonant sounds: /k/ and /t/. The middle sound is a vowel.'],
  ['Oral English', 'Which word is stressed on the first syllable?', 'TAble', 'aBOVE', 'beGIN', 'reCEIVE', '"TA-ble" is stressed on the first syllable; the other words are stressed on the second.'],
];

export const englishQuestions: Question[] = [
  ...vocabulary,
  ...staticBank('english', 'grammar', grammarRows),
  ...staticBank('english', 'prep', prepositionRows),
  ...staticBank('english', 'idiom', idiomRows),
  ...staticBank('english', 'oral', oralRows),
];
