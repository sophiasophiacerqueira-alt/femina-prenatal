/* =============================================================
   dados.js
   Guarda os dados do protótipo no navegador (localStorage) e reúne
   as funções de data, texto e cálculo usadas em todas as páginas.
   ============================================================= */

const CHAVE_DADOS = 'femina-dados-v3';
const UM_DIA = 864e5;
const HOJE = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })();

/* ---------- Datas ---------- */
const doisDigitos = n => String(n).padStart(2, '0');
const paraISO = d => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
const deISO = s => { const [a, m, d] = String(s).split('-').map(Number); return new Date(a, m - 1, d); };
const hojeISO = paraISO(HOJE);
const somarDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
function somarMeses(d, n) {
  // Mantém o dia do mês. Se o mês for mais curto (ex.: dia 31 em fevereiro), usa o último dia.
  const r = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const ultimoDia = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
  r.setDate(Math.min(d.getDate(), ultimoDia));
  return r;
}
const diasEntre = (a, b) => Math.round((b - a) / UM_DIA);
const formatar = (d, opcoes) => d.toLocaleDateString('pt-BR', opcoes);
const dataCurta = d => formatar(d, { day: '2-digit', month: '2-digit' });
const dataNumerica = d => formatar(d, { day: '2-digit', month: '2-digit', year: 'numeric' });
const dataPorExtenso = d => formatar(d, { day: 'numeric', month: 'long', year: 'numeric' });
const diaDaSemana = d => formatar(d, { weekday: 'long', day: 'numeric', month: 'long' });
const primeiraMaiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
const quandoFoi = d => { const n = diasEntre(d, HOJE); return n === 0 ? 'hoje' : n === 1 ? 'ontem' : dataCurta(d); };

/* ---------- Textos e números ---------- */
const reais = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const reaisInteiros = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 });
const seguro = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const semAcento = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const iniciais = nome => { const p = String(nome).trim().split(/\s+/); return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const lerNumero = s => { const n = parseFloat(String(s ?? '').replace(',', '.')); return isNaN(n) ? '' : n; };
const mostrarNumero = v => (v === '' || v == null ? '—' : String(v).replace('.', ','));

/* ---------- Planos e exames ---------- */
const PLANOS = [
  { id: 'ess', nome: 'Essencial', valor: 350, itens: ['Consultas no ritmo do pré-natal', 'Pedido e leitura dos exames de rotina', 'Caderneta digital com todo o histórico'] },
  { id: 'comp', nome: 'Completo', valor: 520, itens: ['Tudo do Essencial', 'Plano de parto escrito com a gestante', 'Dúvidas por WhatsApp em horário comercial', 'Consulta de retorno no pós-parto'] },
  { id: 'parto', nome: 'Completo + Parto', valor: 780, itens: ['Tudo do Completo', 'Disponibilidade da obstetra para o parto', 'Visita no puerpério'] }
];
const planoPorId = id => PLANOS.find(p => p.id === id);
const EXAMES = [
  ['1º trimestre', [['hemo', 'Hemograma'], ['tipo', 'Tipagem sanguínea e fator Rh'], ['glic', 'Glicemia de jejum'], ['soro1', 'Sorologias: HIV, sífilis, hepatites B e C, toxoplasmose'], ['urina', 'Urina tipo 1 e urocultura'], ['usg1', 'Ultrassom obstétrico inicial']]],
  ['2º trimestre', [['morfo', 'Ultrassom morfológico (20 a 24 semanas)'], ['totg', 'Curva glicêmica, TOTG 75 g (24 a 28 semanas)']]],
  ['3º trimestre', [['soro3', 'Repetir sorologias e hemograma'], ['strep', 'Cultura para estreptococo B (35 a 37 semanas)'], ['usg3', 'Ultrassom de crescimento']]]
];

/* ---------- Gestação ---------- */
function idadeGestacional(g, data = HOJE) {
  const dias = diasEntre(deISO(g.dum), data);
  return { dias, semanas: Math.floor(dias / 7), resto: ((dias % 7) + 7) % 7 };
}
const textoIG = (g, data) => { const ig = idadeGestacional(g, data); return `${ig.semanas}s ${ig.resto}d`; };
const trimestre = semanas => (semanas < 14 ? 1 : semanas < 28 ? 2 : 3);
const dataProvavelParto = g => somarDias(deISO(g.dum), 280);
const fimDoPuerperio = g => somarDias(dataProvavelParto(g), 42);
const ultimaConsulta = g => (g.consultas.length ? g.consultas[g.consultas.length - 1] : null);
const ritmoDasConsultas = s => (s < 28 ? 'mensal até 28 semanas' : s < 36 ? 'quinzenal de 28 a 36 semanas' : 'semanal a partir de 36 semanas');
function proximaConsultaSugerida(g) {
  const semanas = idadeGestacional(g).semanas, ultima = ultimaConsulta(g);
  const intervalo = semanas < 28 ? 28 : semanas < 36 ? 14 : 7;
  const data = somarDias(ultima ? deISO(ultima.data) : HOJE, intervalo);
  return data < HOJE ? HOJE : data;
}
const consultaMarcada = g => (g.agenda && g.agenda.data >= hojeISO ? g.agenda : null);
const temConsultaHoje = g => !!(g.agenda && g.agenda.data === hojeISO);
const foiAtendidaHoje = g => g.consultas.some(c => c.data === hojeISO);
const nomeDaSituacao = c => ({ ativo: 'Ativo', vencido: 'Vencido', concluido: 'Concluído' }[c.status] || c.status);

/* ---------- Armazenamento ---------- */
let BANCO = null;

function carregarDados() {
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem(CHAVE_DADOS)); } catch (e) { salvo = null; }
  const valido = salvo && Array.isArray(salvo.gestantes) && Array.isArray(salvo.renovacoes);
  // Enquanto ninguém mexer nos dados, o exemplo é refeito a cada dia,
  // para a agenda de demonstração sempre mostrar as consultas de hoje.
  BANCO = valido && (salvo.alterado || salvo.dia === hojeISO) ? salvo : criarExemplo();
  renovarContratos();
  gravar();
  return BANCO;
}
function gravar() { try { localStorage.setItem(CHAVE_DADOS, JSON.stringify(BANCO)); } catch (e) { /* navegador sem espaço ou bloqueado */ } }
function salvarDados() { BANCO.alterado = true; gravar(); }
function restaurarExemplo() { BANCO = criarExemplo(); renovarContratos(); gravar(); }
const gestantePorId = id => (BANCO.gestantes.find(g => g.id === id) || null);
const nomeDaGestante = id => (gestantePorId(id) ? gestantePorId(id).nome : 'Gestante removida');
const novoId = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/* Renova os contratos ativos cuja data já chegou.
   Com renovação automática: cria a mensalidade do novo mês e registra a renovação.
   Sem renovação automática: o contrato fica "vencido".
   Depois do fim do puerpério (DPP + 42 dias): o contrato fica "concluído". */
function renovarContratos() {
  BANCO.gestantes.forEach(g => {
    const c = g.contrato;
    if (!c || c.status !== 'ativo') return;
    const inicio = deISO(c.inicio), fim = fimDoPuerperio(g);
    let venc = deISO(c.venc), ciclo = 1, voltas = 0;
    while (somarMeses(inicio, ciclo) <= venc && ciclo < 600) ciclo++;
    while (venc <= HOJE && voltas < 48) {
      voltas++;
      if (venc > fim) { c.status = 'concluido'; break; }
      if (!c.auto) { c.status = 'vencido'; break; }
      const proximo = somarMeses(inicio, ciclo++);
      g.mensalidades.push({ venc: paraISO(venc), valor: c.valor, pago: false });
      BANCO.renovacoes.push({ id: g.id, em: paraISO(venc), texto: `renovado automaticamente até ${dataCurta(proximo)}` });
      venc = proximo;
      c.venc = paraISO(venc);
    }
  });
  BANCO.renovacoes.sort((a, b) => b.em.localeCompare(a.em));
}

/* Cria (ou atualiza) o contrato quando a gestante escolhe um plano. */
function escolherPlano(g, planoId) {
  const p = planoPorId(planoId);
  if (!p) return null;
  if (!g.contrato || g.contrato.status !== 'ativo') {
    g.contrato = { plano: p.id, valor: p.valor, inicio: hojeISO, venc: paraISO(somarMeses(HOJE, 1)), auto: true, status: 'ativo' };
    g.mensalidades.push({ venc: hojeISO, valor: p.valor, pago: false });
  } else {
    g.contrato.plano = p.id;
    g.contrato.valor = p.valor;
  }
  return p;
}

/* Lê e confere os campos do cadastro (usado em "Nova gestante" e em "Dados da gestante"). */
function lerFormularioGestante(form, consultas = [], motivoPadrao = 'Consulta de rotina') {
  const f = new FormData(form);
  const nome = String(f.get('nome') || '').trim().replace(/\s+/g, ' ');
  const idade = lerNumero(f.get('idade'));
  const dum = String(f.get('dum') || '');
  const agData = String(f.get('agData') || ''), agHora = String(f.get('agHora') || '');
  const agMotivo = String(f.get('agMotivo') || '').trim();
  if (!nome) return { erro: 'Escreva o nome da gestante.', campo: 'nome' };
  if (idade !== '' && (idade < 10 || idade > 60)) return { erro: 'Confira a idade.', campo: 'idade' };
  if (!dum) return { erro: 'Informe a data da última menstruação.', campo: 'dum' };
  const dias = diasEntre(deISO(dum), HOJE);
  if (isNaN(dias) || dias < 0 || dias > 294) return { erro: 'Confira a data da última menstruação.', campo: 'dum' };
  if (consultas.some(c => c.data < dum)) return { erro: 'Há consultas registradas antes dessa DUM. Confira a data.', campo: 'dum' };
  if (agData && !agHora) return { erro: 'Informe a hora da consulta marcada.', campo: 'agHora' };
  if (agHora && !agData) return { erro: 'Informe a data da consulta marcada.', campo: 'agData' };
  if (agData && agData < hojeISO) return { erro: 'A consulta marcada não pode ficar no passado.', campo: 'agData' };
  return {
    nome,
    idade: idade === '' ? '' : Math.round(idade),
    dum,
    agenda: agData ? { data: agData, hora: agHora, motivo: agMotivo || motivoPadrao } : null
  };
}

/* ---------- Dados de exemplo (fictícios) ---------- */
function criarExemplo() {
  const dados = { versao: 3, dia: hojeISO, alterado: false, gestantes: [], renovacoes: [] };
  const nova = o => {
    const dum = somarDias(HOJE, -(o.sem * 7 + o.d));
    const g = {
      id: o.id, nome: o.nome, idade: o.idade, dum: paraISO(dum),
      agenda: o.hora ? { data: hojeISO, hora: o.hora, motivo: o.motivo } : null,
      obs: o.obs || '', exames: {}, consultas: [], mensalidades: [], contrato: null, termo: { ok: false }
    };
    (o.exames || []).forEach(k => { g.exames[k] = true; });
    g.consultas = (o.consultas || []).map(c => ({ data: paraISO(somarDias(dum, c[0] * 7 + c[1])), peso: c[2], pa: c[3], au: c[4] || '', bcf: c[5] || '', nota: c[6] || '' }));
    if (o.plano) {
      const p = planoPorId(o.plano), ate = o.ate || somarDias(HOJE, 1);
      let ciclo = 0, data = o.inicio;
      while (data < ate) {
        g.mensalidades.push({ venc: paraISO(data), valor: p.valor, pago: true });
        if (ciclo > 0 && o.auto) dados.renovacoes.push({ id: o.id, em: paraISO(data), texto: `renovado automaticamente até ${dataCurta(somarMeses(o.inicio, ciclo + 1))}` });
        ciclo++;
        data = somarMeses(o.inicio, ciclo);
      }
      if (o.emAberto) g.mensalidades[g.mensalidades.length - 1].pago = false;
      g.contrato = { plano: o.plano, valor: p.valor, inicio: paraISO(o.inicio), venc: paraISO(data), auto: o.auto, status: 'ativo' };
    }
    if (o.termo) g.termo = { ok: true, em: g.contrato.inicio, hora: o.termo, assinatura: '' };
    dados.gestantes.push(g);
  };

  nova({ id: 'mariana', nome: 'Mariana Souza', idade: 29, sem: 24, d: 3, plano: 'comp', inicio: somarDias(HOJE, -112), auto: true, termo: '09:12', hora: '08:30', motivo: 'Consulta de rotina',
    exames: ['hemo', 'tipo', 'glic', 'soro1', 'urina', 'usg1', 'morfo'], obs: 'Quer conversar sobre o plano de parto na próxima consulta.',
    consultas: [[8, 3, 61, '110/70', '', '', 'Primeira consulta. Exames do 1º trimestre pedidos.'], [12, 3, 61.8, '110/70', '', 156, 'Exames do 1º trimestre sem alterações.'], [16, 3, 63.1, '100/60', 15, 150, 'Sem queixas.'], [20, 3, 64.6, '110/70', 20, 146, 'Morfológico agendado para 22 semanas.']] });
  nova({ id: 'juliana', nome: 'Juliana Prado', idade: 34, sem: 12, d: 1, plano: 'ess', inicio: somarDias(HOJE, -20), auto: false, emAberto: true,
    exames: ['hemo', 'tipo', 'glic'], obs: 'Prefere consultas pela manhã.',
    consultas: [[9, 2, 58.4, '120/80', '', '', 'Primeira consulta. Exames do 1º trimestre pedidos.']] });
  nova({ id: 'camila', nome: 'Camila Ferreira', idade: 26, sem: 36, d: 2, plano: 'parto', inicio: somarMeses(somarDias(HOJE, 5), -7), auto: true, termo: '15:40', hora: '11:00', motivo: 'Consulta semanal',
    exames: ['hemo', 'tipo', 'glic', 'soro1', 'urina', 'usg1', 'morfo', 'totg', 'soro3', 'usg3'], obs: 'Plano de parto em andamento.',
    consultas: [[8, 2, 55.2, '100/60', '', '', 'Primeira consulta.'], [16, 2, 57, '110/70', 15, 152, ''], [24, 2, 60.3, '110/70', 24, 144, 'Curva glicêmica pedida.'], [30, 2, 63.5, '110/70', 30, 140, ''], [32, 2, 64.2, '120/80', 32, 142, 'Plano de parto iniciado.'], [34, 2, 65, '110/70', 33, 138, ''], [35, 2, 65.4, '110/70', 35, 140, 'Cultura para estreptococo B pedida.']] });
  nova({ id: 'bianca', nome: 'Bianca Rocha', idade: 31, sem: 8, d: 0, hora: '14:30', motivo: 'Primeira consulta e apresentação dos planos',
    obs: 'Chegou por indicação. Quer conhecer os planos.' });
  nova({ id: 'larissa', nome: 'Larissa Mendes', idade: 38, sem: 30, d: 4, plano: 'comp', inicio: somarMeses(somarDias(HOJE, -1), -5), ate: somarDias(HOJE, -1), auto: true, termo: '10:05', hora: '16:00', motivo: 'Consulta quinzenal',
    exames: ['hemo', 'tipo', 'glic', 'soro1', 'urina', 'usg1', 'morfo', 'totg'], obs: 'Prefere consultas à tarde.',
    consultas: [[9, 4, 68, '120/80', '', '', 'Primeira consulta.'], [14, 4, 68.9, '120/80', 13, 154, ''], [18, 4, 70.2, '110/80', 18, 150, ''], [22, 4, 71.6, '120/80', 22, 146, 'Morfológico sem alterações.'], [26, 4, 73, '120/80', 26, 144, 'Curva glicêmica normal.'], [28, 4, 73.8, '120/80', 28, 142, 'Passa para consultas quinzenais.']] });
  return dados;
}
