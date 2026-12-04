/* Auditoria do lado do servidor: cada escrita na base `pim` fica registada em `audit`, coleção que o cliente não escreve.
   Guarda quem (uid do _by ou do próprio utilizador), o quê (coleção, id, operação, campos mudados) e quando (hora do servidor).
   Não guarda valores, para não duplicar dados pessoais nem documentos grandes. */
export type Op = 'create' | 'update' | 'delete';
export interface AuditEntry { coll: string; docId: string; op: Op; by: string | null; keys: string[] }

/** Coleções que não se auditam: a própria auditoria e o histórico funcional (que já é só de criar). */
export const SKIP = new Set(['audit', 'log']);
const META = new Set(['_by', '_at', 'claimsAt', 'lastLogin']);

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function auditEntry(coll: string, docId: string, before: Record<string, unknown> | undefined, after: Record<string, unknown> | undefined): AuditEntry | null {
  if (SKIP.has(coll) || (!before && !after)) return null;
  const op: Op = !before ? 'create' : !after ? 'delete' : 'update';
  const keys = [...new Set([...Object.keys(before || {}), ...Object.keys(after || {})])]
    .filter(k => !META.has(k) && !same(before?.[k], after?.[k])).sort().slice(0, 100);
  if (op === 'update' && !keys.length) return null; // só mudou hora de login, claims ou carimbos
  const by = (after?._by ?? before?._by ?? null) as string | null;
  return { coll, docId, op, by: typeof by === 'string' ? by : null, keys };
}
