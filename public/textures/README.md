# Texturas de PCB e Chassi (Híbrido)

Esta pasta permite aplicar fotos *top-down* reais das placas-mãe ou texturas personalizadas sobre as peças procedurais da **Bancada 3D**.

## Como ativar

1. Coloque a imagem otimizada (`.webp` ou `.jpg`, ideal `1024×1024` ou `2048×2048`) aqui:
   - `public/textures/dell-5558-la-b843p.webp`
   - `public/textures/lenovo-g450-la-5081p.webp`
2. No arquivo `data/notebooks-data.json`, adicione o campo opcional `textureUrl` ao componente correspondente:
   ```json
   {
     "id": "d5558-mobo",
     "textureUrl": "/textures/dell-5558-la-b843p.webp"
   }
   ```
3. Se `textureUrl` não for definido ou falhar ao carregar, o visualizador usa automaticamente as texturas procedurais `1024×1024` geradas em tempo de execução por `pcbTextures.ts`.
