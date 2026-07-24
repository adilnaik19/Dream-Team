import { Writable } from 'stream';
import { ExportMeta, ExportTeamRow } from './types';

/** Stream rows as a JSON document without buffering the whole array. */
export async function exportJson(
  rows: AsyncIterable<ExportTeamRow>,
  out: Writable,
  meta: ExportMeta,
): Promise<void> {
  out.write(`{"meta":${JSON.stringify(meta)},"teams":[`);
  let first = true;
  for await (const row of rows) {
    out.write((first ? '' : ',') + JSON.stringify(row));
    first = false;
  }
  out.write(']}');
}
