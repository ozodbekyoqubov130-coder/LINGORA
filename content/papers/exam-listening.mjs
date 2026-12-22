// A full listening paper in the format of the IELTS Listening test: 4 parts, 40 questions, each part heard once.
// Written for Lingora. It is not official material. All people, places and projects are invented.
const gap = (prompt, accepted, evidence) => ['gap', prompt, null, accepted, evidence]
const mc = (prompt, options, n, evidence) => ['choice', prompt, options, [options[n]], evidence]
const pick = (prompt, options, answer, evidence) => ['select', prompt, options, [answer], evidence]
const script = (s) => s.trim().split('\n').map((l) => { const i = l.indexOf(':'); return { who: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } })
const S = ['A', 'B', 'C', 'D', 'E', 'F', 'G']

export const examListening = {
  slug: 'exam-listening-1', kind: 'listening', level: 'B2', exam: true, title: 'Listening paper 1', minutes: 40,
  parts: [
    {
      title: 'Part 1', intro: 'You will hear a woman phoning a community centre about a pottery course.',
      lines: script(`
        Man: Good morning, Millbrook Community Centre. How can I help you?
        Woman: Oh, hello. I’m calling about the pottery course. Is it still possible to join?
        Man: The one for beginners? Yes, there are three places left. It starts on the fourteenth of March.
        Woman: The fourteenth. Good, I’m back from my trip by then. And which evening is it?
        Man: It used to be on Wednesdays, but this time it’s on Tuesdays, from seven until nine.
        Woman: Tuesdays are even better for me. How long does the course last?
        Man: Eight weeks altogether. There’s no class in the second week of April, because of the holiday.
        Woman: I see. And what does it cost?
        Man: The full price is ninety-five pounds, but if you live in Millbrook, you pay eighty.
        Woman: I live just outside, I’m afraid, so it’s ninety-five for me. Does that include everything?
        Man: It includes the clay and the use of the oven. The only thing you need to bring is an apron. And some people like to bring an old towel as well, but you don’t have to.
        Woman: An apron. Right. I’d like to book a place, please.
        Man: Lovely. Can I take your name?
        Woman: It’s Helen Renwick. That’s R, E, N, W, I, C, K.
        Man: Thank you. And a phone number?
        Woman: It’s oh seven seven, four one two, six three nine. Sorry, that’s my old one. It’s oh seven seven, four one two, five eight six.
        Man: Five eight six. Got it. Have you done any pottery before, Mrs Renwick?
        Woman: Never. My daughter gave me a book about it for my birthday, and that’s what made me curious.
        Man: That’s a nice present. Now, the class is in the garden room, not in the main building. You go through the car park and past the bicycles. The door is green.
        Woman: The green door. And is there somewhere to park?
        Man: Yes, it’s free after six o’clock. Just one more question. How did you hear about the course?
        Woman: I saw a poster at the dentist’s, actually.
        Man: Really? We always wonder whether anybody reads those! Well, you’re on the list. We look forward to seeing you.`),
      groups: [{ from: 1, to: 10, instruction: 'Complete the form. Write ONE WORD AND/OR A NUMBER for each answer.' }],
    },
    {
      title: 'Part 2', intro: 'You will hear a manager talking to new volunteers at a nature reserve.',
      lines: script(`
        Speaker: Welcome to Saltmere Nature Reserve, and thank you all for giving up your Saturday. I’m Priya, and I look after the volunteers. I’ll tell you a little about the place first, and then we’ll talk about who does what.
        Speaker: People often ask how old the reserve is. The lake itself was dug about a hundred years ago, when gravel was needed to build the railway. It was left alone for decades and filled with water by itself. Birds moved in, and local people began to visit. But it only became a nature reserve in 1988, after a plan to build a hotel here was turned down.
        Speaker: Most of our visitors come in spring, for the flowers and the young birds, and that is when the car park is full by ten. But if you ask me, the best time is late autumn. That’s when the geese arrive from the north, thousands of them, and in the evening they all come down on the water together. You won’t forget it.
        Speaker: Now, there’s one rule that I need everyone to remember. You’ll see visitors feeding the ducks with bread. I know it looks harmless, but it makes the birds ill, and it makes the water dirty. Please don’t shout at anybody. Just offer them a bag of the right seeds from the shop. We give those away free, for exactly this reason.
        Speaker: The café, by the way, is the only part of the reserve that isn’t run by us. It belongs to a local family. They give volunteers a hot drink on every working day, which is very kind of them, but you do pay for food.
        Speaker: Right, let’s look at today’s jobs. There are five places where we need people.
        Speaker: First, the bird tower. The steps are fine, but the floor at the top needs painting, so that’s for anyone who isn’t afraid of heights.
        Speaker: Then there’s the north path. It’s been closed since the storm, because two trees came down across it. The large pieces have already gone, but we need people to clear the branches.
        Speaker: At the visitor centre, a school group is coming at eleven. If you’re good with children, you could help them to look at pond water through the microscopes.
        Speaker: Next, the wooden bridge. Nothing’s wrong with it, but we want to know how many people use it. So whoever goes there will have a comfortable chair, and simply count.
        Speaker: And finally the meadow. That’s the big field behind the café. We planted young trees there in November, and they need water today, since we’ve had no rain for three weeks.
        Speaker: Gloves and tools are in the blue hut. Please bring everything back by four, and write your hours in the book, because that’s how we show the council what you do. Any questions?`),
      groups: [
        { from: 11, to: 15, instruction: 'Choose the correct answer.' },
        { from: 16, to: 20, instruction: 'What will volunteers do in each place today? Choose the correct letter, A–G. There are two letters you do not need.', list: ['A  count visitors', 'B  water plants', 'C  repair steps', 'D  help children', 'E  paint', 'F  sell seeds', 'G  remove branches'] },
      ],
    },
    {
      title: 'Part 3', intro: 'You will hear two students, Omar and Beth, talking to their tutor about a project on food waste.',
      lines: script(`
        Tutor: Come in, both of you. So, how is the project on food waste going?
        Beth: Quite well, I think. We’ve finished collecting the information from the university canteen.
        Tutor: Remind me why you chose the canteen. I thought you wanted to study supermarkets.
        Omar: We did, but the supermarkets wouldn’t give us their figures. The canteen manager was happy to help, as long as we shared the results with her.
        Tutor: That’s a fair exchange. And how did you measure the waste?
        Beth: At first we asked students to fill in a form about what they’d left on the plate. But people wrote what sounded good. So in the end we weighed the bins every day for four weeks.
        Omar: Which was not very pleasant, but at least the bins don’t lie.
        Tutor: No, they don’t. What did you find?
        Omar: I’d expected meat to be the biggest problem, or maybe salad. But almost half of it was bread and rice, things that come with the meal whether you ask for them or not.
        Beth: That was the surprise for me too. People weren’t throwing away food they had chosen. They were throwing away food they’d been given.
        Tutor: That’s an important difference. Make sure you put it at the centre of your report. And then you tried a change, didn’t you?
        Beth: Yes. In the third week the canteen used smaller plates. Waste went down by about a fifth.
        Omar: But I’m not sure we can trust that. It was also the week of the exams, so there were fewer people in the canteen, and some of them just bought a sandwich.
        Beth: I think we can still use it, if we compare the waste per person instead of the total.
        Tutor: Beth’s right, but Omar’s worry should be in the report as well. Say openly what might have gone wrong. Readers trust you more if you do.
        Omar: OK. So we’ll add a section about the limits of the study.
        Tutor: Good. Now, let’s decide what happens next. You have three weeks. Who’s doing what?
        Beth: I’ll draw the charts, because I’ve already started learning the software.
        Omar: And I’m going to write the introduction. I’ve read most of the articles.
        Tutor: What about the interview with the canteen manager? You mentioned it last time.
        Omar: We should do that together. She talks very fast, so one of us can ask and the other can take notes.
        Beth: Yes, agreed. And Omar, could you check the list of sources? I always get the commas wrong.
        Omar: Sure, I’ll do that.
        Tutor: And the presentation?
        Beth: I don’t mind speaking, but I’d rather not do it alone.
        Omar: No, of course. Half each.
        Tutor: Excellent. One piece of advice about that. Last year’s groups put far too much text on their slides, and everyone read instead of listening. Try a photograph of one full bin. People will remember that longer than any number.`),
      groups: [
        { from: 21, to: 25, instruction: 'Choose the correct answer.' },
        { from: 26, to: 30, instruction: 'Who will do each task? Choose the correct answer.' },
      ],
    },
    {
      title: 'Part 4', intro: 'You will hear part of a lecture about the history of street lighting.',
      lines: script(`
        Lecturer: Today I’d like to look at something so ordinary that we only notice it when it fails: the light in our streets. And I want to argue that its history is not really a history of technology. It’s a history of who was allowed to be outside at night.
        Lecturer: For most of the past, towns after dark were simply dark. In many European cities the gates were closed in the evening, and a bell told people to go home. Anyone who had a good reason to be outside was expected to carry a light, and this was not for their own safety. It was so that the guards could see their face. In other words, the first street lighting was a kind of identity card.
        Lecturer: In the second half of the seventeenth century, several large cities began to hang lanterns in the streets. Paris was among the first, in the 1660s. The lanterns contained candles, they hung on ropes across the middle of the road, and they were paid for by a special tax on houses. They were not very bright. They were also not very popular with everyone. Breaking lanterns became a favourite form of protest, and it was punished severely, because the lantern stood for the king.
        Lecturer: The next great change was gas. From the early nineteenth century, gas lamps spread through London and then through other cities. They were perhaps ten times as bright as the old oil lamps, and the effect on daily life was enormous. Shops stayed open later. Factories could run at night, which was good for the owners and rather less good for the workers. Theatres began later, so dinner moved later too. Some historians would say that evening, as we understand it, was invented by the gas company.
        Lecturer: Gas lamps needed people. Each lamplighter looked after perhaps seventy or eighty lamps, and had to visit every one of them twice, once at sunset and once at dawn. He carried a long pole and, in many towns, he also woke people for work by knocking on their windows. When electricity arrived, towards the end of the century, his profession disappeared within about fifty years.
        Lecturer: The first electric street lamps were actually too bright. They were called arc lights, and they were so strong that they had to be placed on high towers. Ladies complained that the light was unkind to their skin, and birds sang all night. Only when smaller bulbs had been developed could electric light come down to the level of the street.
        Lecturer: Which brings me to the present. In the last twenty years we’ve begun, for the first time, to ask whether we have too much light. Astronomers were the first to complain, because they could no longer see the stars. Then biologists joined them. Insects circle around lamps until they die, and young turtles, which should walk towards the sea, walk towards the hotel instead.
        Lecturer: Some towns are now trying lamps that become brighter only when somebody passes, and reports suggest that they can save a great deal of energy. The objection you’ll hear is safety. But the research on lighting and crime is less clear than most people believe. More light helps us to feel safe. Whether it makes us safe is another question, and that is what I’d like you to read about for next week.`),
      groups: [{ from: 31, to: 40, instruction: 'Complete the notes. Write ONE WORD ONLY for each answer.' }],
    },
  ],
  questions: [[
    gap('Course begins on: ___ March', ['14', '14th', 'fourteenth', 'fourteen'], 'It starts on the fourteenth of March.'),
    gap('Day of the class: ___', ['Tuesday', 'Tuesdays'], 'this time it’s on Tuesdays'),
    gap('Length: ___ weeks', ['8', 'eight'], 'Eight weeks altogether.'),
    gap('Price for Helen: £ ___', ['95', 'ninety-five', 'ninety five', '£95', '£ 95'], 'so it’s ninety-five for me'),
    gap('She must bring: an ___', ['apron', 'an apron'], 'The only thing you need to bring is an apron.'),
    gap('Family name: ___', ['Renwick'], 'That’s R, E, N, W, I, C, K.'),
    gap('Telephone: 077 412 ___', ['586', '5 8 6', 'five eight six'], 'It’s oh seven seven, four one two, five eight six.'),
    gap('Interest began with: a ___ from her daughter', ['book'], 'My daughter gave me a book about it for my birthday'),
    gap('Room: the ___ room', ['garden'], 'the class is in the garden room'),
    gap('Heard about the course from: a ___', ['poster'], 'I saw a poster at the dentist’s'),
  ], [
    mc('The lake was originally made', ['to supply the town with water.', 'to get material for a railway.', 'to attract birds.'], 1, 'when gravel was needed to build the railway'),
    mc('What happened in 1988?', ['A hotel was built.', 'The lake was dug.', 'The reserve was created.'], 2, 'it only became a nature reserve in 1988'),
    mc('When does Priya most like the reserve?', ['In spring', 'In late autumn', 'In winter'], 1, 'if you ask me, the best time is late autumn'),
    mc('What should volunteers do when visitors feed bread to the ducks?', ['Give them something better to use', 'Ask them to leave', 'Tell the shop'], 0, 'Just offer them a bag of the right seeds from the shop.'),
    mc('In the café, volunteers get', ['free meals.', 'cheaper food.', 'a free hot drink.'], 2, 'They give volunteers a hot drink on every working day'),
    pick('Bird tower', S, 'E', 'the floor at the top needs painting'),
    pick('North path', S, 'G', 'we need people to clear the branches'),
    pick('Visitor centre', S, 'D', 'you could help them to look at pond water through the microscopes'),
    pick('Wooden bridge', S, 'A', 'we want to know how many people use it'),
    pick('Meadow', S, 'B', 'they need water today'),
  ], [
    mc('Why did the students choose the canteen?', ['It was closer than the supermarkets.', 'The supermarkets did not share their figures.', 'Their tutor advised it.'], 1, 'the supermarkets wouldn’t give us their figures'),
    mc('Why did they stop using the forms?', ['The answers were not honest.', 'Too few students answered.', 'The forms were too long.'], 0, 'But people wrote what sounded good.'),
    mc('What was thrown away most?', ['Meat', 'Salad', 'Bread and rice'], 2, 'almost half of it was bread and rice'),
    mc('Omar doubts the result of the third week because', ['the plates were too small.', 'it was not a normal week.', 'the bins were weighed only once.'], 1, 'It was also the week of the exams'),
    mc('The tutor wants the students to', ['describe the weak points of their study.', 'leave out the third week.', 'repeat the experiment.'], 0, 'Say openly what might have gone wrong.'),
    ...[['Draw the charts', 1, 'I’ll draw the charts'], ['Write the introduction', 0, 'I’m going to write the introduction'], ['Interview the manager', 2, 'We should do that together.'], ['Check the sources', 0, 'Sure, I’ll do that.'], ['Give the presentation', 2, 'Half each.']]
      .map(([p, n, e]) => mc(p, ['Omar', 'Beth', 'Both of them'], n, e)),
  ], [
    gap('Early times: people outside at night had to carry a light so that guards could see their ___', ['face', 'faces'], 'It was so that the guards could see their face.'),
    gap('17th-century Paris: lanterns were paid for by a ___ on houses', ['tax'], 'a special tax on houses'),
    gap('Breaking lanterns was a form of ___', ['protest'], 'Breaking lanterns became a favourite form of protest'),
    gap('Gas lighting: shops, factories and ___ changed their hours', ['theatres', 'theaters'], 'Theatres began later, so dinner moved later too.'),
    gap('Lamplighters carried a long ___', ['pole'], 'He carried a long pole'),
    gap('In many towns they also ___ people for work', ['woke'], 'he also woke people for work by knocking on their windows'),
    gap('Arc lights were so strong that they stood on high ___', ['towers'], 'they had to be placed on high towers'),
    gap('Today: the first to complain about too much light were ___', ['astronomers'], 'Astronomers were the first to complain'),
    gap('Young ___ walk in the wrong direction because of lamps', ['turtles'], 'young turtles, which should walk towards the sea'),
    gap('New lamps that react to people can save ___', ['energy'], 'they can save a great deal of energy'),
  ]],
}

export const examWriting = {
  slug: 'exam-writing-1', kind: 'writing', level: 'B2', exam: true, title: 'Writing paper 1', minutes: 60,
  parts: [
    { title: 'Task 1', minutes: 20, aim: 150, category: 'ielts1',
      task: 'The table below shows how people travelled to work in one city in three different years. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      table: { caption: 'Main way of travelling to work, percentage of workers (invented figures)', head: ['', '2004', '2014', '2024'], rows: [['Car', '58', '51', '37'], ['Bus or tram', '24', '22', '26'], ['Bicycle', '3', '8', '17'], ['On foot', '13', '12', '11'], ['Working from home', '2', '7', '9']] } },
    { title: 'Task 2', minutes: 40, aim: 250, category: 'ielts2',
      task: 'In many families, grandparents play a smaller part in bringing up children than they did in the past. Do the advantages of this change outweigh the disadvantages? Give reasons for your answer and include any relevant examples from your own knowledge or experience.' },
  ],
  questions: [[], []],
}
