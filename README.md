# Angela Izabela e Luis Filipe

Convite de casamento para celebrar com as pessoas que fazem parte da nossa história.

**22 de maio de 2027 · 16h30 · Estância Luz, Tocantins**

[**Abrir o convite ↗**](https://luisfilipebandeira.github.io/site-casamento/) · [**Ver a lista de presentes ↗**](https://luisfilipebandeira.github.io/site-casamento/presentes.html)

<img src="assets/fotos-web/capa.jpg" alt="Angela e Luis em um terraço com vista panorâmica da cidade" width="100%">

## O que tem no convite

| Seção | O que você encontra |
| --- | --- |
| **Capa** | Foto panorâmica no desktop, retrato em tela cheia no celular e entrada animada dos nomes e do monograma. |
| **Nossa história** | Um texto sobre como as primeiras mensagens viraram parte do dia a dia do casal. |
| **Galeria** | Nove fotos em uma faixa horizontal. As fotos abrem em um visualizador com setas e suporte a teclado. |
| **O grande dia** | Data, horário, local e mapa. A rota abre em uma nova aba do Google Maps. |
| **Presentes** | Página com sugestões, valores aproximados e links de lojas. A lista é carregada do Cloud Firestore. |
| **Presença** | Contagem regressiva para o casamento e formulário demonstrativo de RSVP. |

A navegação aparece depois da capa, e as animações respeitam a preferência por movimento reduzido. O formulário de presença valida os campos localmente e não envia nem armazena respostas.

## Identidade visual

A papelaria do casamento inspirou a textura suave, os filetes dourados, os títulos em ameixa e os lírios que alternam de lado ao longo do convite.

| Capa no celular | Nossa história |
| :---: | :---: |
| <img src="assets/fotos-web/capa-vertical.jpg" alt="Foto vertical do casal de mãos dadas no terraço, usada na capa do celular" width="250"> | <img src="assets/fotos-web/historia.jpg" alt="Retrato do casal abraçado no jardim, usado na seção Nossa história" width="250"> |

## Rodar localmente

Na pasta do projeto, sirva os arquivos por HTTP.

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Abra o [convite local](http://127.0.0.1:8765/). A lista consulta o Firestore e precisa de conexão com a internet.

## Manutenção

- **Conteúdo e evento:** edite `index.html`. Ao atualizar a data, ajuste também o atributo `datetime`, usado pela contagem regressiva.
- **Visual:** ajuste a paleta, a tipografia e os tamanhos responsivos em `styles.css`.
- **Fotos:** use as cópias otimizadas em `assets/fotos-web/` e atualize o texto alternativo e as dimensões no HTML.
- **Lista de presentes:** o painel e as páginas públicas usam a coleção `presentes` no Firestore. O login atual do painel é uma etapa visual, e as regras atuais do banco permitem alterações sem autenticação. Use o banco apenas para dados públicos.

O convite usa HTML, CSS e JavaScript e é hospedado no GitHub Pages.
