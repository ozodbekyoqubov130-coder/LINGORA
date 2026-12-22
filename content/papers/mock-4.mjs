// Mock test 4 in the format of IELTS Academic: listening, reading and writing. Written for Lingora. It is not official material.
// Invented: every person, place and study, except the history of tinned food (listening 4) and of the shipping container
// (reading 1), which are matters of public record.
import { gap, heading, mc, pick, script, tf, TFNG, yn, YNNG } from './kit.mjs'

const area = pick('H'), title = heading(8), ending = pick('F'), word = pick('H')

export const listening4 = {
  slug: 'exam-listening-4', kind: 'listening', level: 'B2', exam: true, title: 'Listening paper 4', minutes: 40,
  parts: [
    {
      title: 'Part 1', intro: 'You will hear a student phoning a garden centre about a part-time job.',
      lines: script(`
        Manager: Greenway Garden Centre, Peter Dale speaking.
        Student: Oh, good morning. I saw on your website that you’re looking for somebody to help at weekends. Is the job still free?
        Manager: It is, yes. We’ve had a few calls, but we haven’t chosen anyone. Can I ask you some questions now?
        Student: Of course.
        Manager: Let’s begin with your name.
        Student: Hannah Birkett. That’s B, I, R, K, E, T, T.
        Manager: Two Ts at the end. Thank you. And are you at school, Hannah, or at the university?
        Student: At the university. I’m in my second year. I was going to do biology, but I changed my mind, and now I’m studying history.
        Manager: Well, we’ve got some very old trees here. Now, the days. We need somebody for two days a week.
        Student: I’m free on Fridays, because I don’t have any classes. I can’t do Saturdays, I’m afraid, I play in an orchestra. But Sundays would be fine.
        Manager: Friday and Sunday. That suits us, actually, because everybody else wants the Saturday. When could you start? Our busy time begins on the first of April.
        Student: I’ve got exams until the fifteenth. Could I start on the eighteenth?
        Manager: The eighteenth of April. Yes, we can manage until then. Have you ever had a job before?
        Student: Not with plants. But I worked in a bakery for two summers, so I’m used to getting up early and carrying heavy things.
        Manager: That’s more useful than you’d think. Now, the pay. It’s ten pounds eighty an hour for the first month, while you’re learning. After that it goes up to eleven pounds forty.
        Student: So eleven forty from the second month. That’s good.
        Manager: You won’t be at the till, by the way. We’ve got enough people there. We’d like you to look after the vegetables. You’d water the young plants and tell customers how to grow them.
        Student: I don’t know much about vegetables, to be honest.
        Manager: Don’t worry, we’ll teach you. We give you a green shirt and gloves. The only thing you have to bring yourself is a pair of strong boots.
        Student: I’ve got some of those.
        Manager: Good. And there’s one more thing that people like. Everyone who works here pays less for our plants. It’s ten per cent for part-time staff in most garden centres, but we take off twenty.
        Student: Twenty per cent! My mother will be pleased.
        Manager: They always are. Now, I’d like to meet you before we decide. Could you come on Thursday at four?
        Student: Yes, that’s fine. Where shall I go? To the office?
        Manager: The office is being painted. Come to the café, it’s next to the main entrance, and ask for me there.
        Student: I will. Thank you very much, Mr Dale.`),
      groups: [{ from: 1, to: 10, instruction: 'Complete the form. Write ONE WORD OR A NUMBER for each answer.' }],
    },
    {
      title: 'Part 2', intro: 'You will hear the head of a new public library welcoming its first visitors.',
      lines: script(`
        Librarian: Good morning, everyone, and welcome to the Bath Street Library. Some of you are looking at the floor, and yes, you’re right. You’re standing in a swimming pool. This building was the town’s public baths for ninety-one years.
        Librarian: People often ask me why the pool closed. It certainly wasn’t for lack of swimmers. There were queues at the door until the last day. But the roof had begun to let in the rain, and the repairs would have cost more than a new pool. So a new one was built near the station, and this lovely old place stood empty.
        Librarian: The town council wanted to sell it. One plan was for flats, and another was for a car park. Then a class of ten-year-olds from the primary school across the road wrote a letter to the newspaper. They said that they had nowhere warm to read after school. It was a very short letter, but two thousand people signed it, and here we are.
        Librarian: Now, a few practical things. You can borrow up to twelve books at a time, for three weeks, just as you could in the old library. What we’ve given up is fines. If you bring a book back late, you won’t pay anything. We found that people who owed us money simply stopped coming, and then we lost both the book and the reader.
        Librarian: You’ll all want to look round, and please do. But if you have only a few minutes, there’s one thing I’d ask you to do before you go, and that’s to pick up a new card at the desk. Your old one won’t open the doors here. The guided tours and the competition go on all month, so there’s no hurry about those.
        Librarian: Let me tell you what you’ll find in each part of the building. We’ve kept all the old names, because everybody knows them.
        Librarian: The Deep End is exactly where it was. Go down the steps and you’ll find forty desks and thick walls. There are no telephones and no talking. Several students have told me it’s the only place in town where they can hear themselves think.
        Librarian: The Shallow End is the opposite. It’s noisy, it’s full of cushions, and nothing is higher than your knee. It’s for our youngest readers, and there’s a story there every morning at ten.
        Librarian: Next, the Changing Rooms. They’re small, they have doors that shut, and the old tiles do wonderful things to a voice. So we’ve put in microphones, and you can book a room for an hour and record your own songs.
        Librarian: The Boiler House used to heat the water, and it’s still the warmest corner of the building. We thought about putting the newspapers in there. But then somebody pointed out that it was the natural place for soup, cakes and hot chocolate, and I think that was the right decision.
        Librarian: If you go up to the Balcony, where parents used to sit and watch, you’ll find every copy of the town’s newspaper since eighteen eighty-four. Do ask for help with the older ones, because the paper is very thin.
        Librarian: And finally the Ticket Office, just behind you. It doesn’t sell tickets any more, and it hasn’t got a single book in it. What it has got is drills, ladders, a sewing machine and a machine for cleaning carpets. You can take them home for a week, just like a novel.
        Librarian: That’s all from me. Enjoy your library, and please, no diving.`),
      groups: [
        { from: 11, to: 14, instruction: 'Choose the correct answer.' },
        { from: 15, to: 20, instruction: 'What can people do in each part of the library? Choose the correct letter, A–H. There are two letters you do not need.', list: ['A  read old newspapers', 'B  work in silence', 'C  get help with official forms', 'D  borrow tools', 'E  make music', 'F  learn a language', 'G  have something to eat', 'H  listen to children’s stories'] },
      ],
    },
    {
      title: 'Part 3', intro: 'You will hear two engineering students, Priya and Sam, discussing a project with their tutor.',
      lines: script(`
        Tutor: So, Priya, Sam, you’re designing a system that collects rain for a school garden. Remind me how you found the school.
        Sam: Well, it isn’t the one I went to, although everybody thinks so. And it isn’t near the university either. It takes us an hour to get there.
        Priya: The head teacher wrote to our department. They pay a lot for water, and she wanted to know if the students could do something about it. Nobody else had answered her.
        Tutor: Good for you. Now, I’ve read your first report. There was something odd about the figures.
        Priya: Yes, that was my fault. I took the rain for the whole year and divided it by twelve. The total’s right, and so is the size of the roof. But the garden needs most of its water in June and July, and that’s exactly when it hardly rains.
        Tutor: So your tank would have been empty when they needed it.
        Priya: Completely. So now it’s three times as big, and it fills up in spring.
        Tutor: And where will you put such a large thing? In front of the building?
        Sam: The children would like that, because they could paint it. But we’ve decided on the space behind the gym. It isn’t the closest place to the garden. The point is that the sun never reaches it. Warm water goes green very quickly, and we want to keep it cool.
        Tutor: Sensible. And what about the money? Tanks aren’t cheap.
        Sam: That’s what I expected too. But a farmer is giving us an old one for nothing. And we’ll do the work ourselves. What shocked me was the price of the pipes. They’re more than half of the whole budget.
        Tutor: They always are. People forget about pipes. Now, you’re presenting this to the school next month, aren’t you? Who’ll be there?
        Priya: Teachers, parents and about sixty children. We’ve prepared twenty slides, with all the calculations.
        Tutor: Hm. I’m sure the calculations are fine, and you can put them in the report. But I’d begin with a question for the children. Ask them how many buckets of water a tomato drinks. If they’re interested, their parents will be too.
        Sam: That’s a nice idea. We could bring a bucket.
        Tutor: Do. Now, take me through the system from the beginning. The rain falls on the roof. Then what?
        Sam: It runs down to the edge, into the pipes. There’s a metal net at the top of every pipe, and that stops the leaves. There are three big trees next to the building, so that’s important.
        Tutor: And birds? A roof is a dirty place.
        Priya: That’s the next step. The first water that comes down after a dry week is the dirtiest. So we don’t keep it. The first fifty litres go straight into the drain, and only then does a valve open.
        Tutor: Very good. I haven’t seen that in a student project before.
        Priya: After that the water goes slowly through a box of sand. We tried charcoal as well, but it made almost no difference, so we left it out.
        Tutor: And then into the tank.
        Sam: Yes. It’s white at the moment, but we’re going to paint it black, so that no light gets in.
        Tutor: And how does the water get from the tank to the garden? It’s uphill, isn’t it? You’ll need an electric pump.
        Sam: We’ll need a pump, but it won’t be electric. We’ve connected it to an old bicycle. Somebody sits on it and rides, and the water goes up the hill.
        Priya: We tested it with two of the children last week. The problem wasn’t getting them on. It was getting them off.`),
      groups: [
        { from: 21, to: 25, instruction: 'Choose the correct answer.' },
        { from: 26, to: 30, instruction: 'Complete the description of the system. Write ONE WORD ONLY for each answer.' },
      ],
    },
    {
      title: 'Part 4', intro: 'You will hear part of a lecture about the history of tinned food.',
      lines: script(`
        Lecturer: Most of us have a few tins at the back of a cupboard, and we don’t think of them as advanced technology. But the tin solved a problem that had troubled people since the beginning of history: how to keep food from one season to the next without drying it, salting it or smoking it.
        Lecturer: The story starts in France, at the end of the eighteenth century. A man called Nicolas Appert had a shop in Paris. He wasn’t a scientist. He made sweets, and he knew that fruit boiled with sugar stays good for a long time. He began to wonder whether it was really the sugar that did it, or the heat.
        Lecturer: He spent more than ten years on experiments. He put soup, vegetables and even milk into thick glass jars. He closed them with a cork, covered the cork with wax to keep the air out, and then boiled the jars in water for several hours. Months later the food was still good to eat.
        Lecturer: The French government was very interested, because it had armies all over Europe and they were hungry. In eighteen ten it paid Appert twelve thousand francs. There was one condition, however. He wasn’t allowed to keep the method secret. He had to describe it in a book, so that everyone could use it. And everyone did.
        Lecturer: I should add that Appert had no idea why his method worked. Nobody did. It was another fifty years before Louis Pasteur showed that food goes bad because of tiny living things, and that heat kills them.
        Lecturer: Now, glass has an obvious weakness, especially if you’re an army. In the same year, eighteen ten, a merchant in London, Peter Durand, was given a patent for using metal instead. His containers were made of iron, with a very thin layer of tin on the surface. The tin was there to prevent rust. So a tin, you see, was never really made of tin.
        Lecturer: Durand sold the idea to two engineers, and they opened a factory in London. Everything was done by hand. A man cut the metal, bent it and closed the edges, and even a skilled worker could finish only about ten in a day. So tinned food was a luxury. The Royal Navy bought it, but not for everybody. At first it was given only to sailors who were sick, because people believed that fresh meat would make them stronger.
        Lecturer: And how did you open one? With difficulty. The metal was so thick that some of the tins were heavier than the food inside them. One early tin of meat carried the advice to cut round the top with a hammer and a chisel. Soldiers used knives, stones, and sometimes their guns.
        Lecturer: Then, in the early eighteen fifties, came a scandal. Inspectors in the port of Portsmouth opened several hundred tins that had been bought for the navy, and found that the meat in most of them had gone bad. The smell was so terrible that the men could hardly stay in the room. The newspapers wrote about it for weeks. What had gone wrong? The factory hadn’t changed its method. It had changed the size. The new tins were much too large, and so the heat had never reached the middle.
        Lecturer: The tin opener arrived at last in the eighteen fifties, more than forty years after the tin. It could only happen when the metal had become thinner. The first American model looked rather like a weapon, and few people wanted it at home. It was mostly used in shops. The assistant opened your tin for you, and you carried it home open.
        Lecturer: So that’s a pattern I’d like you to notice, because we’ll meet it again. An invention is rarely finished when it appears. Somebody solves the first problem, and then it takes half a century to solve the problems that the solution has created.`),
      groups: [{ from: 31, to: 40, instruction: 'Complete the notes. Write ONE WORD ONLY for each answer.' }],
    },
  ],
  questions: [[
    gap('Name: Hannah ___', 'Birkett', 'That’s B, I, R, K, E, T, T.'),
    gap('University student, studying ___', 'history', 'now I’m studying history'),
    gap('Can work on Fridays and ___', ['Sundays', 'Sunday'], 'But Sundays would be fine.'),
    gap('First day: ___ April', ['18', '18th', 'eighteenth', 'eighteen'], 'Could I start on the eighteenth?'),
    gap('Has worked before in a ___', ['bakery', 'a bakery'], 'But I worked in a bakery for two summers'),
    gap('Pay from the second month: £ ___ an hour', ['11.40', '£11.40', '£ 11.40', '11,40', '11:40'], 'After that it goes up to eleven pounds forty.'),
    gap('Will look after the ___', ['vegetables', 'vegetable'], 'We’d like you to look after the vegetables.'),
    gap('Must bring her own ___', ['boots', 'strong boots'], 'The only thing you have to bring yourself is a pair of strong boots.'),
    gap('Pays ___ per cent less for plants', ['20', 'twenty', '20%'], 'but we take off twenty'),
    gap('Thursday, 4 o’clock: meet Mr Dale in the ___', ['café', 'cafe'], 'Come to the café'),
  ], [
    mc('Why did the swimming pool close?', ['Too few people used it.', 'The repairs were too expensive.', 'The council needed a car park.'], 1, 'the repairs would have cost more than a new pool'),
    mc('Who had the idea that led to the library?', ['Schoolchildren', 'The town council', 'A newspaper'], 0, 'a class of ten-year-olds from the primary school across the road wrote a letter to the newspaper'),
    mc('What is new about borrowing books?', ['People can keep them for longer.', 'People can take more of them.', 'People do not pay if they are late.'], 2, 'If you bring a book back late, you won’t pay anything.'),
    mc('What should people do today?', ['Get a new card', 'Join a guided tour', 'Enter the competition'], 0, 'pick up a new card at the desk'),
    area('The Deep End', 'B', 'There are no telephones and no talking.'),
    area('The Shallow End', 'H', 'there’s a story there every morning at ten'),
    area('The Changing Rooms', 'E', 'you can book a room for an hour and record your own songs'),
    area('The Boiler House', 'G', 'the natural place for soup, cakes and hot chocolate'),
    area('The Balcony', 'A', 'you’ll find every copy of the town’s newspaper since eighteen eighty-four'),
    area('The Ticket Office', 'D', 'What it has got is drills, ladders, a sewing machine and a machine for cleaning carpets.'),
  ], [
    mc('Why are the students working with this school?', ['Sam used to be a pupil there.', 'It is close to the university.', 'The school asked for help.'], 2, 'The head teacher wrote to our department.'),
    mc('What was the mistake in the first report?', ['Priya measured the roof wrongly.', 'Priya did not think about the seasons.', 'Priya forgot how much water plants need.'], 1, 'I took the rain for the whole year and divided it by twelve.'),
    mc('The tank will stand behind the gym because', ['there is no sun there.', 'it is close to the garden.', 'the children can decorate it.'], 0, 'The point is that the sun never reaches it.'),
    mc('What was Sam surprised by?', ['The price of the tank', 'The price of the pipes', 'The price of the work'], 1, 'What shocked me was the price of the pipes.'),
    mc('What does the tutor advise for the presentation?', ['Showing more calculations', 'Speaking mainly to the parents', 'Starting with a question'], 2, 'But I’d begin with a question for the children.'),
    gap('A metal net stops the ___ from the trees', ['leaves', 'leaf'], 'that stops the leaves'),
    gap('The first, dirty water goes into the ___', ['drain', 'drains'], 'The first fifty litres go straight into the drain'),
    gap('The water is cleaned in a box of ___', 'sand', 'After that the water goes slowly through a box of sand.'),
    gap('The tank is painted ___ to keep the light out', 'black', 'we’re going to paint it black'),
    gap('The pump is moved by an old ___', ['bicycle', 'bike'], 'We’ve connected it to an old bicycle.'),
  ], [
    gap('Nicolas Appert: his job was making ___', ['sweets', 'sweet'], 'He made sweets'),
    gap('He closed glass jars with cork and ___', 'wax', 'covered the cork with wax to keep the air out'),
    gap('To receive the money, he had to write a ___', ['book', 'a book'], 'He had to describe it in a book'),
    gap('Durand’s iron containers: a layer of tin prevented ___', ['rust', 'rusting'], 'The tin was there to prevent rust.'),
    gap('A good worker could make about ten tins in a ___', ['day', 'a day'], 'even a skilled worker could finish only about ten in a day'),
    gap('In the navy, only ___ sailors were given tinned food at first', ['sick', 'ill'], 'it was given only to sailors who were sick'),
    gap('Advice on one tin: open it with a hammer and a ___', ['chisel', 'a chisel'], 'cut round the top with a hammer and a chisel'),
    gap('1850s: food went bad because the new tins were too ___', ['large', 'big'], 'The new tins were much too large'),
    gap('A tin opener was possible only when the metal was ___', 'thinner', 'It could only happen when the metal had become thinner.'),
    gap('The first American openers were mostly used in ___', ['shops', 'a shop', 'shop'], 'It was mostly used in shops.'),
  ]],
}

export const reading4 = {
  slug: 'exam-reading-4', kind: 'reading', level: 'B2', exam: true, title: 'Reading paper 4', minutes: 60,
  parts: [
    {
      title: 'The Box That Moved the World',
      paragraphs: [
        'For most of history, the slowest part of a sea voyage took place in the harbour. Goods arrived at the quay in sacks, barrels, crates and bundles, and every one of them had to be carried on board, found a place in the hold and tied down. At the other end the whole performance was repeated in reverse. In the early 1950s an ordinary cargo ship might carry two hundred thousand separate items, and it commonly spent as many days tied up in port as it did at sea. The work was done by dockers, thousands of them in every large harbour. It was heavy and dangerous, and a certain amount of whisky and tobacco never reached its destination.',
        'The man who changed this was not a sailor. Malcom McLean had grown up on a farm in North Carolina and had started his business in the 1930s with one second-hand truck. Twenty years later he owned one of the largest trucking companies in the United States, and he was annoyed by the traffic that delayed his vehicles on the roads along the east coast. His first idea was simply to drive the trucks on to ships and let them travel by sea. Then he saw that the wheels would waste a great deal of space. It was the box that mattered, and the box could be lifted off and stacked.',
        'American law did not allow one person to own both a trucking company and a shipping line. McLean sold the trucks. In April 1956 an old oil tanker named the Ideal X, with a specially built deck, left Newark for Houston carrying fifty-eight metal containers. It was not a beautiful sight, but the accountants were delighted. To load loose cargo on to a ship of that size cost almost six dollars a ton at the time. McLean’s experts worked out that loading the Ideal X had cost less than sixteen cents.',
        'The idea was not entirely new. Boxes of various kinds had been moved between trains and ships since the nineteenth century, in Europe as well as in America. They had made little difference, because each company had its own. A box that fitted one crane, one ship or one railway wagon was useless on all the others, and it was often quicker to empty it than to move it. What was needed was an agreement, and it took most of the 1960s to reach one. Engineers from many countries argued for years over lengths, heights and, above all, the metal corners by which a container is lifted and locked to its neighbour. McLean’s company held the patent on a successful design for these corners, and it was persuaded to let everybody use it without payment. The standard container that resulted is twenty or forty feet long, and the capacity of ships is still counted in units of twenty feet.',
        'War gave the system its great opportunity. In the middle of the 1960s the American army was sending enormous quantities of supplies to Vietnam, and ships were waiting for weeks outside harbours that could not deal with them. McLean offered to build a container port at Cam Ranh Bay, and the chaos was soon under control. His ships, moreover, were coming home empty. He sent them by way of Japan, where factories were producing radios and televisions for which American customers were waiting, and a new trade was born.',
        'Not everyone gained. A container could be handled by a few men and a crane, and in one port after another the dockers saw their work disappear. There were long strikes, and in some places the unions won payments for the men who were no longer needed. The old harbours suffered too. Container ships need deep water, and containers need land, acres of it, where they can stand in rows. London had been one of the busiest ports on earth, but its docks lay far up a narrow river in the middle of a crowded city. Between the late 1960s and the early 1980s they closed one after another, while Felixstowe, a small place on the coast that hardly anybody had heard of, grew into the largest container port in the country.',
        'The deepest change was felt a long way from the sea. When it costs very little to move a thing, it no longer matters much where the thing is made. A shirt may be sewn in one country from cloth that was woven in a second and cotton that was grown in a third, and the price of all those journeys is hidden in a few small coins. Factories moved to where wages were low, and shops filled with goods from places that their customers could not have found on a map. Economists have disagreed about exactly how much of this growth in trade was due to the container, since taxes on imports were falling in the same period. Few of them doubt that it mattered.',
        'McLean himself made a fortune, lost most of it in the 1980s with a fleet of giant ships that were too slow, and began again. When he died in 2001, container ships all over the world sounded their horns at the hour of his funeral. It is hard to think of another inventor whose work is seen by so many people every day, and whose name is known to so few.',
      ],
      groups: [
        { from: 1, to: 7, instruction: TFNG },
        { from: 8, to: 13, instruction: 'Complete the notes. Write ONE WORD ONLY from the text for each answer.' },
      ],
    },
    {
      title: 'Shade',
      paragraphs: [
        { label: 'A', text: 'On a July afternoon two years ago, Marta Oliveira walked across the city of Valmor with a thermometer in her hand. In Avenue Street, where the plane trees meet above the road, it showed twenty-nine degrees. Ten minutes later, in a square that had recently been rebuilt in pale stone, it showed thirty-eight. The two places lie at the same height, get the same wind and are visited by the same buses. “There was nothing between them,” says Oliveira, who studies the climate of cities, “except a row of trees that somebody had planted a hundred and twenty years ago.”' },
        { label: 'B', text: 'A tree cools a street in two ways. The first is obvious to anybody who has ever stood under one. The second is less so. A tree lifts water from the ground and lets it go through its leaves, and as the water turns into vapour it takes heat out of the air. On a hot day a large oak may release several hundred litres. An awning or an umbrella gives shade as well, and it is a good deal cheaper, but it does not drink. This is why the air under a tree is not merely darker than the air beside it. It is really cooler, and the effect can be measured some distance away. Oliveira found that a small park with old trees lowered the temperature of the streets around it by almost two degrees, as far as a hundred metres from its gates.' },
        { label: 'C', text: 'If trees are so useful, one might expect to find them where they are needed most. Oliveira’s team counted every street tree in Valmor and laid the result over a map of incomes. The match was almost perfect. In the richest tenth of the city there was a tree for every two inhabitants, and in the poorest there was one for every nineteen. Those who live without trees are also those who live without air conditioning, and who work outside. In the hot summer of the study, ambulances were called to the treeless districts three times as often. The team has since found the same pattern in four other cities. Nobody had planned it, Oliveira believes. Trees were simply planted where people had the time and the influence to ask for them.' },
        { label: 'D', text: 'The usual answer is a promise. A mayor announces that a hundred thousand trees will be planted, and is photographed with a spade. What happens afterwards is rarely photographed. Daniel Achterberg, a forester who now advises city governments, went back to eleven such projects after five years and counted what was left. On average, fewer than half of the trees were alive. Some had been hit by cars or had been given too little earth, but the great majority had died of thirst in their first two summers. There had been money for planting, because planting is an event. There had been none for watering, because watering is a habit.' },
        { label: 'E', text: 'It is not enough to keep a tree alive, either. It has to be the right one. For decades Valmor planted small ornamental cherries, which are lovely for ten days in April and give about as much shade as a bicycle. In other cities a single favourite species was planted everywhere, until one disease arrived and killed them all. Achterberg’s rule is that no more than a tenth of a city’s trees should be of one kind. He also asks engineers to look up. Many streets cannot have large trees only because of electric cables, and cables, unlike roots, can be moved. It costs money, he admits, but it has to be paid only once, and the tree will still be working for the city when the engineers have retired.' },
        { label: 'F', text: 'The most successful scheme that Oliveira has seen is also one of the smallest. In the district of São Bento, each new tree was given to a particular household or shop, whose name was painted on a tile beside it. The city delivered the tree, and the owner of the name delivered two buckets of water a week. After six years nine out of ten were still growing. Neighbours who had never spoken to each other had begun to compare leaves. Oliveira is careful not to promise too much. A tree planted today will not give real shade for twenty years, and by then the summers will be hotter. “But that,” she says, “is a reason to begin this afternoon.”' },
      ],
      groups: [
        { from: 14, to: 19, instruction: 'The text has six paragraphs, A–F. Choose the correct heading for each paragraph from the list. There are two headings you do not need.', list: ['i  Trees that belong to somebody', 'ii  The damage that roots can do', 'iii  Comfort for those who have least need of it', 'iv  More than protection from the sun', 'v  Planted and then forgotten', 'vi  A comparison of two places', 'vii  Why people dislike city trees', 'viii  Choosing with care'] },
        { from: 20, to: 23, instruction: 'Complete each sentence with the correct ending, A–F. There are two endings you do not need.', list: ['A  because they did not get enough water.', 'B  because wires are in the way.', 'C  because cars need the same space.', 'D  because it cannot take heat out of the air.', 'E  because they are attractive only for a short time.', 'F  because nobody can protect them from one illness.'] },
        { from: 24, to: 26, instruction: 'Choose the correct answer.' },
      ],
    },
    {
      title: 'What the Translator Leaves Behind',
      paragraphs: [
        'Every few months a list goes round the internet of words that “cannot be translated”. There is a Portuguese word for a longing for something that may never come back, a Danish one for being comfortable indoors with friends, and a Japanese one for buying books and leaving them unread. The lists are charming, and they always contain the same joke, which nobody seems to notice: beside each untranslatable word stands a translation. It is longer than the original, and it has lost its music on the way. But we understand it, and most of us recognise the unread books.',
        'I have earned my living as a translator for twenty-six years, and I would like to suggest that words are the least of our troubles. If a language has no word for something, one can borrow it, explain it or invent one. English has taken in “tea”, “robot” and “yoghurt” without any harm. What cannot be borrowed is what a word brings with it. In a novel that I once translated, an old man offers his guest bread. In his village, bread is never thrown away, never put upside down on a table and never refused. The author did not mention any of this, since her readers had known it from childhood. Mine had not. In my version a man offers a guest some bread, and nothing at all has happened.',
        'What should the translator do? One can add a sentence of explanation, and then a quiet scene begins to sound like a guidebook. One can put a note at the bottom of the page, and send the reader downstairs in the middle of a conversation. One can replace the bread with something that means as much to the new audience, and find that there is nothing. Or one can leave it alone and trust the reader to feel, after two hundred pages, that bread is no small matter in this place. I generally do the last. I am never sure that I am right.',
        'There is an old saying that translations are like lovers: if they are beautiful they are not faithful, and if they are faithful they are not beautiful. It is witty, and it has done a great deal of damage. It supposes that there is a safe, plain, honest translation, which follows the original word for word, and a pretty one, which tells lies. But a joke that has been translated word for word, and at which nobody laughs, is not a faithful copy of a joke. It is a faithful copy of its skeleton. To be true to a funny book one has to be funny, and for that one sometimes has to change everything except the laughter.',
        'I am often asked whether machines will put an end to my profession. For a good deal of what is translated in the world, they already have, and I do not weep over it. Nobody ever dreamed of a career in instructions for washing machines. The programs are quick and cheap, and they are now so fluent that their mistakes are hard to see. That is precisely what worries me. A bad translation used to look like one. It limped, and the reader was warned. The new mistakes arrive in perfect sentences, and only a person who can read the original will ever find out. I use these programs myself, as I would use a clever assistant who has read everything and has never been anywhere.',
        'For that is what the work comes to in the end. A translator has to have eaten the bread. I do not mean that one must be born in a country in order to translate its books; some of the best of my colleagues learned their languages as adults, from textbooks and from marriages. But one must have been a guest there, and have made the mistakes that guests make, and have seen a face change without knowing why.',
        'Readers sometimes tell me that they would rather not read a translation at all, because something is always lost. Of course it is. Something is lost when a play is put on the stage, too, or when a friend tells us about a journey. It is a strange kind of modesty that refuses nine tenths of a book because it cannot have the last one. I have never been able to read Homer, or the Chinese poets, or most of the Russians, in the words in which they wrote. I have read them all the same, in the words of men and women whose names are printed in very small letters on the second page. I should like the letters to be larger. But I am more grateful to those people than to almost any author.',
      ],
      groups: [
        { from: 27, to: 30, instruction: 'Choose the correct answer.' },
        { from: 31, to: 36, instruction: YNNG },
        { from: 37, to: 40, instruction: 'Complete the summary of the writer’s argument. Choose the correct word, A–H, for each space. There are four words you do not need.', list: ['A  experience', 'B  mistakes', 'C  speed', 'D  prices', 'E  culture', 'F  effect', 'G  grammar', 'H  length'] },
      ],
    },
  ],
  questions: [[
    tf('In the early 1950s, cargo ships often spent about half of their time in port.', 'True', 'it commonly spent as many days tied up in port as it did at sea'),
    tf('McLean’s first plan was to stack metal boxes on ships.', 'False', 'His first idea was simply to drive the trucks on to ships and let them travel by sea.'),
    tf('McLean had to give up his trucking business in order to enter shipping.', 'True', 'American law did not allow one person to own both a trucking company and a shipping line. McLean sold the trucks.'),
    tf('Loading the Ideal X was far cheaper than loading loose goods.', 'True', 'McLean’s experts worked out that loading the Ideal X had cost less than sixteen cents.'),
    tf('The Ideal X was damaged on its first voyage with containers.', 'Not given'),
    tf('Containers were unknown before the 1950s.', 'False', 'Boxes of various kinds had been moved between trains and ships since the nineteenth century'),
    tf('European engineers wanted longer containers than American engineers did.', 'Not given'),
    gap('1960s agreement: McLean’s design for the ___ of the box could be used free of charge', ['corners', 'corner'], 'McLean’s company held the patent on a successful design for these corners'),
    gap('Ships on their way back from Vietnam collected goods in ___', 'Japan', 'He sent them by way of Japan'),
    gap('Dockers lost their jobs, and there were long ___', ['strikes', 'strike'], 'There were long strikes'),
    gap('Old ports had no space, and new ships needed deep ___', 'water', 'Container ships need deep water'),
    gap('The London docks closed, while ___ became Britain’s largest container port', 'Felixstowe', 'while Felixstowe, a small place on the coast that hardly anybody had heard of, grew into the largest container port in the country'),
    gap('Trade grew quickly, but ___ on imports were also falling', ['taxes', 'tax'], 'since taxes on imports were falling in the same period'),
  ], [
    title('Paragraph A', 'vi', 'In Avenue Street, where the plane trees meet above the road, it showed twenty-nine degrees.'),
    title('Paragraph B', 'iv', 'A tree cools a street in two ways.'),
    title('Paragraph C', 'iii', 'In the richest tenth of the city there was a tree for every two inhabitants, and in the poorest there was one for every nineteen.'),
    title('Paragraph D', 'v', 'There had been money for planting, because planting is an event.'),
    title('Paragraph E', 'viii', 'It has to be the right one.'),
    title('Paragraph F', 'i', 'each new tree was given to a particular household or shop'),
    ending('An umbrella cools a street less than a tree', 'D', 'it does not drink'),
    ending('Most of the young trees in the eleven projects died', 'A', 'the great majority had died of thirst in their first two summers'),
    ending('Small cherry trees were a poor choice', 'E', 'which are lovely for ten days in April and give about as much shade as a bicycle'),
    ending('Large trees cannot be planted in many streets', 'B', 'Many streets cannot have large trees only because of electric cables'),
    mc('What does the text say about people in districts without trees?', ['They asked for more trees.', 'They often work outdoors.', 'They have moved to other cities.', 'They use more electricity for cooling.'], 1, 'Those who live without trees are also those who live without air conditioning, and who work outside.'),
    mc('Achterberg believes that a city should', ['plant fewer trees than it does now.', 'choose trees with small roots.', 'use many different kinds of tree.', 'let engineers decide where trees grow.'], 2, 'no more than a tenth of a city’s trees should be of one kind'),
    mc('Why did the scheme in São Bento succeed?', ['Particular people took responsibility for the trees.', 'The city watered the trees twice a week.', 'The summers there were less hot.', 'The trees were older when they were planted.'], 0, 'the owner of the name delivered two buckets of water a week'),
  ], [
    mc('What does the writer find amusing about the lists on the internet?', ['They are longer every year.', 'They are written by people who do not read.', 'They contain words that nobody uses.', 'They do what they say is impossible.'], 3, 'beside each untranslatable word stands a translation'),
    mc('The writer mentions the scene with the bread to show that', ['old customs are disappearing.', 'readers may miss what an author does not explain.', 'some authors write without enough detail.', 'food is difficult to describe.'], 1, 'The author did not mention any of this, since her readers had known it from childhood.'),
    mc('What does the writer usually do with such a scene?', ['Add nothing to the text', 'Put a note at the bottom of the page', 'Choose a different object', 'Ask the author for advice'], 0, 'I generally do the last.'),
    mc('What worries the writer about modern translation programs?', ['They are too expensive for translators.', 'They work too slowly for books.', 'Their errors are difficult to notice.', 'They have read too few texts.'], 2, 'they are now so fluent that their mistakes are hard to see'),
    yn('Words that do not exist in another language are the translator’s biggest problem.', 'No', 'words are the least of our troubles'),
    yn('The saying that compares translations to lovers has been harmful.', 'Yes', 'It is witty, and it has done a great deal of damage.'),
    yn('It is sad that machines now translate instructions for household equipment.', 'No', 'For a good deal of what is translated in the world, they already have, and I do not weep over it.'),
    yn('Translators should be paid more than they are at present.', 'Not given'),
    yn('A good translator must have grown up with the language of the book.', 'No', 'I do not mean that one must be born in a country in order to translate its books'),
    yn('The names of translators should be easier to see in books.', 'Yes', 'I should like the letters to be larger.'),
    word('A translation should have the same ___ on the reader as the original has,', 'F', 'To be true to a funny book one has to be funny'),
    word('and this is hard when an author relies on the ___ that the first readers share.', 'E', 'What cannot be borrowed is what a word brings with it.'),
    word('Computer programs have the advantage of ___,', 'C', 'The programs are quick and cheap'),
    word('but a human translator also has personal ___ of the country.', 'A', 'But one must have been a guest there'),
  ]],
}

export const writing4 = {
  slug: 'exam-writing-4', kind: 'writing', level: 'B2', exam: true, title: 'Writing paper 4', minutes: 60,
  parts: [
    { title: 'Task 1', minutes: 20, aim: 150, category: 'ielts1',
      task: 'The table below shows how water was used in four countries in one year: the share used by farms, factories and homes, and the amount used per person each day at home. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      table: { caption: 'Use of water in four countries (invented figures)', head: ['', 'Farms', 'Factories', 'Homes', 'Litres per person per day at home'], rows: [['Country A', '88%', '4%', '8%', '95'], ['Country B', '62%', '21%', '17%', '180'], ['Country C', '31%', '48%', '21%', '140'], ['Country D', '12%', '55%', '33%', '310']] } },
    { title: 'Task 2', minutes: 40, aim: 250, category: 'ielts2',
      task: 'Some people think that all children should begin to learn a foreign language in their first year at school. To what extent do you agree or disagree? Give reasons for your answer and include any relevant examples from your own knowledge or experience.' },
  ],
  questions: [[], []],
}
