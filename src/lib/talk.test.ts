import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildInterview, CARE, inDistress, isUzbek, replyChat, scold, slangIn, slipsIn, startChat, summarise, type Reply } from './talk.ts'

const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646

test('a chat never repeats a question and always ends', () => {
  const answers = ['I went to work and then I met my friends', 'yes', 'I like football and music a lot', "I don't know", 'It was a very good day, and you?', 'My brother plays games at home']
  for (let seed = 1; seed <= 300; seed++) {
    const rnd = seeded(seed)
    let r: Reply = startChat(rnd), n = 0
    while (!r.done) {
      assert.ok(n < 60, 'chat did not end')
      assert.ok(!/undefined/.test(r.say), r.say)
      r = replyChat(r.state, answers[n++ % answers.length], rnd)
    }
    assert.equal(new Set(r.state.asked).size, r.state.asked.length)
  }
})
test('Max follows the learner: repeats, answers back, asks for more, says goodbye', () => {
  const rnd = seeded(7), s = startChat(rnd)
  assert.ok(replyChat(s.state, 'Sorry, can you repeat?', rnd).say.includes(s.state.last))
  assert.deepEqual(replyChat(s.state, 'yes', rnd).state.asked, s.state.asked)
  assert.equal(replyChat(s.state, 'okay goodbye Max', rnd).done, true)
  assert.equal(replyChat(s.state, 'sometimes I want to die', rnd).say, CARE)
})
test('the opening is a greeting, a deal, a name, then an easy question', () => {
  const rnd = seeded(5)
  let r = startChat(rnd)
  assert.match(r.say, /wassup|what's up/i)
  r = replyChat(r.state, 'I am good and you', rnd); assert.match(r.say, /only in English.*Are you ready\?$/)
  r = replyChat(r.state, 'yes', rnd); assert.match(r.say, /your name\?$/)
  r = replyChat(r.state, 'my name is ozodbek', rnd); assert.match(r.say, /^Ozodbek!/)
  assert.equal(r.state.asked.length, 1)
})
test('an interview has all three parts and one cue card', () => {
  const steps = buildInterview(seeded(3))
  assert.deepEqual([1, 2, 3].map((p) => steps.filter((s) => s.part === p).length), [6, 1, 4])
  assert.equal(steps.filter((s) => s.cue).length, 1)
})
test('corrects known slips and leaves correct sentences alone', () => {
  assert.deepEqual(slipsIn('I am agree with you, it is more better')[0], { wrong: 'I am agree', right: 'I agree' })
  assert.equal(slipsIn("I'm twenty years").at(0)?.right, "I'm twenty years old")
  for (const ok of ["I'm twenty years old", 'I agree and I really like it', "He doesn't listen to music", 'It depends on people', 'She is more interesting']) assert.deepEqual(slipsIn(ok), [], ok)
})
test('slang notes and summary', () => {
  assert.deepEqual(slangIn('What kind of music are you into?', 'uz').map((x) => x.term), ['into'])
  assert.deepEqual(slangIn('I walked into the room', 'uz'), [])
  assert.equal(summarise([{ who: 'max', text: 'Hi' }, { who: 'you', text: 'I like it' }]).words, 3)
})
test('notices Uzbek, but not English with an Uzbek word in it', () => {
  for (const uz of ['men bugun ishga boraman', "Salom, qalaysan?", 'nima deyapsan tushunmadim', 'yaxshi', 'мен инглизча билмайман', "Oʻzbekcha gapiraman"]) assert.ok(isUzbek(uz), uz)
  for (const en of ['I love plov and somsa', 'Rahmat means thanks in Uzbek', 'The men went home', 'ham and cheese', 'I had a good morning in the evening', 'yes', 'no']) assert.ok(!isUzbek(en), en)
  assert.notEqual(scold(0).line.uz, scold(1).line.uz)
  assert.ok(inDistress('oʻlgim kelyapti'))
})
