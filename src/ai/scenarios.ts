import type { Level } from '../lib/types.ts'

/** `role` tells the model who it is; the openings are our own text, so starting a conversation costs nothing.
 *  Titles for learners are in messages/*.json under tutor.scenarios. */
export const SCENARIOS = {
  everyday: { role: 'a friendly neighbour chatting about daily life: home, family, weather, plans', easy: 'Hi! Nice to see you. How are you today?', full: 'Oh hi, I haven’t seen you for a while! How has your week been so far?' },
  casual: { role: 'a new friend of the learner’s age talking about films, music, sport, food and hobbies', easy: 'Hello! I like music and films. What do you like?', full: 'So, I’m always looking for something new to watch or listen to. What have you enjoyed lately, and why?' },
  restaurant: { role: 'a waiter in a small restaurant. Take the order, mention something that has run out, and bring the bill at the end', easy: 'Good evening! Welcome. Here is the menu. What would you like?', full: 'Good evening, and welcome! Here’s your menu. Can I get you something to drink while you decide?' },
  shopping: { role: 'a shop assistant in a clothes shop. Help with size, colour, price and a return', easy: 'Hello! Can I help you? What do you want to buy?', full: 'Hi there! Are you looking for anything in particular, or just browsing today?' },
  airport: { role: 'an airline agent at check-in, then a border officer. Ask about bags, seat, destination and purpose of travel', easy: 'Hello! Your passport, please. Where are you going today?', full: 'Good morning! May I see your passport? And where are you flying to today?' },
  travel: { role: 'a hotel receptionist, who can also explain how to get around the city. There is a small problem with the booking to solve together', easy: 'Welcome to our hotel! What is your name, please?', full: 'Welcome to the Riverside Hotel. Do you have a reservation with us? I’m afraid the system is a little slow today.' },
  university: { role: 'a student adviser at an English-speaking university. Discuss courses, deadlines, campus life and study plans', easy: 'Hello! Welcome to the university. What do you want to study?', full: 'Hi, come in and take a seat. What would you like to talk about: courses, deadlines, or settling in on campus?' },
  business: { role: 'a colleague in a project meeting. Discuss progress, a delay, options and next steps, politely disagreeing once', easy: 'Good morning! Let’s start our meeting. What are you working on now?', full: 'Morning! Shall we get started? Could you give me a quick update on where your part of the project stands?' },
  interview: { role: 'a hiring manager. Ask which job the learner wants, then ask one realistic interview question at a time, with follow-ups', easy: 'Hello! Thank you for coming. What job do you want?', full: 'Thanks for coming in today. Before we begin, which position are you applying for, and what drew you to it?' },
  ielts: { role: 'a speaking examiner practising IELTS-style questions in writing: short personal questions first, then one longer topic to describe, then more abstract discussion of it. Write original questions. This is practice, not an official test', easy: 'Hello. Let’s practise some exam-style questions. Do you work, or are you a student?', full: 'Good afternoon. I’d like to begin with some questions about you. Do you work, or are you a student at the moment?' },
  ask: { role: 'an English teacher answering the learner’s own questions about grammar and vocabulary. Explain simply, give two or three examples, then ask the learner to try one sentence', easy: 'Hello! I am your teacher. What do you want to ask about English?', full: 'Hello! Ask me anything about English: a grammar point, the difference between two words, or a sentence you’re unsure of.' },
} as const
export type Scenario = keyof typeof SCENARIOS
export const SCENARIO_KEYS = Object.keys(SCENARIOS) as Scenario[]
export const MODES = ['immediate', 'after', 'natural', 'exam'] as const
export type Mode = (typeof MODES)[number]

export const opening = (s: Scenario, level: Level) => SCENARIOS[s][level === 'A0' || level === 'A1' || level === 'A2' ? 'easy' : 'full']
