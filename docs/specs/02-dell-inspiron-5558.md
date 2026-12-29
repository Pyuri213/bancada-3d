# Mapeamento 3D e Guia de Bancada — 02: Dell Inspiron 15 5558 (Série 5000)

### 1. Dimensões e Arquitetura Física (Referência 3D)

- **Dimensões aproximadas:** 38.0 cm (L) x 26.0 cm (P) x 2.4 cm (A)
- **Tela:** 15.6" (versões sem touch HD/FHD e com touchscreen).
- **Acesso rápido inferior:** tampa de serviço dá acesso direto aos **2 slots SO-DIMM DDR3L** e à **baia SATA 2.5"**.
- **Acesso interno:** exige remover a **bateria externa**, soltar o **teclado por cima (5 travas)**, remover os **parafusos sob o teclado e sob o drive de DVD**, desconectar os flats visíveis e só então destravar o palmrest.

### 2. Mapa Espacial 3D por Camadas

| Camada | ID da Peça | Posição Relativa (X, Y, Z cm) | Dimensões (L x A x P cm) | Subsistema | Risco |
| --- | --- | --- | --- | --- | --- |
| 0 | base-chassis (Base Inferior) | (0, 0.0, 0) | 38.0 x 0.8 x 26.0 | Estrutura | Baixo |
| 0 | service-cover (Tampa de Serviço) | (-4.0, -0.45, 3.5) | 18.0 x 0.2 x 13.0 | Estrutura | Baixo |
| 1 | battery-m5y1k (Bateria M5Y1K 14.8V) | (0.0, 0.8, -10.5) | 27.0 x 1.9 x 4.0 | Energia | Baixo |
| 1 | ram-slots-ddr3l (2x Slots DDR3L 1.35V) | (-1.5, 0.9, 2.5) | 7.0 x 0.6 x 6.5 | Memória | Médio |
| 1 | sata-drive (SSD/HD 2.5" SATA III) | (-12.0, 0.9, 5.5) | 10.0 x 0.7 x 7.0 | Armazenamento | Baixo |
| 1 | odd-caddy (Drive DVD / Caddy 9.5mm) | (12.0, 0.9, 2.0) | 12.8 x 0.95 x 12.7 | Armazenamento | Médio |
| 2 | motherboard (Placa-Mãe Inspiron 5558) | (-3.0, 1.3, -1.5) | 26.0 x 0.2 x 18.5 | Placa/Lógica | Alto |
| 2 | cpu-bga (CPU Intel 5ª Gen Soldada) | (-5.0, 1.5, -3.0) | 4.0 x 0.25 x 2.4 | Placa/Lógica | Crítico |
| 2 | cooling-unit (Cooler + Heatpipe) | (-13.0, 1.6, -5.0) | 8.5 x 1.0 x 8.0 | Térmico | Médio |
| 2 | dc-jack-cable (DC Jack Cabo KD4T9) | (-17.5, 1.4, -8.5) | 2.0 x 1.0 x 10.0 | Energia | Médio |
| 2 | power-ls-b844p (Placa + Flat Power LS-B844P) | (15.5, 1.9, -9.5) | 3.8 x 0.2 x 2.2 | Interface/Energia | Alto |
| 2 | bios-spi (Chip BIOS SPI) | (1.0, 1.45, -4.5) | 0.8 x 0.2 x 0.8 | Placa/Lógica | Alto |
| 3 | palmrest (Palmrest + Parafusos Ocultos) | (0.0, 2.0, 0.5) | 37.6 x 0.4 x 25.4 | Estrutura | Alto |
| 3 | keyboard-abnt2 (Teclado Travado por Cima) | (-1.0, 2.25, -1.0) | 34.5 x 0.3 x 11.0 | Interface | Baixo |
| 3 | touchpad (Touchpad + Flat) | (-3.0, 2.05, 8.8) | 10.5 x 0.2 x 7.5 | Interface | Médio |
| 4 | hinges (Dobradiças) | (0.0, 2.6, -12.5) | 30.5 x 1.2 x 2.0 | Estrutura | Alto |
| 4 | lcd-flat (Cabo Flat LCD 3558/5558) | (-10.5, 2.7, -12.0) | 1.5 x 0.3 x 14.0 | Flats | Alto |
| 4 | display-156 (Tela 15.6") | (0.0, 14.5, -12.8) | 37.8 x 23.5 x 0.6 | Vídeo | Alto |

### 3. Pontos de Medição — Multímetro, Fonte Assimétrica e Beep Codes

- **Fonte Assimétrica:** 19.5V / 3.34A (65W). Nota: notebooks Dell usam pino central de identificação (1-Wire/ID) na fonte original; na fonte assimétrica de bancada sem pino ID, a máquina liga para diagnóstico, mas pode limitar clock da CPU e não carregar a bateria.
- **TP1 — Conector do Cabo DC Jack (KD4T9 / DC30100UD00) na Placa-Mãe:**
    - Escala: DCV 20V | Ponta Preta: GND | Ponta Vermelha: fios vermelhos (+19.5V) no plug da placa-mae.
    - Esperado: 19.3V a 19.7V. Como o DC Jack é por cabo removível, se houver 19.5V na fonte mas não chegar no plug, basta trocar o cabo sem solda.
- **TP2 — Placa e Flat do Botão Power (LS-B844P):**
    - Escala: DCV 20V (standby) → ~3.3V no pino de power que zera ao apertar o botão.
    - Escala: Continuidade (Bipe) (desenergizado) → testar se o microswitch fecha curto limpo ao pressionar e se o flat não está rompido.
- **TP3 — Slots de RAM DDR3L (1.35V):**
    - Escala: DCV 20V (com placa ligada) na bobina de alimentação da memória: esperado ~1.35V (nunca instalar pente DDR3 1.5V comum).
- **Códigos de Bipe Dell (Diagnóstico Instantâneo):**
    - 2 bipes: nenhuma RAM detectada.
    - 4 bipes: falha de leitura/escrita na RAM (muito comum por oxidação ou pente DDR3 1.5V incompatível).
    - 7 bipes: falha de CPU/placa-mãe.
    - 8 bipes: falha de tela ou cabo flat LCD.

### 4. Vantagens, Limitações e Alertas Críticos

- **Vantagens:** fácil acesso a RAM, SSD e teclado; 2 slots de RAM até 16 GB em Dual Channel; DC Jack por cabo removível sem solda; peças abundantes e baratas.
- **Limitações:** CPU soldada, sem slot M.2 NVMe (apenas SATA III 2.5"), exige estritamente RAM **DDR3L (PC3L - 1.35V)**.
- **Alertas Críticos na Bancada:**
    - **Parafusos ocultos:** existem parafusos finos dentro do compartimento do drive de DVD e vários parafusos debaixo do teclado. Forçar o palmrest antes de tirá-los quebra a carcaça.
    - Desconecte todos os flats sob o teclado (touchpad, placa LS-B844P, leitor) antes de levantar o palmrest.
