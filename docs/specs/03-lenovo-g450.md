# Mapeamento 3D e Guia de Bancada — 03: Lenovo G450 (Placa KIWA5 LA-5081P)

### 1. Dimensões e Arquitetura Física (Referência 3D)

- **Dimensões aproximadas:** 34.0 cm (L) x 23.2 cm (P) x 3.4 cm (A)
- **Tela:** 14.0" HD LED.
- **Acesso rápido inferior:** possui tampa traseira ampla que expõe de uma só vez **CPU (Socket P), cooler, dissipador, 2x slots de RAM DDR3 e baia SATA 2.5"**. É a máquina mais amigável para manutenção de rotina.
- **Acesso superior (teclado e painel Power/Volume):** soltar parafusos na base que prendem a moldura superior e o teclado, destravar a moldura acima do teclado com espátula plástica para expor a placa **LS-5081P** e os parafusos do teclado.

### 2. Mapa Espacial 3D por Camadas

| Camada | ID da Peça | Posição Relativa (X, Y, Z cm) | Dimensões (L x A x P cm) | Subsistema | Risco |
| --- | --- | --- | --- | --- | --- |
| 0 | base-chassis (Base Inferior) | (0, 0.0, 0) | 34.0 x 1.0 x 23.2 | Estrutura | Baixo |
| 0 | big-service-cover (Tampa Ampla Manutenção) | (-2.0, -0.55, 1.0) | 22.0 x 0.2 x 16.0 | Estrutura | Baixo |
| 1 | battery-11v (Bateria Externa 11.1V 6 Cél.) | (0.0, 1.0, -9.5) | 20.5 x 2.0 x 5.0 | Energia | Baixo |
| 1 | ram-ddr3 (2x Slots DDR3 1.5V - 8 GB) | (2.0, 1.1, 3.0) | 6.8 x 0.6 x 6.5 | Memória | Baixo |
| 1 | sata-ssd (SSD 512 GB - SATA II) | (-10.5, 1.1, 5.5) | 10.0 x 0.7 x 7.0 | Armazenamento | Baixo |
| 1 | odd-caddy (Drive DVD / Caddy 12.7mm) | (10.5, 1.1, 1.5) | 12.8 x 1.27 x 12.7 | Armazenamento | Baixo |
| 2 | motherboard (Placa KIWA5 LA-5081P) | (-1.5, 1.6, -1.0) | 24.0 x 0.2 x 17.5 | Placa/Lógica | Médio |
| 2 | cpu-socket-p (CPU Socket P Removível) | (-4.0, 1.8, -2.5) | 3.5 x 0.4 x 3.5 | Placa/Lógica | Alto |
| 2 | chipset-pad (Chipset GM45/GL40 + Thermal Pad) | (1.5, 1.75, -2.5) | 3.2 x 0.3 x 3.2 | Térmico | Alto |
| 2 | cooling-unit (Cooler + Dissipador Cobre) | (-11.0, 1.9, -4.5) | 8.0 x 1.2 x 7.5 | Térmico | Médio |
| 2 | dc-jack (Conector DC Jack 20V) | (-16.0, 1.7, -8.5) | 1.8 x 1.1 x 2.0 | Energia | Médio |
| 3 | power-panel-ls5081p (Placa Superior LS-5081P) | (-9.0, 2.55, -8.5) | 14.0 x 0.25 x 2.0 | Interface/Energia | Alto |
| 3 | top-bezel (Moldura Superior Plástica) | (0.0, 2.75, -8.8) | 33.5 x 0.4 x 3.2 | Estrutura | Alto |
| 3 | keyboard-abnt2 (Teclado ABNT2 G430/G450) | (0.0, 2.7, -1.5) | 31.0 x 0.4 x 11.2 | Interface | Baixo |
| 3 | touchpad (Touchpad) | (-1.5, 2.55, 7.5) | 8.5 x 0.2 x 5.5 | Interface | Baixo |
| 4 | hinges (Dobradiças Robustas) | (0.0, 3.2, -11.2) | 27.0 x 1.4 x 2.2 | Estrutura | Médio |
| 4 | display-14 (Tela 14.0" HD LED) | (0.0, 13.5, -11.5) | 33.6 x 21.0 x 0.8 | Vídeo | Médio |

### 3. Pontos de Medição — Multímetro, Fonte Assimétrica e Upgrade CPU

- **Fonte Assimétrica:** 20.0V / 3.25A (65W) ou 19.0V / 3.42A (verificar etiqueta inferior do carregador Lenovo).
- **TP1 — Entrada DC Jack (20V):**
    - Escala: DCV 20V (ou 200V dependendo do multímetro) | Ponta Preta: GND | Ponta Vermelha: pino positivo de entrada.
    - Esperado: 19.5V a 20.5V.
- **TP2 — Placa Superior Power/Volume (LS-5081P) e Cabo Flat:**
    - Escala: Continuidade (Bipe) (desenergizado) nos contatos do cabo flat da LS-5081P e no microswitch do botão Power.
    - Escala: DCV 20V (standby) → ~3.3V no botão Power que vai a 0V ao pressionar.
- **TP3 — Diagnóstico de Chipset antes de Upgrade de CPU:**
    - Rodar lspci | grep -i host no Linux Mint ou abrir CPU-Z no Windows.
    - **GM45 / FSB 800-1066:** aceita **Core 2 Duo T9300** (2.5 GHz, 6 MB L2, FSB 800, 35W) e **T9500** (2.6 GHz, 6 MB L2, FSB 800, 35W).
    - **GL40:** limitado a FSB 800 MHz (por isso T9300/T9500 são escolhas muito mais seguras do que T9550/P8600 de FSB 1066).

### 4. Vantagens, Limitações e Alertas Críticos

- **Vantagens:** acesso ultrarrápido a CPU, cooler, RAM e SSD pela tampa inferior; CPU em soquete (upgrade real); teclado fácil de trocar; carcaça resistente.
- **Limitações:** plataforma antiga (USB 2.0, sem AVX, SATA II limitado a ~280 MB/s), placa LS-5081P normalmente só encontrada usada/testada de desmonte.
- **Alertas Críticos na Bancada:**
    - **Plástico ressecado na moldura superior:** destrave a moldura acima do teclado sem pressa com espátula plástica para não quebrar as travas.
    - **Thermal pad no chipset:** nunca troque o thermal pad grosso do chipset por pasta térmica comum (gera folga mecânica e superaquecimento).
    - **Soquete da CPU (Socket P):** gire o parafuso de trava com suavidade e alinhe o triângulo dourado da CPU sem entortar pinos.
