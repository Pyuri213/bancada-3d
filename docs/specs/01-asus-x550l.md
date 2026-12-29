# Mapeamento 3D e Guia de Bancada — 01: Asus X550L (X550LA / X550LD / X550LC)

### 1. Dimensões e Arquitetura Física (Referência 3D)

- **Dimensões aproximadas:** 38.0 cm (L) x 25.1 cm (P) x 2.5 cm (A)
- **Tela:** 15.6" (versões HD 40 pinos LVDS ou Full HD 30 pinos eDP).
- **Acesso rápido inferior:** possui tampa traseira dedicada para acesso direto ao **slot de RAM livre (1x SO-DIMM DDR3L)** e à **baia SATA 2.5"** sem abrir o chassi todo.
- **Acesso interno (placa/cooler/power):** exige remoção dos parafusos da base e levantamento do **palmrest/teclado por cima**.

### 2. Mapa Espacial 3D por Camadas

| Camada | ID da Peça | Posição Relativa (X, Y, Z cm) | Dimensões (L x A x P cm) | Subsistema | Risco |
| --- | --- | --- | --- | --- | --- |
| 0 | base-chassis (Base Inferior) | (0, 0.0, 0) | 38.0 x 0.8 x 25.1 | Estrutura | Baixo |
| 0 | service-cover (Tampa Acesso Rápido) | (-5.5, -0.45, 4.0) | 16.0 x 0.2 x 12.0 | Estrutura | Baixo |
| 1 | battery-ext (Bateria Externa 14.8V) | (0.0, 0.8, -10.0) | 26.5 x 1.8 x 4.2 | Energia | Baixo |
| 1 | ram-slot-1 (Slot SO-DIMM DDR3L) | (-2.0, 0.9, 3.0) | 6.8 x 0.3 x 3.0 | Memória | Médio |
| 1 | sata-drive (SSD/HD 2.5" SATA III) | (-11.5, 0.9, 5.0) | 10.0 x 0.7 x 7.0 | Armazenamento | Baixo |
| 1 | odd-caddy (Drive DVD / Caddy 9.5mm) | (11.8, 0.9, 1.5) | 12.8 x 0.95 x 12.7 | Armazenamento | Baixo |
| 2 | motherboard (Placa-Mãe X550L) | (-3.5, 1.3, -1.5) | 25.0 x 0.2 x 18.0 | Placa/Lógica | Alto |
| 2 | cpu-bga (CPU Intel 4ª Gen Soldada) | (-4.0, 1.5, -3.0) | 4.0 x 0.25 x 2.4 | Placa/Lógica | Crítico |
| 2 | ram-onboard (4 GB DDR3L Soldados) | (-9.5, 1.45, -1.5) | 5.0 x 0.2 x 3.0 | Memória | Crítico |
| 2 | cooling-unit (Cooler + Heatpipe) | (-12.5, 1.6, -5.5) | 8.5 x 1.0 x 8.0 | Térmico | Médio |
| 2 | dc-jack (Conector DC Jack Soldado) | (-18.2, 1.4, -7.0) | 1.5 x 1.0 x 1.8 | Energia | Alto |
| 2 | bios-spi (Chip BIOS SPI) | (-1.0, 1.45, -5.0) | 0.8 x 0.2 x 0.8 | Placa/Lógica | Alto |
| 2 | power-board (Plaquinha Botão Power) | (-15.5, 1.9, -9.0) | 3.5 x 0.2 x 2.0 | Interface/Energia | Alto |
| 2 | power-flat (Flat 6 Vias Botão Power) | (-12.0, 1.85, -7.0) | 8.0 x 0.05 x 0.35 | Flats | Crítico |
| 3 | palmrest-kb (Palmrest + Teclado Rebitado) | (0.0, 2.1, 0.5) | 37.6 x 0.5 x 24.5 | Interface | Alto |
| 3 | touchpad (Touchpad + Flat Curto) | (-2.5, 2.05, 8.5) | 10.5 x 0.2 x 7.0 | Interface | Alto |
| 4 | hinges (Par de Dobradiças) | (0.0, 2.6, -12.0) | 30.0 x 1.2 x 2.0 | Estrutura | Crítico |
| 4 | lcd-flat (Cabo Flat Display 30/40 Pinos) | (-11.0, 2.7, -11.5) | 1.5 x 0.3 x 14.0 | Flats | Crítico |
| 4 | display-156 (Tela 15.6" HD/FHD) | (0.0, 14.5, -12.3) | 37.8 x 23.5 x 0.6 | Vídeo | Alto |

### 3. Pontos de Medição — Multímetro, Fonte Assimétrica e BIOS

- **Fonte Assimétrica:** 19.0V, limite inicial 3.0A (para teste de placa com suspeita de curto, iniciar em 1.0V / 1.0A na linha suspeita ou limitar corrente em 0.5A a 19V observando queda de tensão).
- **TP1 — Entrada DC Jack (19V):**
    - Escala: DCV 20V | Ponta Preta: carcaça USB/HDMI (GND) | Ponta Vermelha: pino central / pad positivo do DC Jack.
    - Esperado: 18.8V a 19.5V estáveis. Se oscilar ao mexer o plug, indica solda fria ou pino trincado.
- **TP2 — Continuidade do Flat do Botão Power (6 vias):**
    - Escala: Continuidade (Bipe) com aparelho **desenergizado**.
    - Testar ponta a ponta cada uma das 6 vias do cabo flat (0.5 mm, verificar se é normal ou invertido). Resistência deve ser < 1 Ω.
    - Conferir visualmente oxidação nos contatos da plaquinha do botão Power e limpar com álcool isopropílico.
- **TP3 — Tensão no Botão Power (Standby):**
    - Escala: DCV 20V com fonte conectada.
    - Um lado da microchave do botão Power deve apresentar ~3.3V em standby e cair para 0V ao pressionar o botão.
- **TP4 — Continuidade / Inspeção do Cabo Flat LCD (30 vs 40 pinos):**
    - Antes de abrir a tela, testar vídeo externo via **HDMI/VGA**. Se der vídeo externo, o defeito está no flat ou tela.
    - Conferir fisicamente atrás da tela se o conector é **40 pinos LVDS** (1422-01M6000) ou **30 pinos eDP**.
- **TP5 — Chip BIOS SPI:**
    - Escala: DCV 20V no pino 8 (VCC) da BIOS em standby ou após start (conferir se a revisão usa 3.3V ou 1.8V antes de conectar gravador CH341A). Sempre fazer backup antes de regravar.

### 4. Vantagens, Limitações e Alertas Críticos

- **Vantagens:** tampa inferior de acesso rápido a RAM/HD, bateria externa removível, aceita SSD SATA + Caddy 9.5 mm no lugar do DVD.
- **Limitações:** CPU soldada (sem upgrade), 4 GB de RAM soldados + apenas 1 slot livre (máximo prático 12 GB com 1x 8 GB DDR3L 1.35V), teclado rebitado no palmrest.
- **Alertas Críticos na Bancada:**
    - Ao levantar o palmrest, abra em ângulo pequeno (máximo 30°) para desconectar os flats curtos do teclado, touchpad e botão Power sem rasgá-los.
    - Mapeie o tamanho de cada parafuso da base para não furar o palmrest na remontagem.
    - Dobradiças ressecadas arrancam as buchas de latão da base; lubrifique e alivie levemente a porca se estiverem pesadas.
