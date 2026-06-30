const markdownpdf = require('markdown-pdf')
const fs = require('fs')
const path = require('path')

const files = [
  { input: 'docs/reponse-ao-greenpeace-2027.md', output: 'docs/MS_Conseils_AO_Greenpeace_2027.pdf' },
  { input: 'docs/AMI_MdM_PAP_2027_MS_Conseils.md', output: 'docs/MS_Conseils_AMI_MdM_PAP_2027.pdf' },
]

const cssPath = path.join(__dirname, 'pdf-style.css')

const options = {
  cssPath: fs.existsSync(cssPath) ? cssPath : undefined,
  paperFormat: 'A4',
  paperBorder: '2cm',
  remarkable: { html: true }
}

let done = 0
files.forEach(({ input, output }) => {
  markdownpdf(options)
    .from(input)
    .to(output, () => {
      console.log(`✅ ${output}`)
      done++
      if (done === files.length) console.log('\nTous les PDF sont prêts !')
    })
})
