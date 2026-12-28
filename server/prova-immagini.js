/**
 * Mostra le immagini che l'app trova su Wikipedia per una voce, senza usare l'AI.
 * Uso: npm run prova:immagini -- "Fotosintesi clorofilliana"
 */
import { getArticleImages } from './wikimedia-images.js'

const topic = process.argv.slice(2).join(' ') || 'Fotosintesi clorofilliana'

try {
  const images = await getArticleImages({ topic })
  console.log(`"${topic}": ${images.length} immagini utilizzabili\n`)
  images.forEach((image, index) => {
    console.log(`${index + 1}. ${image.name}${image.isMain ? '  [principale]' : ''}`)
    console.log(`   ${image.description || '(senza descrizione)'}`)
    console.log(`   ${image.url}`)
    console.log(`   ${[image.author, image.license].filter(Boolean).join(' · ')}\n`)
  })
} catch (error) {
  console.error('Ricerca non riuscita:', error.message)
  process.exitCode = 1
}
