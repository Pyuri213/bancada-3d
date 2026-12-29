# Mapeamento 3D e Guia de Bancada — 04: HP EliteBook x360 1030 G3

### 1. Dimensões e Arquitetura Física (Referência 3D)

- **Dimensões aproximadas:** 30.5 cm (L) x 20.5 cm (P) x 1.58 cm (A)
- **Chassi:** alumínio CNC ultrafino conversível 360° com tela 13.3" Full HD IPS Touchscreen (Gorilla Glass, sem VRR).
- **Acesso interno:** feito exclusivamente pela **tampa inferior de alumínio** usando chave **Torx T5** (atenção a parafusos sob tiras de borracha).
- **Modularidade: SSD M.2 2280 NVMe** (único upgrade principal), bateria interna **BM04XL** e conjunto de duas microventoinhas. **CPU (i5-8350U) e 16 GB LPDDR3 são 100% soldados na placa-mãe.**

### 2. Mapa Espacial 3D por Camadas

| Camada | ID da Peça | Posição Relativa (X, Y, Z cm) | Dimensões (L x A x P cm) | Subsistema | Risco |
| --- | --- | --- | --- | --- | --- |
| 0 | bottom-alu-cover (Tampa Alumínio Torx T5) | (0, 0.0, 0) | 30.5 x 0.25 x 20.5 | Estrutura | Alto |
| 1 | battery-bm04xl (Bateria Interna BM04XL) | (0.0, 0.45, 5.0) | 26.0 x 0.55 x 8.5 | Energia | Crítico |
| 1 | ssd-nvme (SSD M.2 2280 NVMe 512 GB) | (-7.5, 0.55, -2.0) | 8.0 x 0.25 x 2.2 | Armazenamento | Baixo |
| 1 | wifi-module (Placa Wi-Fi / Antenas) | (8.0, 0.55, -2.5) | 3.0 x 0.2 x 2.2 | Interface | Médio |
| 2 | motherboard (Placa-Mãe Ultrafina) | (0.0, 0.75, -3.5) | 27.0 x 0.15 x 10.5 | Placa/Lógica | Crítico |
| 2 | cpu-ram-bga (i5-8350U + 16 GB LPDDR3 Soldados) | (0.0, 0.9, -4.0) | 7.5 x 0.2 x 4.0 | Placa/Lógica | Crítico |
| 2 | dual-fans (Duas Microventoinhas + Heatpipe) | (0.0, 0.95, -7.2) | 18.0 x 0.5 x 4.5 | Térmico | Médio |
| 2 | usbc-tb3-ports (2x Portas USB-C Thunderbolt 3 PD) | (14.8, 0.8, -5.5) | 1.2 x 0.4 x 4.2 | Energia/Dados | Crítico |
| 2 | bios-spi (Chip BIOS SPI) | (-3.0, 0.85, -5.5) | 0.8 x 0.15 x 0.8 | Placa/Lógica | Alto |
| 3 | top-alu-kb (Chassi Superior + Teclado por Baixo) | (0.0, 1.15, 0.0) | 30.5 x 0.35 x 20.5 | Interface | Crítico |
| 3 | touchpad-glass (Touchpad Vidro) | (0.0, 1.1, 6.2) | 10.5 x 0.2 x 6.2 | Interface | Médio |
| 4 | hinges-360 (Dobradiças 360 Graus) | (0.0, 1.45, -10.0) | 24.0 x 0.8 x 1.5 | Estrutura | Alto |
| 4 | display-touch-133 (Tela 13.3" IPS Touch Colada) | (0.0, 11.2, -10.2) | 30.3 x 19.8 x 0.4 | Vídeo | Crítico |

### 3. Pontos de Medição — Testador USB-C PD, Multímetro e Protocolo 10 Piscadas Âmbar

- **Regra de Ouro de Alimentação:** este notebook usa **USB-C Power Delivery (65W / 20V 3.25A)**. **NUNCA** injete 20V direto de uma fonte assimétrica comum na porta USB-C sem circuito/trigger PD. Use um **Carregador USB-C PD 65W** combinado com um **Testador USB-C (Voltímetro/Amperímetro inline)**.
- **Protocolo Obrigatório — 10 Piscadas Âmbar no LED (Antes de Abrir):**
    - Desconecte carregador e todos os periféricos.
    - Execute **Hard Reset:** segure o botão Power por **40 segundos contínuos**.
    - Teste a **segunda porta USB-C** com carregador PD 65W certificado.
    - Se persistir: abra a tampa inferior (Torx T5), **desconecte a bateria interna imediatamente**, segure o Power por 30s, plugue apenas o carregador USB-C PD (sem bateria) para validar se a placa negocia 20V e liga, e só depois reconecte a bateria.
- **TP1 — Negociação USB-C PD (Testador Inline):**
    - Esperado ao plugar carregador PD 65W: iniciar em 5.0V e subir rapidamente para 20.0V (0.5A a 3.0A carregando).
    - Se ficar travado em 5.0V / 0.00A a 0.05A: falha de negociação PD (controlador travado, carregador incompatível ou CI USB-C/Thunderbolt em curto).
- **TP2 — Conector da Bateria Interna (BM04XL):**
    - Escala: DCV 20V (bateria desconectada da placa) nos terminais positivo e negativo.
    - Esperado: ~14.0V a 15.4V (4 células). Abaixo de 11.5V indica descarga profunda / proteção BMS acionada.
- **TP3 — Inspeção Térmica e Estufamento:**
    - Verificar se a bateria BM04XL está plana (se estufar, empurra o touchpad de vidro por baixo).

### 4. Vantagens, Limitações e Alertas Críticos

- **Vantagens:** acabamento em alumínio CNC, SSD NVMe muito rápido, 16 GB de RAM na unidade atual, acesso direto a SSD/ventoinhas/bateria após tirar a tampa inferior.
- **Limitações:** RAM e CPU soldados (zero upgrade de memória), peças originais caras (tela touch colada, teclado exige remover toda a placa-mãe), sensível a carregadores USB-C fora do padrão PD 65W.
- **Alertas Críticos na Bancada:**
    - Use **Torx T5** de boa qualidade para não espanar a tampa de alumínio.
    - **Desconecte a bateria interna como PRIMEIRO passo** após abrir a tampa — placas modernas USB-C PD mantêm linhas always-on energizadas.
    - Ao limpar as duas microventoinhas, segure as pás para não induzir tensão reversa na placa.
