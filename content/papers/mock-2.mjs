// Mock test 2 in the format of IELTS Academic: listening, reading and writing. Written for Lingora. It is not official material.
// Invented: every person, place and study, except the history of storm warnings (reading 1), the memory case of Shereshevsky
// (reading 3) and the history of the pencil (listening 4), which are matters of public record.
import { gap, mc, pick, script, tf, TFNG, yn, YNNG } from './kit.mjs'

const boat = pick('H'), source = pick('H'), para = pick('G'), ending = pick('F'), word = pick('H')

export const listening2 = {
  slug: 'exam-listening-2', kind: 'listening', level: 'B2', exam: true, title: 'Listening paper 2', minutes: 40,
  parts: [
    {
      title: 'Part 1', intro: 'You will hear a woman phoning a company that stores furniture.',
      lines: script(`
        Agent: Good afternoon, Keystone Storage, Martin speaking.
        Customer: Oh, hello. I’m going to work abroad for a while, and I need somewhere to keep my furniture. A friend told me about you.
        Agent: We can certainly help with that. Let me take a few details first. What’s your name, please?
        Customer: It’s Julia Farrant. That’s F, A, R, R, A, N, T.
        Agent: Thank you. And the address the furniture is coming from?
        Customer: It’s a flat. Number sixty-two, Orchard Road.
        Agent: Orchard Road, as in apple trees. I know it. And when would you like to start?
        Customer: I was going to say the first of June, but the new people are moving in earlier than I thought. So it will have to be the twenty-seventh of May.
        Agent: The twenty-seventh. That’s fine. And for how long?
        Customer: Well, my contract is for twelve months, but I’d like to travel a bit afterwards. So let’s say fourteen months.
        Agent: Fourteen. That’s good news for you, actually, because anyone who stays longer than a year gets ten per cent off.
        Customer: Oh, lovely.
        Agent: Now, the size of the room. What are you going to bring?
        Customer: Not a great deal. A bed, a desk, two armchairs and about twenty boxes. Oh, and a piano.
        Agent: A piano! Then you’ll need a room on the ground floor, because it won’t fit in our lift. And I’d take a heated one, if I were you.
        Customer: Is that much more expensive?
        Agent: A heated room of that size is normally eighty pounds a month. With the ten per cent off, you’ll pay seventy-two.
        Customer: That’s less than I was afraid of. Is insurance included?
        Agent: Yes, up to five thousand pounds. There’s just one thing we’re strict about. You can’t leave any food in the boxes, not even in tins, because it brings mice.
        Customer: That makes sense. And how do I get in, if I need something?
        Agent: You’ll get a number for the main gate, so you don’t need a key for that. But for the door of your room, you bring your own lock. We do sell them here, but to be honest they’re cheaper in the shops.
        Customer: OK, a lock. I’ll write that down. And can I come whenever I like?
        Agent: The gate works from six in the morning until ten at night, every day of the week. But the office is closed on Sundays, so there’s nobody to help you then.
        Customer: I see. And the last thing. Do you do the transport as well?
        Agent: Not ourselves, no. But we work with a small firm called Pelham’s. If you tell them that you’re our customer, you won’t pay for the first hour.
        Customer: That’s useful. A friend of mine has a van, but I don’t think he’d enjoy the piano.
        Agent: No, I’d leave that to people who do it every day. Shall I send you the forms by email?
        Customer: Yes, please.`),
      groups: [{ from: 1, to: 10, instruction: 'Complete the form. Write ONE WORD OR A NUMBER for each answer.' }],
    },
    {
      title: 'Part 2', intro: 'You will hear a guide welcoming visitors to a boat museum.',
      lines: script(`
        Guide: Good morning, everybody, and welcome to the boat museum at Port Ellory. My name’s Ruth, and I’ll talk for just a few minutes before I let you go and explore.
        Guide: This was never a famous harbour. No great explorer ever sailed from here. What it had was fish, and people say that around nineteen hundred you could cross the whole harbour by stepping from one boat to the next. Then, in the nineteen sixties, the fish disappeared, and the town planned to fill the harbour in and build a car park. What saved it was, of all things, a film. A director needed an old harbour for three weeks. His company cleaned the place up, and when the film came out, people began to arrive and ask where it had been made.
        Guide: So the museum opened, with two rooms and a single boat. Now we have nineteen. Visitors often suppose that the government pays for all this. In fact the town lets us use the building, and your tickets help, of course, but the greater part of our money comes from the workshop behind me, where we repair boats for private owners. If you hear hammering, that’s the sound of somebody paying our bills.
        Guide: Now, about today. There’s a short film about the harbour in the main hall, and it runs all day, so you can see it at any time. But I’d go outside first if I were you. It’s dry now, and they say it’s going to pour down this afternoon. The café’s open until four.
        Guide: You may go on board any boat that has a green flag. Please don’t be shy. Take as many pictures as you like, ring the bells, sit in the captain’s chair. The only thing we ask is that nobody walks on the decks in high heels, because the old wood is soft and they leave holes. We have slippers at the gate if you need them.
        Guide: Let me mention six boats that you really shouldn’t miss.
        Guide: The first one you’ll come to is Marigold. She was painted last month, so everyone thinks she’s a modern copy. Don’t be fooled. She was built in eighteen seventy-one, and nothing else in the harbour is as old as she is.
        Guide: Next to her is Swift. With a name like that you might expect a racing boat, but her job was to take the post out to the islands, twice a week, in all weathers. People there waited for her more than for anyone else.
        Guide: Then there’s Old Tom. He’s small and rather ugly, but he could pull ships twenty times his size. And he hasn’t retired. If a boat gets into trouble in the harbour, Old Tom still goes out to fetch it.
        Guide: On the other side you’ll find Kittiwake. After the war there weren’t enough houses in the town, and a family with five children lived on board for eleven years. You can still see the children’s heights, marked on the kitchen door.
        Guide: Behind her is Juno. She went down in a storm in nineteen fifty-two. Nobody was hurt, I’m glad to say, but she lay on the sea bed for thirty years, until some divers found her and we lifted her out.
        Guide: And at the very end there’s Patience. The man who was building her fell ill, and nobody took over the work. So she has no deck and no engine, and she has never been in the water. But that’s exactly why boat builders love her: you can look inside and see how everything is joined together.
        Guide: Right, that’s enough from me. Enjoy your morning, and mind the ropes.`),
      groups: [
        { from: 11, to: 14, instruction: 'Choose the correct answer.' },
        { from: 15, to: 20, instruction: 'What does the guide say about each boat? Choose the correct letter, A–H. There are two letters you do not need.', list: ['A  It is the oldest boat in the museum.', 'B  It was used as a home.', 'C  It was never finished.', 'D  It carried letters.', 'E  It won several races.', 'F  It is still used for work.', 'G  It is a modern copy.', 'H  It was brought up from under the water.'] },
      ],
    },
    {
      title: 'Part 3', intro: 'You will hear two psychology students, Nadia and Leo, preparing a presentation about why people keep things they do not need.',
      lines: script(`
        Leo: Right, Nadia, we’ve got one week until the presentation. Shall we go through everything?
        Nadia: Yes, let’s. I’m still pleased with the topic, by the way. Everybody I mention it to starts telling me about their cupboards.
        Leo: Where did you get the idea, actually? It wasn’t on the list the teacher gave us.
        Nadia: No. I moved house last summer, and I found three boxes of my old school notebooks. I knew I’d never open them again, and I still couldn’t throw them away. I wanted to understand why.
        Leo: Well, I’m glad you did. Now, the online survey. We got sixty answers, which I thought was plenty.
        Nadia: The number’s fine. What worries me is who they are. Almost all of them are students. They live in one small room, and they’ve hardly had time to collect anything.
        Leo: True. We never reached anybody who’s been in the same house for forty years.
        Nadia: So we’ll have to say that clearly. The interviews were better, I think.
        Leo: Much better. And they weren’t what I expected at all. I was sure people would show us jewellery, or something that cost a lot. And what did they bring? A broken cup. A key that doesn’t open anything.
        Nadia: Yes, not one person mentioned a price. That’s the result I’d like people to remember.
        Leo: So how do we start? I could put our numbers on the first slide.
        Nadia: Everyone starts with numbers. Or with a quotation from somebody famous, which is worse.
        Leo: What about this, then? I’ve got my grandfather’s watch. It stopped years ago. I could hold it up and ask why they think I still have it.
        Nadia: Oh, that’s perfect. Do that. They’ll be thinking about it before we’ve explained anything.
        Leo: Good. Then the reading list. We’ve got six sources, and we have to say something about each one. Let’s start with Harding’s book.
        Nadia: Everybody quotes it, and it’s well written. But it came out before people had computers at home. There’s nothing about photos on a phone, or old emails. The world he describes has gone.
        Leo: OK, I’ll note that. What about the article by Costa?
        Nadia: It’s easy to read, for once. But have you seen how many people she spoke to? Twelve! And then she writes about what human beings do.
        Leo: That’s a big jump from twelve. And the museum website? I nearly left that out, because it isn’t academic.
        Nadia: Keep it. There are wonderful photographs of ordinary things and their owners, and we’re allowed to use them on our slides.
        Leo: Fine. Next, Lindqvist. I found that one hard work until I went back to the first page. She says exactly what she means by a “keepsake”, and what she doesn’t. All the others use the word as if everybody agreed about it.
        Nadia: Then let’s take our meaning of the word from her. And you listened to the radio programme, didn’t you?
        Leo: On the bus, and I laughed so loudly that people looked at me. There’s a man who keeps every train ticket he’s ever bought. I wouldn’t build an argument on it, but it’s a pleasure to listen to.
        Nadia: We can put it at the end, for people who want more. That leaves Okoro’s study.
        Leo: Now, that one’s a problem. According to him, people own fewer and fewer of these things as they get older. In our interviews it was the other way round. The oldest people had the most.
        Nadia: I don’t think that’s a problem. It’s interesting. We should put the two results next to each other and say that we don’t know why.
        Leo: You’re right. Teachers like that. OK, I’ll make the slides tonight and send them to you.`),
      groups: [
        { from: 21, to: 24, instruction: 'Choose the correct answer.' },
        { from: 25, to: 30, instruction: 'What do the students say about each source? Choose the correct letter, A–H. There are two letters you do not need.', list: ['A  It is out of date.', 'B  It is too long.', 'C  It disagrees with their own results.', 'D  It has pictures they can use.', 'E  It is based on too few people.', 'F  It explains clearly what a word means.', 'G  It repeats the ideas of another writer.', 'H  It is enjoyable.'] },
      ],
    },
    {
      title: 'Part 4', intro: 'You will hear part of a lecture about the history of the pencil.',
      lines: script(`
        Lecturer: In this series we’ve been looking at objects that seem too simple to have a history. Today it’s the turn of the pencil. There’s probably one within a few metres of you. And yet it took about three hundred years, and people in several countries, to make it as good as it is.
        Lecturer: The story begins in the north of England, in the sixteenth century. In a valley in the Lake District, people discovered a soft, black material in the ground. It left a dark mark on everything it touched, and the first people to find a use for it were farmers. They used it to mark their sheep, so that everybody knew which animal belonged to whom.
        Lecturer: Nobody knew what this material was. Because it was dark and shiny, it was taken for a kind of lead, and that mistake is still with us. In English we talk about the lead in a pencil, although there has never been any lead in it. It’s a form of carbon, the same element as diamond, and it only received its modern name, graphite, at the end of the eighteenth century, from a Greek word that means to write.
        Lecturer: Now, the graphite from this one valley was extraordinarily pure, and it soon became extremely valuable. That wasn’t because of artists. It was because of war. If you covered the inside of a mould with graphite, you could make cannon balls that were rounder and smoother, and so they flew further. The mine was guarded by armed men, and to keep the price high it was opened for only a few weeks at a time. After that it was closed again, and sometimes filled with water, so that nobody could get in.
        Lecturer: People who wanted to draw or write with graphite had a practical problem. It’s dirty, and it breaks easily. The earliest solution was to wrap a stick of it in string, and to unwind the string as the stick became shorter. Later, craftsmen began to put the graphite between two pieces of wood, and with that we have something that we’d recognise.
        Lecturer: The next step was the result of another war. In the seventeen nineties France was fighting Britain, and no English graphite could be bought in Paris. The government asked an engineer and inventor called Nicolas-Jacques Conté to find an answer. The story goes that it took him only a few days. He took graphite of poor quality, crushed it to a powder, mixed it with clay and water, and baked it in an oven. It worked beautifully. And it had an advantage that no natural graphite could offer. By changing the amount of clay, he could decide what kind of line the pencil would make. The more clay he used, the harder the pencil was, and the paler the line. The letters and numbers that you see on a pencil today, such as two B, go back to that idea.
        Lecturer: In the nineteenth century the centre of production moved to Germany, and then to the United States, which had something that Europe lacked: enormous forests of red cedar. That is the ideal wood for the purpose, because it’s soft enough to cut with a small knife, but it doesn’t split. So much was used that by the early twentieth century manufacturers were buying old fences and barns from farmers, just to get the wood.
        Lecturer: And why are so many pencils yellow? In the eighteen nineties a company in central Europe brought out a new pencil that was far more expensive than any other. At that time the best graphite came from Asia, and yellow was a colour that people connected with the emperors of China. So the paint was meant to suggest luxury. It sold so well that other companies painted their cheap pencils yellow too, and the meaning was lost.
        Lecturer: Let me finish with a story you may have heard. It says that the Americans spent millions on a pen that could write in space, while the Russians simply took a pencil. It’s a good story, but it isn’t true. Both sides used pencils at first, and both were unhappy with them. When a point breaks in space, it doesn’t fall. It floats around, and it can get into the equipment, which is dangerous. The special pen was developed by a private company with its own money, and in the end both sides bought it.
        Lecturer: So even up there, the pencil caused trouble. Down here, I’m glad to say, it’s doing very well. The world still makes billions of them every year.`),
      groups: [{ from: 31, to: 40, instruction: 'Complete the notes. Write ONE WORD ONLY for each answer.' }],
    },
  ],
  questions: [[
    gap('Customer: Julia ___', 'Farrant', 'That’s F, A, R, R, A, N, T.'),
    gap('Address: 62 ___ Road', 'Orchard', 'Number sixty-two, Orchard Road.'),
    gap('First day: ___ May', ['27', '27th', 'twenty-seventh', 'twenty-seven', 'twenty seven'], 'So it will have to be the twenty-seventh of May.'),
    gap('Length: ___ months', ['14', 'fourteen'], 'So let’s say fourteen months.'),
    gap('Largest thing to store: a ___', ['piano', 'a piano'], 'Oh, and a piano.'),
    gap('Price per month: £ ___', ['72', 'seventy-two', 'seventy two', '£72', '£ 72'], 'With the ten per cent off, you’ll pay seventy-two.'),
    gap('Not allowed in the boxes: ___', 'food', 'You can’t leave any food in the boxes'),
    gap('Customer must bring her own ___ for the door', ['lock', 'a lock'], 'for the door of your room, you bring your own lock'),
    gap('Office closed on ___', ['Sundays', 'Sunday'], 'the office is closed on Sundays'),
    gap('Transport by Pelham’s: the first ___ is free', 'hour', 'you won’t pay for the first hour'),
  ], [
    mc('The harbour was saved because', ['the fish returned.', 'a film was made there.', 'the town needed no car park.'], 1, 'What saved it was, of all things, a film.'),
    mc('Most of the museum’s money comes from', ['the government.', 'tickets.', 'repairing boats.'], 2, 'the greater part of our money comes from the workshop behind me, where we repair boats for private owners'),
    mc('Why does Ruth advise people to go outside first?', ['The weather will get worse.', 'The film starts later.', 'The café closes early.'], 0, 'they say it’s going to pour down this afternoon'),
    mc('What must visitors not do on the boats?', ['Take photographs', 'Ring the bells', 'Wear certain shoes'], 2, 'nobody walks on the decks in high heels'),
    boat('Marigold', 'A', 'nothing else in the harbour is as old as she is'),
    boat('Swift', 'D', 'her job was to take the post out to the islands'),
    boat('Old Tom', 'F', 'Old Tom still goes out to fetch it'),
    boat('Kittiwake', 'B', 'a family with five children lived on board for eleven years'),
    boat('Juno', 'H', 'she lay on the sea bed for thirty years, until some divers found her and we lifted her out'),
    boat('Patience', 'C', 'The man who was building her fell ill, and nobody took over the work.'),
  ], [
    mc('Where did the idea for the topic come from?', ['The teacher’s list', 'Something that happened to Nadia', 'An article that Leo had read'], 1, 'I moved house last summer, and I found three boxes of my old school notebooks.'),
    mc('What is wrong with the survey?', ['Too few people answered it.', 'The questions were not clear.', 'The people were too similar.'], 2, 'Almost all of them are students.'),
    mc('What surprised Leo in the interviews?', ['The things people kept had little value in money.', 'People did not want to show their things.', 'People could not explain why they kept things.'], 0, 'I was sure people would show us jewellery, or something that cost a lot.'),
    mc('How will they begin the presentation?', ['With their numbers', 'With a quotation', 'With an object'], 2, 'I could hold it up and ask why they think I still have it.'),
    source('Harding’s book', 'A', 'it came out before people had computers at home'),
    source('Costa’s article', 'E', 'But have you seen how many people she spoke to? Twelve!'),
    source('The museum website', 'D', 'we’re allowed to use them on our slides'),
    source('Lindqvist’s article', 'F', 'She says exactly what she means by a “keepsake”, and what she doesn’t.'),
    source('The radio programme', 'H', 'it’s a pleasure to listen to'),
    source('Okoro’s study', 'C', 'In our interviews it was the other way round.'),
  ], [
    gap('16th century: farmers used the black material to mark their ___', 'sheep', 'They used it to mark their sheep'),
    gap('People thought it was a type of ___', 'lead', 'it was taken for a kind of lead'),
    gap('It was valuable because it helped to make better cannon ___', ['balls', 'cannonballs', 'ball'], 'you could make cannon balls that were rounder and smoother'),
    gap('The mine was open for only a few ___ at a time', 'weeks', 'it was opened for only a few weeks at a time'),
    gap('Before wood was used, sticks were wrapped in ___', 'string', 'The earliest solution was to wrap a stick of it in string'),
    gap('France, 1790s: Conté mixed powder with water and ___', 'clay', 'mixed it with clay and water'),
    gap('More of it made the pencil ___', 'harder', 'The more clay he used, the harder the pencil was'),
    gap('Red cedar is easy to cut but does not ___', 'split', 'it’s soft enough to cut with a small knife, but it doesn’t split'),
    gap('Yellow paint was first chosen to suggest ___', 'luxury', 'So the paint was meant to suggest luxury.'),
    gap('In space, a broken point can get into the ___', 'equipment', 'it can get into the equipment, which is dangerous'),
  ]],
}

export const reading2 = {
  slug: 'exam-reading-2', kind: 'reading', level: 'B2', exam: true, title: 'Reading paper 2', minutes: 60,
  parts: [
    {
      title: 'Storms by Telegraph',
      paragraphs: [
        'In October 1859 a steamship called the Royal Charter was on the last part of its voyage from Australia to Liverpool when a storm drove it on to the rocks of the Welsh coast. About four hundred and fifty people died, many of them within a few metres of dry land. The same storm sank more than a hundred other vessels around Britain. For the newspapers it was a tragedy. For one official in London it was something more disturbing: a tragedy that could have been seen coming, by anyone with the right information, many hours before it happened.',
        'The official was Robert FitzRoy, a naval officer who is best known today as the captain of the Beagle, the ship on which the young Charles Darwin sailed round the world. Since 1854 FitzRoy had been in charge of a small government department with a modest task. It lent instruments to the captains of ships, collected the observations that they brought home, and turned them into charts of the winds, so that voyages could be made shorter. Nobody had asked him to say anything about tomorrow. Even the word for it was missing. When he needed one, he chose “forecast”, because “prophecy” and “prediction” sounded to him like the business of fortune tellers.',
        'What made the idea possible was a new invention. Storms cross a country at about the speed of a train, but a message sent by telegraph arrives almost at once. After the loss of the Royal Charter, FitzRoy gathered readings from lighthouses and ships and drew a series of maps that showed how the storm had moved, hour by hour. His superiors were persuaded. He was allowed to set up fifteen stations along the coast, and every morning each of them reported the temperature, the pressure of the air and the state of the wind to his office in London.',
        'In February 1861 the first warnings went out to the harbours. The signal had to be understood at a distance by men who might not be able to read, and FitzRoy’s answer was admirably simple. Large shapes made of canvas were pulled up a mast. A cone with its point upwards meant that a gale was expected from the north, and one with its point downwards that it would come from the south. If a drum was added, the wind was likely to be especially violent. After dark, lanterns were hung in the same patterns.',
        'FitzRoy then went a step further. Since the information was arriving in any case, he began to use it to describe the weather that the whole country might expect over the next two days, and in August 1861 The Times printed the first of these reports. The public was delighted. People planned excursions by them, and Queen Victoria is said to have sent a messenger to his house to ask whether the sea would be calm enough for her to cross to the Isle of Wight.',
        'The delight did not last. Many of the forecasts were wrong, and the same newspapers that sold them also printed jokes about them. Scientists had a more serious complaint. FitzRoy could not explain the laws on which his conclusions were based, because he did not know them. He relied on his own long experience, and on comparing each morning’s figures with old records in order to see what had followed a similar pattern in the past. Then there were the owners of fishing fleets, who found that when a cone was raised their crews stayed in port, and that a day in port brought in no money. FitzRoy answered every attack himself, worked longer and longer hours, and spent much of his own fortune on the service. In April 1865, exhausted and deeply depressed, he died at the age of fifty-nine.',
        'A committee was asked to examine what he had left behind. It reported in 1866 that the forecasts had no proper scientific foundation, and they were stopped, together with the storm warnings. The scientists were satisfied, but the harbours were not. Sailors had never supposed that the cone was always right. They had simply found that they were safer with it than without it, and so many protests reached the government that the warnings were brought back within about a year. Forecasts for the general public had to wait until 1879.',
        'It is easy now to see where the difficulty lay. FitzRoy offered an opinion, and the public heard a promise. Modern forecasters, who have satellites and some of the fastest computers in the world, have learned to protect themselves against this misunderstanding by giving the chance of rain as a percentage. They have also paid him a quiet compliment. The British forecast for ships divides the surrounding seas into areas, nearly all of them named after islands, rivers, sandbanks and other features of the map. In 2002 one of them was given a new name. It is called FitzRoy, and it is the only one that honours a person.',
      ],
      groups: [
        { from: 1, to: 6, instruction: TFNG },
        { from: 7, to: 13, instruction: 'Complete the notes. Write ONE WORD ONLY from the text for each answer.' },
      ],
    },
    {
      title: 'The Other Queue',
      paragraphs: [
        { label: 'A', text: 'Everyone who has ever stood at a supermarket checkout knows that the other queue moves faster. It feels like bad luck, but it is mostly arithmetic. If there is a queue on each side of yours, and all three move at speeds that depend on chance, then the probability that yours will be the quickest is only one in three. Two times out of three, one of your neighbours really will be ahead of you. We also notice selectively. A shopper who is being overtaken has plenty of time to observe the fact, while one who is moving quickly is already looking for a purse.' },
        { label: 'B', text: 'Queues are studied by mathematicians, who would like to make them shorter, and by psychologists, who have discovered that length is only part of the problem. Leila Marchetti belongs to the second group. In one of her early studies, customers leaving a bank were asked how long they had waited, and their answers were compared with the recordings of a camera. On average they overestimated by about a third. The error was greatest among those who had stood facing a blank wall, and it almost disappeared among those who had been able to watch the clerks at work. A minute, she concluded, has no fixed size. It grows when it is empty.' },
        { label: 'C', text: 'Businesses have not been slow to use this discovery. Marchetti likes to describe a small ferry port where drivers had to sit in their cars for twenty minutes before boarding, and where the staff were shouted at every day. A faster ship was out of the question. Instead, the company painted a long loop on the ground, so that the cars crept forward a few metres at a time and passed the harbour, a children’s playground and finally the ship itself. The wait was still twenty minutes. Within a month, however, the number of complaints had fallen by half, because the drivers felt that they were already on their way.' },
        { label: 'D', text: 'Being bored is unpleasant, but being cheated is worse. Many banks and post offices now have one long queue that feeds all the counters, in place of a separate queue for each. Customers tend to believe that this is quicker. It need not be. What it does guarantee is that nobody who arrives after you will be served before you. Tomas Reiner, who works with Marchetti, offered volunteers a choice between a shared queue with a wait of ten minutes and separate queues in which the average was eight. Two thirds of them chose the ten minutes. They were willing, in other words, to pay two minutes of their lives for the certainty of not being overtaken.' },
        { label: 'E', text: 'It is often said that some nations are good at queuing and others are not. Reiner spent a summer at bus stops in six cities in order to test the idea, and came home unconvinced. In one of the cities, travellers were scattered over the pavement, on benches and in the shade of a tree, and to a foreigner it looked like chaos. Yet each new arrival asked a single question, “Who is last?”, and from then on needed to remember only one face. When the bus came, people got on in almost perfect order. The queue was there, Reiner says. It was simply being kept in people’s heads instead of on the ground.' },
        { label: 'F', text: 'If waiting is a cost, it can also be sold. Amusement parks, airports and even some doctors now offer a faster route to those who are prepared to pay. Economists generally approve, on the grounds that time goes to the people who value it most. Ruth Adeyemi, who has interviewed hundreds of visitors at such places, found that the reactions depend less on the price than on the architecture. Where the fast route had its own entrance round the corner, few people minded it. Where it ran directly past the ordinary queue, satisfaction dropped sharply, and not only among those who were left standing. Many of the people who had paid told her that they had looked at the floor.' },
        { label: 'G', text: 'The latest idea is to abolish the queue altogether. At a clinic that Adeyemi is studying at present, patients check in and are then free to go wherever they like until a message on their telephone calls them back. The waiting room is quiet, and most patients say that they prefer the system. But about one in ten misses the turn that he or she has been given, and the staff have reported a difficulty that nobody foresaw. A crowded room used to tell them, at a glance, that the doctors were running late. Now the room is always half empty, and delays can build up for an hour before anybody notices. A queue is uncomfortable to look at. That, it appears, was one of its uses.' },
      ],
      groups: [
        { from: 14, to: 19, instruction: 'The text has seven paragraphs, A–G. Which paragraph contains the following information? You do not need every letter.' },
        { from: 20, to: 23, instruction: 'Complete each sentence with the correct ending, A–F. There are two endings you do not need.', list: ['A  because it makes the average wait much shorter.', 'B  when there was nothing to look at.', 'C  so that drivers would feel they were making progress.', 'D  because the order of arrival is respected.', 'E  when the price is low.', 'F  when they are out of sight.'] },
        { from: 24, to: 26, instruction: 'Complete the summary. Write ONE WORD ONLY from the text for each answer.' },
      ],
    },
    {
      title: 'In Praise of Forgetting',
      paragraphs: [
        'My grandmother left behind one box of photographs. There are forty-one of them, and I know every one: the wedding, the bad-tempered dog, the uncle who moved his head. I have taken, according to my telephone, a little over thirty thousand photographs myself, and last week I spent half an hour failing to find one of my own daughter’s first day at school. I am certain that I have it. It is as safe as anything can be, and it is completely lost.',
        'For most of history, forgetting was what happened if you did nothing. To keep something you had to make an effort: to learn it by heart, to carve it in stone, to pay a man to copy it out. Whatever survived had therefore been chosen by somebody, even if the choice was a foolish one. Within a single generation this has been turned upside down. Keeping is now what happens if you do nothing, and it is getting rid of things that costs time and trouble. We never voted for this change, or even discussed it. It arrived with cheaper machines.',
        'Those who welcome it have one very good argument. We cannot know, they say, what the future will find interesting. The people who built monuments to kings were sure that they were preserving what mattered, but historians have learned at least as much from what was thrown away: bills, private letters, a schoolboy’s exercise. I used to find this unanswerable. I now think that it proves less than it seems to. Those scraps can be read because there are so few of them. A historian who studies our own time will not suffer from silence but from noise, and will have to leave the first selection to a machine. A machine finds what it has been told to look for, and that is precisely what the schoolboy’s exercise was not.',
        'There is also the question of what all this does to us. We tend to speak of forgetting as a fault, like a leak in a roof. Most psychologists would describe it as part of the design. When we remember an event we do not take a recording from a shelf. We put the event together again, and the brain can do this only because it has let the details go and held on to what they meant. In the 1920s the Russian psychologist Alexander Luria began to study a man named Shereshevsky, who could repeat long lists of words and numbers years after he had heard them once. It sounds like a gift. But Shereshevsky found it hard to follow a simple story, since every word called up a picture that got in the way of the next, and he had trouble recognising faces, because to him a face was different each time its expression changed.',
        'A society can suffer from the same illness as an individual. A stupid remark made at the age of fifteen used to fade within a week; it can now be found by an employer twenty years later. Some countries have given their citizens the right to ask that search engines stop showing certain links to their names. The critics of these laws speak of censorship, and where politicians are concerned, or people who have committed serious crimes, I share their anxiety. But the ordinary private person has a claim to be left in peace. It should be remembered, too, how little is actually being done. The page itself stays where it was. It is as if a library had removed a card from its catalogue and left the book on the shelf.',
        'Could the machines be taught to forget by themselves? Engineers have proposed that every file should be given a date on which it disappears unless somebody decides to save it. The ones I have talked to assure me that this would be quite easy to build. What is missing is not the technology but the motive. The companies that store our lives do so because they earn money from them, and I do not expect them to begin throwing away their raw material out of kindness.',
        'So I have made a small beginning of my own. One wet Sunday in January I sat down with the photographs of a single year, two thousand and some, and kept sixty. I had expected it to feel like a loss. In fact I had the odd impression that I was seeing them for the first time, and in a sense I was. To choose sixty pictures, one has to look at two thousand.',
        'An archive and a memory are different things. The first keeps everything and understands nothing; the second is always losing something, and makes sense of what is left. We need both. The mistake is to suppose that, because we have built the greatest archive in history, we no longer need to remember.',
      ],
      groups: [
        { from: 27, to: 31, instruction: 'Choose the correct answer.' },
        { from: 32, to: 36, instruction: YNNG },
        { from: 37, to: 40, instruction: 'Complete the summary with the correct words from the list, A–H. There are four you do not need.', list: ['A  numbers', 'B  people', 'C  precise facts', 'D  feelings', 'E  narrative', 'F  sense', 'G  mistakes', 'H  languages'] },
      ],
    },
  ],
  questions: [[
    tf('The Royal Charter was near the end of its journey when the storm struck.', 'True', 'on the last part of its voyage from Australia to Liverpool'),
    tf('FitzRoy’s department was set up in order to warn ships about storms.', 'False', 'turned them into charts of the winds, so that voyages could be made shorter'),
    tf('Charles Darwin supported FitzRoy’s work on the weather.', 'Not given'),
    tf('FitzRoy wanted a word that did not make people think of fortune tellers.', 'True', '“prophecy” and “prediction” sounded to him like the business of fortune tellers'),
    tf('The first report in The Times turned out to be correct.', 'Not given'),
    tf('The warnings helped the owners of fishing fleets to earn more.', 'False', 'a day in port brought in no money'),
    gap('Method: stations on the coast sent their figures to London by ___', 'telegraph', 'a message sent by telegraph arrives almost at once'),
    gap('Signals by day: shapes made of ___', 'canvas', 'Large shapes made of canvas were pulled up a mast.'),
    gap('A cone with its point up: strong wind from the ___', 'north', 'a gale was expected from the north'),
    gap('Signals at night: patterns of ___', 'lanterns', 'After dark, lanterns were hung in the same patterns.'),
    gap('FitzRoy compared new figures with old ___', 'records', 'comparing each morning’s figures with old records'),
    gap('After his death: a ___ found no scientific basis for the forecasts', 'committee', 'A committee was asked to examine what he had left behind.'),
    gap('Today: the chance of rain is given as a ___', 'percentage', 'giving the chance of rain as a percentage'),
  ], [
    para('an example of a change that made people less angry without saving any time', 'C', 'The wait was still twenty minutes. Within a month, however, the number of complaints had fallen by half'),
    para('a mathematical explanation of a common experience', 'A', 'the probability that yours will be the quickest is only one in three'),
    para('a description of a system that seems disorganised but is not', 'E', 'to a foreigner it looked like chaos'),
    para('a reference to a useful function that was lost when a queue disappeared', 'G', 'A crowded room used to tell them, at a glance, that the doctors were running late.'),
    para('evidence that people will accept a longer wait in return for fair treatment', 'D', 'Two thirds of them chose the ten minutes.'),
    para('a mention of customers who seemed ashamed of an advantage', 'F', 'Many of the people who had paid told her that they had looked at the floor.'),
    ending('Customers in a bank made the largest mistakes about time', 'B', 'The error was greatest among those who had stood facing a blank wall'),
    ending('At the ferry port, cars were moved forward slowly', 'C', 'the drivers felt that they were already on their way'),
    ending('One queue for all the counters is attractive', 'D', 'nobody who arrives after you will be served before you'),
    ending('Fast routes for people who pay are accepted more easily', 'F', 'Where the fast route had its own entrance round the corner, few people minded it.'),
    gap('At one clinic, patients may leave the building until they receive a ___.', 'message', 'until a message on their telephone calls them back'),
    gap('Most of them like the system, although some miss their ___.', 'turn', 'about one in ten misses the turn that he or she has been given'),
    gap('Because the waiting room is never full, the staff do not see quickly that there are ___.', 'delays', 'delays can build up for an hour before anybody notices'),
  ], [
    mc('The writer describes the two collections of photographs in order to show that', ['old photographs were of better quality.', 'modern pictures are easily deleted by accident.', 'having more does not mean being able to use more.', 'family events used to be more important.'], 2, 'It is as safe as anything can be, and it is completely lost.'),
    mc('What does the writer now think about the argument in the third paragraph?', ['It is weaker than it first appears.', 'It cannot be answered.', 'It applies only to letters and bills.', 'It is no longer used by historians.'], 0, 'I now think that it proves less than it seems to.'),
    mc('The case of Shereshevsky is used to show that', ['a good memory can be trained.', 'remembering too much can make understanding harder.', 'psychologists disagree about memory.', 'some people never forget a face.'], 1, 'Shereshevsky found it hard to follow a simple story, since every word called up a picture that got in the way of the next'),
    mc('The writer mentions a library catalogue in order to', ['show that the laws have a limited effect.', 'complain about the loss of books.', 'explain how search engines work.', 'suggest a better law.'], 0, 'The page itself stays where it was.'),
    mc('What did the writer learn from sorting the photographs of one year?', ['It takes too much time to do often.', 'Most of the pictures were of poor quality.', 'It is painful to throw pictures away.', 'Choosing makes us look properly.'], 3, 'To choose sixty pictures, one has to look at two thousand.'),
    yn('In the past, information was kept only if somebody took the trouble to keep it.', 'Yes', 'To keep something you had to make an effort'),
    yn('Future historians will have too little information about our time.', 'No', 'will not suffer from silence but from noise'),
    yn('Politicians should have the same right as private people to have links removed.', 'No', 'where politicians are concerned, or people who have committed serious crimes, I share their anxiety'),
    yn('Companies that store personal files are unlikely to delete them by their own choice.', 'Yes', 'I do not expect them to begin throwing away their raw material out of kindness'),
    yn('Schools should teach children to delete files that they do not need.', 'Not given'),
    word('When we remember, the brain has already lost most of the …', 'C', 'it has let the details go'),
    word('What it has kept is the … of the event.', 'F', 'held on to what they meant'),
    word('Shereshevsky forgot almost nothing, but a … confused him,', 'E', 'found it hard to follow a simple story'),
    word('and he did not always recognise …', 'B', 'he had trouble recognising faces'),
  ]],
}

export const writing2 = {
  slug: 'exam-writing-2', kind: 'writing', level: 'B2', exam: true, title: 'Writing paper 2', minutes: 60,
  parts: [
    { title: 'Task 1', minutes: 20, aim: 150, category: 'ielts1',
      task: 'The table below shows how many hours a week people in three age groups spent on five free-time activities in one country. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      table: { caption: 'Free-time activities, average hours per week (invented figures)', head: ['', 'Aged 16–24', 'Aged 25–59', 'Aged 60 and over'], rows: [['Watching television', '6', '11', '21'], ['Using a phone or computer', '24', '13', '6'], ['Sport and exercise', '5', '3', '4'], ['Reading', '2', '3', '7'], ['Meeting friends', '9', '4', '6']] } },
    { title: 'Task 2', minutes: 40, aim: 250, category: 'ielts2',
      task: 'Some people believe that private cars should not be allowed in the centres of large cities. Others think that such a rule would do more harm than good. Discuss both these views and give your own opinion. Give reasons for your answer and include any relevant examples from your own knowledge or experience.' },
  ],
  questions: [[], []],
}
