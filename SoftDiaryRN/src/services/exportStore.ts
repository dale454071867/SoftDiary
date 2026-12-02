import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { DiaryEntry, displayTitle } from '../models/types';
import { formatLongDate, formatTimeOfDay } from '../utils/dateFormat';
import { wordCount } from '../utils/textHelpers';

export type ExportFormat = 'txt' | 'markdown';

function toTxt(entries: DiaryEntry[]): string {
  if (!entries.length) return 'No pages yet.\n';
  return entries
    .map((e) => {
      const when = `${formatLongDate(e.date)} · ${formatTimeOfDay(e.date)}`;
      return `# ${displayTitle(e)}\n${when}\nMood: ${e.mood}\nTags: ${e.tags.join(', ') || '—'}\n\n${e.content}\n`;
    })
    .join('\n---\n\n');
}

function toMarkdown(entries: DiaryEntry[]): string {
  if (!entries.length) return '_No pages yet._\n';
  return entries
    .map((e) => {
      const when = `${formatLongDate(e.date)} · ${formatTimeOfDay(e.date)}`;
      const tags = e.tags.length ? e.tags.map((t) => `\`${t}\``).join(' ') : '_none_';
      return `## ${displayTitle(e)}\n\n*${when}* · mood \`${e.mood}\` · ${tags}\n\n${e.content || '_empty_'}\n`;
    })
    .join('\n---\n\n');
}

export function buildExportBody(entries: DiaryEntry[], format: ExportFormat): string {
  return format === 'markdown' ? toMarkdown(entries) : toTxt(entries);
}

export function exportSummary(entries: DiaryEntry[]): string {
  const words = entries.reduce((n, e) => n + wordCount(e.content), 0);
  return `${entries.length} pages · ${words} words`;
}

export async function shareExport(
  entries: DiaryEntry[],
  format: ExportFormat
): Promise<{ ok: boolean; note: string }> {
  try {
    const body = buildExportBody(entries, format);
    const ext = format === 'markdown' ? 'md' : 'txt';
    const mime = format === 'markdown' ? 'text/markdown' : 'text/plain';
    const path = `${FileSystem.cacheDirectory}SoftDiary_Export.${ext}`;
    await FileSystem.writeAsStringAsync(path, body);
    if (!(await Sharing.isAvailableAsync())) {
      return { ok: false, note: 'Sharing is not available on this device.' };
    }
    await Sharing.shareAsync(path, { mimeType: mime, dialogTitle: 'Export SoftDiary' });
    return { ok: true, note: `Ready: ${exportSummary(entries)}` };
  } catch {
    return { ok: false, note: 'Export failed. Please try again.' };
  }
}
