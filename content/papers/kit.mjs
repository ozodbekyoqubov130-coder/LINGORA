// Short ways to write exam questions: [kind, prompt, options or null, accepted answers, evidence quoted from the text].
const TF = ['True', 'False', 'Not given'], YN = ['Yes', 'No', 'Not given']
export const tf = (prompt, answer, evidence = null) => ['choice', prompt, TF, [answer], evidence]
export const yn = (prompt, answer, evidence = null) => ['choice', prompt, YN, [answer], evidence]
export const gap = (prompt, accepted, evidence) => ['gap', prompt, null, [].concat(accepted), evidence]
export const mc = (prompt, options, n, evidence) => ['choice', prompt, options, [options[n]], evidence]
/** A question answered with a letter from a list. `letters` is the last letter of that list. */
export const pick = (letters) => (prompt, answer, evidence) => ['select', prompt, 'ABCDEFGH'.slice(0, 'ABCDEFGH'.indexOf(letters) + 1).split(''), [answer], evidence]
export const heading = (count) => (prompt, answer, evidence) => ['select', prompt, ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'].slice(0, count), [answer], evidence]
/** One line per turn: "Speaker: what they say". */
export const script = (s) => s.trim().split('\n').map((l) => { const i = l.indexOf(':'); return { who: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } })

export const TFNG = 'Do the following statements agree with the information in the text? Choose True if the statement agrees with the information, False if it contradicts the information, or Not given if there is no information on this.'
export const YNNG = 'Do the following statements agree with the views of the writer? Choose Yes if the statement agrees with the writer’s views, No if it contradicts them, or Not given if it is impossible to say what the writer thinks about this.'
