# Modelos 3D `.glb` Híbridos

Esta pasta permite substituir qualquer peça procedural da **Bancada 3D** por um modelo `.glb` real (exportado do Blender, Fusion 360 ou fotogrametria) sem alterar o código do visualizador.

## Como ativar

1. Coloque o arquivo `.glb` dentro desta pasta, por exemplo:
   - `public/models/asus-x550l-mobo.glb`
   - `public/models/hp-1030-g3-bottom.glb`
2. No arquivo `data/notebooks-data.json`, adicione o campo opcional `modelUrl` ao componente correspondente:
   ```json
   {
     "id": "x550l-mobo",
     "modelUrl": "/models/asus-x550l-mobo.glb"
   }
   ```
3. Recomendações:
   - **Escala:** `1 unidade = 1 cm` (centralizado na origem do componente).
   - **Eixo Y:** para cima (`+Y`).
   - **Compressão:** prefira Draco ou Malha otimizada (`< 5 MB` por peça) para manter fluidez no celular.
   - Se o arquivo falhar ou não existir, o `HybridModelLoader` faz *fallback* automático e silencioso para a geometria procedural.
