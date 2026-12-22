# Orcontec Digital Experience — verificação de pré-produção (v5)

## Testes realizados

Prévia local do site no navegador Chromium. Verificação de largura de documentos em viewport simulada, sem dispositivos físicos; a presença de barras de rolagem do navegador pode reduzir alguns pixels da área útil. O teste verifica excesso horizontal da página e o enquadramento dos principais contêineres.

| Viewport (px) | Início | Empresa | Serviços | Reforma tributária |
|---|---|---|---|---|
| 320 × 568 | OK | OK | OK | OK |
| 375 × 667 | OK | OK | OK | OK |
| 390 × 844 | OK | OK | OK | OK |
| 430 × 932 | OK | OK | OK | OK |
| 768 × 1024 | OK | OK | OK | OK |
| 844 × 390 | OK | OK | OK | OK |
| 1024 × 768 | OK | OK | OK | OK |

28 combinações sem excesso de largura ou contêiner principal fora da viewport. Inspeção visual representativa da página inicial desktop, celular 390px, menu móvel, seção de notícias e livro. Verificação da alteração efetiva das transformações CSS no scroll, inclusive em prévia de mesma origem com iframe de altura expandida e rolagem externa (janela interna sem rolagem). O controlador inclui alternativa geométrica via IntersectionObserver para prévias de origem diferente, mas esse cenário específico não foi reproduzido.

O Chromium disponível não forneceu WebGL; a revisão visual confirmou a alternativa CSS 3D. Os dados do contorno e a sintaxe JS foram verificados, não a renderização nativa com GPU. Não se declara compatibilidade universal nem validação física iOS/Android. A publicação privada é distinta do domínio oficial.

## Roteiro recomendado para primeiros testes públicos

- Testar Chrome/Edge e Firefox (Windows), Safari (iOS/macOS), Chrome (Android), em pelo menos dois aparelhos reais.
- Abrir página inicial e rolar suavemente para baixo e para cima: observar logo, pontos luminosos e arcos. Rolar até Notícias e observar livro. Se o dispositivo tiver a preferência de redução de movimento habilitada, as animações automáticas de rolagem serão desativadas intencionalmente; teste também com movimento padrão.
- Com GPU habilitada, confirmar WebGL e observar a borda lateral durante giro/arrasto; verificar também a alternativa CSS quando WebGL não estiver disponível.
- Em celular: tocar menu, navegar Empresa, Serviços, Notícias e Contato, girar para paisagem, testar teclado e zoom, conferir que não há rolagem horizontal.
- Conferir todos os botões de WhatsApp, e-mail, telefones, endereço, redes sociais, mapa e cartilha. Conferir a disponibilidade dos recursos externos do site legado; não houve envio de mensagens ou validação de serviços de terceiros.
- Revisar conteúdo editorial, integração do formulário legado, política de privacidade e autorização para publicação das imagens e marca.
- Usar DevTools/Lighthouse após publicação para medir desempenho em rede móvel e acessibilidade. Monitorar uso de memória e desempenho durante WebGL em aparelhos de entrada.
