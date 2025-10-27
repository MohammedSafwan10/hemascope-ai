import type { AnalysisSummary, DiseaseFinding } from '../types/analysis'

function formatFinding(finding: DiseaseFinding): string {
  const lines = [
    `- ${finding.disease}: ${finding.detected ? 'Detected' : 'Not detected'}`,
    `  Confidence: ${(finding.confidence * 100).toFixed(0)}% | Severity: ${finding.severity}`,
    `  Notes: ${finding.notes}`,
  ]

  if (typeof finding.cellCount === 'number') {
    lines.push(`  Estimated cell count: ${finding.cellCount}`)
  }

  if (finding.highlightedRegions && finding.highlightedRegions.length > 0) {
    lines.push(`  Highlighted regions: ${finding.highlightedRegions.join(', ')}`)
  }

  return lines.join('\n')
}

export function buildTextReport(summary: AnalysisSummary): string {
  const header = `HemaScope AI Hematology Report\nGenerated: ${new Date().toLocaleString()}`

  const patient = `\nPatient\n-------\nName: ${summary.patient.name || 'N/A'}\nAge: ${summary.patient.age || 'N/A'}\nGender: ${summary.patient.gender || 'N/A'}\nPatient ID: ${summary.patient.patientId || 'N/A'}\nReferring Doctor: ${summary.patient.referringDoctor || 'N/A'}\nSample Type: ${summary.patient.sampleType}\nCollected At: ${summary.patient.collectedAt}`

  const bloodGroup = `\nBlood Group Assessment\n----------------------\nGroup: ${summary.bloodGroup.bloodGroup}\nConfidence: ${(summary.bloodGroup.confidence * 100).toFixed(0)}%\nObservations:\n${summary.bloodGroup.reagentObservations
    .map((item) => `- ${item.reagent}: ${item.observation}`)
    .join('\n')}`

  const disease = `\nDisease Findings\n----------------\n${summary.diseaseFindings
    .map((finding) => formatFinding(finding))
    .join('\n')}`

  const quantitative = `\nQuantitative Summary\n--------------------\nTotal Cells Analysed: ${summary.quantitative.totalCells}\nHealthy Cells: ${summary.quantitative.healthyCells}\nInfected Cells: ${summary.quantitative.infectedCells}\nInfection Percentage: ${summary.quantitative.infectionPercentage.toFixed(1)}%\nCounts by Type:\n${summary.quantitative.cellsByType
    .map((item) => `- ${item.label}: ${item.count}`)
    .join('\n')}`

  const recommendations = `\nRecommendations\n---------------\n${summary.recommendations
    .map((item, index) => `${index + 1}. ${item}`)
    .join('\n')}`

  const eligibility = `\nDonation Eligibility\n--------------------\n${summary.eligibility}\n\nQuality Flags:\n${summary.qualityFlags.map((flag) => `- ${flag}`).join('\n')}`

  const disclaimers = `\nDisclaimers\n-----------\n${summary.disclaimers.map((flag) => `- ${flag}`).join('\n')}`

  const summaryText = `\nClinical Summary\n----------------\n${summary.summaryText}`

  return [
    header,
    patient,
    summaryText,
    bloodGroup,
    disease,
    quantitative,
    eligibility,
    recommendations,
    disclaimers,
  ].join('\n')
}

export async function buildPdfReport(summary: AnalysisSummary): Promise<Blob> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })

  const marginX = 56
  const marginY = 60
  const lineHeight = 18

  const addTitle = (title: string, y: number) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text(title, marginX, y)
    return y + lineHeight
  }

  const addParagraph = (text: string, y: number, options: { bold?: boolean } = {}) => {
    doc.setFont('helvetica', options.bold ? 'bold' : 'normal')
    doc.setFontSize(11)
    const width = doc.internal.pageSize.getWidth() - marginX * 2
    const lines = doc.splitTextToSize(text, width)
    doc.text(lines, marginX, y)
    return y + lines.length * lineHeight
  }

  let cursorY = marginY
  doc.setTextColor('#0f172a')
  cursorY = addTitle('HemaScope AI Hematology Report', cursorY)
  cursorY = addParagraph(`Generated: ${new Date().toLocaleString()}`, cursorY)

  cursorY += lineHeight / 2
  cursorY = addTitle('Patient', cursorY)
  cursorY = addParagraph(
    `Name: ${summary.patient.name || 'N/A'}\nAge: ${summary.patient.age || 'N/A'}\nGender: ${summary.patient.gender || 'N/A'}\nPatient ID: ${summary.patient.patientId || 'N/A'}\nReferring Doctor: ${summary.patient.referringDoctor || 'N/A'}\nSample Type: ${summary.patient.sampleType}\nCollected At: ${summary.patient.collectedAt}`,
    cursorY,
  )

  cursorY += lineHeight / 2
  cursorY = addTitle('Clinical Summary', cursorY)
  cursorY = addParagraph(summary.summaryText, cursorY)

  cursorY += lineHeight / 2
  cursorY = addTitle('Blood Group Assessment', cursorY)
  cursorY = addParagraph(
    `Group: ${summary.bloodGroup.bloodGroup}\nConfidence: ${(summary.bloodGroup.confidence * 100).toFixed(0)}%`,
    cursorY,
  )
  cursorY = addParagraph(
    summary.bloodGroup.reagentObservations.map((item) => `${item.reagent}: ${item.observation}`).join('\n'),
    cursorY,
  )

  cursorY += lineHeight / 2
  cursorY = addTitle('Disease Findings', cursorY)
  summary.diseaseFindings.forEach((finding) => {
    cursorY = addParagraph(`${finding.disease} — ${finding.detected ? 'Detected' : 'Not detected'}`, cursorY, {
      bold: true,
    })
    cursorY = addParagraph(
      `Confidence ${(finding.confidence * 100).toFixed(0)}% • Severity ${finding.severity}`,
      cursorY,
    )
    cursorY = addParagraph(finding.notes, cursorY)
    if (typeof finding.cellCount === 'number') {
      cursorY = addParagraph(`Estimated cell count: ${finding.cellCount}`, cursorY)
    }
    if (finding.highlightedRegions && finding.highlightedRegions.length > 0) {
      cursorY = addParagraph(`Highlighted regions: ${finding.highlightedRegions.join(', ')}`, cursorY)
    }
    cursorY += lineHeight / 2
    if (cursorY > doc.internal.pageSize.getHeight() - marginY) {
      doc.addPage()
      cursorY = marginY
    }
  })

  cursorY = addTitle('Quantitative Summary', cursorY)
  cursorY = addParagraph(
    `Total Cells Analysed: ${summary.quantitative.totalCells}\nHealthy Cells: ${summary.quantitative.healthyCells}\nInfected Cells: ${summary.quantitative.infectedCells}\nInfection Percentage: ${summary.quantitative.infectionPercentage.toFixed(1)}%`,
    cursorY,
  )
  cursorY = addParagraph(
    summary.quantitative.cellsByType.map((item) => `${item.label}: ${item.count}`).join('\n'),
    cursorY,
  )

  cursorY += lineHeight / 2
  cursorY = addTitle('Donation Eligibility', cursorY)
  cursorY = addParagraph(summary.eligibility, cursorY)
  cursorY = addParagraph(
    summary.qualityFlags.map((flag) => `• ${flag}`).join('\n') || 'No quality issues reported.',
    cursorY,
  )

  cursorY += lineHeight / 2
  cursorY = addTitle('Recommendations', cursorY)
  cursorY = addParagraph(
    summary.recommendations.map((item, index) => `${index + 1}. ${item}`).join('\n'),
    cursorY,
  )

  cursorY += lineHeight / 2
  cursorY = addTitle('Disclaimers', cursorY)
  cursorY = addParagraph(
    summary.disclaimers.map((item) => `• ${item}`).join('\n') || 'None provided.',
    cursorY,
  )

  const blob = doc.output('blob')
  return blob
}
