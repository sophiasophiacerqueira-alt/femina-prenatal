# Femina Pré-natal

Site de pré-natal para a **Femina Caraguá** (Anexos FAMED Caraguá, sala 3): acompanhamento das gestantes, planos, contratos com renovação automática e termo de consentimento assinado na tela.

> Protótipo com gestantes, horários e valores de exemplo.

## Páginas

| Página | Arquivo | O que faz |
|---|---|---|
| Início | `index.html` | Painel do dia: linha da gestação, agenda, próximos partos, pendências e renovações |
| Gestantes | `gestantes.html` | Lista com busca e filtros por trimestre e por pendência |
| Caderneta | `gestante.html?id=...` | Pré-natal, contrato, mensalidades, termo, histórico de consultas e dados da gestante |
| Nova gestante | `nova-gestante.html` | Cadastro com cálculo da idade gestacional e da data provável do parto (DPP) |
| Financeiro | `financeiro.html` | Resumo do mês, planos e mensalidades (marcar como pago e desfazer) |
| Planos | `planos.html?id=...` | Apresentação dos planos para a gestante escolher |
| Contratos | `contratos.html` | Liga e desliga a renovação automática e mostra as renovações registradas |
| Termos | `termos.html` | Situação do termo de cada gestante e modelo do texto |
| Termo | `termo.html?id=...` | Leitura, autorizações e assinatura na tela |

## Estrutura das pastas

```
femina-prenatal/
├── index.html
├── gestantes.html
├── gestante.html
├── nova-gestante.html
├── financeiro.html
├── planos.html
├── contratos.html
├── termos.html
├── termo.html
├── css/
│   └── style.css          estilos e os dois temas (claro e escuro)
├── js/
│   ├── tema.js            aplica o tema salvo antes de a página aparecer
│   ├── dados.js           dados, datas, cálculos e armazenamento no navegador
│   ├── componentes.js     pedaços de HTML usados em várias páginas
│   ├── layout.js          botões de tema, avisos e "Restaurar exemplo"
│   └── paginas/           um arquivo JavaScript para cada página
└── img/
    ├── logo.svg
    └── icone.png          ícone que aparece quando o link é compartilhado
```

## Tema claro e escuro

No topo de todas as páginas há os botões **Claro** e **Escuro**. A escolha fica salva no navegador e vale para todas as páginas. Antes da primeira escolha, o site segue o tema do celular ou do computador.

## Como abrir

Não precisa instalar nada: o site é feito com HTML, CSS e JavaScript puros. Basta abrir o `index.html` no navegador.

## Como publicar no GitHub Pages

1. Envie todos os arquivos e pastas para o repositório, com o `index.html` na raiz (fora de qualquer pasta).
2. No repositório, abra **Settings** e depois **Pages**.
3. Em **Build and deployment**, no campo **Source**, escolha **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/ (root)` e clique em **Save**.
5. Depois de alguns minutos, o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Ícone ao compartilhar o link

Quando o link é enviado no WhatsApp ou em outras redes, aparece o `img/icone.png` (a lua do logo, que também lembra uma barriga), com o título e a descrição da página. Isso vem das tags `og:` no `<head>` de cada página, que usam o endereço completo do site. Se o nome do repositório mudar, esse endereço precisa ser atualizado nas páginas.

## Paleta de cores

| Cor | Código |
|---|---|
| Vanilla | `#F1EADA` |
| Sand | `#CEC1A8` |
| Tobacco | `#B59E7D` |
| Mountain | `#AAA396` |
| Mahogany | `#584738` |
| Branco | `#FFFFFF` |
| Azul caneta | `#1E3A9E` |

Fontes (Google Fonts): Playfair Display nos títulos, DM Sans nos textos e Caveat nas anotações em "caneta".

## Observações

- As gestantes, os horários e os valores dos planos são **dados de exemplo**.
- Enquanto ninguém mexe nos dados, os exemplos se atualizam a cada dia, para a demonstração sempre ter a agenda do dia. O botão **Restaurar exemplo**, no rodapé, volta tudo ao início.
- Os dados ficam salvos só no navegador de quem usa o site (localStorage). Para usar com pacientes de verdade, o site precisa de um servidor com banco de dados seguro, que siga a LGPD, porque são dados de saúde.
- O texto do termo de consentimento é um modelo e precisa ser revisado pela clínica e por assessoria jurídica antes de ser usado.

## Autoria

Desenvolvido por Hanna Sophia Aragão Cerqueira.
