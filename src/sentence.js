import nlp from "compromise"

const subordinators = [
  "after","although","as","because","before","even","if","once",
  "since","than","that","though","unless","until","when",
  "whenever","where","whereas","wherever","while"
]

export function isCompleteSentence(text) {
  const cleaned = text.trim()
  if (!cleaned) return false

  const doc = nlp(cleaned)

  const words = doc.terms().out("array")
  if (words.length < 2) return false

  const first = words[0].toLowerCase()

  // must contain a verb somewhere
  const hasVerb = doc.verbs().found

  // subject candidate
  const hasSubject =
    doc.match("#Pronoun").found ||
    doc.match("#Noun").found

  const verbFirst = doc.match("^#Verb").found


  // subordinate clause fragments
  if (subordinators.includes(first) && !cleaned.includes(",")) {
    return false
  }

  // gerund phrase fragment
  if (doc.match("^#Gerund").found && !hasSubject) {
    return false
  }

  // infinitive fragment
  if (doc.match("^to #Verb").found) {
    return false
  }

  // noun phrase fragment
  if (!hasVerb && doc.nouns().found) {
    return false
  }

  // adjective phrase fragment
  if (doc.match("^#Adjective").found && !hasVerb) {
    return false
  }

  // final main condition
  if (!hasVerb) return false

  if (!hasSubject && !verbFirst) return false

  return true
}