/* Catálogo do domínio PIM: definição de campos, esquemas por tipo de material,
   workflow de rotulagem (WF_PIM) e regras puras. Extraído do MVP (mvp/index.html)
   sem alterar comportamento. Não depende de estado global nem do DOM. */
/* ---------- field definitions ---------- */
export const PA_GROUPS = [['geral','Geral','file'],['mps','Lista técnica e MPS','layers'],['logistica','Logística','truck'],['producao','Produção','factory'],['registos','Registos e legal','shield'],['comercial','Comercial e SAP','receipt'],['documentos','Documentos','file']];
export const F = (k,l,g,src,req,ic,who) => ({k,l,g,src,req,ic,who});
export const PA_FIELDS = [
  Object.assign(F('tipoProduto','Tipo de produto','geral','PIM',1,'tag','PDM'),{opts:['','Novo','Por cópia']}), F('skuCopia','Produto de origem','geral','PIM',0,'copy','PDM'), F('alteracoes','Alterações ao original','geral','PIM',0,'pencil','PDM'),
  F('descritivo','Descritivo','geral','SAP',1,'text'),
  F('ano','Ano de colheita','geral','SAP',1,'cal'), F('capacidade','Capacidade','geral','SAP',1,'bottle'),
  F('hierarquia','Hierarquia de produto','geral','SAP',1,'tree'), F('um','Unidade de medida','geral','SAP',1,'hash'), F('status','Status SAP','geral','SAP',0,'pulse'),
  F('grau','Grau','geral','PIM',1,'percent','Enologia'), F('mercado','Mercado','geral','PIM',1,'globe','PDM'), F('cliente','Cliente','geral','PIM',0,'user','PDM'),
  F('caixasFiada','Caixas por fiada','logistica','SAP',1,'grid'), F('fiadas','Nº de fiadas','logistica','SAP',1,'grid'), F('palete','Palete','logistica','SAP',1,'pallet'),
  F('ean','EAN13 garrafa','logistica','SAP',1,'barcode'), F('dimensoes','Dimensões da caixa','logistica','PIM',1,'ruler','Logística'), F('itf','ITF14 caixa','logistica','PIM',1,'barcode','Dados mestre'),
  F('tempoEM','Tempo EM','producao','SAP',1,'clock'), F('versaoCustos','Versão para custos','producao','SAP',0,'euro'), F('mrp','MRP','producao','SAP',0,'cal'),
  F('cadencia','Cadência e roteiros','producao','PIM',1,'gauge','Produção'), F('cotas','Cotas de rotulagem','producao','PIM',0,'ruler','Produção'),
  F('correlativa','Correlativa','registos','PIM',1,'hash','Planeamento'), F('registo','Registo do produto','registos','PIM',1,'stamp','PDM'), F('pautal','Código pautal','registos','PIM',1,'hash','Dados mestre'),
  F('gtin','GTIN sync-pt','registos','PIM',0,'barcode','Dados mestre'), F('legais','Requisitos legais do mercado','registos','PIM',0,'shield','PDM'),
  F('orgVendas','Organização de vendas','comercial','SAP',0,'building'), F('canal','Canal de distribuição','comercial','SAP',0,'route'), F('iva','Taxa de IVA','comercial','SAP',0,'percent'), F('edaa','EDAA','comercial','SAP',0,'receipt'),
  F('phc','PHC','comercial','PIM',0,'database','Logística'),
  F('foto','Foto do produto','documentos','PIM',0,'image','Marketing'), F('fichaProduto','Ficha do produto','documentos','PIM',0,'file','PDM'), F('nutricional','Informação nutricional','documentos','PIM',0,'file','Enologia'), F('ingredientes','Ingredientes','documentos','PIM',1,'leaf','Enologia'), F('qrcode','QR code (e-label)','documentos','PIM',1,'qr','Marketing'), F('arteFinal','Arte final (Wrike)','documentos','PIM',0,'link','Marketing')
];
export const MPS_GROUPS = [['ident','Identificação'],['vinho','Dados do vinho'],['materia','Matéria-prima e dimensões'],['conteudo','Conteúdo do rótulo'],['producao','Produção e bobine'],['compliance','Compliance e embalagem (PPWR)']];
export const M = (k,l,g,src,req,ic,opts) => ({k,l,g,src,req,ic,opts});
export const MPS_FIELDS = [
  M('code','Código SAP','ident','SAP',1,'hash'), M('descSap','Descrição SAP','ident','SAP',1,'text'), M('hier','Hierarquia SAP','ident','SAP',1,'tree'), M('tipoMat','Tipo de material','ident','SAP',1,'tag'), M('unidade','Unidade base','ident','SAP',1,'hash'), M('grupo','Grupo de mercadorias','ident','SAP',1,'tag'), M('modelo','Modelo da garrafa','ident','SAP',1,'bottle'), M('decoracao','Decoração','ident','SAP',0,'brush'), M('capMat','Capacidade','ident','SAP',1,'bottle'), M('fecho','Tipo de fecho','ident','SAP',1,'lock'), M('status','Status SAP','ident','SAP',0,'pulse'),
  M('ref','Código de referência','ident','PIM',0,'hash'), M('descSug','Descrição sugerida','ident','PIM',0,'text'), M('alteracoes','Alterações ao original','ident','PIM',0,'pencil'),
  M('papel','Matéria-prima','materia','PIM',1,'sheet',['','Wine White WS 80 g','Wine Ivory Felt 90 g','PP branco 60 µm','Cartão canelado B','Vidro flint']), M('tipoRot','Tipo','materia','PIM',0,'tag',['','Autocolante (AUT)','Convencional (CONV)','Não aplicável']),
  M('largura','Largura','materia','PIM',1,'ruler'), M('comprimento','Comprimento','materia','PIM',1,'ruler'), M('peso','Peso','materia','PIM',0,'weight'), M('acabamentos','Acabamentos e cores','materia','PIM',0,'palette'),
  M('mercado','Mercado','conteudo','SAP',1,'globe'), M('cliente','Cliente','conteudo','SAP',0,'user'), M('selo','Selo','conteudo','SAP',0,'stamp'), M('qr','QR code','conteudo','SAP',0,'qr'), M('grau','Grau','conteudo','SAP',0,'percent'), M('ano','Ano de colheita','conteudo','SAP',0,'cal'),
  M('ingredientes','Ingredientes','vinho','PIM',1,'leaf'), M('castas','Castas','vinho','PIM',1,'leaf'), M('energia','Valor energético','vinho','PIM',1,'zap'), M('acucares','Açúcares','vinho','PIM',1,'cube'),
  M('qrcode','QR code gerado','conteudo','PIM',1,'qr'), M('legais','Checklist de requisitos legais','conteudo','PIM',1,'shield'),
  M('ean','Código de barras','conteudo','PIM',0,'barcode'), M('idiomas','Idiomas','conteudo','PIM',0,'translate'), M('cert','Certificações','conteudo','PIM',0,'badge'),
  M('enrolamento','Sentido de enrolamento','producao','PIM',0,'rotate',['','Posição 1','Posição 2','Posição 3','Posição 4','Posição 5','Posição 6','Posição 7','Posição 8']), M('bobine','Diâmetro da bobine','producao','PIM',0,'ruler'), M('linhas','Linhas aptas','producao','PIM',0,'factory'),
  M('embalagem','Tipo de embalagem','compliance','PIM',1,'box',['','Primária','Secundária','Terciária']), M('reciclado','% material reciclado','compliance','PIM',0,'recycle'), M('reciclab','Reciclabilidade','compliance','PIM',0,'recycle',['','Reciclável','Parcialmente','Não reciclável']), M('fornecedor','Fornecedor','compliance','PIM',1,'building'),
  /* Campos por tipo, segundo PIM_CAMPOS_MPS.xlsx */
  M('docTec','Documentação técnica','compliance','PIM',1,'file'), M('protocolo','Protocolo de ensaio','compliance','PIM',0,'file'), M('substituto','Material substituto','pedido','PIM',0,'swap'),
  M('materiaPrima','Matéria-prima','materia','PIM',0,'sheet'), M('tipoMaterial','Tipo de material (composição)','materia','PIM',0,'sheet'),
  M('modeloVed','Modelo de vedante','pedido','PIM',1,'cork',['','ROLHA - NATURAL - CLASSE','ROLHA - TÉCNICA - SAFE','BARTOP - NATURAL - CLASSE','BARTOP - TÉCNICA - SAFE','BARTOP VIDRO','CARICA','SCREWCAP','MUSELET']),
  M('decVed','Decoração','pedido','PIM',0,'brush',['','Sem decoração','BARTOP MADEIRA','BARTOP PLÁSTICO']),
  M('tipoMarcacao','Tipo de marcação','materia','PIM',0,'stamp',['','Fogo','Laser']), M('marcacao','Marcação','materia','PIM',0,'stamp'),
  M('altura','Altura (mm)','materia','PIM',1,'ruler'), M('diametro','Diâmetro (mm)','materia','PIM',1,'ruler'), M('bartopAlt','Altura bartop (mm)','materia','PIM',0,'ruler'), M('bartopDiam','Diâmetro bartop (mm)','materia','PIM',0,'ruler'),
  M('espClasse','Especificações de classe','compliance','PIM',0,'badge'), M('tratamento','Tipo de tratamento','producao','PIM',0,'drop2'), M('lavagem','Tipo de lavagem','producao','PIM',0,'droplet',['','NAT1','NAT2','CLEAN 0']),
  M('normaRosca','Norma da rosca','materia','PIM',1,'ruler'), M('tipoCor','Tipo de cor','materia','PIM',0,'palette',['','Standard (por fornecedor)','Específico']),
  M('brimful','Brimful capacity (ml)','materia','PIM',1,'bottle'), M('nivelEnch','Nível de enchimento (mm)','materia','PIM',0,'ruler'), M('diamMax','Diâmetro máximo (mm)','materia','PIM',1,'ruler'),
  M('paletizacao','Paletização','producao','PIM',1,'pallet'), M('co2','Máx. CO2 (g/L)','materia','PIM',1,'bubbles'), M('headspace','Headspace (%)','materia','PIM',1,'percent'), M('diamGargalo','Diâmetro interno do gargalo (mm)','materia','PIM',1,'ruler'),
  M('codMarisa','Código marisa','materia','PIM',1,'hash'), M('diamMarisa','Diâmetro da marisa (mm)','materia','PIM',1,'ruler'), M('cotaMin','Cota mínima de rotulagem (mm)','producao','PIM',1,'ruler'), M('cotaMax','Cota máxima de rotulagem (mm)','producao','PIM',1,'ruler'),
  M('regiaoRot','Região de rotulagem (mm)','producao','PIM',1,'ruler'), M('altCapsula','Altura máxima da cápsula (mm)','producao','PIM',1,'ruler'),
  M('cartaCor','Carta de cor','conteudo','PIM',1,'palette'), M('grauQual','Grau: qual?','conteudo','PIM',1,'percent'), M('confAlim','Conformidade alimentar','compliance','PIM',1,'shield'), M('espacamento','Espaçamento','producao','PIM',1,'ruler'), M('nCores','Nº de cores','materia','PIM',1,'palette'),
  M('modeloCaixa','Modelo de caixa','pedido','PIM',1,'box'), M('refCartao','Referência de cartão','materia','PIM',1,'sheet'), M('composicao','Composição do cartão','materia','PIM',1,'sheet'), M('papelExt','Papel exterior (cor)','materia','PIM',1,'palette'), M('comportamento','Características de comportamento','materia','PIM',1,'gauge'), M('canelura','Sentido da canelura','materia','PIM',0,'ruler',['','Vertical','Horizontal']),
  M('compInt','Comprimento interior','materia','PIM',1,'ruler'), M('largInt','Largura interior','materia','PIM',1,'ruler'), M('altInt','Altura interior','materia','PIM',1,'ruler'), M('compExt','Comprimento exterior','materia','PIM',1,'ruler'), M('largExt','Largura exterior','materia','PIM',1,'ruler'), M('altExt','Altura exterior','materia','PIM',1,'ruler'), M('espessura','Espessura','materia','PIM',1,'ruler'),
  M('patilha','Patilha de colagem','producao','PIM',1,'sheet'), M('vincos','Vincos','producao','PIM',1,'ruler'), M('tipoImpressao','Tipo de impressão','materia','PIM',1,'brush'), M('itf','Código de barras ITF14','conteudo','PIM',0,'barcode'), M('cola','Cola','materia','PIM',0,'drop2'), M('pctCartao','% cartão','compliance','PIM',0,'percent'),
  M('refMadeira','Referência da madeira','pedido','PIM',1,'sheet'), M('cantoneiras','Cantoneiras','materia','PIM',1,'box'), M('fechoMad','Tipo de fecho','materia','PIM',1,'lock'), M('materiaisDif','Materiais diferentes','materia','PIM',1,'layers'),
  M('tipoGarrafa','Tipo de garrafa','materia','PIM',0,'bottle'), M('mercados','Mercados','conteudo','PIM',0,'globe'), M('outrosMat','Outros materiais','materia','PIM',0,'layers'), M('janelaCR','Janela "CR"','materia','PIM',0,'image'), M('elemAdic','Elementos adicionais de packaging','materia','PIM',0,'layers'),
  M('escoarStock','Material antigo: escoar stock?','pedido','PIM',0,'archive',['','Sim','Não']), M('ftCliente','FT aprovada pelo cliente? (S/N)','pedido','PIM',1,'check',['','Sim','Não']), M('grauImp','Grau (S/N)','pedido','PIM',1,'percent',['','Sim','Não']), M('codVinho','Código do vinho','vinho','PIM',1,'hash'),
  M('diamTopo','Diâmetro topo (mm)','materia','PIM',0,'ruler'), M('diamBase','Diâmetro base (mm)','materia','PIM',0,'ruler'), M('furos','Furos no topo','materia','PIM',0,'grid'), M('h3','H3','materia','PIM',0,'ruler'), M('marcTopo','Marcação topo','materia','PIM',0,'stamp')
];
/* Fase de cada campo por tipo de material: P = Pedido, D = Desenvolvimento (posterior), O = opcional */
export const ROT = { P: ['ref','descSug','substituto','hier','capMat','mercado','cliente','selo','tipoRot','qr','grauImp','ano','embalagem','confAlim','ftCliente'], D: ['fornecedor','acabamentos','nCores','papel','largura','comprimento','peso','enrolamento','bobine','espacamento','linhas','codVinho','grauQual','ean','cert','idiomas','cartaCor'], O: ['escoarStock','qrcode'] };
export const COPY_ROT = ['hier','capMat','mercado','cliente','selo','tipoRot','qr','embalagem','confAlim','ftCliente','acabamentos','nCores','ean','cert','idiomas','enrolamento','bobine','espacamento','linhas','cartaCor','papel','largura','comprimento','peso'];
/* regras de cópia do rótulo (WF_PIM, 0 · Pedido): copia os campos acima; código de referência = código do material copiado; limpa descrição sugerida, material substituto, escoar stock, grau (S/N), ano, fornecedor e código do vinho */
export function copyLabelFields(base, nm){ nm.sapDraft = nm.sapDraft || {}; COPY_ROT.forEach(k => { const v = (base.sap && base.sap[k]) || (base.sapDraft || {})[k] || base.pim[k] || ''; if (!v) return; const def = defOf('mps', k); if (def && def.src === 'SAP') { if (!nm.sapDraft[k]) nm.sapDraft[k] = v; } else nm.pim[k] = v; }); nm.pim.ref = base.code || nm.pim.ref || ''; }
export const ROLHA = { P: ['descSug','ref','modeloVed','decVed'], D: ['altura','diametro','hier','peso','docTec','fornecedor','normaRosca','reciclado'], O: ['acabamentos','tipoMarcacao','marcacao','bartopAlt','bartopDiam','espClasse','tratamento','lavagem','tipoCor','protocolo'] };
export const CAIXAS = ['compInt','largInt','altInt','compExt','largExt','altExt'];
export const TYPE_SCHEMA = {
  'Rótulo': ROT, 'Contrarrótulo': ROT, 'Rolha': ROLHA, 'Cápsula roscada': ROLHA,
  'Garrafa': { P: ['descSug','ref','modelo','decoracao','capMat','fecho'], D: ['hier','brimful','peso','altura','diamMax','docTec','fornecedor','paletizacao','co2','headspace','diamGargalo','codMarisa','diamMarisa','cotaMin','cotaMax','regiaoRot','altCapsula','normaRosca','reciclado'], O: ['nivelEnch','protocolo'] },
  'Caixa cartão': { P: ['descSug','ref','mercado','modeloCaixa'], D: ['refCartao','composicao','reciclado','papelExt','comportamento'].concat(CAIXAS, ['espessura','patilha','vincos','tipoImpressao','nCores','fornecedor']), O: ['canelura','peso','docTec','cert','ean','itf','cola','pctCartao'] },
  'Caixa de madeira': { P: ['descSug','ref','refMadeira','mercado'], D: ['reciclado','cert'].concat(CAIXAS, ['peso','cantoneiras','fechoMad','tipoMarcacao','acabamentos','materiaisDif','fornecedor']), O: ['docTec'] },
  'IGB / Pack / Tubo': { P: ['descSug','ref'], D: [], O: ['tipoGarrafa'].concat(CAIXAS, ['espessura','peso','tipoMaterial','mercados','outrosMat','tipoImpressao','nCores','acabamentos','cantoneiras','cert','ean','qrcode','janelaCR','fornecedor','docTec','elemAdic','reciclado','reciclab']) },
  'Expositor': { P: ['descSug','ref'], D: [], O: ['materiaPrima'] },
  'Cápsula decorativa': { P: ['descSug','ref'], D: [], O: ['materiaPrima','tipoMaterial','altura','diamTopo','diamBase','furos','tipoImpressao','acabamentos','h3','fornecedor','marcTopo','reciclado','reciclab'] },
  'Vinho': { P: ['descSug','ref','hier','grau','ano'], D: ['ingredientes','castas','energia','acucares'], O: [] },
  'Divisória': { P: ['descSug','ref'], D: [], O: ['fornecedor','docTec'] },
  'Palete': { P: ['descSug','ref'], D: [], O: ['fornecedor'] },
  'Promocional': { P: ['descSug','ref'], D: ['fornecedor'], O: ['tipoImpressao','docTec','elemAdic'] }
};
export const BASE_KEYS = ['code','descSap','tipoMat','unidade','grupo','status','alteracoes'];
export const schemaOf = t => TYPE_SCHEMA[t] || { P: ['descSug','ref'], D: [], O: [] };
export const stageOf = (t, k) => { const sc = schemaOf(t); return sc.P.includes(k) ? 'P' : sc.D.includes(k) ? 'D' : sc.O.includes(k) ? 'O' : null; };
export const STAGE_LABEL = { P: 'Pedido', D: 'Desenvolvimento', O: 'Opcional' };
PA_FIELDS.forEach(f => f.kind = 'pa'); MPS_FIELDS.forEach(f => f.kind = 'mps');
export const SAP_LISTS = {
  ano: ['2021','2022','2023','2024','2025','2026'],
  capacidade: ['18,7 cl','25 cl','37,5 cl','50 cl','75 cl','150 cl','300 cl'],
  hierarquia: ['Vinhos > VV > Gazela','Vinhos > Rosé > Mateus','Vinhos > Douro > Papa Figo','Vinhos > Douro > Esteva','Vinhos > Douro > Casa Ferreirinha','Vinhos > Alentejo > Herdade do Peso','Vinhos > Dão > Quinta dos Carvalhais','Vinhos > Porto > Sandeman'],
  um: ['CX · 6 un.','CX · 12 un.','CX · 24 un.','UN'],
  orgVendas: ['SG01','SG02','SG03'],
  tipoMat: ['Vinho','Contrarrótulo','Rótulo','Garrafa','Rolha','Cápsula roscada','Cápsula decorativa','Caixa cartão','Caixa de madeira','Divisória','IGB / Pack / Tubo','Expositor','Palete','Promocional'],
  hier: ['Vinho > Granel','Rotulagem > CR > AUT','Rotulagem > CR > CONV','Rotulagem > RT > AUT','Rotulagem > RT > CONV','Embalagem > Caixas','Embalagem > Divisórias','Vidro > Bordalesa','Vidro > Mateus','Rolhas > Naturais','Rolhas > Técnicas','Cápsulas > Roscadas','Cápsulas > Decorativas','Embalagem > Caixas de madeira','Embalagem > IGB / Pack / Tubo','Expositores','Logística > Paletes','Promocionais > Merchandising'],
  unidade: ['UN','MIL','L','KG'],
  mercado: ['Portugal','Neutro','EUA','Canadá','Brasil','Reino Unido','Alemanha','Japão','Angola'],
  cliente: ['Sem cliente','Evaton Inc.','LCBO','SAQ','Zahil','Majestic','Pingo Doce'],
  selo: ['Sem selo','Selo integrado','Selo aplicado'],
  qr: ['Sim','Não'],
  grau: ['11%','11,5%','12%','12,5%','13%','13,5%','14%','14,5%','15%','19%','20%'],
  modelo: ['Bordalesa 75 cl','Bordalesa 37,5 cl','Borgonhesa 75 cl','Renana 75 cl','Mateus cantil 75 cl','Porto 75 cl'],
  decoracao: ['Sem decoração','Serigrafia','Gravação em relevo','Pintura','Sleeve'],
  capMat: ['18,7 cl','25 cl','37,5 cl','50 cl','75 cl','150 cl','300 cl'],
  fecho: ['Rolha natural','Rolha técnica','Rolha sintética','Rosca (BVS)','Cápsula coroa'],
  grupo: ['V01 · Vinho','R01 · Rotulagem','E01 · Embalagem cartão','G01 · Vidro','F01 · Rolhas e cápsulas','L01 · Logística','P01 · Promocionais']
};
export const GRUPO_OF = { 'Promocional':'P01 · Promocionais', 'Vinho':'V01 · Vinho', 'Contrarrótulo':'R01 · Rotulagem', 'Rótulo':'R01 · Rotulagem', 'Caixa cartão':'E01 · Embalagem cartão', 'Divisória':'E01 · Embalagem cartão', 'Garrafa':'G01 · Vidro', 'Rolha':'F01 · Rolhas e cápsulas', 'Cápsula roscada':'F01 · Rolhas e cápsulas', 'Cápsula decorativa':'F01 · Rolhas e cápsulas', 'Caixa de madeira':'E01 · Embalagem cartão', 'IGB / Pack / Tubo':'E01 · Embalagem cartão', 'Expositor':'L01 · Logística', 'Palete':'L01 · Logística' };
export const CAT_BY_TYPE = { Produto: ['NPD','Mudança de colheita','Nova encomenda','Legislação','Novo Distribuidor','DAP'], Materiais: ['Melhoria de materiais','Legislação','Novo material'] };
export const CATEGORIAS = [...new Set([...CAT_BY_TYPE.Produto, ...CAT_BY_TYPE.Materiais])];
export const PROFILES = ['Customer care','PDM','Dados mestre','Compras','Cliente','Enologia','Marketing','Logística','Produção','Planeamento','Qualidade'];
export const MPS_WHO = { pedido: 'PDM', vinho: 'Enologia', ident: 'Dados mestre', materia: 'Compras', conteudo: 'Marketing', producao: 'Produção', compliance: 'Qualidade' };
export const DEPS = { 'pa:qrcode': ['pa:ingredientes','pa:grau'], 'pa:itf': ['pa:ean'], 'pa:gtin': ['pa:ean','pa:itf'], 'pa:nutricional': ['pa:grau'], 'pa:fichaProduto': ['pa:foto','pa:ingredientes'] };
export const defOf = (kind, k) => (kind === 'pa' ? PA_FIELDS : MPS_FIELDS).find(f => f.k === k);
/* Workflow da rotulagem (WF_PIM.pptx, slides 1 a 4) */
export const LWF = [
  { id: '0', n: 'Pedido', who: 'PDM', deps: [], st: '0 · Aguarda criação de código', fields: ['ref','descSug','substituto','hier','capMat','mercado','cliente','selo','tipoRot','qr','grauImp','ano','embalagem','confAlim','ftCliente'], opt: ['escoarStock'] },
  { id: '2', n: 'Define fornecedor', who: 'Compras', deps: ['0'], fields: ['fornecedor'] },
  { id: '3', n: 'Cria código SAP', who: 'Dados mestre', deps: ['0'], st: '3 · Em desenvolvimento', fields: [], auto: 'code' },
  { id: '4', n: 'Especificações técnicas', who: 'PDM', deps: ['0'], fields: ['acabamentos','nCores','papel','largura','comprimento','peso','enrolamento','bobine','espacamento','linhas'] },
  { id: '4.2', n: 'Define código do vinho', who: 'Dados mestre', deps: ['0'], fields: ['codVinho','grauQual'], auto: 'wine' },
  { id: '5a', n: 'QR code', who: 'PDM', deps: ['3','vinho'], fields: [], opt: ['qrcode'] },
  { id: '5b', n: 'Código de barras', who: 'PDM', deps: ['4.2'], fields: ['ean'] },
  { id: '5c', n: 'Checklist de requisitos legais', who: 'PDM', deps: ['3'], fields: ['cert','idiomas'] },
  { id: '6a', n: 'Pede ficha técnica ao fornecedor', who: 'PDM', deps: ['2','4','5a','5b','5c'], st: '6a · FT em validação pelo fornecedor', fields: [] },
  { id: '6b', n: 'FT recebida no S4W', who: 'PDM', deps: ['6a'], st: '6b · FT recebida', fields: [], needFt: true },
  { id: '7a', n: 'Envio da FT para aprovação do cliente', who: 'PDM', deps: ['6b'], st: '7a · Em aprovação por cliente', fields: [], client: true },
  { id: '7b', n: 'Aprovação da FT pelo cliente', who: 'Cliente', deps: ['7a'], st: '7b · Aprovado pelo cliente', fields: [], client: true },
  { id: '8', n: 'Comissões', who: 'PDM', deps: ['7b'], st: '8 · Registado na comissão', fields: [] },
  { id: '9', n: 'Aprovação de material', who: 'PDM', deps: ['8'], st: '9 · Material aprovado', fields: ['substituto','escoarStock'], needFt: true },
  { id: '10', n: 'Desbloqueio SAP', who: 'Dados mestre', deps: ['9'], st: '10 · Material aprovado e desbloqueado', fields: [], auto: 'unblock' },
  { id: '11', n: 'Carta de cores', who: 'PDM', deps: ['10'], fields: ['cartaCor'] }
];
export const ST_COLOR = { '0': '#9e9e9e', '3': '#f2c94c', '6a': '#c0392b', '6b': '#8d6e63', '7a': '#f6d02f', '7b': '#b8a200', '8': '#1ca9e6', '9': '#7cb36b', '10': '#2e7d4f' };
export const isLabelWf = m => !!m && m.isNew && LABEL_TYPES.includes(m.type);
export const wfTask = id => LWF.find(t => t.id === id);
export const wfSkip = (m, t) => !!t.client && m.pim.ftCliente === 'Não';
export const wfDone = (m, id) => { const t = wfTask(id); return !!(m.wf && m.wf[id]) || !!(t && wfSkip(m, t) && t.deps.every(d => d === 'vinho' || wfDone(m, d))); };
export const mVal = (m, k) => { const f = defOf('mps', k); if (!f) return ''; return f.src === 'SAP' ? (sapOf(m, k) || (m.sapDraft || {})[k] || '') : (m.pim[k] || ''); };
export const wfFieldsMissing = (m, t) => t.fields.filter(k => !mVal(m, k)).map(k => defOf('mps', k).l).concat(t.needFt && !m.ft.length ? ['Ficha técnica'] : []);
export function wfStatus(m){ let st = null; LWF.forEach(t => { if (t.st && m.wf && m.wf[t.id]) st = t; }); return st ? { id: st.id, l: st.st } : { id: '', l: 'Pedido por concluir' }; }
export function wfSync(m){ m.step = wfDone(m, '9') ? DONE : wfDone(m, '6b') ? DEV_DONE : wfDone(m, '3') ? 1 : 0; }
export const wfPct = m => { const ts = LWF.filter(t => !wfSkip(m, t)); return Math.round(ts.filter(t => wfDone(m, t.id)).length / ts.length * 100); };
export const WF_COLS = [['Pedido', ['0']], ['Preparação', ['2','3','4','4.2']], ['Conteúdo e legal', ['5a','5b','5c']], ['Ficha técnica', ['6a','6b']], ['Cliente e comissão', ['7a','7b','8']], ['Aprovação e fecho', ['9','10','11']]];
export const LABEL_TYPES = ['Rótulo','Contrarrótulo'];
export const REQ_BY_TYPE = {
  label: ['tipoMat','descSap','hier','mercado','cliente','selo','qr','grau','ano','unidade','grupo'],
  Garrafa: ['tipoMat','descSap','modelo','decoracao','capMat','fecho','hier'],
  Vinho: ['tipoMat','descSap','hier','ano','grau','unidade','grupo'],
  base: ['tipoMat','descSap','hier','unidade','grupo']
};
export const reqKeysOf = t => ['tipoMat','descSap'].concat(schemaOf(t).P.filter(k => (MPS_FIELDS.find(f => f.k === k) || {}).src === 'SAP'));
export const WINE_FIELDS = ['ingredientes','castas','energia','acucares']; const LABEL_ONLY = ['qrcode','legais'];
export const sapApplies = (f, t) => BASE_KEYS.includes(f.k) || !!stageOf(t, f.k);
export const mReq = (f, t) => f.k !== 'ref' && (stageOf(t, f.k) === 'P' || stageOf(t, f.k) === 'D');
export const WINE_DEPS = ['mps:ingredientes','mps:grau','mps:castas','mps:energia','mps:acucares'];
export const wineVal = (w, k) => k === 'grau' ? (sapOf(w, 'grau') || (w.sapDraft || {}).grau || '') : w.pim[k];
export const sapOf = (m, k) => (m.sap && m.sap[k]) || (m.pim && m.pim[k]) || '';
PA_FIELDS.forEach(f => { if (f.src === 'SAP' && SAP_LISTS[f.k]) f.opts = [''].concat(SAP_LISTS[f.k]); if (f.k === 'descritivo') f.max = 40; });
MPS_FIELDS.forEach(f => { if (f.src === 'SAP' && SAP_LISTS[f.k]) f.opts = [''].concat(SAP_LISTS[f.k]); if (f.k === 'descSap') f.max = 40; });
export const STEPS = [['1','Criação em SAP'],['2','Matéria-prima e dimensões'],['3','Dados enológicos'],['4','Arte e conteúdo'],['5','Produção e logística'],['6','Compliance e documentação'],['7','Aprovação']];
export const PHASES = STEPS.map((x, i) => [x[1], i, i]);
export const DONE = STEPS.length;
export const COLS = [['F1','Aguarda SKU'],['F2','Materiais em desenvolvimento'],['F3','Em aprovação']];
export const DONE_PHASE = ['F4','Produto aprovado'];
export const phaseOf = c => c < COLS.length ? COLS[c] : DONE_PHASE;
export const DEV_DONE = 6; /* em Aprovação: materiais desenvolvidos */
export const G_STEP = { pedido: 1, ident: 1, materia: 1, vinho: 2, conteudo: 3, producao: 4, compliance: 5 };
export const fieldStep = (t, k) => { const st = stageOf(t, k); if (st === 'P') return 0; const f = defOf('mps', k); return G_STEP[(f || {}).g] || 1; };
export const stepFields = (t, i) => schemaOf(t).D.concat(schemaOf(t).O).filter(k => fieldStep(t, k) === i);
export const stepsOf = m => STEPS.map((x, i) => i).filter(i => i === 0 || i === DEV_DONE || stepFields(m.type, i).length || (i === 5 && needsFt(m)));
export const stepLabel = m => (stepsOf(m).indexOf(m.step) + 1) + '/' + stepsOf(m).length + ' · ' + STEPS[m.step][1];
export const nextStep = m => { const ss = stepsOf(m); const nx = ss.find(i => i > m.step); return nx === undefined ? DONE : nx; };
export const needsFt = m => m.type !== 'Vinho' && schemaOf(m.type).D.length > 0;
export function stepMissing(m){ const st = m.step; if (st >= DONE) return [];
  if (st === 0) { const miss = reqKeysOf(m.type).filter(k => !((m.sapDraft || {})[k] || m.pim[k] || (m.sap && m.sap[k]))).map(k => defOf('mps', k).l); schemaOf(m.type).P.forEach(k => { const f = defOf('mps', k); if (f && f.src === 'PIM' && mReq(f, m.type) && !m.pim[k]) miss.push(f.l); }); return miss; }
  if (st === DEV_DONE) return [];
  const miss = schemaOf(m.type).D.filter(k => fieldStep(m.type, k) === st).map(k => defOf('mps', k)).filter(f => f && mReq(f, m.type) && !(f.src === 'SAP' ? sapOf(m, f.k) || (m.sapDraft || {})[f.k] : m.pim[f.k])).map(f => f.l);
  if (st === 5 && needsFt(m) && !m.ft.some(x => x.status === 'aprovada')) miss.push('Ficha técnica aprovada'); return miss; }
