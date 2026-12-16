# Dashboard Pocket

A versão de bolso do [Meu Dashboard](https://github.com/adrianobarrosc/dashboard-pessoal), feita para o celular **carregando** (deitado num suporte, na mesa ou na cabeceira). Instalável (PWA), em tela cheia.

**Site:** https://adrianobarrosc.github.io/dashboard-pocket/

| Card | O que mostra |
|---|---|
| Esquerda | **Relógio** em três estilos (digital com algarismos que rolam, empilhado, analógico): toque em *Estilo* ou dê dois toques no relógio. Embaixo: data, feriado do dia e o próximo compromisso. No alto: bateria (⚡ carregando, tempo até carga completa) e a temperatura agora. |
| Direita | Alterna **Entretenimento** (indicações da Sessão, numa rodada curta: 2 filmes, 2 séries, 1 livro e 1 jogo, 5 s cada; o que entrou nas últimas 24 h aparece como recém-adicionado), **Calendário** (feriados nacionais, de PE e do Recife; pontinho nos dias com compromisso), **Tempo** (agora + próximas horas) e **Inspiração** (a mesma citação/dica da hora do dashboard maior, com a pausa do dia da página Inspiração). Toque nas abas ou deslize para o lado. |

## De onde vêm os dados

Nada para configurar aqui: tudo vem do dashboard maior, que fica no mesmo endereço (`adrianobarrosc.github.io`).

- **Agenda** (para o próximo compromisso embaixo do relógio e os pontinhos do calendário): `dashboard-pessoal/data/agenda.json`, o mesmo arquivo cifrado. A senha é a mesma (`AGENDA_SENHA`); se você já digitou no dashboard maior **no mesmo navegador**, aqui abre sozinho. Senão, toque em **🔒 Agenda**.
- **Entretenimento:** `Sessao/data.json`, sorteado de novo a cada meia hora.
- **Inspiração:** `dashboard-pessoal/inspiracao.json` + `Inspiracao/data/hoje.json`. Editou lá, muda aqui.
- **Tempo:** Open-Meteo, pela localização do aparelho (sem permissão, Recife).

## Modo carregamento

- **Tela ligada só enquanto carrega** (padrão). O botão troca entre *ao carregar*, *sempre* e *pode apagar*.
- **Fora da tomada**, o fundo animado para, para poupar bateria.
- **Modo noite (21h30 às 5h30):** fica só o relógio, em tom âmbar bem fraco; o card da direita quase some e para de alternar. Um toque acende tudo por 30 segundos.
- **Controles somem** depois de 8 segundos sem toque; um toque traz de volta.
- **Proteção da tela:** o conteúdo se desloca uns pixels a cada minuto, para não marcar telas OLED.
- Abre em **tela cheia** quando instalado; no navegador, pelo botão ⛶.

Para testar outro horário: `?hora=22` no fim do endereço.

## Instalar

Abra o site no Chrome do celular e toque em **⬇ Instalar** (ou menu ⋮ → *Instalar app*). No iPhone: Safari → Compartilhar → *Adicionar à Tela de Início* (o iPhone não informa a bateria a páginas web, então lá a tela fica sempre ligada no modo *ao carregar*).

Dica: no Android, apps de automação (Rotinas da Samsung, Tasker etc.) podem abrir o Pocket sozinho quando o carregador é conectado.

## Publicação

Settings → Pages → *Source*: **GitHub Actions**. Cada push na `main` publica (`.github/workflows/publicar.yml`).
