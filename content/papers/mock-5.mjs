// Mock test 5 in the format of IELTS Academic: listening, reading and writing. Written for Lingora. It is not official material.
// Invented: every person, place and study, except the history of time zones (listening 4), the history of the potato (reading 1)
// and the study of London taxi drivers mentioned in reading 2, which are matters of public record.
import { gap, heading, mc, pick, script, tf, TFNG, yn, YNNG } from './kit.mjs'

const stop = pick('H'), stage = pick('F'), para = pick('F'), person = pick('C'), title = heading(9)

export const listening5 = {
  slug: 'exam-listening-5', kind: 'listening', level: 'B2', exam: true, title: 'Listening paper 5', minutes: 40,
  parts: [
    {
      title: 'Part 1', intro: 'You will hear a man phoning a climbing centre about a birthday party.',
      lines: script(`
        Receptionist: Summit Climbing Centre, how can I help you?
        Father: Hello. I’d like to book a birthday party for my daughter.
        Receptionist: How lovely. I’ll just open the form. Could I have your name first?
        Father: It’s Owen Castell. C, A, S, T, E, double L.
        Receptionist: Thank you. And how old is your daughter going to be? We only take children from the age of eight.
        Father: That’s all right. She’s eight now, and she’ll be nine on the day of the party.
        Receptionist: Nine. Perfect. Which day were you thinking of?
        Father: Saturday the twenty-third of November, if you’re free.
        Receptionist: Let me see. We’ve got a school group in the morning. In the afternoon there’s one party at one o’clock, so you could start at half past two.
        Father: Half past two is fine. How long does it last?
        Receptionist: Two hours altogether. An hour and a quarter on the walls, and then something to eat. How many children will there be?
        Father: We’ve invited sixteen, but two of them are going to be away. So fourteen.
        Receptionist: Fourteen. Then you’ll have two teachers, because we never have more than eight children with one teacher. Now, the food. You can choose between sandwiches, pizza and pasta.
        Father: She’d live on pasta if we let her. But I think pizza is easier for everybody. Yes, let’s have that.
        Receptionist: Pizza it is. Is there anything that the children can’t eat?
        Father: One of the boys gets very ill if he eats nuts. Milk and eggs are all right, but nuts are dangerous for him.
        Receptionist: I’m glad you told me. I’ll put that in red. The cake you bring yourself, by the way.
        Father: My wife’s already planning it. It’s going to be a mountain. What should the children wear?
        Receptionist: Anything they can move in. We lend them the shoes and the helmets. The one thing we don’t allow is jewellery. A ring can get caught on the wall, and that’s really nasty.
        Father: I’ll tell the parents. Do they have to be there?
        Receptionist: No, only you. But every child must bring a form that’s been signed by one of the parents. Without the form they can’t climb, and that always ends in tears. I’ll send it to you by email.
        Father: OK. And what does it all cost?
        Receptionist: It’s fifteen pounds for each child, so two hundred and ten. You pay forty pounds now, and the rest on the day.
        Father: Forty now. I can do that by card. Do the children get anything to take home?
        Receptionist: They used to get a little bag of sweets, but the parents didn’t like it much. Now we take a photograph of each child at the top of the wall, and they get it when they leave.
        Father: Oh, that’s much nicer. She’ll put it over her bed.`),
      groups: [{ from: 1, to: 10, instruction: 'Complete the form. Write ONE WORD OR A NUMBER for each answer.' }],
    },
    {
      title: 'Part 2', intro: 'You will hear an engineer telling people in the town of Harwell Bay about a new tram line.',
      lines: script(`
        Engineer: Good evening, everybody, and thank you for coming out in the rain. My name’s Colin Marsh, and I’m the engineer in charge of the new tram line. I know that some of you have been angry with us this year, so I’ll try to be clear.
        Engineer: First, why are we building it? You’ve probably read that it’s for the tourists. They’ll use it, of course. And we certainly hope that the air will be cleaner. But the real reason is that this town is going to have nine thousand new homes in the next ten years, and the roads we’ve got can’t carry any more people. It’s as simple as that.
        Engineer: The work has taken longer than we promised. It wasn’t the weather, and it wasn’t the money. When we opened the ground in Market Street, we found the walls of a Roman house. The law says that everything has to stop until it’s been studied, and that took five months. I was annoyed at first, but it’s a beautiful thing, and you’ll be able to see it through a glass floor.
        Engineer: Now, the first trams will run on the third of May. For the first two weeks nobody will pay anything. After that a ticket will cost the same as a bus ticket, and you can change from one to the other without paying again. Children under twelve will always travel free.
        Engineer: A lot of you have asked about noise. These trams are quieter than a bus. In fact they’re so quiet that this worries us. People step into the road without looking, because they haven’t heard anything. So please, talk to your children about it. That’s the most important thing I’ll say tonight.
        Engineer: Let me take you along the line, from west to east.
        Engineer: It begins at Mill Lane, outside the town. We’ve made room there for six hundred cars, and you won’t pay to leave yours all day. We hope you’ll do that instead of driving into the centre.
        Engineer: The second stop is the Hospital. The street there is very steep, as you know, and many of the people who get off won’t be able to climb it. So there’s a large lift that takes you from the platform straight up to the main door.
        Engineer: Then comes the Castle. We weren’t allowed to put rails in front of it, and quite right too. So the tram goes down into a tunnel, and the stop is twelve metres below the castle garden. It’s the only one like it on the line.
        Engineer: The next one is the University. I must say it’s my favourite. The art students have covered the whole wall with a picture of the sea, made of forty thousand pieces of broken glass. They finished it last week.
        Engineer: After that there’s the Stadium. If you look at the timetable, you’ll see that most trams go past without stopping. There’s nothing there but a field. The stop will only be open when there’s a match or a concert.
        Engineer: And the last one is the Harbour. I’m sorry to say that you’ll have to be patient. The bridge isn’t ready, so until September the line will end at the Stadium, and a bus will take you the rest of the way.
        Engineer: Now, I’m sure there are questions.`),
      groups: [
        { from: 11, to: 14, instruction: 'Choose the correct answer.' },
        { from: 15, to: 20, instruction: 'What does the engineer say about each stop? Choose the correct letter, A–H. There are two letters you do not need.', list: ['A  It will open later than the others.', 'B  It is next to the shops.', 'C  It has free parking.', 'D  It is decorated with a work of art.', 'E  It is under the ground.', 'F  Passengers can change to a train there.', 'G  It is only used on certain days.', 'H  It has a lift.'] },
      ],
    },
    {
      title: 'Part 3', intro: 'You will hear two education students, Elif and Tom, talking about an experiment on how students take notes.',
      lines: script(`
        Tom: OK, Elif, the experiment’s finished. I can’t believe it. Now we only have to write it up.
        Elif: Only! Well, let’s start at the beginning, with the reason why we did it. I’d like to say something about the big American studies.
        Tom: We can mention them, but that isn’t really why, is it? It was that notice on Dr Hale’s door. “No laptops in my lectures.” Half the class was furious, and we wanted to know if there was any good reason for it.
        Elif: You’re right, let’s be honest about it. That’s a better opening, anyway. So, one group wrote by hand, and one group typed. And they all saw the same lecture. What did you think would happen?
        Tom: I was sure that the people with laptops would do better, because they’d write down more. And they did write more. Nearly twice as much.
        Elif: I didn’t expect any difference at all. I thought it would depend on the person.
        Tom: And we were both wrong. On the questions about facts, dates and names and so on, the two groups were the same. But when they had to explain an idea in their own words, the group with pens was clearly better.
        Elif: And I think we know why. I looked at the notes again last night. The people with laptops had typed whole sentences, exactly as the lecturer said them. You can do that without thinking at all. If you write by hand, you’re too slow. So you have to decide what matters.
        Tom: So being slow helps you. I like that. Shall we make it the title?
        Elif: Maybe. But we should be careful. Dr Hale will want to put our results on the door. And we only tested them half an hour after the lecture. We don’t know what happens after a month, just before an exam. Somebody who’s got twice as many notes might be glad of them then.
        Tom: That’s true. That’s what we’d have to do next, test them again later. We could use a different lecture too, or older students, but time is the big question.
        Elif: Agreed. I’ll put it in the last paragraph.
        Tom: And what do we tell people to do, in the meantime? Throw away the laptop?
        Elif: No, I wouldn’t go that far. I’d say, use what you like in the lecture, but the same evening close everything and write half a page from memory. That’s the thinking part, and you can do it with any machine.
        Tom: Good. Now, the teacher wants a section about what went wrong. She says that everybody leaves it out.
        Elif: Well, we’ve got plenty for that. Let’s go through the stages. Finding people, first of all.
        Tom: That was awful. We put up posters, and forty said yes. And then on the day eleven of them simply didn’t turn up.
        Elif: We should have sent them a message the evening before. OK. Then there was the film of the lecture.
        Tom: The film itself was fine. But from the back of the room you couldn’t hear the lecturer properly. Two people wrote that on their papers.
        Elif: I’d forgotten about that. We’ll have to say it. What about the test?
        Tom: I was worried that it would be too hard. It was the opposite, at least in the first part. Nearly everybody got nine or ten. When everyone gets full marks, you don’t learn anything.
        Elif: No. So that might be why we saw no difference there. That’s an important point, Tom. Write it down. And then the marking.
        Tom: I thought the marking went well.
        Elif: It did, but we didn’t agree with each other. Do you remember? For the longer answers I gave seven, and you gave four, for exactly the same text. We had to sit down and do them all again together.
        Tom: Oh yes. That was a long night.`),
      groups: [
        { from: 21, to: 26, instruction: 'Choose the correct answer.' },
        { from: 27, to: 30, instruction: 'What problem did the students have at each stage? Choose the correct letter, A–F. There are two letters you do not need.', list: ['A  It was too easy.', 'B  It took too much money.', 'C  The two students had different opinions.', 'D  Some people did not come.', 'E  Some of the papers were lost.', 'F  The sound was not good enough.'] },
      ],
    },
    {
      title: 'Part 4', intro: 'You will hear part of a lecture about how the world agreed on the time.',
      lines: script(`
        Lecturer: If I ask you what time it is, you’ll look at your phone, and you won’t expect an argument. But two hundred years ago the question had as many answers as there were towns. Today I’d like to tell you how that changed.
        Lecturer: For most of history, people took the time from the sun. When it stood at its highest point, it was twelve o’clock. The trouble is that it doesn’t reach that point everywhere at once. In Britain, for example, midday in Bristol comes about ten minutes later than midday in London. As long as you travelled by horse, that didn’t matter in the least.
        Lecturer: Then came the railways. You can’t print a timetable if every station has its own time, and it isn’t safe to run two trains on the same line. So from eighteen forty onwards the British railway companies began to use London time everywhere. Not everybody liked it. In Bristol there’s still a public clock with two minute hands, one for London and one for Bristol.
        Lecturer: But how did people find out what the time in London was? If you were a sailor on the Thames, you looked up at the observatory at Greenwich. Since eighteen thirty-three a large red ball on the roof has dropped at exactly one o’clock every day, so that captains could set their clocks before they left.
        Lecturer: And if you had a shop in the city, you could buy the time. There was a family called Belville who did this for more than a hundred years. The last of them, Ruth Belville, went to Greenwich once a week, had her watch checked, and then walked round London and showed it to her customers. She was still doing it when the Second World War began.
        Lecturer: In North America the problem was far bigger. In the eighteen seventies the railways there used about fifty different times. So in November eighteen eighty-three the railway companies divided the continent into zones, without asking the government. It was called the day of two noons, because in many cities the clocks struck twelve, were put back a few minutes, and then struck twelve again.
        Lecturer: One of the people behind the idea of zones was a Canadian engineer, Sandford Fleming. The story goes that he was travelling in Ireland, and the timetable had been printed with a mistake, morning instead of evening. He missed his train and had to spend the night at the station. It gave him plenty of time to think.
        Lecturer: In eighteen eighty-four twenty-five countries sent representatives to Washington, to decide where the day should begin. They chose Greenwich. That wasn’t a compliment to British science. It was practical. More than two thirds of the world’s ships already used maps that were based on Greenwich, and nobody wanted to print them all again.
        Lecturer: France didn’t vote for it, and it kept Paris time until nineteen eleven. Even then the new law was rather clever. It said that the legal time in France was Paris time, less nine minutes and twenty-one seconds. That was exactly the time at Greenwich, but the word Greenwich didn’t appear anywhere.
        Lecturer: So time zones are politics as well as astronomy. China is as wide as five zones, but it uses only one. And Nepal has chosen a time that is a quarter of an hour ahead of India’s, so when you cross the border you change your watch by fifteen minutes.
        Lecturer: Let me finish with the clocks of today. They count the movements of atoms, and they’re far more regular than the earth, which is turning a little more slowly than it used to. To keep the two together, an extra second has been added to the year from time to time since nineteen seventy-two. Computer engineers hate it, and it has been agreed that the practice should stop by twenty thirty-five. After that, for the first time in history, our clocks will slowly say goodbye to the sun.`),
      groups: [{ from: 31, to: 40, instruction: 'Complete the notes. Write ONE WORD ONLY for each answer.' }],
    },
  ],
  questions: [[
    gap('Name: Owen ___', 'Castell', 'C, A, S, T, E, double L.'),
    gap('Age of the child on the day: ___', ['9', 'nine'], 'she’ll be nine on the day of the party'),
    gap('Saturday, 23 November. Start: ___', ['2.30', '2:30', '14:30', '14.30', 'half past two', 'two thirty', '2.30 pm', '2:30 pm'], 'Half past two is fine.'),
    gap('Number of children: ___', ['14', 'fourteen'], 'So fourteen.'),
    gap('Food: ___', ['pizza', 'pizzas'], 'But I think pizza is easier for everybody.'),
    gap('Important: one child cannot eat ___', ['nuts', 'nut'], 'but nuts are dangerous for him'),
    gap('Children must not wear ___', ['jewellery', 'jewelry'], 'The one thing we don’t allow is jewellery.'),
    gap('Every child must bring a signed ___', ['form', 'a form'], 'every child must bring a form that’s been signed by one of the parents'),
    gap('To pay now: £ ___', ['40', 'forty', '£40', '£ 40'], 'You pay forty pounds now, and the rest on the day.'),
    gap('Each child takes home a ___', ['photograph', 'photo', 'a photograph', 'a photo'], 'Now we take a photograph of each child at the top of the wall'),
  ], [
    mc('What is the main reason for the tram line?', ['More tourists are coming.', 'More people will live in the town.', 'The air is dirty.'], 1, 'this town is going to have nine thousand new homes in the next ten years'),
    mc('The work was late because of', ['something under the ground.', 'the bad weather.', 'a lack of money.'], 0, 'we found the walls of a Roman house'),
    mc('What will happen in the first two weeks?', ['Only children will travel free.', 'Tickets will cost the same as on a bus.', 'Everybody will travel free.'], 2, 'For the first two weeks nobody will pay anything.'),
    mc('What does the engineer want people to remember?', ['The trams make a lot of noise.', 'The trams are hard to hear.', 'The trams are faster than buses.'], 1, 'People step into the road without looking, because they haven’t heard anything.'),
    stop('Mill Lane', 'C', 'you won’t pay to leave yours all day'),
    stop('Hospital', 'H', 'there’s a large lift that takes you from the platform straight up to the main door'),
    stop('Castle', 'E', 'the stop is twelve metres below the castle garden'),
    stop('University', 'D', 'The art students have covered the whole wall with a picture of the sea'),
    stop('Stadium', 'G', 'The stop will only be open when there’s a match or a concert.'),
    stop('Harbour', 'A', 'until September the line will end at the Stadium'),
  ], [
    mc('Why did the students do the experiment?', ['They had read some American studies.', 'A lecturer had made a rule.', 'They wanted to improve their own notes.'], 1, 'It was that notice on Dr Hale’s door.'),
    mc('What did Tom expect before the experiment?', ['Those who typed would do better.', 'Those who wrote by hand would do better.', 'There would be no difference.'], 0, 'I was sure that the people with laptops would do better'),
    mc('Those who wrote by hand were better at', ['remembering dates.', 'remembering names.', 'explaining ideas.'], 2, 'when they had to explain an idea in their own words, the group with pens was clearly better'),
    mc('According to Elif, the notes on the laptops', ['were copied without thinking.', 'contained many mistakes.', 'were too short.'], 0, 'had typed whole sentences, exactly as the lecturer said them'),
    mc('What should the next experiment change?', ['The lecture', 'The age of the students', 'The time of the test'], 2, 'That’s what we’d have to do next, test them again later.'),
    mc('What does Elif advise students to do?', ['Stop using laptops in lectures', 'Write a short text from memory after the lecture', 'Read their notes again in the evening'], 1, 'write half a page from memory'),
    stage('Finding people', 'D', 'on the day eleven of them simply didn’t turn up'),
    stage('The film', 'F', 'from the back of the room you couldn’t hear the lecturer properly'),
    stage('The first part of the test', 'A', 'Nearly everybody got nine or ten.'),
    stage('The marking', 'C', 'I gave seven, and you gave four, for exactly the same text'),
  ], [
    gap('In the past, every town took its time from the ___', 'sun', 'people took the time from the sun'),
    gap('Bristol: one clock still has two minute ___', ['hands', 'hand'], 'there’s still a public clock with two minute hands'),
    gap('Greenwich: at one o’clock a red ___ falls', ['ball', 'a ball'], 'a large red ball on the roof has dropped at exactly one o’clock every day'),
    gap('Ruth Belville sold the time by showing people her ___', 'watch', 'had her watch checked, and then walked round London and showed it to her customers'),
    gap('North America, 1883: the change was made by the ___ companies', ['railway', 'railways', 'railroad', 'train'], 'the railway companies divided the continent into zones, without asking the government'),
    gap('Fleming missed a train because of a mistake in a ___', ['timetable', 'a timetable'], 'the timetable had been printed with a mistake'),
    gap('1884: Greenwich was chosen because most ___ used its maps', ['ships', 'ship'], 'More than two thirds of the world’s ships already used maps that were based on Greenwich'),
    gap('The French law of 1911 did not contain the word ___', 'Greenwich', 'the word Greenwich didn’t appear anywhere'),
    gap('The difference between Nepal and India is a ___ of an hour', 'quarter', 'a quarter of an hour ahead of India’s'),
    gap('Since 1972 an extra ___ has sometimes been added to the year', ['second', 'a second'], 'an extra second has been added to the year from time to time'),
  ]],
}

export const reading5 = {
  slug: 'exam-reading-5', kind: 'reading', level: 'B2', exam: true, title: 'Reading paper 5', minutes: 60,
  parts: [
    {
      title: 'The Potato’s Long Road',
      paragraphs: [
        'High in the Andes, on the border between Peru and Bolivia, the nights are freezing even in summer, and most crops give up. It was here, near the shores of Lake Titicaca, that people began to grow potatoes some eight thousand years ago. The wild plants from which they started were small, bitter and slightly poisonous. By choosing the best of them, year after year, farmers developed thousands of varieties, each suited to a particular height, soil and taste. They also learned to preserve them. Potatoes were left out in the frost at night, trodden on by day to press out the water, and dried in the strong sun. The result, called chuño, looked like a small grey stone and could be kept for years. It fed the armies of the Incas.',
        'Spanish soldiers came across the potato in the 1530s. They were looking for gold, and it did not occur to them that the vegetable might one day be worth more than all the metal they carried home. It crossed the ocean without ceremony at some time around 1570, and nobody knows exactly on which ship. For the next two hundred years Europe hardly knew what to do with it. Botanists grew it for its flowers. The poor, who might have eaten it, refused. Bread was mentioned in the Bible and potatoes were not. They grew under the earth, in the dark, and their rough skin reminded people of the skin of the sick, so that in some regions they were believed to cause leprosy.',
        'Rulers were quicker than their subjects to see the advantages. A field of potatoes fed more people than a field of wheat, and it was not so easily destroyed by a passing army, since the food remained safely in the ground. In 1756, after a series of bad harvests, Frederick II of Prussia ordered his officials to have potatoes planted wherever there was room for them, and free seed potatoes were handed out to farmers. Many of them had no idea which part of the plant was meant to be eaten.',
        'It was in a Prussian prison that the potato found its most famous supporter. Antoine-Augustin Parmentier, a French army pharmacist who was captured during the Seven Years’ War, was fed on little else for months. To his surprise, he came home in excellent health. He spent the rest of his life trying to persuade his fellow citizens. He served dinners at which every dish was made from potatoes, and he gave the king and queen potato flowers to wear. It is also said that he had a field near Paris guarded by soldiers during the day and left unguarded at night, so that the local people would conclude that something valuable was growing there, and steal it. The story may have been improved in the telling, but it shows that he understood his customers.',
        'By the end of the eighteenth century the argument had been won. Hunger, war and the rising price of bread did more than any dinner party. The effect on the continent was remarkable. A family could now live on a small piece of poor land, as long as it had a cow to supply the milk. The population grew rapidly, and some historians believe that about a quarter of the growth in the Old World between 1700 and 1900 can be explained by the potato alone. The workers of the new industrial cities were to a large extent fed on it.',
        'Nowhere was it more important than in Ireland, and nowhere did it lead to a greater disaster. By the 1840s some three million people there ate almost nothing else, and most of them relied on a single variety, known as the Lumper, which produced heavy crops on bad soil. Potatoes are normally grown from pieces of other potatoes and not from seed, and therefore every Lumper in the country was in effect the same plant. When a disease from the Americas reached Ireland in 1845, there was nothing to stop it. Fields turned black within days. The harvest failed again in the following years, while other food continued to be exported. About a million people died, and at least another million left the country.',
        'The farmers of the Andes might have warned them. To this day a family there may plant dozens of varieties side by side, some for their flavour, some because they can survive a dry year or a cold one. If one kind fails, another will feed the children. Scientists have come round to the same opinion. In Lima, the capital of Peru, the International Potato Center preserves more than four thousand varieties, kept as tiny plants in glass tubes. Most of them will never appear in a supermarket, which prefers potatoes that are large, smooth and easy to peel. They are being kept for the next disease, and for a climate in which today’s favourites may no longer be able to grow.',
      ],
      groups: [
        { from: 1, to: 6, instruction: TFNG },
        { from: 7, to: 13, instruction: 'Complete the notes. Write ONE WORD ONLY from the text for each answer.' },
      ],
    },
    {
      title: 'Finding the Way',
      paragraphs: [
        { label: 'A', text: 'Inés Duarte has got lost in eleven countries, and she has been paid for most of it. She is a psychologist who studies how people find their way, and she likes to begin her lectures by asking the audience to close their eyes and point to the north. Arms go out in every direction. There is usually some embarrassed laughter when the eyes are opened. Then she asks a second question: who thinks of himself or herself as a person with a good sense of direction? Those who raise their hands, she says, have pointed no better than the others. They are simply less worried about it.' },
        { label: 'B', text: 'There are two ways of getting from one place to another. We can learn a route, which is a list of instructions: left at the bank, right after the bridge. Or we can build a map in our heads, and see the whole district as if from above. The first method is easy and quick, and it works until the bridge is closed. The second takes longer to learn, but it allows us to invent a way that we have never used before. Most people employ both, and change from one to the other without noticing. On the way to work we follow the route, half asleep. It is only when the road is blocked by a fallen tree that we have to wake up and ask where we really are.' },
        { label: 'C', text: 'The map appears to have a home. Deep in the brain lies a small curved structure named the hippocampus, which is also needed for forming new memories. A well-known study of taxi drivers in London, who had to learn some twenty-five thousand streets by heart, found that the rear part of it was larger in them than in other people, and larger still in those who had been driving for longest. Neurologist Rolf Tanner regards this as one of the most cheerful results in his field. “It means that the adult brain is not a finished building,” he says. “Someone is still working on it, and the someone is you.”' },
        { label: 'D', text: 'And what if nobody is working on it? Tanner’s own team compared sixty volunteers who were asked to find their way through an unfamiliar town. Half of them followed a voice from a telephone. The others were given a paper map and had to work out the way for themselves, with a good deal of stopping, turning the map round and arguing. Those with the telephone arrived sooner, and made fewer mistakes. Afterwards, however, they were asked to draw what they had seen, and many of them could hardly begin. Several had walked past the cathedral twice and did not remember that there was one. Their legs had been in the town, Tanner remarks, but their brains had stayed at home.' },
        { label: 'E', text: 'Children, meanwhile, are given fewer chances to practise. Geographer Mei Lindholm asked three generations of the same families how far from home they had been allowed to go alone at the age of eight. The grandparents had wandered, on average, over five kilometres. Their children had gone as far as the nearest park. The grandchildren mostly had not been allowed to leave the street. Lindholm then gave all the grandchildren a simple task with a map. The few who walked to school by themselves did much better than those who were driven, even when they lived in the same building. She does not blame the parents. They are afraid of traffic, she says, and they are right to be. It is the streets that ought to change.' },
        { label: 'F', text: 'None of the three wants to throw the telephone away. Duarte uses hers whenever she is late. But she recommends a small experiment. Look at the whole route before you set off, put the telephone in your pocket, and take it out only if you are really lost. Look back from time to time, because a street seen from the other end is a different street. And choose something large, a hill or a tower, and always know where it is. You will probably lose a few minutes, she admits, and you may lose your way. “But something will be growing,” she says, “and one day the battery will be empty.” Lindholm gives parents much the same advice: on the way home, let the child lead, and do not say a word, even when the turning is wrong.' },
      ],
      groups: [
        { from: 14, to: 18, instruction: 'The text has six paragraphs, A–F. Which paragraph contains the following information? You may use any letter more than once.' },
        { from: 19, to: 23, instruction: 'Match each statement with the correct person, A–C. You may use any letter more than once.', list: ['A  Inés Duarte', 'B  Rolf Tanner', 'C  Mei Lindholm'] },
        { from: 24, to: 26, instruction: 'Complete the summary. Write ONE WORD ONLY from the text for each answer.' },
      ],
    },
    {
      title: 'In Defence of Small Talk',
      paragraphs: [
        { label: 'A', text: 'Few activities have so many enemies. Philosophers despise small talk, books on success advise us to avoid it, and at parties there is always somebody who announces, with a certain pride, that he is no good at it. Why, these people ask, should two intelligent adults inform each other that it is raining, when both of them are wet? If we must speak, let us speak about something that matters. I used to think so myself. I have changed my mind, and I should like to explain why.' },
        { label: 'B', text: 'The mistake lies in supposing that the purpose of words is always to carry information. When my neighbour says “Cold again!” on the stairs, she is not reporting the temperature. She is saying that she has seen me, that she wishes me no harm, and that we may go on living under the same roof. A dog does something similar with its tail. If I replied that it was in fact two degrees warmer than yesterday, I should be right, and I should have understood nothing.' },
        { label: 'C', text: 'Then there is the matter of order. Those who want only deep conversations seem to imagine that they can be had at once, like water from a tap. But trust is built from the bottom. We talk about the weather, then about the garden, then about the person who used to look after the garden with us, and by this time it is midnight and we are talking about death. Nobody could have started there. The small subjects are the stairs by which one goes down to the large ones, and it is foolish to complain that stairs are not a room.' },
        { label: 'D', text: 'It has other uses, too. In an experiment that a colleague of mine carried out, passengers on a morning train were asked to talk to a stranger, to sit in silence, or to do whatever they usually did. Before the journey almost everybody predicted that the conversation would be the least pleasant of the three. At the end of the line it was the talkers who were in the best mood. We are bad judges, it seems, of what will do us good. We sit side by side, each supposing that the other would prefer to be left alone, and we are both mistaken.' },
        { label: 'E', text: 'I do not wish to exaggerate. There are people for whom a conversation with a stranger is real torture, and nobody should be made to feel guilty for reading a book on a train. There are also countries in which silence between strangers is a form of respect, and where a cheerful remark at a bus stop is regarded as a sign of drink. Such customs work perfectly well, and I have no desire to correct them. What I object to is something else: the idea that those who do chat are therefore shallow.' },
        { label: 'F', text: 'For the truth is that it is difficult to do well. A good small talker notices things. He remembers that you had a sick cat in March. She hears from the way you say “fine” that you are not, and leaves a door open without pushing you through it. All this takes attention, and attention is about the rarest thing that one person can give another. I have met professors who could speak for an hour about human loneliness, and who had never once asked the man who cleaned their office how he was.' },
        { label: 'G', text: 'Every year there are fewer places in which to practise. We pay at machines, order our dinner from a screen, and wear small devices in our ears that say “do not disturb” more clearly than any notice. Each of these is convenient, and each removes a sentence or two from the day. No single one will be missed. But a town in which nobody has any reason to speak to anybody else is not a peaceful town. It is only a quiet one. So the next time a stranger tells you that it is raining, look up at the sky as if you had not noticed. Say that they are right. You will have told each other nothing at all, and it may be the most useful thing that either of you does all day.' },
      ],
      groups: [
        { from: 27, to: 33, instruction: 'The text has seven paragraphs, A–G. Choose the correct heading for each paragraph from the list. There are two headings you do not need.', list: ['i  A step towards something deeper', 'ii  A skill that deserves respect', 'iii  Disappearing opportunities', 'iv  An unpopular habit', 'v  How to end a conversation politely', 'vi  Better than we expect', 'vii  The message behind the words', 'viii  Not for everyone', 'ix  Why the weather is a dangerous subject'] },
        { from: 34, to: 36, instruction: 'Choose the correct answer.' },
        { from: 37, to: 40, instruction: YNNG },
      ],
    },
  ],
  questions: [[
    tf('The wild potatoes of the Andes could be harmful to people.', 'True', 'The wild plants from which they started were small, bitter and slightly poisonous.'),
    tf('The name of the ship that brought the first potatoes to Europe is known.', 'False', 'nobody knows exactly on which ship'),
    tf('Some Europeans thought that potatoes could make them ill.', 'True', 'in some regions they were believed to cause leprosy'),
    tf('Farmers in Prussia had to pay for the seed potatoes they received.', 'False', 'free seed potatoes were handed out to farmers'),
    tf('Parmentier’s health suffered in prison because of his diet.', 'False', 'To his surprise, he came home in excellent health.'),
    tf('The king of France ordered farmers to grow potatoes.', 'Not given'),
    gap('A small farm could feed a family if there was also a cow to give ___', 'milk', 'as long as it had a cow to supply the milk'),
    gap('Potatoes helped the ___ of Europe to grow quickly', 'population', 'The population grew rapidly'),
    gap('Ireland: most people depended on one ___ of potato', 'variety', 'most of them relied on a single variety'),
    gap('1845: a ___ arrived from the Americas and destroyed the crop', 'disease', 'When a disease from the Americas reached Ireland in 1845'),
    gap('At the same time, other food was still ___', 'exported', 'while other food continued to be exported'),
    gap('Andean farmers choose some kinds of potato for their ___', ['flavour', 'flavor'], 'some for their flavour'),
    gap('A centre in Lima keeps small plants in tubes made of ___', 'glass', 'kept as tiny plants in glass tubes'),
  ], [
    para('a comparison between people of different ages in the same family', 'E', 'asked three generations of the same families how far from home they had been allowed to go alone'),
    para('an explanation of two different methods', 'B', 'There are two ways of getting from one place to another.'),
    para('an example of people who failed to notice an important building', 'D', 'Several had walked past the cathedral twice and did not remember that there was one.'),
    para('advice for readers who want to improve', 'F', 'Look at the whole route before you set off'),
    para('evidence that people judge their own ability wrongly', 'A', 'have pointed no better than the others'),
    person('It is encouraging that the brain can go on changing.', 'B', 'the adult brain is not a finished building'),
    person('Parents have good reasons for being careful.', 'C', 'They are afraid of traffic, she says, and they are right to be.'),
    person('People who are sure of themselves are not necessarily more skilful.', 'A', 'They are simply less worried about it.'),
    person('People can move through a place without really being aware of it.', 'B', 'Their legs had been in the town, Tanner remarks, but their brains had stayed at home.'),
    person('It is helpful to turn round now and then.', 'A', 'Look back from time to time'),
    gap('The hippocampus helps us to find our way and to form new ___.', 'memories', 'which is also needed for forming new memories'),
    gap('It was found to be larger than usual in the ___ of taxis in London.', 'drivers', 'A well-known study of taxi drivers in London'),
    gap('In another study, people who used a ___ reached their goal sooner but remembered less.', 'telephone', 'Those with the telephone arrived sooner, and made fewer mistakes.'),
  ], [
    title('Paragraph A', 'iv', 'Few activities have so many enemies.'),
    title('Paragraph B', 'vii', 'she is not reporting the temperature'),
    title('Paragraph C', 'i', 'The small subjects are the stairs by which one goes down to the large ones'),
    title('Paragraph D', 'vi', 'At the end of the line it was the talkers who were in the best mood.'),
    title('Paragraph E', 'viii', 'There are people for whom a conversation with a stranger is real torture'),
    title('Paragraph F', 'ii', 'For the truth is that it is difficult to do well.'),
    title('Paragraph G', 'iii', 'Every year there are fewer places in which to practise.'),
    mc('The writer mentions a dog in order to show that', ['animals are friendlier than people.', 'a signal can be friendly without giving information.', 'people do not listen to each other.', 'neighbours should be kinder to animals.'], 1, 'A dog does something similar with its tail.'),
    mc('What did the experiment on the train show?', ['Passengers preferred to sit in silence.', 'Most passengers talked to strangers every day.', 'People who talked arrived less tired.', 'People did not know what would make them feel good.'], 3, 'We are bad judges, it seems, of what will do us good.'),
    mc('Why does the writer mention professors?', ['To show that knowing about people is not the same as caring for them', 'To show that educated people are lonely', 'To show that they are too busy for small talk', 'To show that they explain difficult ideas badly'], 0, 'who had never once asked the man who cleaned their office how he was'),
    yn('The writer has always enjoyed small talk.', 'No', 'I used to think so myself. I have changed my mind'),
    yn('Countries where strangers do not speak to each other should change their customs.', 'No', 'I have no desire to correct them'),
    yn('Women are better at small talk than men.', 'Not given'),
    yn('Modern technology gives us fewer reasons to talk to strangers.', 'Yes', 'each removes a sentence or two from the day'),
  ]],
}

export const writing5 = {
  slug: 'exam-writing-5', kind: 'writing', level: 'B2', exam: true, title: 'Writing paper 5', minutes: 60,
  parts: [
    { title: 'Task 1', minutes: 20, aim: 150, category: 'ielts1',
      task: 'The table below shows what share of their money families in one country spent on five kinds of things in 1995, 2010 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      table: { caption: 'Family spending (invented figures)', head: ['', '1995', '2010', '2025'], rows: [['Food', '38%', '29%', '21%'], ['Housing and energy', '19%', '25%', '34%'], ['Transport', '11%', '16%', '15%'], ['Clothes', '14%', '9%', '6%'], ['Other', '18%', '21%', '24%']] } },
    { title: 'Task 2', minutes: 40, aim: 250, category: 'ielts2',
      task: 'Today many people throw things away and buy new ones instead of having them repaired. What problems does this cause? What could be done to solve them? Give reasons for your answer and include any relevant examples from your own knowledge or experience.' },
  ],
  questions: [[], []],
}
