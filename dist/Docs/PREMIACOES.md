# Orcontec — Vitrine de premiações

Atualização incremental sobre `Orcontec_SEO_Desempenho.zip` (base refatorada).
Não substitua o diretório `dist` completo. Mescle os arquivos desta entrega na raiz
do repositório existente, preservando todo o conteúdo que não está no pacote.

## O que foi acrescentado

- Página inicial: nova seção de reconhecimento após a apresentação da empresa;
  quatro troféus, texto institucional e link para a seção de premiações em Empresa.
- Página Empresa: nova seção de reconhecimento antes da galeria histórica;
  quatro troféus com contexto sobre a trajetória e os reconhecimentos em Marcelândia.
- Modelos ACEMAR (Melhores do Ano, 2026), escritório e contador.
- Modelos EMPROV (Qualidade e Atendimento, 2025), escritório e contador.
- Identificação: Orcontec; Hugo Marcel Cordeiro.
- Cada representação tem geometria tridimensional, frente, verso, bordas, base e
  materiais próprios. As diferenças das placas estão modeladas, sem sobrepor a
  mesma fotografia a uma caixa.
- Os reflexos e o ambiente das fotografias de referência não integram os modelos.
  A madeira recebe uma textura procedural e o brilho é calculado pela iluminação.
  As dimensões, a tipografia, os detalhes dos emblemas e a tonalidade dos materiais
  são aproximações visuais: não são uma captura fotogramétrica ou reprodução
  dimensional de precisão.
- Os modelos seguem o formato GLB/glTF 2.0 e podem ser abertos no Blender.
- O visitante vê prévias WebP com carregamento tardio. Apenas ao clicar em
  **Girar em 3D** é realizado o download do modelo específico. O mouse e o toque
  permitem rotacioná-lo; o teclado usa as setas, e Home ou **Restaurar vista**
  retorna ao enquadramento inicial.
- A rotação não é automática e o desenho ocorre apenas quando necessário.
  Sem WebGL 2, a imagem permanece disponível com mensagem informativa.
- Não foram adicionadas bibliotecas externas, CDNs, scripts de terceiros,
  rastreadores ou serviço de armazenamento remoto. Todo o conteúdo é local.

## Arquivos para adicionar e substituir

```
dist/
├── index.html                          (substituir pela versão atualizada)
├── empresa.html                        (substituir pela versão atualizada)
├── premiacoes.css                      (novo)
├── premiacoes.js                       (novo)
└── assets/
    └── premiacoes/
        ├── acemar-2026-escritorio.glb
        ├── acemar-2026-escritorio.webp
        ├── acemar-2026-contador.glb
        ├── acemar-2026-contador.webp
        ├── emprov-2025-escritorio.glb
        ├── emprov-2025-escritorio.webp
        ├── emprov-2025-contador.glb
        └── emprov-2025-contador.webp
```

Os CSS/JS novos são isolados da estrutura anterior. O restante das páginas,
metadados SEO, referências às imagens e scripts existentes foram preservados.
Caso tenha editado online o HTML depois da atualização de SEO, mescle apenas
a nova seção e os dois recursos no <head> em cada página em vez de sobrescrever
as suas alterações recentes.

## Teste local antes de publicar

A partir da raiz do repositório, no Windows com Python instalado:

```powershell
py -3 -m http.server 8000 --directory dist
```

Abra:
- http://localhost:8000/
- http://localhost:8000/empresa.html#premiacoes

Verifique as quatro prévias, as rotações 360°, os versos, as inscrições,
a navegação com as teclas de seta, o botão de restaurar e a experiência em
uma tela estreita. Use o servidor HTTP para permitir o carregamento dos GLBs;
abrir diretamente um HTML com file:// pode impedir a requisição fetch.

No navegador, verifique a aba Network: não deve haver solicitação de arquivos
GLB antes de ativar o botão. Cada troféu carrega o seu modelo sob demanda.

Depois dos testes, faça commit e push para o mesmo repositório de hospedagem
que já mantém o site. O workflow de publicação existente não precisa de mudanças.

## Validação realizada

- Quatro GLBs válidos, com malhas indexadas, materiais distintos e texturas quando
  aplicável; renderizadas vistas frontal e traseira de cada modelo em OpenGL ES 3
  com os shaders usados pelo visualizador WebGL 2. Sem erros de OpenGL.
- Sintaxe de JavaScript verificada.
- HTML: quatro cartões em cada página, referências locais existentes, IDs
  únicos, title e canonical mantidos.
- As imagens de prévia WebP derivam de renderizações dos próprios modelos,
  não de fotografias retocadas.
- O navegador executável do ambiente de teste não estava instalado; portanto,
  a interação DOM completa e a experiência mobile em navegador real devem ser
  verificadas localmente antes do deploy.
- Nenhuma medição de PageSpeed após a alteração ou publicação foi realizada.

