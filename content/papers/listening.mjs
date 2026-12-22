// Listening scripts, written for Lingora and read aloud by the device's own voice. Same question format as reading.mjs.
const TF = ['True', 'False', 'Not given']
const tf = (prompt, answer, evidence = null) => ['choice', prompt, TF, [answer], evidence]
const w = (term, uz, ru, example) => ({ term, uz, ru, example })
// 'A: text' per line. A and B are read with different voices when the device has them.
const script = (s) => s.trim().split('\n').map((l) => { const i = l.indexOf(':'); return { who: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } })

export const listening = [
  {
    slug: 'listen-new-neighbour', kind: 'listening', level: 'A1', title: 'A new neighbour', minutes: 5,
    parts: [{ intro: 'Two neighbours meet for the first time.', lines: script(`
      Anna: Hello! Are you our new neighbour?
      Karim: Yes, I am. My name is Karim. I live in flat twelve.
      Anna: Nice to meet you, Karim. I’m Anna. I live in flat ten, with my two children.
      Karim: Nice to meet you, Anna. Is there a supermarket near here?
      Anna: Yes, there is. It’s behind the school. It’s small, but it’s cheap.
      Karim: Great. And where can I catch the bus to the city centre?
      Anna: The bus stop is in front of the park. Take bus number seven.
      Karim: Thank you. I start my new job tomorrow. I’m a cook in a hotel.
      Anna: Oh, that’s interesting! What time do you start?
      Karim: At half past six in the morning.
      Anna: That’s very early! Good luck, Karim.`),
    words: [w('neighbour', 'qo‘shni', 'сосед', 'Our neighbour has a dog.'), w('behind', 'orqasida', 'за, позади', 'The shop is behind the school.'), w('early', 'erta', 'рано', 'I get up early.')] }],
    questions: [
      ['gap', 'Karim lives in flat number ___', null, ['twelve', '12'], 'I live in flat twelve.'],
      ['choice', 'How many children does Anna have?', ['One', 'Two', 'Three'], ['Two'], 'with my two children'],
      ['choice', 'Where is the supermarket?', ['Behind the school', 'Next to the park', 'In the city centre'], ['Behind the school'], 'It’s behind the school.'],
      ['gap', 'Which bus goes to the city centre? Number ___', null, ['seven', '7'], 'Take bus number seven.'],
      ['choice', 'What is Karim’s job?', ['Driver', 'Cook', 'Teacher'], ['Cook'], 'I’m a cook in a hotel.'],
      ['choice', 'What time does he start work?', ['6:00', '6:30', '7:30'], ['6:30'], 'At half past six in the morning.'],
    ],
  },
  {
    slug: 'listen-weekend-plan', kind: 'listening', level: 'A2', title: 'Plans for Saturday', minutes: 6,
    parts: [{ intro: 'Two friends talk on the phone about the weekend.', lines: script(`
      Lola: Hi, Ben. Are we still going to the mountains on Saturday?
      Ben: Hi, Lola. I’d love to, but have you seen the weather? It’s going to rain all day.
      Lola: Oh no. What about Sunday, then?
      Ben: On Sunday I have to help my uncle. He’s moving to a new house.
      Lola: OK. So let’s do something in town on Saturday. There’s a photography exhibition at the museum.
      Ben: Sounds good. How much is it?
      Lola: It’s usually five dollars, but it’s free for students. Bring your student card.
      Ben: Perfect. Shall we meet at the museum at eleven?
      Lola: Can we make it twelve? I have a swimming lesson first.
      Ben: Sure. And after that we could have lunch at the Turkish place.
      Lola: It’s closed this month. They’re painting it. Let’s try the noodle bar next to the station.
      Ben: Great. I’ll book a table for two o’clock.
      Lola: And please don’t forget your umbrella this time!`),
    words: [w('exhibition', 'ko‘rgazma', 'выставка', 'The exhibition opens on Friday.'), w('book a table', 'stol band qilmoq', 'забронировать столик', 'I booked a table for two.'), w('umbrella', 'soyabon', 'зонт', 'Take an umbrella with you.')] }],
    questions: [
      ['choice', 'Why can’t they go to the mountains on Saturday?', ['Ben is busy', 'The weather will be bad', 'Lola is ill'], ['The weather will be bad'], 'It’s going to rain all day.'],
      ['choice', 'What is Ben doing on Sunday?', ['Helping his uncle', 'Going to the museum', 'Swimming'], ['Helping his uncle'], 'On Sunday I have to help my uncle.'],
      ['choice', 'How much will Ben pay for the exhibition?', ['Nothing', 'Two dollars', 'Five dollars'], ['Nothing'], 'it’s free for students'],
      ['gap', 'They will meet at the museum at ___ o’clock.', null, ['twelve', '12'], 'Can we make it twelve?'],
      ['choice', 'Why don’t they choose the Turkish restaurant?', ['It is too expensive', 'It is closed', 'It is far away'], ['It is closed'], 'It’s closed this month.'],
      ['gap', 'The noodle bar is next to the ___', null, ['station'], 'the noodle bar next to the station'],
      ['gap', 'Lola tells Ben to bring his ___', null, ['umbrella'], 'please don’t forget your umbrella this time'],
    ],
  },
  {
    slug: 'listen-museum-message', kind: 'listening', level: 'A2', title: 'A recorded message', minutes: 5,
    parts: [{ intro: 'You call a museum and hear a recorded message.', lines: script(`
      Voice: Thank you for calling the Museum of Everyday Life.
      Voice: The museum is open from Tuesday to Sunday, from ten in the morning until six in the evening. On Thursdays we stay open until nine.
      Voice: Tickets cost eight pounds for adults. Children under twelve can visit for free, but they must come with an adult.
      Voice: This month you can see our special exhibition about the history of toys. It is on the second floor.
      Voice: The lift is not working at the moment. If you cannot use the stairs, please speak to a member of staff at the entrance and we will help you.
      Voice: There is no car park at the museum. The nearest one is in King Street, five minutes away on foot.
      Voice: You may take photos in all the rooms, but please do not use a flash.
      Voice: To book a guided tour, please press one now, or send us an email. Goodbye, and we hope to see you soon.`),
    words: [w('adult', 'katta yoshli', 'взрослый', 'Two adults and one child, please.'), w('lift', 'lift', 'лифт', 'The lift is not working.'), w('entrance', 'kirish joyi', 'вход', 'Meet me at the entrance.')] }],
    questions: [
      ['choice', 'On which day is the museum closed?', ['Monday', 'Thursday', 'Sunday'], ['Monday'], 'The museum is open from Tuesday to Sunday'],
      ['gap', 'On Thursdays it closes at ___', null, ['nine', '9', "nine o'clock", "9 o'clock", '9 pm', '21:00'], 'On Thursdays we stay open until nine.'],
      ['gap', 'An adult ticket costs ___ pounds.', null, ['eight', '8'], 'Tickets cost eight pounds for adults.'],
      ['choice', 'What is the special exhibition about?', ['Toys', 'Clothes', 'Photography'], ['Toys'], 'our special exhibition about the history of toys'],
      tf('Visitors can use the lift today.', 'False', 'The lift is not working at the moment.'),
      ['choice', 'What must visitors not do?', ['Take photos', 'Use a flash', 'Bring children'], ['Use a flash'], 'please do not use a flash'],
      tf('A guided tour takes one hour.', 'Not given'),
    ],
  },
  {
    slug: 'listen-first-business', kind: 'listening', level: 'B1', title: 'Soap from the kitchen', minutes: 8,
    parts: [{ intro: 'A radio presenter talks to a young businesswoman.', lines: script(`
      Host: Today I’m talking to Nigora Saidova, who makes soap and sells it all over the country. Nigora, how did it start?
      Nigora: By accident, really. My son had very dry skin, and nothing from the shops helped. So I watched some videos and made soap in my own kitchen. The first ten bars were terrible!
      Host: What was wrong with them?
      Nigora: They looked beautiful, but they fell apart as soon as they got wet. It took me about four months to find the right recipe.
      Host: And when did you decide to sell it?
      Nigora: That was my neighbour’s idea. I’d given her some as a present, and she came back with money and asked for twenty more, for a wedding. I was too shy to ask for a price, so she decided it herself.
      Host: You worked at a bank at that time, didn’t you?
      Nigora: Yes, for six years. I didn’t leave immediately. For the first year I made soap in the evenings. I only left when the soap paid me the same as the bank for three months in a row.
      Host: What has been the most difficult part?
      Nigora: People think it’s the chemistry, but that’s the part I enjoy. For me it was delivery. In summer the parcels got so hot that the soap melted. Now we send everything at night.
      Host: How many people work with you now?
      Nigora: There are five of us. Four women from my street and my husband, who does the accounts.
      Host: And your advice to someone who wants to start?
      Nigora: Start small, and don’t borrow money at the beginning. If you make a mistake with ten bars of soap, it’s a funny story. With ten thousand, it isn’t.`),
    words: [w('by accident', 'tasodifan', 'случайно', 'I found it by accident.'), w('in a row', 'ketma-ket', 'подряд', 'It rained three days in a row.'), w('shy', 'uyatchan', 'застенчивый', 'He is too shy to ask.'), w('delivery', 'yetkazib berish', 'доставка', 'Delivery takes two days.')] }],
    questions: [
      ['choice', 'Why did Nigora first make soap?', ['To earn money', 'To help her son', 'To give presents'], ['To help her son'], 'My son had very dry skin, and nothing from the shops helped.'],
      ['choice', 'What was the problem with the first bars?', ['They looked bad', 'They broke when they were wet', 'They smelled strange'], ['They broke when they were wet'], 'they fell apart as soon as they got wet'],
      ['choice', 'Who decided the first price?', ['Nigora', 'Her husband', 'Her neighbour'], ['Her neighbour'], 'so she decided it herself'],
      ['gap', 'Nigora worked at a ___ for six years.', null, ['bank'], 'You worked at a bank at that time, didn’t you?'],
      tf('She left her job as soon as she sold her first soap.', 'False', 'I didn’t leave immediately.'),
      ['choice', 'What was the hardest part for her?', ['The chemistry', 'The delivery', 'Finding workers'], ['The delivery'], 'For me it was delivery.'],
      ['gap', 'Including Nigora, ___ people work in the business.', null, ['five', '5'], 'There are five of us.'],
      ['choice', 'What does she advise?', ['Borrow money early', 'Begin with a small amount', 'Take a business course'], ['Begin with a small amount'], 'Start small, and don’t borrow money at the beginning.'],
    ],
  },
  {
    slug: 'listen-city-trees', kind: 'listening', level: 'B2', title: 'Trees that survive the city', minutes: 9,
    parts: [{ intro: 'A city gardener gives a short talk to residents.', lines: script(`
      Speaker: Good evening, and thank you for coming. I look after the street trees in this city, all nineteen thousand of them, and I’d like to explain why so many of the young ones die, and what we’re changing.
      Speaker: Most people assume that trees die in winter. In fact, we lose far more in their second summer. In the first year, a new tree still has water from us and energy from the nursery where it grew up. In the second year we stop watering, because the budget is planned that way, and that’s exactly when the roots are not yet deep enough.
      Speaker: The other problem is the soil. Under a pavement, the ground is pressed so hard that roots can’t push through it, and there is hardly any air. When you see a tree lifting the stones around it, it isn’t strong. It’s desperate. The roots are coming up because they can’t go down.
      Speaker: So, what are we changing? First, we’re planting fewer trees. That sounds strange, I know. But we would rather plant four hundred a year and keep them than plant a thousand and lose half.
      Speaker: Second, we’re using different kinds. For decades, this city planted almost nothing but plane trees. They’re handsome, but a single disease could take them all. From now on, no kind will make up more than ten per cent of the trees in any district.
      Speaker: Finally, we need you. From this spring, any resident can adopt a tree. It costs nothing. You receive a green bag that holds sixty litres of water, and you fill it once a week from May to September. That’s it. In the two streets where we tried this last year, not a single young tree died.
      Speaker: I should add one warning. Please don’t plant flowers around the trunk. I know it looks lovely, but digging damages the roots near the surface, and the flowers drink the water first. If you’d like to help, water is enough.`),
    words: [w('assume', 'taxmin qilmoq', 'предполагать', 'I assumed you knew.'), w('soil', 'tuproq', 'почва', 'The soil is dry.'), w('budget', 'byudjet', 'бюджет', 'The budget is small this year.'), w('district', 'tuman', 'район', 'We live in the same district.')] }],
    questions: [
      ['choice', 'When do most young trees die?', ['In their first winter', 'In their second summer', 'In their third year'], ['In their second summer'], 'we lose far more in their second summer'],
      ['choice', 'What does it mean when a tree lifts the pavement?', ['The tree is healthy', 'The roots cannot grow down', 'The tree is too old'], ['The roots cannot grow down'], 'The roots are coming up because they can’t go down.'],
      ['gap', 'The city will now plant ___ trees a year.', null, ['400', 'four hundred'], 'we would rather plant four hundred a year'],
      ['choice', 'Why will the city use different kinds of trees?', ['To make the streets prettier', 'To reduce the danger from a disease', 'To save money'], ['To reduce the danger from a disease'], 'a single disease could take them all'],
      ['gap', 'No kind may be more than ___ per cent of the trees in a district.', null, ['ten', '10'], 'no kind will make up more than ten per cent of the trees in any district'],
      ['gap', 'Residents who adopt a tree must fill the bag once a ___', null, ['week'], 'you fill it once a week from May to September'],
      tf('In the streets where the plan was tested, some young trees died.', 'False', 'not a single young tree died'),
      ['choice', 'What should residents not do?', ['Plant flowers near the trunk', 'Water in the evening', 'Touch the green bag'], ['Plant flowers near the trunk'], 'Please don’t plant flowers around the trunk.'],
    ],
  },
  {
    slug: 'listen-memory-lecture', kind: 'listening', level: 'C1', title: 'Remembering together', minutes: 11,
    parts: [{ intro: 'Part of a university lecture about memory.', lines: script(`
      Lecturer: Let me begin with a small experiment that you can try at home. Ask two people who were at the same wedding to describe it separately. You’ll get two weddings. Now let them talk about it for ten minutes, and ask again. This time you’ll get one wedding, and, here is the interesting part, it will contain details that neither of them mentioned the first time, and possibly one or two that never happened.
      Lecturer: We tend to think of memory as storage, as though each of us had a private archive and conversation simply opened the doors. But remembering is closer to reconstruction. We build an account from fragments, and other people hand us some of the bricks.
      Lecturer: Is that a weakness? It depends on what you want memory for. In a courtroom it plainly is, which is why witnesses are asked not to discuss what they saw. If one confident person says the car was blue, the others may well begin to see blue, and they’ll be perfectly sincere when they say so.
      Lecturer: In a family, though, or a football team, the same process does something valuable. Couples who have lived together for a long time divide the work of remembering. One keeps the birthdays, the other keeps the routes. Neither could tell you everything, but together they manage rather well, provided each knows what the other knows. That condition matters. It isn’t enough for the information to exist somewhere in the group. Somebody has to know where to look.
      Lecturer: And this, I’d suggest, is what makes the loss of a partner so disorienting in a very practical sense. People describe it as losing part of their own mind, and we usually take that to be a figure of speech. I’m not certain that we should.
      Lecturer: What about our devices? People often worry that telephones are ruining our memory. The evidence is more modest than the headlines. We do remember less of what we expect to find again. But we remember better where to find it. In other words, we treat the machine rather as we treat a reliable husband or wife. The real question, to my mind, isn’t whether we should share our memory, because we always have. It’s whether the partner we’ve chosen will still be there when we need it, and whether it has interests of its own.`),
    words: [w('fragment', 'parcha', 'фрагмент', 'I remember only fragments.'), w('sincere', 'samimiy', 'искренний', 'His apology was sincere.'), w('reliable', 'ishonchli', 'надёжный', 'She is a reliable colleague.'), w('witness', 'guvoh', 'свидетель', 'The witness saw everything.')] }],
    questions: [
      ['choice', 'What is surprising about the second description of the wedding?', ['It is shorter than the first', 'It includes details that nobody gave before', 'The two people disagree more'], ['It includes details that nobody gave before'], 'it will contain details that neither of them mentioned the first time'],
      ['choice', 'The lecturer says that remembering is most like', ['opening an archive', 'building something from pieces', 'watching a film again'], ['building something from pieces'], 'We build an account from fragments'],
      ['choice', 'Why are witnesses asked not to talk to each other?', ['They may change each other’s memories honestly', 'They may agree to lie', 'They may forget what they saw'], ['They may change each other’s memories honestly'], 'they’ll be perfectly sincere when they say so'],
      ['choice', 'What condition must a group meet to remember well together?', ['Everyone must know everything', 'People must know who knows what', 'The group must be a family'], ['People must know who knows what'], 'provided each knows what the other knows'],
      ['choice', 'What does the lecturer suggest about “losing part of their own mind”?', ['It may be more than a figure of speech', 'It is an exaggeration', 'It applies only to old people'], ['It may be more than a figure of speech'], 'I’m not certain that we should.'],
      ['choice', 'According to the lecturer, what is true of people who use devices?', ['They remember nothing for long', 'They remember better where to find information', 'They trust other people less'], ['They remember better where to find information'], 'But we remember better where to find it.'],
      ['gap', 'The lecturer compares a device to a reliable husband or ___', null, ['wife'], 'a reliable husband or wife'],
    ],
  },
]
