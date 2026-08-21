/** The analyst returns markdown bullets. This turns them into a structure the
 *  template renders — no innerHTML, so nothing the model writes can become
 *  markup.
 *
 *  Behaviour is a faithful port of the debug UI: when any line is a bullet the
 *  whole block renders as one list. Inline `**bold**` and `` `code` `` only.
 */
export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; text: string }
  | { kind: 'code'; text: string };

export type Block =
  | { kind: 'list'; items: Inline[][] }
  | { kind: 'para'; parts: Inline[] };

const BULLET = /^([-*•]|\d+\.)\s+/;

export function parseProse(text: string | null | undefined): Block[] {
  if (!text || !text.trim()) return [];

  const lines = text.trim().split('\n').map((line) => line.trim()).filter(Boolean);
  const bullets = lines.filter((line) => BULLET.test(line));

  if (bullets.length) {
    return [{ kind: 'list', items: bullets.map((line) => inline(line.replace(BULLET, ''))) }];
  }
  return lines.map((line) => ({ kind: 'para', parts: inline(line) }) as Block);
}

/** Split a line into plain / bold / code runs. */
export function inline(text: string): Inline[] {
  const parts: Inline[] = [];
  const pattern = /\*\*(.+?)\*\*|`(.+?)`/g;
  let cursor = 0;

  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match.index > cursor) parts.push({ kind: 'text', text: text.slice(cursor, match.index) });
    if (match[1] !== undefined) parts.push({ kind: 'strong', text: match[1] });
    else parts.push({ kind: 'code', text: match[2] });
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) parts.push({ kind: 'text', text: text.slice(cursor) });
  return parts;
}
