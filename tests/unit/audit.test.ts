import { describe, it, expect } from 'vitest';
import { auditEntry } from '../../functions/src/audit';

describe('auditoria no servidor', () => {
  it('regista criação, alteração e eliminação com autor e campos', () => {
    expect(auditEntry('mps', 'm1', undefined, { name: 'A', _by: 'u1' })).toEqual({ coll: 'mps', docId: 'm1', op: 'create', by: 'u1', keys: ['name'] });
    expect(auditEntry('mps', 'm1', { name: 'A', fase: 1, _by: 'u1' }, { name: 'A', fase: 2, _by: 'u2' })).toEqual({ coll: 'mps', docId: 'm1', op: 'update', by: 'u2', keys: ['fase'] });
    expect(auditEntry('mps', 'm1', { name: 'A', _by: 'u2' }, undefined)?.op).toBe('delete');
  });
  it('ignora o próprio audit, o log e mudanças só de carimbos ou login', () => {
    expect(auditEntry('audit', 'x', undefined, { a: 1 })).toBeNull();
    expect(auditEntry('log', 'x', undefined, { a: 1 })).toBeNull();
    expect(auditEntry('users', 'u', { role: 'viewer', lastLogin: 1 }, { role: 'viewer', lastLogin: 2 })).toBeNull();
    expect(auditEntry('users', 'u', { role: 'viewer' }, { role: 'editor' })?.keys).toEqual(['role']);
  });
});
