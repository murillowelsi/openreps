# OpenReps

[English](README.md) | Português

Animações 3D de exercícios em loop, gratuitas e com dados organizados: 186 exercícios, nomes em português e inglês, fundo transparente.

![Rosca inclinada com halteres, puxada na polia e flexão](preview.png)

**[Ver as animações](https://murillowelsi.github.io/openreps/)**

> **Todos os 186 exercícios têm animação.** O arquivo [media.json](https://murillowelsi.github.io/openreps/media.json) lista os ids. O pacote não está no npm: instale pelo GitHub, como mostrado abaixo.

- [O que vem na biblioteca](#o-que-vem-na-biblioteca)
- [Instalação](#instalação)
- [Primeiros passos](#primeiros-passos)
- [Como mostrar as animações](#como-mostrar-as-animações)
- [Bonecos e cor do destaque](#bonecos-e-cor-do-destaque)
- [Exemplos por framework](#exemplos-por-framework)
- [Funções](#funções)
- [Formato dos dados](#formato-dos-dados)
- [Problemas comuns](#problemas-comuns)
- [Como contribuir](#como-contribuir)
- [Licença e crédito](#licença-e-crédito)

## O que vem na biblioteca

| Parte | Situação |
|---|---|
| Dados de 186 exercícios: nomes, descrições, músculos, equipamento, nível e instruções | Pronto |
| Funções em JavaScript, com tipos para TypeScript e sem dependências | Pronto |
| Animações em loop (WebP) e imagens paradas (PNG) | Pronto, todos os 186 |
| Bonecos homem e mulher, com cor de destaque que você escolhe | Pronto, todos os 186 |
| Esforço estimado de cada músculo e feixe de fibras | 9 exercícios até agora |

Veja em [EXERCISES.md](EXERCISES.md) todos os exercícios e o `id` de cada um.

O OpenReps é uma biblioteca, não uma API online. Não precisa de chave nem de conta, e não há limite de uso.

## Instalação

### npm, pnpm, yarn ou bun

Você precisa do Node.js 20 ou mais novo e do Git.

```bash
npm install github:murillowelsi/openreps
```

```bash
pnpm add github:murillowelsi/openreps
```

```bash
yarn add openreps@github:murillowelsi/openreps
```

O Yarn 4 bloqueia instalações pelo GitHub até você autorizar o repositório. Antes, coloque isto no `.yarnrc.yml`:

```yaml
approvedGitRepositories:
  - "https://github.com/murillowelsi/openreps.git"
```

```bash
bun add github:murillowelsi/openreps
```

Para fixar uma versão exata, use um commit do [histórico](https://github.com/murillowelsi/openreps/commits/main):

```bash
npm install github:murillowelsi/openreps#COMMIT
```

Para atualizar depois, rode o comando de instalação de novo.

### No navegador, sem etapa de build

```html
<script type="module">
  import { getExercise } from 'https://cdn.jsdelivr.net/gh/murillowelsi/openreps@main/index.js'
  console.log(getExercise('push-ups').name.pt)
</script>
```

Em um site no ar, troque `@main` por `@COMMIT`, para o código não mudar sem você saber.

### Só os dados, em qualquer linguagem

Tudo está em um único arquivo, [exercises.json](exercises.json):

```bash
curl -LO https://raw.githubusercontent.com/murillowelsi/openreps/main/exercises.json
```

```python
import json

with open("exercises.json", encoding="utf-8") as f:
    exercises = json.load(f)

print([e["name"]["pt"] for e in exercises if "chest" in e["primaryMuscles"]])
```

## Primeiros passos

```js
import { exercises, getExercise, searchExercises } from 'openreps'

exercises.length // 186

const squat = getExercise('barbell-squat')
squat.name.pt // "Agachamento com barra"
squat.primaryMuscles // ["quadriceps"]
squat.description.pt // o que é o exercício
squat.instructions.pt // lista de passos, também em .en

// Busca em português ou inglês. Acentos e maiúsculas não importam.
searchExercises('supino')
searchExercises('press', { equipment: 'dumbbell' })
searchExercises('', { muscle: 'glutes' })
```

## Como mostrar as animações

O pacote não inclui as animações, para a instalação ficar leve. Para testar agora, use o nosso endereço como `baseUrl`:

```js
getMediaUrl('barbell-squat', { baseUrl: 'https://murillowelsi.github.io/openreps/media', size: 'small' })
```

Ele roda no GitHub Pages, que tem limite de tráfego e não garante estar sempre no ar. Em um produto de verdade, hospede os arquivos você mesmo.

**1. Hospede a pasta.** Baixe as animações. Elas ficam em uma branch separada, a `gh-pages`:

```bash
git clone --depth 1 --branch gh-pages https://github.com/murillowelsi/openreps.git openreps-media
```

Copie a pasta `media` para qualquer hospedagem de arquivos: a pasta `public/` do seu site, um bucket ou uma CDN. Renomeie para `openreps` e mantenha esta estrutura:

```
openreps/
  male/
    full/barbell-squat.webp
    small/barbell-squat.webp
    still/barbell-squat.png
  female/
    as mesmas três pastas
```

**2. Monte o endereço com `getMediaUrl`:**

```js
import { getMediaUrl } from 'openreps'

getMediaUrl('barbell-squat', { baseUrl: 'https://your-host.example/openreps', size: 'small' })
// "https://your-host.example/openreps/male/small/barbell-squat.webp"
```

Se a pasta estiver em `public/openreps` no seu site, use `baseUrl: '/openreps'`.

**3. Escolha o tamanho:**

| Tamanho | O que é | Quando usar |
|---|---|---|
| `full` | WebP em loop, 960 px | Página do exercício |
| `small` | WebP em loop, 480 px | Listas e celular |
| `still` | PNG de 480 px, primeiro quadro | Prévias e pessoas que preferem menos movimento |

**4. Mostre na página.** Uma tag de imagem comum basta; o loop começa sozinho. Esta versão mostra a imagem parada para quem pediu menos movimento no aparelho:

```html
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="/openreps/male/still/barbell-squat.png">
  <img src="/openreps/male/small/barbell-squat.webp" alt="Agachamento com barra" width="480" height="480" loading="lazy">
</picture>
```

O fundo é transparente, então a animação funciona em páginas claras e escuras.

## Bonecos e cor do destaque

Todo exercício tem dois bonecos:

| `figure` | O que é |
|---|---|
| `male` (padrão) | Homem |
| `female` | Mulher |

```js
import { getMediaUrl } from 'openreps'

getMediaUrl('dips', { baseUrl, size: 'small', figure: 'female' })
```

> **Mudou na versão 0.2.0.** O boneco original, `classic`, saiu, e com ele as pastas `full`, `small` e `still` que ficavam no início de `media`. Todo endereço agora tem `male` ou `female`. Se você hospeda os arquivos, baixe de novo.

Os músculos aparecem em vermelho (`#C0302A`) e todo o resto é cinza. Por isso dá para trocar a cor na página, sem baixar outros arquivos:

```js
import { highlightMatrix } from 'openreps'

document.querySelector('#highlight feColorMatrix').setAttribute('values', highlightMatrix('#4ba9ff').join(' '))
```

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="highlight" color-interpolation-filters="sRGB"><feColorMatrix type="matrix"/></filter>
</svg>
<img src="/openreps/female/small/dips.webp" alt="Paralelas" style="filter:url(#highlight)">
```

## Exemplos por framework

### React e Next.js

```jsx
import { getExercise, getMediaUrl } from 'openreps'

const baseUrl = '/openreps'

export function ExerciseLoop({ id, lang = 'pt' }) {
  const exercise = getExercise(id)
  if (!exercise) return null

  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={getMediaUrl(id, { baseUrl, size: 'still' })} />
      <img
        src={getMediaUrl(id, { baseUrl, size: 'small' })}
        alt={exercise.name[lang]}
        width={480}
        height={480}
        loading="lazy"
      />
    </picture>
  )
}
```

No Next.js, use `<img>` comum, como acima. Os arquivos já estão comprimidos, então o `next/image` não traz vantagem.

### Vue

```vue
<script setup>
import { getExercise, getMediaUrl } from 'openreps'

const props = defineProps({ id: String })
const exercise = getExercise(props.id)
const src = getMediaUrl(props.id, { baseUrl: '/openreps', size: 'small' })
</script>

<template>
  <img :src="src" :alt="exercise.name.pt" width="480" height="480" loading="lazy" />
</template>
```

### CommonJS

O OpenReps é um módulo ES. Em um arquivo CommonJS, carregue com `import()`:

```js
async function main() {
  const { getExercise } = await import('openreps')
  console.log(getExercise('push-ups').name.pt)
}

main()
```

## Funções

### `exercises`

Lista com todos os exercícios.

### `getExercise(id)`

Devolve o exercício, ou `undefined` se o `id` não existir.

### `searchExercises(query, { muscle, equipment })`

Devolve uma lista. Todas as palavras de `query` precisam aparecer no nome em português, no nome em inglês ou no `id`. Uma `query` vazia encontra todos.

| Filtro | Encontra |
|---|---|
| `muscle` | Exercícios com esse músculo principal |
| `equipment` | Exercícios com exatamente esse equipamento |

Os valores dos filtros são em inglês. Veja a lista em [Formato dos dados](#formato-dos-dados).

### `getMediaUrl(id, { baseUrl, size, figure })`

Devolve o endereço de um arquivo. `baseUrl` é obrigatório. `size` pode ser `full` (padrão), `small` ou `still`. `figure` pode ser `male` (padrão) ou `female`. Dá erro se o `id`, o `size` ou o `figure` não existir, se o exercício não tiver esse boneco, ou se faltar o `baseUrl`.

### `figures`

`{ male: [...], female: [...] }`, com os ids que têm cada boneco. As duas listas têm os 186.

### `highlightMatrix(color)`

Devolve os 20 valores de um `feColorMatrix` de SVG que troca a cor dos músculos. `color` é escrito como `#rrggbb`.

### `activation`

Esforço estimado de cada músculo, pelo `id` do exercício. Exercícios sem estimativa não aparecem no objeto.

```js
import { activation } from 'openreps'

const { load, muscles } = activation['cable-upright-row']
console.log(load, muscles[0].name.pt, muscles[0].peak, muscles[0].curve)
```

| Campo | Significado |
|---|---|
| `load` | Carga usada na estimativa, em kg, somando as duas mãos |
| `muscles` | Músculos que chegam a pelo menos 5%, do maior `peak` para o menor |
| `group` | O valor correspondente em `primaryMuscles`, ou `null` |
| `curve` | % do máximo do músculo em 11 momentos, do início ao fim do esforço |
| `fibers` | Os mesmos 11 momentos para cada feixe de fibras, de uma borda do músculo à outra |

Os números vêm de um modelo biomecânico do ombro e do braço, não de eletrodos. O modelo encontra o menor esforço que sustenta a carga em cada posição. Ele ignora a velocidade e o esforço extra que mantém a articulação estável, então os valores reais podem ser maiores. Use para comparar músculos dentro de um exercício, não como orientação médica ou de treino.

Para gerar o `activation.js` de novo, rode `node scripts/build-activation.js`. O modelo e os movimentos ficam em `scripts/activation`.

## Formato dos dados

```json
{
  "id": "bird-dog",
  "name": {
    "en": "Bird Dog",
    "pt": "Bird dog"
  },
  "description": {
    "en": "On your hands and knees, stretch out the opposite arm and leg while your trunk stays still.",
    "pt": "De quatro apoios, estique o braço e a perna de lados opostos sem mexer o tronco."
  },
  "category": "strength",
  "equipment": "body only",
  "level": "beginner",
  "mechanic": "compound",
  "force": "static",
  "primaryMuscles": [
    "lower back"
  ],
  "secondaryMuscles": [
    "abdominals",
    "glutes"
  ],
  "instructions": {
    "en": [
      "Start on your hands and knees, with your hands under your shoulders and your knees under your hips.",
      "Reach one arm forward and stretch the opposite leg back until both are level with your body.",
      "Pause without letting your hips tilt, return slowly, and repeat on the other side."
    ],
    "pt": [
      "Fique de quatro apoios, com as mãos embaixo dos ombros e os joelhos embaixo do quadril.",
      "Estenda um braço à frente e a perna oposta para trás, até ficarem na altura do corpo.",
      "Segure sem deixar o quadril girar, volte devagar e repita do outro lado."
    ]
  },
  "sourceId": null
}
```

| Campo | Valores |
|---|---|
| `id` | Nome único, também usado no arquivo da animação |
| `name` | `en` e `pt` |
| `description` | `en` e `pt`, uma ou duas frases |
| `category` | `cardio`, `plyometrics`, `powerlifting`, `strength`, `stretching` |
| `equipment` | `barbell`, `body only`, `cable`, `dumbbell`, `e-z curl bar`, `kettlebells`, `machine`, `other` |
| `level` | `beginner`, `expert`, `intermediate` |
| `mechanic` | `compound`, `isolation` |
| `force` | `pull`, `push`, `static`, `null` |
| `primaryMuscles`, `secondaryMuscles` | `abdominals`, `abductors`, `adductors`, `biceps`, `calves`, `chest`, `forearms`, `glutes`, `hamstrings`, `lats`, `lower back`, `middle back`, `quadriceps`, `shoulders`, `traps`, `triceps` |
| `instructions` | `en` e `pt`, como listas de passos. O português é mais curto, então as listas podem ter tamanhos diferentes |
| `sourceId` | O id do exercício no free-exercise-db, ou `null` se o texto for nosso |

## Problemas comuns

**`npm install openreps` diz que o pacote não existe.** Ele ainda não está no npm. Use `npm install github:murillowelsi/openreps`.

**O Yarn diz que o pedido "has been blocked".** Autorize o repositório no `.yarnrc.yml`. Veja [Instalação](#instalação).

**`require() of ES Module ... not supported`.** Sua versão do Node.js não carrega módulos ES com `require`. Veja [CommonJS](#commonjs).

**`baseUrl is required`.** Informe ao `getMediaUrl` o endereço onde você hospedou a pasta de mídia.

**`Unknown exercise`.** Confira o `id` em [EXERCISES.md](EXERCISES.md).

**A imagem não carrega.** Confira se o `id` está no [media.json](https://murillowelsi.github.io/openreps/media.json). Depois, abra no navegador o endereço que o `getMediaUrl` devolve. Se der erro 404, confira se `baseUrl` aponta para a pasta que contém `male` e `female`.

## Como contribuir

Achou um movimento, nome ou instrução errada? [Abra uma issue](https://github.com/murillowelsi/openreps/issues) com o `id` do exercício.

Para rodar os testes:

```bash
git clone https://github.com/murillowelsi/openreps.git
```

```bash
cd openreps
```

```bash
npm test
```

## Licença e crédito

| Parte | Licença |
|---|---|
| Código | [MIT](LICENSE) |
| Animações, imagens, descrições, e nomes e passos em português | [CC BY 4.0](LICENSE-MEDIA) |
| Dados em inglês do [free-exercise-db](https://github.com/yuhonas/free-exercise-db) | Domínio público |
| Corpos dos bonecos, feitos a partir dos [Human Base Meshes](https://www.blender.org/download/demo-files/) do Blender Studio | CC0 |

Você pode usar as animações de graça, inclusive em produtos comerciais. O crédito precisa ficar visível, por exemplo:

```html
Animações de exercícios por <a href="https://github.com/murillowelsi/openreps">OpenReps</a> (CC BY 4.0)
```

As animações são ilustrações, não orientação médica nem de treino.
