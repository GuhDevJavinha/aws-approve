# Novas questões das provas AWS

## Objetivo

Levar as questões dos 7 PDFs de `exams/` para os simulados, sem repetir pergunta e com gabarito conferido.

## Critérios de aceite

- CLF-C02, AIF-C01, SAA-C03 e SAP-C02 em pt-BR; SOA-C03, DEA-C01 e DOP-C02 em inglês.
- Nenhuma questão repetida dentro do banco final de cada prova.
- Toda questão em que o gabarito do PDF diverge do voto da comunidade foi conferida na documentação da AWS.
- Bancos existentes mantêm ids e ordem; questões novas entram no fim.
- Exceção (DOP-C02): corrigir defeitos das questões antigas a partir do PDF, sem mudar ids; o usuário confere o antes e depois antes de gravar.
- Cada prova passa pelo revisor antes da gravação.
- Nada é gravado no DynamoDB sem ok do usuário para aquela prova.

## Fora de escopo

- MLS-C01 e ANS-C01.
- Revisar ou retraduzir as questões que já estão no ar.
- Mudanças de tela ou no motor do exame.

## Contratos

**Fonte da verdade:** tabela `aws-approve-simulados` (us-east-1). Banco existente é exportado dela, nunca da branch `provas/codigo`.

**Arquivos locais, fora do git** (`/exams/` e `/banks/` no `.gitignore`):

- `banks/<slug>/simulado.ts`: o `Simulado` completo (existentes + novas), no tipo de `app/types/simulado.ts`.
- `banks/<slug>/index.ts`: exporta `simulados = [simulado]`, entrada do `bun run seed:dynamodb banks/<slug>/index.ts <slug>`.
- `banks/<slug>/report.md`: contagens, descartadas (com motivo), divergências decididas (com link da doc) e pendências.

**Questão:**

- `id` = `<EXAMCODE>-<n>`, com `n` a partir do maior número já existente.
- Tipos `single` ou `multi` (`pick` sai do "Choose two/three"; o aviso não fica no texto).
- Cenário em `stem`, pergunta final em `ask`, JSON/CLI em `code` sem traduzir.
- Nomes de serviços AWS em inglês. Comentários e propaganda do PDF ficam de fora.
- `explanation` só onde o PDF traz explicação (SAA), traduzida.
- Questão com figura: transcrever para texto ou `code`; se não der, descartar e anotar.

**Simulados novos:**

| slug | examCode | level | questões | minutos | corte |
|---|---|---|---|---|---|
| `cloud-practitioner` | CLF-C02 | associate | 65 | 90 | 70 |
| `solutions-architect-associate` | SAA-C03 | associate | 65 | 130 | 72 |

## Passo a passo de cada parte

1. `dev-backend-node`: extrair o texto do PDF, exportar o banco atual (se houver), descartar repetidas (no PDF e contra o banco, por significado), transcrever figuras, traduzir quando for o caso e gerar os arquivos de `banks/<slug>/`.
2. Revisor (agente novo, sem o histórico da tradução): conferir tradução contra o original, gabarito (todas as divergências), repetidas e estrutura (ids únicos, `answer` dentro de `options`, `pick` igual ao tamanho de `answer`).
3. Correções e nova revisão, no máximo 2 ciclos.
4. Conferência do usuário; com o ok, rodar o seed e conferir a contagem na tabela.

Testes não são executados pelos agentes; o usuário roda `bun run test`.

## Partes

Só CLF e SAA alteram o repositório (branch e PR). As demais mudam apenas dados.

| # | Prova | No PDF | Banco hoje | Idioma | Repositório | Branch | Status |
|---|---|---|---|---|---|---|---|
| 1 | DEA-C01 | 4 | 261 (`data-engineer-associate`) | inglês | `.gitignore` | `feat/provas-dea` | entregue (0 novas) |
| 2 | SOA-C03 | 32 | 141 (`cloudops-engineer-associate`) | inglês | nenhum | — | entregue (0 novas) |
| 3 | AIF-C01 | 93 | 233 (`ai-practitioner`) | pt-BR | nenhum | — | entregue (0 novas) |
| 4 | CLF-C02 | 225 | não existe | pt-BR | catálogo e teste | `feat/simulado-clf` | entregue (189 gravadas) |
| 5 | DOP-C02 | 160 | 424 (`devops-engineer-professional`) | inglês | nenhum | — | entregue (2 novas, 13 corrigidas, 426 gravadas) |
| 6 | SAP-C02 | 231 | 508 (`solutions-architect-professional`) | pt-BR | nenhum | — | entregue (4 novas, 512 gravadas) |
| 7 | SAA-C03 | 1019 | não existe | pt-BR | catálogo e teste | `feat/simulado-saa` | entregue (951 gravadas) |

Alterações no repositório:

- Parte 1: `/exams/` e `/banks/` no `.gitignore`.
- Partes 4 e 7: `simuladoSlug` em `app/_data/certifications/aws.ts` (`dev-backend-node`), lista esperada em `app/lib/certifications/catalog.test.ts` e documentação. O `simuladoSlug` só vai para o PR depois de o banco estar gravado.

Na parte 7 a tradução e a revisão são divididas em lotes entre vários agentes, com um passo final de deduplicação sobre o conjunto.

## Riscos conhecidos

- Os PDFs são coletâneas de terceiros e o gabarito pode estar errado além das divergências de voto; o revisor confere por amostra as sem divergência.
- `banks/` não é versionado: depois do seed, a cópia durável é a própria tabela.
