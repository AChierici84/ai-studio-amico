/**
 * Impagina la risposta per la lavagna, anche quando l'AI scrive tutto di seguito:
 * "... 1. Calcola 2. Ora controlla" diventa un elenco con un punto per riga.
 */

// "1. Calcola": il numero deve iniziare una frase, così "1 + 1 = 2. Ora" resta com'è
const splitNumberedList = (text) => {
  const found = []
  let from = 0
  for (let number = 1; ; number += 1) {
    const marker = new RegExp(`(^|\\n|[.!?:;)*]\\s+)(${number}[.)]\\s+)(?=[*_"«]*\\p{Lu})`, 'u')
    const match = marker.exec(text.slice(from))
    if (!match) break
    const position = from + match.index + match[1].length
    found.push(position)
    from = position + match[2].length
  }
  if (found.length < 2) return text

  return [text.slice(0, found[0]), ...found.map((start, index) => text.slice(start, found[index + 1]))]
    .map((part) => part.trim())
    .filter(Boolean)
    .join('\n')
}

const isListLine = (line) => /^\s*([-*+]|\d+[.)])\s/.test(line)

export const formatReply = (reply) => {
  const text = String(reply || '').replace(/\r\n?/g, '\n').trim()
  if (text.includes('```')) return text

  const lines = splitNumberedList(
    text
      .replace(/[ \t]*•[ \t]*/g, '\n- ')
      .replace(/([.:;!?])[ \t]+[-–][ \t]+(?=[*_"«]*\p{Lu})/gu, '$1\n- ')
  ).split('\n')

  // Un solo a capo in Markdown non si vede: tra due paragrafi serve una riga vuota
  return lines.reduce((result, line, index) => {
    if (index === 0) return line
    const previous = lines[index - 1]
    const needsGap = line.trim() && previous.trim() &&
      !(isListLine(line) && (isListLine(previous) || /^\s/.test(previous))) &&
      !/^\s/.test(line) && !(line.startsWith('|') && previous.startsWith('|'))
    return `${result}${needsGap ? '\n\n' : '\n'}${line}`
  }, '').replace(/\n{3,}/g, '\n\n').trim()
}
