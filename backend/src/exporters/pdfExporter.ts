import { Writable } from 'stream';
import PDFDocument from 'pdfkit';
import { ExportMeta, ExportTeamRow } from './types';

/**
 * Render rows into a paginated PDF. To keep large exports readable we cap the
 * PDF to a sensible number of teams (use CSV/Excel/JSON for full dumps).
 */
export async function exportPdf(
  rows: AsyncIterable<ExportTeamRow>,
  out: Writable,
  meta: ExportMeta,
  maxRows = 500,
): Promise<void> {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  doc.pipe(out);

  doc.fontSize(20).text('My Dream Team — Generated Teams', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(11).fillColor('#555');
  doc.text(`Match: ${meta.matchName}`);
  doc.text(`Job: ${meta.jobId}`);
  doc.text(`Generated: ${meta.generatedAt}`);
  doc.text(`Total teams: ${meta.total}`);
  doc.moveDown();
  doc.fillColor('#000');

  let count = 0;
  for await (const row of rows) {
    if (count >= maxRows) break;
    if (count > 0 && count % 4 === 0) doc.addPage();

    doc.fontSize(13).fillColor('#1f6feb').text(`#${row.rank}  •  ${row.category}`);
    doc.fontSize(10).fillColor('#000');
    doc.text(`Captain: ${row.captain}   |   Vice-Captain: ${row.viceCaptain}`);
    doc.text(
      `Score: ${row.score}   Projected: ${row.projectedPoints}   Credits: ${row.credits}   Risk: ${row.riskScore}`,
    );
    doc.text(`Split: ${row.teamSplit}   Roles: ${row.roleSplit}`);
    doc.fillColor('#333').text(`Players: ${row.players.join(', ')}`);
    doc.moveDown(0.6);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor('#e0e0e0').stroke();
    doc.moveDown(0.4);
    doc.fillColor('#000');
    count += 1;
  }

  doc.end();
}
