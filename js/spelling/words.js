// Spelling lists: the official 2024 Words of the Champions (generated) plus original starter lists.
import { WOC_2024 } from './woc2024.js';
import { WOC_MEANINGS } from './wocMeanings.js';
import { WOC_SENTENCES } from './wocSentences.js';

// Format per word: [word, part of speech, definition, example sentence]

const L1 = [
  ['answer', 'noun', 'a reply to a question', 'Raise your hand if you know the answer.'],
  ['beautiful', 'adjective', 'very pretty to look at', 'The garden is beautiful in spring.'],
  ['because', 'conjunction', 'for the reason that', 'We stayed inside because it was raining.'],
  ['believe', 'verb', 'to think something is true', 'I believe you can win the race.'],
  ['bridge', 'noun', 'a structure built so people can cross over water or a road', 'We walked across the old stone bridge.'],
  ['brought', 'verb', 'carried or took along; the past of bring', 'She brought cookies to the party.'],
  ['calendar', 'noun', 'a chart that shows the days, weeks and months of a year', 'Mark the trip on the calendar.'],
  ['castle', 'noun', 'a large, strong building with thick walls and towers', 'The king lived in a castle on the hill.'],
  ['caught', 'verb', 'grabbed something that was moving; the past of catch', 'Dev caught the ball with one hand.'],
  ['cereal', 'noun', 'a breakfast food made from grain', 'I eat cereal with milk every morning.'],
  ['choose', 'verb', 'to pick from a group', 'You may choose any book you like.'],
  ['circle', 'noun', 'a perfectly round shape', 'Draw a circle around the right answer.'],
  ['climb', 'verb', 'to go up using your hands and feet', 'The kids climb the rope in gym class.'],
  ['different', 'adjective', 'not the same', 'My sister and I like different songs.'],
  ['enough', 'adjective', 'as much as is needed', 'Do we have enough chairs for everyone?'],
  ['every', 'adjective', 'each one in a group', 'Every student got a sticker.'],
  ['favorite', 'adjective', 'liked the best', 'Blue is my favorite color.'],
  ['February', 'noun', 'the second month of the year', 'February is the shortest month.'],
  ['friend', 'noun', 'a person you like and trust', 'My friend sat with me at lunch.'],
  ['guess', 'verb', 'to give an answer without being sure', 'Can you guess what is in the box?'],
  ['half', 'noun', 'one of two equal parts', 'I ate half of the sandwich.'],
  ['heard', 'verb', 'noticed a sound with your ears; the past of hear', 'We heard thunder in the distance.'],
  ['island', 'noun', 'land with water all around it', 'The boat took us to a small island.'],
  ['knife', 'noun', 'a tool with a sharp blade for cutting', 'Use a knife to spread the butter.'],
  ['knock', 'verb', 'to hit a door to let people know you are there', 'Please knock before you come in.'],
  ['laugh', 'verb', 'to make sounds that show something is funny', 'The clown made everyone laugh.'],
  ['library', 'noun', 'a place where books are kept for people to borrow', 'We borrowed three books from the library.'],
  ['minute', 'noun', 'sixty seconds', 'Wait one minute, please.'],
  ['neighbor', 'noun', 'a person who lives near you', 'Our neighbor waters our plants.'],
  ['ocean', 'noun', 'a huge body of salt water', 'Whales swim in the ocean.'],
  ['often', 'adverb', 'many times', 'We often play soccer after school.'],
  ['people', 'noun', 'men, women and children', 'Many people came to the fair.'],
  ['picture', 'noun', 'a drawing, painting or photo', 'She drew a picture of her cat.'],
  ['piece', 'noun', 'a part of something', 'May I have a piece of cake?'],
  ['quiet', 'adjective', 'making little or no noise', 'Please be quiet in the library.'],
  ['rhyme', 'noun', 'words that end with the same sound', 'Can you think of a rhyme for cat?'],
  ['school', 'noun', 'a place where children go to learn', 'The school bus is yellow.'],
  ['science', 'noun', 'the study of the natural world', 'In science class we grew bean plants.'],
  ['special', 'adjective', 'better or different from usual', 'Today is a special day.'],
  ['square', 'noun', 'a shape with four equal sides', 'Fold the paper into a square.'],
  ['surprise', 'noun', 'something you did not expect', 'The party was a big surprise.'],
  ['thought', 'verb', 'used your mind; the past of think', 'I thought hard about the question.'],
  ['through', 'preposition', 'in one side and out the other', 'The train went through the tunnel.'],
  ['tomorrow', 'noun', 'the day after today', 'We have a spelling test tomorrow.'],
  ['weather', 'noun', 'what it is like outside, such as sunny or rainy', 'The weather is warm today.'],
  ['Wednesday', 'noun', 'the day after Tuesday', 'Art class is on Wednesday.'],
  ['whole', 'adjective', 'all of something', 'He ate the whole pizza!'],
  ['woman', 'noun', 'an adult female person', 'The woman read a story to the class.'],
  ['write', 'verb', 'to put words on paper', 'Write your name at the top.'],
  ['young', 'adjective', 'not old', 'The young puppy loved to play.'],
];

const L2 = [
  ['absence', 'noun', 'being away from a place', 'Her absence from class was noticed.'],
  ['accident', 'noun', 'something that happens by chance, often bad', 'Spilling the milk was an accident.'],
  ['achieve', 'verb', 'to succeed in doing something', 'Practice helps you achieve your goals.'],
  ['address', 'noun', 'the place where someone lives', 'Write the address on the envelope.'],
  ['advice', 'noun', 'an idea about what someone should do', 'Grandma gave me good advice.'],
  ['although', 'conjunction', 'even though', 'Although it was cold, we went swimming.'],
  ['appetite', 'noun', 'a wish to eat', 'Running gave me a big appetite.'],
  ['argument', 'noun', 'a disagreement', 'The twins had an argument about the toy.'],
  ['balloon', 'noun', 'a rubber bag that can be filled with air', 'The red balloon floated away.'],
  ['bicycle', 'noun', 'a vehicle with two wheels and pedals', 'I ride my bicycle to the park.'],
  ['breathe', 'verb', 'to take air into your body and let it out', 'Breathe slowly to calm down.'],
  ['business', 'noun', 'the work of making, buying or selling things', 'Her lemonade business earned ten dollars.'],
  ['cafeteria', 'noun', 'a place where people get food and eat', 'We eat lunch in the cafeteria.'],
  ['cinnamon', 'noun', 'a sweet brown spice', 'Mom sprinkled cinnamon on the toast.'],
  ['committee', 'noun', 'a group of people chosen to do a job', 'The committee planned the school dance.'],
  ['conscience', 'noun', 'the feeling inside you that tells right from wrong', 'His conscience told him to return the wallet.'],
  ['courage', 'noun', 'bravery', 'It took courage to sing alone on stage.'],
  ['curious', 'adjective', 'eager to learn or know', 'The curious cat sniffed the box.'],
  ['delicious', 'adjective', 'tasting very good', 'The soup smells delicious.'],
  ['describe', 'verb', 'to tell what something is like', 'Describe your dream house.'],
  ['disappear', 'verb', 'to go out of sight', 'The magician made the coin disappear.'],
  ['embarrass', 'verb', 'to make someone feel shy or uncomfortable', "Please don't embarrass me in front of my friends."],
  ['environment', 'noun', 'the natural world of land, water, air, plants and animals', 'Recycling helps protect the environment.'],
  ['especially', 'adverb', 'more than usual; very much', 'I love fruit, especially mangoes.'],
  ['exercise', 'noun', 'activity that keeps your body healthy', 'Exercise makes your heart strong.'],
  ['familiar', 'adjective', 'well known to you', 'That song sounds familiar.'],
  ['fascinate', 'verb', 'to hold someone\'s attention strongly', 'Volcanoes fascinate my brother.'],
  ['government', 'noun', 'the group of people who run a country, state or city', 'The government built a new road.'],
  ['guarantee', 'noun', 'a promise that something will happen or work', 'The toy comes with a one-year guarantee.'],
  ['humorous', 'adjective', 'funny', 'She told a humorous story about her dog.'],
  ['imagine', 'verb', 'to make a picture in your mind', 'Imagine living on the moon.'],
  ['immediately', 'adverb', 'right away', 'Please come here immediately!'],
  ['knowledge', 'noun', 'the things you know and understand', 'Reading builds knowledge.'],
  ['language', 'noun', 'the words people use to speak and write', 'Spanish is the language my grandma speaks.'],
  ['lightning', 'noun', 'a flash of light in the sky during a storm', 'Lightning lit up the whole sky.'],
  ['mischief', 'noun', 'playful behavior that causes small trouble', 'The puppy got into mischief again.'],
  ['mysterious', 'adjective', 'strange and hard to explain', 'A mysterious note was on my desk.'],
  ['necessary', 'adjective', 'needed', 'Water is necessary for life.'],
  ['nuisance', 'noun', 'something annoying', 'The buzzing fly was a nuisance.'],
  ['occasion', 'noun', 'a special event or time', 'A birthday is a happy occasion.'],
  ['orchestra', 'noun', 'a large group of musicians who play together', 'The orchestra played at the concert.'],
  ['parallel', 'adjective', 'side by side and never meeting', 'Railroad tracks are parallel lines.'],
  ['pleasant', 'adjective', 'nice and enjoyable', 'We had a pleasant walk by the lake.'],
  ['receive', 'verb', 'to get something', 'Did you receive my letter?'],
  ['restaurant', 'noun', 'a place where you buy and eat meals', 'We ate dinner at a new restaurant.'],
  ['rhythm', 'noun', 'a regular, repeated beat', 'Clap to the rhythm of the music.'],
  ['schedule', 'noun', 'a plan that shows when things will happen', 'Check the schedule for the next bus.'],
  ['separate', 'verb', 'to keep or move things apart', 'Separate the red blocks from the blue ones.'],
  ['vacuum', 'noun', 'a machine that sucks up dirt', 'Use the vacuum to clean the rug.'],
  ['vegetable', 'noun', 'a plant or part of a plant that you eat', 'Carrots are my favorite vegetable.'],
];

const L3 = [
  ['accommodate', 'verb', 'to make room for or provide what is needed', 'The hotel can accommodate two hundred guests.'],
  ['acquaintance', 'noun', 'someone you know a little', 'He is an acquaintance from soccer camp.'],
  ['aficionado', 'noun', 'a big fan who knows a lot about something', 'My uncle is a jazz aficionado.'],
  ['apparatus', 'noun', 'equipment used for a special purpose', 'The scientist set up the apparatus.'],
  ['bouillon', 'noun', 'a clear soup or broth', 'Grandpa warmed a cup of chicken bouillon.'],
  ['bureaucracy', 'noun', 'a system with many rules and officials', 'The bureaucracy slowed down the project.'],
  ['camouflage', 'noun', 'colors or patterns that help something hide', "The lizard's camouflage matched the rocks."],
  ['catastrophe', 'noun', 'a sudden, terrible disaster', 'The flood was a catastrophe for the town.'],
  ['chandelier', 'noun', 'a fancy hanging light with many bulbs', 'A crystal chandelier hung in the hall.'],
  ['chrysanthemum', 'noun', 'a garden flower with many thin petals', 'She planted a yellow chrysanthemum.'],
  ['colonel', 'noun', 'a high-ranking military officer', 'The colonel gave the orders.'],
  ['connoisseur', 'noun', 'an expert judge of something, like food or art', 'A cheese connoisseur tasted each sample.'],
  ['conscientious', 'adjective', 'careful to do things well and correctly', 'She is a conscientious student.'],
  ['debris', 'noun', 'scattered broken pieces', 'Debris covered the beach after the storm.'],
  ['dilemma', 'noun', 'a hard choice between two options', 'Choosing between the two puppies was a dilemma.'],
  ['eccentric', 'adjective', 'unusual or a little odd', 'The eccentric inventor wore two hats.'],
  ['entrepreneur', 'noun', 'a person who starts a business', 'The young entrepreneur sold handmade bracelets.'],
  ['exaggerate', 'verb', 'to make something seem bigger than it really is', "Don't exaggerate the size of the fish."],
  ['fluorescent', 'adjective', 'giving off a very bright glow', 'The fluorescent lights hummed overhead.'],
  ['foreign', 'adjective', 'from another country', 'We tasted foreign foods at the fair.'],
  ['gnome', 'noun', 'a small imaginary creature in stories', 'A garden gnome stood by the door.'],
  ['hierarchy', 'noun', 'a ranking from top to bottom', 'Wolves live in a strict hierarchy.'],
  ["hors d'oeuvre", 'noun', 'a small snack served before a meal', "The waiter offered us an hors d'oeuvre."],
  ['idiosyncrasy', 'noun', 'an unusual habit or way of behaving', 'Humming while reading is her idiosyncrasy.'],
  ['kaleidoscope', 'noun', 'a tube with mirrors that shows changing colorful patterns', 'Turn the kaleidoscope to see new shapes.'],
  ['labyrinth', 'noun', 'a maze of winding paths', 'We got lost in the hedge labyrinth.'],
  ['liaison', 'noun', 'a person who helps two groups talk to each other', 'She is the liaison between the school and parents.'],
  ['maneuver', 'noun', 'a skillful movement', 'The pilot made a tricky maneuver.'],
  ['mayonnaise', 'noun', 'a creamy sauce made from eggs and oil', 'Spread mayonnaise on the bread.'],
  ['millennium', 'noun', 'a period of one thousand years', 'A new millennium began in the year 2001.'],
  ['mnemonic', 'noun', 'a trick that helps you remember something', 'A mnemonic helped me memorize the planets.'],
  ['onomatopoeia', 'noun', 'a word that sounds like the noise it names', 'Buzz is an example of onomatopoeia.'],
  ['pharaoh', 'noun', 'a king of ancient Egypt', 'The pharaoh was buried in a pyramid.'],
  ['phenomenon', 'noun', 'something remarkable that can be seen or studied', 'A rainbow is a natural phenomenon.'],
  ['playwright', 'noun', 'a person who writes plays', 'The playwright watched her play open.'],
  ['pneumonia', 'noun', 'a serious illness of the lungs', 'He stayed in bed with pneumonia.'],
  ['questionnaire', 'noun', 'a written list of questions', 'Fill out the questionnaire about your hobbies.'],
  ['rendezvous', 'noun', 'a planned meeting at a certain time and place', 'Our rendezvous point is the big oak tree.'],
  ['reservoir', 'noun', 'a lake used to store water', 'The town gets its water from the reservoir.'],
  ['silhouette', 'noun', 'a dark outline against a light background', 'We saw the silhouette of a cat in the window.'],
  ['sovereign', 'noun', 'a king or queen', 'The sovereign waved from the balcony.'],
  ['surveillance', 'noun', 'a close watch kept over someone or something', 'The bank has video surveillance.'],
  ['symmetry', 'noun', 'matching parts on both sides', "A butterfly's wings show symmetry."],
  ['thesaurus', 'noun', 'a book that lists words with similar meanings', 'Use a thesaurus to find a better word.'],
  ['tsunami', 'noun', 'a giant ocean wave caused by an earthquake', 'The tsunami warning sent everyone uphill.'],
  ['vacillate', 'verb', 'to keep changing your mind', 'I vacillate between pizza and tacos.'],
  ['vengeance', 'noun', 'harm done to pay someone back for a wrong', 'The villain wanted vengeance.'],
  ['vigilant', 'adjective', 'carefully watching for danger', 'The guard stayed vigilant all night.'],
  ['xylophone', 'noun', 'an instrument with wooden bars you hit', 'He played a tune on the xylophone.'],
  ['zucchini', 'noun', 'a long green squash', 'We grilled zucchini for dinner.'],
];

// Beginner words: short, mostly sound-it-out spellings.
const L0 = [
  ['cat', 'noun', 'a small furry pet that says meow', 'The cat sleeps on my bed.'],
  ['dog', 'noun', 'a pet that barks and wags its tail', 'My dog loves to play fetch.'],
  ['sun', 'noun', 'the bright star that lights the day', 'The sun is hot today.'],
  ['hat', 'noun', 'something you wear on your head', 'Dad wears a hat in the sun.'],
  ['bed', 'noun', 'the place where you sleep', 'I go to bed at eight.'],
  ['pig', 'noun', 'a pink farm animal that says oink', 'The pig rolls in the mud.'],
  ['cup', 'noun', 'a small thing you drink from', 'Fill the cup with milk.'],
  ['red', 'adjective', 'the color of a ripe strawberry', 'She has a red ball.'],
  ['run', 'verb', 'to move fast on your feet', 'We run in the park.'],
  ['sit', 'verb', 'to rest on a chair', 'Please sit on the rug.'],
  ['big', 'adjective', 'large; not small', 'An elephant is very big.'],
  ['top', 'noun', 'the highest part of something', 'The bird is on the top of the tree.'],
  ['bus', 'noun', 'a long vehicle that carries many people', 'We ride the bus to school.'],
  ['fan', 'noun', 'a machine that blows air to cool you', 'Turn on the fan, it is hot.'],
  ['map', 'noun', 'a drawing that shows where places are', 'Look at the map to find the zoo.'],
  ['net', 'noun', 'a bag made of strings, used to catch things', 'He caught a fish with a net.'],
  ['box', 'noun', 'a container with flat sides', 'Put the toys in the box.'],
  ['fish', 'noun', 'an animal that swims and breathes underwater', 'A fish swims in the pond.'],
  ['ship', 'noun', 'a very big boat', 'The ship sails across the sea.'],
  ['frog', 'noun', 'a small green animal that hops and croaks', 'The frog jumps into the pond.'],
  ['duck', 'noun', 'a bird that swims and says quack', 'A duck swims in the lake.'],
  ['milk', 'noun', 'a white drink that comes from cows', 'I drink milk with breakfast.'],
  ['jump', 'verb', 'to push off the ground into the air', 'Can you jump over the rope?'],
  ['hand', 'noun', 'the part of your arm with fingers', 'Raise your hand to ask.'],
  ['nest', 'noun', 'a home that birds build for their eggs', 'Three eggs are in the nest.'],
  ['bell', 'noun', 'a metal thing that rings', 'The school bell rings at nine.'],
  ['tree', 'noun', 'a tall plant with a trunk and leaves', 'We sat under a shady tree.'],
  ['book', 'noun', 'pages with words, bound together to read', 'Read me a book, please.'],
  ['moon', 'noun', 'the bright round light in the night sky', 'The moon is full tonight.'],
  ['star', 'noun', 'a tiny twinkling light in the night sky', 'I wish on a star.'],
  ['cake', 'noun', 'a sweet baked treat for birthdays', 'We ate cake at the party.'],
  ['kite', 'noun', 'a toy that flies in the wind on a string', 'Let us fly a kite at the beach.'],
  ['bike', 'noun', 'something with two wheels and pedals that you ride', 'I ride my bike to the park.'],
  ['rain', 'noun', 'water that falls from clouds', 'Take an umbrella, it may rain.'],
  ['boat', 'noun', 'something that floats and carries people on water', 'We rowed the boat across the lake.'],
  ['play', 'verb', 'to have fun with toys or games', 'Can I play outside?'],
  ['ball', 'noun', 'a round toy you throw, kick or bounce', 'Kick the ball to me.'],
  ['blue', 'adjective', 'the color of a clear sky', 'The sky is blue today.'],
  ['green', 'adjective', 'the color of grass', 'Frogs are often green.'],
  ['happy', 'adjective', 'feeling glad', 'I am happy when I see my friends.'],
];

const toWords = arr => arr.map(([w, pos, def, sent]) => ({ w, pos, def, sent }));

const STARTER = 'Starter lists (with meanings and sentences)';
// Starter lists come first so beginners see them at the top.
export const BUILTIN_LISTS = [
  { id: 'starter-0', name: 'Level 0 - Little Bee', emoji: '🐣', group: STARTER, builtin: true, words: toWords(L0) },
  { id: 'starter-1', name: 'Level 1 - Busy Bee', emoji: '🐝', group: STARTER, builtin: true, words: toWords(L1) },
  { id: 'starter-2', name: 'Level 2 - Honey Maker', emoji: '🍯', group: STARTER, builtin: true, words: toWords(L2) },
  { id: 'starter-3', name: 'Level 3 - Queen Bee', emoji: '👑', group: STARTER, builtin: true, words: toWords(L3) },
  // School Study List words get their meanings and sentences from wocMeanings.js and wocSentences.js (offline).
  ...WOC_2024.map(l => ({ ...l, builtin: true, words: l.words.map(w => (WOC_MEANINGS[w.w] ? { ...w, def: WOC_MEANINGS[w.w], sent: WOC_SENTENCES[w.w] } : w)) })),
];

// The big Words of the Champions lists keep their meanings and sentences in separate files, loaded the first time the list
// is opened (so the app does not download about 250 KB of meanings it may never show).
const CHAMP_MEANINGS = {
  'woc24-one-champions': [() => import('./champOne.js'), () => import('./champOneSentences.js')],
  'woc24-two-champions': [() => import('./champTwo.js'), () => import('./champTwoSentences.js')],
  'woc24-three-champions': [() => import('./champThree.js'), () => import('./champThreeSentences.js')],
};
const loaded = new Set();
const extra = new Map(); // word -> meaning from a loaded Champions file

export const meaningsReady = list => !CHAMP_MEANINGS[list.id] || loaded.has(list.id);
export const loadedMeaning = word => extra.get(word);

// Fills in the list's meanings. If the file cannot load (offline before the first visit), the list still works
// and meanings are looked up online as before.
export async function loadMeanings(list) {
  if (meaningsReady(list)) return list;
  try {
    const [meanings, sentences = {}] = (await Promise.all(CHAMP_MEANINGS[list.id].map(load => load()))).map(m => m.default);
    for (const w of BUILTIN_LISTS.find(l => l.id === list.id).words) {
      if (!w.def && meanings[w.w]) w.def = meanings[w.w];
      if (!w.sent && sentences[w.w]) w.sent = sentences[w.w];
      if (w.def) extra.set(w.w, w.def);
    }
  } catch { /* fall back to online lookups */ }
  loaded.add(list.id);
  return list;
}
