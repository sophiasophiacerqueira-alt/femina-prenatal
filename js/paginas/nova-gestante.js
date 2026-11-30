/* Página Nova gestante: cadastro com prévia da idade gestacional. */
(function () {
  carregarDados();
  const $ = id => document.getElementById(id);
  const form = $('form-nova');

  $('dum').max = hojeISO;
  $('dum').min = paraISO(somarDias(HOJE, -294));
  $('ag-data').min = hojeISO;

  // Mostra a idade gestacional e a DPP assim que a DUM é escolhida.
  $('dum').addEventListener('input', () => {
    const valor = $('dum').value, saida = $('previa');
    if (!valor) { saida.textContent = ''; return; }
    const ig = idadeGestacional({ dum: valor });
    if (isNaN(ig.dias)) { saida.textContent = ''; return; }
    saida.textContent = ig.dias < 0
      ? 'Essa data ainda não chegou.'
      : ig.dias > 294
        ? 'Data antiga demais para uma gestação.'
        : `${ig.semanas} semanas e ${plural(ig.resto, 'dia', 'dias')} · DPP ${dataNumerica(dataProvavelParto({ dum: valor }))}`;
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const r = lerFormularioGestante(form, [], 'Primeira consulta');
    if (r.erro) {
      avisar(r.erro);
      if (form.elements[r.campo]) form.elements[r.campo].focus();
      return;
    }
    const g = {
      id: novoId(), nome: r.nome, idade: r.idade, dum: r.dum, agenda: r.agenda,
      obs: String(new FormData(form).get('obs') || '').trim(),
      exames: {}, consultas: [], mensalidades: [], contrato: null, termo: { ok: false }
    };
    BANCO.gestantes.push(g);
    salvarDados();
    irPara(linkGestante(g), `${g.nome} foi cadastrada`);
  });
})();
