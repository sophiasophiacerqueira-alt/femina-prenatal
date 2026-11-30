/* Página Termos: situação do termo de cada gestante e o modelo do texto. */
(function () {
  carregarDados();
  const G = BANCO.gestantes;
  document.getElementById('termos').innerHTML = G.length
    ? G.map(g => `<article class="cartao termo-linha">
        <span class="avatar">${iniciais(g.nome)}</span>
        <div><b>${seguro(g.nome)}</b><span class="mudo">${g.termo.ok ? `Formalizado em ${dataNumerica(deISO(g.termo.em))} às ${g.termo.hora}` : 'Aguardando assinatura'}</span></div>
        <a class="botao${g.termo.ok ? ' discreto' : ''} pequeno" href="${linkTermo(g)}">${g.termo.ok ? 'Ver' : 'Formalizar'}</a>
      </article>`).join('')
    : '<p class="vazio">Nenhuma gestante cadastrada ainda.</p>';
  document.getElementById('modelo').innerHTML = textoDoTermo(null);
})();
