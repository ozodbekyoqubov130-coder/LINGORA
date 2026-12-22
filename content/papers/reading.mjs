// Short reading texts, written for Lingora. People, places and figures are invented.
// Question: [kind, prompt, options or null, accepted answers, evidence quoted from the text (null: the text does not say)].
// Every quote is checked against the text when the seed is built.
const TF = ['True', 'False', 'Not given']
const tf = (prompt, answer, evidence = null) => ['choice', prompt, TF, [answer], evidence]
const w = (term, uz, ru, example) => ({ term, uz, ru, example })

export const reading = [
  {
    slug: 'read-corner-cafe', kind: 'reading', level: 'A1', title: 'A new café', minutes: 6,
    parts: [{ paragraphs: [
      'Dilnoza has a small café in Bukhara. It is on Lily Street, next to the bank. The café has six tables inside and three tables in the garden.',
      'The café opens at eight o’clock every morning. It closes at six in the evening, but on Fridays it closes at nine. It is not open on Mondays.',
      'Dilnoza makes the cakes. Her brother Aziz makes the coffee. Their mother sometimes helps on Saturdays, because there are many people on that day.',
      'A cup of tea is cheap, but the apple cake is the favourite. People buy it for birthdays. Dilnoza says, “I am tired in the evening, but I love my work.”',
    ], words: [w('next to', 'yonida', 'рядом с', 'The café is next to the bank.'), w('close', 'yopilmoq', 'закрываться', 'The shop closes at six.'), w('favourite', 'sevimli', 'любимый', 'Apple cake is my favourite.')] }],
    questions: [
      ['choice', 'Where is the café?', ['In the bank', 'Next to the bank', 'In a park'], ['Next to the bank'], 'It is on Lily Street, next to the bank.'],
      ['gap', 'How many tables are in the garden? ___', null, ['three', '3'], 'three tables in the garden'],
      ['choice', 'When does the café close on Fridays?', ['At six', 'At eight', 'At nine'], ['At nine'], 'on Fridays it closes at nine'],
      tf('The café is open on Mondays.', 'False', 'It is not open on Mondays.'),
      ['choice', 'Who makes the coffee?', ['Dilnoza', 'Aziz', 'Their mother'], ['Aziz'], 'Her brother Aziz makes the coffee.'],
      tf('Their mother is a teacher.', 'Not given'),
    ],
  },
  {
    slug: 'read-lost-phone', kind: 'reading', level: 'A2', title: 'The phone in the taxi', minutes: 8,
    parts: [{ paragraphs: [
      'Last Thursday Marat was late for a job interview, so he took a taxi. In the car he looked at his notes and answered two messages. When the taxi stopped, he paid quickly and ran into the building. Ten minutes later he put his hand in his pocket. His phone was not there.',
      'The interview went well, but Marat was worried. All his photos were on the phone, and he did not know the number of the taxi. After the interview he asked the woman at the front desk for help. She let him use her phone, and he called his own number. Nobody answered.',
      'He walked home slowly. When he arrived, an old man was sitting outside his door. It was the taxi driver. “I heard the phone, but I was driving, so I couldn’t answer,” he said. “Then your sister called. She told me your address.”',
      'Marat wanted to give the driver some money, but the man did not take it. He asked for a glass of cold water instead, because it was a very hot day. The next morning Marat got a call on the same phone. He had the job.',
    ], words: [w('worried', 'xavotirda', 'обеспокоенный', 'She was worried about the exam.'), w('instead', 'o‘rniga', 'вместо этого', 'I don’t drink coffee. I drink tea instead.'), w('arrive', 'yetib kelmoq', 'прибывать', 'We arrived at noon.')] }],
    questions: [
      ['choice', 'Why did Marat take a taxi?', ['He was late', 'It was raining', 'He lost his way'], ['He was late'], 'Marat was late for a job interview, so he took a taxi'],
      ['choice', 'When did he see that he had no phone?', ['In the taxi', 'After he went into the building', 'When he got home'], ['After he went into the building'], 'Ten minutes later he put his hand in his pocket.'],
      tf('The woman at the front desk helped Marat.', 'True', 'She let him use her phone'),
      ['choice', 'Why didn’t the driver answer at first?', ['He was driving', 'He didn’t hear the phone', 'The phone was broken'], ['He was driving'], 'I was driving, so I couldn’t answer'],
      ['gap', 'Who gave the driver the address? Marat’s ___', null, ['sister'], 'Then your sister called. She told me your address.'],
      tf('The driver was over seventy years old.', 'Not given'),
      ['gap', 'What did the driver ask for? A glass of cold ___', null, ['water'], 'He asked for a glass of cold water instead'],
    ],
  },
  {
    slug: 'read-library-of-things', kind: 'reading', level: 'B1', title: 'The library that lends drills', minutes: 10,
    parts: [{ paragraphs: [
      'In most homes there is a drawer or a cupboard full of things that are hardly ever used. An electric drill is the classic example: people buy one to put up a shelf, use it for a quarter of an hour, and then forget about it. In the town of Fernbridge, a group of neighbours decided that this made no sense, and in 2019 they opened a “library of things” in an empty shop.',
      'It works much like an ordinary library. Members pay a small amount each year and can borrow up to four objects at a time for one week. There are tools, tents, sewing machines, a projector for film nights and even a machine for making ice cream, which is booked every weekend from May to September.',
      'Olga Brandt, who runs the library with eleven volunteers, admits that the beginning was difficult. “We thought people would come for the tools,” she says. “But during the first months they mostly came because they were curious, had a cup of tea and left without borrowing anything.” What changed the situation was a series of free Saturday workshops, where visitors learned to repair a bicycle or change a plug. Once people felt confident about using the tools, they started to take them home.',
      'Things do get broken, of course. The library asks members to report damage honestly and does not charge them for normal wear. According to Brandt, only two objects have ever disappeared, and one of them came back a year later with an apology. A bigger problem is space: the shop is now so full that the volunteers have stopped accepting gifts of furniture.',
      'Brandt is often asked whether the idea will harm local shops. She doubts it. The owner of the hardware store across the street has become a member himself, and he sends customers to the library when they need something for one day only. “They come back to him for the screws,” she says.',
    ], words: [w('borrow', 'qarzga olmoq', 'брать на время', 'Can I borrow your pen?'), w('volunteer', 'ko‘ngilli', 'волонтёр', 'Volunteers run the library.'), w('damage', 'zarar, shikast', 'повреждение', 'Please report any damage.'), w('curious', 'qiziquvchan', 'любопытный', 'I was curious about the noise.')] }],
    questions: [
      ['choice', 'The writer mentions an electric drill to show that', ['good tools are expensive', 'people buy things they rarely need', 'repairs are difficult at home'], ['people buy things they rarely need'], 'use it for a quarter of an hour, and then forget about it'],
      ['gap', 'Members can keep an object for one ___', null, ['week'], 'can borrow up to four objects at a time for one week'],
      tf('The ice cream machine is popular in summer.', 'True', 'which is booked every weekend from May to September'),
      ['choice', 'What did most visitors do in the first months?', ['They borrowed tools', 'They looked around but borrowed nothing', 'They brought objects as gifts'], ['They looked around but borrowed nothing'], 'left without borrowing anything'],
      ['choice', 'More people began to borrow tools after', ['the yearly price went down', 'they learned how to use them', 'the library moved to a new shop'], ['they learned how to use them'], 'Once people felt confident about using the tools, they started to take them home.'],
      tf('Members must pay when an object becomes worn from normal use.', 'False', 'does not charge them for normal wear'),
      tf('The library plans to open a second shop.', 'Not given'),
      ['choice', 'What do we learn about the owner of the hardware store?', ['He has lost many customers', 'He wants the library to close', 'He recommends the library to some customers'], ['He recommends the library to some customers'], 'he sends customers to the library when they need something for one day only'],
    ],
  },
  {
    slug: 'read-night-trains', kind: 'reading', level: 'B1', title: 'Sleeping on the way', minutes: 10,
    parts: [{ paragraphs: [
      'When Farida’s company asked her to visit an office 900 kilometres away, everyone expected her to fly. She took the night train instead, and she has been writing about trains ever since.',
      '“People tell me that flying takes only ninety minutes,” she says. “That is true, but they forget the trip to the airport, the queues and the wait for the bags. I counted it once: from my door to the hotel it took six hours. The train takes ten, but I am asleep for eight of them.” She also saves the price of a night in a hotel, which her manager was pleased to hear.',
      'Not everything is perfect. On her first journey Farida shared a compartment with a man who snored, and she arrived with a headache. Now she always packs earplugs, a scarf to cover her eyes and her own cup, because she dislikes drinking tea from plastic. She also avoids the bed directly above the wheels, which is the noisiest one in every carriage.',
      'What surprised her most was the conversations. On a plane, she says, nobody speaks to you. On a train people share bread, fruit and stories. She has learned how to choose a melon from a farmer and has heard about a village wedding with six hundred guests. She writes some of these stories down before she falls asleep, and last spring a small magazine printed three of them.',
      'Farida does not think that everybody should give up flying. For someone who has to be home the same evening, she admits, a train makes no sense. But if the only reason for flying is habit, she suggests trying the other way once.',
    ], words: [w('queue', 'navbat', 'очередь', 'There was a long queue at the airport.'), w('avoid', 'chetlab o‘tmoq, qochmoq', 'избегать', 'I avoid coffee in the evening.'), w('habit', 'odat', 'привычка', 'Reading at night is a good habit.'), w('admit', 'tan olmoq', 'признавать', 'She admitted that she was wrong.')] }],
    questions: [
      ['choice', 'Why does Farida say that flying is not as fast as people think?', ['Planes are often late', 'People don’t count the whole trip', 'The airport closes at night'], ['People don’t count the whole trip'], 'they forget the trip to the airport, the queues and the wait for the bags'],
      ['gap', 'How many hours did the trip by plane take from door to door? ___', null, ['six', '6', 'six hours', '6 hours'], 'from my door to the hotel it took six hours'],
      tf('Farida’s manager was unhappy that she took the train.', 'False', 'which her manager was pleased to hear'),
      ['gap', 'She brings her own ___ because she doesn’t like plastic ones.', null, ['cup'], 'her own cup, because she dislikes drinking tea from plastic'],
      ['choice', 'Which bed does she avoid?', ['The highest one', 'The one near the door', 'The one above the wheels'], ['The one above the wheels'], 'She also avoids the bed directly above the wheels'],
      tf('A magazine has printed some of her stories.', 'True', 'last spring a small magazine printed three of them'),
      tf('The magazine paid her for the stories.', 'Not given'),
      ['choice', 'What is Farida’s advice?', ['Never fly again', 'Try a night train once', 'Always take a train for work'], ['Try a night train once'], 'she suggests trying the other way once'],
    ],
  },
  {
    slug: 'read-quiet-office', kind: 'reading', level: 'B2', title: 'The cost of an interruption', minutes: 12,
    parts: [{ paragraphs: [
      'Ask office workers what stops them from doing their best work and few will mention a lack of talent or time. They will talk about interruptions: the colleague with a quick question, the message that flashes in the corner of the screen, the meeting that could have been a paragraph. Each of these takes a minute or two. The trouble is what happens afterwards, because returning to a demanding task is not like switching a lamp back on. The thread has to be picked up again, and part of it is usually lost.',
      'At a design firm called Halden & Pike, the managers tried to deal with this by declaring every morning “silent”. No calls, no messages, no conversations at desks before noon. For two weeks the office was delighted. In the third week the problems began. New employees, who depended on small questions to learn the job, found themselves stuck for hours. Others simply saved up their questions and released them all at 12.01, turning lunchtime into the noisiest part of the day.',
      'The firm did not abandon the experiment, but it changed its shape. Rather than protecting the same hours for everybody, it now asks each team to agree on two periods of ninety minutes a week, and it appoints one person per day who may always be disturbed. That person expects to get little done and is not blamed for it. Oddly, the role has become popular. “You get to know what everyone is working on,” one designer explained. “It is the only day when nobody expects me to concentrate.”',
      'What can be learned from this? Perhaps that silence is not the point. The staff who gained most were not those with the quietest desks but those who knew in advance when they would be left alone. Being able to rely on a protected hour allowed them to begin difficult work, instead of filling the morning with small tasks in case somebody called.',
      'It would be unwise to turn a single company’s experience into a rule. Halden & Pike is small, its work is unusual, and nobody measured the results with any care. Still, the questions it raises are worth asking anywhere: who pays for an interruption, and does the person who interrupts know the price?',
    ], words: [w('interruption', 'xalaqit, bo‘linish', 'прерывание, помеха', 'I worked for an hour without interruption.'), w('abandon', 'voz kechmoq', 'отказываться, бросать', 'They abandoned the plan.'), w('rely on', 'ishonmoq, tayanmoq', 'полагаться на', 'You can rely on her.'), w('in advance', 'oldindan', 'заранее', 'Book the tickets in advance.')] }],
    questions: [
      ['choice', 'What is the main point of the first paragraph?', ['Interruptions are longer than people realise', 'The real cost of an interruption comes after it ends', 'Most interruptions are caused by technology'], ['The real cost of an interruption comes after it ends'], 'The trouble is what happens afterwards'],
      ['choice', 'Why did silent mornings fail for new employees?', ['They needed quick help to learn', 'They were given too much work', 'They preferred to work at home'], ['They needed quick help to learn'], 'who depended on small questions to learn the job'],
      ['choice', 'What happened at lunchtime under the first system?', ['The office was empty', 'Many questions were asked at once', 'Managers held meetings'], ['Many questions were asked at once'], 'Others simply saved up their questions and released them all at 12.01'],
      ['gap', 'Under the new system each team has ___ protected periods a week.', null, ['two', '2'], 'two periods of ninety minutes a week'],
      tf('The person who may be disturbed is criticised for finishing less work.', 'False', 'is not blamed for it'),
      ['choice', 'According to the writer, who gained most?', ['People with quiet desks', 'People who knew when they would not be disturbed', 'People who did small tasks first'], ['People who knew when they would not be disturbed'], 'those who knew in advance when they would be left alone'],
      tf('The firm’s income rose after the change.', 'Not given'),
      ['choice', 'What is the writer’s attitude to the firm’s results?', ['They prove that all offices should copy the system', 'They are interesting but not strong evidence', 'They show that such experiments are useless'], ['They are interesting but not strong evidence'], 'It would be unwise to turn a single company’s experience into a rule.'],
    ],
  },
  {
    slug: 'read-map-makers', kind: 'reading', level: 'C1', title: 'What a map leaves out', minutes: 14,
    parts: [{ paragraphs: [
      'A map that showed everything would be useless, for it would be as large and as cluttered as the place itself. Leaving things out is therefore not a failure of map-making but its essence, and what a map omits tells us at least as much about its makers as what it includes. The tourist map that ignores the industrial quarter, the railway map that straightens every curve and the military map that marks a well but not the family who depend on it are all accurate in their fashion. None of them is innocent.',
      'This is easier to accept when the map is old. We smile at the sea monsters in the margins and feel superior to the traveller who drew a mountain range from rumour. Modern maps, by contrast, arrive with an air of finality. They are assembled from satellite images, updated by the hour, and presented in a visual style so familiar that we no longer notice it is a style at all. Yet somebody has decided that a coffee chain deserves a symbol at a scale where a mosque or a playground does not, and that a footpath used daily by several hundred people is too insignificant to draw because no vehicle can use it.',
      'Consider the case of Tashbulak, an invented name for a real sort of place: an informal settlement on the edge of a growing city. On the official map it appeared for years as a pale empty patch. The emptiness had consequences. Ambulances could not be directed there, letters could not be delivered, and when a bus route was planned it curved neatly around several thousand people who, as far as the planners could tell, did not exist. It was residents with ordinary telephones who eventually recorded the lanes, one evening at a time, and gave them names.',
      'It would be pleasant to end the story there, with the blank filled in and justice done. In practice the new map brought new visitors, not all of them welcome. Land that had been invisible became land that could be priced. Some of those who had walked the lanes with their telephones later wondered whether they had drawn the first line of an eviction notice. Visibility, it turns out, is a form of exposure as well as a form of recognition, and those who are asked to make themselves visible are entitled to know who will be looking.',
      'None of this is an argument against maps, still less against accurate ones. It is an argument for reading them as we would read any other text: with attention to the author, the audience and the silences. The most useful question to put to a map is not “Is it true?” but “For whom was this enough?”',
    ], words: [w('omit', 'tushirib qoldirmoq', 'опускать, пропускать', 'You omitted an important detail.'), w('insignificant', 'arzimas', 'незначительный', 'The difference is insignificant.'), w('consequence', 'oqibat', 'последствие', 'The decision had serious consequences.'), w('be entitled to', 'haqli bo‘lmoq', 'иметь право на', 'You are entitled to a refund.')] }],
    questions: [
      ['choice', 'In the first paragraph, the writer claims that leaving things out is', ['a sign of careless work', 'a necessary part of making a map', 'a problem that technology has solved'], ['a necessary part of making a map'], 'Leaving things out is therefore not a failure of map-making but its essence'],
      ['choice', 'What does the writer suggest about modern maps?', ['Their choices are harder to notice', 'They contain more errors than old maps', 'They are drawn mainly for tourists'], ['Their choices are harder to notice'], 'so familiar that we no longer notice it is a style at all'],
      ['choice', 'Why was the footpath not drawn?', ['It was dangerous', 'Vehicles could not use it', 'Few people walked there'], ['Vehicles could not use it'], 'too insignificant to draw because no vehicle can use it'],
      tf('The bus route was planned without knowing about the people who lived there.', 'True', 'as far as the planners could tell, did not exist'),
      tf('The residents were paid for recording the lanes.', 'Not given'),
      ['choice', 'What did some residents later fear?', ['That their map was inaccurate', 'That their work had helped others to take the land', 'That the lanes would be renamed'], ['That their work had helped others to take the land'], 'whether they had drawn the first line of an eviction notice'],
      ['gap', 'The writer describes visibility as a form of recognition and also of ___', null, ['exposure'], 'Visibility, it turns out, is a form of exposure as well as a form of recognition'],
      ['choice', 'Which sentence best sums up the writer’s view?', ['Maps should be read critically, like other texts', 'Maps do more harm than good', 'Only local people should make maps'], ['Maps should be read critically, like other texts'], 'reading them as we would read any other text'],
    ],
  },
]
