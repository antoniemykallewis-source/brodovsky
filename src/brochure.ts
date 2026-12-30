import { jsPDF } from 'jspdf'
import { company, demoListings, priceLabel, unitPrice, type Listing } from './content'

async function cover(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 1064
  canvas.height = 460
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height)
  const w = image.width * scale,
    h = image.height * scale
  canvas.getContext('2d')!.drawImage(image, (1064 - w) / 2, (460 - h) / 2, w, h)
  return canvas.toDataURL('image/jpeg', 0.93)
}

async function embed(doc: jsPDF, family: string, bold = false) {
  const file = 'Brodovsky' + family + '-' + (bold ? 'Bold' : 'Regular') + '.ttf'
  const response = await fetch('./print/' + file)
  if (!response.ok) throw Error('Print font unavailable')
  const bytes = new Uint8Array(await response.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
  doc.addFileToVFS(file, btoa(binary))
  doc.addFont(file, family, bold ? 'bold' : 'normal')
}

export async function brochure(item: Listing) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter', compress: true, putOnlyUsedFonts: true })
  const [photo] = await Promise.all([
    cover(item.photo),
    embed(doc, 'Text'),
    embed(doc, 'Text', true),
    embed(doc, 'Display'),
  ])
  doc.setProperties({ title: item.name + ' | Brodovsky CRE' })
  const label = (text: string, x: number, y: number) =>
    doc.setTextColor('#625e55').setFont('Text', 'bold').setFontSize(9).text(text.toUpperCase(), x, y)
  doc.setTextColor('#171d19').setFont('Text', 'bold').setFontSize(14).text('BRODOVSKY', 40, 44)
  label('Commercial Real Estate', 143, 44)
  doc
    .setFontSize(10)
    .setTextColor('#b3271e')
    .text(demoListings ? 'FICTIONAL LISTING  /  SAMPLE ONLY' : item.deal.toUpperCase(), 572, 44, {
      align: 'right',
    })
  doc.addImage(photo, 'JPEG', 40, 68, 532, 230)
  label(item.deal + '    /    ' + (item.address || item.city + ', CA'), 40, 327)
  doc
    .setTextColor('#171d19')
    .setFont('Display', 'normal')
    .setFontSize(35)
    .text(item.name, 40, 367, { maxWidth: 532 })
  doc.setDrawColor('#ccc8bf').line(40, 390, 572, 390)
  ;[priceLabel(item), unitPrice(item), item.size, item.type].forEach((value, i) => {
    const x = [40, 200, 354, 466][i]
    label(
      [item.deal === 'For Lease' ? 'Monthly rent' : 'Asking price', 'Unit price', 'Size', 'Type'][i],
      x,
      413,
    )
    doc.setTextColor('#171d19').setFont('Text', 'bold').setFontSize(15).text(value, x, 435)
  })
  doc.line(40, 457, 572, 457)
  doc
    .setFont('Text', 'normal')
    .setFontSize(12)
    .text(item.description, 40, 484, { maxWidth: 523, lineHeightFactor: 1.4 })
  label('Before you tour', 40, 568)
  item.questions.forEach((q, i) => {
    doc
      .setFont('Text', 'normal')
      .setFontSize(12)
      .setTextColor('#171d19')
      .text(i + 1 + '.    ' + q, 40, 593 + i * 23)
  })
  doc.setFillColor('#19201c').rect(0, 678, 612, 114, 'F')
  doc.setFont('Text', 'bold').setFontSize(13).setTextColor('#ffffff').text('Mike Brodovsky', 40, 711)
  doc
    .setFont('Text', 'normal')
    .setFontSize(11)
    .text(
      company.phone + '     /     ' + company.email + '     /     CA DRE #' + company.license,
      40,
      735,
    )
  doc
    .setFontSize(9)
    .text(
      demoListings
        ? 'Illustrative photos and fictional property details. Contact the broker about comparable spaces.'
        : company.address,
      40,
      761,
    )
  doc
    .setFont('Text', 'bold')
    .setFontSize(11)
    .textWithLink('View online', 503, 711, { url: location.href.split('#')[0] })
  doc.link(40, 723, 89, 16, { url: company.call })
  doc.link(145, 723, 138, 16, { url: 'mailto:' + company.email })
  doc.save(item.id + '.pdf')
}
