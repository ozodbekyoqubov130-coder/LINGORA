import type { Level } from '../lib/types.ts'

export const CATEGORIES = ['sentences', 'paragraph', 'email', 'essay', 'report', 'business', 'academic', 'ielts1', 'ielts2'] as const
export type Category = (typeof CATEGORIES)[number]
/** Words to aim for. The IELTS numbers are that test's own minimums. */
export const AIM: Record<Category, number> = { sentences: 25, paragraph: 70, email: 90, essay: 220, report: 160, business: 100, academic: 220, ielts1: 150, ielts2: 250 }

export type Task = { text: string; from: Level; table?: { caption: string; head: string[]; rows: string[][] } }
// Written for Lingora. The IELTS-style tasks are practice material, not official questions, and the figures in them are invented.
export const TASKS: Record<Category, Task[]> = {
  sentences: [
    { from: 'A0', text: 'Write five sentences about your day today. What did you do in the morning, afternoon and evening?' },
    { from: 'A0', text: 'Write five sentences about a person in your family.' },
    { from: 'A2', text: 'Write five sentences about your plans for next weekend and why you are looking forward to them.' },
    { from: 'B1', text: 'Write five sentences about something you have changed your mind about.' },
  ],
  paragraph: [
    { from: 'A1', text: 'Describe the place where you live. What is there, and what do you like about it?' },
    { from: 'A2', text: 'Describe a dish your family cooks and explain how it is made.' },
    { from: 'B1', text: 'Describe a small decision that turned out to be important for you.' },
    { from: 'B2', text: 'Explain a tradition from your region to someone who has never heard of it.' },
  ],
  email: [
    { from: 'A2', text: 'You cannot meet your friend on Saturday. Write an email: say sorry, give the reason and suggest another day.' },
    { from: 'B1', text: 'You left a bag on a train. Write to the railway company. Describe the bag, say where you were sitting and ask what to do next.' },
    { from: 'B2', text: 'An online course you paid for has not opened. Write to the organisers, explain the problem and ask for a solution by a certain date.' },
  ],
  essay: [
    { from: 'B1', text: 'Is it better to grow up in a village or in a city? Give reasons and examples.' },
    { from: 'B2', text: 'Some people learn best alone, others in a group. Which works better for learning a language, and why?' },
    { from: 'C1', text: 'To what extent should cities limit private cars in their centres?' },
  ],
  report: [
    { from: 'B1', text: 'Your school or office wants to improve its canteen. Write a short report: describe the situation, the main problems and two suggestions.' },
    { from: 'B2', text: 'Write a report for a local council on why few young people use the public library, with recommendations.' },
  ],
  business: [
    { from: 'B1', text: 'Write to a supplier. Thank them for the last delivery, ask for a price for 200 more units and request an answer this week.' },
    { from: 'B2', text: 'A project will finish two weeks late. Write to the client: explain why, say what you are doing about it and propose a new date.' },
  ],
  academic: [
    { from: 'B2', text: 'Summarise the main arguments for and against letting university students use AI tools in their assignments. Use a neutral, academic style.' },
    { from: 'C1', text: 'Discuss one possible cause of low voter turnout among young people. Make a careful claim and consider an objection to it.' },
  ],
  ielts1: [
    { from: 'B1', text: 'The table shows how people in one city travelled to work in three years. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
      table: { caption: 'Main way of travelling to work, % of workers (invented data)', head: ['', '2005', '2015', '2025'], rows: [['Bus', '46', '35', '28'], ['Car', '31', '42', '36'], ['Metro', '9', '14', '24'], ['On foot or by bicycle', '14', '9', '12']] } },
    { from: 'B1', text: 'You are staying in a rented flat and the heating does not work. Write a letter to the owner. In your letter: describe the problem, explain how it affects you, and say what you would like the owner to do. Write at least 150 words.' },
  ],
  ielts2: [
    { from: 'B1', text: 'In many places, small neighbourhood shops are closing because people buy more online. Do the advantages of this development outweigh the disadvantages? Give reasons for your answer and include relevant examples. Write at least 250 words.' },
    { from: 'B1', text: 'Some people think children should start learning a foreign language before they go to school. Others believe it is better to wait. Discuss both views and give your own opinion. Write at least 250 words.' },
  ],
}
/** The table as text, so the model sees the figures the learner saw. */
export const taskText = (t: Task) => (t.table ? `${t.text}\n\n${t.table.caption}\n${[t.table.head, ...t.table.rows].map((r) => r.join(' | ')).join('\n')}` : t.text)
