# Configurador: janelas instaladas na parede

Cena do Blender para as imagens do configurador de acabamentos (página Produtos). Cada imagem
mostra um sistema fechado, instalado numa parede e visto de dentro de casa, num dos sete
acabamentos. O site troca a imagem quando a pessoa escolhe outro sistema ou outra cor, sem 3D no
navegador.

## Arquivos

| Arquivo | O que é |
|---|---|
| `configurador.blend` | Cena gerada por `scripts/build_cena.py` (não editar à mão) |
| `scripts/build_cena.py` | Monta parede, requadro, peitoril, luz, câmera, os 5 sistemas e os materiais |
| `scripts/render_provas.py` | Renderiza as combinações de sistema e acabamento escolhidas |
| `scripts/export_site.py` | Converte os PNGs nas versões WebP do site (800, 1400 e 2400 px) |
| `renders/provas/` | Provas para aprovação, em 1000 px (`<sistema>-<acabamento>.png`) |
| `renders/site/` | Renders finais, em 2400 px, que viram as WebP de `public/images/configurador/` |

## No site

`FinishConfigurator` mostra `public/images/configurador/<sistema>-<acabamento>` e troca a imagem
com esmaecer (`CrossfadePicture`). A seção tem a cor da parede dos renders (token `--render-wall`)
e as bordas da imagem se dissolvem nela (`edge-fade`). No celular, a imagem fica presa no topo
enquanto a pessoa rola pelos botões, para a troca acontecer à vista.

## Cena

- **Parede:** reboco claro, parede de 21 cm, requadro de 11 cm até o marco, selante entre o marco
  e o reboco e peitoril de pedra clara avançando 2,5 cm.
- **Lado de fora:** céu claro e liso, sem paisagem.
- **Luz:** sol entrando pelo vidro (desenha a sombra da folha no peitoril), uma janela na parede da
  esquerda (luz rasante que dá o degradê da parede) e uma luz rebatida fraca atrás da câmera.
  O vidro deixa passar a luz nos raios de sombra; sem isso, o Cycles trataria o vidro como opaco
  para o sol.
- **Câmera:** paralela à parede (verticais retas), 60 mm, deslocada para a esquerda com shift para
  mostrar o requadro da direita. A mesma câmera e a mesma escala para todos os sistemas: o correr
  aparece mais largo que o giro, como na vida real.
- **Cor:** AgX, Medium High Contrast, exposição -0,2.

## Sistemas

Vãos comuns de cada sistema (`SYSTEMS` em `scripts/build_cena.py`):

| Sistema | Vão (L x A) | Ferragem aparente |
|---|---|---|
| Giro | 0,80 x 1,10 m | Maçaneta no montante direito e duas dobradiças de tambor à esquerda |
| Oscilo-batente | 0,90 x 1,10 m | Maçaneta e capas da ferragem de canto e do compasso, à esquerda |
| Correr | 1,40 x 1,00 m | Duas folhas em trilhos paralelos e fecho no encontro central |
| Maxim-ar | 1,20 x 0,80 m | Maçaneta horizontal no centro da travessa de baixo |
| Pivotante | 1,00 x 1,10 m | Maçaneta no montante direito e pivôs em cima e embaixo, no centro |

Os perfis de abrir são os da janela v2 da Home (marco 68 mm, folha 70 mm, baguetes e vidro duplo).
É uma representação ilustrativa, não o desenho técnico da Kömmerling.

## Acabamentos

As cores partem dos tokens do site (`[data-finish]` em `src/styles/tokens.css`). Embero e Nogal
têm veio procedural que corre ao longo de cada barra (atributo `barra_vertical` nas malhas), com
emenda a 45° nos cantos, como nas esquadrias soldadas. Cinza, Bronze e Pirita têm um brilho
mineral fino no relevo.

## Comandos

```bash
D="$PWD/design/3d/configurador"
flatpak run org.blender.Blender --background --factory-startup --python-exit-code 1 \
  --python "$D/scripts/build_cena.py" -- --out "$D/configurador.blend"
flatpak run org.blender.Blender --background "$D/configurador.blend" --threads 4 \
  --python "$D/scripts/render_provas.py" -- \
  --sistemas oscilo-batente --acabamentos branco,embero --tamanho 1000 --amostras 48 \
  --saida "$D/renders/provas"
```

Para o site, renderize em 2400 px e exporte:

```bash
flatpak run org.blender.Blender --background "$D/configurador.blend" --threads 4 \
  --python "$D/scripts/render_provas.py" -- --tamanho 2400 --amostras 40 --pular-prontos \
  --saida "$D/renders/site"
python3 "$D/scripts/export_site.py" "$D/renders/site"
```

Sem `--sistemas` ou `--acabamentos`, renderiza todas as 35 combinações. `--pular-prontos` não refaz
os PNGs que já existem, então o mesmo comando retoma um lote interrompido. Use caminhos absolutos:
o Blender em Flatpak não enxerga o `/tmp` do sistema.

Tempo neste computador (CPU, 4 núcleos): cerca de 2 min por imagem em 1000 px com 48 amostras e
9 a 12 min em 2400 px com 40 amostras (o lote completo leva umas 6 h).
