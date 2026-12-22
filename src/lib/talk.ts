// Speaking practice without any paid service. Max's side of the conversation is written
// here; the device's own speech recognition and voice do the rest.

export type TalkMode = 'chat' | 'ielts'
export type Turn = { who: 'max' | 'you'; text: string; fix?: string }

const has = (text: string, words: string) => new RegExp(`\\b(?:${words})\\b`, 'i').test(text)
const pick = <T,>(list: readonly T[], rnd: () => number): T => list[Math.floor(rnd() * list.length)]
const wordsIn = (text: string) => text.toLowerCase().match(/[a-z']+/g) ?? []

/* ------------------------------------------------------------------ casual chat */

type Topic = { id: string; keys: string; asks: string[]; mine: string; echo?: [string, string][] }

const TOPICS: Topic[] = [
  { id: 'day', keys: 'day|today|morning|tired|busy|bored|sleep|slept', mine: "Me? Pretty chill day. I drank way too much coffee, though.",
    asks: ["So, what did you get up to today?", "What was the best part of your day?", "Are you more of a morning person or a night owl?", "What do you usually do to chill after a long day?"],
    echo: [['tired|exhausted|sleepy', "Ugh, I feel you. Sounds like you need a proper rest."], ['busy|work|study|studying|studied', "Dang, you've been grinding!"], ['bored|boring|nothing', "Haha, one of those days, huh?"]] },
  { id: 'music', keys: 'music|song|songs|singer|rap|band|concert', mine: "I'm kinda into old hip-hop. Those beats never get old.",
    asks: ["What kind of music are you into?", "Who's an artist you've got on repeat right now?", "Have you ever been to a concert? What was it like?", "Can you study with music on, or is that a no-go?"],
    echo: [['rap|hip hop|hip-hop', "Ayy, good taste! Rap's great for learning slang too."], ['uzbek', "Nice, I gotta check out more Uzbek music."], ['pop|rock', "Classic choice. Can't go wrong with that."]] },
  { id: 'food', keys: 'food|eat|ate|cook|cooking|hungry|lunch|dinner|breakfast|plov|osh|pizza|burger|somsa|samsa', mine: "I could eat noodles every single day, no joke.",
    asks: ["What's your go-to comfort food?", "Can you cook, or do you just order in?", "Say I'm visiting you. What dish do I gotta try first?", "What's a food you just can't stand?"],
    echo: [['plov|osh|pilaf|palov', "Plov?! Okay, now I'm hungry. That stuff is legit."], ['somsa|samsa', "Fresh somsa out of the tandoor? Say no more!"], ['burger|pizza|fast food', "Haha, guilty as charged. Me too."]] },
  { id: 'games', keys: 'game|games|gaming|gamer|play station|playstation|xbox|console|racing', mine: "I'm terrible at racing games. I hit every wall there is.",
    asks: ["Do you play any video games?", "What's a game you got totally hooked on?", "Do you play solo or with your buddies?", "Do you think games can actually help your English?"],
    echo: [['racing|car|cars|driving', "Racing games? Sweet. I bet you'd smoke me."], ['football|soccer', "A football game with friends? Things get heated, right?"]] },
  { id: 'sport', keys: 'sport|sports|football|soccer|gym|workout|boxing|running|basketball|team|match', mine: "I try to hit the gym, but the couch usually wins.",
    asks: ["Are you into any sports?", "Do you work out, or is that not your thing?", "What's the most exciting match you've ever watched?", "What gets you off the couch when you're feeling lazy?"],
    echo: [['football|soccer', "Football, nice! Who are you rooting for?"], ['gym|workout|muscle', "Respect! Staying consistent is the hard part."], ['boxing|wrestling|judo|mma', "Whoa, remind me not to mess with you!"]] },
  { id: 'movies', keys: 'movie|movies|film|films|series|show|netflix|cinema|anime', mine: "I'm a sucker for a good detective story.",
    asks: ["Seen any good movies lately?", "What's a movie you could watch over and over?", "Are you a cinema person or a stay-home-and-stream person?", "Tell me the plot of your favorite movie, but keep it short!"],
    echo: [['anime', "An anime fan! There's a whole world of that stuff."], ['horror|scary', "Horror? Nope. I'd be hiding under a blanket."], ['comedy|funny', "Yeah, a good laugh fixes almost anything."]] },
  { id: 'travel', keys: 'travel|trip|country|city|abroad|vacation|holiday|visit|visited|korea|london|dubai|samarkand|tashkent|bukhara', mine: "I'd love to walk around Samarkand at sunset. Those blue domes, man!",
    asks: ["If you could hop on a plane right now, where would you go?", "What's the coolest place you've been to so far?", "Do you plan every detail of a trip, or just wing it?", "What should I check out in your hometown?"],
    echo: [['korea|seoul', "Korea? The food, the subway, the night markets. I'm jealous already!"], ['samarkand|bukhara|khiva', "Oh man, the architecture there is unreal."], ['sea|beach', "Beach life! Count me in."]] },
  { id: 'friends', keys: 'friend|friends|buddy|family|brother|sister|mom|dad|mother|father|people', mine: "My best buddy and I argue about everything. That's how I know it's real.",
    asks: ["Who do you hang out with the most?", "What do you guys usually do when you hang out?", "What makes someone a really good friend?", "Do you prefer a big crowd or just a couple of close friends?"],
    echo: [['brother|sister', "Siblings, huh? Love them, but they drive you nuts sometimes."], ['mom|dad|mother|father|parents|family', "Aw, family first. I like that."]] },
  { id: 'work', keys: 'job|work|working|office|boss|business|career|money|university|college|school|exam|student|website|project', mine: "I talk for a living, so I can't really complain!",
    asks: ["So what do you do? Work, study, or a bit of both?", "What's the toughest part of it?", "What's your dream job, for real?", "If money didn't matter, what would you do all day?"],
    echo: [['business|startup|website|project', "Your own thing? That takes guts. Big respect."], ['exam|university|college|student|school', "Ah, the student life. Hang in there!"], ['boss|office', "Office life, huh? I hope the coffee's good, at least."]] },
  { id: 'english', keys: 'english|language|ielts|learn|learning|speak|speaking|grammar|words', mine: "I'm trying to pick up some Uzbek. So far I've got 'rahmat' down!",
    asks: ["What got you into learning English?", "What's the trickiest thing about English for you?", "Do you ever think in English, even a little?", "Where do you see your English a year from now?"],
    echo: [['ielts', "IELTS, huh? You've got this. Talking every day is half the battle."], ['grammar', "Grammar can be a pain. But hey, people get you even when it's not perfect."], ['speak|speaking', "Speaking's the scary part, and you're doing it right now!"]] },
]

const GOOD = ["No way, that's awesome!", "Sick! I love that.", "Nice, sounds like a blast.", "Haha, love it."]
const BAD = ["Aw, that's rough. Sorry to hear that.", "Dang, that's a bummer.", "Yeah, I get you. That's not easy."]
const PLAIN = ["Gotcha.", "Oh, for real? Interesting.", "Makes sense.", "Yeah, I hear you.", "Fair enough.", "Huh, I didn't see that coming."]
const SHORT = ["C'mon, don't leave me hanging! Give me a bit more.", "Haha, that's it? Tell me why.", "Okay, and? I want the full story!"]
const UNSURE = ["No worries, take your time. Let's try something else.", "All good, that was a tough one."]
const HELLO = ["Hey, what's up! I'm Max. Good to see you.", "Yo! Max here. Glad you stopped by.", "Hey hey! I'm Max. Let's chat for a bit."]
const BYE = ["Alright, gotta let you go. It was great hanging out. Catch you later!", "Okay, let's call it a day. You did great. See ya!"]

/** Said plainly, without slang, when someone may be in danger. */
export const CARE = "I'm really sorry you're feeling this way. I'm only a practice program, so please tell someone you trust right now, or call your local emergency number. In Uzbekistan that is 112. You matter, and you don't have to handle this alone."
export const inDistress = (text: string) => /\b(kill(ing)? myself|suicid\w*|want to die|wanna die|end my life|hurt(ing)? myself|self[- ]harm)\b/i.test(text)

/** A short request to hear the question again, not an answer that happens to contain the words. */
export const wantsRepeat = (text: string) => wordsIn(text).length <= 10 && has(text, "repeat|say (?:it|that) again|didn't understand|don't understand|didn't get (?:it|that)|pardon|what did you say")

export type ChatState = { topic: string; asked: string[]; last: string; nudged: boolean; echoed: string[] }
export type Reply = { say: string; state: ChatState; done: boolean }

export const CHAT_TURNS = 14

function ask(state: ChatState, rnd: () => number, move?: string): { q: string; topic: string } {
  const open = (t: Topic) => t.asks.filter((a) => !state.asked.includes(a))
  const here = TOPICS.find((t) => t.id === (move ?? state.topic))!
  const inHere = here.asks.length - open(here).length
  // Three questions on one subject, then a new one, unless the learner has just brought this one up.
  if (open(here).length && (move ? true : inHere < 3)) return { q: open(here)[0], topic: here.id }
  const fresh = TOPICS.filter((t) => open(t).length === t.asks.length)
  const next = pick(fresh.length ? fresh : TOPICS.filter((t) => open(t).length), rnd) ?? here
  return { q: open(next)[0] ?? here.asks[0], topic: next.id }
}

export function startChat(rnd = Math.random): Reply {
  const topic = pick(TOPICS, rnd)
  const q = topic.asks[0]
  return { say: `${pick(HELLO, rnd)} ${q}`, state: { topic: topic.id, asked: [q], last: q, nudged: false, echoed: [] }, done: false }
}

export function replyChat(state: ChatState, heard: string, rnd = Math.random): Reply {
  const stay = (say: string): Reply => ({ say, state, done: false })
  if (inDistress(heard)) return { say: CARE, state, done: true }
  if (has(heard, "bye|goodbye|see you|stop talking|i have to go|i gotta go|i need to go")) return { say: pick(BYE, rnd), state, done: true }
  if (wantsRepeat(heard)) return stay(`Sure thing. I said: ${state.last}`)
  if (state.asked.length >= CHAT_TURNS) return { say: pick(BYE, rnd), state, done: true }

  const here = TOPICS.find((t) => t.id === state.topic)!
  const n = wordsIn(heard).length
  const back = has(heard, "and you|what about you|how about you|what about yourself|and yours")
  const unsure = has(heard, "don't know|do not know|not sure|no idea")
  if (n < 4 && !back && !unsure && !state.nudged) return { say: pick(SHORT, rnd), state: { ...state, nudged: true }, done: false }

  // The subject the learner just raised wins over the script.
  const raised = TOPICS.find((t) => t.id !== here.id && has(heard, t.keys) && t.asks.every((a) => !state.asked.includes(a)))
  const echo = [here, ...(raised ? [raised] : [])].flatMap((t) => t.echo ?? []).find(([k, line]) => !state.echoed.includes(line) && has(heard, k))?.[1]
  const negative = has(heard, "sad|bad|terrible|awful|hate|sick|ill|difficult|hard|problem|angry|lost|failed|stressed|worried")
  const positive = has(heard, "love|great|amazing|good|best|happy|fun|cool|awesome|excited|favorite|favourite|enjoy|won")
  const reaction = unsure ? pick(UNSURE, rnd) : echo ?? pick(negative ? BAD : positive ? GOOD : PLAIN, rnd)
  // Some reactions are already a question: one question at a time is enough.
  if (echo?.endsWith('?')) return { say: [back ? here.mine : '', echo].filter(Boolean).join(' '), state: { ...state, last: echo, nudged: false, echoed: [...state.echoed, echo] }, done: false }
  const { q, topic } = ask(state, rnd, !unsure && raised && here.asks.filter((a) => state.asked.includes(a)).length > 1 ? raised.id : undefined)
  const bridge = topic !== here.id ? `${pick(['So, switching gears.', 'Anyway, random question.', 'Okay, new topic.'], rnd)} ` : ''
  return {
    say: [back ? here.mine : reaction, bridge + (bridge ? q.replace(/^So, (.)/, (_, c: string) => c.toUpperCase()) : q)].filter(Boolean).join(' '),
    state: { topic, asked: [...state.asked, q], last: q, nudged: false, echoed: echo ? [...state.echoed, echo] : state.echoed }, done: false,
  }
}

/* ------------------------------------------------------------------- slang notes */

type Meaning = { en: string; uz: string; ru: string }
const SLANG: [string, Meaning][] = [
  ["what's up", { en: 'how are you', uz: 'nima gap', ru: 'как дела' }],
  ['into', { en: 'interested in', uz: 'qiziqmoq, yoqtirmoq', ru: 'увлекаться' }],
  ['kinda', { en: 'kind of, a little', uz: 'biroz, sal', ru: 'вроде, немного' }],
  ['gotta', { en: 'have to', uz: 'kerak, shart', ru: 'надо, должен' }],
  ['gotcha', { en: 'I understand', uz: 'tushundim', ru: 'понял' }],
  ['hang out', { en: 'spend time together', uz: 'birga vaqt oʻtkazmoq', ru: 'тусоваться, проводить время' }],
  ['legit', { en: 'really good, real', uz: 'zoʻr, haqiqiy', ru: 'реально классный' }],
  ['sick!', { en: 'excellent', uz: 'zoʻr!', ru: 'круто!' }],
  ['a blast', { en: 'a lot of fun', uz: 'juda maroqli', ru: 'очень весело' }],
  ['bummer', { en: 'something disappointing', uz: 'afsus, xafa qiladigan ish', ru: 'облом' }],
  ['dang', { en: 'a mild "wow" or "oh no"', uz: 'obbo', ru: 'блин, ничего себе' }],
  ['grinding', { en: 'working hard', uz: 'tinmay mehnat qilmoq', ru: 'пахать' }],
  ['wing it', { en: 'do it without a plan', uz: 'rejasiz qilmoq', ru: 'действовать без плана' }],
  ['go-to', { en: 'usual favourite', uz: 'doim tanlaydigan', ru: 'любимый, проверенный' }],
  ['on repeat', { en: 'played again and again', uz: 'qayta-qayta eshitiladigan', ru: 'на повторе' }],
  ['hooked on', { en: 'unable to stop doing', uz: 'berilib ketgan', ru: 'подсесть на' }],
  ['for real', { en: 'seriously', uz: 'rostdan', ru: 'серьёзно, правда' }],
  ['night owl', { en: 'someone who stays up late', uz: 'kech yotadigan odam', ru: 'сова' }],
  ['get up to', { en: 'do', uz: 'nima ish qilmoq', ru: 'чем заниматься' }],
  ["can't stand", { en: 'hate', uz: 'yoqtirmaslik, chiday olmaslik', ru: 'терпеть не могу' }],
  ['chill', { en: 'relax; relaxed', uz: 'dam olmoq; xotirjam', ru: 'расслабиться; спокойный' }],
  ['a sucker for', { en: 'someone who loves', uz: 'juda yaxshi koʻradigan', ru: 'обожать' }],
  ['no-go', { en: 'not possible', uz: 'boʻlmaydigan ish', ru: 'не вариант' }],
  ['drive you nuts', { en: 'annoy you a lot', uz: 'jiniga tegmoq', ru: 'сводить с ума' }],
  ['switching gears', { en: 'changing the subject', uz: 'mavzuni oʻzgartirib', ru: 'меняя тему' }],
  ['hang in there', { en: "don't give up", uz: 'boʻsh kelma', ru: 'держись' }],
  ['catch you later', { en: 'goodbye', uz: 'koʻrishguncha', ru: 'увидимся' }],
  ['call it a day', { en: 'finish', uz: 'shu yerda tugatmoq', ru: 'закончить на сегодня' }],
  ['buddy', { en: 'friend', uz: 'oʻrtoq', ru: 'приятель' }],
  ['buddies', { en: 'friends', uz: 'oʻrtoqlar', ru: 'приятели' }],
]
/** Informal expressions in a line, with their meaning. At most three, so the notes stay readable. */
export function slangIn(text: string, locale: keyof Meaning) {
  const low = text.toLowerCase()
  return SLANG.filter(([s]) => {
    const i = low.indexOf(s)
    return i >= 0 && !/[a-z]/.test(low[i - 1] ?? ' ') && !/[a-z]/.test(low[i + s.length] ?? ' ')
  }).filter(([s]) => s !== 'into' || /\b(?:are you|i'm|kinda|got you) into\b/.test(low)).slice(0, 3).map(([term, m]) => ({ term, meaning: m[locale] }))
}

/* ------------------------------------------------------------------ IELTS interview */

export type Cue = { topic: string; points: string[]; last: string }
export type Step = { part: 1 | 2 | 3; say: string; cue?: Cue }

const PART1: { name: string; qs: string[] }[] = [
  { name: 'your hometown', qs: ['Where is your hometown?', 'What do you like most about living there?', 'Has your hometown changed much in recent years?'] },
  { name: 'free time', qs: ['What do you enjoy doing in your free time?', 'Do you prefer spending free time alone or with other people?', 'Did you have more free time when you were a child?'] },
  { name: 'mobile phones', qs: ['How often do you use your phone?', 'What do you mostly use it for?', 'Would you find it easy to live without a phone for a week?'] },
  { name: 'weather', qs: ['What is the weather usually like where you live?', 'What is your favourite season?', 'Does the weather affect your mood?'] },
  { name: 'reading', qs: ['Do you enjoy reading?', 'What did you like to read as a child?', 'Do you prefer paper books or reading on a screen?'] },
  { name: 'cooking', qs: ['Who usually cooks in your home?', 'What dishes can you prepare yourself?', 'Is it important for children to learn to cook?'] },
]
const PART2: { cue: Cue; part3: string[] }[] = [
  { cue: { topic: 'Describe a person who has taught you something useful.', points: ['who this person is', 'what they taught you', 'how they taught it'], last: 'and explain why it has been useful to you.' },
    part3: ['What qualities does a good teacher need?', 'Do people learn better alone or in a group? Why?', 'How has technology changed the way people learn?', 'Should schools teach more practical skills?'] },
  { cue: { topic: 'Describe a journey that did not go as you planned.', points: ['where you were going', 'who was with you', 'what went wrong'], last: 'and explain how you felt about it afterwards.' },
    part3: ['Why do many people enjoy travelling?', 'How does tourism affect local communities?', 'Is it better to plan a trip carefully or to be spontaneous?', 'How might people travel differently in fifty years?'] },
  { cue: { topic: 'Describe a place in your city where you like to spend time.', points: ['where it is', 'how often you go there', 'what you do there'], last: 'and explain why you like this place.' },
    part3: ['Why are public spaces important in a city?', 'What makes a city comfortable to live in?', 'Do young and older people use public places differently?', 'Should governments spend more on parks than on roads?'] },
  { cue: { topic: 'Describe a decision that was difficult for you to make.', points: ['what the decision was', 'when you made it', 'who helped you'], last: 'and explain whether you think it was the right decision.' },
    part3: ['Why do some people find it hard to make decisions?', 'Should parents make important decisions for their children?', 'Do people today have too many choices?', 'How can people become better at making decisions?'] },
  { cue: { topic: 'Describe something you own that is important to you.', points: ['what it is', 'how you got it', 'how often you use it'], last: 'and explain why it is important to you.' },
    part3: ['Why do people keep old things they no longer use?', 'Does owning more things make people happier?', 'How does advertising influence what people buy?', 'Are people today more materialistic than in the past?'] },
]
/** A new interview: two everyday topics, a cue card, and a discussion that follows from the card. */
export function buildInterview(rnd = Math.random): Step[] {
  const first = pick(PART1, rnd)
  const second = pick(PART1.filter((t) => t !== first), rnd)
  const long = pick(PART2, rnd)
  const one = [first, second].flatMap((t, i) => t.qs.map((q, j): Step => ({ part: 1, say: j ? q : `${i ? "Let's move on to" : "Hello. My name is Max. In this first part, I'd like to ask you some questions about yourself. Let's talk about"} ${t.name}. ${q}` })))
  return [
    ...one,
    { part: 2, cue: long.cue, say: "Thank you. Now I'm going to give you a topic. You have one minute to think about it and make notes. Then please talk for one to two minutes." },
    ...long.part3.map((q, i): Step => ({ part: 3, say: i ? q : `Thank you. We've been talking about your topic, and I'd like to discuss some more general questions related to it. ${q}` })),
  ]
}
export const IELTS_END = 'Thank you very much. That is the end of the speaking test.'

/* ------------------------------------------------------------------------ feedback */

// Only patterns that are wrong in every context, so a correct sentence is never "corrected".
const FIXES: [RegExp, string][] = [
  [/\bI(?:'m| am) agree\b/gi, 'I agree'],
  [/\bI very (like|love|want|enjoy)\b/gi, 'I really $1'],
  [/\bmore (better|easier|cheaper|bigger|faster|happier|stronger|worse)\b/gi, '$1'],
  [/\bpeople is\b/gi, 'people are'],
  [/\b(he|she|it) don't\b/gi, "$1 doesn't"],
  [/\byesterday I go\b/gi, 'yesterday I went'],
  [/\bI(?:'m| am) (\d+|\w+teen|twenty|thirty|forty) years(?! old)\b(?! old)/gi, "I'm $1 years old"],
  [/\b(information|advice|homework|knowledge)s\b/gi, '$1'],
  [/\bdiscuss about\b/gi, 'discuss'],
  [/\blisten (music|songs|podcasts)\b/gi, 'listen to $1'],
  [/\bgo to home\b/gi, 'go home'],
  [/\bdepends (?:of|from)\b/gi, 'depends on'],
  [/\b(I'm|I am) interesting in\b/gi, '$1 interested in'],
  [/\bmarried with\b/gi, 'married to'],
]
/** Well-known slips in what was said, as "wrong → right" pairs. */
export function slipsIn(text: string) {
  return FIXES.flatMap(([re, to]) => (text.match(re) ?? []).map((wrong) => ({ wrong, right: wrong.replace(new RegExp(re.source, 'i'), to) })))
}

/** Counts only. Nothing here can hear pronunciation or judge a band score. */
export function summarise(turns: Turn[]) {
  const mine = turns.filter((t) => t.who === 'you')
  const all = mine.flatMap((t) => wordsIn(t.text))
  const slips = mine.flatMap((t) => slipsIn(t.text))
  return {
    answers: mine.length, words: all.length, unique: new Set(all).size,
    average: mine.length ? Math.round(all.length / mine.length) : 0,
    slips: slips.filter((s, i) => slips.findIndex((x) => x.wrong.toLowerCase() === s.wrong.toLowerCase()) === i),
  }
}
