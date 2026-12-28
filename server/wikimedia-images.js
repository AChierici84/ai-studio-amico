/**
 * wikimedia-images.js
 * Cerca immagini REALI nelle voci di Wikipedia (file di Wikimedia Commons, a licenza libera).
 *
 * Gli URL vengono solo dall'API di Wikipedia: l'AI propone le voci da consultare e poi
 * sceglie tra i file trovati indicandone il numero, quindi non puo inventare indirizzi.
 */

import nodeFetch from 'node-fetch'

const MAX_CANDIDATES = 30
const MAX_IMAGES = 3
const MIN_SIDE = 200
const TIMEOUT_MS = 8000
const CACHE_MS = 24 * 60 * 60 * 1000
const CACHE_ITEMS = 200

// Wikimedia chiede di identificare l'app e un contatto
const USER_AGENT = process.env.WIKIMEDIA_USER_AGENT ||
  'AIStudioAmico/1.0 (https://github.com/AChierici84/ai-studio-amico)'

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/svg+xml', 'image/gif', 'image/webp'])

// Icone e simboli di servizio presenti in quasi tutte le voci
const SERVICE_FILES = /(commons[- ]logo|\blogo\b|\bicon\b|\bicona\b|^(wiki(pedia|quote|source|books|versity|voyage|news|data|species|media|zionario)|wiktionary|crystal clear|nuvola|gnome-|emblem|ambox|edit-clear|question book|disambig|portal|symbol |loudspeaker|red pencil|padlock|magnify|star (full|empty)|qsicon))/i

// Prima barriera sui contenuti; la seconda e la lista di Wikipedia, la terza la scelta dell'AI
const UNSUITABLE = /(\bnud[eoiay]\b|\bnudit|\bnaked|\bpenis|\bpene\b|vagin|vulva|genital|\bsex|\bsess(o|uale|uali)\b|erotic|erotism|pornogra|cadaver|corpse|\bcorpi\b|dead bod|autops|dissection|mutilat|decapitat|hanged|impicca|execution|esecuzion|lynch|massacr|holocaust|olocausto|gore\b|suicid|wound|ferita\b|surgery|chirurg)/i

const cache = new Map()

const toText = (html = '') => String(html || '')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&quot;/g, '"')
  .replace(/&#0?39;/g, "'")
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim()

const fileKey = (title = '') => String(title).replace(/^[^:]+:/, '').replace(/_/g, ' ').trim()

const isOn = (url, host) => {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && parsed.hostname === host
  } catch {
    return false
  }
}

const askWikipedia = async (language, params, fetchFn) => {
  const query = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params })
  const response = await fetchFn(`https://${language}.wikipedia.org/w/api.php?${query}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  if (!response.ok) throw new Error(`Wikipedia ha risposto ${response.status}`)
  const data = await response.json()
  if (data.error) throw new Error(`Wikipedia: ${data.error.info || data.error.code}`)
  return data.query || {}
}

/** Trova la voce: prima per titolo esatto, poi con la ricerca di Wikipedia */
const findArticle = async (language, topic, subject, fetchFn) => {
  const read = async (title) => {
    const { pages = [] } = await askWikipedia(language, {
      titles: title,
      redirects: '1',
      prop: 'pageimages|pageprops',
      piprop: 'name',
      ppprop: 'disambiguation'
    }, fetchFn)
    const page = pages[0]
    if (!page || page.missing || page.invalid || page.pageprops?.disambiguation !== undefined) return null
    return { title: page.title, mainImage: fileKey(page.pageimage || '') }
  }

  const exact = await read(topic)
  if (exact) return exact

  const { search = [] } = await askWikipedia(language, {
    list: 'search',
    srsearch: `${topic} ${subject}`.trim(),
    srlimit: '1'
  }, fetchFn)
  return search[0] ? read(search[0].title) : null
}

const toCandidate = (page, article) => {
  const info = page.imageinfo?.[0]
  if (!info || info.badfile) return null

  const name = fileKey(page.title)
  const meta = info.extmetadata || {}
  const description = toText(meta.ImageDescription?.value).slice(0, 200)
  const categories = toText(meta.Categories?.value)

  if (!IMAGE_TYPES.has(info.mime)) return null
  // Gli SVG si ingrandiscono senza perdere qualita: la misura non conta
  if (info.mime !== 'image/svg+xml' && Math.min(info.width || 0, info.height || 0) < MIN_SIDE) return null
  if (SERVICE_FILES.test(name)) return null
  if (UNSUITABLE.test(`${name} ${description} ${categories}`)) return null
  // Solo Commons: i file caricati sulla singola Wikipedia possono non essere liberi
  if (!isOn(info.thumburl, 'upload.wikimedia.org') || !isOn(info.descriptionurl, 'commons.wikimedia.org')) return null

  return {
    name,
    description,
    article: article.title,
    isMain: name === article.mainImage,
    url: info.thumburl,
    pageUrl: info.descriptionurl,
    author: toText(meta.Artist?.value).slice(0, 80),
    license: toText(meta.LicenseShortName?.value).slice(0, 40)
  }
}

/** Tutte le immagini utilizzabili di una voce, quella principale per prima */
export const getArticleImages = async ({ topic, subject = '', language = 'it', fetchFn = nodeFetch }) => {
  const key = `${language}|${topic}|${subject}`.toLowerCase()
  const cached = cache.get(key)
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.images

  const article = await findArticle(language, topic, subject, fetchFn)
  let images = []

  if (article) {
    const { pages = [] } = await askWikipedia(language, {
      titles: article.title,
      generator: 'images',
      gimlimit: '50',
      prop: 'imageinfo',
      iiprop: 'url|size|mime|extmetadata|badfile',
      iiurlwidth: '960', // una delle misure standard di Wikimedia
      iiextmetadatalanguage: language,
      iiextmetadatafilter: 'ImageDescription|Artist|LicenseShortName|Categories'
    }, fetchFn)
    images = pages.map((page) => toCandidate(page, article)).filter(Boolean)
    images.sort((a, b) => b.isMain - a.isMain)
  }

  if (cache.size >= CACHE_ITEMS) cache.delete(cache.keys().next().value)
  cache.set(key, { at: Date.now(), images })
  return images
}

/**
 * Cerca le immagini per una spiegazione.
 * @param {string[]} topics - voci di Wikipedia proposte dall'AI
 * @param {(candidates) => Promise<Array<{number, caption}>>} choose - scelta dell'AI tra i file trovati
 * @returns {Promise<Array<{url, caption, credit, pageUrl}>>}
 */
export const findRealImages = async ({ topics, subject = '', choose, fetchFn = nodeFetch }) => {
  const results = await Promise.allSettled(
    topics.map((topic) => getArticleImages({ topic, subject, fetchFn }))
  )
  results.forEach((result) => {
    if (result.status === 'rejected') console.error('Errore ricerca su Wikipedia:', result.reason?.message)
  })

  // Un posto a testa per ogni voce, cosi la prima non esclude le altre
  const lists = results.map((result) => (result.status === 'fulfilled' ? result.value : []))
  const candidates = []
  const seen = new Set()
  for (let i = 0; candidates.length < MAX_CANDIDATES && lists.some((list) => i < list.length); i += 1) {
    lists.forEach((list) => {
      const item = list[i]
      if (item && !seen.has(item.url) && candidates.length < MAX_CANDIDATES) {
        seen.add(item.url)
        candidates.push(item)
      }
    })
  }
  if (!candidates.length) return []

  const chosen = await choose(candidates)
  const used = new Set()

  return (Array.isArray(chosen) ? chosen : []).flatMap(({ number, caption }) => {
    const item = candidates[Number(number) - 1]
    if (!item || used.has(item.url)) return []
    used.add(item.url)
    return [{
      url: item.url,
      caption: toText(caption).slice(0, 120) || item.article,
      credit: [item.author, item.license, 'Wikimedia Commons'].filter(Boolean).join(' · '),
      pageUrl: item.pageUrl
    }]
  }).slice(0, MAX_IMAGES)
}
