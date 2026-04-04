/**
 * 词级 diff：基于 diff 库，将两行文本按「词」对比，得到旧行/新行各自的 same | removed | added 片段
 */
import { diffWords as diffWordsLib } from 'diff'

export type WordSegmentOld = { type: 'same' | 'removed'; text: string }
export type WordSegmentNew = { type: 'same' | 'added'; text: string }

export function diffWords(
  oldLine: string,
  newLine: string
): { oldSegments: WordSegmentOld[]; newSegments: WordSegmentNew[] } {
  const changes = diffWordsLib(oldLine, newLine)
  const oldSegments: WordSegmentOld[] = []
  const newSegments: WordSegmentNew[] = []

  for (const change of changes) {
    const text = change.value
    if (!text) continue
    if (change.removed) {
      oldSegments.push({ type: 'removed', text })
    } else if (change.added) {
      newSegments.push({ type: 'added', text })
    } else {
      oldSegments.push({ type: 'same', text })
      newSegments.push({ type: 'same', text })
    }
  }

  return { oldSegments, newSegments }
}
