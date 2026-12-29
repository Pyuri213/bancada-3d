# Fase 2 — Plano de Evolução Técnica (Bancada 3D)

Este documento consolida as 4 etapas da **Fase 2** do projeto **Bancada 3D**, focada em fidelidade visual procedural por tipo de peça (`shapeType`), identidade física distinta entre os 4 notebooks, calibração interativa em tempo real com exportação de JSON e curadoria de 20 vídeos reais de desmontagem (*teardown*).

## 1. Etapas da Fase 2

1. **Etapa 1 — Schema, Calibração de Dados & Vídeos de Referência (`@scaffold`)**
   - Evolução de `src/types/notebook.ts` com `DimensionSource`, `ShapeType` (19 arquétipos), `VideoReference`, `ComponentCalibrationOverride` e `CalibrationOverridesMap`.
   - Adição de `shapeType`, `dimensionSource` e `sourceNote` em **todos os componentes** dos 4 modelos em `data/notebooks-data.json`.
   - Padronização física (`1 unidade = 1 cm`):
     - `ssd_25`: `10.0 × 0.7 × 7.0 cm`
     - `ssd_m2` (2280): `8.0 × 0.25 × 2.2 cm`
     - `ram` (SO-DIMM DDR3/DDR3L): largura `6.76 cm`, altura `0.3 cm` (`0.45 cm` em slots duplos empilhados), profundidade `3.0 cm`
     - `odd_drive`: `12.8 × 0.95 × 12.7 cm` (Asus X550L / Dell 5558) e `12.8 × 1.27 × 12.7 cm` (Lenovo G450)
   - Inclusão de 20 vídeos curados (`videoReferences`, 5 por modelo).
   - Helpers SSR-safe de calibração em `src/lib/storage.ts` e funções `applyCalibrationOverrides`, `buildExportableDataset`, `getDimensionSourceLabel` e `getShapeTypeLabel` em `src/lib/data.ts`.

2. **Etapa 2 — Biblioteca Procedural de Geometria 3D (`@viewer3d`)**
   - Módulos dedicados em `src/components/viewer3d/shapes/`:
     - `FanShape.tsx` (single blower / dual micro-fans no HP x360)
     - `HeatpipeShape.tsx` (tubos de cobre + aletas; placa dupla com thermal pad azul no Lenovo G450)
     - `MotherboardShape.tsx` (layout e cor de PCB distintos por modelo)
     - `RamShape.tsx` (chanfro lateral, contatos dourados, chips DRAM)
     - `FlatCableShape.tsx` (fita flexível + abas ZIF azuis/prateadas)
     - `KeyboardShape.tsx` (matriz real de teclas: com numpad nos 15.6", compacto nos 14.0"/13.3")
     - `ChassisShape.tsx` (plástico fosco nos Asus/Dell/Lenovo vs alumínio CNC escovado no HP x360)
     - `ComponentDetailShapes.tsx` (bateria multi-célula vs BM04XL plana, SSD 2.5", M.2 2280, ODD, DC Jack/KD4T9, USB-C TB3, placas Power LS-B844P/LS-5081P, dobradiças 360°, tela, touchpad)

3. **Etapa 3 — Identidade Física Distinta para os 4 Modelos**
   - **Asus X550L**: PCB azul-petróleo escuro, 4 chips DRAM soldados + 1 slot SO-DIMM livre, tampa de acesso rápido inferior, flat longo do botão Power.
   - **Dell Inspiron 15 5558**: PCB verde-esmeralda escuro, 2 slots SO-DIMM lado a lado, cabo DC Jack removível `KD4T9`, placa Power `LS-B844P`.
   - **Lenovo G450**: PCB verde clássico, `Socket P` cerâmico, chipset GM45/GL40 com thermal pad azul visível, chassi mais robusto e teclado compacto 14".
   - **HP EliteBook x360 1030 G3**: chassi ultrafino de alumínio CNC prata, PCB preto fosco compacto sem slots SO-DIMM, CPU/LPDDR3 soldados, dual micro-fans, 2 portas USB-C Thunderbolt 3, bateria interna `BM04XL` plana e dobradiças 360° cromadas.

4. **Etapa 4 — Modo Calibração com Exportação JSON (`@workbench-ui`)**
   - Drawer `CalibrationDrawer.tsx` com sliders/inputs (`step 0.05 cm`) para `Posição (X, Y, Z)` e `Tamanho (L, A, P)`, seletor de `dimensionSource` e nota de anúncio de referência.
   - Ordem de prioridade recomendada: **Bateria → Placa-Mãe → Teclado → Cooler/Dissipador → Flats**.
   - Reflexo instantâneo no canvas 3D, reset por peça/modelo, cópia para área de transferência e exportação em 1 clique do `notebooks-data.json` calibrado.
   - Exibição de badges de `shapeType` e `dimensionSource` no `ComponentInspectorPanel.tsx` e lista de vídeos de referência no resumo do notebook.

---

## 2. Vídeos de Referência Curados (20 vídeos)

### Asus X550L
| # | Canal | Duração | Título / Foco | URL |
|---|-------|---------|---------------|-----|
| 1 | Nakshatra computers | 27m39s | Desmontagem completa e inspeção interna da placa-mãe | https://www.youtube.com/watch?v=EVtZbftRUgY |
| 2 | How-FixIT | 16m05s | Teardown detalhado, remoção de palmrest, cooler e flats | https://www.youtube.com/watch?v=egShvXUeI04 |
| 3 | Danelu Repairs | 10m10s | Acesso ao cooler, placa lógica e cuidados com flats | https://www.youtube.com/watch?v=A37A9YXqV-w |
| 4 | Giedrius Varnas | 7m42s | Desmontagem rápida de base, RAM, HDD e dobradiças | https://www.youtube.com/watch?v=GIpWVPhJ8KQ |
| 5 | AIIIA | 4m33s | Visão objetiva dos subsistemas internos do X550L | https://www.youtube.com/watch?v=jxz8e2g0FdY |

### Dell Inspiron 15 5558
| # | Canal | Duração | Título / Foco | URL |
|---|-------|---------|---------------|-----|
| 1 | Laptop repair | 16m22s | Desmontagem completa, parafusos ocultos sob teclado e DVD | https://www.youtube.com/watch?v=XQmituIE2cA |
| 2 | Kalika Laptop Repair Centre | 15m55s | Acesso à placa AAL10 LA-B843P, cabo DC Jack KD4T9 e cooler | https://www.youtube.com/watch?v=tb7xf7ScOm4 |
| 3 | regazzz | 11m55s | Teardown completo com remoção de palmrest e placa Power LS-B844P | https://www.youtube.com/watch?v=KQKAZmVKjvk |
| 4 | Notebooks Help | 8m20s | Remoção de tampa de serviço, DDR3L, bateria M5Y1K e teclado | https://www.youtube.com/watch?v=ZCu1Z3UkLLA |
| 5 | FIXstudio | 4m48s | Guia rápido de abertura e acesso interno | https://www.youtube.com/watch?v=twqqDAWma10 |

### Lenovo G450
| # | Canal | Duração | Título / Foco | URL |
|---|-------|---------|---------------|-----|
| 1 | Techerer | 39m01s | Desmontagem completa da placa KIWA5 LA-5081P e chassi | https://www.youtube.com/watch?v=y4KnP59V_bo |
| 2 | Md Edon Islam | 20m18s | Abertura da tampa ampla inferior, cooler, CPU Socket P e placa | https://www.youtube.com/watch?v=GuG13hoAS1M |
| 3 | Xeth Gaming | 10m21s | Upgrade/limpeza pela tampa inferior (RAM, SSD, dissipador) | https://www.youtube.com/watch?v=le0Bco-3pcQ |
| 4 | GOODLUCKTECH | 8m12s | Remoção de moldura superior, placa LS-5081P e teclado | https://www.youtube.com/watch?v=lOxR855VGZY |
| 5 | Laptop Disassembly | 6m02s | Sequência rápida de desmontagem do G450 | https://www.youtube.com/watch?v=B4mf5CFJlOs |

### HP EliteBook x360 1030 G3
| # | Canal | Duração | Título / Foco | URL |
|---|-------|---------|---------------|-----|
| 1 | HP Support | 28m37s | Guia oficial de serviço, remoção da tampa Torx T5 e módulos | https://www.youtube.com/watch?v=r3DYlbfGzMY |
| 2 | AuTech Repairs | 17m30s | Desmontagem completa da bateria BM04XL, placa-mãe e dual fans | https://www.youtube.com/watch?v=8PLJvDybdu0 |
| 3 | f1 Computer | 8m54s | Acesso ao SSD M.2 NVMe, ventoinhas e desconexão segura da bateria | https://www.youtube.com/watch?v=2oEXIbVD9Bo |
| 4 | regazzz | 8m53s | Teardown interno e inspeção de portas USB-C Thunderbolt 3 | https://www.youtube.com/watch?v=krMkl2hjaXE |
| 5 | It's Binh Repaired | 8m14s | Troca/manutenção interna e cuidados com chassi CNC e tela touch | https://www.youtube.com/watch?v=ByQGwhLW2zo |
