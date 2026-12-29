# PRD — Bancada 3D: Análise, Mapeamento e Manutenção de Notebooks

### 1. Visão Geral do Produto

O **Bancada 3D** é uma aplicação web interativa voltada para técnicos de manutenção e bancada eletrônica, focada inicialmente em quatro modelos específicos:

- **Asus X550L** (X550LA / X550LD / X550LC)
- **Dell Inspiron 15 5558** (Série 5000)
- **Lenovo G450** (Placa Compal KIWA5 LA-5081P)
- **HP EliteBook x360 1030 G3**

O objetivo do aplicativo é permitir que o técnico visualize cada notebook em **3D com Vista Explodida (Exploded View)**, clique em qualquer componente para inspecionar especificações e riscos, siga checklists de desmontagem segura e consulte **guias práticos de medição com Multímetro, Fonte Assimétrica, Testador USB-C PD e Gravador de BIOS**.

### 2. Stack Tecnológica Recomendada

- **Framework:** Next.js 15/16 (App Router) com React 19
- **Linguagem:** TypeScript estrito (strict: true)
- **Estilização:** Tailwind CSS (tema escuro de bancada técnica — alto contraste, legível em monitores secundários/portáteis)
- **Engine 3D:** three, @react-three/fiber, @react-three/drei
- **Ícones:** lucide-react
- **Persistência local:** localStorage (para salvar progresso do checklist de desmontagem e anotações de medição de cada máquina)
- **Fonte de dados:** data/notebooks-data.json (carregamento tipado local, pronto para futura migração para Supabase)

### 3. Convenção do Sistema de Coordenadas 3D

Para manter consistência absoluta entre todos os modelos procedurais no Three.js:

- **Unidade:** 1 unidade = 1 cm (ex.: um notebook de 15.6" mede 38.0 x 25.1 cm).
- **Origem (0, 0, 0):** centro geométrico da base do notebook.
- **Eixo X:** largura (esquerda -X para direita +X, olhando de frente para o teclado).
- **Eixo Y:** altura / empilhamento vertical (base inferior em Y = 0 subindo até a tela).
- **Eixo Z:** profundidade (traseira/dobradiças em -Z para frente/apoio de pulso em +Z).
- **Fórmula da Vista Explodida (Exploded View):**
const visualY = component.baseY + component.layer * explodeFactor * 4.5;
Onde explodeFactor varia de 0 (montado) a 1 (explodido por completo).

#### Camadas Padronizadas (layer)

| Camada | Nome | Componentes Típicos |
| --- | --- | --- |
| 0 | Base Inferior & Acesso Rápido | Tampa inferior, parafusos críticos, tampa de serviço |
| 1 | Energia, RAM & Armazenamento | Bateria, slots SO-DIMM, SSD/HD SATA ou M.2 NVMe, drive DVD/Caddy |
| 2 | Placa-Mãe & Sistema Térmico | Placa-mãe, CPU, cooler/dissipador, DC Jack / USB-C, chip BIOS, placa Power auxiliar |
| 3 | Interface Superior (Palmrest) | Palmrest, teclado, touchpad, cabos flat curtos, painel superior Power/Volume |
| 4 | Conjunto de Tela & Dobradiças | Dobradiças, cabo flat LCD/eDP, moldura e painel 13.3"/14"/15.6" |

### 4. Funcionalidades Obrigatórias (MVP Completo)

#### 4.1. Seletor de Notebook e Painel de Ficha Técnica

- Troca rápida entre os 4 modelos no topo da tela.
- Resumo rápido: processador, tipo/limite de RAM, armazenamento, tipo de alimentação e histórico conhecido da máquina.

#### 4.2. Visualizador 3D Interativo (Canvas Central)

- **Modelagem Procedural + Pronta para .glb:** cada peça em notebooks-data.json é renderizada como geometria 3D proporcional (caixas chanfradas, cilindros para ventoinhas, fitas finas para cabos flat, conectores coloridos) com EdgesGeometry para aspecto de blueprint/CAD técnico.
- **Controle de Vista Explodida:** slider contínuo (0% a 100%) + botões rápidos (Montado, Manutenção, Explodido).
- **Modos de Visualização:**
    - Normal: cores por subsistema.
    - Raio-X: carcaça semitransparente (opacity: 0.18) para enxergar placa-mãe e cabos internos sem explodir.
    - Mapa de Risco: destaca em vermelho pulsante componentes frágeis ou críticos (flats curtos, buchas de dobradiça, bateria interna, parafusos escondidos).
    - Pontos de Teste (Multímetro): exibe pins numerados (TP1, TP2, ...) sobre a placa/conectores indicando onde encostar ponta preta (GND) e ponta vermelha.
- **Câmera Inteligente:** clicar em uma peça no 3D ou na lista lateral move suavemente a câmera (OrbitControls) para focar no componente.

#### 4.3. Painel de Inspeção da Peça (Lateral Direita)

Ao selecionar um componente, exibir:

- Nome, subsistema, camada e **Part Number(s)** conhecidos.
- **Status de Upgrade / Reparo:** se é modular, rebitado ou soldado (BGA).
- **Alertas de Bancada:** avisos críticos específicos (ex.: *"Conferir 30 vs 40 pinos antes de comprar"*, *"Exige DDR3L 1.35V"*).
- **Testes Diretos na Peça:** botão para abrir os testes de multímetro/fonte vinculados àquela peça.

#### 4.4. Modo Bancada & Ferramentas (Aba Dedicada)

Simulador/guia prático de instrumentação para cada notebook:

- **Multímetro Digital:**
    - Mostra visualmente a escala recomendada (**DCV 20V**, **Continuidade/Bipe**, **Diodo**, **Resistência Ω**).
    - Indica claramente: **Ponta Preta (COM/GND)** → ex.: carcaça metálica de porta USB/HDMI ou furo de parafuso aterrado; **Ponta Vermelha** → pino/pad/conector específico.
    - Mostra **Faixa Esperada (OK)** vs **Indício de Defeito (Curto/Aberto)** + input opcional para o técnico anotar o valor que mediu na bancada real.
- **Fonte Assimétrica (DC Bench Power Supply):**
    - Preset recomendado por notebook (ex.: 19.0V / 3.0A para Asus/Dell/Lenovo; 20.0V USB-C PD 65W para HP x360 — com aviso explícito de que o HP exige negociação Power Delivery e não deve receber 20V direto sem protocolo PD).
    - Guia de leitura de consumo em standby (ex.: 0.005A - 0.030A normal vs consumo alto imediato indicando curto na linha primária).
    - Protocolo seguro de injeção de tensão para busca de curto (começar em 1.0V com limite de 1.0A e uso de álcool isopropílico/câmera térmica, jamais injetar 19V direto em linha secundária).
- **Gravador de BIOS & Outras Ferramentas:**
    - Orientações sobre backup obrigatório da BIOS original antes de regravar, checagem de tensão do chip SPI (3.3V vs 1.8V com adaptador), e lista de chaves/ferramentas físicas por modelo (ex.: Phillips PH0/PH1 vs Torx T5 no HP).

#### 4.5. Diagnóstico Guiado (Árvore de Sintomas)

- O usuário escolhe um sintoma real (ex.: *"Não liga / botão power morto"*, *"Liga sem imagem"*, *"10 piscadas âmbar"*, *"2 ou 4 bipes Dell"*).
- O app guia passo a passo do teste menos invasivo (externo/reset elétrico) ao mais invasivo (desmontagem/medição), destacando automaticamente no 3D a peça envolvida em cada etapa.

#### 4.6. Checklist de Desmontagem Segura

- Lista sequencial com caixas de seleção salvas no localStorage.
- Etapas marcadas como critical: true exibem banner de alerta vermelho antes de prosseguir (ex.: desconectar bateria interna antes de tocar na placa; remover parafusos sob o DVD no Dell 5558).

### 5. Aviso Técnico de Segurança em Placa (Obrigatório na UI)

O aplicativo deve incluir um aviso discreto e claro no modo de medição avançada:

*"Os pontos de medição mapeados neste app cobrem testes universais e seguros de bancada (alimentação, continuidade de flats, conectores, bobinas principais e consumo). Para reparo em nível de componente SMD específico (CI PWM, MOSFETs, Super I/O), consulte sempre o esquema elétrico e boardview exatos da revisão da placa."*

### 6. Estrutura de Pastas Sugerida para o Projeto Next.js

src/
├── app/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── viewer3d/
│   │   ├── NotebookScene.tsx       # Canvas R3F, luzes, OrbitControls, grid técnico
│   │   ├── NotebookAssembly.tsx    # Renderiza todas as peças + animação Exploded View
│   │   ├── PartMesh.tsx            # Geometria procedural + hover/seleção + badge de risco
│   │   └── TestPointMarker.tsx     # Pins 3D TP1, TP2... para modo Multímetro
│   ├── panels/
│   │   ├── TopBar.tsx              # Seletor de modelo + presets de vista
│   │   ├── InspectorPanel.tsx      # Detalhes da peça, Part Number, upgrade e alertas
│   │   ├── BenchToolsPanel.tsx     # Multímetro, Fonte Assimétrica, BIOS e Ferramentas
│   │   ├── DiagnosticWizard.tsx    # Árvore interativa de sintomas
│   │   └── DisassemblyChecklist.tsx# Passo a passo com travas de segurança
├── data/
│   └── notebooks-data.json         # Importado diretamente deste pacote
└── types/
    └── notebook.ts                 # Interfaces TypeScript espelhando o JSON
