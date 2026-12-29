# Bancada 3D — Análise, Mapeamento e Manutenção de Notebooks

Aplicação web interativa voltada para técnicos de manutenção e bancada eletrônica, construída com **Next.js (App Router)**, **React 19**, **TypeScript estrito**, **Tailwind CSS** e **Three.js (`@react-three/fiber` / `@react-three/drei`)**.

## Modelos incluídos
- **Asus X550L** (X550LA / X550LD / X550LC)
- **Dell Inspiron 15 5558** (Série 5000)
- **Lenovo G450** (Compal KIWA5 LA-5081P)
- **HP EliteBook x360 1030 G3**

## Funcionalidades
- **Visualizador 3D com Vista Explodida** em 5 camadas (`0–4`) usando a fórmula `baseY + layer * explodeFactor * 4.5`
- **4 modos de visualização:** Normal, Raio-X, Mapa de Risco e Pontos de Teste (`TP1`, `TP2`, ...)
- **Câmera inteligente:** foco suave ao clicar em peças ou pontos de teste
- **Checklist de desmontagem segura** com alertas críticos e progresso salvo no `localStorage`
- **Diagnóstico guiado por sintoma** com atalhos diretos para os pontos de teste no 3D
- **Painel de Bancada & Ferramentas:** Multímetro, Fonte Assimétrica, Testador USB-C PD (incl. protocolo HP de 10 piscadas âmbar + Hard Reset 40s) e Gravador de BIOS (1.8V vs 3.3V)
- **Anotações técnicas** por notebook e componente persistidas localmente no navegador

## Executar localmente
```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Build de produção
```bash
npm run typecheck
npm run build
npm start
```

## Deploy na Vercel
Este repositório está pronto para deploy direto na [Vercel](https://vercel.com):
1. Importe o repositório `Pyuri213/bancada-3d` na Vercel.
2. O framework **Next.js** será detectado automaticamente (`npm run build`).
3. Nenhuma variável de ambiente obrigatória é necessária no MVP (os dados vêm de `data/notebooks-data.json`).

## Estrutura
- `data/notebooks-data.json` — Fonte única de dados (coordenadas 3D em cm, Part Numbers, riscos, TPs, checklists e árvores de diagnóstico)
- `docs/` — PRD e especificações técnicas dos 4 notebooks
- `src/components/viewer3d/` — Motor 3D procedural (pronto para futura troca por `.glb`)
- `src/components/workbench/` — Interface técnica de bancada, inspeção e ferramentas
