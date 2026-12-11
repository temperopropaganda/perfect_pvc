# Medição no lançamento do site

Checklist para deixar a medição funcionando quando o site novo substituir o atual em
https://perfectpvc.com.br. Escrito em 2026-12-11, com o site ainda em homologação. Antes de
executar, confira se os IDs e o estado abaixo continuam valendo.

Cada item diz **quem faz**: Claude (pelo código ou pelo navegador integrado) ou uma **pessoa**
(acessos, aceites, pagamentos e decisões).

## Estado atual

| O quê                     | Valor                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Contêiner do GTM          | **GTM-MFWDG7WP** (conta "Perfect", contêiner "perfectpvc.com.br"), versão 3 publicada         |
| Configuração do contêiner | `tracking/gtm-container.json` (mapa dos eventos em `tracking/README.md`)                      |
| GA4                       | **G-MV967606M9**, a mesma propriedade do site atual. A Tempero ainda **não tem acesso** a ela |
| Pixel da Meta             | **1381974273244747** ("Pixel de Perfect PVC", conta de anúncios 846524200570143)              |
| Google Ads                | Nenhuma conta da Perfect encontrada no MCC da Tempero (893-472-3647)                          |
| Site novo                 | Só carrega o GTM com `VITE_GTM_ID` definido no build; sem a variável, nenhuma tag carrega     |
| Site atual                | Usa gtag (G-MV967606M9) e o Pixel direto no HTML, sem GTM                                     |
| Formulários               | Envio **simulado** (`src/application/services/lead-submission-service.ts`)                    |

O site dispara no `dataLayer`: `generate_lead` (orçamento, arquiteto, revendedor), `quote_open`,
`contact_whatsapp`, `contact_dealer`, `click_catalog`, `click_directions` e `consent_granted`. O
`generate_lead` só dispara depois de o envio ser confirmado.

## 1. Antes do dia do lançamento

- [ ] **Pessoa:** conseguir acesso de **administrador** à propriedade GA4 G-MV967606M9 para
      temperomcc@gmail.com. Quem dá o acesso é a Perfect ou a agência anterior. Sem ele, a etapa 4
      fica bloqueada.
- [ ] **Pessoa:** decidir se a Perfect terá conta no Google Ads e criá-la ou vinculá-la ao MCC da
      Tempero. A criação e o meio de pagamento ficam com uma pessoa. Sem conta, a etapa 6 fica de
      fora.
- [ ] **Claude:** ligar o envio real dos formulários (CRM ou e-mail) no lugar do envio simulado em
      `lead-submission-service.ts`. O `generate_lead` continua disparando só no sucesso: confirmar
      que um envio com erro **não** gera o evento.
- [ ] **Claude + pessoa:** colocar no aviso de cookies (`src/components/organisms/CookieConsent`) um
      link para a política de privacidade da Perfect. A página e o texto da política vêm da Perfect.
- [ ] **Pessoa:** verificar o domínio perfectpvc.com.br no Gerenciador de Negócios da Meta
      (Configurações da empresa → Segurança da marca → Domínios). Isso exige acesso ao DNS ou ao
      servidor do site.

## 2. Build de produção (Claude)

- [ ] Definir no ambiente do build:
  - `VITE_SITE_ORIGIN=https://perfectpvc.com.br`
  - `VITE_GTM_ID=GTM-MFWDG7WP`

  Os dois vêm do `.env.example`. O `.env` não é versionado; quem publica define essas variáveis no
  servidor ou na máquina que roda o build.

- [ ] Trocar a `BASE` de `vite.config.ts` e o `RewriteBase` e o `ErrorDocument` de
      `public/.htaccess`, que hoje apontam para a subpasta `/perfect-pvc/` da homologação.
- [ ] Rodar `npm run verify`.
- [ ] Conferir no HTML gerado em `dist/` que não sobrou nenhuma tag direta (gtag, fbq). O GTM
      carrega pelo JavaScript da aplicação, não pelo HTML.

## 3. Logo depois de publicar (Claude, pelo navegador integrado)

- [ ] **Medição dupla:** abrir https://perfectpvc.com.br e confirmar que o gtag e o Pixel do site
      antigo **não** estão mais lá. O console deve mostrar só o `gtm.js?id=GTM-MFWDG7WP` e, depois do
      GTM, o `gtag/js?id=G-MV967606M9`. Se o site antigo continuar em outro endereço (subdomínio,
      landing page), as tags diretas dele seguem valendo lá e não conflitam.
- [ ] **Aviso de cookies:** ele aparece na primeira visita. Antes do aceite, `fbq` não existe e o GA4
      envia `gcs=G100`. Depois do aceite, o Pixel carrega na hora e o GA4 envia `gcs=G111`.
- [ ] **Cache do gtm.js:** se o navegador mostrar uma versão antiga do contêiner, forçar com
      `fetch('https://www.googletagmanager.com/gtm.js?id=GTM-MFWDG7WP', {cache: 'reload'})` no
      console do próprio site e recarregar. O cache é separado por site, então recarregar a URL do
      gtm.js em outra aba não resolve.
- [ ] **Fluxos reais**, conferindo no Tempo real do GA4 e em Eventos de teste da Meta:
  - Troca de página sem recarregar (ex.: Início → Produtos): `page_view` no GA4 e `PageView` na Meta.
  - "Solicitar orçamento" no header e numa página de produto: `quote_open` com `origin` e `product`.
  - Envio do orçamento: `generate_lead` com `form_type=orcamento` e `Lead` na Meta, **uma vez só**.
    Se aparecer um segundo `Lead` sem categoria, a detecção automática da Meta voltou (ver etapa 5).
  - Cadastro em /arquitetos e em /seja-revendedor: `generate_lead` com o `form_type` certo e sem
    herdar parâmetros do evento anterior.
  - Clique no WhatsApp: `contact_whatsapp` com `context`. Clique em telefone ou e-mail de um
    revendedor em /onde-comprar: `contact_dealer`. Também conferir `click_catalog` e
    `click_directions`.
- [ ] Usar dados de teste identificáveis (ex.: nome "Teste Tempero") e avisar a Perfect para
      descartar esses leads.

## 4. GA4 (Claude, depois de a pessoa liberar o acesso)

- [ ] Em Administrador → Fluxo de dados → Medição otimizada, deixar ligado "Mudanças de página com
      base no histórico do navegador". O `page_view` do site, que é um SPA, depende disso.
- [ ] Na mesma tela, desligar "Interações com formulários". Os eventos `form_start` e
      `form_submit` automáticos não respeitam o envio confirmado e duplicariam o `generate_lead`.
- [ ] Marcar `generate_lead` como **evento principal**. Opcional: `contact_whatsapp` também.
- [ ] Criar dimensões personalizadas de evento para `form_type`, `lead_profile`, `product`,
      `origin`, `context`, `method` e `dealer`. Sem elas, os parâmetros chegam mas não aparecem nos
      relatórios.
- [ ] Retenção de dados em 14 meses e filtro de tráfego interno (IP da Perfect e da Tempero).
- [ ] Anotar no GA4 a data do lançamento. O histórico do site antigo continua na mesma propriedade.

## 5. Meta (Claude + pessoa)

- [ ] **Claude:** no Gerenciador de Eventos → Pixel de Perfect PVC → Configurações, desligar a
      configuração automática de eventos. O contêiner já desliga isso no código (`autoConfig`
      false), mas a Meta avisou que começaria a enviar eventos automáticos em 8 de janeiro de 2027.
- [ ] **Claude:** em Visão geral, conferir que `PageView`, `Lead` e `Contact` chegam do domínio
      perfectpvc.com.br.
- [ ] **Claude + pessoa:** API de Conversões (CAPI). Precisa do domínio verificado (etapa 1).
  - Caminho recomendado: o **Conversions API Gateway** da Meta (Gerenciador de Eventos →
    Configurações → Conversions API Gateway). A alternativa é um servidor GTM server-side (Stape),
    com custo mensal. A escolha é da pessoa, porque um dos dois tem custo de hospedagem.
  - Para não contar o mesmo lead duas vezes (Pixel + CAPI), o site precisa enviar um `event_id` no
    `generate_lead`, e a tag "Meta - Lead" precisa repassá-lo como `eventID`. Isso é uma mudança de
    código (Claude) e de tag no GTM.
- [ ] **Pessoa:** nos anúncios, otimizar as campanhas de lead para o evento `Lead` do Pixel.

## 6. Google Ads (Claude, se houver conta)

- [ ] Vincular o Google Ads ao GA4 (Administrador do GA4 → Vinculações de produtos).
- [ ] Criar a conversão. Escolher um dos caminhos, não os dois:
  - **Importar** o evento principal `generate_lead` do GA4. É o mais simples.
  - Ou criar no GTM a tag "Acompanhamento de conversões do Google Ads" (AW-…/rótulo) no acionador
    "CE - generate_lead", mais a tag "Vinculador de conversões" em All Pages. Depois, atualizar
    `tracking/gtm-container.json`.
- [ ] Ligar a codificação automática (gclid) nas configurações da conta.
- [ ] Opcional: conversões otimizadas. Exigem enviar e-mail e telefone criptografados para o
      Google: é uma decisão de privacidade, a pessoa decide.

## 7. UTMs nas campanhas (pessoa, com apoio do Claude)

Todo link de anúncio para o site leva UTMs, no mesmo padrão:

| Parâmetro      | Valor                                                                     |
| -------------- | ------------------------------------------------------------------------- |
| `utm_source`   | `meta`, `google`, `youtube`                                               |
| `utm_medium`   | `cpc` (busca), `paid_social` (Meta), `display`, `video`                   |
| `utm_campaign` | nome da campanha em minúsculas com hífen, ex.: `leads-cliente-final-2027` |
| `utm_content`  | criativo ou público, ex.: `video-janela-oscilo`                           |

Na Meta, usar os parâmetros dinâmicos no campo "Parâmetros de URL":
`utm_source=meta&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}`.
No Google Ads, a codificação automática já identifica a campanha; UTMs só para outras plataformas.

## 8. Depois de 48 horas (Claude)

- [ ] Comparar os leads recebidos (CRM ou e-mail) com os `generate_lead` do GA4 e os `Lead` da Meta
      no mesmo período. Uma diferença acima de uns 20% indica tag falhando ou consentimento recusado
      demais.
- [ ] Ver em "Qualidade do contêiner", no GTM, se há avisos.
- [ ] Se algo mudou no GTM durante o lançamento, exportar o contêiner e atualizar
      `tracking/gtm-container.json`.

## Como manter

- Mudança de layout não afeta a medição, desde que três coisas continuem valendo:
  - os formulários chamam o `onSubmit` dos hooks;
  - os botões de orçamento chamam `openQuote`;
  - os links de WhatsApp são `wa.me` e os cards de revendedor mantêm o `data-dealer`.
- Para testar localmente com o GTM ligado, use o servidor `perfect-pvc-gtm` de
  `.claude/launch.json` (porta 5174). O modo de visualização do GTM não abre no navegador
  integrado, porque ele não abre a janela pop-up do Tag Assistant. Teste pela rede e pelo
  `dataLayer`, ou pelo modo de visualização num Chrome comum.
