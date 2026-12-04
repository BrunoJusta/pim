/* UI do PIM, vinda do MVP (mvp/index.html) e ligada aos serviços reais:
   persistência (ctx.store), identidade (ctx.user, ctx.people), SAP (ctx.sap) e análise de FT (ctx.ai).
   A lógica pura do domínio vive em ../domain/catalog.js. */
import { BASE_KEYS, CAIXAS, CATEGORIAS, CAT_BY_TYPE, COLS, COPY_ROT, DEPS, DEV_DONE, DONE, DONE_PHASE, F, GRUPO_OF, G_STEP, LABEL_TYPES, LWF, M, MPS_FIELDS, MPS_GROUPS, MPS_WHO, PA_FIELDS, PA_GROUPS, PHASES, PROFILES, REQ_BY_TYPE, ROLHA, ROT, SAP_LISTS, STAGE_LABEL, STEPS, ST_COLOR, TYPE_SCHEMA, WF_COLS, WINE_DEPS, WINE_FIELDS, copyLabelFields, defOf, fieldStep, isLabelWf, mReq, mVal, needsFt, nextStep, phaseOf, reqKeysOf, sapApplies, sapOf, schemaOf, stageOf, stepFields, stepLabel, stepMissing, stepsOf, wfDone, wfFieldsMissing, wfPct, wfSkip, wfStatus, wfSync, wfTask, wineVal } from '../domain/catalog.js';

export function startApp(ctx) {
/* ---------- utils ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P = {
  bottle:'M10 2h4v4l1.5 2.5V20a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V8.5L10 6zM8.5 13h7', weight:'M6 8h12l2 13H4zM9.5 8a2.5 2.5 0 1 1 5 0', percent:'M19 5 5 19M7 5a2 2 0 1 0 0 4a2 2 0 1 0 0-4M17 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4', droplet:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', bubbles:'M8 13a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M15.5 8a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M10 3a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3M18 16a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3', zap:'M13 2 4 14h7l-1 8 9-12h-7z', tag:'M3 12V4h8l10 10-8 8zM7.5 7.5h.01', palette:'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8zM7.5 11h.01M10 7h.01M15 7.5h.01', stamp:'M9 3h6v4l-1 5h5v4H5v-4h5L9 7zM5 20h14', badge:'M12 3a6 6 0 1 0 0 12a6 6 0 1 0 0-12M9 14l-1.5 7L12 19l4.5 2L15 14', swap:'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4', clock:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2', recycle:'M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M20 12a8 8 0 0 1-14 5.3M6 21v-4h4', sheet:'M5 4h14v12l-4 4H5zM15 20v-4h4', grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', pallet:'M4 3h7v6H4zM13 3h7v6h-7zM4 9h16v5H4zM3 18h18M5 14v4M12 14v4M19 14v4', cork:'M8 3h8l-1 13H9zM9 16v5h6v-5M9.5 8h5', euro:'M18 6a7 7 0 1 0 0 12M4 10h10M4 14h10', translate:'M4 5h8M8 3v2M6 5c0 4 2 7 5 8M10 5c0 4-2 7-6 8M13 21l4-10 4 10M14.5 17h5', rotate:'M4 12a8 8 0 1 0 2.3-5.6M4 4v5h5', database:'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3', gauge:'M4 18a8 8 0 1 1 16 0M12 18l4-6', lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', cube:'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', route:'M6 19a2 2 0 1 0 0-4a2 2 0 1 0 0 4M18 9a2 2 0 1 0 0-4a2 2 0 1 0 0 4M8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6', brush:'M14 4l6 6-8 8H6v-6zM4 20h4', archive:'M3 4h18v4H3zM5 8v12h14V8M10 12h4', hand:'M4 13l4-4 3 3 3-3 6 6-6 6-3-3-3 3-4-4z', drop2:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 14a3 3 0 0 0 3 3',
  chev:'M6 9l6 6 6-6', arrow:'M5 12h14M13 6l6 6-6 6', arrowl:'M19 12H5M11 6l-6 6 6 6', plus:'M12 5v14M5 12h14', check:'M5 12l5 5 9-10', x:'M6 6l12 12M18 6 6 18', pencil:'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', save:'M5 3h11l3 3v15H5zM8 3v5h7M8 21v-7h8v7',
  copy:'M8 8h12v12H8zM4 16V4h12', link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', search:'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-3.5-3.5',
  sparkle:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', upload:'M12 16V4M7 9l5-5 5 5M5 20h14', file:'M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6', refresh:'M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5',
  kanban:'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z', table:'M4 5h16v14H4zM4 10h16M10 10v9', layers:'M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 18l10 5 10-5', alert:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5M12 16h.01',
  cal:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', building:'M4 21V5l8-3 8 3v16M9 21v-5h6v5', tree:'M9 3h6v6H9zM12 9v3M6 15v-3h12v3M4 15h4v6H4zM16 15h4v6h-4z',
  text:'M4 6h16M4 12h16M4 18h10', flask:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', ring:'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6', barcode:'M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14',
  qr:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z', ruler:'M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2', globe:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  truck:'M3 6h11v10H3zM14 9h4l3 3v4h-7M5 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0', shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  factory:'M3 21V10l6 4V10l6 4V6l6 4v11zM3 21h18', image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01', leaf:'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7', hash:'M5 9h14M5 15h14M10 4 8 20M16 4l-2 16', pulse:'M3 12h4l3-8 4 16 3-8h4', user:'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8M4 21c1-4 4-6 8-6s7 2 8 6', branch:'M6 3v12M6 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6M18 9a3 3 0 1 0 0-6a3 3 0 1 0 0 6M18 9c0 5-12 4-12 6'
};
const ic = (n, cls='ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]||P.text}"/></svg>`;
const fmtD = d => { if (!d) return 'Sem data'; try { return new Intl.DateTimeFormat('pt-PT', {day:'numeric', month:'short'}).format(new Date(d + 'T12:00:00')).replace('.', ''); } catch(e) { return esc(d); } };
const today = () => new Date().toISOString().slice(0,10);
const initials = n => String(n).split(' ').map(w => w[0]).join('').slice(0,2);
const wait = ms => new Promise(r => setTimeout(r, ms));

function profileOf(kind, k){ const ov = (state.fieldProfile || {})[kind + ':' + k]; if (ov) return ov; const f = defOf(kind, k); if (!f) return 'PDM'; if (f.who && PROFILES.includes(f.who)) return f.who; if (kind === 'pa') return f.src === 'SAP' ? 'Dados mestre' : 'PDM'; return MPS_WHO[f.g] || 'PDM'; }
const paHas = (a, k, d) => { const f = defOf('pa', k); if (!f) return true; if (f.src === 'SAP') { if (d && d.vals['sap:' + k] !== undefined) return !!d.vals['sap:' + k]; return !!sapVal(a, k); } if (d && d.vals[k] !== undefined) return !!d.vals[k]; return !!pimVal(a, k); };
const depsMissing = (a, k, d) => (DEPS['pa:' + k] || []).map(x => x.slice(3)).filter(x => !paHas(a, x, d)).map(x => defOf('pa', x).l);
function wineGaps(m){ if (!usedBy(m.id).length) return []; const ws = wineOf(m); if (!ws.length) return ['vinho na lista técnica']; return ['ingredientes','grau','castas','energia','acucares'].filter(k => !ws.some(w => wineVal(w, k))).map(k => defOf('mps', k).l.toLowerCase()); }
const wfDepsMissing = (m, t) => t.deps.flatMap(d => d === 'vinho' ? (wineGaps(m).length ? ['dados do vinho (' + wineGaps(m).join(', ') + ')'] : []) : (wfDone(m, d) ? [] : [d + ' · ' + wfTask(d).n]));
const wfDepsShort = (m, t) => { const ds = t.deps.filter(d => d === 'vinho' ? wineGaps(m).length : !wfDone(m, d)).map(d => d === 'vinho' ? 'dados do vinho' : d); return ds.length > 1 ? ds.slice(0, -1).join(', ') + ' e ' + ds[ds.length - 1] : ds.join(''); };
const wfState = (m, t) => wfDone(m, t.id) ? 'done' : wfDepsMissing(m, t).length ? 'blk' : 'todo';
let wfCollapsed = (() => { try { return localStorage.getItem('pim-wf-collapsed') === '1'; } catch (e) { return false; } })();
function wfStrip(m){
  return `<div class="wfstrip" id="wfb-${esc(m.id)}">${WF_COLS.map(([h, c]) => { const ts = c.map(wfTask).filter(t => !wfSkip(m, t)); const dn = ts.filter(t => wfDone(m, t.id)).length; const av = ts.filter(t => wfState(m, t) === 'todo').map(t => t.id);
    return `<button class="wfsc" type="button" data-act="wf-toggle" aria-controls="wfb-${esc(m.id)}"><span class="wfsh"><span>${h}</span><small class="tnum ${dn === ts.length ? 'ok' : ''}">${dn}/${ts.length}</small></span><span class="wfseg" aria-hidden="true">${ts.map(t => { const st = wfState(m, t); return `<i class="${st}" title="${esc(t.id + ' ' + t.n)}"></i>`; }).join('')}</span><span class="wfsa">${av.length ? 'Disponível: ' + esc(av.join(', ')) : dn === ts.length ? 'Concluída' : 'Bloqueada'}</span></button>`; }).join('')}</div>`;
}
function wfBoard(m, d){
  const firstTodo = (LWF.find(t => wfState(m, t) === 'todo' && !wfSkip(m, t) && !(t.fields.length && !(t.auto === 'wine' && wineOf(m)[0] && wineVal(wineOf(m)[0], 'grau')) && wfFieldsMissing(m, t).length)) || {}).id;
  const card = t => { const s = wfState(m, t); const miss = s === 'todo' ? (t.auto === 'wine' && wineOf(m)[0] && wineVal(wineOf(m)[0], 'grau') ? [] : wfFieldsMissing(m, t)) : []; const nf = t.fields.length; const filled = t.fields.filter(k => mVal(m, k)).length; const skip = wfSkip(m, t);
    return `<div class="wfc ${s} ${skip ? 'skip' : ''}" id="wfc-${esc(t.id.replace('.', '-'))}" tabindex="-1" style="${t.st && s === 'done' && !skip ? '--stc:' + ST_COLOR[t.id] : ''}"><div class="row" style="gap:6px"><span class="wfn">${esc(t.id)}</span><b>${esc(t.n)}</b></div><div class="row" style="gap:6px;flex-wrap:wrap"><span class="chip whoc">${esc(t.who)}</span>${nf ? `<span class="chip tnum">${filled}/${nf} campos</span>` : ''}${t.st ? `<span class="chip stc" title="Estado do material depois de concluída" style="--stc2:${ST_COLOR[t.id] || 'var(--line)'}"><i aria-hidden="true"></i>${esc(t.st.split(' · ')[1])}</span>` : ''}</div>
      ${skip ? '<span class="wfs">Não se aplica (sem aprovação do cliente)</span>' : s === 'done' ? `<span class="wfs ok">${ic('check')}Concluída ${m.wf && m.wf[t.id] ? fmtD(m.wf[t.id]) : ''}</span>` : s === 'blk' ? `<span class="wfs" title="${esc(wfDepsMissing(m, t).join(', '))}">Aguarda ${esc(wfDepsShort(m, t))}</span>` : miss.length ? `<span class="wfs">Falta: ${esc(miss.slice(0, 3).join(', '))}${miss.length > 3 ? ' e mais ' + (miss.length - 3) : ''}</span>${nf && !d ? `<button class="btn sm" type="button" data-act="open-task" data-kind="mps" data-id="${esc(m.id)}" data-k="wf:${esc(t.id)}" href="#mps-${esc(m.id)}">${ic('pencil')}Preencher</button>` : ''}` : `<button class="btn sm ${t.id === firstTodo ? 'primary' : ''}" type="button" data-act="wf-done" data-id="${esc(m.id)}" data-t="${esc(t.id)}" ${d ? 'disabled' : ''}>${ic('check')}Concluir</button>`}</div>`; };
  const cols = WF_COLS;
  return `<div class="wfb" id="wfb-${esc(m.id)}">${cols.map(([h, c]) => { const ts = c.map(wfTask).filter(t => !wfSkip(m, t)); const dn = ts.filter(t => wfDone(m, t.id)).length; return `<div class="wfcol"><h3 class="wfh"><span>${h}</span><small class="tnum ${dn === ts.length ? 'ok' : ''}">${dn}/${ts.length}</small></h3>${c.map(id => card(wfTask(id))).join('')}</div>`; }).join('')}</div>`;
}
function taskItems(onlyPa, onlyMps){
  const out = [];
  const pasL = onlyMps ? [] : onlyPa ? [onlyPa] : Object.values(state.pas);
  pasL.forEach(a => { const p = state.projects[a.project]; if (!p) return; const href = '#projeto-' + p.id + '-' + a.key.toLowerCase(); const ent = { kind: 'pa', id: a.id, name: a.name, sub: 'Produto ' + a.key + (a.sku ? ' · SKU ' + a.sku : ' · sem SKU'), p, href };
    const rq = PA_FIELDS.filter(f => f.src === 'SAP' && f.g === 'geral' && f.k !== 'status'); const miss = a.sku ? [] : rq.filter(f => !sapVal(a, f.k));
    rq.forEach(f => out.push({ id: 'pa:' + a.id + ':sap:' + f.k, fk: 'sap:' + f.k, ent, label: 'Requisito SAP: ' + f.l, profile: 'PDM', deps: [], done: !!a.sku || !!sapVal(a, f.k), fase: 'Pedido' }));
    out.push({ id: 'pa:' + a.id + ':sku', fk: 'sku', ent, label: 'Criar SKU em SAP e indicar o código no PIM', profile: 'Dados mestre', deps: a.sku ? [] : miss.map(f => f.l), done: !!a.sku, fase: 'Pedido' });
    PA_FIELDS.filter(f => f.req && f.src === 'PIM').forEach(f => { const dn = !!pimVal(a, f.k); out.push({ id: 'pa:' + a.id + ':' + f.k, fk: f.k, ent, label: f.l, profile: profileOf('pa', f.k), deps: dn ? [] : depsMissing(a, f.k), done: dn, fase: 'Desenvolvimento' }); }); });
  const mpsL = onlyMps ? [onlyMps] : onlyPa ? onlyPa.bom.map(b => state.mps[b.mps]).filter(Boolean) : Object.values(state.mps);
  mpsL.filter(m => m.isNew && (onlyPa || onlyMps || m.step < DONE)).forEach(m => { const us = usedBy(m.id); const p = us[0] && state.projects[us[0].project] || Object.values(state.projects).find(x => (x.loose || []).includes(m.id)); const ent = { kind: 'mps', id: m.id, name: mpsName(m), sub: m.type + ' · ' + (m.code || 'código por criar'), p, href: '#mps-' + m.id };
    if (isLabelWf(m)) { LWF.forEach(t => { if (wfSkip(m, t)) return; const dn = wfDone(m, t.id); const nf = t.fields.length; out.push({ id: 'mps:' + m.id + ':wf:' + t.id, fk: 'wf:' + t.id, ent, label: t.id + ' · ' + t.n + (nf ? ' (' + t.fields.filter(k => mVal(m, k)).length + '/' + nf + ' campos)' : ''), profile: t.who, fase: t.st ? 'Estado: ' + t.st.split(' · ')[1] : 'Fluxo de rotulagem', deps: dn ? [] : wfDepsMissing(m, t), done: dn }); }); return; }
    const closed = m.step >= DONE; const gate = k => { const st = fieldStep(m.type, k); return m.step < st ? ['fase ' + STEPS[st][1]] : []; };
    out.push({ id: 'mps:' + m.id + ':step1', fk: 'step', ent, label: 'Criar material em SAP', profile: 'Dados mestre', fase: STEPS[0][1], done: m.step >= 1, deps: m.step >= 1 ? [] : stepMissing(Object.assign({}, m, { step: 0 })) });
    if (needsFt(m)) out.push({ id: 'mps:' + m.id + ':ft', fk: 'ft', ent, label: 'Aprovar ficha técnica do fornecedor', profile: 'Qualidade', fase: STEPS[5][1], done: closed || m.ft.some(x => x.status === 'aprovada'), deps: m.step < 1 ? ['fase ' + STEPS[1][1]] : [] });
    out.push({ id: 'mps:' + m.id + ':aprov', fk: 'step', ent, label: 'Aprovar material', profile: 'PDM', fase: STEPS[DEV_DONE][1], done: closed, deps: m.step < DEV_DONE ? ['fase ' + STEPS[DEV_DONE][1]] : [] });
    reqKeysOf(m.type).forEach(k => { const dn = closed || !!m.sap || !!((m.sapDraft || {})[k] || m.pim[k]); out.push({ id: 'mps:' + m.id + ':sap:' + k, fk: 'sap:' + k, ent, label: 'Requisito SAP: ' + defOf('mps', k).l, profile: profileOf('mps', k), deps: [], done: dn, fase: STEPS[0][1] }); });
    MPS_FIELDS.filter(f => mReq(f, m.type) && (f.src === 'PIM' || (stageOf(m.type, f.k) !== 'P')) && !BASE_KEYS.includes(f.k) && sapApplies(f, m.type)).forEach(f => { const dn = closed || !!(f.src === 'SAP' ? sapOf(m, f.k) || (m.sapDraft || {})[f.k] : m.pim[f.k]); out.push({ id: 'mps:' + m.id + ':' + f.k, fk: f.src === 'SAP' ? 'sap:' + f.k : f.k, ent, label: f.l, profile: profileOf('mps', f.k), deps: dn ? [] : gate(f.k).concat(mpsDepsMissing(m, f.k)), done: dn, fase: STEPS[fieldStep(m.type, f.k)][1] }); }); });
  (state.adhoc || []).forEach(x => { if (onlyPa && !(x.kind === 'pa' && x.eid === onlyPa.id)) return; if (onlyMps && !(x.kind === 'mps' && x.eid === onlyMps.id)) return;
    const o = x.kind === 'pa' ? state.pas[x.eid] : state.mps[x.eid]; if (!o || (x.kind === 'pa' && !state.projects[o.project])) return;
    const ent = x.kind === 'pa' ? entPa(o) : entMps(o); const def = x.k ? defOf(x.kind, x.k) : null;
    out.push({ id: 'adhoc:' + x.id, fk: def ? (def.src === 'SAP' ? 'sap:' + x.k : x.k) : 'step', ent, label: 'Confirmar ' + (def ? def.l.charAt(0).toLowerCase() + def.l.slice(1) : 'dados'), note: x.note, profile: x.profile, deps: [], done: !!x.done, fase: 'Pedido de confirmação', adhoc: x }); });
  if (!onlyPa && !onlyMps) Object.values(state.drafts || {}).filter(dr => dr.form && dr.form.handoff).forEach(dr => { const n = (dr.form.items || []).length; out.push({ id: 'draft:' + dr.id, fk: 'draft', ent: { kind: 'draft', id: dr.id, name: dr.form.name || 'Pedido sem nome', sub: 'Pedido do Customer care · ' + n + (n === 1 ? ' produto' : ' produtos'), p: null, href: '#novo-projeto' }, label: 'Completar lista técnica', profile: 'PDM', deps: [], done: false, fase: 'Aguarda lista técnica' }); });
  return out;
}
const allTasks = () => taskItems().filter(t => !t.done);
const tState = t => t.done ? 'done' : t.deps.length ? 'blk' : 'todo';
function adhocForm(kind, eid){
  const key = kind + ':' + eid; const open = (ui.ahOpen || '') === key;
  if (!open) return `<div class="row" style="gap:10px"><span style="font-size:13px;color:var(--muted)">Precisas que alguém confirme um valor? Cria um pedido de confirmação para o perfil certo.</span><button class="btn sm" type="button" style="margin-left:auto" data-act="ah-open" data-v="${esc(key)}">${ic('plus')}Pedir confirmação</button></div>`;
  const o = kind === 'pa' ? state.pas[eid] : state.mps[eid];
  const defs = kind === 'pa' ? PA_FIELDS.filter(f => !['tipoProduto','skuCopia','status'].includes(f.k)) : MPS_FIELDS.filter(f => BASE_KEYS.includes(f.k) || !!stageOf(o.type, f.k));
  return `<section class="card stack ahf" aria-labelledby="ah-h"><div class="row"><h3 id="ah-h" style="display:flex;gap:8px;align-items:center">${ic('check')}Pedido de confirmação</h3><button class="btn sm" type="button" style="margin-left:auto" data-act="ah-open" data-v="">${ic('x')}Fechar</button></div>
   <div class="form"><div class="ff"><label for="ah-k">${ic('text')}Campo a confirmar <span class="req">*</span></label><select class="inp" id="ah-k"><option value="">Escolher…</option>${defs.map(f => `<option value="${esc(f.k)}">${esc(f.l)}</option>`).join('')}</select></div>
   <div class="ff"><label for="ah-p">${ic('user')}Perfil que confirma <span class="req">*</span></label><select class="inp" id="ah-p">${PROFILES.map(x => `<option>${esc(x)}</option>`).join('')}</select></div>
   <div class="ff"><label for="ah-o">${ic('user')}Owner</label><input class="inp" id="ah-o" list="peopleList" autocomplete="off" placeholder="Sem owner"></div>
   <div class="ff"><label for="ah-n">${ic('text')}Nota</label><input class="inp" id="ah-n" autocomplete="off" placeholder="ex.: confirmar o grau com a enologia…"></div></div>
   <div class="row"><button class="btn primary" type="button" style="margin-left:auto" data-act="ah-add" data-kind="${esc(kind)}" data-id="${esc(eid)}">${ic('plus')}Criar tarefa</button></div></section>`;
}
function paTasksPanel(a, mm){
  const all = mm ? taskItems(null, mm) : taskItems(a); const f = ui.ptF || ''; const area = ui.ptA || '';
  const list = all.filter(t => (!f || tState(t) === f) && (!area || t.profile === area)).sort((x, y) => ({ blk: 1, todo: 0, done: 2 }[tState(x)] - { blk: 1, todo: 0, done: 2 }[tState(y)]) || PROFILES.indexOf(x.profile) - PROFILES.indexOf(y.profile));
  const done = all.filter(t => t.done).length; const pct = all.length ? Math.round(done / all.length * 100) : 100;
  const areas = PROFILES.filter(pf => all.some(t => t.profile === pf));
  const prog = areas.map(pf => { const xs = all.filter(t => t.profile === pf); const dn = xs.filter(t => t.done).length; const bl = xs.filter(t => tState(t) === 'blk').length; const pc = Math.round(dn / xs.length * 100);
    return `<button type="button" class="prow ${area === pf ? 'on' : ''}" data-act="pt-area" data-v="${esc(pf)}" aria-pressed="${area === pf}"><span class="pa">${esc(pf)}</span><span class="pb"><i class="${pc === 100 ? 'done' : ''}" style="width:${pc}%"></i></span><span class="pn tnum">${dn} de ${xs.length}</span>${bl ? `<span class="chip warn" style="height:22px">${bl} bloq.</span>` : '<span style="width:58px"></span>'}</button>`; }).join('');
  const stChip = t => tState(t) === 'done' ? `<span class="chip ok">${ic('check')}Concluída</span>` : tState(t) === 'blk' ? `<span class="chip warn wrapc">${ic('alert')}Bloqueada · aguarda: ${esc(t.deps.join(', '))}</span>` : '<span class="chip">Por fazer</span>';
  const sel = `<select class="inp" id="ptF" data-ptf style="width:190px"><option value="">Todos os estados</option>${[['todo','Por fazer'],['blk','Bloqueadas'],['done','Concluídas']].map(([v, l]) => `<option value="${v}" ${f === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `<div style="${mm ? '' : 'padding:18px 20px'}" class="stack">
    <div class="tprog"><div class="row" style="gap:12px"><b style="font-size:15px">Progresso das tarefas</b><span style="margin-left:auto;font-size:13px;color:var(--muted)" class="tnum">${done} de ${all.length} concluídas · ${pct}%</span></div><div class="pb big"><i class="${pct === 100 ? 'done' : ''}" style="width:${pct}%"></i></div><div class="prows">${prog}</div></div>
    ${adhocForm(mm ? 'mps' : 'pa', mm ? mm.id : a.id)}
    <div class="row" style="gap:10px"><b>Tarefas</b>${area ? `<span class="chip acc">Área: ${esc(area)}</span><button class="btn sm" type="button" data-act="pt-area" data-v="${esc(area)}">${ic('x')}Todas as áreas</button>` : ''}<label style="margin-left:auto"><span class="sr">Estado</span>${sel}</label></div>
    ${list.length ? `<div class="tablebox"><table><thead><tr><th>Tarefa</th><th style="width:140px">Fase</th><th style="width:140px">Área</th>${mm ? '' : '<th>Produto ou material</th>'}<th style="width:180px">Owner</th><th style="width:260px">Estado</th><th style="width:170px"><span class="sr">Ações</span></th></tr></thead><tbody>${list.map(t => `<tr class="${tState(t) === 'blk' ? 'blk' : tState(t) === 'done' ? 'dn' : ''}"><td><b style="font-weight:600">${esc(t.label)}</b>${t.note ? `<span class="tnote">${esc(t.note)}</span>` : ''}</td><td>${esc(t.fase || '')}</td><td>${esc(t.profile)}</td>${mm ? '' : `<td>${esc(t.ent.name)}<span style="display:block;font-size:12px;color:var(--muted)">${esc(t.ent.sub)}</span></td>`}<td>${ownerInp(t)}</td><td>${stChip(t)}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap">${t.adhoc && !t.done ? `<button class="btn sm" type="button" data-act="adhoc-done" data-id="${esc(t.adhoc.id)}">${ic('check')}Confirmar</button>` : ''}<a class="btn sm" ${tAttr(t)}>Abrir</a></div></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">Sem tarefas com estes filtros.</p>'}</div>`;
}
const tAttr = t => t.ent.kind === 'draft' ? `href="#novo-projeto" data-act="draft-open" data-id="${esc(t.ent.id)}"` : `href="${esc(t.ent.href)}" data-act="open-task" data-kind="${esc(t.ent.kind)}" data-id="${esc(t.ent.id)}" data-k="${esc(t.fk)}"`;
const projTasks = p => allTasks().filter(t => t.ent.p && t.ent.p.id === p.id);
function projTasksCard(p){
  const ts = projTasks(p); if (!ts.length) return `<section class="card row" style="gap:10px;margin-top:16px">${ic('check')}<b>Sem tarefas em aberto neste pedido.</b></section>`;
  const byP = {}; ts.forEach(t => (byP[t.profile] = byP[t.profile] || []).push(t)); const open = ts.filter(t => !t.deps.length).length;
  return `<section class="card stack ptasks" style="margin-top:16px" aria-labelledby="h-ptk"><div class="row"><h2 id="h-ptk" style="display:flex;gap:8px;align-items:center">${ic('check')}Tarefas do pedido</h2><span class="chip" style="margin-left:auto">${open} por fazer</span>${ts.length - open ? `<span class="chip warn">${ts.length - open} bloqueadas</span>` : ''}<a class="btn sm" href="#tarefas-proj-${esc(p.id)}">Ver em Tarefas</a></div>
    ${(() => { const pfs = PROFILES.filter(pf => byP[pf]); const sel = (ui.ptSel || {})[p.id]; const cur = pfs.includes(sel) ? sel : null;
      return `<div class="ptpills" role="tablist" aria-label="Perfis">${pfs.map(pf => { const list = byP[pf]; const o = list.filter(t => !t.deps.length).length; const bl = list.length - o; return `<button type="button" role="tab" class="ptpill" aria-selected="${cur === pf}" data-act="pt-sel" data-p="${esc(p.id)}" data-v="${esc(pf)}"><b>${esc(pf)}</b><span class="tnum">${o}</span>${bl ? `<span class="tnum bl" title="Bloqueadas">${bl}</span>` : ''}</button>`; }).join('')}</div>
      ${cur ? `<div class="ptl" role="tabpanel" aria-label="Tarefas de ${esc(cur)}">${byP[cur].map(t => `<a class="ptr ${t.deps.length ? 'blk' : ''}" ${tAttr(t)}><span style="flex:1;min-width:0"><b>${esc(t.label)}</b><span>${esc(t.ent.name)} · ${esc(t.ent.sub)}</span></span>${t.deps.length ? `<span class="chip warn wrapc">${ic('alert')}Aguarda: ${esc(t.deps.join(', '))}</span>` : '<span class="chip">Por fazer</span>'}</a>`).join('')}</div>` : '<p style="margin:0;font-size:13px;color:var(--muted)">Escolhe um perfil para ver as tarefas.</p>'}`; })()}</section>`;
}
function vTarefas(entKind, entId){
  const all = allTasks(); const prof = ui.tProfile || ''; const stt = ui.tState || ''; const q = (ui.tQ || '').toLowerCase();
  let list = all.filter(t => (!entId || (entKind === 'proj' ? t.ent.p && t.ent.p.id === entId : t.ent.kind === entKind && t.ent.id === entId)) && (!prof || t.profile === prof) && (!stt || (stt === 'blk' ? t.deps.length : !t.deps.length)) && (!q || (t.label + ' ' + t.ent.name + ' ' + (t.ent.p ? t.ent.p.code : '')).toLowerCase().includes(q)) && (!ui.tOwner || (ui.tOwner === '__none' ? !ownerOf(t) : ownerOf(t) === ui.tOwner)));
  const ent = entId ? (entKind === 'pa' ? state.pas[entId] : entKind === 'proj' ? state.projects[entId] : state.mps[entId]) : null;
  const byP = {}; list.forEach(t => (byP[t.profile] = byP[t.profile] || []).push(t));
  const open = all.filter(t => !t.deps.length).length;
  const groups = PROFILES.filter(pf => byP[pf]).map(pf => `<section class="card stack" aria-labelledby="tp-${pf.replace(/\W/g,'')}"><div class="row"><h2 id="tp-${pf.replace(/\W/g,'')}" style="display:flex;gap:8px;align-items:center">${ic('user')}${esc(pf)}</h2><span class="chip" style="margin-left:auto">${byP[pf].filter(t => !t.deps.length).length} por fazer</span>${byP[pf].some(t => t.deps.length) ? `<span class="chip warn">${byP[pf].filter(t => t.deps.length).length} bloqueadas</span>` : ''}</div>
    <div class="tablebox"><table class="tt"><thead><tr><th>Tarefa</th><th style="width:130px">Fase</th><th>Produto ou material</th><th style="width:120px">Projeto</th><th style="width:180px">Owner</th><th style="width:220px">Estado</th><th style="width:170px"><span class="sr">Ações</span></th></tr></thead><tbody>${byP[pf].map(t => `<tr class="${t.deps.length ? 'blk' : ''}"><td><b style="font-weight:600">${esc(t.label)}</b>${t.note ? `<span class="tnote">${esc(t.note)}</span>` : ''}</td><td>${esc(t.fase || '')}</td><td>${esc(t.ent.name)}<span style="display:block;font-size:12px;color:var(--muted)">${esc(t.ent.sub)}</span></td><td style="white-space:nowrap">${t.ent.p ? esc(t.ent.p.code) : ''}</td><td>${ownerInp(t)}</td><td>${t.deps.length ? `<span class="chip warn">${ic('alert')}Bloqueada</span><span style="display:block;font-size:12px;color:var(--muted);margin-top:4px">Aguarda: ${esc(t.deps.join(', '))}</span>` : '<span class="chip">Por fazer</span>'}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap">${t.adhoc ? `<button class="btn sm" type="button" data-act="adhoc-done" data-id="${esc(t.adhoc.id)}">${ic('check')}Confirmar</button>` : ''}<a class="btn sm" ${tAttr(t)}>Abrir</a></div></td></tr>`).join('')}</tbody></table></div></section>`).join('');
  const sel = (id, k, opts, v) => `<select class="inp" id="${esc(id)}" data-tf="${esc(k)}">${opts.map(([val, lab]) => `<option value="${esc(val)}" ${v===val?'selected':''}>${lab}</option>`).join('')}</select>`;
  return `<div class="crumb">${ent ? `<a href="#tarefas">Tarefas</a> / ${esc(entKind === 'pa' ? ent.name : entKind === 'proj' ? ent.code + ' · ' + ent.name : mpsName(ent))}` : 'Tarefas'}</div><div class="head"><h1>Tarefas</h1><div class="row" style="gap:8px;margin-left:auto"><span class="chip">${open} por fazer</span><span class="chip warn">${all.length - open} bloqueadas</span><a class="btn" href="#perfis">${ic('user')}Perfis e campos</a></div></div>
  <p style="margin:-6px 0 14px;color:var(--muted);font-size:14px">Cada campo em falta é uma tarefa para o perfil responsável. Uma tarefa fica bloqueada enquanto faltarem os campos de que depende.</p>
  <div class="card row" style="gap:10px;margin-bottom:16px"><label class="search" style="max-width:none;flex:2 1 220px"><span class="sr">Pesquisar tarefas</span>${ic('search')}<input class="inp" type="search" data-tq placeholder="Campo, produto ou projeto…" value="${esc(ui.tQ || '')}" autocomplete="off"></label>
   <label style="flex:1 1 180px"><span class="sr">Perfil</span>${sel('tProf', 'tProfile', [['', 'Todos os perfis']].concat(PROFILES.map(x => [x, x])), prof)}</label>
   <label style="flex:1 1 160px"><span class="sr">Estado</span>${sel('tStt', 'tState', [['', 'Todos os estados'], ['todo', 'Por fazer'], ['blk', 'Bloqueadas']], stt)}</label>
   <label style="flex:1 1 160px"><span class="sr">Owner</span>${sel('tOwn', 'tOwner', [['', 'Todos os owners'], ['__none', 'Sem owner']].concat([...new Set(PEOPLE().concat(Object.values(state.owners || {})))].map(x => [x, x])), ui.tOwner || '')}</label>
   ${ent ? `<a class="btn" href="#tarefas">${ic('x')}Ver todas</a>` : ''}</div>
  ${(() => { const ns = (state.notifs || []).filter(x => !x.read && (!prof || x.to === prof)); return ns.length && !ent ? `<section class="card stack notifs" aria-labelledby="h-nt" style="margin-bottom:16px"><div class="row"><h2 id="h-nt" style="display:flex;gap:8px;align-items:center">${ic('alert')}Notificações</h2><span class="chip">${ns.length}</span></div><div class="list">${ns.map(x => `<div class="li"><div class="grow"><div class="sub">Para ${esc(x.to)} · ${fmtDT(x.at)}</div><b>${esc(x.title)}</b><div class="sub">${esc(x.text)}</div></div><button class="btn sm" type="button" data-act="notif-read" data-id="${esc(x.id)}">${ic('check')}Marcar como lida</button></div>`).join('')}</div></section>` : ''; })()}
  <div class="stack" id="tlist">${groups || '<p class="empty">Sem tarefas com estes filtros.</p>'}</div>`;
}
function vPerfis(){
  const prof = ui.pfFilter || '';
  const rows = [].concat(PA_FIELDS.filter(f => f.src === 'PIM' || f.g === 'geral').filter(f => !['tipoProduto','skuCopia','alteracoes','status'].includes(f.k)).map(f => ['pa', f]), MPS_FIELDS.filter(f => !['code','status','ref','descSug','alteracoes'].includes(f.k)).map(f => ['mps', f])).filter(([kind, f]) => !prof || profileOf(kind, f.k) === prof);
  const deps = (kind, k) => (DEPS[kind + ':' + k] || []).map(x => (kind === 'mps' && WINE_DEPS.includes(x) ? 'Vinho: ' : '') + defOf(x.slice(0, x.indexOf(':')), x.slice(x.indexOf(':') + 1)).l);
  const usedIn = (kind, k) => Object.entries(DEPS).filter(([, v]) => v.includes(kind + ':' + k)).map(([x]) => defOf(x.slice(0, x.indexOf(':')), x.slice(x.indexOf(':') + 1)).l);
  const counts = {}; [].concat(PA_FIELDS.map(f => ['pa', f]), MPS_FIELDS.map(f => ['mps', f])).forEach(([kind, f]) => { const pf = profileOf(kind, f.k); counts[pf] = (counts[pf] || 0) + 1; });
  return `<div class="crumb"><a href="#tarefas">Tarefas</a> / Perfis e campos</div><div class="head"><h1>Perfis e campos</h1></div>
  <p style="margin:-6px 0 14px;color:var(--muted);font-size:14px">Cada campo pertence a um perfil de utilizador, que recebe a tarefa quando o campo está em falta. Um perfil pode ter vários campos. Muda o perfil de um campo na lista.</p>
  <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="btn sm ${!prof ? 'primary' : ''}" type="button" data-act="pf-filter" data-v="">Todos</button>${PROFILES.map(pf => `<button class="btn sm ${prof === pf ? 'primary' : ''}" type="button" data-act="pf-filter" data-v="${esc(pf)}">${esc(pf)} <span class="tnum" style="opacity:.7">${counts[pf] || 0}</span></button>`).join('')}</div>
  <section class="card" style="padding:0"><div class="tablebox" style="border:0"><table><thead><tr><th>Campo</th><th style="width:110px">Onde</th><th style="width:210px">Perfil responsável</th><th>Depende de</th><th>Desbloqueia</th></tr></thead><tbody>${rows.map(([kind, f]) => `<tr><td><b style="font-weight:600">${esc(f.l)}</b>${f.req ? ' <span class="req">*</span>' : ''}${f.src === 'SAP' ? ' <span class="sapb">SAP</span>' : ''}</td><td>${kind === 'pa' ? 'Produto' : 'Material'}</td><td><label class="sr" for="pf-${esc(kind)}-${f.k}">Perfil de ${esc(f.l)}</label><select class="inp" id="pf-${esc(kind)}-${f.k}" data-fprof="${esc(kind)}:${f.k}" style="height:34px">${PROFILES.map(pf => `<option ${profileOf(kind, f.k) === pf ? 'selected' : ''}>${esc(pf)}</option>`).join('')}</select></td><td style="font-size:13px">${deps(kind, f.k).length ? esc(deps(kind, f.k).join(', ')) : '<span style="color:var(--muted)">Nenhum</span>'}</td><td style="font-size:13px">${usedIn(kind, f.k).length ? esc(usedIn(kind, f.k).join(', ')) : '<span style="color:var(--muted)">Nenhum</span>'}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function wineOf(m){ const ws = []; usedBy(m.id).forEach(a => a.bom.forEach(b => { const x = state.mps[b.mps]; if (x && x.type === 'Vinho' && !ws.includes(x)) ws.push(x); })); return ws; }
function mpsDepsMissing(m, k){ const deps = DEPS['mps:' + k]; if (!deps || !['Rótulo','Contrarrótulo'].includes(m.type) || !usedBy(m.id).length) return []; const ws = wineOf(m); if (!ws.length) return ['Vinho na lista técnica']; return deps.map(x => x.split(':')[1]).filter(kk => !ws.some(w => wineVal(w, kk))).map(kk => 'Vinho: ' + defOf('mps', kk).l); }


/* ---------- state ---------- */
const SAP_SKU = ctx.sap.skus, SAP_MAT = ctx.sap.materials;
const PEOPLE = () => ctx.people();
let state, ui = { view:'kanban', q:'', fType:'', fOrigin:'', tab:{}, draft:null, confirm:false, dupChoice:{}, form:{}, formErr:{}, skuCheck:null, copyCheck:{}, ai:{} };
const nextId = p => ctx.newId(p);
const save = () => ctx.store.save();
function mpsFromSap(code){
  const s = SAP_MAT[code]; const ex = Object.values(state.mps).find(m => m.code === code);
  if (ex) return ex.id;
  const id = nextId('m');
  const lbl = LABEL_TYPES.includes(s.type) && !s.isNew;
  state.mps[id] = { id, code, type: s.type, isNew: !!s.isNew, step: s.isNew ? 5 : DONE, sap: { code, descSap: s.descSap, hier: s.hier, tipoMat: s.type, unidade: s.type === 'Vinho' ? 'L' : 'UN', grupo: GRUPO_OF[s.type], status: s.status }, pim: { descSug: s.descSap, embalagem: s.type === 'Vinho' ? '' : 'Primária' }, ft: s.isNew ? [] : [{ v:1, name:'FT_' + code + '_v1.pdf', date:'2026-03-02', status:'aprovada' }] };
  if (lbl) { const m = state.mps[id]; const d = s.descSap;
    Object.assign(m.sap, { capMat: /37,5/.test(d) ? '37,5 cl' : /\b25\b/.test(d) ? '25 cl' : '75 cl', mercado: /INT/.test(d) ? 'Neutro' : 'Portugal', cliente: 'Sem cliente', selo: 'Sem selo', qr: 'Sim' });
    Object.assign(m.pim, { tipoRot: /AUT/.test(s.hier) ? 'Autocolante (AUT)' : 'Convencional (CONV)', embalagem: 'Primária', confAlim: 'Conforme', ftCliente: 'Não', acabamentos: 'Verniz mate · 4 cores', nCores: '4', ean: '5601012' + code.replace('-', '').slice(0, 6), cert: 'FSC', idiomas: 'Português e inglês', cartaCor: 'CC-' + code, enrolamento: 'Posição 4', bobine: '300 mm', espacamento: '3 mm', linhas: 'Linhas 2 e 3', papel: 'Wine White WS 80 g', largura: '90 mm', comprimento: '110 mm', peso: '1,8 g', fornecedor: 'Etirama', grauImp: 'Sim' }); }
  return id;
}
function linkSku(pa, sku){
  const r = SAP_SKU[sku]; pa.sku = sku; pa.sap = Object.assign({}, r.fields); pa.sapDraft = null;
  pa.bom = r.bom.map(([code, qty]) => ({ mps: mpsFromSap(code), qty }));
}
function seed(){
  state = { projects: {}, pas: {}, mps: {} };
  const proj = (code, name, origin, owner, due, created, kind) => { const id = nextId('p'); state.projects[id] = { id, kind: kind || 'Produto', code, name, origin, owner, due, created, pas: [], loose: [] }; return state.projects[id]; };
  const pa = (p, key, name, type, extra) => { const id = nextId('a'); state.pas[id] = Object.assign({ id, project: p.id, key, name, type, sku: null, sap: null, sapDraft: null, pim: {}, bom: [], copyOf: null }, extra||{}); state.pas[id].pim.tipoProduto = type === 'Produto novo' ? 'Novo' : 'Por cópia'; delete state.pas[id].type; p.pas.push(id); return state.pas[id]; };
  const p1 = proj('P-2026-0142','Gazela Rosé · América do Norte','NPD','Helena Matos','2026-12-12','2026-11-04');
  const a = pa(p1,'A','Gazela Rosé 75cl · EUA','Produto por cópia'); linkSku(a,'1204811');
  Object.assign(a.pim, { skuCopia:'1203345', alteracoes:'Contrarrótulo só em inglês com menções FDA e caixa para a América do Norte', mercado:'EUA', cliente:'Evaton Inc.', cotas:'40 mm · linha 3', legais:'6 de 8 validados', arteFinal:'WRK-48213 · v3', nutricional:'Recebida da enologia', gtin:'Por publicar' });
  const cr = state.mps[a.bom[0].mps]; cr.step = 6; Object.assign(cr.pim, { ref:'1500-8812', papel:'Wine White WS 80 g', tipoRot:'Autocolante (AUT)', largura:'90 mm', comprimento:'120 mm', peso:'1,9 g', acabamentos:'Verniz mate · 4 cores', mercado:'EUA · Evaton Inc.', grau:'12,5%', ano:'2025', ean:'5601012003451', idiomas:'Inglês', fornecedor:'Etirama', bobine:'300 mm', linhas:'Linhas 3 e 5' });
  cr.ft = [{ v:1, name:'FT_ETIRAMA_CR_GAZELA_USA_v1.pdf', date:'2026-11-06', status:'rejeitada', note:'Faltavam menções FDA' }, { v:2, name:'FT_ETIRAMA_CR_GAZELA_USA_v2.pdf', date:'2026-11-17', status:'revisao' }];
  const cx = state.mps[a.bom[1].mps]; cx.step = 3; Object.assign(cx.pim, { papel:'Cartão canelado B', fornecedor:'Smurfit Westrock', mercado:'EUA e Canadá' });
  const c = pa(p1,'C','Gazela Rosé 37,5cl · EUA','Produto por cópia'); linkSku(c,'1204820'); c.pim.mercado = 'EUA'; c.pim.cliente = 'Evaton Inc.'; c.pim.skuCopia = '1203350';
  state.mps[c.bom[0].mps].step = 3; state.mps[c.bom[1].mps].step = 2;
  const crCan = nextId('m'); state.mps[crCan] = { id: crCan, code: null, type:'Contrarrótulo', isNew: true, step: 1, sap: null, sapDraft: { descSap:'CR GAZELA VVR 75 CAN EN/FR', tipoMat:'Contrarrótulo', hier:'Rotulagem > CR > AUT', unidade:'UN', grupo:'R01 · Rotulagem' }, pim: Object.assign({}, cr.pim, { descSug:'CR GAZELA VV ROSE 75 CAN EN/FR', idiomas:'Inglês e francês', mercado:'Canadá · SAQ', ref: cr.code }), ft: [], copyOf: cr.id };
  const b = pa(p1,'B','Gazela Rosé 75cl · Canadá','Produto por cópia', { copyOf: a.id, sapDraft: Object.assign({}, a.sap, { descritivo:'GAZELA VV ROSE 75CL CAN', orgVendas:'SG02' }), pim: { mercado:'Canadá', cliente:'SAQ', skuCopia:'1204811', alteracoes:'Contrarrótulo bilingue EN/FR e organização de vendas SG02' } });
  b.bom = a.bom.map(x => x.mps === cr.id ? { mps: crCan, qty: x.qty } : Object.assign({}, x));
  p1.pas = [a.id, b.id, c.id];
  const p2 = proj('P-2026-0139','Mateus Rosé 25cl · Canadá LCBO','NPD','Inês Barros','2027-01-09','2026-11-10');
  const a2 = pa(p2,'A','Mateus Rosé 25cl · Canadá','Produto novo'); Object.assign(a2.pim, { mercado:'Canadá', cliente:'LCBO' });
  const p3 = proj('P-2026-0151','Papa Figo Tinto · colheita 2025','Mudança de colheita','Rui Fontes','2026-11-15','2026-10-20');
  const a3 = pa(p3,'A','Papa Figo Tinto 2025 75cl','Produto por cópia'); linkSku(a3,'1204850'); a3.pim.mercado = 'Portugal'; state.mps[a3.bom[0].mps].step = 2;
  const p4 = proj('P-2026-0133','Contrarrótulo Esteva Douro · selo integrado','Legislação','Rui Fontes','2027-01-05','2026-10-28','Materiais');
  const m4 = mpsFromSap('1500-9170'); state.mps[m4].step = 9; Object.assign(state.mps[m4].pim, { papel:'Wine Ivory Felt 90 g', largura:'85 mm', comprimento:'110 mm', mercado:'Neutro', fornecedor:'Etirama' }); state.mps[m4].ft = [{ v:1, name:'FT_ETIRAMA_CR_ESTEVA_v1.pdf', date:'2026-11-12', status:'revisao' }]; p4.loose.push(m4);
  const p5 = proj('P-2026-0120','Herdade do Peso Reserva Tinto 2024','Mudança de colheita','Helena Matos','2026-12-02','2026-09-30');
  const a5 = pa(p5,'A','Herdade do Peso Reserva 2024 75cl','Produto por cópia'); linkSku(a5,'1204860'); state.mps[a5.bom[0].mps].step = 12;
  Object.assign(a5.pim, { grau:'14,5%', mercado:'Portugal', dimensoes:'305 x 230 x 320 mm', itf:'15601012004295', cadencia:'Linha 2', correlativa:'CR-2024-0981', registo:'IVV 2025/03310', pautal:'2204 21 79' });
  Object.values(state.mps).forEach(m => { if (m.isNew) { m.step = m.step <= 4 ? 0 : m.step <= 8 ? 1 : m.step === 9 ? 5 : DEV_DONE; if (m.step > 0 && m.step < DEV_DONE && !stepsOf(m).includes(m.step)) { m.step = stepsOf(m).find(i => i > m.step) ?? DEV_DONE; } } });
  Object.values(state.mps).forEach(m => { if (!isLabelWf(m)) return; m.wf = {}; const dt = '2026-11-10'; const mark = ids => ids.forEach(i => m.wf[i] = dt);
    if (!m.pim.ftCliente) m.pim.ftCliente = 'Não'; if (!m.pim.grauImp) m.pim.grauImp = 'Sim'; if (!m.pim.confAlim) m.pim.confAlim = 'Conforme'; if (!m.pim.embalagem) m.pim.embalagem = m.pim.embalagem || 'Papel';
    mark(['0']); if (m.code) mark(['3']); if (m.step >= 1) mark(['2','4']); if (m.step >= 5) mark(['4.2','5a','5b','5c','6a']); if (m.ft && m.ft.length && m.step >= 5) mark(['6b']); if (m.step >= DEV_DONE) mark(['2','4','4.2','5a','5b','5c','6a','6b','8']); if (m.step >= DONE) mark(['9','10']); wfSync(m); });
  const WINE_SEED = { '4000-0125': { grau:'10%', ingredientes:'Uvas, conservante: sulfitos', castas:'Baga, Touriga Nacional, Tinta Roriz', energia:'70 kcal / 100 ml', acucares:'12 g/l' }, '4000-0240': { grau:'14,5%', ingredientes:'Uvas, conservante: sulfitos', castas:'Alicante Bouschet, Aragonez, Touriga Nacional', energia:'85 kcal / 100 ml', acucares:'2 g/l' }, '4000-0210': { grau:'13,5%', ingredientes:'Uvas, conservante: sulfitos', acucares:'3 g/l' } };
  Object.values(state.mps).forEach(m => { const w = WINE_SEED[m.code]; if (!w) return; const { grau, ...rest } = w; Object.assign(m.pim, rest); if (m.sap) m.sap.grau = grau; });
  const dId = 'dcc1'; state.drafts = { [dId]: { id: dId, updated: '2026-11-25T10:12:00.000Z', form: { type: 'Produto', name: 'Gazela Rosé 75cl · Japão', origin: 'Novo Distribuidor', ano: '2025', due: '2027-03-01', pmode: 'Novo', cp: { sel: [], fHier: '', fAno: '', fCap: '', fQ: '' }, items: [{ name: 'Gazela Rosé 75cl · Japão', mercado: 'Japão', cliente: 'Sem cliente', mode: 'Novo', srcId: '', changes: '', req: { ano: '2025', capacidade: '75 cl' }, bom: [] }], step: 2, maxStep: 2, draftId: dId, savedAt: '10:12', handoff: { by: 'Customer care', at: '2026-11-25' } } } };
  state.adhoc = [{ id: 'h1', kind: 'pa', eid: a.id, k: 'mercado', profile: 'Cliente', note: 'Confirmar se o mercado EUA inclui Porto Rico', created: '2026-11-24', done: false }];
  state.owners = { ['adhoc:h1']: 'Helena Matos' }; state.notifs = []; state.log = [];
  return state;
}

/* ---------- derived ---------- */
const pimVal = (pa, k) => pa.pim[k];
const sapVal = (pa, k) => pa.sap ? pa.sap[k] : (pa.sapDraft ? pa.sapDraft[k] : undefined);
function paPct(pa){ const req = PA_FIELDS.filter(f => f.req); const ok = req.filter(f => f.src === 'SAP' ? !!pa.sap : !!pimVal(pa, f.k)).length; return Math.round(ok / req.length * 100); }
function mpsPct(m){
  if (isLabelWf(m)) return wfPct(m); if (m.step >= DONE) return 100; const req = MPS_FIELDS.filter(f => mReq(f, m.type) && sapApplies(f, m.type)); const ok = req.filter(f => f.src === 'SAP' ? !!(m.sap && sapOf(m, f.k)) : !!m.pim[f.k]).length; return Math.round((ok / req.length * 0.5 + m.step / DONE * 0.5) * 100); }
const phaseOfStep = s => s >= DONE ? 4 : PHASES.findIndex(p => s >= p[1] && s <= p[2]);
function projMps(p){ const ids = new Set(p.loose); p.pas.forEach(id => allBoms(state.pas[id]).forEach(bm => bm.forEach(b => ids.add(b.mps)))); return [...ids].map(id => state.mps[id]); }
function projCol(p){
  const pas = p.pas.map(id => state.pas[id]);
  if (p.approved) return 3;
  const news = projMps(p).filter(m => m.isNew);
  if (projType(p) === 'Produto' && (!pas.length || pas.some(a => !a.sku))) return 0;
  if (!news.length || news.every(m => m.step >= DEV_DONE)) return 2;
  return 1;
}
function projPct(p){ const parts = p.pas.map(id => paPct(state.pas[id])).concat(p.loose.map(id => mpsPct(state.mps[id]))); return parts.length ? Math.round(parts.reduce((a,b) => a+b, 0) / parts.length) : 0; }
function projType(p){ return p.kind || (p.pas.length ? 'Produto' : 'Materiais'); }
const paMode = a => a.pim.tipoProduto || 'Novo';
function projNext(p){
  const pas = p.pas.map(id => state.pas[id]); const noSku = pas.filter(a => !a.sku);
  if (noSku.length) return noSku.length === 1 ? 'Aguarda SKU do produto ' + noSku[0].key : noSku.length + ' produtos aguardam SKU';
  const open = projMps(p).filter(m => m.isNew && m.step < DONE).sort((a,b) => a.step - b.step);
  if (p.approved) return 'Produto aprovado';
  const col = projCol(p); if (col === 2) return 'Aguarda aprovação do produto';
  if (!open.length) return 'Aguarda aprovação do produto';
  if (col === 1 && open.every(m => m.step === 0)) return 'Iniciar desenvolvimento dos materiais';
  return stepLabel(open[0]);
}
const allBoms = a => [a.bom].concat((a.altBoms || []).map(x => x.bom));
const usedBy = mid => Object.values(state.pas).filter(a => allBoms(a).some(bm => bm.some(b => b.mps === mid)));
const entPa = a => { const p = state.projects[a.project]; return { kind: 'pa', id: a.id, name: a.name, sub: 'Produto ' + a.key + (a.sku ? ' · SKU ' + a.sku : ' · sem SKU'), p, href: '#projeto-' + p.id + '-' + a.key.toLowerCase() }; };
const entMps = m => { const us = usedBy(m.id); const p = us[0] && state.projects[us[0].project] || Object.values(state.projects).find(x => (x.loose || []).includes(m.id)); return { kind: 'mps', id: m.id, name: mpsName(m), sub: m.type + ' · ' + (m.code || 'código por criar'), p, href: '#mps-' + m.id }; };
const isApproved = (kind, o) => kind === 'pa' ? !!(state.projects[o.project] || {}).approved : (o.step >= DONE || (isLabelWf(o) && wfDone(o, '9')));
function logIt(kind, id, k, l, old, nw){ const o = kind === 'pa' ? state.pas[id] : state.mps[id]; if (!o) return; state.log = state.log || []; state.log.push({ id: ctx.newId('l'), ts: new Date().toISOString(), kind, id, k, l, old: old || '', nw: nw || '', after: isApproved(kind, o), by: ctx.user.name, uid: ctx.user.uid }); }
function notify(to, title, text){ state.notifs = state.notifs || []; state.notifs.unshift({ id: ctx.newId('n'), to, title, text, at: new Date().toISOString(), read: false, by: ctx.user.name }); }
const fmtDT = iso => { try { return new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)); } catch (e) { return esc(iso); } };
const afterN = (kind, id) => (state.log || []).filter(x => x.kind === kind && x.id === id && x.after).length;
const ownerOf = t => (state.owners || {})[t.id] || '';
const ownerInp = t => `<input class="inp own" list="peopleList" data-owner="${esc(t.id)}" value="${esc(ownerOf(t))}" placeholder="Sem owner" aria-label="Owner da tarefa ${esc(t.label)}" autocomplete="off">`;
const mpsName = m => (m.sap && m.sap.descSap) || (m.sapDraft && m.sapDraft.descSap) || m.pim.descSug || m.type;
const late = p => !!p.due && p.due < today() && projCol(p) < 3;

/* ---------- rendering helpers ---------- */
const bar = (pct, done) => `<div class="prog"><div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Conclusão"><i class="${done||pct===100?'done':''}" style="width:${pct}%"></i></div><span>${pct}%</span></div>`;
const ring = pct => `<div class="ring" style="background:conic-gradient(${pct === 100 ? 'var(--ok)' : 'var(--accent)'} 0 ${pct}%, var(--sunk) ${pct}% 100%)" role="img" aria-label="${pct}% concluído"><b>${pct}%</b></div>`;
const typeChip = t => `<span class="chip ${t==='Materiais'?'info':''}">${esc(t)}</span>`;
function main(){ return document.getElementById('main'); }
function setNav(n){ document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === n) || (a.dataset.nav === n && a.setAttribute('aria-current','page'))); document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === n) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); }); }
function toast(msg){ const box = document.getElementById('toasts'); while (box.children.length > 1) box.firstChild.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t); setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 220); }, 2600); }
function modal(title, text, okLabel, onOk, danger){
  const r = document.getElementById('modalRoot');
  r.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="card"><h2 id="mt">${esc(title)}</h2><p style="margin:0;color:var(--muted)">${esc(text)}</p><div class="row" style="justify-content:flex-end"><button class="btn" type="button" data-m="no">Cancelar</button><button class="btn ${danger?'danger':'primary'}" type="button" data-m="ok">${esc(okLabel)}</button></div></div></div>`;
  const close = () => { r.innerHTML = ''; };
  r.querySelector('[data-m=no]').onclick = close; r.querySelector('[data-m=ok]').onclick = () => { close(); onOk(); };
  r.querySelector('.modal').onclick = e => { if (e.target.classList.contains('modal')) close(); };
  r.querySelector('[data-m=ok]').focus();
}

/* ---------- views ---------- */
function vPedidos(){
  const ps = Object.values(state.projects);
  const mpsDev = Object.values(state.mps).filter(m => m.isNew && m.step < DONE).length;
  const ftRev = Object.values(state.mps).filter(m => m.ft.some(f => f.status === 'revisao')).length;
  const lateN = ps.filter(late).length; const drs = Object.values(state.drafts || {}).filter(dr => !dr.form.handoff);
  return `<div class="head"><div class="ht"><h1>Pedidos</h1><p>Do pedido à aprovação de novos produtos e materiais de embalagem</p></div><a class="btn" href="#novo-projeto">${ic('plus')}Novo projeto</a></div>
  <section class="kpis card" aria-label="Resumo">
    <div class="kpi"><span>${ic('layers')}Projetos ativos</span><b class="tnum">${ps.filter(p => projCol(p) < 3).length}</b></div>
    <div class="kpi"><span>${ic('box')}MPS em desenvolvimento</span><b class="tnum">${mpsDev}</b></div>
    <div class="kpi"><span>${ic('file')}Fichas técnicas por rever</span><b class="tnum">${ftRev}</b></div>
    <div class="kpi ${lateN ? 'alert' : ''}"><span>${ic('alert')}Em atraso</span><b class="tnum">${lateN}</b></div>
  </section>
  <div class="ptabs" role="tablist" aria-label="Pedidos"><button type="button" role="tab" class="ptab" data-act="ptab" data-v="" aria-selected="${ui.ptab !== 'criados'}">${ic('kanban')}Em curso <span class="chip">${ps.filter(p => !p.approved).length}</span></button><button type="button" role="tab" class="ptab" data-act="ptab" data-v="criados" aria-selected="${ui.ptab === 'criados'}">${ic('check')}Produtos criados <span class="chip">${ps.filter(p => p.approved).reduce((n, p) => n + Math.max(1, p.pas.length), 0)}</span></button></div>
  <div class="tools">
    <label class="search"><span class="sr">Pesquisar</span>${ic('search')}<input class="inp" type="search" id="q" placeholder="Projeto, SKU ou código MPS…" value="${esc(ui.q)}" autocomplete="off" spellcheck="false"></label>
    <label><span class="sr">Tipo</span><select class="inp sel" id="fType"><option value="">Todos os tipos</option>${['Produto','Materiais'].map(t => `<option ${ui.fType===t?'selected':''}>${t}</option>`).join('')}</select></label>
    <label><span class="sr">Categoria de pedido</span><select class="inp sel" id="fOrigin"><option value="">Todas as categorias</option>${CATEGORIAS.map(t => `<option ${ui.fOrigin===t?'selected':''}>${t}</option>`).join('')}</select></label>
    ${ui.ptab === 'criados' ? '' : `<div class="seg" role="group" aria-label="Vista"><button type="button" data-act="view" data-v="kanban" aria-pressed="${ui.view==='kanban'}">${ic('kanban')}Kanban</button><button type="button" data-act="view" data-v="tabela" aria-pressed="${ui.view==='tabela'}">${ic('table')}Tabela</button></div>`}
  </div>
  ${drs.length ? `<section class="card stack" aria-labelledby="h-dr"><div class="row"><h2 id="h-dr">${ic('file')}Rascunhos</h2><span class="chip" style="margin-left:auto">${drs.length}</span></div>${drs.sort((a, b) => b.updated.localeCompare(a.updated)).map(dr => { const df = dr.form; const nst = (df.type || 'Produto') === 'Produto' ? 4 : 3; return `<div class="li"><span style="flex:1;min-width:0"><b>${esc(df.name || 'Sem nome')}</b><span style="display:block;font-size:12px;color:var(--muted)">${esc(df.type || 'Produto')}${df.origin ? ' · ' + esc(df.origin) : ''} · passo ${esc((Number(df.step) || 0) + 1)} de ${nst} · guardado ${fmtD(dr.updated.slice(0, 10))}</span></span><div class="bar" style="width:120px" aria-hidden="true"><i style="width:${Math.round((df.step || 0) / (nst - 1) * 100)}%"></i></div><button class="btn sm primary" type="button" data-act="draft-open" data-id="${esc(dr.id)}">Continuar</button><button class="btn sm icon" type="button" data-act="draft-del" data-id="${esc(dr.id)}" aria-label="Apagar rascunho ${esc(df.name || 'sem nome')}">${ic('x')}</button></div>`; }).join('')}</section>` : ''}
  <div id="results">${vResults()}</div>`;
}
function filtered(){
  const q = ui.q.trim().toLowerCase();
  return Object.values(state.projects).filter(p => {
    if ((ui.ptab === 'criados') !== !!p.approved) return false;
    if (ui.fType && projType(p) !== ui.fType) return false;
    if (ui.fOrigin && p.origin !== ui.fOrigin) return false;
    if (!q) return true;
    const hay = [p.code, p.name, ...p.pas.map(id => [state.pas[id].sku, state.pas[id].name].join(' ')), ...projMps(p).map(m => [m.code, mpsName(m)].join(' '))].join(' ').toLowerCase();
    return hay.includes(q);
  }).sort((a,b) => (a.due || '9999').localeCompare(b.due || '9999'));
}
function vResults(){
  const ps = filtered();
  if (ui.ptab === 'criados') { const rows = []; ps.forEach(p => { if (p.pas.length) p.pas.forEach(id => rows.push([p, state.pas[id]])); else rows.push([p, null]); });
    if (!rows.length) return `<div class="empty">Ainda não há produtos aprovados. Os projetos aprovados em F3 aparecem aqui.</div>`;
    return `<div class="tablebox"><table><thead><tr><th>Produto ou material</th><th style="width:120px">SKU</th><th>Projeto</th><th>Categoria</th><th style="width:190px">Alterações após aprovação</th><th style="text-align:right;width:120px">Aprovado em</th></tr></thead><tbody>${rows.map(([p, a]) => `<tr class="click" data-go="projeto-${esc(p.id)}${a ? '-' + esc(a.key.toLowerCase()) : ''}"><td><b style="font-weight:600">${esc(a ? a.name : p.name)}</b><span style="display:block;font-size:12px;color:var(--muted)">${a ? 'Produto ' + esc(a.key) + ' · ' + a.bom.length + ' materiais' : 'Projeto de materiais · ' + projMps(p).length + ' materiais'}</span></td><td class="tnum">${a && a.sku ? `<span class="chip ok">${esc(a.sku)}</span>` : ''}</td><td><a href="#projeto-${esc(p.id)}">${esc(p.code)}</a> · ${esc(p.name)}</td><td>${esc(p.origin)}</td><td>${(n => n ? `<span class="chip warn">${n}</span>` : '<span style="color:var(--muted)">Nenhuma</span>')(a ? afterN('pa', a.id) + allBoms(a).flat().reduce((n0, b) => n0 + afterN('mps', b.mps), 0) : projMps(p).reduce((n0, m) => n0 + afterN('mps', m.id), 0))}</td><td class="tnum" style="text-align:right">${p.approvedAt ? fmtD(p.approvedAt) : ''}</td></tr>`).join('')}</tbody></table></div>`; }
  if (!ps.length) return `<div class="empty">Nenhum projeto corresponde à pesquisa ou aos filtros. <button class="btn sm" type="button" data-act="clear-filters">Limpar filtros</button></div>`;
  if (ui.view === 'tabela') return `<div class="tablebox"><table><thead><tr><th>Projeto</th><th>Tipo</th><th>Fase</th><th style="width:170px">Conclusão</th><th>Responsável</th><th style="text-align:right">1.ª produção</th></tr></thead><tbody>${ps.map(p => `<tr class="click" data-go="projeto-${esc(p.id)}"><td><a href="#projeto-${esc(p.id)}" style="color:inherit;text-decoration:none;font-weight:600">${esc(p.name)}</a><div class="kcard s" style="border:0;padding:0;background:none">${esc(p.code)}</div></td><td>${typeChip(projType(p))}</td><td>${phaseOf(projCol(p))[0]} · ${phaseOf(projCol(p))[1]}<div style="font-size:12px;color:var(--muted)">${esc(projNext(p))}</div></td><td>${bar(projPct(p))}</td><td>${esc(p.owner)}</td><td class="tnum" style="text-align:right;${late(p)?'color:var(--bad);font-weight:600':''}">${fmtD(p.due)}</td></tr>`).join('')}</tbody></table></div>`;
  const q0 = ui.q.trim().toLowerCase(); const hand = ui.fType === 'Materiais' ? [] : Object.values(state.drafts || {}).filter(dr => dr.form.handoff && (!ui.fOrigin || dr.form.origin === ui.fOrigin) && (!q0 || (dr.form.name || '').toLowerCase().includes(q0)));
  const hcard = dr => { const f = dr.form; const n = (f.items || []).length; return `<a class="kcard" href="#novo-projeto" data-act="draft-open" data-id="${esc(dr.id)}"><div class="row" style="gap:6px"><span class="s">Pedido do Customer care</span><span style="margin-left:auto">${typeChip('Produto')}</span></div><span class="t">${esc(f.name || 'Pedido sem nome')}</span><span class="s">${esc(f.origin || '')} · ${n} ${n === 1 ? 'produto' : 'produtos'}</span><span class="s" style="display:flex;gap:6px;align-items:center">${ic('user')}PDM: completar a lista técnica</span><div class="meta"><span>Registado ${fmtD(f.handoff.at)}</span><span class="tnum" style="margin-left:auto">${f.due ? fmtD(f.due) : ''}</span></div></a>`; };
  return `<div class="kanban"><section class="col" aria-label="F0 Aguarda lista técnica"><h2><i>F0</i>Aguarda lista técnica<small>${hand.length}</small></h2>${hand.length ? hand.map(hcard).join('') : '<p class="empty">Sem pedidos nesta fase</p>'}</section>${COLS.map((c,i) => { const items = ps.filter(p => projCol(p) === i); return `<section class="col" aria-label="${c[0]} ${c[1]}"><h2><i>${c[0]}</i>${c[1]}<small>${items.length}</small></h2>${items.length ? items.map(card).join('') : '<p class="empty">Sem projetos nesta fase</p>'}</section>`; }).join('')}</div>`;
}
function card(p){
  const ms = projMps(p); const nov = ms.filter(m => m.isNew).length;
  return `<a class="kcard" href="#projeto-${esc(p.id)}"><div class="row" style="gap:6px"><span class="s tnum">${esc(p.code)}</span><span style="margin-left:auto">${typeChip(projType(p))}</span></div><span class="t">${esc(p.name)}</span><span class="s">${esc(projNext(p))}</span>${bar(projPct(p))}${(() => { const ts = projTasks(p); const o = ts.filter(t => !t.deps.length).length; return ts.length ? `<span class="s" style="display:flex;gap:6px;align-items:center">${ic('check')}${o} ${o === 1 ? 'tarefa' : 'tarefas'} por fazer${ts.length - o ? `, ${ts.length - o} ${ts.length - o === 1 ? 'bloqueada' : 'bloqueadas'}` : ''}</span>` : ''; })()}<div class="meta"><span title="MPS novos" style="display:inline-flex;gap:5px;align-items:center">${ic('layers')}<b class="tnum">${nov} de ${ms.length}</b></span><span class="tnum row" style="gap:4px;margin-left:auto;${late(p)?'color:var(--bad);font-weight:600':''}">${late(p)?ic('alert')+'<span class="sr">Atrasado</span>':''}${fmtD(p.due)}</span><span class="av" title="${esc(p.owner)}">${initials(p.owner)}</span></div></a>`;
}

const reqDefs = () => PA_FIELDS.filter(f => f.g === 'geral' && f.src === 'SAP' && f.k !== 'status');
const anoReq = () => ui.form && ui.form.ano ? { ano: ui.form.ano } : {};
const newPaItem = () => ({ name:'', mercado:'', cliente:'', mode:'Novo', srcId:'', changes:'', req: anoReq(), bom:[] });
const newCp = () => ({ sel:[], fHier:'', fAno:'', fCap:'', fQ:'' });
function itemFromSrc(src){
  const req = {}; reqDefs().forEach(d => { req[d.k] = sapVal(src, d.k) || ''; }); req.descritivo = ''; Object.assign(req, anoReq());
  return { name: src.name, mercado: pimVal(src, 'mercado') || '', cliente: pimVal(src, 'cliente') || '', mode:'Por cópia', srcId: src.id, changes:'', req, bom: src.bom.map(b => Object.assign(newMatRow(), { matCode: 'm:' + b.mps, qty: b.qty != null ? String(b.qty).replace('.', ',') : '', qtyOrig: b.qty != null ? String(b.qty).replace('.', ',') : '', src: true })) };
}
function syncSel(f){ const old = f.items || []; f.items = f.cp.sel.map(id => old.find(it => it.srcId === id) || itemFromSrc(state.pas[id])); }
function copyResults(cp){
  const q = (cp.fQ || '').trim().toLowerCase();
  return Object.values(state.pas).filter(a => (!cp.fHier || sapVal(a, 'hierarquia') === cp.fHier) && (!cp.fAno || sapVal(a, 'ano') === cp.fAno) && (!cp.fCap || sapVal(a, 'capacidade') === cp.fCap) && (!q || [a.sku, a.name, sapVal(a, 'descritivo'), state.projects[a.project].code].join(' ').toLowerCase().includes(q))).sort((x, y) => x.name.localeCompare(y.name));
}
function copyList(cp){
  const res = copyResults(cp);
  if (!res.length) return '<p class="empty" style="margin:0">Nenhum produto no PIM com estes filtros.</p>';
  return res.map(a => { const on = cp.sel.includes(a.id); return `<label class="copyrow ${on?'on':''}"><input type="checkbox" data-copysel value="${esc(a.id)}" ${on?'checked':''} style="width:18px;height:18px;accent-color:var(--accent)"><span class="tnum" style="font-size:12px;color:var(--muted);width:72px">${a.sku ? esc(a.sku) : 'Sem SKU'}</span><span style="flex:1;font-weight:500">${esc(a.name)}<span style="display:block;font-size:12px;color:var(--muted);font-weight:400">${esc(state.projects[a.project].code)}</span></span>${sapVal(a,'capacidade')?`<span class="chip">${esc(sapVal(a,'capacidade'))}</span>`:''}${sapVal(a,'ano')?`<span class="chip">${esc(sapVal(a,'ano'))}</span>`:''}</label>`; }).join('');
}
const optSel = (list, val, ph) => `<option value="">${ph}</option>` + (val && !list.includes(val) ? `<option selected>${esc(val)}</option>` : '') + list.map(o => `<option ${o===val?'selected':''}>${esc(o)}</option>`).join('');
const MREQ = t => reqKeysOf(t).map(k => MPS_FIELDS.find(f => f.k === k));
const typeOfCode = c => !c ? '' : c.startsWith('m:') ? (state.mps[c.slice(2)] || {}).type || '' : (SAP_MAT[c] || {}).type || '';
const newMatRow = () => ({ uid: 'r' + Math.random().toString(36).slice(2, 9), mode:'Existente', qty:'', matCode:'', copyCode:'', changes:'', req: anoReq() });
const newMatItem = () => ({ mode:'Novo', copyCode:'', changes:'', req: anoReq() });
function formNew(path){
  const cur = +String(path).split(':')[0]; const out = [];
  (ui.form.items || []).forEach((it, i) => { if (i === cur || !it.bom) return; it.bom.forEach((r, j) => { if (r.mode !== 'Existente') out.push({ code: 'f:' + r.uid, label: ((r.req.descSap || '').trim() || 'Material novo sem descrição') + (r.req.tipoMat ? ' · ' + r.req.tipoMat : '') + ' · Produto ' + String.fromCharCode(65 + i) + ', material ' + (j + 1) }); }); });
  return out;
}
const pickOpts = (path, key, val) => { const nw = key === 'matCode' ? formNew(path) : []; const cat = CATALOG(); const o = c => `<option value="${esc(c.code)}" ${c.code===val?'selected':''}>${esc(c.label)}</option>`; return `<option value="">Escolher da listagem…</option>` + (nw.length ? `<optgroup label="Novos registados neste pedido">${nw.map(o).join('')}</optgroup><optgroup label="PIM e SAP">${cat.map(o).join('')}</optgroup>` : cat.map(o).join('')) + (val && val.startsWith('f:') && !nw.some(c => c.code === val) ? `<option value="${esc(val)}" selected>Material novo já não existe</option>` : ''); };
const CATALOG = () => { const inPim = new Set(Object.values(state.mps).map(m => m.code).filter(Boolean)); return Object.values(state.mps).map(m => ({ code: 'm:' + m.id, label: (m.code || 'Sem código') + ' · ' + mpsName(m) + ' · ' + m.type })).concat(Object.entries(SAP_MAT).filter(([c]) => !inPim.has(c)).map(([code, m]) => ({ code, label: code + ' · ' + m.descSap + ' · ' + m.type }))).sort((x, y) => x.label.localeCompare(y.label)); };
const fid = path => 'x' + path.replace(/[:.]/g, '-');
const jp = (path, key) => path.includes(':') ? path + '.' + key : path + ':' + key;
function reqField(path, def, val){
  const fk = jp(path, 'req.' + def.k); const id = fid(fk);
  const ctl = def.opts ? `<select class="inp" id="${esc(id)}" data-fi="${esc(fk)}">${def.opts.map(o => `<option value="${esc(o)}" ${o===(val||'')?'selected':''}>${o||'Escolher…'}</option>`).join('')}</select>` : `<input class="inp" id="${esc(id)}" data-fi="${esc(fk)}" autocomplete="off" maxlength="${def.max||60}" value="${esc(val||'')}">`;
  return `<div class="f sap"><label class="l" for="${esc(id)}">${ic(def.ic)}${esc(def.l)}<span class="sapb">SAP</span></label>${ctl}${def.max?`<span class="m">Texto livre, máx. ${def.max} caracteres</span>`:''}</div>`;
}
function prefillCopy(o, code){ if (!o || !code) return; const pm = code.startsWith('m:') ? state.mps[code.slice(2)] : null; const sm = pm ? Object.assign({ descSap: mpsName(pm), type: pm.type, hier: '' }, pm.sapDraft || {}, pm.sap || {}, { type: pm.type }) : SAP_MAT[code];
    if (o && sm) { const pre = { descSap: sm.descSap, tipoMat: sm.type, hier: sm.hier, unidade: (pm && (pm.sap||pm.sapDraft||{}).unidade) || (sm.type === 'Vinho' ? 'L' : 'UN'), grupo: GRUPO_OF[sm.type] }; if (pm) reqKeysOf(pm.type).forEach(k => { const v = (pm.sap||{})[k] || (pm.sapDraft||{})[k] || pm.pim[k]; const def = MPS_FIELDS.find(f => f.k === k); if (v && !pre[k] && (!def.opts || def.opts.includes(v))) pre[k] = v; }); Object.keys(pre).forEach(k => { if (!(o.req[k]||'').trim()) o.req[k] = pre[k]; }); } }
const tipoSel = (path, it, lab) => { const k = jp(path, 'req.tipoMat'); return `<select class="inp" id="${esc(fid(k))}" data-fi="${esc(k)}" ${lab ? `aria-label="${esc(lab)}"` : ''}><option value="">Tipo de material…</option>${SAP_LISTS.tipoMat.filter(Boolean).map(o => `<option ${o===(it.req.tipoMat||'')?'selected':''}>${esc(o)}</option>`).join('')}</select>`; };
const descInp = (path, it, lab, bad) => { const k = jp(path, 'req.descSap'); return `<input class="inp" id="${esc(fid(k))}" data-fi="${esc(k)}" autocomplete="off" maxlength="40" placeholder="Descrição SAP do novo material (máx. 40)" value="${esc(it.req.descSap||'')}" ${lab ? `aria-label="${esc(lab)}"` : ''} ${bad ? 'aria-invalid="true"' : ''}>`; };
/* Lista técnica consolidada: uma linha por material, colunas por produto */
const nuid = () => 'r' + Math.random().toString(36).slice(2, 9);
function bomLines(f){ const L = [], by = {}; (f.items || []).forEach((it, i) => (it.bom || []).forEach((r, j) => { const k = r.mode === 'Existente' ? 'e:' + (r.matCode || 'u' + r.uid) : 'n:' + r.uid; let l = by[k]; if (!l) { l = by[k] = { key: k, rep: r, rows: {}, idx: {} }; L.push(l); } if (!l.rows[i]) { l.rows[i] = r; l.idx[i] = j; } })); return L.map((l, k) => [l, k]).sort((a, b) => ((a[0].rep.ord || 0) - (b[0].rep.ord || 0)) || (a[1] - b[1])).map(x => x[0]); }
const lineOf = (f, key) => bomLines(f).find(l => l.key === key);
const lineRows = l => Object.values(l.rows);
const catOpts = val => `<option value="">Escolher da listagem…</option>` + CATALOG().map(c => `<option value="${esc(c.code)}" ${c.code===val?'selected':''}>${esc(c.label)}</option>`).join('');
function bomMatrix(f, e){
  const items = f.items; const L = bomLines(f);
  const head = `<tr><th style="width:30px">#</th><th style="min-width:340px">Material</th><th style="width:150px">Origem</th>${items.map((it, i) => `<th class="pcol" title="${esc(it.name || '')}"><span class="pk">${String.fromCharCode(65 + i)}</span><span class="pn">${esc(it.name || 'Produto ' + String.fromCharCode(65 + i))}</span></th>`).join('')}<th style="width:44px"><span class="sr">Remover</span></th></tr>`;
  const body = L.map((l, n) => { const r = l.rep; const isNew = r.mode !== 'Existente'; const kk = esc(l.key);
    const errs = Object.keys(l.rows).map(i => e[i + '-bom-' + l.idx[i]]).filter(Boolean); const qErrs = Object.keys(l.rows).filter(i => e[i + '-bom-' + l.idx[i]] === 'Indica a quantidade.'); const mErr = errs.find(x => x !== 'Indica a quantidade.');
    let mat;
    if (!isNew) mat = `<select class="inp" data-lsel="matCode" data-line="${esc(kk)}" aria-label="Material, linha ${n + 1}" ${mErr && !r.matCode ? 'aria-invalid="true"' : ''}>${catOpts(r.matCode)}</select>`;
    else mat = (r.mode === 'Novo por cópia' ? `<select class="inp" data-lsel="copyCode" data-line="${esc(kk)}" aria-label="Material a copiar, linha ${n + 1}" ${mErr && !r.copyCode ? 'aria-invalid="true"' : ''}>${catOpts(r.copyCode)}</select>` : '') +
      `<div class="bsub"><input class="inp" data-lf="descSap" data-line="${esc(kk)}" maxlength="40" autocomplete="off" placeholder="Descrição SAP do novo material (máx. 40)" aria-label="Descrição SAP do novo material, linha ${n + 1}" value="${esc(r.req.descSap || '')}" ${mErr && !(r.req.descSap||'').trim() ? 'aria-invalid="true"' : ''}><select class="inp" data-lsel="tipoMat" data-line="${esc(kk)}" aria-label="Tipo de material, linha ${n + 1}"><option value="">Tipo de material…</option>${SAP_LISTS.tipoMat.filter(Boolean).map(o => `<option ${o===(r.req.tipoMat||'')?'selected':''}>${esc(o)}</option>`).join('')}</select></div>` +
      (r.mode === 'Novo por cópia' ? `<input class="inp" style="margin-top:8px" data-lf="changes" data-line="${esc(kk)}" autocomplete="off" placeholder="Alterações em relação ao original" aria-label="Alterações em relação ao original, linha ${n + 1}" value="${esc(r.changes || '')}">` : '');
    const modeSel = `<select class="inp" data-lmode data-line="${esc(kk)}" aria-label="Origem do material, linha ${n + 1}">${['Existente','Novo','Novo por cópia'].map(v => `<option ${r.mode===v?'selected':''}>${v}</option>`).join('')}</select>`;
    const cells = items.map((it, i) => { const rr = l.rows[i]; const on = !!rr; const lab = `${esc(it.name || 'Produto ' + String.fromCharCode(65 + i))}, linha ${n + 1}`;
      return `<td class="pcol"><div class="pc ${on ? 'on' : ''}"><input type="checkbox" data-lc="${esc(i)}" data-line="${esc(kk)}" ${on ? 'checked' : ''} aria-label="Usar em ${lab}">${on ? `<input class="inp tnum" data-fi="${esc(i)}:bom.${l.idx[i]}.qty" inputmode="decimal" autocomplete="off" placeholder="Qtd." aria-label="Quantidade em ${lab}" value="${esc(rr.qty || '')}" ${qErrs.includes(String(i)) ? 'aria-invalid="true"' : ''}>` : ''}</div>${on && isNew && rr.qtyOrig && rr.qtyOrig !== rr.qty ? `<span class="m tnum">era ${esc(rr.qtyOrig)}</span>` : ''}</td>`; }).join('');
    return `<tr class="${isNew ? 'nw' : ''}"><td class="tnum bn">${n + 1}</td><td>${mat}${mErr ? `<span class="err" role="alert">${esc(mErr)}</span>` : (qErrs.length && !mErr ? '<span class="err" role="alert">Indica a quantidade nos produtos assinalados.</span>' : '')}</td><td>${modeSel}</td>${cells}<td><button class="btn sm icon" type="button" data-act="line-rm" data-line="${esc(kk)}" aria-label="Remover material ${n + 1} de todos os produtos">${ic('x')}</button></td></tr>`; }).join('');
  return `<section class="card stack"><div class="row"><h2>Lista técnica</h2><span class="chip" style="margin-left:auto">${L.length} materiais</span>${L.filter(l => l.rep.mode !== 'Existente').length ? `<span class="chip acc">${L.filter(l => l.rep.mode !== 'Existente').length} novos</span>` : ''}</div>
    <p style="margin:0;font-size:13px;color:var(--muted)">Cada linha é um material. Assinala em que produtos aparece e a quantidade em cada um. Num material novo, escolhe os produtos onde entra; nos restantes mantém-se o original.</p>
    ${L.length ? `<div class="tablebox bomx"><table class="bomm"><thead>${head}</thead><tbody>${body}</tbody></table></div>` : '<p class="empty">Sem materiais. Adiciona os materiais dos produtos.</p>'}
    <div class="row"><button class="btn" type="button" data-act="line-add" style="border-style:dashed" ${items.length ? '' : 'disabled'}>${ic('plus')}Adicionar material</button><span style="margin-left:auto;font-size:12px;color:var(--muted)">Os requisitos SAP dos materiais novos preenchem-se depois, no detalhe de cada material.</span></div></section>`;
}
/* Lista técnica em tabela */
function rowType(r){ if (r.mode !== 'Existente') return r.req.tipoMat || typeOfCode(r.copyCode); if (r.matCode && r.matCode.startsWith('f:')) { let tt = ''; (ui.form.items || []).forEach(x => (x.bom || []).forEach(y => { if (y.uid === r.matCode.slice(2) && y.mode !== 'Existente') tt = y.req.tipoMat || typeOfCode(y.copyCode); })); return tt; } return typeOfCode(r.matCode); }
const bomRowVisible = (r, ty) => !ty || rowType(r) === ty || (!r.matCode && r.mode === 'Existente');
function sharedOpts(path, val){ const nw = formNew(path); const bad = val && !nw.some(c => c.code === val); return `<option value="">${nw.length ? 'Escolher material novo…' : 'Ainda não há materiais novos noutros produtos'}</option>` + nw.map(c => `<option value="${esc(c.code)}" ${c.code===val?'selected':''}>${esc(c.label)}</option>`).join('') + (bad ? `<option value="${esc(val)}" selected>Material novo já não existe</option>` : ''); }
function shareBox(i, r, n){ const others = (ui.form.items || []).map((x, k) => [x, k]).filter(([, k]) => k !== i); if (!others.length) return '';
  return `<div class="share" role="group" aria-label="Usar também noutros produtos, linha ${n}"><span>${ic('link')}Usar também em</span>${others.map(([x, k]) => { const on = (x.bom || []).some(y => y.matCode === 'f:' + r.uid); return `<label class="schip ${on ? 'on' : ''}"><input type="checkbox" data-share="${esc(k)}" data-uid="${esc(r.uid)}" ${on ? 'checked' : ''}><b>${String.fromCharCode(65 + k)}</b>${esc(x.name || 'Produto ' + String.fromCharCode(65 + k))}</label>`; }).join('')}</div>`; }
const ltsOf = it => it.lts && it.lts.length ? it.lts.map((l, k) => k === (it.ltCur || 0) ? { name: l.name, bom: it.bom || [] } : l) : [{ name: 'Lista técnica 1', bom: it.bom || [] }];
function ltSwitch(it, k){ if (!it.lts) it.lts = [{ name: 'Lista técnica 1', bom: it.bom || [] }]; it.lts[it.ltCur || 0].bom = it.bom || []; it.bom = it.lts[k].bom; it.ltCur = k; }
const bomSig = it => JSON.stringify(ltsOf(it).map(l => [l.name, (l.bom || []).map(r => [r.mode, r.matCode, r.copyCode, r.qty, r.req.descSap, r.req.tipoMat, r.changes])]));
const bomChecked = (f, i) => !!(f.bomOk && f.bomOk[i] === bomSig(f.items[i]));
const allBomChecked = f => (f.type || 'Produto') !== 'Produto' || (f.items || []).every((it, i) => bomChecked(f, i));
function bomTable(i, bom, e){
  if (!bom.length) return '<p class="empty">Sem materiais. Adiciona os materiais do produto.</p>';
  const ty = ui.form.bomType || '';
  const rows = bom.map((r, j) => {
    if (!bomRowVisible(r, ty) && !e[i+'-bom-'+j]) return '';
    const path = i + ':bom.' + j; const id = fid(path); const n = j + 1; const em = e[i+'-bom-'+j]; const qErr = em === 'Indica a quantidade.'; const mErr = em && !qErr;
    const sel = (key, val, lab) => `<select class="inp" id="${esc(id)}-${key}" data-fi="${esc(jp(path, key))}" aria-label="${esc(lab)}" ${mErr && !val ? 'aria-invalid="true"' : ''}>${pickOpts(path, key, val)}</select>`;
    let mat;
    const isShared = r.mode === 'Existente' && (r.fromNew || (r.matCode || '').startsWith('f:'));
    if (isShared) {
      mat = `<div class="nf"><label class="nlab" for="${esc(id)}-matCode">Material novo de outro produto</label><select class="inp newdesc" id="${esc(id)}-matCode" data-fi="${esc(jp(path, 'matCode'))}" ${mErr && !r.matCode ? 'aria-invalid="true"' : ''}>${sharedOpts(path, r.matCode)}</select></div>`; }
    else if (r.mode === 'Existente') mat = `<select class="inp" id="${esc(id)}-matCode" data-fi="${esc(jp(path, 'matCode'))}" aria-label="Material ${n}" ${mErr && !r.matCode ? 'aria-invalid="true"' : ''}>${catOpts(r.matCode)}</select>`;
    else {
      mat = (r.mode === 'Novo por cópia' ? sel('copyCode', r.copyCode, 'Material a copiar, linha ' + n) : '') +
        `<div class="bsub"><div class="nf"><label class="nlab" for="${esc(fid(jp(path,'req.descSap')))}">Descrição novo material</label>${descInp(path, r, '', mErr && !(r.req.descSap||'').trim()).replace('class="inp"', 'class="inp newdesc"')}</div><div class="nf"><label class="nlab" for="${esc(fid(jp(path,'req.tipoMat')))}">Tipo de material</label>${tipoSel(path, r, '')}</div></div>` +
        (r.mode === 'Novo por cópia' ? `<input class="inp" style="margin-top:8px" id="${esc(id)}-changes" data-fi="${esc(jp(path, 'changes'))}" autocomplete="off" placeholder="Alterações em relação ao original" aria-label="Alterações em relação ao original, linha ${n}" value="${esc(r.changes||'')}">` : '');
    }
    const mv = isShared ? 'Novo de outro produto' : r.mode; const modeSel = `<select class="inp" id="${esc(id)}-mode" data-mmode="${esc(path)}" aria-label="Origem do material, linha ${n}">${['Existente','Novo','Novo por cópia','Novo de outro produto'].map(v => `<option ${mv===v?'selected':''}>${v}</option>`).join('')}</select>`;
    const qty = `<input class="inp tnum" id="${esc(id)}-qty" data-fi="${esc(jp(path, 'qty'))}" inputmode="decimal" autocomplete="off" placeholder="Qtd." aria-label="Quantidade, linha ${n}" value="${esc(r.qty||'')}" ${qErr ? 'aria-invalid="true"' : ''}>${r.mode !== 'Existente' && r.qtyOrig ? `<span class="m tnum">Original: ${esc(r.qtyOrig)}</span>` : ''}`;
    return `<div class="bomr ${r.mode !== 'Existente' || isShared ? 'nw' : ''}" role="row"><span class="bn tnum" role="cell" ${r.src ? 'title="Do produto original"' : ''}>${n}</span><div role="cell" style="min-width:0">${mat}</div><div role="cell">${modeSel}</div><div role="cell">${qty}</div><div role="cell"><button class="btn sm icon" type="button" data-act="bom-rm" data-i="${esc(i)}" data-j="${esc(j)}" aria-label="Remover material ${n}">${ic('x')}</button></div>${em ? `<span class="err" role="alert" style="grid-column:2/-1">${esc(em)}</span>` : ''}</div>`;
  }).join('');
  return `<div class="bomt" role="table" aria-label="Lista técnica"><div class="bomr bh" role="row"><span role="columnheader">#</span><span role="columnheader">Material</span><span role="columnheader">Origem</span><span role="columnheader">Qtd.</span><span role="columnheader"><span class="sr">Remover</span></span></div>${rows}</div>`;
}
/* Material isolado (projeto de Materiais) */
function matEditor(path, it, title, allowExisting, errMsg, rmAttr){
  const id = fid(path); const modes = ['Novo','Novo por cópia'];
  let body = '';
  if (it.mode === 'Novo por cópia') body += `<div class="ff w"><label for="${esc(id)}-copyCode">${ic('search')}Material a copiar <span class="req">*</span></label><select class="inp" id="${esc(id)}-copyCode" data-fi="${esc(jp(path, 'copyCode'))}" ${errMsg && !it.copyCode ? 'aria-invalid="true"' : ''}>${pickOpts(path, 'copyCode', it.copyCode)}</select></div>`;
  body += `<div class="ff"><label for="${esc(fid(jp(path,'req.descSap')))}">${ic('text')}Descrição SAP do novo material <span class="req">*</span></label>${descInp(path, it, '', errMsg && !(it.req.descSap||'').trim())}</div><div class="ff"><label for="${esc(fid(jp(path,'req.tipoMat')))}">${ic('leaf')}Tipo de material <span class="req">*</span></label>${tipoSel(path, it)}</div>`;
  if (it.mode === 'Novo por cópia') body += `<div class="ff w"><label for="${esc(id)}-changes">${ic('pencil')}Alterações em relação ao original</label><input class="inp" id="${esc(id)}-changes" data-fi="${esc(jp(path, 'changes'))}" autocomplete="off" value="${esc(it.changes||'')}"></div>`;
  return `<div class="stack" style="gap:12px"><div class="row"><b>${esc(title)}</b><div class="seg" role="radiogroup" aria-label="${esc(title)}" style="margin-left:auto">${modes.map(v => `<button type="button" role="radio" aria-checked="${it.mode===v}" aria-pressed="${it.mode===v}" data-act="mmode" data-path="${esc(path)}" data-v="${esc(v)}">${v}</button>`).join('')}</div>${rmAttr ? `<button class="btn sm" type="button" ${rmAttr} aria-label="Remover ${esc(title)}">${ic('x')}</button>` : ''}</div><div class="form">${body}</div><p style="margin:0;font-size:12px;color:var(--muted)">Os restantes requisitos para criar em SAP preenchem-se no detalhe do material.</p>${errMsg ? `<span class="err" role="alert">${esc(errMsg)}</span>` : ''}</div>`;
}
function vNovo(){
  const f = ui.form, e = ui.formErr, t = f.type || 'Produto';
  if (!f.items) f.items = t === 'Produto' ? [] : [newMatItem()];
  const err = k => e[k] ? `<span class="err" id="e-${esc(k)}">${esc(e[k])}</span>` : '';
  const inv = k => e[k] ? `aria-invalid="true" aria-describedby="e-${esc(k)}"` : '';
  const many = f.items.length > 1;
  const rm = i => many ? `<button class="btn sm" type="button" data-act="rm-item" data-i="${esc(i)}" aria-label="Remover">${ic('x')}Remover</button>` : '';
  const open = f.items.length ? Math.min(f.openItem == null ? 0 : f.openItem, f.items.length - 1) : -1;
  const badge = key => `<span style="flex:none;width:26px;height:26px;border-radius:7px;display:grid;place-items:center;background:var(--accent);color:#fff;font-size:12px">${key}</span>`;
  const itemErr = i => Object.keys(e).some(k => k.startsWith(i + '-'));
  const accHead = (it, i, isOpen, extra) => { const key = String.fromCharCode(65 + i); const src = it.srcId && state.pas[it.srcId];
    return `<button type="button" class="acch" data-act="acc" data-i="${esc(i)}" aria-expanded="${isOpen}" aria-controls="accb-${esc(i)}">${badge(key)}<span class="acct"><b>${esc(it.name || 'Produto ' + key)}</b><span>${src ? 'Cópia de ' + esc(src.name) : 'Produto novo'}${it.mercado ? ' · ' + esc(it.mercado) : ''}${it.cliente ? ' · ' + esc(it.cliente) : ''}</span></span>${extra || ''}${itemErr(i) ? `<span class="chip warn">${ic('alert')}Por corrigir</span>` : ''}<svg class="ico chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`; };
  const paBlock = (it, i) => {
    if (i !== open) { const rd0 = reqDefs(); const fl = rd0.filter(r => (it.req[r.k]||'').trim()).length; return `<section class="card acc" aria-label="Produto ${String.fromCharCode(65 + i)}">${accHead(it, i, false, `<span class="chip ${fl === rd0.length ? 'ok' : ''}">SAP ${fl}/${rd0.length}</span><span class="chip">${(it.bom || []).length} mat.</span>`)}</section>`; }
    const key = String.fromCharCode(65 + i); const rd = reqDefs(); const filled = rd.filter(r => (it.req[r.k]||'').trim()).length; const src = it.srcId && state.pas[it.srcId];
    const rmB = it.srcId ? `<button class="btn sm" type="button" data-act="rm-item" data-i="${esc(i)}" aria-label="Remover Produto ${key}">${ic('x')}Remover</button>` : rm(i);
    return `<section class="card stack acc open" aria-label="Produto ${key}"><div class="row" style="gap:8px">${accHead(it, i, true)}<span style="flex:none">${rmB}</span></div><div id="accb-${esc(i)}" class="stack" style="gap:16px">
     <div class="form">
      <div class="ff w"><label for="i${esc(i)}-name">${ic('text')}Nome do produto <span class="req">*</span></label><input class="inp" id="i${esc(i)}-name" data-fi="${esc(i)}:name" autocomplete="off" value="${esc(it.name)}" ${inv(i+'-name')}>${err(i+'-name')}</div>
      <div class="ff"><label for="i${esc(i)}-mercado">${ic('globe')}Mercado <span class="req">*</span></label><select class="inp" id="i${esc(i)}-mercado" data-fi="${esc(i)}:mercado" ${inv(i+'-mercado')}>${optSel(SAP_LISTS.mercado, it.mercado, 'Escolher…')}</select>${err(i+'-mercado')}</div>
      <div class="ff"><label for="i${esc(i)}-cliente">${ic('user')}Cliente</label><select class="inp" id="i${esc(i)}-cliente" data-fi="${esc(i)}:cliente">${optSel(SAP_LISTS.cliente, it.cliente, 'Sem cliente definido')}</select></div>
      ${src ? `<div class="ff w"><label for="i${esc(i)}-changes">${ic('pencil')}Alterações em relação ao original</label><textarea class="inp" id="i${esc(i)}-changes" data-fi="${esc(i)}:changes" rows="2" placeholder="ex.: contrarrótulo só em inglês com menções FDA…">${esc(it.changes)}</textarea></div>` : ''}
     </div>
     <div class="stack" style="gap:10px;border-top:1px solid var(--line);padding-top:14px"><div class="row"><h3>Requisitos para criar em SAP</h3><span class="chip ${filled===rd.length?'ok':'warn'}" style="margin-left:auto">${filled===rd.length?ic('check')+'Pronto para criar em SAP':filled+' de '+rd.length+' preenchidos'}</span></div>
      <div class="fields">${rd.map(r => reqField(String(i), r, it.req[r.k])).join('')}</div>
     </div>
</div></section>`;
  };
  const cp = f.cp || (f.cp = newCp()); const pm = f.pmode || '';
  const bomFilter = () => { const types = SAP_LISTS.tipoMat.filter(Boolean); const tot = f.items.reduce((nn, it) => nn + (it.bom || []).length, 0); const vis = f.items.reduce((nn, it) => nn + (it.bom || []).filter(r => bomRowVisible(r, f.bomType)).length, 0);
    return `<section class="card row" style="gap:12px;padding-top:14px;padding-bottom:14px"><label for="bomType" style="font-size:13px;font-weight:600;display:flex;gap:6px;align-items:center">${ic('leaf')}Filtrar por tipo de material</label><select class="inp" id="bomType" data-bomtype style="width:190px"><option value="">Todos os tipos</option>${types.map(o => `<option ${f.bomType===o?'selected':''}>${esc(o)}</option>`).join('')}</select>${f.bomType ? `<span style="font-size:13px;color:var(--muted)">A mostrar ${vis} de ${tot} materiais</span><button class="btn sm" type="button" data-act="bomtype-clear">${ic('x')}Limpar filtro</button>` : ''}</section>`; };
  const bomBlock = (it, i) => { const key = String.fromCharCode(65 + i); const nNew = it.bom.filter(r => r.mode !== 'Existente').length; const extra = `<span class="chip">${it.bom.length} ${it.bom.length===1?'material':'materiais'}</span>${nNew ? `<span class="chip acc">${nNew} ${nNew===1?'novo':'novos'}</span>` : ''}`; const src = it.srcId && state.pas[it.srcId]; return `<section class="card stack" aria-label="Lista técnica do Produto ${key}"><div class="row" style="gap:10px">${badge(key)}<span class="acct"><b>${esc(it.name || 'Produto ' + key)}</b><span>${src ? 'Cópia de ' + esc(src.name) : 'Produto novo'}${it.mercado ? ' · ' + esc(it.mercado) : ''}${it.cliente ? ' · ' + esc(it.cliente) : ''}</span></span>${extra}</div><div class="stack" style="gap:12px">
     ${(() => { const ls = ltsOf(it); const cur = it.ltCur || 0; return `<div class="row" style="gap:10px">${ls.length > 1 ? `<div class="seg" role="group" aria-label="Listas técnicas do produto" style="margin-left:0">${ls.map((l, k) => `<button type="button" data-act="wlt-sel" data-i="${esc(i)}" data-v="${esc(k)}" aria-pressed="${k === cur}">${esc(l.name)}${k === 0 ? ' · principal' : ''}</button>`).join('')}</div>` : ''}<button class="btn sm" type="button" data-act="wlt-copy" data-i="${esc(i)}">${ic('copy')}Nova lista técnica por cópia</button>${cur > 0 ? `<button class="btn sm" type="button" data-act="wlt-del" data-i="${esc(i)}">${ic('x')}Eliminar esta lista</button>` : ''}${ls.length > 1 ? `<span style="margin-left:auto;font-size:12px;color:var(--muted)">${ls.length} listas técnicas para o mesmo SKU</span>` : ''}</div>`; })()}
     ${bomTable(i, it.bom, e)}
     <div class="row"><button class="btn" type="button" data-act="bom-add" data-i="${esc(i)}" style="border-style:dashed">${ic('plus')}Adicionar material</button><span style="margin-left:auto;font-size:12px;color:var(--muted)">Os requisitos SAP dos materiais novos preenchem-se depois, no detalhe de cada material.</span></div></div></section>`; };
  const prodSection = () => `<section class="card stack" aria-labelledby="h-prod"><h2 id="h-prod">Como criar os produtos</h2>
   <div class="radios" style="grid-template-columns:repeat(2,minmax(0,1fr))" role="radiogroup" aria-label="Como criar os produtos" ${inv('pmode')}>${[['Novo','Novo produto','Preenches os dados e a lista técnica de raiz.'],['Por cópia','Por cópia','Escolhes produtos do PIM; cada um dá origem a um produto novo.']].map(([v,n,dd]) => `<button type="button" class="radio" role="radio" aria-checked="${pm===v}" data-act="pmode" data-v="${esc(v)}"><b>${n}</b><span>${dd}</span></button>`).join('')}</div>${err('pmode')}
   ${pm === 'Por cópia' ? `<div class="stack" style="gap:10px;border-top:1px solid var(--line);padding-top:14px" role="group" aria-labelledby="cplab"><div class="row"><h3 id="cplab" style="display:flex;gap:6px;align-items:center">${ic('copy')}Produtos do PIM a copiar <span class="req">*</span></h3><span class="chip ${cp.sel.length?'acc':''}" style="margin-left:auto">${cp.sel.length} ${cp.sel.length===1?'selecionado':'selecionados'}</span></div>
     <div class="row" style="gap:8px"><label class="search" style="max-width:none;flex:2 1 200px"><span class="sr">Pesquisar produto</span>${ic('search')}<input class="inp" type="search" data-copyq placeholder="Nome, SKU ou projeto…" value="${esc(cp.fQ)}" autocomplete="off" spellcheck="false"></label>
      ${[['fHier','Hierarquia','hierarquia'],['fAno','Ano de colheita','ano'],['fCap','Capacidade','capacidade']].map(([k,l,lst]) => `<label style="flex:1 1 150px"><span class="sr">${l}</span><select class="inp" data-copyf="${esc(k)}"><option value="">${l}: todas</option>${SAP_LISTS[lst].map(o => `<option ${cp[k]===o?'selected':''}>${o}</option>`).join('')}</select></label>`).join('')}</div>
     <div class="row" style="gap:8px"><button class="btn sm" type="button" data-act="copy-all">${ic('check')}Selecionar todos os resultados</button>${cp.sel.length ? `<button class="btn sm" type="button" data-act="copy-none">${ic('x')}Limpar seleção</button>` : ''}</div>
     <div class="copylist" id="cres" ${inv('copy')}>${copyList(cp)}</div>${err('copy')}</div>` : ''}
  </section>`;
  const matBlock = (it, i) => `<section class="card stack" aria-label="Material ${i+1}">${matEditor(String(i), it, 'Material ' + (i+1), false, e[i+'-mat'], many ? `data-act="rm-item" data-i="${esc(i)}"` : '')}</section>`;
  const secTipo = () => `<section class="card stack"><h2>Tipo</h2><div class="radios" style="grid-template-columns:repeat(2,minmax(0,1fr))" role="radiogroup" aria-label="Tipo de projeto">${[['Produto','Criar novo produto e lista técnica.'],['Materiais','Criar novo material.']].map(([n,d]) => `<button type="button" class="radio" role="radio" aria-checked="${t===n}" data-act="ftype" data-v="${esc(n)}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>${t === 'Produto' && !f.handoff ? `<h3 style="margin-top:4px">Quem regista o pedido</h3><div class="radios" style="grid-template-columns:repeat(2,minmax(0,1fr))" role="radiogroup" aria-label="Quem regista o pedido">${[['Customer care','Regista o projeto e os produtos e envia ao PDM, que completa a lista técnica.'],['PDM','Faz o pedido completo, incluindo a lista técnica, e cria o projeto.']].map(([n,d]) => `<button type="button" class="radio" role="radio" aria-checked="${(f.by || 'Customer care')===n}" data-act="fby" data-v="${esc(n)}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>` : ''}</section>`;
  const secProj = () => `<section class="card stack"><h2>Projeto</h2><div class="form">
    <div class="ff w"><label for="n-name">${ic('text')}Nome do projeto <span class="req">*</span></label><input class="inp" id="n-name" name="name" autocomplete="off" value="${esc(f.name||'')}" ${inv('name')}>${err('name')}</div>
    <div class="ff"><label for="n-origin">${ic('branch')}Categoria de pedido <span class="req">*</span></label><select class="inp" id="n-origin" name="origin" ${inv('origin')}><option value="">Escolher…</option>${CAT_BY_TYPE[t].map(o => `<option ${f.origin===o?'selected':''}>${o}</option>`).join('')}</select>${err('origin')}</div>
    <div class="ff"><label for="n-ano">${ic('cal')}Ano de colheita</label><select class="inp" id="n-ano" name="ano"><option value="">Sem ano definido</option>${SAP_LISTS.ano.map(o => `<option ${f.ano===o?'selected':''}>${o}</option>`).join('')}</select></div>
    <div class="ff"><label for="n-due">${ic('cal')}Data de 1.ª produção</label><input class="inp" id="n-due" name="due" type="date" value="${esc(f.due||'')}" ${inv('due')}>${err('due')}</div>
   </div></section>`;
  const steps = t === 'Produto' ? ['Projeto','Produtos','Lista técnica','Rever e criar'] : ['Projeto','Materiais','Rever e criar'];
  const by = f.handoff ? 'Customer care' : (f.by || 'Customer care');
  const roles = t === 'Produto' ? (by === 'PDM' ? ['PDM','PDM','PDM','PDM'] : ['Customer care','Customer care','PDM','PDM']) : null;
  const last = steps.length - 1; const st = Math.min(f.step || 0, last); f.step = st; f.maxStep = Math.max(f.maxStep || 0, st);
  const canSend = t === 'Produto' && st === 1 && !f.handoff && (f.by || 'Customer care') === 'Customer care';
  const stepper = `<nav class="card stack wiz" tabindex="-1" aria-label="Passos do pedido"><div class="row"><span style="font-size:13px;color:var(--muted)">Passo ${st + 1} de ${steps.length}</span>${f.draftId ? `<span class="chip">${ic('file')}Rascunho guardado ${esc(f.savedAt || '')}</span>` : ''}<span class="row" style="margin-left:auto;gap:8px">${st > 0 ? `<button class="btn sm" type="button" data-act="wback">${ic('arrowl')}Anterior</button>` : ''}<button class="btn sm" type="button" data-act="draft-save">${ic('save')}Guardar rascunho</button>${canSend ? `<button class="btn sm primary" type="button" data-act="handoff">${ic('check')}Registar pedido</button>` : ''}${st < last ? `<button class="btn sm ${canSend ? '' : 'primary'}" type="submit">Seguinte${ic('arrow')}</button>` : `<button class="btn sm primary" type="submit" ${allBomChecked(f) ? '' : 'aria-disabled="true" title="Verifica todas as listas técnicas"'}>${ic('check')}Criar projeto</button>`}</span></div><div class="bar" role="progressbar" aria-valuenow="${Math.round(st / last * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso do pedido"><i style="transform:scaleX(${(Math.round(st / last * 100)) / 100})"></i></div><ol class="wsteps">${steps.map((n, k) => `<li><button type="button" class="wstep ${k < st ? 'done' : ''}" data-act="wgo" data-k="${esc(k)}" ${k === st ? 'aria-current="step"' : ''} ${k > f.maxStep ? 'disabled' : ''}><i>${k < st ? ic('check') : k + 1}</i><span class="wsl">${n}${roles ? `<small>${roles[k]}</small>` : ''}</span></button></li>`).join('')}</ol></nav>`;
  const handBanner = f.handoff ? `<section class="card row" style="gap:12px;background:var(--accent-soft);border-color:transparent">${ic('user')}<span style="flex:1 1 300px"><b>Pedido do Customer care</b><span style="display:block;font-size:13px;color:var(--muted)">Registado a ${fmtD(f.handoff.at)}. Cabe ao PDM completar a lista técnica e criar o projeto.</span></span></section>` : '';
  const navRow = `<div class="row wnav">${st > 0 ? `<button class="btn" type="button" data-act="wback">${ic('arrowl')}Anterior</button>` : ''}<button class="btn" type="button" data-act="draft-save" style="margin-left:auto">${ic('save')}Guardar rascunho</button>${canSend ? `<button class="btn primary" type="button" data-act="handoff">${ic('check')}Registar pedido</button>` : ''}${st < last ? `<button class="btn ${canSend ? '' : 'primary'}" type="submit">Seguinte${ic('arrow')}</button>` : `<button class="btn primary" type="submit" ${allBomChecked(f) ? '' : 'aria-disabled="true" title="Verifica todas as listas técnicas"'}>${ic('check')}Criar projeto</button>`}</div>`;
  const review = () => {
    const cat = CATALOG(); const rows = {}; f.items.forEach((x, xi) => (x.bom || []).forEach((r, j) => { rows[r.uid] = { r, xi, j }; }));
    const matLabel = c => { if (!c) return '<span class="chip warn">Em falta</span>'; if (c.startsWith('f:')) { const o = rows[c.slice(2)]; return o ? esc((o.r.req.descSap || 'Material novo') + ' · novo do Produto ' + String.fromCharCode(65 + o.xi)) : '<span class="chip warn">Já não existe</span>'; } const m = cat.find(x => x.code === c); return esc(m ? m.label : c); };
    const miss = '<span class="chip warn">Em falta</span>';
    const kv = (k, v) => `<div class="rv"><span>${k}</span><b>${v}</b></div>`;
    const edit = (k, l) => `<button class="btn sm" type="button" data-act="wgo" data-k="${esc(k)}">${ic('pencil')}${l}</button>`;
    const bomRv = bom => !bom.length ? '<p class="empty" style="margin:0">Sem materiais.</p>' : `<div class="tablebox"><table class="rvt"><thead><tr><th style="width:32px">#</th><th>Material</th><th style="width:130px">Origem</th><th style="width:70px;text-align:right">Qtd.</th></tr></thead><tbody>${bom.map((r, j) => `<tr><td class="tnum" style="color:var(--muted)">${j + 1}</td><td>${r.mode === 'Existente' ? matLabel(r.matCode) : `<b>${esc(r.req.descSap || '') || miss}</b>${r.req.tipoMat ? ' · ' + esc(r.req.tipoMat) : ''}${r.mode === 'Novo por cópia' ? `<span class="sub">Cópia de ${matLabel(r.copyCode)}${r.changes ? ' · ' + esc(r.changes) : ''}</span>` : ''}`}</td><td>${r.mode === 'Existente' ? 'Existente' : `<span class="chip acc">${esc(r.mode)}</span>`}</td><td class="tnum" style="text-align:right">${esc(r.qty || '') || miss}${r.qtyOrig && r.mode !== 'Existente' && r.qtyOrig !== r.qty ? `<span class="sub">era ${esc(r.qtyOrig)}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    const newMats = t === 'Produto' ? f.items.reduce((nn, it) => nn + (it.bom || []).filter(r => r.mode !== 'Existente').length, 0) : f.items.length;
    const proj = `<section class="card stack"><div class="row"><h2>Projeto</h2><span style="margin-left:auto">${edit(0, 'Editar')}</span></div><div class="rvg">${kv('Tipo', esc(t))}${kv('Nome', esc(f.name || '') || miss)}${kv('Categoria de pedido', esc(f.origin || '') || miss)}${kv('Ano de colheita', esc(f.ano || 'Sem ano definido'))}${kv('Data de 1.ª produção', f.due ? fmtD(f.due) : 'Sem data')}${t === 'Produto' ? kv('Como criar', esc(f.pmode || '') || miss) : ''}</div></section>`;
    const prods = t === 'Produto' ? (f.items.length ? f.items.map((it, i) => { const key = String.fromCharCode(65 + i); const src = it.srcId && state.pas[it.srcId]; const rd = reqDefs();
      return `<section class="card stack" aria-label="Resumo do Produto ${key}"><div class="row"><h2 style="display:flex;gap:10px;align-items:center"><span style="width:26px;height:26px;border-radius:7px;display:grid;place-items:center;background:var(--accent);color:#fff;font-size:12px">${key}</span>${esc(it.name || '') || 'Sem nome'}</h2>${src ? `<span class="chip">${ic('copy')}Cópia de ${esc(src.name)}${src.sku ? ' · ' + esc(src.sku) : ''}</span>` : '<span class="chip">Produto novo</span>'}</div>
        <h3>Dados do produto</h3><div class="rvg">${kv('Nome', esc(it.name || '') || miss)}${kv('Mercado', esc(it.mercado || '') || miss)}${kv('Cliente', esc(it.cliente || 'Sem cliente definido'))}${src ? kv('Alterações ao original', esc(it.changes || 'Sem alterações indicadas')) : ''}</div>
        <div class="row"><h3>Requisitos para criar em SAP</h3>${(n0 => `<span class="chip ${n0 === rd.length ? 'ok' : 'warn'}" style="margin-left:auto">${n0} de ${rd.length}</span>`)(rd.filter(r => (it.req[r.k] || '').trim()).length)}</div><div class="rvg">${rd.map(r => kv(esc(r.l), esc(it.req[r.k] || '') || '<span style="color:var(--muted);font-weight:400">Por preencher</span>')).join('')}</div>
        <div class="row"><h3>Lista técnica</h3><span style="margin-left:auto;font-size:13px;color:var(--muted)">${(it.bom || []).length} materiais</span>${bomChecked(f, i) ? `<span class="chip ok">${ic('check')}Verificada</span>` : '<span class="chip warn">Por verificar</span>'}</div>${ltsOf(it).map((l, k, all) => (all.length > 1 ? `<h4 style="margin:4px 0 0;font-size:13px">${esc(l.name)}${k === 0 ? ' · principal' : ''}</h4>` : '') + bomRv(l.bom || [])).join('')}
        ${(() => { const on = bomChecked(f, i); const was = f.bomOk && f.bomOk[i] && !on; return `<label class="chk ${on ? 'on' : ''} ${e.bomcheck && !on ? 'bad' : ''}"><input type="checkbox" data-bomok="${esc(i)}" ${on ? 'checked' : ''}><span style="flex:1;min-width:0"><b>Verifiquei a lista técnica deste produto</b><span style="display:block;font-size:12px;color:var(--muted)">${was ? 'A lista foi alterada depois de verificada. Confirma outra vez.' : 'Obrigatório para criar o projeto.'}</span></span>${on ? `<span class="chip ok">${ic('check')}Verificada</span>` : '<span class="chip warn">Por verificar</span>'}</label>`; })()}
        <div class="row" style="gap:8px">${edit(1, 'Editar produto')}${edit(2, 'Editar lista técnica')}</div></section>`; }).join('') : '<p class="empty">Sem produtos.</p>')
      : `<section class="card stack"><div class="row"><h2>Materiais (${f.items.length})</h2><span style="margin-left:auto">${edit(1, 'Editar')}</span></div>${f.items.map((it, i) => `<div class="stack" style="gap:8px;${i ? 'border-top:1px solid var(--line);padding-top:12px' : ''}"><h3>Material ${i + 1}</h3><div class="rvg">${kv('Origem', esc(it.mode))}${it.mode === 'Novo por cópia' ? kv('Material a copiar', matLabel(it.copyCode)) : ''}${kv('Descrição SAP', esc(it.req.descSap || '') || miss)}${kv('Tipo de material', esc(it.req.tipoMat || '') || miss)}${it.mode === 'Novo por cópia' ? kv('Alterações ao original', esc(it.changes || 'Sem alterações indicadas')) : ''}</div></div>`).join('')}</section>`;
    const nOk = f.items.filter((it, i) => bomChecked(f, i)).length;
    const checklist = t === 'Produto' && e.bomcheck ? `<p class="err" role="alert" id="e-bomcheck" style="margin:0">${esc(e.bomcheck)} (${nOk} de ${f.items.length} verificadas)</p>` : '';
    return proj + prods + checklist + `${Object.keys(e).length ? `<p class="err" role="alert" style="margin:0">Há campos por corrigir. Volta ao passo indicado para os completar.</p>` : ''}<p style="margin:0;font-size:13px;color:var(--muted)">Vão ser criados ${t === 'Produto' ? f.items.length + (f.items.length === 1 ? ' produto e ' : ' produtos e ') : ''}${newMats} ${newMats === 1 ? 'material novo' : 'materiais novos'}. Os requisitos SAP dos materiais preenchem-se depois, no detalhe de cada material.</p>`; };
  const ready = t === 'Produto' ? f.items.filter(it => reqDefs().every(r => (it.req[r.k]||'').trim())).length : 0;
  return `<div class="crumb"><a href="#pedidos">Pedidos</a> / Novo projeto</div><div class="head"><h1>${f.handoff ? 'Completar pedido' : f.draftId ? 'Rascunho' : 'Novo projeto'}</h1></div>
  <form id="fNovo" class="split" novalidate>
  <div class="grow stack">
   ${stepper}
   ${handBanner}
   ${st === 0 ? secTipo() + secProj() : ''}
   ${st === 1 && t === 'Produto' ? prodSection() + f.items.map((it, i) => paBlock(it, i)).join('') : ''}
   ${st === 1 && t === 'Materiais' ? f.items.map((it, i) => matBlock(it, i)).join('') : ''}
   ${st === 1 && (t === 'Materiais' || pm === 'Novo') ? `<button class="btn" type="button" data-act="add-item" style="align-self:flex-start;border-style:dashed">${ic('plus')}${t === 'Produto' ? 'Adicionar produto' : 'Adicionar material'}</button>` : ''}
   ${t === 'Produto' && st === 2 ? (f.items.length ? bomFilter() + f.items.map((it, i) => bomBlock(it, i)).join('') : '<p class="empty">Ainda não há produtos. Volta ao passo anterior para os indicar.</p>') : ''}
   ${st === last ? review() : ''}
   ${navRow}
  </div>
  <aside class="aside"><div class="sticky stack"><section class="card stack"><h2>O que vai ser criado</h2>${t === 'Produto' ? `<div class="row" style="justify-content:space-between"><span>Produtos a criar</span><b>${f.items.length}</b></div><div class="row" style="justify-content:space-between"><span>Prontos para criar em SAP</span><b>${ready} de ${f.items.length}</b></div><p style="margin:0;font-size:13px;color:var(--muted)">Os produtos sem SKU ficam em “Aguarda SKU”. Os dados mestre usam os requisitos para criar o SKU; depois indicas o código no produto e o PIM importa tudo do SAP.</p>` : `<div class="row" style="justify-content:space-between"><span>Materiais</span><b>${f.items.length}</b></div><p style="margin:0;font-size:13px;color:var(--muted)">Cada material abre o seu fluxo a partir do passo 0.</p>`}</section>
   <a class="btn" href="#pedidos">Cancelar</a></div></aside>
  </form>`;
}

function fieldBox(def, val, opts){
  const o = opts || {}; const isSap = def.src === 'SAP';
  const miss = !isSap && def.req && !val && !o.edit;
  let cls = 'f' + (isSap ? ' sap' + (o.draft ? ' draft' : '') : '') + (miss ? ' miss' : '') + (o.changed ? ' chg' : '') + (o.diff ? ' diff' : '');
  const lab = `<span class="l">${ic(def.ic)}${esc(def.l)}${def.req && !isSap ? ' <span class="req" aria-label="obrigatório">*</span>' : ''}${isSap ? '<span class="sapb" title="Vem do SAP">SAP</span>' : ''}</span>`;
  let body;
  const blk = o.blocked && o.blocked.length && !val;
  if (blk) cls += ' blk';
  if (o.edit && (!isSap || o.editSap)) {
    const dk = o.dkey || def.k; const id = 'fld-' + dk.replace(':', '-'); const v = esc(val||'');
    body = `<label class="sr" for="${esc(id)}">${esc(def.l)}</label>` + (blk && !val ? `<input class="inp" id="${esc(id)}" value="" disabled placeholder="Bloqueado">` : def.opts ? `<select class="inp" id="${esc(id)}" data-draft="${esc(dk)}">${def.opts.map(x => `<option value="${esc(x)}" ${x===(val||'')?'selected':''}>${x||'Escolher…'}</option>`).join('')}</select>` : `<input class="inp" id="${esc(id)}" data-draft="${esc(dk)}" value="${v}" autocomplete="off" ${def.max?`maxlength="${def.max}"`:''}>`);
  } else body = `<span class="v ${val?'':'none'}">${esc(val || (isSap ? (o.noSku ? 'Aguarda SKU' : (o.ph || '')) : (blk ? 'Bloqueado' : miss ? 'Em falta' : 'Por preencher')))}</span>`;
  let meta = o.meta || (blk && !val ? 'Depende de: ' + o.blocked.join(', ') : '') || (miss && def.kind ? 'Tarefa: ' + (def.taskWho || profileOf(def.kind, def.k)) : '') || (o.edit && isSap && !o.editSap ? 'Só em SAP' : '');
  return `<div class="${cls}">${lab}${body}${meta ? `<span class="m">${esc(meta)}</span>` : ''}${o.extra||''}</div>`;
}

function vProjeto(pid, key){
  const p = state.projects[pid]; if (!p) return vNotFound();
  const pas = p.pas.map(id => state.pas[id]);
  const cur = pas.find(a => a.key.toLowerCase() === (key||'').toLowerCase()) || pas[0];
  let body = '';
  if (cur) body = vPA(p, cur);
  if (p.loose.length) body += `<section class="card stack" style="margin-top:16px"><h2>MPS do projeto</h2>${mpsList(p.loose.map(id => state.mps[id]), null)}</section>`;
  return `<div class="crumb"><a href="#pedidos">Pedidos</a> / ${esc(p.code)}</div>
  <section class="card row" style="gap:18px">${ring(projPct(p))}<div style="flex:1 1 320px"><div class="row" style="gap:8px;margin-bottom:4px"><span style="font-size:12px;color:var(--muted)">${esc(p.code)}</span>${typeChip(projType(p))}<span class="chip">${esc(p.origin)}</span>${p.ano ? `<span class="chip">Colheita ${esc(p.ano)}</span>` : ''}<span class="chip ${late(p)?'bad':''}">${ic('cal')}${p.due ? '1.ª produção ' + fmtD(p.due) : 'Sem data de produção'}</span></div><h1>${esc(p.name)}</h1><p style="margin:4px 0 0;font-size:13px;color:var(--muted)">${pas.length} ${pas.length===1?'produto':'produtos'} · ${projMps(p).length} MPS · ${esc(p.owner)}</p></div>${(() => { const c = projCol(p); const nAfter = pas.reduce((n0, a) => n0 + afterN('pa', a.id), 0) + projMps(p).reduce((n0, m) => n0 + afterN('mps', m.id), 0); return `<div class="stack" style="gap:8px;align-items:flex-end;flex:none"><div class="row" style="gap:8px">${nAfter ? `<span class="chip warn">${ic('alert')}${nAfter} ${nAfter === 1 ? 'alteração' : 'alterações'} após aprovação</span>` : ''}<span class="chip ${c === 3 ? 'ok' : 'acc'}">${phaseOf(c)[0]} · ${phaseOf(c)[1]}</span>${ctx.isAdmin() ? `<button class="btn sm" type="button" data-act="proj-del" data-id="${esc(p.id)}">${ic('x')}Eliminar pedido</button>` : ''}</div>${c === 2 ? `<button class="btn primary" type="button" data-act="approve" data-id="${esc(p.id)}">${ic('check')}Aprovar ${projType(p) === 'Produto' ? 'produto' : 'materiais'}</button>` : c === 3 ? `<button class="btn sm" type="button" data-act="unapprove" data-id="${esc(p.id)}">Anular aprovação</button>` : `<span style="font-size:12px;color:var(--muted)">${esc(projNext(p))}</span>`}</div>`; })()}</section>
  ${pas.length ? `<div class="patabs" role="tablist" aria-label="Produtos">${pas.map(a => `<button type="button" class="patab" role="tab" aria-selected="${a===cur}" data-act="pa" data-go="projeto-${esc(p.id)}-${a.key.toLowerCase()}"><span class="row" style="gap:8px"><span class="k">${a.key}</span><b>${esc(a.name)}</b></span><span class="row" style="gap:8px;font-size:12px;color:var(--muted)"><span class="chip ${a.sku?'ok':'warn'}">${a.sku?'SKU '+a.sku:'Aguarda SKU'}</span>${paPct(a)}%</span></button>`).join('')}${projType(p) === 'Produto' && !p.approved ? `<button type="button" class="patab addp" data-act="addpa" data-id="${esc(p.id)}" aria-expanded="${ui.addPa === p.id}">${ic('plus')}<b>Adicionar produto</b><span style="font-size:12px;color:var(--muted)">Novo SKU neste pedido</span></button>` : ''}</div>` : ''}
  ${ui.addPa === p.id ? `<section class="card row" style="gap:10px;margin:-6px 0 16px"><b>Novo produto no pedido ${esc(p.code)}</b><span style="font-size:13px;color:var(--muted)">Os dados mestre recebem uma notificação para criar o SKU.</span><span class="row" style="gap:8px;margin-left:auto"><a class="btn sm primary" href="#novopa-${esc(p.id)}">${ic('plus')}Produto novo</a>${pas.map(a => `<a class="btn sm" href="#duplicar-${esc(p.id)}-${a.key.toLowerCase()}">${ic('copy')}Cópia do produto ${a.key}</a>`).join('')}</span></section>` : ''}
  ${body}`;
}
function vPA(p, a){
  const tab = ui.tab[a.id] || 'mps';
  const d = ui.draft && ui.draft.type === 'pa' && ui.draft.id === a.id ? ui.draft : null;
  const missOf = g => g === 'mps' ? a.bom.filter(b => state.mps[b.mps].isNew && state.mps[b.mps].step < DONE).length : PA_FIELDS.filter(f => f.g === g && f.req && (f.src === 'PIM' ? !pimVal(a, f.k) : (!a.sku && f.g === 'geral' && !sapVal(a, f.k)))).length;
  const head = `<div class="row" style="padding:18px 20px"><div style="flex:1 1 300px"><div class="row" style="gap:8px;margin-bottom:4px"><span style="font-size:12px;color:var(--muted)">Produto ${esc(a.key)}</span><span class="chip ${a.sku?'ok':'warn'}">${a.sku?'SKU '+esc(a.sku)+' · ligado ao SAP':'Aguarda SKU'}</span><span class="chip">${esc(paMode(a))}${paMode(a)==='Por cópia'&&a.copyOf&&state.pas[a.copyOf]?' · cópia de '+esc(state.pas[a.copyOf].name):''}</span></div><h2 style="font-size:20px">${esc(a.name)}</h2></div><div style="width:200px">${bar(paPct(a))}</div>
   ${d ? '' : `<div class="row">${a.sku ? `<button class="btn" type="button" data-act="sync" data-id="${esc(a.id)}">${ic('refresh')}Sincronizar SAP</button>` : ''}<button class="btn" type="button" data-act="pa-edit" data-id="${esc(a.id)}">${ic('pencil')}Editar</button></div>`}</div>
   ${a.sku ? '' : `<div style="padding:0 20px 18px"><div class="card" style="background:var(--warn-soft);border-color:transparent;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end"><div class="ff" style="flex:1 1 220px"><label for="sku-${esc(a.id)}">${ic('hash')}SKU SAP deste produto</label><input class="inp" id="sku-${esc(a.id)}" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="ex.: 1204830…"></div><button class="btn primary" type="button" data-act="link" data-id="${esc(a.id)}">${ic('link')}Ligar ao SAP</button><p style="flex:1 1 100%;margin:0;font-size:13px;color:var(--warn)" id="linkmsg-${esc(a.id)}" aria-live="polite">${(() => { const rd = reqDefs(); const n = rd.filter(r => sapVal(a, r.k)).length; return n === rd.length ? 'Requisitos SAP completos: os dados mestre já podem criar o SKU. Depois indica-o aqui.' : 'Requisitos SAP ' + n + ' de ' + rd.length + ' preenchidos. Completa-os no separador Geral (Editar) para os dados mestre criarem o SKU.'; })()}</p></div></div>`}`;
  const tabs = `<div class="tabs" role="tablist" aria-label="Secções do produto">${PA_GROUPS.map(([g,l,i]) => { const n = missOf(g); return `<button class="tab" type="button" role="tab" aria-selected="${tab===g}" data-act="tab" data-id="${esc(a.id)}" data-v="${esc(g)}">${ic(i)}${l}${n?` <span class="chip tnum" aria-label="${n} em falta">${n}</span>`:''}</button>`; }).join('')}${(() => { const n = taskItems(a).filter(t => !t.done).length; return `<button class="tab" type="button" role="tab" aria-selected="${tab==='tarefas'}" data-act="tab" data-id="${esc(a.id)}" data-v="tarefas">${ic('check')}Tarefas${n ? ` <span class="chip tnum" aria-label="${n} por concluir">${n}</span>` : ''}</button>`; })()}${(() => { const n = afterN('pa', a.id); return `<button class="tab" type="button" role="tab" aria-selected="${tab==='historico'}" data-act="tab" data-id="${esc(a.id)}" data-v="historico">${ic('clock')}Histórico${n ? ` <span class="chip warn tnum" aria-label="${n} após aprovação">${n}</span>` : ''}</button>`; })()}</div>`;
  let panel;
  if (tab === 'tarefas') panel = paTasksPanel(a);
  else if (tab === 'historico') panel = `<div style="padding:18px 20px">${histPanel('pa', a.id)}</div>`;
  else if (tab === 'mps') {
    const lts = [{ name: a.bomName || 'Lista técnica 1', bom: a.bom }].concat((a.altBoms || []).map(x => ({ name: x.name, bom: x.bom })));
    const li = Math.min((ui.ltSel || {})[a.id] || 0, lts.length - 1);
    const sw = `<div class="row" style="gap:10px"><div class="seg" role="group" aria-label="Listas técnicas" style="margin-left:0">${lts.map((x, k) => `<button type="button" data-act="lt-sel" data-id="${esc(a.id)}" data-v="${esc(k)}" aria-pressed="${k === li}">${esc(x.name)}${k === 0 ? ' · principal' : ''}</button>`).join('')}</div><button class="btn sm" type="button" data-act="lt-add" data-id="${esc(a.id)}" data-v="${esc(li)}">${ic('copy')}Nova lista técnica</button>${li > 0 ? `<span class="row" style="gap:8px;margin-left:auto"><button class="btn sm" type="button" data-act="lt-main" data-id="${esc(a.id)}" data-v="${esc(li)}">${ic('check')}Definir como principal</button><button class="btn sm" type="button" data-act="lt-del" data-id="${esc(a.id)}" data-v="${esc(li)}">${ic('x')}Eliminar</button></span>` : ''}</div>`;
    const altEd = bm => `<p style="margin:0;font-size:13px;color:var(--muted)">Lista técnica alternativa do mesmo produto, por exemplo para outra linha de engarrafamento ou outro fornecedor. Edita as quantidades e os materiais aqui; os dados mestre criam a alternativa em SAP.</p><div class="tablebox"><table><thead><tr><th>Material</th><th style="width:120px">Origem</th><th style="width:120px">Quantidade</th><th style="width:60px"><span class="sr">Remover</span></th></tr></thead><tbody>${bm.map((b, j) => { const m = state.mps[b.mps]; return `<tr><td><span style="font-size:12px;color:var(--muted)">${esc(m.type)} · ${esc(m.code || 'por criar')}</span><br><a href="#mps-${esc(m.id)}" style="color:inherit;font-weight:600">${esc(mpsName(m))}</a></td><td><span class="chip ${m.isNew ? 'acc' : ''}">${m.isNew ? 'Novo' : 'Existente'}</span></td><td><input class="inp" style="height:32px" inputmode="decimal" data-ltq="${esc(a.id)}:${li}:${j}" value="${esc(String(b.qty).replace('.', ','))}" aria-label="Quantidade de ${esc(mpsName(m))}"></td><td><button class="btn sm icon" type="button" data-act="lt-rm" data-id="${esc(a.id)}" data-v="${esc(li)}" data-j="${esc(j)}" aria-label="Remover ${esc(mpsName(m))}">${ic('x')}</button></td></tr>`; }).join('')}</tbody></table></div><label class="row" style="gap:8px"><span style="font-size:13px;font-weight:600">${ic('plus')} Adicionar material</span><select class="inp" style="max-width:520px" data-ltadd="${esc(a.id)}:${li}"><option value="">Escolher da listagem…</option>${CATALOG().map(c => `<option value="${esc(c.code)}">${esc(c.label)}</option>`).join('')}</select></label>`;
    panel = `<div style="padding:18px 20px" class="stack">${sw}${li > 0 ? altEd(lts[li].bom) : a.bom.length ? mpsList(a.bom.map(b => state.mps[b.mps]), a) : `<p class="empty">${a.sku?'Sem componentes na lista técnica do SAP.':'A lista técnica vem do SAP quando o SKU for ligado.'}</p>`}</div>`;
  } else {
    panel = `<div style="padding:18px 20px"><div class="fields">${PA_FIELDS.filter(f => f.g === tab).map(f => {
      if (f.src === 'SAP') { const reqEd = !a.sap && f.g === 'geral' && f.k !== 'status'; if (d && reqEd) { const dk = 'sap:' + f.k; const base = sapVal(a, f.k) || ''; const v = d.vals[dk] !== undefined ? d.vals[dk] : base; const ch = d.vals[dk] !== undefined && d.vals[dk] !== base; return fieldBox(f, v, { edit: true, editSap: true, dkey: dk, draft: true, changed: ch, meta: ch ? 'Era ' + (base || 'vazio') : 'Requisito para criar em SAP' }); } return fieldBox(f, sapVal(a, f.k), { draft: !a.sap, noSku: !a.sku && !reqEd, ph: 'Por preencher', edit: !!d, meta: !a.sku && reqEd && !d ? (sapVal(a, f.k) ? 'Requisito do pedido' : 'Requisito em falta') : '' }); }
      const base = pimVal(a, f.k) || ''; const v = d && d.vals[f.k] !== undefined ? d.vals[f.k] : base;
      return fieldBox(f, v, { edit: !!d, blocked: depsMissing(a, f.k, d), changed: d && d.vals[f.k] !== undefined && d.vals[f.k] !== base, meta: d && d.vals[f.k] !== undefined && d.vals[f.k] !== base ? 'Era ' + (base || 'vazio') : '' });
    }).join('')}</div></div>`;
  }
  const tbar = '';
  return `<section class="card" style="padding:0">${head}${tbar}${tabs}${panel}</section>${d ? saveBar() : ''}`;
}
function histPanel(kind, id){
  const xs = (state.log || []).filter(x => x.kind === kind && x.id === id).slice().reverse();
  if (!xs.length) return '<p class="empty">Ainda sem alterações registadas. Cada alteração fica aqui com data, valor anterior e valor novo, e fica marcada quando acontece depois da aprovação.</p>';
  const nA = xs.filter(x => x.after).length;
  return `<div class="stack">${nA ? `<div class="row" style="gap:8px"><span class="chip warn">${ic('alert')}${nA} ${nA === 1 ? 'alteração' : 'alterações'} após aprovação</span><span style="font-size:13px;color:var(--muted)">Estas alterações aconteceram depois de ${kind === 'pa' ? 'o produto' : 'o material'} estar aprovado.</span></div>` : ''}<div class="tablebox"><table><thead><tr><th style="width:150px">Data</th><th>Alteração</th><th>Antes</th><th>Depois</th><th style="width:160px"><span class="sr">Momento</span></th></tr></thead><tbody>${xs.map(x => `<tr class="${x.after ? 'blk' : ''}"><td class="tnum" style="white-space:nowrap">${fmtDT(x.ts)}</td><td><b style="font-weight:600">${esc(x.l)}</b></td><td style="color:var(--muted)">${esc(x.old || '') || '<i>vazio</i>'}</td><td>${esc(x.nw || '') || '<i style="color:var(--muted)">vazio</i>'}</td><td>${x.after ? `<span class="chip warn">Após aprovação</span>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function mpsList(list, pa){
  return `<div class="list">${list.map(m => { const others = usedBy(m.id).filter(x => !pa || x.id !== pa.id); return `<a class="li" href="#mps-${esc(m.id)}" style="text-decoration:none;color:inherit"><div class="grow"><div class="sub">${esc(m.type)} · ${esc(m.code || 'código por criar')}</div><b>${esc(mpsName(m))}</b><div class="sub">${m.step>=DONE?'Aprovado':stepLabel(m)}${others.length?' · também em '+others.map(x => 'Produto '+x.key+(x.project!==(pa&&pa.project)?' ('+esc(state.projects[x.project].code)+')':'')).join(', '):''}</div></div>${(() => { const bq = pa && pa.bom.find(x => x.mps === m.id); return bq && bq.qty != null ? `<span class="chip tnum" title="Quantidade">Qtd. ${esc(String(bq.qty).replace('.', ','))}</span>` : ''; })()}<span class="chip ${m.isNew?'acc':''}">${m.isNew?'Novo':'Existente'}</span><div style="width:150px">${m.isNew ? bar(mpsPct(m)) : ''}</div></a>`; }).join('')}</div>`;
}
function saveBar(){
  const d = ui.draft; const n = Object.keys(d.vals).filter(k => d.vals[k] !== (d.base[k]||'')).length;
  return `<div class="savebar" role="region" aria-label="Alterações por guardar"><span aria-live="polite" id="sbLabel">${ui.confirm ? `Descartar ${n} ${n===1?'alteração':'alterações'}?` : n ? `${n} ${n===1?'alteração':'alterações'} por guardar` : 'Sem alterações'}</span>
  ${ui.confirm ? `<button class="btn" type="button" data-act="keep">Continuar a editar</button><button class="btn danger" type="button" data-act="discard">Descartar</button>` : `<button class="btn" type="button" data-act="cancel">Cancelar</button><button class="btn primary" type="button" data-act="save" id="sbSave" ${n?'':'disabled'}>${ic('save')}Guardar alterações</button>`}</div>`;
}

function vMps(mid){
  const m = state.mps[mid]; if (!m) return vNotFound();
  const d = ui.draft && ui.draft.type === 'mps' && ui.draft.id === m.id ? ui.draft : null;
  const users = usedBy(m.id); const proj = users[0] ? state.projects[users[0].project] : Object.values(state.projects).find(p => p.loose.includes(m.id));
  const cur = m.step;
  const phases = PHASES.filter((x, i) => !m.isNew || stepsOf(m).includes(i)).map(([n,a,b]) => { const tot = b - a + 1; const done = Math.max(0, Math.min(tot, cur - a)); const active = cur >= a && cur <= b; return `<li ${active?'aria-current="step"':''}><div class="bar"><i class="${done===tot?'done':''}" style="width:${Math.round(done/tot*100)}%"></i></div><span><b>${n}</b><small class="tnum">${done}/${tot}</small></span></li>`; }).join('');
  const ai = ui.ai[m.id];
  const ftCur = m.ft[m.ft.length - 1];
  const ftMap = aiFt(m);
  const LW = isLabelWf(m);
  const SG = LW ? [['base','Identificação SAP']].concat(LWF.filter(t => t.fields.length || (t.opt || []).length).map(t => [t.id === '0' ? 'P' : 'wf', t.id + ' · ' + t.n, t])) : [['base','Identificação SAP'],['P','Dados do pedido (requisitos para criar em SAP)']].concat(stepsOf(m).filter(i => i > 0 && i < DEV_DONE).map(i => [i, STEPS[i][1]]));
  const groups = SG.map(([g,l,wt]) => { const ks = wt ? wt.fields.concat((wt.opt || []).filter(k => !wt.fields.includes(k))) : g === 'base' ? BASE_KEYS : g === 'P' ? schemaOf(m.type).P : stepFields(m.type, g); const defs = ks.map(k => MPS_FIELDS.find(f => f.k === k)).filter(Boolean); if (!defs.length) return ''; const gStep = wt ? 0 : g === 'base' ? 0 : g === 'P' ? 0 : g; const wst = wt ? wfState(m, wt) : null; const locked = wt ? wst === 'blk' : m.isNew && cur < gStep; const lockMsg = locked ? (wt ? ['tarefa ' + wfDepsMissing(m, wt).join(', ')] : ['fase ' + STEPS[gStep][1]]) : []; const filled = defs.filter(f => f.src==='SAP' ? (m.sap ? sapOf(m, f.k) : (m.sapDraft||{})[f.k]) : m.pim[f.k]).length; return `<section class="card stack ${locked ? 'glock' : ''}" ${wt ? `id="wfg-${wt.id.replace('.', '-')}"` : ''}><div class="row"><h2>${l}</h2>${wt ? `<span class="chip">${esc(wt.who)}</span><span class="chip ${wst === 'done' ? 'ok' : wst === 'blk' ? '' : 'acc'}">${wst === 'done' ? ic('check') + 'Concluída' : wst === 'blk' ? ic('alert') + 'Bloqueada' : 'Disponível'}</span>` : LW ? '' : m.isNew && cur < DONE ? `<span class="chip ${locked ? '' : cur === gStep ? 'acc' : 'ok'}">${locked ? ic('alert') + 'Disponível na fase ' + STEPS[gStep][1] : cur === gStep ? 'Fase atual' : ic('check') + 'Fase ' + STEPS[gStep][1]}</span>` : ''}<span style="margin-left:auto;font-size:12px;color:var(--muted)">${filled} de ${defs.length}</span></div><div class="fields">${defs.map(f0 => { const f = Object.assign({}, f0, { req: wt ? (wt.fields.includes(f0.k) ? 1 : 0) : m.isNew && mReq(f0, m.type) ? 1 : 0, taskWho: wt ? wt.who + ' (tarefa ' + wt.id + ')' : undefined });
      if (f.src === 'SAP') { const postSap = !!m.sap && g !== 'base' && g !== 'P'; const reqEd = (!m.sap && !['code','status'].includes(f.k)) || postSap; const dv = (m.sap && sapOf(m, f.k)) || (m.sapDraft || {})[f.k] || m.pim[f.k] || ''; if (d && reqEd && !locked) { const dk = 'sap:' + f.k; const v = d.vals[dk] !== undefined ? d.vals[dk] : dv; const ch = d.vals[dk] !== undefined && d.vals[dk] !== dv; return fieldBox(f, v, { edit: true, editSap: true, dkey: dk, draft: true, changed: ch, meta: ch ? 'Era ' + (dv || 'vazio') : postSap ? 'Atualiza no SAP' : 'Requisito para criar em SAP' }); } if (!m.sap && reqEd) return fieldBox(f, dv, { draft: true, ph: 'Por preencher', meta: dv ? 'Requisito do pedido' : 'Requisito em falta' }); if (postSap) return fieldBox(f, dv, { ph: locked ? 'Fase ' + STEPS[gStep][1] : 'Por preencher', meta: !dv && !locked ? 'Tarefa: ' + profileOf('mps', f.k) : '' }); return fieldBox(f, m.sap ? sapOf(m, f.k) : '', { edit: !!d, noSku: false, ph: 'Atribuído na criação em SAP' }); }
      const base = m.pim[f.k] || ''; const v = d && d.vals[f.k] !== undefined ? d.vals[f.k] : base; const changed = d && d.vals[f.k] !== undefined && d.vals[f.k] !== base;
      const r = ai && ai.res && ai.res.find(x => x.k === f.k && x.kind !== 'same');
      const extra = d && ftMap[f.k] && ftMap[f.k] !== v ? `<button class="btn sm" type="button" data-act="use-ft" data-k="${esc(f.k)}" data-v="${esc(ftMap[f.k])}">Usar valor da FT: ${esc(ftMap[f.k])}</button>` : '';
      return fieldBox(f, v, { edit: !!d, blocked: locked ? lockMsg : f.src === 'PIM' && !LW ? mpsDepsMissing(m, f.k) : [], changed, diff: !d && r, meta: changed ? 'Era ' + (base||'vazio') : (!d && r ? (r.kind==='diff' ? 'FT diz ' + r.ft : 'FT sugere ' + r.ft) : ''), extra });
    }).join('')}</div></section>`; }).join('');
  const rqK = reqKeysOf(m.type); const rqF = rqK.filter(k => ((m.sapDraft || {})[k] || '').trim()).length;
  const reqBanner = !LW && !m.sap && m.isNew && !d && m.step === 0 ? `<section class="card row" style="gap:12px;border-color:color-mix(in srgb, var(--sap, #0a6ed1) 30%, var(--line))"><span style="flex:1 1 260px"><b>Requisitos para criar em SAP</b><span style="display:block;font-size:13px;color:var(--muted)">${rqF} de ${rqK.length} preenchidos. Completa-os para os dados mestre criarem o material.</span></span><button class="btn ${rqF < rqK.length ? 'primary' : ''}" type="button" data-act="mps-edit" data-id="${esc(m.id)}">${ic('pencil')}Preencher requisitos</button></section>` : '';
  return `<div class="crumb"><a href="#pedidos">Pedidos</a>${proj?` / <a href="#projeto-${esc(proj.id)}">${esc(proj.code)}</a>`:''} / ${esc(m.type)}</div>
  <section class="card stack"><div class="row" style="gap:18px">${ring(mpsPct(m))}<div style="flex:1 1 300px"><div class="row" style="gap:8px;margin-bottom:4px"><span class="chip ${m.isNew?'acc':''}">${m.isNew?'MPS novo':'Existente'}</span><span class="chip">${esc(m.type)}</span>${m.copyOf&&state.mps[m.copyOf]?`<span class="chip">Cópia de ${esc(state.mps[m.copyOf].code||'')}</span>`:''}</div><h1>${esc(mpsName(m))}</h1><p style="margin:4px 0 0;font-size:13px;color:var(--muted)">${m.code?'SAP '+esc(m.code):'Código SAP por criar'}${m.pim.fornecedor?' · '+esc(m.pim.fornecedor):''}</p>${m.isNew && !m.code && !d ? `<div class="codebox"><label for="mcode-${esc(m.id)}">${ic('hash')}Código SAP</label><input class="inp" id="mcode-${esc(m.id)}" placeholder="ex.: 1500-9321" inputmode="numeric" autocomplete="off" spellcheck="false"><button class="btn sm" type="button" data-act="set-code" data-id="${esc(m.id)}">${ic('check')}Guardar código</button><span>Dados mestre: podes indicar o código assim que o material existe em SAP, mesmo sem lista técnica.</span></div>` : ''}</div>
   ${d ? '' : `<div class="row"><button class="btn" type="button" data-act="mps-edit" data-id="${esc(m.id)}">${ic('pencil')}Editar</button>${LW ? '' : cur < DONE ? `<button class="btn primary" type="button" data-act="step" data-id="${esc(m.id)}">${ic('check')}Concluir ${STEPS[cur][1]}</button>` : '<span class="chip ok">Aprovado</span>'}</div>`}</div>
   ${LW ? `<div class="row" style="gap:10px"><span class="stdot" style="background:${ST_COLOR[wfStatus(m).id] || 'var(--line)'}"></span><b>${esc(wfStatus(m).l.split(' · ').pop())}</b>${wfStatus(m).id ? `<span style="font-size:13px;color:var(--muted)">desde a tarefa ${esc(wfStatus(m).id)}</span>` : ''}<span class="chip acc tnum" style="margin-left:auto">${(n => n + (n === 1 ? ' tarefa disponível' : ' tarefas disponíveis'))(LWF.filter(t => wfState(m, t) === 'todo' && !wfSkip(m, t)).length)}</span><button class="btn sm" type="button" data-act="wf-toggle" aria-expanded="${!wfCollapsed}" aria-controls="wfb-${esc(m.id)}">${ic('chev')}${wfCollapsed ? 'Expandir fluxo' : 'Recolher fluxo'}</button></div>${wfCollapsed ? wfStrip(m) : wfBoard(m, d)}` : `<ol class="phases" style="margin:0;padding:0" aria-label="Fases do MPS">${phases}</ol>`}
   ${LW ? '' : cur < DONE ? `<div class="row" style="gap:8px"><span class="chip acc">${stepLabel(m)}</span>${(() => { const ms = stepMissing(m); return cur===0&&!m.code ? '<span style="font-size:13px;color:var(--muted)">Dados mestre: ao concluir, o SAP simulado atribui o código ao material.</span>' : ms.length ? `<span style="font-size:13px;color:var(--muted)">Falta para concluir: ${esc(ms.slice(0,5).join(', '))}${ms.length > 5 ? ' e mais ' + (ms.length - 5) : ''}</span>` : '<span style="font-size:13px;color:var(--ok)">Pronto para concluir esta fase.</span>'; })()}</div>` : ''}
  </section>
  ${(() => { const mt = (ui.mtab || {})[m.id] || 'dados'; const nT = m.isNew ? taskItems(null, m).filter(t => !t.done).length : 0; return `<div class="tabs mtabs" role="tablist" aria-label="Secções do material"><button class="tab" type="button" role="tab" aria-selected="${mt === 'dados'}" data-act="mtab" data-id="${esc(m.id)}" data-v="dados">${ic('file')}Dados</button>${m.isNew ? `<button class="tab" type="button" role="tab" aria-selected="${mt === 'tarefas'}" data-act="mtab" data-id="${esc(m.id)}" data-v="tarefas">${ic('check')}Tarefas${nT ? ` <span class="chip tnum">${nT}</span>` : ''}</button>` : ''}${(n => `<button class="tab" type="button" role="tab" aria-selected="${mt === 'historico'}" data-act="mtab" data-id="${esc(m.id)}" data-v="historico">${ic('clock')}Histórico${n ? ` <span class="chip warn tnum">${n}</span>` : ''}</button>`)(afterN('mps', m.id))}</div>`; })()}
  <div class="split" style="margin-top:16px"><div class="grow stack">${((ui.mtab || {})[m.id] === 'tarefas' && m.isNew && !d) ? `<section class="card">${paTasksPanel(null, m)}</section>` : ((ui.mtab || {})[m.id] === 'historico' && !d) ? `<section class="card">${histPanel('mps', m.id)}</section>` : reqBanner + groups}</div>
  <aside class="aside stack">
   <section class="card stack"><div class="row"><h2>Ficha técnica</h2>${ftCur?`<span class="chip ${ftCur.status==='aprovada'?'ok':ftCur.status==='rejeitada'?'bad':'acc'}" style="margin-left:auto">v${ftCur.v} ${ftCur.status==='revisao'?'em revisão':ftCur.status}</span>`:''}</div>
    ${m.ft.length ? `<div class="ft"><div class="doc">${ic('file')}<br>PDF</div><div class="stack" style="gap:6px;flex:1">${ftCur.path ? `<button class="linkbtn ell" type="button" data-act="ft-open" data-path="${esc(ftCur.path)}" title="Abrir ${esc(ftCur.name)}" style="font-weight:600;text-align:left;padding:0">${esc(ftCur.name)}</button>` : `<b class="ell" title="${esc(ftCur.name)}">${esc(ftCur.name)}</b>`}${m.ft.slice().reverse().map(f => `<div class="row" style="font-size:12px;justify-content:space-between"><span>v${f.v} · ${fmtD(f.date)}</span><span style="color:${f.status==='rejeitada'?'var(--bad)':f.status==='aprovada'?'var(--ok)':'var(--accent-ink)'}">${f.status==='revisao'?'Em revisão':f.status==='aprovada'?'Aprovada':'Rejeitada'}${f.note?' · '+esc(f.note):''}</span></div>`).join('')}</div></div>` : '<p class="empty">Ainda sem ficha técnica do fornecedor.</p>'}
    <label class="btn" style="cursor:pointer">${ic('upload')}Carregar nova versão<input type="file" accept="application/pdf" class="sr" data-act="ft-upload" data-id="${esc(m.id)}"></label>
    ${ftCur && ftCur.status === 'revisao' ? `<div class="stack" style="gap:10px;border-top:1px solid var(--line);padding-top:14px"><div class="row"><h3 style="display:flex;gap:8px;align-items:center">${ic('sparkle')}Análise com IA</h3><button class="btn sm" type="button" style="margin-left:auto" data-act="ai" data-id="${esc(m.id)}" ${ai&&ai.loading?'disabled':''}>${ai&&ai.loading?'A analisar…':ai?'Analisar de novo':'Analisar'}</button></div>
     <div aria-live="polite">${ai&&ai.loading?'<div class="sk"></div>':ai?`<div class="row" style="gap:6px;margin-bottom:8px"><span class="chip ok">${ai.res.filter(r=>r.kind==='same').length} iguais</span><span class="chip bad">${ai.res.filter(r=>r.kind==='diff').length} diferentes</span><span class="chip info">${ai.res.filter(r=>r.kind==='new').length} novos na FT</span></div><table style="font-size:13px"><thead><tr><th>Campo</th><th>PIM</th><th>FT</th></tr></thead><tbody>${ai.res.map(r => `<tr><td>${esc(r.l)}</td><td>${esc(r.pim||'vazio')}</td><td style="${r.kind==='diff'?'color:var(--bad);font-weight:600':r.kind==='new'?'color:var(--sap);font-weight:600':''}">${esc(r.ft)}</td></tr>`).join('')}</tbody></table>`:'<p style="margin:0;font-size:13px;color:var(--muted)">Compara o PDF com os campos do PIM e assinala diferenças.</p>'}</div>
     <div class="row"><button class="btn" type="button" data-act="ft-reject" data-id="${esc(m.id)}">${ic('x')}Rejeitar</button><button class="btn primary" type="button" data-act="ft-approve" data-id="${esc(m.id)}" ${ai&&ai.res&&ai.res.some(r=>r.kind==='diff')?'disabled title="Resolve as diferenças primeiro"':''}>${ic('check')}Aprovar v${esc(ftCur.v)}</button></div></div>` : ''}
   </section>
   <section class="card stack"><h2>Onde é usado</h2>${users.length ? users.map(u => `<a href="#projeto-${esc(u.project)}-${u.key.toLowerCase()}">${esc(state.projects[u.project].code)} · Produto ${u.key} · ${esc(u.name)}</a>`).join('') : '<p style="margin:0;font-size:13px;color:var(--muted)">MPS isolado, sem produto associado.</p>'}</section>
  </aside></div>${d ? saveBar() : ''}`;
}
/* Valores lidos da FT pela última análise (ctx.ai); vazio enquanto não houver análise. */
function aiFt(m){ const cur = m.ft[m.ft.length - 1]; return (cur && cur.vals) || {}; }
function runAi(m){
  const ft = aiFt(m);
  const keys = ['largura','comprimento','papel','idiomas','ean','enrolamento'];
  return keys.map(k => { const def = MPS_FIELDS.find(f => f.k === k); const pim = m.pim[k] || ''; const f = ft[k] !== undefined ? ft[k] : pim; return { k, l: def.l, pim, ft: f || 'n/d', kind: !pim && f ? 'new' : f !== pim ? 'diff' : 'same' }; }).filter(r => r.ft !== 'n/d');
}

function vDuplicar(pid, key){
  const p = state.projects[pid]; const src = p && p.pas.map(id => state.pas[id]).find(a => a.key.toLowerCase() === key); if (!src) return vNotFound();
  const nextKey = String.fromCharCode(65 + p.pas.length);
  const f = ui.form; const ch = ui.dupChoice;
  const changeable = PA_FIELDS.filter(x => ['descritivo','capacidade','um','orgVendas','ean'].includes(x.k)).concat(PA_FIELDS.filter(x => x.k === 'mercado' || x.k === 'cliente'));
  return `<div class="crumb"><a href="#pedidos">Pedidos</a> / <a href="#projeto-${esc(p.id)}-${key}">${esc(p.code)}</a> / Novo produto por cópia</div><div class="head"><h1>Novo produto ${nextKey} por cópia do produto ${src.key}</h1></div>
  <form id="fDup" class="split" data-pid="${esc(p.id)}" data-src="${esc(src.id)}" novalidate><div class="grow stack">
   <section class="card stack"><h2>1. Novo produto</h2><div class="form"><div class="ff w"><label for="d-name">${ic('text')}Nome do produto <span class="req">*</span></label><input class="inp" id="d-name" name="name" autocomplete="off" value="${esc(f.dname || src.name + ' (cópia)')}" ${ui.formErr.dname?'aria-invalid="true" aria-describedby="e-dname"':''}>${ui.formErr.dname?`<span class="err" id="e-dname">${esc(ui.formErr.dname)}</span>`:''}</div></div></section>
   <section class="card stack"><h2>2. O que muda</h2><p style="margin:0;font-size:13px;color:var(--muted)">Os outros campos são copiados do produto ${src.key}. Os campos SAP seguem no pedido aos dados mestre.</p><div class="fields">${changeable.map(x => { const base = (x.src==='SAP'?sapVal(src,x.k):pimVal(src,x.k)) || ''; const v = f['c_'+x.k] !== undefined ? f['c_'+x.k] : base; return `<div class="f ${v!==base?'chg':''}"><label class="l" for="c-${esc(x.k)}">${ic(x.ic)}${esc(x.l)}${x.src==='SAP'?'<span class="sapb">SAP</span>':''}</label><input class="inp" id="c-${esc(x.k)}" data-dupf="${esc(x.k)}" value="${esc(v)}" autocomplete="off"><span class="m">${v!==base?'Era '+esc(base||'vazio'):'Igual ao produto '+src.key}</span></div>`; }).join('')}</div></section>
   <section class="card stack"><h2>3. Lista técnica e MPS</h2><div class="list">${src.bom.map(b => { const m = state.mps[b.mps]; const c = ch[m.id] || 'share'; return `<div class="li"><div class="grow"><div class="sub">${esc(m.type)} · ${esc(m.code||'por criar')}</div><b>${esc(mpsName(m))}</b><div class="sub">${c==='share'?'Partilhado com o produto '+src.key+(m.isNew&&m.step<DONE?' · ainda em desenvolvimento':''):c==='new'?'Novo MPS por cópia, com fluxo próprio':'Não entra no novo produto'}</div></div><div class="seg" role="radiogroup" aria-label="${esc(mpsName(m))}" style="margin-left:0">${[['share','Partilhar'],['new','Novo por cópia'],['drop','Não usar']].map(([v,l]) => `<button type="button" role="radio" aria-pressed="${c===v}" aria-checked="${c===v}" data-act="dup" data-id="${esc(m.id)}" data-v="${esc(v)}">${l}</button>`).join('')}</div></div>`; }).join('')}</div></section>
  </div><aside class="aside"><div class="sticky stack"><section class="card stack"><h2>Resumo</h2>${(() => { const vals = src.bom.map(b => ch[b.mps] || 'share'); return `<div class="row" style="justify-content:space-between"><span>MPS partilhados</span><b>${vals.filter(v=>v==='share').length}</b></div><div class="row" style="justify-content:space-between"><span>MPS novos por cópia</span><b>${vals.filter(v=>v==='new').length}</b></div><div class="row" style="justify-content:space-between"><span>Fora do novo produto</span><b>${vals.filter(v=>v==='drop').length}</b></div>`; })()}</section><button class="btn primary" type="submit">${ic('check')}Criar produto ${nextKey}</button><a class="btn" href="#projeto-${esc(p.id)}-${key}">Cancelar</a></div></aside></form>`;
}

function vNovoPA(pid){
  const p = state.projects[pid]; if (!p) return vNotFound(); const key = String.fromCharCode(65 + p.pas.length); const e = ui.formErr || {};
  const sel = (id, list, ph, inv) => `<select class="inp" id="${esc(id)}" ${inv ? `aria-invalid="true" aria-describedby="e-${esc(id)}"` : ''}>${optSel(list, '', ph)}</select>`;
  return `<div class="crumb"><a href="#pedidos">Pedidos</a> / <a href="#projeto-${esc(p.id)}">${esc(p.code)}</a> / Novo produto</div><div class="head"><div class="ht"><h1>Novo produto ${key}</h1><p>Produto adicionado ao pedido ${esc(p.code)} depois de enviado aos dados mestre</p></div></div>
  <form id="fNovoPA" class="split" data-pid="${esc(p.id)}" novalidate><div class="grow stack">
   <section class="card stack"><h2>Dados do produto</h2><div class="form">
    <div class="ff w"><label for="np-name">${ic('text')}Nome do produto <span class="req">*</span></label><input class="inp" id="np-name" autocomplete="off" ${e.npname ? 'aria-invalid="true" aria-describedby="e-np-name"' : ''}>${e.npname ? `<span class="err" id="e-np-name">${esc(e.npname)}</span>` : ''}</div>
    <div class="ff"><label for="np-mercado">${ic('globe')}Mercado <span class="req">*</span></label>${sel('np-mercado', SAP_LISTS.mercado, 'Escolher…', e.npmercado)}${e.npmercado ? `<span class="err" id="e-np-mercado">${esc(e.npmercado)}</span>` : ''}</div>
    <div class="ff"><label for="np-cliente">${ic('user')}Cliente</label>${sel('np-cliente', SAP_LISTS.cliente, 'Sem cliente definido')}</div>
   </div></section>
   <section class="card stack"><h2>Requisitos para criar em SAP</h2><div class="fields">${reqDefs().map(r => `<div class="f sap"><label class="l" for="np-r-${esc(r.k)}">${ic(r.ic)}${esc(r.l)}<span class="sapb">SAP</span></label>${r.opts ? `<select class="inp" id="np-r-${esc(r.k)}" data-npr="${esc(r.k)}">${r.opts.map(o => `<option value="${esc(o)}" ${o === (r.k === 'ano' ? p.ano || '' : '') ? 'selected' : ''}>${o || 'Escolher…'}</option>`).join('')}</select>` : `<input class="inp" id="np-r-${esc(r.k)}" data-npr="${esc(r.k)}" autocomplete="off" maxlength="${r.max || 60}">`}</div>`).join('')}</div></section>
  </div><aside class="aside"><div class="sticky stack"><section class="card stack"><h2>Ao criar</h2><p style="margin:0;font-size:13px;color:var(--muted)">O produto ${key} fica em “Aguarda SKU” e os dados mestre recebem uma notificação para o criar em SAP. A lista técnica vem do SAP quando o SKU for ligado.</p></section><button class="btn primary" type="submit">${ic('check')}Criar produto ${key}</button><a class="btn" href="#projeto-${esc(p.id)}">Cancelar</a></div></aside></form>`;
}
function vMateriais(){
  const ms = Object.values(state.mps).sort((a,b) => (b.isNew - a.isNew) || a.step - b.step);
  return `<div class="head"><div class="ht"><h1>Materiais</h1><p>${ms.filter(m => m.isNew).length} materiais novos em desenvolvimento e ${ms.filter(m => !m.isNew).length} existentes usados nos projetos</p></div></div><div class="tablebox"><table><thead><tr><th>Material</th><th>Estado</th><th>Passo</th><th style="width:160px">Conclusão</th><th>Usado em</th></tr></thead><tbody>${ms.map(m => `<tr class="click" data-go="mps-${esc(m.id)}"><td><a href="#mps-${esc(m.id)}" style="color:inherit;text-decoration:none"><span style="font-size:12px;color:var(--muted)">${esc(m.type)} · ${esc(m.code||'por criar')}</span><br><b>${esc(mpsName(m))}</b></a></td><td><span class="chip ${m.isNew?'acc':''}">${m.isNew?'Novo':'Existente'}</span></td><td>${m.step>=DONE?'Aprovado':stepLabel(m)}</td><td>${m.isNew ? bar(mpsPct(m)) : ''}</td><td class="tnum">${usedBy(m.id).length || 'Isolado'}</td></tr>`).join('')}</tbody></table></div>`;
}
function vUtilizadores(){
  const us = ctx.users().slice().sort((a, b) => (a.role === 'pending' ? 0 : 1) - (b.role === 'pending' ? 0 : 1) || a.name.localeCompare(b.name, 'pt'));
  const roles = [['pending','Aguarda aprovação'],['admin','Administrador'],['editor','Editor'],['viewer','Só leitura'],['disabled','Sem acesso']];
  return `<div class="head"><div class="ht"><h1>Utilizadores</h1><p>Quem entra pela primeira vez com a conta Microsoft da Sogrape fica a aguardar aprovação e não vê dados até um administrador lhe dar um papel. Os perfis indicam de que tarefas a pessoa trata.</p></div></div>
  <section class="card" style="padding:0"><div class="tablebox" style="border:0"><table><thead><tr><th>Nome</th><th>Email</th><th style="width:190px">Papel</th><th>Perfis</th></tr></thead><tbody>${us.map(u => `<tr><td><b style="font-weight:600">${esc(u.name)}</b>${u.uid === ctx.user.uid ? ' <span class="chip">Tu</span>' : ''}</td><td>${esc(u.email)}</td><td><label class="sr" for="ur-${esc(u.uid)}">Papel de ${esc(u.name)}</label><select class="inp" id="ur-${esc(u.uid)}" data-urole="${esc(u.uid)}" ${u.uid === ctx.user.uid ? 'disabled title="Não podes mudar o teu próprio papel"' : ''}>${roles.map(([v, l]) => `<option value="${v}" ${u.role === v ? 'selected' : ''}>${l}</option>`).join('')}</select></td><td><fieldset style="border:0;margin:0;padding:0"><legend class="sr">Perfis de ${esc(u.name)}</legend>${PROFILES.map(pf => `<label class="ucheck"><input type="checkbox" data-uprof="${esc(u.uid)}" value="${esc(pf)}" ${(u.profiles || []).includes(pf) ? 'checked' : ''}>${esc(pf)}</label>`).join('')}</fieldset></td></tr>`).join('')}</tbody></table></div></section>`;
}
const vNotFound = () => `<div class="card stack"><h1>Não encontrado</h1><p style="margin:0">Este registo não existe ou foi eliminado.</p><a class="btn" href="#pedidos">Voltar aos pedidos</a></div>`;

/* ---------- router ---------- */
let lastRoute = '';
function route(){
  const h = (location.hash || '#pedidos').slice(1);
  let html, nav = 'pedidos', title = 'Pedidos';
  let m;
  try {
  if (h === 'novo-projeto') { html = vNovo(); nav = h; title = 'Novo projeto'; }
  else if ((m = h.match(/^tarefas(?:-(pa|mps|proj)-(\w+))?$/))) { html = vTarefas(m[1], m[2]); nav = 'tarefas'; title = 'Tarefas'; }
  else if (h === 'utilizadores') { html = ctx.isAdmin() ? vUtilizadores() : vNotFound(); nav = 'utilizadores'; title = 'Utilizadores'; }
  else if (h === 'perfis') { html = vPerfis(); nav = 'perfis'; title = 'Perfis e campos'; }
  else if (h === 'materiais') { html = vMateriais(); nav = h; title = 'Materiais'; }
  else if ((m = h.match(/^projeto-(p\d+)(?:-([a-z]))?$/))) { html = vProjeto(m[1], m[2]); title = state.projects[m[1]] ? state.projects[m[1]].name : 'Projeto'; }
  else if ((m = h.match(/^duplicar-(p\d+)-([a-z])$/))) { html = vDuplicar(m[1], m[2]); title = 'Novo produto por cópia'; }
  else if ((m = h.match(/^novopa-(p\d+)$/))) { html = vNovoPA(m[1]); title = 'Novo produto'; }
  else if ((m = h.match(/^mps-(m\d+)$/))) { html = vMps(m[1]); nav = 'materiais'; title = state.mps[m[1]] ? mpsName(state.mps[m[1]]) : 'MPS'; }
  else html = vPedidos();
  } catch (err) { console.error(err); html = `<div class="head"><h1>Não foi possível abrir esta página</h1></div><section class="card stack"><p style="margin:0">Alguns dados desta página estão incompletos. Volta aos pedidos e tenta de novo; se o erro continuar, contacta o suporte do PIM com a referência abaixo.</p><p style="margin:0;font-size:12px;color:var(--muted)" class="tnum">${esc(h)} · ${esc(String(err && err.message || err))}</p><a class="btn primary" href="#pedidos" style="align-self:flex-start">Voltar aos pedidos</a></section>`; }
  const banners = (ctx.canEdit() ? '' : `<div class="banner" role="status">${ic('lock')}A tua conta tem acesso só de leitura. Pede a um administrador do PIM acesso de edição.</div>`) + `<div class="banner" id="staleBanner" role="status" ${ui.stale ? '' : 'hidden'}>${ic('refresh')}Há alterações feitas por outras pessoas.<button class="btn sm" type="button" data-act="refresh-remote">Atualizar</button></div>`;
  main().innerHTML = banners + html;
  setNav(nav); document.title = title + ' · PIM Sogrape';
  const nc = document.getElementById('navCount'); if (nc) nc.textContent = Object.keys(state.projects).length; const nt = document.getElementById('navTasks'); if (nt) nt.textContent = allTasks().filter(t => !t.deps.length).length;
  if (h !== lastRoute) { window.scrollTo(0, 0); lastRoute = h; }
  if (ui.pendingTask) { const t = ui.pendingTask; ui.pendingTask = null; applyTask(t); }
}
function applyTask(t){
  const sk = t.k.replace(/^sap:/, '');
  if (t.kind === 'pa') { const a = state.pas[t.id]; if (!a) return;
    if (t.k === 'sku') { const el = document.getElementById('sku-' + a.id); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); flash(el); } return; }
    const f = PA_FIELDS.find(x => x.k === sk); if (f) ui.tab[a.id] = f.g;
    const base = Object.assign({}, a.pim); if (!a.sap) reqDefs().forEach(r => { base['sap:' + r.k] = sapVal(a, r.k) || ''; }); ui.draft = { type: 'pa', id: a.id, vals: {}, base }; ui.confirm = false; }
  else { const m0 = state.mps[t.id]; if (!m0) return; ui.mtab = ui.mtab || {}; ui.mtab[m0.id] = 'dados'; const base = Object.assign({}, m0.pim); if (!m0.sap) MREQ(m0.type).forEach(r => { base['sap:' + r.k] = (m0.sapDraft || {})[r.k] || m0.pim[r.k] || ''; }); else schemaOf(m0.type).D.concat(schemaOf(m0.type).O).forEach(k => { const f = defOf('mps', k); if (f && f.src === 'SAP') base['sap:' + k] = sapOf(m0, k) || ''; }); ui.draft = { type: 'mps', id: m0.id, vals: {}, base }; ui.confirm = false; }
  if (t.k.startsWith('wf:')) { const m0 = state.mps[t.id]; const wt = wfTask(t.k.slice(3)); const gid = 'wfg-' + wt.id.replace('.', '-');
    if (wt.fields.length && wfState(m0, wt) !== 'blk') { const base = Object.assign({}, m0.pim); if (!m0.sap) MREQ(m0.type).forEach(r => { base['sap:' + r.k] = (m0.sapDraft || {})[r.k] || m0.pim[r.k] || ''; }); ui.draft = { type: 'mps', id: m0.id, vals: {}, base }; ui.confirm = false; }
    else ui.draft = null;
    route(); const g = document.getElementById(gid) || document.getElementById('wfc-' + wt.id.replace('.', '-')); if (g) { g.scrollIntoView({ block: 'start' }); window.scrollBy(0, -12); const inp = [...g.querySelectorAll('input:not([disabled]),select:not([disabled]),textarea')].find(x => !x.value) || g.querySelector('input:not([disabled]),select:not([disabled])'); if (inp) inp.focus({ preventScroll: true }); flash(g); } return; }
  if (t.k === 'step' || t.k === 'ft') { ui.draft = null; route(); const el0 = t.k === 'ft' ? [...document.querySelectorAll('main h2')].find(h => h.textContent.trim() === 'Ficha técnica') : document.querySelector('[data-act=step]'); const tgt = el0 && (t.k === 'ft' ? el0.closest('section') : el0); if (tgt) { tgt.scrollIntoView({ block: 'center' }); if (tgt.focus) tgt.focus({ preventScroll: true }); flash(tgt); } return; }
  route();
  const el = document.getElementById('fld-' + t.k.replace(':', '-'));
  if (el) { el.scrollIntoView({ block: 'center' }); if (!el.disabled) el.focus({ preventScroll: true }); flash(el.closest('.f') || el); }
}
function flash(n){ n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); }
function go(h){ if (location.hash.slice(1) === h) route(); else location.hash = h; }
function leaveGuard(){ if (ui.draft && Object.keys(ui.draft.vals).some(k => ui.draft.vals[k] !== (ui.draft.base[k]||''))) { return true; } return false; }
addEventListener('hashchange', () => { if (ui.draft) { ui.draft = null; ui.confirm = false; } if (!location.hash.startsWith('#novo') && !location.hash.startsWith('#duplicar')) { if (document.getElementById('fNovo')) { collectForm(); const f = ui.form; if (f.draftId || (f.name || '').trim() || (f.items || []).some(it => (it.name || '').trim() || (it.req && (it.req.descSap || '').trim()))) { storeDraft(f); toast('Pedido guardado em rascunho'); } } ui.form = {}; ui.formErr = {}; ui.skuCheck = null; ui.copyCheck = {}; ui.dupChoice = {}; } route(); });
addEventListener('beforeunload', e => { if (leaveGuard()) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const row = e.target.closest('tr[data-go]'); if (row && !e.target.closest('a')) { go(row.dataset.go); return; }
  const el = e.target.closest('[data-act]'); if (!el || el.tagName === 'INPUT') return;
  const act = el.dataset.act, id = el.dataset.id;
  if (act === 'refresh-remote') { ui.stale = false; const y = window.scrollY; route(); window.scrollTo(0, y); }
  else if (act === 'view') { ui.view = el.dataset.v; route(); }
  else if (act === 'clear-filters') { ui.q = ''; ui.fType = ''; ui.fOrigin = ''; route(); }
  else if (act === 'reset') { if (!(ctx.cfg.allowSeed && ctx.isAdmin())) return; modal('Repor dados de exemplo?', 'Apaga todos os dados do ambiente ' + ctx.cfg.envName + ' e volta aos projetos de exemplo.', 'Repor', () => { seed(); state = ctx.store.replaceAll(state); ui.draft = null; toast('Dados de exemplo repostos'); go('pedidos'); }, true); }
  else if (act === 'pa') go(el.dataset.go);
  else if (act === 'tab') { ui.tab[id] = el.dataset.v; route(); }
  else if (act === 'ftype') { collectForm(); if ((ui.form.type || 'Produto') !== el.dataset.v) { ui.form.type = el.dataset.v; if (!CAT_BY_TYPE[ui.form.type].includes(ui.form.origin)) ui.form.origin = ''; ui.form.items = null; ui.form.pmode = ''; ui.form.cp = newCp(); ui.formErr = {}; ui.copyCheck = {}; } route(); }
  else if (act === 'add-item') { collectForm(); ui.form.items.push((ui.form.type || 'Produto') === 'Produto' ? newPaItem() : newMatItem()); ui.form.openItem = ui.form.items.length - 1; route(); const all = document.querySelectorAll('[data-fi$=":name"],[data-fi$=":desc"]'); if (all.length) all[all.length - 1].focus(); }
  else if (act === 'rm-item') { collectForm(); const gone = ui.form.items.splice(+el.dataset.i, 1)[0]; if (gone && gone.srcId && ui.form.cp) ui.form.cp.sel = ui.form.cp.sel.filter(x => x !== gone.srcId); ui.formErr = {}; ui.copyCheck = {}; route(); }
  else if (act === 'wgo' || act === 'wback') { collectForm(); const f = ui.form; f.step = act === 'wback' ? Math.max(0, (f.step || 0) - 1) : +el.dataset.k; ui.formErr = {}; lastRoute = null; route(); }
  else if (act === 'draft-save') { collectForm(); storeDraft(ui.form); route(); toast('Rascunho guardado'); }
  else if (act === 'draft-open') { const dr = (state.drafts || {})[el.dataset.id]; if (dr) { ui.form = JSON.parse(JSON.stringify(dr.form)); ui.formErr = {}; go('novo-projeto'); } }
  else if (act === 'draft-del') { const dr = (state.drafts || {})[el.dataset.id]; if (dr) modal('Apagar rascunho?', 'O rascunho “' + (dr.form.name || 'Sem nome') + '” vai ser apagado e não pode ser recuperado.', 'Apagar', () => { delete state.drafts[dr.id]; save(); route(); toast('Rascunho apagado'); }, true); }
  else if (act === 'acc') { collectForm(); const i = +el.dataset.i; ui.form.openItem = el.getAttribute('aria-expanded') === 'true' ? -1 : i; route(); const h = document.querySelector(`[data-act=acc][data-i="${esc(i)}"]`); if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest' }); } }
  else if (act === 'bomtype-clear') { collectForm(); ui.form.bomType = ''; route(); }
  else if (act === 'pf-filter') { ui.pfFilter = el.dataset.v; route(); }
  else if (act === 'approve') { const pp = state.projects[el.dataset.id]; modal('Aprovar ' + (projType(pp) === 'Produto' ? 'produto' : 'materiais') + '?', 'O projeto ' + pp.code + ' sai do quadro e passa para Produtos criados.', 'Aprovar', () => { pp.approved = true; pp.approvedAt = today(); save(); route(); toast(pp.code + ' aprovado'); }); }
  else if (act === 'unapprove') { const pp = state.projects[el.dataset.id]; pp.approved = false; save(); route(); toast('Aprovação anulada'); }
  else if (act === 'open-task') { e.preventDefault(); ui.pendingTask = { kind: el.dataset.kind, id: el.dataset.id, k: el.dataset.k }; go(el.getAttribute('href').slice(1)); }
  else if (act === 'wf-toggle') { wfCollapsed = !wfCollapsed; try { localStorage.setItem('pim-wf-collapsed', wfCollapsed ? '1' : '0'); } catch (e) {} route(); }
  else if (act === 'handoff') { collectForm(); const f = ui.form; const err = {};
    if (!(f.name || '').trim()) err.name = 'Dá um nome ao projeto.'; if (!f.origin) err.origin = 'Escolhe a categoria do pedido.';
    if (!f.pmode) err.pmode = 'Escolhe se são produtos novos ou por cópia.'; else if (!(f.items || []).length) err[f.pmode === 'Por cópia' ? 'copy' : 'pmode'] = f.pmode === 'Por cópia' ? 'Escolhe pelo menos um produto para copiar.' : 'Adiciona pelo menos um produto.';
    (f.items || []).forEach((it, i) => { if (!(it.name || '').trim()) err[i + '-name'] = 'Dá um nome ao produto.'; if (!(it.mercado || '').trim()) err[i + '-mercado'] = 'Escolhe o mercado do produto.'; });
    if (Object.keys(err).length) { ui.formErr = err; if (err.name || err.origin) f.step = 0; const ek = Object.keys(err).find(k => /^\d+-/.test(k)); if (ek) f.openItem = +ek.split('-')[0]; lastRoute = null; route(); const first = document.querySelector('[aria-invalid=true]'); if (first) first.focus(); return; }
    f.handoff = { by: 'Customer care', at: today() }; f.step = 2; f.maxStep = Math.max(f.maxStep || 0, 2); storeDraft(f); ui.form = {}; ui.formErr = {}; main().innerHTML = ''; go('pedidos'); toast('Pedido registado. O PDM completa a lista técnica'); }
  else if (act === 'fby') { collectForm(); ui.form.by = el.dataset.v; route(); }
  else if (act === 'wlt-sel') { collectForm(); const it = ui.form.items[+el.dataset.i]; ltSwitch(it, +el.dataset.v); ui.formErr = {}; const y0 = window.scrollY; route(); window.scrollTo(0, y0); }
  else if (act === 'wlt-copy') { collectForm(); const it = ui.form.items[+el.dataset.i]; if (!it.lts) it.lts = [{ name: 'Lista técnica 1', bom: it.bom || [] }]; it.lts[it.ltCur || 0].bom = it.bom || []; const cp = JSON.parse(JSON.stringify(it.bom || [])); const name = 'Lista técnica ' + (it.lts.length + 1); it.lts.push({ name, bom: cp }); it.bom = cp; it.ltCur = it.lts.length - 1; ui.formErr = {}; const y0 = window.scrollY; route(); window.scrollTo(0, y0); toast(name + ' criada por cópia. Ajusta os materiais desta alternativa'); }
  else if (act === 'wlt-del') { collectForm(); const it = ui.form.items[+el.dataset.i]; const cur = it.ltCur || 0; const name = it.lts[cur].name; it.lts.splice(cur, 1); it.lts.forEach((l, k) => { l.name = 'Lista técnica ' + (k + 1); }); it.bom = it.lts[0].bom; it.ltCur = 0; if (it.lts.length === 1) delete it.lts; ui.formErr = {}; const y0 = window.scrollY; route(); window.scrollTo(0, y0); toast(name + ' eliminada'); }
  else if (act === 'bom-add-promo') { collectForm(); const r = newMatRow(); r.mode = 'Novo'; r.req.tipoMat = 'Promocional'; r.req.grupo = GRUPO_OF.Promocional; ui.form.items[+el.dataset.i].bom.push(r); route(); }
  else if (act === 'addpa') { ui.addPa = ui.addPa === id ? null : id; route(); }
  else if (act === 'proj-del') { if (!ctx.isAdmin()) return; const pp = state.projects[id]; const pas0 = pp.pas.map(x => state.pas[x]); const skus = pas0.map(a => a.sku).filter(Boolean);
    modal('Eliminar o pedido ' + pp.code + '?', 'O pedido, os produtos e os materiais novos usados só neste pedido são eliminados. Os dados mestre recebem uma notificação' + (skus.length ? ' para tratarem dos SKU já criados (' + skus.join(', ') + ').' : '.'), 'Eliminar', () => {
      const mids = projMps(pp).filter(m => m.isNew).map(m => m.id); pp.pas.forEach(x => delete state.pas[x]); delete state.projects[pp.id];
      mids.forEach(mid => { if (!usedBy(mid).length && !Object.values(state.projects).some(x => (x.loose || []).includes(mid))) delete state.mps[mid]; });
      state.adhoc = (state.adhoc || []).filter(x => x.kind === 'pa' ? state.pas[x.eid] : state.mps[x.eid]);
      notify('Dados mestre', 'Pedido ' + pp.code + ' eliminado', pp.name + (skus.length ? '. SKU já criados: ' + skus.join(', ') + '.' : '. Ainda sem SKU criados.') + ' ' + mids.length + ' ' + (mids.length === 1 ? 'material novo' : 'materiais novos') + ' no pedido.');
      save(); ui.addPa = null; go('pedidos'); toast('Pedido ' + pp.code + ' eliminado. Os dados mestre foram notificados'); }, true); }
  else if (act === 'notif-read') { const x = (state.notifs || []).find(y => y.id === id); if (x) x.read = true; save(); const y0 = window.scrollY; route(); window.scrollTo(0, y0); }
  else if (act === 'ah-open') { ui.ahOpen = el.dataset.v; const y0 = window.scrollY; route(); window.scrollTo(0, y0); const n = document.getElementById('ah-k'); if (n) n.focus({ preventScroll: true }); }
  else if (act === 'ah-add') { const k = document.getElementById('ah-k').value; if (!k) { toast('Escolhe o campo a confirmar'); document.getElementById('ah-k').focus(); return; }
    const x = { id: ctx.newId('h'), by: ctx.user.name, kind: el.dataset.kind, eid: id, k, profile: document.getElementById('ah-p').value, note: document.getElementById('ah-n').value.trim(), created: today(), done: false };
    state.adhoc = state.adhoc || []; state.adhoc.push(x); const ow = document.getElementById('ah-o').value.trim(); if (ow) { state.owners = state.owners || {}; state.owners['adhoc:' + x.id] = ow; }
    ui.ahOpen = ''; save(); const y0 = window.scrollY; route(); window.scrollTo(0, y0); toast('Pedido de confirmação criado para ' + x.profile); }
  else if (act === 'adhoc-done') { const x = (state.adhoc || []).find(y => y.id === id); if (x) { x.done = true; x.doneAt = today(); const def = x.k ? defOf(x.kind, x.k) : null; logIt(x.kind, x.eid, 'confirm', 'Confirmação: ' + (def ? def.l : 'dados'), '', 'Confirmado por ' + x.profile); } save(); const y0 = window.scrollY; route(); window.scrollTo(0, y0); toast('Confirmação registada'); }
  else if (act === 'set-code') { const m = state.mps[id]; const inp = document.getElementById('mcode-' + id); const v = (inp.value || '').trim();
    if (!/^\d{4}-\d{4}$/.test(v)) { toast('Usa o formato do SAP, por exemplo 1500-9321'); inp.focus(); return; }
    if (Object.values(state.mps).some(x => x.code === v)) { toast('O código ' + v + ' já está noutro material'); inp.focus(); return; }
    m.code = v; m.sap = Object.assign({ descSap: (m.pim.descSug || m.type).toUpperCase().slice(0, 40), tipoMat: m.type, unidade: 'UN', grupo: GRUPO_OF[m.type] || '' }, m.sapDraft || {}, { code: v, status: 'Z1 · bloqueado compra' });
    if (isLabelWf(m)) { m.wf = m.wf || {}; m.wf['3'] = today(); wfSync(m); } else if (m.step === 0) m.step = nextStep(m);
    logIt('mps', m.id, 'code', 'Código SAP', '', v); save(); route(); toast('Código ' + v + ' guardado'); }
  else if (act === 'lt-sel') { ui.ltSel = ui.ltSel || {}; ui.ltSel[id] = +el.dataset.v; const y0 = window.scrollY; route(); window.scrollTo(0, y0); }
  else if (act === 'lt-add') { const a = state.pas[id]; a.altBoms = a.altBoms || []; const src = +el.dataset.v === 0 ? a.bom : a.altBoms[+el.dataset.v - 1].bom; const name = 'Lista técnica ' + (a.altBoms.length + 2); a.altBoms.push({ id: 'lt' + Date.now().toString(36), name, bom: src.map(b => Object.assign({}, b)) }); ui.ltSel = ui.ltSel || {}; ui.ltSel[id] = a.altBoms.length; logIt('pa', id, 'lt', 'Lista técnica', '', name + ' criada'); save(); const y0 = window.scrollY; route(); window.scrollTo(0, y0); toast(name + ' criada a partir da lista atual'); }
  else if (act === 'lt-main') { const a = state.pas[id]; const k = +el.dataset.v - 1; const alt = a.altBoms[k]; const oldName = a.bomName || 'Lista técnica 1'; const tmp = a.bom; a.bom = alt.bom; alt.bom = tmp; a.bomName = alt.name; alt.name = oldName; ui.ltSel[id] = 0; logIt('pa', id, 'lt', 'Lista técnica principal', oldName, a.bomName); save(); const y0 = window.scrollY; route(); window.scrollTo(0, y0); toast(a.bomName + ' é agora a principal'); }
  else if (act === 'lt-del') { const a = state.pas[id]; const k = +el.dataset.v - 1; const alt = a.altBoms[k]; modal('Eliminar a ' + alt.name + '?', 'A lista técnica alternativa é eliminada deste produto. A lista principal não muda.', 'Eliminar', () => { a.altBoms.splice(k, 1); ui.ltSel[id] = 0; logIt('pa', id, 'lt', 'Lista técnica', alt.name, 'eliminada'); save(); route(); toast(alt.name + ' eliminada'); }, true); }
  else if (act === 'lt-rm') { const a = state.pas[id]; const alt = a.altBoms[+el.dataset.v - 1]; const b = alt.bom.splice(+el.dataset.j, 1)[0]; logIt('pa', id, 'lt', alt.name + ': material', mpsName(state.mps[b.mps]), 'removido'); save(); const y0 = window.scrollY; route(); window.scrollTo(0, y0); }
  else if (act === 'mtab') { ui.mtab = ui.mtab || {}; ui.mtab[id] = el.dataset.v; route(); }
  else if (act === 'pt-area') { ui.ptA = ui.ptA === el.dataset.v ? '' : el.dataset.v; const y = window.scrollY; route(); window.scrollTo(0, y); }
  else if (act === 'pt-sel') { ui.ptSel = ui.ptSel || {}; ui.ptSel[el.dataset.p] = ui.ptSel[el.dataset.p] === el.dataset.v ? null : el.dataset.v; const y = window.scrollY; route(); window.scrollTo(0, y); const n = document.querySelector(`[data-act=pt-sel][data-v="${esc(el.dataset.v)}"]`); if (n) n.focus({ preventScroll: true }); }
  else if (act === 'ptab') { ui.ptab = el.dataset.v; route(); }
  else if (act === 'pmode') { collectForm(); const f = ui.form; if (f.pmode !== el.dataset.v) { f.pmode = el.dataset.v; f.cp = newCp(); f.items = f.pmode === 'Novo' ? [newPaItem()] : []; ui.formErr = {}; } route(); }
  else if (act === 'copy-all' || act === 'copy-none') { collectForm(); const f = ui.form; if (act === 'copy-none') f.cp.sel = []; else copyResults(f.cp).forEach(x => { if (!f.cp.sel.includes(x.id)) f.cp.sel.push(x.id); }); syncSel(f); route(); }
  else if (act === 'line-add') { collectForm(); const u = nuid(); ui.form.items.forEach(it => { it.bom = it.bom || []; it.bom.push(Object.assign(newMatRow(), { uid: u, ord: Date.now() })); }); ui.formErr = {}; route(); const sel = document.querySelectorAll('.bomm tbody tr'); const last = sel[sel.length - 1]; if (last) { const x = last.querySelector('select'); if (x) x.focus(); } }
  else if (act === 'line-rm') { collectForm(); const l = lineOf(ui.form, el.dataset.line); if (l) Object.keys(l.rows).forEach(i => { const it = ui.form.items[+i]; it.bom = it.bom.filter(r => r !== l.rows[i]); }); ui.formErr = {}; route(); }
  else if (act === 'bom-add') { collectForm(); ui.form.items[+el.dataset.i].bom.push(newMatRow()); route(); }
  else if (act === 'bom-rm') { collectForm(); ui.form.items[+el.dataset.i].bom.splice(+el.dataset.j, 1); ui.formErr = {}; route(); }
  else if (act === 'mmode') { collectForm(); const o = pathObj(el.dataset.path); if (o) { o.mode = el.dataset.v; if (o.mode === 'Novo por cópia' && !o.copyCode && o.matCode && !o.matCode.startsWith('f:')) { o.copyCode = o.matCode; prefillCopy(o, o.copyCode); } } route(); }
  else if (act === 'check-sku') { collectForm(); const sku = (ui.form.sku||'').trim(); if (!sku) { ui.formErr.sku = ''; toast('Escreve um SKU para validar'); return; } ui.skuCheck = 'loading'; route(); let r = null; try { r = await ctx.sap.lookupSku(sku); } catch (err) { console.error(err); toast('Não foi possível consultar o SAP. Tenta de novo.'); } ui.skuCheck = { ok: !!r, sku }; route(); }
  else if (act === 'pa-edit') { const pa0 = state.pas[id]; const base = Object.assign({}, pa0.pim); if (!pa0.sap) reqDefs().forEach(r => { base['sap:' + r.k] = sapVal(pa0, r.k) || ''; }); ui.draft = { type:'pa', id, vals:{}, base }; ui.confirm = false; if (['mps','tarefas','historico'].includes(ui.tab[id]||'mps')) ui.tab[id] = 'geral'; route(); }
  else if (act === 'mps-edit') { ui.mtab = ui.mtab || {}; ui.mtab[id] = 'dados'; const m0 = state.mps[id]; const base = Object.assign({}, m0.pim); if (!m0.sap) MREQ(m0.type).forEach(r => { base['sap:' + r.k] = (m0.sapDraft || {})[r.k] || m0.pim[r.k] || ''; }); else schemaOf(m0.type).D.concat(schemaOf(m0.type).O).forEach(k => { const f = defOf('mps', k); if (f && f.src === 'SAP') base['sap:' + k] = sapOf(m0, k) || ''; }); ui.draft = { type:'mps', id, vals:{}, base }; ui.confirm = false; route(); }
  else if (act === 'cancel') { const n = Object.keys(ui.draft.vals).filter(k => ui.draft.vals[k] !== (ui.draft.base[k]||'')).length; if (n) { ui.confirm = true; } else ui.draft = null; route(); }
  else if (act === 'keep') { ui.confirm = false; route(); }
  else if (act === 'discard') { ui.draft = null; ui.confirm = false; route(); toast('Alterações descartadas'); }
  else if (act === 'save') { const d = ui.draft; const tgt = d.type === 'pa' ? state.pas[d.id] : state.mps[d.id]; const n = Object.keys(d.vals).filter(k => d.vals[k] !== (d.base[k]||'')).length;
    Object.keys(d.vals).filter(k => d.vals[k] !== (d.base[k] || '')).forEach(k => { const fk = k.replace(/^sap:/, ''); const def = defOf(d.type, fk); logIt(d.type, d.id, fk, def ? def.l : fk, d.base[k] || '', d.vals[k]); }); Object.keys(d.vals).forEach(k => { if (k.startsWith('sap:')) { if (d.type === 'mps' && tgt.sap) tgt.sap[k.slice(4)] = d.vals[k]; else { tgt.sapDraft = tgt.sapDraft || {}; tgt.sapDraft[k.slice(4)] = d.vals[k]; } } else tgt.pim[k] = d.vals[k]; }); ui.draft = null; if (d.type === 'mps' && ui.ai[d.id] && ui.ai[d.id].res) ui.ai[d.id] = { res: runAi(tgt) }; save(); route(); toast(n === 1 ? '1 alteração guardada' : n + ' alterações guardadas'); }
  else if (act === 'use-ft') { ui.draft.vals[el.dataset.k] = el.dataset.v; route(); }
  else if (act === 'link') {
    const a = state.pas[id]; const inp = document.getElementById('sku-' + id); const sku = inp.value.trim(); const msg = document.getElementById('linkmsg-' + id);
    if (!sku) { msg.textContent = 'Escreve o SKU criado em SAP.'; inp.focus(); return; }
    if (Object.values(state.pas).some(x => x.sku === sku)) { msg.textContent = 'O SKU ' + sku + ' já está ligado a outro produto.'; return; }
    el.disabled = true; el.innerHTML = ic('link') + 'A ler do SAP…'; msg.textContent = 'A ler do SAP o material, a lista técnica e os MPS…';
    let r = null; try { r = await ctx.sap.lookupSku(sku); } catch (err) { console.error(err); el.disabled = false; el.innerHTML = ic('link') + 'Ligar ao SAP'; msg.textContent = 'Não foi possível consultar o SAP. Tenta de novo.'; return; }
    if (!r) { el.disabled = false; el.innerHTML = ic('link') + 'Ligar ao SAP'; msg.textContent = 'O SKU ' + sku + ' não existe no SAP.' + (ctx.sap.testSkus.length ? ' Livres para testar: ' + ctx.sap.testSkus.join(', ') + '.' : ''); return; }
    const keepPrev = a.bom.slice(); linkSku(a, sku);
    keepPrev.forEach(b => { const mm = state.mps[b.mps]; if (!mm.code && !a.bom.some(x => x.mps === mm.id)) { const same = a.bom.find(x => state.mps[x.mps].type === mm.type && state.mps[x.mps].isNew); if (same) { const t = state.mps[same.mps]; t.pim = Object.assign({}, mm.pim, t.pim); t.step = Math.max(t.step, mm.step); delete state.mps[mm.id]; } } });
    logIt('pa', a.id, 'sku', 'SKU', '', sku); save(); ui.tab[id] = 'mps'; route(); toast('SKU ' + sku + ' ligado. ' + a.bom.length + ' componentes importados do SAP');
  }
  else if (act === 'sync') { el.disabled = true; const a = state.pas[id]; let r = null; try { r = await ctx.sap.lookupSku(a.sku); } catch (err) { console.error(err); } if (!r) { el.disabled = false; toast('Não foi possível ler o SKU ' + a.sku + ' do SAP.'); return; } a.sap = Object.assign({}, r.fields); save(); route(); toast('Dados do SAP atualizados'); }
  else if (act === 'wf-done') { const m = state.mps[id]; const t = wfTask(el.dataset.t); m.wf = m.wf || {};
    if (t.auto === 'wine') { const w = wineOf(m)[0]; if (w) { if (!m.pim.codVinho) m.pim.codVinho = w.code || ''; if (!m.pim.grauQual) m.pim.grauQual = wineVal(w, 'grau') || ''; } }
    const dm = wfDepsMissing(m, t); if (dm.length) { toast('Aguarda: ' + dm.join(', ')); return; }
    const miss = wfFieldsMissing(m, t); if (miss.length) { save(); route(); toast('Falta: ' + miss.join(', ')); return; }
    if (t.auto === 'code' && !m.code) { m.code = '1500-' + (9300 + Number(state.seq % 100)); m.sap = Object.assign({ descSap: (m.pim.descSug || m.type).toUpperCase().slice(0,40), tipoMat: m.type, unidade: 'UN', grupo: GRUPO_OF[m.type] || '' }, m.sapDraft || {}, { code: m.code, status: 'Z1 · bloqueado' }); }
    if (t.auto === 'unblock' && m.sap) m.sap.status = 'Z0 · desbloqueado';
    m.wf[t.id] = today(); wfSync(m); logIt('mps', m.id, 'wf', 'Tarefa ' + t.id + ' · ' + t.n, '', 'Concluída'); save(); route(); toast('Tarefa ' + t.id + ' concluída' + (t.st ? '. Estado do material: ' + t.st.split(' · ')[1] : '')); }
  else if (act === 'step') {
    const m = state.mps[id]; const s0 = STEPS[m.step]; const miss = stepMissing(m);
    if (miss.length) { toast('Para concluir ' + s0[1] + ' falta: ' + miss.slice(0, 4).join(', ') + (miss.length > 4 ? ' e mais ' + (miss.length - 4) : '')); return; }
    if (m.step === 0 && !m.code) { m.code = '1500-' + (9300 + Number(state.seq % 100)); m.sap = Object.assign({ descSap: (m.pim.descSug || m.type).toUpperCase().slice(0,40), tipoMat: m.type, unidade: 'UN', grupo: GRUPO_OF[m.type] || '' }, m.sapDraft || {}, { code: m.code, status: 'Z1 · bloqueado compra' }); }
    logIt('mps', m.id, 'step', 'Fase ' + s0[1], '', 'Concluída'); m.step = nextStep(m); save(); route(); toast(m.step >= DONE ? 'Material aprovado' : 'Fase ' + s0[1] + ' concluída');
  }
  else if (act === 'ft-open') { try { const url = await ctx.fileUrl(el.dataset.path); window.open(url, '_blank', 'noopener'); } catch (err) { console.error(err); toast('Não foi possível abrir o PDF.'); } }
  else if (act === 'ai') { ui.ai[id] = { loading: true }; route(); const m = state.mps[id]; try { const vals = await ctx.ai.analyze(m); const cur = m.ft[m.ft.length - 1]; if (cur) { cur.vals = vals; cur.analyzedAt = new Date().toISOString(); cur.analyzedBy = ctx.user.name; } save(); ui.ai[id] = { res: runAi(m) }; } catch (err) { console.error(err); delete ui.ai[id]; toast('Não foi possível analisar a ficha técnica. ' + (err && err.message ? err.message : '')); } route(); }
  else if (act === 'ft-approve') { const m = state.mps[id]; m.ft[m.ft.length-1].status = 'aprovada'; delete ui.ai[id]; save(); route(); toast('Ficha técnica aprovada'); }
  else if (act === 'ft-reject') { const m = state.mps[id]; m.ft[m.ft.length-1].status = 'rejeitada'; m.ft[m.ft.length-1].note = 'Pedida nova versão'; delete ui.ai[id]; save(); route(); toast('Versão rejeitada. Pede uma nova versão ao fornecedor'); }
  else if (act === 'dup') { collectDup(); ui.dupChoice[id] = el.dataset.v; route(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.tq !== undefined) { ui.tQ = t.value; const pos = t.selectionStart; route(); const n = document.querySelector('[data-tq]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } return; }
  if (t.dataset.copyq !== undefined) { ui.form.cp.fQ = t.value; document.getElementById('cres').innerHTML = copyList(ui.form.cp); return; }
  if (t.id === 'q') { ui.q = t.value; document.getElementById('results').innerHTML = vResults(); }
  else if (t.dataset.draft && ui.draft) {
    ui.draft.vals[t.dataset.draft] = t.value;
    const n = Object.keys(ui.draft.vals).filter(k => ui.draft.vals[k] !== (ui.draft.base[k]||'')).length;
    const l = document.getElementById('sbLabel'), b = document.getElementById('sbSave');
    if (l) l.textContent = n ? `${n} ${n===1?'alteração':'alterações'} por guardar` : 'Sem alterações'; if (b) b.disabled = !n;
    const box = t.closest('.f'); const changed = t.value !== (ui.draft.base[t.dataset.draft]||''); box.classList.toggle('chg', changed);
  }
});
document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.pt) { ui.ptOpen = ui.ptOpen || {}; ui.ptOpen[d.dataset.pt] = d.open; } }, true);
document.addEventListener('focusin', e => {
  const t = e.target; if (t.tagName === 'SELECT' && t.dataset.fi && /[.:]matCode$/.test(t.dataset.fi) && document.getElementById('fNovo')) { collectForm(); const path = t.dataset.fi.replace(/[.:]matCode$/, ''); const o = pathObj(path); if (o && (o.fromNew || (o.matCode || '').startsWith('f:'))) t.innerHTML = sharedOpts(path, o.matCode); }
});
document.addEventListener('change', async e => {
  { const u = e.target; if (u.dataset && (u.dataset.urole || u.dataset.uprof)) { if (!ctx.isAdmin()) return; const uid = u.dataset.urole || u.dataset.uprof; const patch = u.dataset.urole ? { role: u.value } : { profiles: [...document.querySelectorAll(`[data-uprof="${esc(uid)}"]:checked`)].map(x => x.value) }; try { await ctx.updateUser(uid, patch); toast('Utilizador atualizado'); } catch (err) { console.error(err); toast('Não foi possível atualizar o utilizador.'); route(); } return; } }
  const t = e.target;
  if (t.id === 'fType') { ui.fType = t.value; document.getElementById('results').innerHTML = vResults(); }
  else if (t.dataset.fi && /(^|\.)copyCode$/.test(t.dataset.fi.split(':')[1] || '') ) {
    collectForm(); const path = t.dataset.fi.replace(/\.copyCode$/, '').replace(/:copyCode$/, ''); prefillCopy(pathObj(path), t.value);
    route();
  }
  else if (t.dataset.fi && /[.:]req\.tipoMat$/.test(t.dataset.fi)) {
    collectForm(); const o = pathObj(t.dataset.fi.replace(/[.:]req\.tipoMat$/, '')); if (o && t.value && !(o.req.grupo||'').trim() && GRUPO_OF[t.value]) o.req.grupo = GRUPO_OF[t.value];
    const fi = t.dataset.fi; route(); const n = document.querySelector(`[data-fi="${esc(fi)}"]`); if (n) n.focus();
  }
  else if (t.dataset.line && (t.dataset.lsel || t.dataset.lmode !== undefined || t.dataset.lc !== undefined)) {
    collectForm(); const f = ui.form; const l = lineOf(f, t.dataset.line); if (!l) return; const rows = lineRows(l);
    if (t.dataset.lsel) { const k = t.dataset.lsel; rows.forEach(r => { if (k === 'tipoMat') r.req.tipoMat = t.value; else r[k] = t.value; if (k === 'copyCode') prefillCopy(r, t.value); }); }
    else if (t.dataset.lmode !== undefined) { const v = t.value; const u = nuid();
      rows.forEach(r => { if (v === 'Existente') { r.matCode = r.copyCode || r.matCode || ''; r.mode = 'Existente'; r.uid = u; } else { const was = r.mode; r.mode = v; if (was === 'Existente') r.uid = u; if (v === 'Novo por cópia' && !r.copyCode && r.matCode && !r.matCode.startsWith('f:')) { r.copyCode = r.matCode; prefillCopy(r, r.copyCode); } } }); }
    else { const i = +t.dataset.lc; const it = f.items[i]; const r0 = l.rows[i]; const rep0 = l.rep;
      if (!t.checked && r0) { if (r0.mode !== 'Existente' && (r0.copyCode || r0.matCode)) { r0.mode = 'Existente'; r0.matCode = r0.copyCode || r0.matCode; r0.uid = nuid(); } else it.bom = it.bom.filter(r => r !== r0); }
      else if (t.checked && !r0) { const base = rep0.copyCode || rep0.matCode; const ex = rep0.mode !== 'Existente' && base ? it.bom.find(r => r.mode === 'Existente' && r.matCode === base) : null;
        if (ex) Object.assign(ex, { mode: rep0.mode, uid: rep0.uid, copyCode: rep0.copyCode, changes: rep0.changes, req: JSON.parse(JSON.stringify(rep0.req)), qtyOrig: ex.qty });
        else it.bom.push(Object.assign(JSON.parse(JSON.stringify(rep0)), { uid: rep0.mode === 'Existente' && rep0.matCode ? nuid() : rep0.uid, qty: rep0.mode === 'Existente' ? (rep0.qty || '') : '', qtyOrig: '', src: false })); } }
    const y = window.scrollY; const fid0 = t.dataset.lc !== undefined ? null : t.dataset.line; route(); window.scrollTo(0, y);
    if (t.dataset.lc !== undefined) { const nl = document.querySelector(`[data-lc="${esc(t.dataset.lc)}"][data-line="${CSS.escape(t.dataset.line)}"]`); if (nl) nl.focus({ preventScroll: true }); }
  }
  else if (t.dataset.ptf !== undefined) { ui.ptF = t.value; const y = window.scrollY; route(); window.scrollTo(0, y); const n = document.getElementById('ptF'); if (n) n.focus(); }
  else if (t.dataset.tf) { ui[t.dataset.tf] = t.value; const y = window.scrollY; route(); window.scrollTo(0, y); const n = document.getElementById(t.id); if (n) n.focus(); }
  else if (t.dataset.owner !== undefined) { state.owners = state.owners || {}; const v = t.value.trim(); if (v) state.owners[t.dataset.owner] = v; else delete state.owners[t.dataset.owner]; save(); toast(v ? 'Owner: ' + v : 'Tarefa sem owner'); }
  else if (t.dataset.ltq) { const [aid, li, j] = t.dataset.ltq.split(':'); const alt = state.pas[aid].altBoms[+li - 1]; const b = alt.bom[+j]; const q = parseFloat(t.value.replace(',', '.')); if (!(q > 0)) { toast('Indica uma quantidade maior que zero'); t.value = String(b.qty).replace('.', ','); return; } logIt('pa', aid, 'lt', alt.name + ': quantidade de ' + mpsName(state.mps[b.mps]), String(b.qty).replace('.', ','), String(q).replace('.', ',')); b.qty = q; save(); }
  else if (t.dataset.ltadd) { if (!t.value) return; const [aid, li] = t.dataset.ltadd.split(':'); const alt = state.pas[aid].altBoms[+li - 1]; const mid = t.value.startsWith('m:') ? t.value.slice(2) : mpsFromSap(t.value); if (alt.bom.some(b => b.mps === mid)) { toast('Esse material já está nesta lista'); t.value = ''; return; } alt.bom.push({ mps: mid, qty: 1 }); logIt('pa', aid, 'lt', alt.name + ': material', '', mpsName(state.mps[mid]) + ' adicionado'); save(); const y0 = window.scrollY; route(); window.scrollTo(0, y0); toast('Material adicionado à ' + alt.name); }
  else if (t.dataset.fprof) { state.fieldProfile = state.fieldProfile || {}; state.fieldProfile[t.dataset.fprof] = t.value; save(); const y = window.scrollY; route(); window.scrollTo(0, y); toast('Campo atribuído a ' + t.value); }
  else if (t.dataset.bomok !== undefined) { collectForm(); const f = ui.form; f.bomOk = f.bomOk || {}; const i = +t.dataset.bomok; if (t.checked) f.bomOk[i] = bomSig(f.items[i]); else delete f.bomOk[i]; if (ui.formErr.bomcheck && allBomChecked(f)) delete ui.formErr.bomcheck; const y = window.scrollY; route(); window.scrollTo(0, y); const n = document.querySelector(`[data-bomok="${esc(i)}"]`); if (n) n.focus({ preventScroll: true }); }
  else if (t.dataset.bomtype !== undefined) { collectForm(); ui.form.bomType = t.value; route(); const n = document.getElementById('bomType'); if (n) n.focus(); }
  else if (t.dataset.share !== undefined) {
    collectForm(); const k = +t.dataset.share; const it = ui.form.items[k]; const code = 'f:' + t.dataset.uid; it.bom = it.bom || [];
    if (t.checked) { if (!it.bom.some(y => y.matCode === code)) it.bom.push(Object.assign(newMatRow(), { mode: 'Existente', matCode: code })); toast('Associado ao produto ' + String.fromCharCode(65 + k) + '. Indica a quantidade nesse produto'); }
    else it.bom = it.bom.filter(y => y.matCode !== code);
    const y0 = window.scrollY; route(); window.scrollTo(0, y0); const nn = document.querySelector(`[data-share="${esc(k)}"][data-uid="${esc(t.dataset.uid)}"]`); if (nn) nn.focus({ preventScroll: true });
  }
  else if (t.dataset.mmode) {
    collectForm(); const o = pathObj(t.dataset.mmode); if (o && t.value === 'Novo de outro produto') { o.mode = 'Existente'; o.fromNew = true; o.matCode = ''; } else if (o) { if (o.fromNew || (o.matCode || '').startsWith('f:')) { o.fromNew = false; o.matCode = ''; } o.mode = t.value; if (o.mode === 'Novo por cópia' && !o.copyCode && o.matCode && !o.matCode.startsWith('f:')) { o.copyCode = o.matCode; prefillCopy(o, o.copyCode); } }
    const fi = t.id; const y = window.scrollY; route(); window.scrollTo(0, y); const nn = document.getElementById(fi); if (nn) nn.focus({ preventScroll: true });
  }
  else if (t.dataset.copyf) { ui.form.cp[t.dataset.copyf] = t.value; document.getElementById('cres').innerHTML = copyList(ui.form.cp); }
  else if (t.dataset.copysel !== undefined) {
    collectForm(); const f = ui.form; const sid = t.value;
    if (t.checked) { if (!f.cp.sel.includes(sid)) f.cp.sel.push(sid); } else f.cp.sel = f.cp.sel.filter(x => x !== sid);
    syncSel(f); if (t.checked) f.openItem = f.items.findIndex(x => x.srcId === sid); if (ui.formErr.copy) delete ui.formErr.copy;
    const box0 = document.getElementById('cres'); const sc = box0 ? box0.scrollTop : 0; const y = window.scrollY; route(); window.scrollTo(0, y); const box = document.getElementById('cres'); if (box) box.scrollTop = sc; const cb = document.querySelector(`[data-copysel][value="${esc(sid)}"]`); if (cb) cb.focus({ preventScroll: true });
  }
  else if (t.id === 'n-ano') {
    const prev = ui.form.ano || ''; collectForm(); const v = ui.form.ano || ''; const upd = o => { if (o && o.req && (!o.req.ano || o.req.ano === prev)) o.req.ano = v; };
    (ui.form.items || []).forEach(it => { upd(it); (it.bom || []).forEach(r => { if (r.mode !== 'Existente') upd(r); }); });
    const y = window.scrollY; route(); window.scrollTo(0, y); const n = document.getElementById('n-ano'); if (n) n.focus({ preventScroll: true });
  }
  else if (t.id === 'fOrigin') { ui.fOrigin = t.value; document.getElementById('results').innerHTML = vResults(); }
  else if (t.dataset.draft && ui.draft) { t.dispatchEvent(new Event('input', { bubbles: true })); const k0 = t.dataset.draft.replace(/^sap:/, ''); if (Object.values(DEPS).some(v => v.includes('pa:' + k0))) { const y = window.scrollY; const ae = document.activeElement && document.activeElement.id; route(); window.scrollTo(0, y); const n = ae && document.getElementById(ae); if (n) n.focus({ preventScroll: true }); } }
  else if (t.dataset.act === 'ft-upload' && t.files && t.files[0]) { const file = t.files[0]; if (file.type && file.type !== 'application/pdf') { toast('A ficha técnica tem de ser um PDF.'); return; } if (file.size > 20 * 1024 * 1024) { toast('O PDF tem mais de 20 MB.'); return; } const m = state.mps[t.dataset.id]; const v = (m.ft.length ? m.ft[m.ft.length-1].v : 0) + 1; t.disabled = true; toast('A carregar a versão ' + v + '…'); let path = null; try { path = await ctx.uploadFt(m.id, v, file); } catch (err) { console.error(err); t.disabled = false; toast('Não foi possível carregar o PDF. Tenta de novo.'); return; } m.ft.push(Object.assign({ v, name: file.name, date: today(), status: 'revisao', by: ctx.user.name }, path ? { path } : {})); delete ui.ai[m.id]; logIt('mps', m.id, 'ft', 'Ficha técnica', '', 'v' + v + ' · ' + file.name); save(); route(); toast('Versão ' + v + ' carregada. Já a podes analisar com IA'); }
});
function pathObj(path){ const [i, rest] = path.split(':'); let o = ui.form.items && ui.form.items[+i]; if (rest) rest.split('.').forEach(k => { o = o && o[k]; }); return o; }
function storeDraft(f){ state.drafts = state.drafts || {}; if (!f.draftId) f.draftId = 'd' + Date.now().toString(36); const now = new Date(); f.savedAt = now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }); state.drafts[f.draftId] = { id: f.draftId, updated: now.toISOString(), form: JSON.parse(JSON.stringify(f)) }; save(); }
function collectForm(){ const f = document.getElementById('fNovo'); if (!f) return; ['name','origin','due','ano'].forEach(k => { const el = f.elements[k]; if (el) ui.form[k] = el.value; }); f.querySelectorAll('[data-fi]').forEach(el => { const [i, rest] = el.dataset.fi.split(':'); let o = ui.form.items[+i]; if (!o) return; const parts = rest.split('.'); for (let k = 0; k < parts.length - 1; k++) { o = o[parts[k]]; if (!o) return; } o[parts[parts.length - 1]] = el.value; }); const lf = f.querySelectorAll('[data-lf]'); if (lf.length) { const L = bomLines(ui.form); lf.forEach(el => { const l = L.find(x => x.key === el.dataset.line); if (!l) return; lineRows(l).forEach(r => { if (el.dataset.lf === 'changes') r.changes = el.value; else r.req[el.dataset.lf] = el.value; }); }); } }
function collectDup(){ const f = document.getElementById('fDup'); if (!f) return; ui.form.dname = f.elements.name.value; f.querySelectorAll('[data-dupf]').forEach(i => { ui.form['c_' + i.dataset.dupf] = i.value; }); }
document.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'fNovo') {
    collectForm(); const f = ui.form, t = f.type || 'Produto'; const err = {};
    if (!f.name || !f.name.trim()) err.name = 'Dá um nome ao projeto.';
    if (!f.origin) err.origin = 'Escolhe a categoria do pedido.';
    const used = new Set(Object.values(state.pas).map(x => x.sku).filter(Boolean));
    if (t === 'Produto') f.items.forEach(it => { if (!it.lts || it.lts.length < 2) return; it.lts[it.ltCur || 0].bom = it.bom; const bad = bm => (bm || []).some(r => (r.mode === 'Existente' ? !r.matCode : (r.mode === 'Novo por cópia' && !r.copyCode) || !(r.req.descSap || '').trim() || !r.req.tipoMat) || !(parseFloat(String(r.qty || '').replace(',', '.')) > 0)); if (bad(it.bom)) return; const k = it.lts.findIndex(l => bad(l.bom)); if (k >= 0) ltSwitch(it, k); });
    f.items.forEach((it, i) => {
      const allNew = {}; f.items.forEach(x => (x.bom || []).forEach(r => { if (r.mode !== 'Existente') allNew[r.uid] = r; }));
      const matErr = r => r.mode === 'Existente' ? (!r.matCode ? (r.fromNew ? 'Escolhe o material novo de outro produto.' : 'Escolhe o material existente.') : r.matCode.startsWith('f:') && !allNew[r.matCode.slice(2)] ? 'O material novo escolhido já não existe. Escolhe outro.' : '') : r.mode === 'Novo por cópia' && !r.copyCode ? 'Escolhe o material a copiar.' : (!(r.req.descSap||'').trim() || !r.req.tipoMat ? 'Indica pelo menos a descrição SAP e o tipo de material.' : '');
      if (t === 'Materiais') { const m0 = matErr(it); if (m0) err[i+'-mat'] = m0; return; }
      (it.bom || []).forEach((r, j) => { const m0 = matErr(r) || (!(parseFloat(String(r.qty||'').replace(',', '.')) > 0) ? 'Indica a quantidade.' : ''); if (m0) err[i+'-bom-'+j] = m0; });
      if (!it.name.trim()) err[i+'-name'] = 'Dá um nome ao produto.';
      if (!(it.mercado||'').trim()) err[i+'-mercado'] = 'Escolhe o mercado do produto.';
    });
    if (t === 'Produto' && !f.pmode) err.pmode = 'Escolhe se são produtos novos ou por cópia.';
    else if (t === 'Produto' && f.pmode === 'Por cópia' && !f.items.length) err.copy = 'Escolhe pelo menos um produto para copiar.';
    const stepOf = k => ['name','origin','due'].includes(k) ? 0 : (k === 'pmode' || k === 'copy' || /-(name|mercado|mat)$/.test(k)) ? 1 : 2;
    const last = t === 'Produto' ? 3 : 2; const st = Math.min(f.step || 0, last);
    if (st < last) { const se = {}; Object.keys(err).forEach(k => { if (stepOf(k) === st) se[k] = err[k]; }); ui.formErr = se;
      if (Object.keys(se).length) { const ek = Object.keys(se).find(k => /^\d+-/.test(k)); if (ek) f.openItem = +ek.split('-')[0]; route(); const first = document.querySelector('[aria-invalid=true]'); if (first) first.focus(); return; }
      f.step = st + 1; f.maxStep = Math.max(f.maxStep || 0, f.step); lastRoute = null; route(); const h = document.querySelector('.wiz'); if (h) h.focus(); return; }
    ui.formErr = err;
    if (!Object.keys(err).length && !allBomChecked(f)) { ui.formErr = { bomcheck: 'Verifica todas as listas técnicas antes de criar o projeto.' }; route(); const x = document.querySelector('[data-bomok]:not(:checked)'); if (x) { x.closest('label').scrollIntoView({ block: 'center' }); x.focus({ preventScroll: true }); } return; }
    if (Object.keys(err).length) { f.step = Math.min(...Object.keys(err).map(stepOf)); const ek = Object.keys(err).find(k => stepOf(k) === f.step && /^\d+-/.test(k)); if (ek) f.openItem = +ek.split('-')[0]; lastRoute = null; route(); const first = document.querySelector('[aria-invalid=true]'); if (first) first.focus(); return; }
    let code; try { code = await ctx.store.nextProjectCode(new Date().getFullYear()); } catch (err) { console.error(err); toast('Não foi possível gerar o código do projeto. Tenta de novo.'); return; } const id = nextId('p');
    const p = state.projects[id] = { id, kind: t, code, name: f.name.trim(), origin: f.origin, ano: f.ano || '', owner: ctx.user.name, due: f.due, created: today(), pas: [], loose: [] };
    const pickMps = v => v.startsWith('m:') ? v.slice(2) : mpsFromSap(v);
    const rowsByUid = {}; (f.items || []).forEach(x => ltsOf(x).forEach(l => (l.bom || []).forEach(r => { if (r.uid && !rowsByUid[r.uid]) rowsByUid[r.uid] = r; }))); const made = {};
    const createMps = r => { if (r.mode === 'Existente' && r.matCode.startsWith('f:')) return createMps(rowsByUid[r.matCode.slice(2)]); if (r.mode === 'Existente') return pickMps(r.matCode); if (r.uid && made[r.uid]) return made[r.uid]; const mid0 = createNew(r); if (r.uid) made[r.uid] = mid0; return mid0; };
    const createNew = r => { const base = r.mode === 'Novo por cópia' ? state.mps[pickMps(r.copyCode)] : null; const mid = nextId('m'); const req = {}; const mt = (r.req.tipoMat || '').trim() || (base && base.type) || 'Contrarrótulo'; const keep = reqKeysOf(mt); Object.keys(r.req).forEach(k => { if (keep.includes(k) && (r.req[k]||'').trim()) req[k] = r.req[k].trim(); }); state.mps[mid] = { id: mid, code: null, type: mt, isNew: true, step: 0, sap: null, sapDraft: req, pim: Object.assign({}, base && !LABEL_TYPES.includes(mt) ? base.pim : {}, { descSug: req.descSap || '', ref: base ? base.code : '', alteracoes: r.changes || '' }), ft: [], wf: {}, copyOf: base ? base.id : null }; if (base && LABEL_TYPES.includes(mt)) { const nm = state.mps[mid]; delete nm.sapDraft.ano; copyLabelFields(base, nm); if (f.ano) nm.sapDraft.ano = f.ano; } return mid; };
    if (t === 'Materiais') f.items.forEach(it => { p.loose.push(createMps(it)); });
    else { let kIdx = 0; f.items.forEach(it => {
      const mk = (name, req, src, bom) => { const skuCopia = src ? (src.sku || 'Sem SKU') + ' · ' + src.name : ''; const aid = nextId('a'); const a = state.pas[aid] = { id: aid, project: id, key: String.fromCharCode(65 + kIdx++), name, sku: null, sap: null, sapDraft: req, pim: { mercado: (it.mercado||'').trim(), cliente: (it.cliente||'').trim(), tipoProduto: it.mode, skuCopia, alteracoes: it.mode === 'Por cópia' ? it.changes.trim() : '' }, bom, copyOf: src ? src.id : null }; p.pas.push(aid); return a; };
      const clean = o => { const r = {}; Object.keys(o).forEach(k => { if ((o[k]||'').trim()) r[k] = o[k].trim(); }); return r; };
      const ls = ltsOf(it); const toBom = rows => (rows || []).map(r => ({ mps: createMps(r), qty: parseFloat(String(r.qty).replace(',', '.')) || 1 }));
      const a0 = mk(it.name.trim(), clean(it.req), it.srcId ? state.pas[it.srcId] : null, toBom(ls[0].bom));
      if (ls.length > 1) { a0.bomName = ls[0].name; a0.altBoms = ls.slice(1).map((l, k) => ({ id: 'lt' + Date.now().toString(36) + k, name: l.name, bom: toBom(l.bom) })); }
    }); }
    if (f.draftId && state.drafts) delete state.drafts[f.draftId];
    save(); ui.form = {}; ui.formErr = {}; toast('Projeto ' + p.code + ' criado'); go('projeto-' + id);
  }
  if (e.target.id === 'fNovoPA') {
    const fm = e.target; const p = state.projects[fm.dataset.pid]; const name = document.getElementById('np-name').value.trim(); const mercado = document.getElementById('np-mercado').value; const err = {};
    if (!name) err.npname = 'Dá um nome ao produto.'; if (!mercado) err.npmercado = 'Escolhe o mercado do produto.';
    if (Object.keys(err).length) { ui.formErr = err; route(); const first = document.querySelector('[aria-invalid=true]'); if (first) first.focus(); return; }
    const req = {}; fm.querySelectorAll('[data-npr]').forEach(x => { if (x.value.trim()) req[x.dataset.npr] = x.value.trim(); });
    const key = String.fromCharCode(65 + p.pas.length); const aid = nextId('a');
    state.pas[aid] = { id: aid, project: p.id, key, name, sku: null, sap: null, sapDraft: req, pim: { mercado, cliente: document.getElementById('np-cliente').value, tipoProduto: 'Novo', skuCopia: '', alteracoes: '' }, bom: [], copyOf: null };
    p.pas.push(aid); notify('Dados mestre', 'Novo produto no pedido ' + p.code, 'Produto ' + key + ' · ' + name + ' (' + mercado + '), adicionado depois do envio. Aguarda criação do SKU.');
    save(); ui.formErr = {}; ui.addPa = null; toast('Produto ' + key + ' criado. Os dados mestre foram notificados'); go('projeto-' + p.id + '-' + key.toLowerCase()); return;
  }
  if (e.target.id === 'fDup') {
    collectDup(); const fm = e.target; const p = state.projects[fm.dataset.pid]; const src = state.pas[fm.dataset.src];
    if (!ui.form.dname || !ui.form.dname.trim()) { ui.formErr = { dname: 'Dá um nome ao novo produto.' }; route(); document.getElementById('d-name').focus(); return; }
    const key = String.fromCharCode(65 + p.pas.length); const aid = nextId('a');
    const sapDraft = Object.assign({}, src.sap || src.sapDraft || {}); const pim = Object.assign({}, src.pim);
    Object.keys(ui.form).filter(k => k.startsWith('c_')).forEach(k => { const fk = k.slice(2); const def = PA_FIELDS.find(x => x.k === fk); if (def.src === 'SAP') sapDraft[fk] = ui.form[k]; else pim[fk] = ui.form[k]; });
    Object.assign(pim, { tipoProduto: 'Por cópia', skuCopia: src.sku || '', alteracoes: Object.keys(ui.form).filter(k => k.startsWith('c_')).map(k => { const d = PA_FIELDS.find(x => x.k === k.slice(2)); const base = (d.src==='SAP'?sapVal(src,d.k):pimVal(src,d.k))||''; return ui.form[k] !== base ? d.l + ': ' + ui.form[k] : ''; }).filter(Boolean).join(' · ') });
    const bom = [];
    src.bom.forEach(b => { const c = ui.dupChoice[b.mps] || 'share'; if (c === 'drop') return; if (c === 'share') { bom.push(Object.assign({}, b)); return; } const o = state.mps[b.mps]; const mid = nextId('m'); state.mps[mid] = { id: mid, code: null, type: o.type, isNew: true, step: 1, sap: null, sapDraft: {}, pim: Object.assign({}, LABEL_TYPES.includes(o.type) ? {} : o.pim, { descSug: mpsName(o) + ' ' + key, ref: o.code || '' }), ft: [], wf: {}, copyOf: o.id }; if (LABEL_TYPES.includes(o.type)) { state.mps[mid].step = 0; copyLabelFields(o, state.mps[mid]); } bom.push({ mps: mid, qty: b.qty }); });
    state.pas[aid] = { id: aid, project: p.id, key, name: ui.form.dname.trim(), sku: null, sap: null, sapDraft, pim, bom, copyOf: src.id };
    p.pas.push(aid); notify('Dados mestre', 'Novo produto no pedido ' + p.code, 'Produto ' + key + ' · ' + ui.form.dname.trim() + ', por cópia do produto ' + src.key + '. Aguarda criação do SKU.'); save(); ui.form = {}; ui.formErr = {}; ui.dupChoice = {}; toast('Produto ' + key + ' criado. Fica a aguardar SKU'); go('projeto-' + p.id + '-' + key.toLowerCase());
  }
});
const fillPeople = () => { document.getElementById('peopleList').innerHTML = PEOPLE().map(x => `<option value="${esc(x)}">`).join(''); };
fillPeople(); ctx.onUsersChange(() => { fillPeople(); if (!editing()) { const y = window.scrollY; route(); window.scrollTo(0, y); } });
/* Alterações de outros utilizadores: redesenha, exceto se houver edição ou formulário aberto. */
let remoteT = null; ui.stale = false;
const editing = () => !!(ui.draft || document.getElementById('fNovo') || document.getElementById('fDup') || document.getElementById('fNovoPA') || (document.activeElement && document.activeElement.matches && document.activeElement.matches('input,textarea,select')));
ctx.store.onRemoteChange(() => { clearTimeout(remoteT); remoteT = setTimeout(() => { if (editing()) { ui.stale = true; const b = document.getElementById('staleBanner'); if (b) b.hidden = false; return; } ui.stale = false; const y = window.scrollY; route(); window.scrollTo(0, y); }, 200); });
state = ctx.store.state;
if (ctx.store.isEmpty() && ctx.cfg.allowSeed && ctx.isAdmin()) { seed(); state = ctx.store.replaceAll(state); }
route();
}
