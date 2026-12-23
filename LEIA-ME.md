# LA GALGA — lagalga.com.br

Site estático, publicado pelo GitHub Pages. Não precisa de instalação: é só subir os arquivos.

- **Preços, cores e fotos:** bloco DADOS no começo de `assets/js/site.js`.
- **Foto nova:** em pé (4:5), salva em `assets/img/lagga/` como `nome.webp` (800 px de largura) e `nome-400.webp`. Depois acrescente uma linha em `FOTOS`.
- **Preço mudou?** Ajuste também `lowPrice`, `highPrice` e `priceRange` no começo do `index.html`, que é o que o Google lê.
- **3D:** o código está em `src/lagga3d.js`; `assets/js/lagga3d.js` é a versão pronta. Para gerar de novo:
  `npm i three@0.128.0 esbuild && npx esbuild src/lagga3d.js --bundle --format=esm --minify --target=es2020 --outfile=assets/js/lagga3d.js`

Licenças: three.js (MIT); fontes Allura, Oswald, Open Sans, Roboto Slab, Nunito e Montserrat (abertas, via Google Fonts).
