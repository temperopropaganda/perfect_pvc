# Medição (GTM)

`gtm-container.json` é a configuração (versão 3 publicada) do contêiner **GTM-MFWDG7WP** (conta Perfect), pronta para
importar em Administrador → Importar contêiner (mesclar no espaço de trabalho). Se mudar algo no
GTM, exporte de novo e substitua este arquivo para manter o histórico no repositório.

| Evento do site (dataLayer)           | GA4                           | Meta     |
| ------------------------------------ | ----------------------------- | -------- |
| carregamento e troca de página       | page_view (medição otimizada) | PageView |
| `generate_lead`                      | generate_lead                 | Lead     |
| `quote_open`                         | quote_open                    | —        |
| `contact_whatsapp`                   | contact_whatsapp              | Contact  |
| `contact_dealer`                     | contact_dealer                | Contact  |
| `click_catalog` / `click_directions` | mesmo nome                    | —        |

- GA4: G-MV967606M9 (a mesma propriedade do site antigo). Pixel da Meta: 1381974273244747.
- As tags da Meta exigem `ad_storage` concedido (Consent Mode); o evento `consent_granted`, enviado
  pelo site quando a pessoa aceita os cookies, dispara o Pixel na mesma página.
- O site só carrega o GTM com `VITE_GTM_ID=GTM-MFWDG7WP` definido no ambiente do build.

No lançamento do site em produção, seguir o checklist de [LANCAMENTO.md](LANCAMENTO.md).
