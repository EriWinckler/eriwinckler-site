---
title: O Claude diz que terminou. Será mesmo?
date: 2026-12-09
summary: O pequeno hábito de encerramento que sigo antes de fechar qualquer sessão do Claude Code, e uma pergunta para você.
---

## TL;DR

- Uma sessão do Claude Code costuma terminar com um "Pronto!" confiante, e é justamente aí que as coisas escapam: trabalho sem commit, testes que rodaram antes da última edição, perguntas sem resposta, promessas não cumpridas.
- Antes de fechar uma sessão, rodo um pequeno encerramento que pergunta "a gente terminou mesmo?", aponta tudo o que ainda está em aberto com o próximo passo e nunca conserta nada sozinho.
- A versão simples é open source: `/sessions:done`. No final, pergunto como você encerra as suas sessões.

Você conhece a mensagem.

"Pronto! Implementei a mudança, atualizei os testes e está tudo passando."

Parece trabalho terminado. Você fecha a aba e segue em frente.

Uma semana depois, você descobre o que "pronto" queria dizer. A mudança nunca foi commitada. Os testes passaram, mas rodaram antes da última edição. A pergunta que você fez no meio do caminho nunca teve resposta. E aquele "vou atualizar o README também", de uma hora depois do início da sessão? Nunca aconteceu.

Nada disso é o modelo mentindo. O fim de uma sessão é simplesmente onde as coisas escapam, porque a última resposta sempre soa definitiva.

Não estou dizendo que isto é uma boa prática. É um hábito que funciona para mim, e no final vou perguntar como você faz.

## Por que é no fim da sessão que as coisas escapam

A maior parte do meu trabalho acontece em várias sessões do Claude Code ao mesmo tempo, um ticket por sessão, às vezes mais de uma sessão por ticket. Todas terminam do mesmo jeito: um resumo caprichado do que foi feito.

O resumo é honesto sobre o que menciona. O problema é o que ele não menciona:

- o arquivo editado depois da última rodada de testes
- a branch que nunca recebeu push
- a pergunta que fiz de passagem e que se perdeu embaixo de uma resposta mais longa
- o "deixa eu também..." que não deu em nada

Comecei a chamar essas coisas de **intenções no ar**: coisas que um de nós disse que iam acontecer e que nunca aconteceram. O Git não mostra isso. Um arquivo de TODO também não. Elas só existem na conversa, e a conversa está prestes a ser fechada.

## O hábito: perguntar "a gente terminou mesmo?"

Então criei uma skill de encerramento e uso no fim de toda sessão. A minha se chama `/end`. Antes de tudo, ela faz uma coisa: **uma auditoria de pontas soltas.**

Ela percorre o que a sessão mexeu e dá a cada item um estado real: feito, não se aplica, ou deixado em aberto, com o motivo. As perguntas são chatas de propósito:

- O trabalho foi commitado?
- O build e os testes rodaram depois da última mudança, e não antes dela?
- Eu perguntei alguma coisa que nunca teve resposta?
- Algum de nós disse "vou também..." e depois não fez?

No fim, ela fecha com uma linha simples: pronto, ou não pronto, com a lista do que está em aberto.

Aqui vai um exemplo de como isso fica:

```
Working tree    left open: 2 files changed, not committed
Build / tests   left open: tests ran before the last edit
Questions       done
Promises        left open: "I'll also update the README" never happened

Not done: 3 items open.
Next: commit, rerun the tests, update the README.
```

## Três regras que fazem isso funcionar

**1. Nunca arredonde para cima.** "Deve estar tudo certo" não é pronto. Se os testes não rodaram depois da última edição, isso é um item em aberto, mesmo que eles quase certamente fossem passar.

**2. Nunca deixe uma linha de fora para o relatório parecer limpo.** Um item pulado com honestidade não tem problema. Um item que sumiu em silêncio é justamente o problema que este hábito existe para resolver.

**3. Relate, não conserte.** O encerramento não faz commit, não faz push e não muda nada por conta própria. Ele me diz o que está em aberto e sugere o próximo passo, e quem decide sou eu. Um encerramento que "termina" as coisas por mim, sem avisar, só levaria as pontas soltas para um lugar onde eu não consigo ver.

E uma mudança de mentalidade: **um encerramento que encontra algo em aberto é o hábito funcionando, não falhando.** Esse é o item que, de outro jeito, me pegaria de surpresa na semana seguinte.

## Ela cresceu, e depois se dividiu

Com o tempo, a `/end` ganhou uma segunda tarefa: decidir o que da sessão vale a pena lembrar. Uma correção que eu fiz vira uma regra para a próxima vez. Um fato útil fica salvo. Se ainda há trabalho em aberto, ela escreve uma pequena passagem de bastão para que uma sessão nova possa continuar dali.

Ela ficou tão completa que rodá-la só para salvar onde eu estava, no meio de uma tarefa, parecia exagero. Então, em julho, passei esse salvamento no meio da tarefa para uma skill separada e mais leve, e deixei a `/end` para realmente encerrar as coisas.

Essa é a minha versão, e ela está amarrada à minha configuração. A que estou compartilhando é o pequeno núcleo dela.

## Experimente: `/done`

A skill `/done` é a auditoria de pontas soltas sozinha: as quatro perguntas, as três regras e um veredito simples no final. Ela vem como parte de um pequeno plugin do Claude Code:

```
/plugin install sessions --marketplace EriWinckler/claude-code-skills
```

(Esse comando de um passo só precisa do Claude Code 2.1.275 ou mais recente; o README traz a versão em dois passos para as versões anteriores.) Depois, rode `/sessions:done` no fim de uma sessão.

## Mais uma coisa que ela faz

Quando nada fica em aberto, a `/done` faz uma última coisa: deixa uma pequena nota dizendo "esta sessão terminou". Só o id da sessão e o horário, nada da conversa.

Sozinha, essa nota não faz nada.

Mas ela teve um efeito colateral que eu não esperava. Quando toda sessão terminada carrega essa nota, **as sessões sem ela são exatamente o meu trabalho inacabado.** No fim do dia, essa acabou sendo a lista mais útil que eu tenho.

## E você, como fecha uma sessão?

Estou genuinamente curioso para saber como outras pessoas lidam com isso:

- Quando o Claude diz "pronto", você acredita na palavra dele ou confere?
- O que entra no seu checklist antes de fechar uma sessão?
- Você já foi pego por um "pronto" que não estava pronto?

**Como você encerra suas sessões de programação com IA?** Me conte no [LinkedIn](https://www.linkedin.com/in/eridan-winckler). Quero muito saber o que funciona para você.

Código e README: https://github.com/EriWinckler/claude-code-skills
