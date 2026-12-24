# Orcontec Digital Experience — SEO e desempenho

## Atualização de 24/12/2026 — desempenho e notícias

Base desta atualização: commit `8c91aa0` ([REFACTOR] Melhoria dos prêmios ajustes de links).

- A logo 3D preserva os 6.774 pontos de contorno, 40.652 vértices, 67.744 triângulos,
  textura original, antialiasing e limite de resolução do canvas. O WebGL desenha
  sob demanda, com suavização dependente do tempo; a flutuação em repouso passa
  para CSS, sem renderizar a malha a cada quadro. As 26/36 camadas de fallback
  são criadas apenas se o WebGL falhar. Mouse, teclado, arraste e scroll permanecem.
- As quatro fontes foram convertidas integralmente para WOFF2, sem subsetting;
  as fontes TTF permanecem no repositório, mas não são baixadas pelo CSS.
- A logo horizontal mantém o WebP original. As versões para tamanhos menores são
  redimensionadas com Lanczos e codificadas sem perdas. As fotos usam versões
  responsivas de alta qualidade (WebP 98 ou lossless); todas mantêm o original
  como candidato de maior resolução. Não houve modificação de enquadramento,
  CSS de disposição das fotos nem dos arquivos de premiações.
- O PNG da logo para compartilhamento e dados estruturados foi restaurado a
  partir do WebP original, sem diferença de pixels. As três matérias agora têm
  imagens exclusivas de compartilhamento (1200 × 630), sem requisição extra
  durante a visita normal, metadados Article, breadcrumb e data de publicação.
- Novas páginas: `escala-5x2.html` e `cnpj-produtor-rural.html`. Ambas têm
  título, descrição, URL canônica, fontes oficiais, CTAs existentes, links
  cruzados com as demais notícias e entradas no sitemap. A data editorial da
  publicação foi definida como 24/12/2026; revise o conteúdo se publicar depois.
- A atualização não modifica os modelos, imagens, JS ou CSS dos troféus,
  e não minifica CSS/JavaScript.

Para aplicar, extraia o pacote incremental sobre a raiz do repositório.
Depois:
```powershell
py -3 scripts/configure_seo.py --base-url https://joaoac05.github.io/Orcontec/
py -3 scripts/verify_project.py
py -3 -m http.server 8000 --directory dist
```
O verificador agora cobre 6 páginas, srcset, metadados, referências de
compartilhamento, artigos e sitemap. Ao migrar para o domínio oficial,
execute o mesmo gerador com a URL definitiva, como nas instruções históricas
abaixo. Revise a notícia trabalhista após o prazo de 15/01/2027 e a notícia rural
quando a Sefaz-MT disponibilizar a vinculação estadual.

As notas e descrições das versões anteriores abaixo são históricas.
A medição publicada de referência de 24/12/2026 foi 97 mobile / 70 desktop;
não confunda essa referência com uma medição da versão ainda não publicada.

---

Base: repositório `JoaoAc05/Orcontec`, branch `main`, commit
`3264cf196ea97432d5019c438900490fb55a3f26` ([REFACTOR] Organização do código).

O ZIP de atualização reúne somente arquivos novos/alterados. Extraia na raiz
do seu repositório, mantendo as pastas existentes. Não substitua a pasta
`dist` inteira por uma pasta vazia: mescle o conteúdo e preserve os
demais recursos, inclusive as imagens originais, fontes, CSS, JS e Docs.

## Alterações implementadas

- Cinco fotografias originais convertidas para WebP (qualidade 90), nas mesmas
  dimensões dos pixels originais. As dimensões/recortes definidos na página
  não foram alterados. O peso conjunto caiu de 2.395.581 para 663.702 bytes
  (72,29%). As diferenças fotográficas inerentes à compressão com perdas não
  mudam o enquadramento.
- As duas imagens da marca foram convertidas para WebP **sem perdas**:
  o conteúdo RGBA é idêntico, pixel a pixel, aos PNGs. Os PNGs permanecem
  no projeto para geração da geometria e compartilhamento social.
- Favicon PNG quadrado de 96 × 96 px, derivado do símbolo institucional.
- Decodificação assíncrona das imagens comuns, carregamento lazy mantido nas
  fotografias abaixo da dobra e nos mapas, lazy no logo do rodapé. A imagem
  principal de Empresa não é adiada por lazy loading, pois fica próxima ao
  início da página.
- Criação da malha WebGL em buffers tipados de tamanho pré-calculado e
  reaproveitamento das dimensões da cena, evitando leitura de layout a cada
  frame. A geometria original, textura, shaders, resolução, interações de
  mouse, teclado e scroll e comportamento de movimento reduzido foram mantidos.
  Teste dos buffers: 40.652 vértices e 203.232 índices idênticos em bytes.
- Canonical, Open Graph, JSON-LD (AccountingService, WebSite, WebPage/AboutPage
  e Article), sitemap e robots.txt. Todos os títulos HTML continuam
  literalmente `Orcontec`. Os conteúdos, fontes TTF, CSS e site.js continuam
  como no commit de referência.
- Redirecionamentos permanentes de rotas antigas no Vercel.
- Link da cartilha passa a apontar para o próprio projeto.

As novas imagens substituem referências nos HTML/JS; as JPG/PNG antigas
não são baixadas por essas referências, embora permaneçam no repositório.
Isso não é uma medição completa de transferência HTTP nem de PageSpeed.
A imagem PNG horizontal continua servindo aos metadados de compartilhamento.

## 1. Aplicar a atualização e adicionar a cartilha

1. Faça um backup local (ou crie uma branch antes de mesclar).
2. Extraia o ZIP **na raiz** do repositório, sobrescrevendo só os arquivos do ZIP.
3. Baixe a cartilha original de
   https://orcontecweb.com.br/cartilha-trabalhista-2020.pdf .
4. Salve o PDF real exatamente como:

   ```text
   Orcontec/
   ├── dist/
   │   ├── index.html
   │   ├── cartilha-trabalhista-2020.pdf
   │   ├── assets/
   │   └── Docs/
   ├── scripts/
   │   └── configure_seo.py
   └── vercel.json
   ```

   Não use `dist/Docs/` para a cartilha. Preservar o nome e o caminho
   original permite manter links públicos antigos válidos no domínio oficial.
   O botão da home já usa o endereço relativo `cartilha-trabalhista-2020.pdf`.
   O arquivo PDF não está no ZIP; até copiá-lo, o botão não funcionará.

5. Rode os comandos na raiz, no Windows (Python 3.9+):

   ```powershell
   py -3 scripts/configure_seo.py --base-url https://joaoac05.github.io/Orcontec/
   py -3 scripts/verify_project.py
   ```

   Em Linux/macOS, use `python3` em vez de `py -3`. O gerador adiciona
   a cartilha ao sitemap se o arquivo estiver presente.
   O verificador original exige que todos os links internos existam,
   então só passa depois de copiar o PDF verdadeiro.

6. Teste localmente (sem depender da hospedagem):

   ```powershell
   py -3 -m http.server 8000 --directory dist
   ```

   Acesse http://localhost:8000/ e confira menu, abas, imagens, mapa, WhatsApp,
   rolagem, mouse/arraste, teclado na logo e abertura do PDF.
   Encerre com Ctrl+C.

7. Faça commit e push. O workflow Pages original já publica `dist/` e não
   foi alterado. Compare a mesma URL no PageSpeed Insights antes/depois,
   após o novo deploy. A versão do pacote está configurada para o GitHub Pages.

## 2. Ambiente de testes e domínio oficial

A versão do portfólio é uma prévia. Não envie o sitemap de prévia ao Google
se seu objetivo é manter apenas `orcontecweb.com.br` na pesquisa.

Por padrão, o pacote permite indexação e usa canonicals da URL do GitHub
Pages para que os testes de SEO do Lighthouse não sejam afetados por noindex.
Para evitar que a cópia pública dispute indexação com o site oficial,
após os testes (ou desde já, se não precisar da nota SEO da prévia), gere:

```powershell
py -3 scripts/configure_seo.py --base-url https://joaoac05.github.io/Orcontec/ --noindex
```

Isso adiciona noindex, remove o sitemap de prévia e mantém a página
acessível ao rastreador. O Lighthouse pode penalizar noindex na nota SEO.
O robots.txt em /Orcontec/robots.txt não é o robots.txt raiz de
joaoac05.github.io: só terá efeito de robots.txt ao publicar na raiz de
um domínio personalizado. Não bloqueie o acesso do Googlebot ao noindex.
Se já houver uma cópia indexada, a remoção depende de novo rastreamento.

**Antes de apontar o DNS oficial**, gere a versão de produção (sem noindex):

```powershell
py -3 scripts/configure_seo.py --base-url https://orcontecweb.com.br/
py -3 scripts/verify_project.py
```

O comando atualiza somente o bloco de SEO nos HTMLs cadastrados no gerador e os arquivos
sitemap.xml e robots.txt; ele não altera títulos nem layout. Se o host
oficial escolhido for www, use o endereço www em todos os canônicos.
Confirme que a URL oficial escolhida serve HTTP 200 e HTTPS válido, que
as variantes redirecionam para ela, e que a prévia não compete com o site.
Se houver uma prévia separada e a produção for outro deploy, aplique
noindex somente à prévia, nunca aos mesmos arquivos da produção.

### Redirecionamentos de migração

URLs antigas verificadas na origem:

| Antiga | Nova |
|---|---|
| / | / |
| /index.php | / |
| /index.html | / |
| /empresa.php | /empresa.html |
| /servicos.php | /servicos.html |
| /cartilha-trabalhista-2020.pdf | /cartilha-trabalhista-2020.pdf |

O `vercel.json` incluído configura os redirecionamentos permanentes
(308) das quatro rotas que mudam. O arquivo não é interpretado pelo
GitHub Pages. No GitHub Pages com domínio personalizado, use hospedagem
ou camada HTTP que suporte redirecionamentos permanentes para preservar
as rotas antigas; o Pages puro não oferece regras arbitrárias de 301/308.
Não redirecione todas as URLs desconhecidas à home: primeiro inventarie
URLs indexadas/backlinks no Search Console e nos logs do site antigo.
Preserve registros DNS de e-mail (MX, SPF, DKIM, DMARC) ao migrar a hospedagem.
Se usar Vercel para o site empresarial em produção, considere plano
adequado a uso comercial; Hobby é reservado para uso pessoal/não comercial.

### Dependência ainda a decidir: formulário antigo

Os três HTMLs index.html, empresa.html e servicos.html contêm:

```html
<a class="secondary-contact-link" href="https://orcontecweb.com.br/#contato" target="_blank" rel="noopener noreferrer">Prefere usar o formulário de contato?</a>
```

Mantivemos o link no pacote para preservar sua função na versão de testes.
Ao transferir o domínio, ele não abrirá mais o formulário PHP anterior:
cairá na seção de contato do próprio site novo. Antes de migrar, decida
entre manter um formulário existente em outra URL HTTPS funcional,
ou substituir essa opção secundária por um canal que já existe (e-mail
ou WhatsApp) após aprovação. Exemplo de substituição por e-mail:

```html
<a class="secondary-contact-link" href="mailto:contato_orcontec@hotmail.com">Prefere enviar um e-mail?</a>
```

Isso altera o meio de contato, não é um formulário equivalente. Não criei
backend, serviço externo nem coleta adicional de dados. Google Maps, WhatsApp
e redes sociais continuam externos por natureza. Os links do Sitecontábil foram
retirados na revisão posterior de premiações. O link antigo de política de cookies está comentado no HTML:
não é renderizado. Convém confirmar que o portal de atendimento legado
não é utilizado por clientes, pois o site novo não implementa autenticação.

## 3. Google Search Console

1. Acesse https://search.google.com/search-console/ . Se a empresa já
   possui uma propriedade do domínio, solicite acesso como proprietário
   ou usuário autorizado; mantenha a propriedade e seu histórico.
2. Se ainda não existe, clique em Adicionar propriedade, escolha
   **Domínio**, informe `orcontecweb.com.br` (sem https://).
3. Copie o valor TXT gerado pelo Google, `google-site-verification=...`.
   Abra o painel do provedor DNS autoritativo do domínio e adicione registro
   TXT para o domínio raiz (nome @ ou em branco, de acordo com o painel).
   Não apague outros TXT. Aguarde a propagação e clique em Verificar.
   Mantenha o registro depois da confirmação. Esta etapa pode ser feita
   antes de publicar o site novo.
   Se não tiver acesso ao DNS, na propriedade **Prefixo do URL**, use o
   método de arquivo HTML e coloque o arquivo fornecido pelo Google,
   sem renomeá-lo, dentro de `dist/` (raiz web).
4. Depois da migração, confirme que
   https://orcontecweb.com.br/sitemap.xml e
   https://orcontecweb.com.br/robots.txt estão públicos, acessíveis e com
   o domínio certo. Não envie o sitemap enquanto a versão antiga estiver
   no domínio oficial.
5. Em Indexação → Sitemaps, adicione o URL
   https://orcontecweb.com.br/sitemap.xml e clique em Enviar.
6. Em Inspeção de URL, inspecione a página inicial e teste o URL publicado.
   Solicite indexação para /, /empresa.html, /servicos.html e
   /reforma-tributaria.html; valide o canonical, a disponibilidade de
   rastreamento e os redirecionamentos. Não há necessidade de solicitar
   mudança de endereço do Search Console se o domínio continua o mesmo.
7. Monitore Indexação → Páginas, Desempenho → Resultados da pesquisa
   (cliques, impressões, CTR, posição média, consultas Orcontec e
   contabilidade + Marcelândia) e Core Web Vitals. A indexação e as
   posições não são garantidas e podem oscilar durante o novo rastreamento.
   Não apague a antiga propriedade ou token de verificação.

## 4. PageSpeed e critérios para verificar

Resultados informados antes desta atualização:

| Indicador | Antigo celular | Antigo desktop | Novo celular | Novo desktop |
|---|---:|---:|---:|---:|
| Desempenho | 69 | 81 | 61 | 69 |
| Acessibilidade | 60 | 60 | 100 | 100 |
| Práticas recomendadas | 100 | 100 | 100 | 100 |
| SEO | 75 | 75 | 100 | 100 |

A pontuação SEO 100 é uma verificação técnica do Lighthouse; não é
uma promessa de posição no Google. Repita três execuções nas mesmas
condições (URLs, versões, dispositivo e sem extensões) e compare mediana,
Largest Contentful Paint (LCP), Total Blocking Time (TBT), Speed Index
e Cumulative Layout Shift (CLS), além de solicitações/tamanho de rede.
Nos dados reais de usuários, acompanhe LCP <= 2,5 s, INP <= 200 ms e
CLS <= 0,1 no percentil 75. A ausência de dados CrUX em sites pequenos
não significa que exista um problema.

O peso das fontes atuais (TTF, cerca de 882 kB no total) não foi alterado
por escolha do responsável. Se depois dos testes o LCP/TBT ainda estiver
alto, analise o elemento LCP, a cadeia de requisições e o tempo de
renderização WebGL antes de novas mudanças. Conversão das fontes para
WOFF2 pode ser uma próxima etapa, mantendo famílias e pesos.

## Validações e limites

- HTML: títulos e textos visíveis, classes CSS, arquivos e âncoras
  conferidos; JSON-LD e sitemap validados sintaticamente.
- CSS, site.js, logo-contours.js e fontes intactos.
- Geometria confirmada por comparação byte a byte dos buffers;
  texturas da marca pixel a pixel idênticas.
- Script SEO testado com domínio de prévia, com domínio oficial,
  com PDF presente em uma cópia de teste e com noindex. A cartilha real
  continua pendente e nenhum PDF de teste é distribuído.
- Não foi executada uma auditoria real de PageSpeed após o deploy nem
  um teste visual em navegador real da nova versão neste ambiente.
  Verifique a renderização e a responsividade no site publicado.
- O sitemap e os dados estruturados ajudam rastreio e entendimento do
  conteúdo, mas não garantem resultados enriquecidos nem colocação.
- Acessibilidade, práticas recomendadas e SEO declarados são seus
  resultados de base antes das alterações — não novas medições.

## Referências oficiais

- https://support.google.com/webmasters/answer/9008080?hl=pt
- https://support.google.com/webmasters/answer/7451001?hl=pt
- https://support.google.com/webmasters/answer/9012289?hl=pt
- https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
- https://developers.google.com/search/docs/crawling-indexing/301-redirects
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://developers.google.com/search/docs/appearance/core-web-vitals?hl=pt-br
- https://developers.google.com/search/docs/crawling-indexing/block-indexing
- https://vercel.com/docs/project-configuration/vercel-json
- https://schema.org/AccountingService
