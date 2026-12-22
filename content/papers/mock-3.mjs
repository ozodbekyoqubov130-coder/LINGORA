// Mock test 3 in the format of IELTS Academic: listening, reading and writing. Written for Lingora. It is not official material.
// Invented: every person, place and study, except the history of paper (reading 1), the tapping experiment (reading 3) and the
// building traditions in listening 4, which are matters of public record.
import { gap, heading, mc, pick, script, tf, TFNG, yn, YNNG } from './kit.mjs'

const event = pick('G'), title = heading(8), person = pick('C'), para = pick('G')

export const listening3 = {
  slug: 'exam-listening-3', kind: 'listening', level: 'B2', exam: true, title: 'Listening paper 3', minutes: 40,
  parts: [
    {
      title: 'Part 1', intro: 'You will hear a man phoning a railway company about a bag he has lost.',
      lines: script(`
        Clerk: Lost property office, good morning.
        Passenger: Good morning. I left a bag on one of your trains yesterday evening, and I’m hoping that somebody has found it.
        Clerk: I’m sorry to hear that. Let’s see what we can do. Can I have your name first?
        Passenger: Daniel Whitlock. That’s W, H, I, T, L, O, C, K.
        Clerk: Thank you. And which train was it?
        Passenger: The quarter to six from the airport. It goes all the way to the coast, but I got off before that, at Castle Street.
        Clerk: Castle Street. Do you remember which part of the train you were in?
        Passenger: I’d booked a seat in coach four, but it was full of people with suitcases, so I went and sat in coach seven.
        Clerk: So we should look in seven. Good. Now, what does the bag look like?
        Passenger: It’s a sports bag, quite big. It’s dark green. It looks black in the evening, so somebody may have written that down.
        Clerk: I’ll search for both. And what was in it?
        Passenger: Luckily I had my computer on my knees. In the bag there was a grey jacket, quite an old one, and a pair of running shoes. And my camera. That’s the thing I’m really worried about.
        Clerk: I understand. Is there anything on the outside that would help us? A name, perhaps?
        Passenger: There’s no name, I’m afraid. But there’s a label on the handle, made of wood, in the shape of a fish. My daughter made it at school.
        Clerk: A wooden fish. Well, there can’t be many of those. And what number can we call you on?
        Passenger: It’s oh seven seven, three one five, nine oh four.
        Clerk: Nine four oh?
        Passenger: No, nine oh four.
        Clerk: Got it. Now, I can’t see it on the list yet, but that doesn’t mean much. The bags from the coast only reach us after two days. If it’s been handed in, we’ll know by Thursday.
        Passenger: And how long do you keep things?
        Clerk: It used to be three months, but we ran out of space, so now it’s sixty days. After that they’re sold, and the money goes to a children’s hospital.
        Passenger: And if you find it, can I just come and fetch it?
        Clerk: Yes, we’re open from eight to six. You’ll need to show us your passport. And there’s a charge of five pounds.
        Passenger: That’s fine. I’d pay a lot more than that to see my photographs again.
        Clerk: I’m sure. I’ll call you as soon as I hear anything.`),
      groups: [{ from: 1, to: 10, instruction: 'Complete the form. Write ONE WORD OR A NUMBER for each answer.' }],
    },
    {
      title: 'Part 2', intro: 'You will hear a radio presenter talking to the organiser of a food festival in a town called Carrow.',
      lines: script(`
        Presenter: Now, if you’re hungry, stay with us, because the Carrow Food Week begins on Saturday, and its organiser, Tessa Bright, is here with me. Tessa, how did it all start?
        Tessa: With bad news, actually. Seven years ago the biscuit factory closed, and two hundred people were suddenly at home. A few of them began baking in a garage and selling bread to their neighbours. Then others joined in with jam, cheese and so on. The town council only noticed us in the third year.
        Presenter: And now you have thirty thousand visitors. Is there anything different this time?
        Tessa: The market’s where it always is, in the main square, and it lasts seven days, as before. But until now everything happened in the town itself. This year six of the villages around us have their own events, and there’s a free bus to take you there.
        Presenter: Do people need tickets?
        Tessa: Not for the market, you just walk in. The big dinner on the last evening sold out in an hour, so I’m afraid it’s too late for that. What I’d really advise your listeners to do today is book a place in one of the cooking classes. We’ve only got about forty left.
        Presenter: One thing I’ve always wondered. What happens to all the food that isn’t sold?
        Tessa: Good question. In the first years it went to a farm, for the pigs. Then somebody pointed out that most of it was perfectly good for people. So now our volunteers collect it every evening and turn it into soup, and at lunchtime the next day anyone can have a bowl of it for nothing.
        Presenter: I like that. And what’s the best way to get to you?
        Tessa: Please don’t drive, because half the car park is full of tents. The free bus only goes between the town and the villages, so it won’t help you to reach us. But the railway station is two minutes from the square. Take the train, and you’ll smell the bread before you see it.
        Presenter: Now, there are more than fifty events. Can you pick out a few for us?
        Tessa: I’ll try. There’s one called Bread Hour, and it’s for people who are serious. You join the bakers when they begin work, and that’s at four o’clock. In the morning, I mean. You’ll be finished before most people are awake.
        Presenter: That’s not for me! What else?
        Tessa: The Spice Table is wonderful. Mrs Karimova makes rice dishes from Samarkand. She explains everything in Uzbek, and her son repeats it in English. So you can learn some words as well as a recipe.
        Presenter: Lovely.
        Tessa: Then there’s Wild Kitchen. You’ll need strong shoes for that one. You spend two hours going through the forest with a guide, collecting leaves and mushrooms, and only then do you start to cook.
        Presenter: And I see there’s something called the Big Pot.
        Tessa: Yes, that’s on Wednesday. Ten teams make the same soup, and the public decides whose is the best. The winners go home with a new oven, so they do take it rather seriously.
        Presenter: And is there something for families?
        Tessa: Every day at three, in the library. It’s called Small Hands. You have to be between five and ten years old to join in. Parents may watch, but they’re not allowed to touch anything.
        Presenter: Quite right too. Tessa Bright, thank you very much.`),
      groups: [
        { from: 11, to: 15, instruction: 'Choose the correct answer.' },
        { from: 16, to: 20, instruction: 'What is special about each event? Choose the correct letter, A–G. There are two letters you do not need.', list: ['A  It is only for children.', 'B  It is held on a boat.', 'C  It begins very early.', 'D  It includes a walk.', 'E  It is given in two languages.', 'F  It is cancelled if it rains.', 'G  There is a prize.'] },
      ],
    },
    {
      title: 'Part 3', intro: 'You will hear two geography students, Mina and Jack, discussing a project about a beach with their tutor.',
      lines: script(`
        Tutor: Come in, sit down. So you’re going to study how the sea is changing the beach at Sandling. Why there? There are bigger beaches.
        Mina: There are, and prettier ones too. But the local library has a set of photographs of Sandling, taken from the same place every ten years since nineteen twenty. We couldn’t find anything like that for another beach.
        Tutor: That’s an excellent reason. And you’ve been there already, I hear.
        Jack: Last Friday, yes. It wasn’t a great success.
        Tutor: Was it the weather?
        Jack: No, the sun was shining. We just didn’t look at the tide table. When we arrived there was hardly any beach at all, only water, right up to the wall. So we had an ice cream and went home again.
        Tutor: Well, everyone does that once. What are you going to measure with?
        Jack: I’d like to use a drone. My cousin’s got one, and you can make a map of the whole beach in ten minutes.
        Tutor: You can, but you’d need permission, because it’s a protected area, and that takes months. To be honest, a long tape and two wooden poles will tell you what you need to know. People have measured beaches like that for a century.
        Mina: That’s what I said. But there’s something that’s been bothering me. The old photographs were all taken in July, and we’re going in February. Storms carry the sand away in winter, and then it comes back in summer.
        Tutor: Go on.
        Mina: So if our beach is narrower than the one in the pictures, that might not mean anything. It might just be February.
        Tutor: That’s the best thing either of you has said so far. You can’t wait until July, so describe the problem in your report, and be careful with your conclusion.
        Jack: We’d also like to interview somebody. We thought of the tourist office, but they’d only tell us how lovely it all is.
        Mina: And the engineer from the council never answers our emails. But there’s a woman who runs the café on the beach. She’s had to move it back from the sea twice in thirty years.
        Tutor: Then she’s the one to talk to. Now, take me through the day itself. What will you do first?
        Jack: We’ll draw a straight line from the bottom of the cliff to the water, and mark it with flags, one every five metres.
        Tutor: Good. Not stones, because you’d never find them again.
        Mina: Then we measure the slope between each flag and the next one. That’s what the poles are for.
        Jack: After that we collect some sand from each point. I was going to put it in plastic bags.
        Tutor: They always break. Use jars, and write the number on the glass, not on the lid. Lids get mixed up.
        Jack: Jars. OK.
        Mina: And we have to take our own photograph from the same place as the old ones. It turns out that they were taken from the steps of the lighthouse.
        Tutor: Is that open to the public?
        Mina: The steps are, yes. I’ve checked.
        Tutor: Perfect. One last piece of advice, and it comes from bitter experience. Before you leave the beach, sit down and copy all your figures into a second notebook. And then don’t carry both of them in the same bag.
        Jack: Did you lose yours?
        Tutor: A wave took it. Three days of work, and I can still see it floating away.`),
      groups: [
        { from: 21, to: 25, instruction: 'Choose the correct answer.' },
        { from: 26, to: 30, instruction: 'Complete the plan for the day. Write ONE WORD ONLY for each answer.' },
      ],
    },
    {
      title: 'Part 4', intro: 'You will hear part of a lecture about traditional buildings and earthquakes.',
      lines: script(`
        Lecturer: Engineers have a saying: earthquakes don’t kill people, buildings do. It isn’t quite true, but it’s a good place to begin. Today I want to look at how people built in dangerous places before there were any engineers, and to ask what we can still learn from them.
        Lecturer: These builders had no formulas and no computers. What they had was time. Every strong earthquake was a kind of examination. The houses that fell down weren’t copied, and those that stayed up were. So, over the centuries, builders learned from their failures, and the results are often surprisingly clever.
        Lecturer: Let’s start in Peru. The walls of the Incas are famous because the stones fit so closely that you can’t push a knife between them. What’s less well known is that there’s no mortar, nothing to stick them together. During an earthquake the stones can move a little, and then they settle back into their places. And if you look carefully, you’ll see that the walls aren’t vertical. They lean inwards, and the doors are narrower at the top than at the bottom. All of that makes them harder to knock over.
        Lecturer: Now to Japan, and its tall wooden towers, the pagodas. Some of them have stood for more than a thousand years in one of the most active earthquake zones on earth. The secret is that the floors aren’t fixed firmly to one another. When the ground shakes, one floor moves to the left while the next one moves to the right, so that the whole tower bends like a snake. Historical records mention very few pagodas that were brought down by earthquakes. A far greater enemy was fire, which destroyed a large number of them.
        Lecturer: In the mountains of Kashmir you find a third solution. People there build a frame of wood, divide it into many small spaces, and fill each space with stones and mud. After an earthquake such a wall looks terrible, because it’s covered with small cracks. But that’s precisely the point. Each of those cracks has used up a little of the energy, and the wall is still standing. In the earthquake of two thousand and five, many of these houses survived while newer ones beside them collapsed.
        Lecturer: Something similar was known in Central Asia. In the old towns of Uzbekistan you can still see houses with a wooden frame, sometimes a double one, filled with mud brick. And in some of the great monuments of Bukhara and Khiva, builders placed a layer of reeds between the base of the building and the walls. It kept out the damp, but many engineers believe that it also worked as a cushion when the ground moved.
        Lecturer: I should say a word about Tashkent. The earthquake of April nineteen sixty-six wasn’t one of the strongest of the century, but it came from a point only a few kilometres below the city centre. The number of dead was low, fortunately. But about three hundred thousand people were left homeless, and most of the old town had to be replaced. Much of the city that you see there today dates from the years that followed.
        Lecturer: So what about modern buildings? It’s interesting that some of our newest ideas look rather like the old ones. Many hospitals in earthquake zones now stand on thick blocks made of rubber and steel. The ground moves, the blocks bend, and the building above them hardly notices. The builders of Bukhara would have understood that at once.
        Lecturer: Finally, a warning. In many regions the traditional methods have been given up in favour of concrete. Good concrete is an excellent material. Bad concrete, with too little steel in it, is heavy and it breaks suddenly. So why did people change? When researchers asked, the answer was seldom safety. It was that a concrete house was a sign of wealth, while a wooden one meant that you were poor. If we want people to build safely, then, it isn’t enough to give them the right numbers. We also have to understand what a house says about its owner.`),
      groups: [{ from: 31, to: 40, instruction: 'Complete the notes. Write ONE WORD ONLY for each answer.' }],
    },
  ],
  questions: [[
    gap('Passenger: Daniel ___', 'Whitlock', 'That’s W, H, I, T, L, O, C, K.'),
    gap('Left the train at: ___ Street', 'Castle', 'I got off before that, at Castle Street'),
    gap('Was sitting in coach: ___', ['7', 'seven'], 'so I went and sat in coach seven'),
    gap('Colour of the bag: dark ___', 'green', 'It’s dark green.'),
    gap('In the bag: a grey ___ and running shoes', ['jacket', 'a jacket'], 'In the bag there was a grey jacket'),
    gap('Most important thing in the bag: his ___', ['camera', 'a camera'], 'And my camera. That’s the thing I’m really worried about.'),
    gap('On the handle: a wooden ___', 'fish', 'made of wood, in the shape of a fish'),
    gap('Telephone: 077 315 ___', ['904', '9 0 4', 'nine oh four', 'nine zero four'], 'It’s oh seven seven, three one five, nine oh four.'),
    gap('Things are kept for ___ days', ['60', 'sixty'], 'so now it’s sixty days'),
    gap('To collect the bag, he must bring his ___', ['passport', 'a passport'], 'You’ll need to show us your passport.'),
  ], [
    mc('The food week was started by', ['the town council.', 'people who had lost their jobs.', 'a group of farmers.'], 1, 'Seven years ago the biscuit factory closed, and two hundred people were suddenly at home.'),
    mc('What is new this year?', ['The market is in a different place.', 'The festival lasts longer.', 'There are events outside the town.'], 2, 'This year six of the villages around us have their own events'),
    mc('Tessa advises listeners to book now for', ['a cooking class.', 'the market.', 'the last dinner.'], 0, 'book a place in one of the cooking classes'),
    mc('Food that is not sold is now', ['given to animals.', 'made into soup.', 'sold at a lower price.'], 1, 'our volunteers collect it every evening and turn it into soup'),
    mc('What is the best way to reach Carrow?', ['By car', 'By bus', 'By train'], 2, 'Take the train, and you’ll smell the bread before you see it.'),
    event('Bread Hour', 'C', 'that’s at four o’clock. In the morning, I mean.'),
    event('The Spice Table', 'E', 'She explains everything in Uzbek, and her son repeats it in English.'),
    event('Wild Kitchen', 'D', 'You spend two hours going through the forest with a guide'),
    event('The Big Pot', 'G', 'The winners go home with a new oven'),
    event('Small Hands', 'A', 'You have to be between five and ten years old to join in.'),
  ], [
    mc('Why did the students choose Sandling?', ['It is a large beach.', 'It is close to the university.', 'There are old pictures of it.'], 2, 'the local library has a set of photographs of Sandling, taken from the same place every ten years since nineteen twenty'),
    mc('Their first visit was not successful because', ['the weather was bad.', 'the water was too high.', 'they had forgotten their equipment.'], 1, 'When we arrived there was hardly any beach at all, only water'),
    mc('What does the tutor think about using a drone?', ['Simple equipment is good enough.', 'It would be too expensive.', 'It would give the wrong results.'], 0, 'a long tape and two wooden poles will tell you what you need to know'),
    mc('Mina is worried because', ['they do not have enough photographs.', 'storms may prevent their next visit.', 'beaches change with the seasons.'], 2, 'Storms carry the sand away in winter, and then it comes back in summer.'),
    mc('Who will they interview?', ['The owner of a café', 'An engineer', 'Somebody from the tourist office'], 0, 'there’s a woman who runs the café on the beach'),
    gap('1. Mark a line from the cliff to the water with ___', 'flags', 'mark it with flags, one every five metres'),
    gap('2. Measure the ___ between the points', 'slope', 'Then we measure the slope between each flag and the next one.'),
    gap('3. Collect sand in ___', 'jars', 'Use jars, and write the number on the glass'),
    gap('4. Take a photograph from the steps of the ___', 'lighthouse', 'they were taken from the steps of the lighthouse'),
    gap('5. Copy all the figures into a second ___', 'notebook', 'copy all your figures into a second notebook'),
  ], [
    gap('Early builders had no formulas, but they learned from their ___', ['failures', 'failure'], 'builders learned from their failures'),
    gap('Peru: there is no ___ between the stones', 'mortar', 'there’s no mortar, nothing to stick them together'),
    gap('Peru: the walls lean ___', ['inwards', 'inward', 'in'], 'They lean inwards'),
    gap('Japan: in an earthquake a pagoda bends like a ___', 'snake', 'the whole tower bends like a snake'),
    gap('Japan: many more pagodas were destroyed by ___', ['fire', 'fires'], 'A far greater enemy was fire'),
    gap('Kashmir: small ___ in the wall use up energy', 'cracks', 'Each of those cracks has used up a little of the energy'),
    gap('Bukhara and Khiva: a layer of ___ under the walls', ['reeds', 'reed'], 'a layer of reeds between the base of the building and the walls'),
    gap('Tashkent, 1966: about 300,000 people became ___', 'homeless', 'about three hundred thousand people were left homeless'),
    gap('Modern hospitals may stand on blocks of steel and ___', 'rubber', 'thick blocks made of rubber and steel'),
    gap('Many people chose concrete houses because they were a sign of ___', 'wealth', 'a concrete house was a sign of wealth'),
  ]],
}

export const reading3 = {
  slug: 'exam-reading-3', kind: 'reading', level: 'B2', exam: true, title: 'Reading paper 3', minutes: 60,
  parts: [
    {
      title: 'How Paper Came West',
      paragraphs: [
        'In the year 105, according to the official history of the Han dynasty, a servant of the Chinese court named Cai Lun presented the emperor with a new material for writing on. It was made from the bark of trees, old rags and worn-out fishing nets, and it was much lighter than strips of bamboo and much cheaper than silk. Cai Lun is therefore remembered as the inventor of paper. He was probably not the first to make it, since archaeologists have found scraps that are around two centuries older, but he seems to have improved the method and, above all, to have persuaded the powerful that it was worth having.',
        'The principle has hardly changed since. Plant fibres are soaked and beaten in water until they separate. A fine screen is dipped into the mixture and lifted out, the water runs away, and the fibres that remain on the screen lock together as they dry. It is a simple process once somebody has shown it to you, and for several hundred years that was exactly the difficulty.',
        'The traditional account of how the secret left China is a dramatic one. In 751 an Arab army defeated a Chinese force near the river Talas, in Central Asia, and among the prisoners, it is said, were men who knew how to make paper. They were taken to Samarkand and put to work there. The story was written down some three centuries after the battle, and most historians now treat it with caution. A small bundle of letters found near the western end of the Great Wall, sent by merchants from the region of Samarkand early in the fourth century, is written on paper. It seems more likely that the material travelled gradually along the trade routes, with traders and Buddhist monks, than that it arrived on a single day with a column of prisoners.',
        'What is not in doubt is that Samarkand made paper extremely well. The city had fast streams to drive its hammers and farmland that produced flax and hemp. Its craftsmen coated each sheet with starch and rubbed it with a smooth stone until it shone, so that the reed pens used for Arabic and Persian could slide across it without catching. For centuries “paper of Samarkand” was a mark of quality in markets thousands of kilometres away.',
        'By the end of the eighth century there was a paper mill in Baghdad, and the offices of the caliph soon became its most important customers. Their reason had little to do with price. Ink could be scraped off parchment, which is made from the skins of animals, and a clever criminal could then change a tax record or an order. Paper drank the ink, and any attempt to remove it left a visible scar. Before long a whole street of the city was occupied by sellers of paper and books, and scholars had a cheap and plentiful surface on which to argue with one another.',
        'Europe learned the craft from the Muslim world, first in Spain and then in Italy, and it was not welcomed by everybody. In 1231 the emperor Frederick II ordered that official documents should be written on parchment, because he did not expect paper to last. The Italian town of Fabriano did much to change such opinions. In the thirteenth century its papermakers began to protect their sheets with a kind of glue boiled from the skins of animals, which made them stronger and less attractive to insects. They also bent a piece of wire into the shape of a letter or a flower and fixed it to the screen, so that it left a pale mark in every sheet. Buyers could hold the paper up to the light and see who had made it.',
        'After the invention of printing, demand grew faster than supply. Paper was still made from old clothes, and by the eighteenth century there were simply not enough of them. Rags were collected from door to door, and governments forbade people to sell them abroad. An English law that required the dead to be buried in wool had been passed in order to help the wool trade, but it also kept a good deal of linen out of the ground and available for the mills. The way out had been pointed out in 1719 by the French scientist Réaumur, who noticed that wasps build their nests from a material very like paper, and that they do it by chewing wood. More than a century went by before a machine could do the same. When it did, in the 1840s, paper became so cheap that a newspaper could be bought in the morning and thrown away at night.',
        'There was a price to pay. Paper made in this way contained acid, which slowly turned it yellow and then ate it from within, and librarians have watched books printed around 1900 fall to pieces in their hands. Meanwhile, manuscripts written on the rag paper of Samarkand a thousand years ago are still strong, still flexible and still perfectly easy to read. Frederick II, it appears, had been worried about the wrong kind.',
      ],
      groups: [
        { from: 1, to: 7, instruction: TFNG },
        { from: 8, to: 13, instruction: 'Complete the notes. Write ONE WORD ONLY from the text for each answer.' },
      ],
    },
    {
      title: 'The Loud Sea',
      paragraphs: [
        { label: 'A', text: 'For a long time it was taken for granted that the sea was a quiet place. A famous film of the 1950s about life underwater was even called The Silent World. The truth is that the human ear, which is made to work in air, is simply a poor instrument below the surface. When scientists began to lower microphones into the water, they heard an orchestra. Shrimps crackle like burning wood. Fish grunt, drum and click, some of them so loudly that people who live on boats complain about the noise at night. And in the background, across whole oceans, there are the long, slow songs of the whales.' },
        { label: 'B', text: 'None of these animals is making a noise for nothing. Light is soon swallowed by water, and a few hundred metres down it is almost completely dark. Even near the surface a swimmer can rarely see further than the length of a large building. Sound, by contrast, travels more than four times as fast in water as it does in air, and it goes much further. So the creatures of the sea have come to depend on it for almost everything that we do with our eyes. They use it to find food, to avoid being food, to keep a family together in the dark and to choose a partner. “To deafen a whale,” says the marine biologist Astrid Nyhus, “is like blinding an eagle.”' },
        { label: 'C', text: 'Over the last sixty years a new instrument has joined the orchestra, and it is drowning out all the others. Some sixty thousand cargo ships are now at work on the oceans. Most of their noise does not come from the engine, as one might suppose, but from the propeller. As it turns, it creates thousands of tiny bubbles, and each of them collapses with a crack. Added together they produce a deep, steady roar, at exactly the pitch that large whales use to talk to one another. In some regions the background noise has doubled in every decade since the 1960s. To this must be added the building of wind farms and the air guns that are fired at the sea bed, day and night, in the search for oil.' },
        { label: 'D', text: 'It is difficult to prove what this does to an animal, because there is hardly any quiet water left for comparison. Nyhus owes her best results to a piece of luck. Three years ago a narrow strait in which she had been recording whales was closed for eleven days, after a ship had run aground there. The noise fell by three quarters. Within two days the whales, which had been calling in short, loud bursts, returned to longer and more varied songs, and samples of their droppings showed that the level of stress hormones in their bodies had dropped sharply. When the ships came back, so did the shouting. “I had supposed that they were used to it,” she says. “They were only putting up with it.”' },
        { label: 'E', text: 'Much of the noise could be avoided with knowledge that is already available. Paulo Mendes, who designs ships, points out that navies have been building silent propellers for generations, since a submarine that can be heard can also be sunk. A bubble is wasted energy, he adds, so that a quieter ship generally burns less fuel. Even old vessels can do something: a cargo ship that reduces its speed by a fifth makes less than half the noise. A few ports have started to charge quiet ships less than loud ones. In Mendes’s opinion that will achieve more than any number of films about whales, because it speaks to owners in the only language that all of them understand.' },
        { label: 'F', text: 'Keiko Arai, who advises governments on the protection of the sea, warns against expecting too much too soon. Nobody can say how quiet the ocean ought to be, because nobody was recording it before the ships came, and a rule that cannot name a figure is easy to ignore. All the same, she regards noise as the most encouraging problem on her desk. Plastic will be with us for centuries, and the chemicals of the last century are still being found in the ice. Noise leaves nothing behind. “If every ship stopped tonight,” Arai says, “the sea would be clean of it tomorrow morning. I cannot think of any other kind of pollution of which that is true.”' },
      ],
      groups: [
        { from: 14, to: 19, instruction: 'The text has six paragraphs, A–F. Choose the correct heading for each paragraph from the list. There are two headings you do not need.', list: ['i  A problem that could vanish overnight', 'ii  Learning from an accident', 'iii  Why whales are moving to new areas', 'iv  Quieter ships are already possible', 'v  An old belief that was wrong', 'vi  The high cost of underwater research', 'vii  Hearing in place of seeing', 'viii  Where the noise comes from'] },
        { from: 20, to: 23, instruction: 'Match each statement with the correct person, A–C. You may use any letter more than once.', list: ['A  Astrid Nyhus', 'B  Paulo Mendes', 'C  Keiko Arai'] },
        { from: 24, to: 26, instruction: 'Complete the summary. Write ONE WORD ONLY from the text for each answer.' },
      ],
    },
    {
      title: 'What Experts Cannot See',
      paragraphs: [
        { label: 'A', text: 'My neighbour has been baking bread for thirty years, and it is the best I have ever eaten. When I asked him for the recipe, he was happy to write it down. “Mix the flour, the salt and the yeast,” it said. “Add water until it feels right. Leave it until it is ready. Bake.” There is not a single mistake in it. It is also of no use whatever to anyone who cannot already bake, and when I told him so he was honestly puzzled. What else was there to say?' },
        { label: 'B', text: 'Psychologists have a name for his difficulty. They call it the curse of knowledge: once we know something, we find it almost impossible to imagine not knowing it. The most charming demonstration was carried out in 1990 by a student at Stanford named Elizabeth Newton. She asked people to tap the rhythm of a well-known song on a table, and to guess how many listeners would recognise it. The tappers, who could hear the whole melody in their heads, expected that half of them would. Of a hundred and twenty songs, the listeners recognised three. All that had reached them was a series of knocks, and the tappers could not believe how slow they were being.' },
        { label: 'C', text: 'It is tempting to suspect experts of keeping their secrets to themselves. A few may do so. In most cases, though, there is a more innocent reason. Anybody who has learned to drive will remember the first lessons, when the mirror, the pedals and the road all demanded attention at the same moment. After a year or two these separate actions melt into one, and we arrive at home without knowing how we got there. That is what skill is. The steps have not been hidden from the learner on purpose. They have become invisible to the person who takes them.' },
        { label: 'D', text: 'The damage is greater than a few flat loaves. Think of the form that cannot be understood without the help of the office that printed it, or the patient who nods politely and goes home with no idea when to take the tablets. No company would sell a medicine that had never been tried on a patient, yet instructions are published every day that have never been tried on a beginner, and I cannot see why we put up with it. But the worst effect is a quieter one. A learner who has been told that something is easy, and who then fails, does not conclude that it was badly explained. He concludes that he is stupid. If I had the power to do so, I would remove the words “simply”, “just” and “obviously” from every textbook in the world.' },
        { label: 'E', text: 'Our usual way of choosing teachers does not help. We look for the person who knows most, and are then surprised when the lectures are impossible to follow. I am not suggesting that knowledge does not matter. Somebody who is one page ahead of the class will be lost at the first good question. But knowledge is only the entrance fee. The clearest explanation of algebra that I ever received came from a girl two years older than I was, who had recently been confused by it herself and could still remember exactly where. The professor who taught me later was a far greater mathematician, and he had left that place so long ago that he no longer knew it existed.' },
        { label: 'F', text: 'Can the curse be lifted? In the case of my neighbour, it could. I invited him into my kitchen and asked him to watch me bake, for one hour, under one condition: he was not to say a word. He told me afterwards that it had been the hardest hour of his working life. He saw me take water straight from the cold tap. He saw me stop kneading when my arms were tired, instead of when the dough was smooth. In thirty years it had never occurred to him to mention either of these things, because in thirty years he had never seen anybody do them wrong. The next version of the recipe was two pages long, and my bread, though it will never be his, can now be eaten with pleasure.' },
        { label: 'G', text: 'Watching a beginner in silence is one cure, and it costs nothing. I would add another. Everyone who teaches, whatever the subject, ought to spend a few weeks of every year learning something entirely new: a language, an instrument, a dance. It does not matter in the least whether they become any good at it. It would probably be better if they did not. The purpose is to stand once more in a room where everyone else seems to know what is going on, to feel one’s ears turn red, and to remember what it is like. A map is most useful when it is drawn by somebody who has recently been lost.' },
      ],
      groups: [
        { from: 27, to: 31, instruction: 'The text has seven paragraphs, A–G. Which paragraph contains the following information? You do not need every letter.' },
        { from: 32, to: 35, instruction: 'Choose the correct answer.' },
        { from: 36, to: 40, instruction: YNNG },
      ],
    },
  ],
  questions: [[
    tf('Nobody in China had made paper before the year 105.', 'False', 'archaeologists have found scraps that are around two centuries older'),
    tf('Merchants from the region of Samarkand used paper long before the battle near the Talas.', 'True', 'sent by merchants from the region of Samarkand early in the fourth century, is written on paper'),
    tf('The papermakers who were taken prisoner were later allowed to return to China.', 'Not given'),
    tf('The paper of Samarkand was specially treated to suit a particular kind of pen.', 'True', 'so that the reed pens used for Arabic and Persian could slide across it without catching'),
    tf('The offices of the caliph chose paper mainly because it was cheap.', 'False', 'Their reason had little to do with price.'),
    tf('Frederick II thought that paper was suitable for official documents.', 'False', 'he did not expect paper to last'),
    tf('Paper from Fabriano was more expensive than paper from Spain.', 'Not given'),
    gap('Fabriano: glue made the sheets stronger and kept ___ away', 'insects', 'which made them stronger and less attractive to insects'),
    gap('Fabriano: a mark in each sheet, made with a piece of ___', 'wire', 'They also bent a piece of wire into the shape of a letter or a flower'),
    gap('18th century: there was a shortage of ___', ['rags', 'clothes'], 'Paper was still made from old clothes, and by the eighteenth century there were simply not enough of them. Rags were collected from door to door'),
    gap('An English law about burials was made to help the ___ trade', 'wool', 'had been passed in order to help the wool trade'),
    gap('1719: Réaumur saw that ___ make a kind of paper from wood', 'wasps', 'wasps build their nests from a material very like paper'),
    gap('Early paper from wood became yellow because of the ___ in it', 'acid', 'Paper made in this way contained acid, which slowly turned it yellow'),
  ], [
    title('Paragraph A', 'v', 'For a long time it was taken for granted that the sea was a quiet place.'),
    title('Paragraph B', 'vii', 'the creatures of the sea have come to depend on it for almost everything that we do with our eyes'),
    title('Paragraph C', 'viii', 'Most of their noise does not come from the engine, as one might suppose, but from the propeller.'),
    title('Paragraph D', 'ii', 'Nyhus owes her best results to a piece of luck.'),
    title('Paragraph E', 'iv', 'Much of the noise could be avoided with knowledge that is already available.'),
    title('Paragraph F', 'i', 'the sea would be clean of it tomorrow morning'),
    person('A quieter ship can also be cheaper to run.', 'B', 'a quieter ship generally burns less fuel'),
    person('It is hard to make rules when we do not know what is normal.', 'C', 'a rule that cannot name a figure is easy to ignore'),
    person('Animals that seemed to accept the noise were in fact suffering from it.', 'A', 'They were only putting up with it.'),
    person('Owners of ships are more easily persuaded by money than by feelings.', 'B', 'it speaks to owners in the only language that all of them understand'),
    gap('When ships could not use a narrow ___ for eleven days, the water became much quieter.', 'strait', 'a narrow strait in which she had been recording whales was closed for eleven days'),
    gap('The whales began to sing longer ___ again.', 'songs', 'returned to longer and more varied songs'),
    gap('Tests also showed that they were under less ___.', 'stress', 'the level of stress hormones in their bodies had dropped sharply'),
  ], [
    para('an experiment in which people were too confident that others would understand them', 'B', 'expected that half of them would'),
    para('a description of how separate actions become a single one', 'C', 'After a year or two these separate actions melt into one'),
    para('a proposal that teachers should regularly become learners', 'G', 'ought to spend a few weeks of every year learning something entirely new'),
    para('examples of words that the writer would like to see less often', 'D', 'I would remove the words “simply”, “just” and “obviously” from every textbook in the world'),
    para('an account of an expert who discovered what he had left out', 'F', 'it had never occurred to him to mention either of these things'),
    mc('What does the writer say about the neighbour’s first recipe?', ['It contained several mistakes.', 'It was correct but did not help a beginner.', 'It was deliberately incomplete.', 'It was too long to follow.'], 1, 'It is also of no use whatever to anyone who cannot already bake'),
    mc('According to the writer, the most serious effect of poor explanations is that', ['learners lose confidence in themselves.', 'companies lose their customers.', 'patients take the wrong medicine.', 'textbooks have to be written again.'], 0, 'He concludes that he is stupid.'),
    mc('The writer compares knowledge to an entrance fee in order to say that a teacher', ['should be paid according to what they know.', 'does not need to know much.', 'needs more than knowledge.', 'should never stop studying.'], 2, 'But knowledge is only the entrance fee.'),
    mc('Why did the neighbour find the hour in the kitchen so hard?', ['He was asked to bake in a strange place.', 'He disliked the bread.', 'He was tired after his work.', 'He was not allowed to speak.'], 3, 'he was not to say a word'),
    yn('Experts who explain things badly usually do so on purpose.', 'No', 'The steps have not been hidden from the learner on purpose.'),
    yn('It is wrong to publish instructions that no beginner has tested.', 'Yes', 'instructions are published every day that have never been tried on a beginner, and I cannot see why we put up with it'),
    yn('A person who has learned something recently may explain it better than a great expert.', 'Yes', 'who had recently been confused by it herself and could still remember exactly where'),
    yn('Mathematics is harder to explain than other school subjects.', 'Not given'),
    yn('Teachers should try to become very good at the new thing they learn.', 'No', 'It does not matter in the least whether they become any good at it.'),
  ]],
}

export const writing3 = {
  slug: 'exam-writing-3', kind: 'writing', level: 'B2', exam: true, title: 'Writing paper 3', minutes: 60,
  parts: [
    { title: 'Task 1', minutes: 20, aim: 150, category: 'ielts1',
      task: 'The table below gives information about four museums in one city in 2015 and 2025: the number of visitors, and the share of those visitors who came from abroad. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      table: { caption: 'Visitors to four museums (invented figures)', head: ['', 'Visitors 2015', 'Visitors 2025', 'From abroad 2015', 'From abroad 2025'], rows: [['History museum', '420,000', '610,000', '35%', '52%'], ['Art gallery', '380,000', '365,000', '28%', '30%'], ['Science museum', '150,000', '480,000', '6%', '11%'], ['Railway museum', '95,000', '60,000', '12%', '9%']] } },
    { title: 'Task 2', minutes: 40, aim: 250, category: 'ielts2',
      task: 'In many countries, more and more young people want to work for themselves instead of working for a company. Why is this happening? Do you think it is a positive or a negative development? Give reasons for your answer and include any relevant examples from your own knowledge or experience.' },
  ],
  questions: [[], []],
}
