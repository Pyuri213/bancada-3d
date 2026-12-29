# PROMPT-ANTIGRAVITY-PLAN.md

> **Nota de extração:** O trecho original do arquivo `PROMPT-ANTIGRAVITY-PLAN.md` no Google Docs estava truncado antes do início do dump (`steps/8/output.txt` iniciou no encerramento do bloco anterior a `PRD-BANCADA-3D.md`). Este arquivo foi reconstruído fielmente a partir do `PRD-BANCADA-3D.md` e das especificações técnicas incluídas no pacote.

## Prompt `/plan` para o Google Antigravity

```text
/plan Construir a aplicação web interativa "Bancada 3D — Análise, Mapeamento e Manutenção de Notebooks" usando Next.js (App Router), React 19, TypeScript estrito (strict: true), Tailwind CSS (tema escuro de bancada técnica), Three.js / React Three Fiber / drei e lucide-react.

Use data/notebooks-data.json como fonte única de dados para os 4 modelos:
1. Asus X550L (X550LA / X550LD / X550LC)
2. Dell Inspiron 15 5558 (Série 5000)
3. Lenovo G450 (Placa Compal KIWA5 LA-5081P)
4. HP EliteBook x360 1030 G3

Siga integralmente docs/PRD-BANCADA-3D.md e os documentos em docs/specs/:
- Sistema de coordenadas 3D: 1 unidade = 1 cm, origem (0,0,0) no centro da base, X=largura, Y=altura, Z=profundidade.
- Fórmula de Vista Explodida: visualY = component.baseY + component.layer * explodeFactor * 4.5 (camadas 0 a 4).
- Modos de visualização: Normal (cores por subsistema), Raio-X (carcaça semitransparente), Mapa de Risco (destaca críticos/altos) e Pontos de Teste (pins TP1, TP2...).
- Painel lateral de inspeção da peça com Part Numbers, subsistema, camada, status de upgrade e alertas críticos.
- Modo Bancada & Ferramentas: Multímetro Digital (escala, ponta preta GND, ponta vermelha, esperado vs defeito, anotação salva em localStorage), Fonte Assimétrica (presets por modelo + aviso USB-C PD no HP x360) e Gravador de BIOS / ferramentas físicas.
- Diagnóstico Guiado (árvore de sintomas) e Checklist de Desmontagem Segura com alertas críticos e persistência em localStorage.
- Aviso técnico de segurança em placa visível no modo de medição avançada.
```
