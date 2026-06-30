const fs = require('fs')
const PDFParser = require('pdf2json')

const pdfPath = 'C:\\Users\\moros\\Downloads\\Extrait KBIS - MS conseils (1).pdf'

const p = new PDFParser()

p.on('pdfParser_dataReady', data => {
  let fullText = ''
  data.Pages.forEach((pg, i) => {
    const pageText = pg.Texts.map(t => {
      try {
        return t.R.map(r => decodeURIComponent(r.T)).join('')
      } catch {
        return t.R.map(r => r.T).join('')
      }
    }).join(' ')
    fullText += pageText + '\n'
  })
  fs.writeFileSync('kbis-ms-conseils.txt', fullText, 'utf8')
  console.log(`OK: ${data.Pages.length} pages, ${fullText.length} chars`)
})

p.on('pdfParser_dataError', err => console.error(err.parserError))
p.loadPDF(pdfPath)

