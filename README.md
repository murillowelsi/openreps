# OpenReps

English | [Português](README.pt-BR.md)

Free looping 3D exercise animations with structured data: 186 exercises, names in English and Portuguese, transparent background.

![Incline dumbbell curl, lat pulldown and push-up](preview.png)

**[See the animations](https://murillowelsi.github.io/openreps/)**

> **All 186 exercises have an animation.** [media.json](https://murillowelsi.github.io/openreps/media.json) lists their ids. The package is not on npm: install it from GitHub, as shown below.

- [What you get](#what-you-get)
- [Install](#install)
- [Quick start](#quick-start)
- [Showing the animations](#showing-the-animations)
- [Figures and highlight color](#figures-and-highlight-color)
- [Framework examples](#framework-examples)
- [API](#api)
- [Data format](#data-format)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Licence and credit](#licence-and-credit)

## What you get

| Part | Status |
|---|---|
| Data for 186 exercises: names, descriptions, muscles, equipment, level, instructions | Ready |
| JavaScript helpers with TypeScript types and no dependencies | Ready |
| Looping animations (WebP) and still images (PNG) | Ready, all 186 |
| Male and female figures, with a highlight color you can change | Ready, all 186 |
| Estimated effort of each muscle and fiber bundle | 9 exercises so far |

See [EXERCISES.md](EXERCISES.md) for every exercise and its `id`.

OpenReps is a library, not an online API. There is no key, no account and no request limit.

## Install

### npm, pnpm, yarn or bun

You need Node.js 20 or later and Git.

```bash
npm install github:murillowelsi/openreps
```

```bash
pnpm add github:murillowelsi/openreps
```

```bash
yarn add openreps@github:murillowelsi/openreps
```

Yarn 4 blocks installs from GitHub until you approve the repository. Add this to `.yarnrc.yml` first:

```yaml
approvedGitRepositories:
  - "https://github.com/murillowelsi/openreps.git"
```

```bash
bun add github:murillowelsi/openreps
```

To keep your project on one exact version, add a commit from the [history](https://github.com/murillowelsi/openreps/commits/main):

```bash
npm install github:murillowelsi/openreps#COMMIT
```

To update later, run the install command again.

### In the browser, without a build step

```html
<script type="module">
  import { getExercise } from 'https://cdn.jsdelivr.net/gh/murillowelsi/openreps@main/index.js'
  console.log(getExercise('push-ups').name.en)
</script>
```

For a live site, replace `@main` with `@COMMIT` so the code cannot change under you.

### Only the data, in any language

Everything is in one file, [exercises.json](exercises.json):

```bash
curl -LO https://raw.githubusercontent.com/murillowelsi/openreps/main/exercises.json
```

```python
import json

with open("exercises.json", encoding="utf-8") as f:
    exercises = json.load(f)

print([e["name"]["en"] for e in exercises if "chest" in e["primaryMuscles"]])
```

## Quick start

```js
import { exercises, getExercise, searchExercises } from 'openreps'

exercises.length // 186

const squat = getExercise('barbell-squat')
squat.name.pt // "Agachamento com barra"
squat.primaryMuscles // ["quadriceps"]
squat.description.en // what the exercise is
squat.instructions.en // array of steps, also in .pt

// Search in English or Portuguese. Accents and capital letters do not matter.
searchExercises('supino')
searchExercises('press', { equipment: 'dumbbell' })
searchExercises('', { muscle: 'glutes' })
```

## Showing the animations

The package does not contain the animations, which keeps the install small. To try them right away, use our address as `baseUrl`:

```js
getMediaUrl('barbell-squat', { baseUrl: 'https://murillowelsi.github.io/openreps/media', size: 'small' })
```

It runs on GitHub Pages, which has a traffic limit and no uptime guarantee. For a live product, host the files yourself.

**1. Host the folder.** Download the animations. They are in their own branch, `gh-pages`:

```bash
git clone --depth 1 --branch gh-pages https://github.com/murillowelsi/openreps.git openreps-media
```

Copy its `media` folder to any static host: your site's `public/` folder, a storage bucket or a CDN. Rename it to `openreps` and keep this structure:

```
openreps/
  male/
    full/barbell-squat.webp
    small/barbell-squat.webp
    still/barbell-squat.png
  female/
    same three folders
```

**2. Build the address with `getMediaUrl`:**

```js
import { getMediaUrl } from 'openreps'

getMediaUrl('barbell-squat', { baseUrl: 'https://your-host.example/openreps', size: 'small' })
// "https://your-host.example/openreps/male/small/barbell-squat.webp"
```

If the folder is in your site's `public/openreps`, use `baseUrl: '/openreps'`.

**3. Choose the size:**

| Size | What it is | Use it for |
|---|---|---|
| `full` | 960 px looping WebP | Exercise page |
| `small` | 480 px looping WebP | Lists and phones |
| `still` | 480 px PNG, first frame | Previews, and people who prefer less motion |

**4. Show it.** A plain image tag is enough; the loop starts by itself. This version shows the still image to people who asked their device for less motion:

```html
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="/openreps/male/still/barbell-squat.png">
  <img src="/openreps/male/small/barbell-squat.webp" alt="Barbell squat" width="480" height="480" loading="lazy">
</picture>
```

The background is transparent, so the animation works on light and dark pages.

## Figures and highlight color

Every exercise has two figures:

| `figure` | What it is |
|---|---|
| `male` (default) | Man |
| `female` | Woman |

```js
import { getMediaUrl } from 'openreps'

getMediaUrl('dips', { baseUrl, size: 'small', figure: 'female' })
```

> **Changed in 0.2.0.** The original `classic` figure is gone, and so are its `full`, `small` and `still` folders at the top of `media`. Every address now has `male` or `female` in it. If you host the files yourself, download them again.

The muscles are red (`#C0302A`) and everything else is grey. That lets you change the color on the page, with no extra files:

```js
import { highlightMatrix } from 'openreps'

document.querySelector('#highlight feColorMatrix').setAttribute('values', highlightMatrix('#4ba9ff').join(' '))
```

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="highlight" color-interpolation-filters="sRGB"><feColorMatrix type="matrix"/></filter>
</svg>
<img src="/openreps/female/small/dips.webp" alt="Dips" style="filter:url(#highlight)">
```

## Framework examples

### React and Next.js

```jsx
import { getExercise, getMediaUrl } from 'openreps'

const baseUrl = '/openreps'

export function ExerciseLoop({ id, lang = 'en' }) {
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

In Next.js, use a plain `<img>` as above. The files are already compressed, so `next/image` has nothing to add.

### Vue

```vue
<script setup>
import { getExercise, getMediaUrl } from 'openreps'

const props = defineProps({ id: String })
const exercise = getExercise(props.id)
const src = getMediaUrl(props.id, { baseUrl: '/openreps', size: 'small' })
</script>

<template>
  <img :src="src" :alt="exercise.name.en" width="480" height="480" loading="lazy" />
</template>
```

### CommonJS

OpenReps is an ES module. In a CommonJS file, load it with `import()`:

```js
async function main() {
  const { getExercise } = await import('openreps')
  console.log(getExercise('push-ups').name.en)
}

main()
```

## API

### `exercises`

Array with every exercise.

### `getExercise(id)`

Returns the exercise, or `undefined` if the `id` does not exist.

### `searchExercises(query, { muscle, equipment })`

Returns an array. Every word in `query` must appear in the English name, the Portuguese name or the `id`. An empty `query` matches everything.

| Filter | Matches |
|---|---|
| `muscle` | Exercises with this primary muscle |
| `equipment` | Exercises with exactly this equipment |

### `getMediaUrl(id, { baseUrl, size, figure })`

Returns the address of a file. `baseUrl` is required. `size` is `full` (default), `small` or `still`. `figure` is `male` (default) or `female`. It throws an error if the `id`, the `size` or the `figure` does not exist, if the exercise does not have that figure, or if `baseUrl` is missing.

### `figures`

`{ male: [...], female: [...] }`, with the ids that have each figure. Both lists have all 186.

### `highlightMatrix(color)`

Returns the 20 values for an SVG `feColorMatrix` that recolors the muscles. `color` is written as `#rrggbb`.

### `activation`

Estimated effort of each muscle, by exercise `id`. Exercises without an estimate are not in the object.

```js
import { activation } from 'openreps'

const { load, muscles } = activation['cable-upright-row']
console.log(load, muscles[0].name.en, muscles[0].peak, muscles[0].curve)
```

| Field | Meaning |
|---|---|
| `load` | Load used in the estimate, in kg, both hands together |
| `muscles` | Muscles that reach at least 5%, from the highest `peak` to the lowest |
| `group` | The matching value of `primaryMuscles`, or `null` |
| `curve` | % of the muscle's maximum at 11 moments, from the start to the end of the effort |
| `fibers` | The same 11 moments for each fiber bundle, from one edge of the muscle to the other |

The numbers come from a biomechanical model of the shoulder and arm, not from electrodes. The model finds the lowest effort that holds the load in each position. It ignores speed and the extra effort that keeps the joint stable, so real values can be higher. Use them to compare muscles in one exercise, not as medical or training advice.

To rebuild `activation.js`, run `node scripts/build-activation.js`. The model and the movements are in `scripts/activation`.

## Data format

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

| Field | Values |
|---|---|
| `id` | Unique name, also the file name of the animation |
| `name` | `en` and `pt` |
| `description` | `en` and `pt`, one or two sentences |
| `category` | `cardio`, `plyometrics`, `powerlifting`, `strength`, `stretching` |
| `equipment` | `barbell`, `body only`, `cable`, `dumbbell`, `e-z curl bar`, `kettlebells`, `machine`, `other` |
| `level` | `beginner`, `expert`, `intermediate` |
| `mechanic` | `compound`, `isolation` |
| `force` | `pull`, `push`, `static`, `null` |
| `primaryMuscles`, `secondaryMuscles` | `abdominals`, `abductors`, `adductors`, `biceps`, `calves`, `chest`, `forearms`, `glutes`, `hamstrings`, `lats`, `lower back`, `middle back`, `quadriceps`, `shoulders`, `traps`, `triceps` |
| `instructions` | `en` and `pt`, as lists of steps. The Portuguese is shorter, so the lists can differ in length |
| `sourceId` | The exercise's id in free-exercise-db, or `null` if the text is our own |

## Troubleshooting

**`npm install openreps` says the package was not found.** It is not on npm yet. Use `npm install github:murillowelsi/openreps`.

**Yarn says the request "has been blocked".** Approve the repository in `.yarnrc.yml`. See [Install](#install).

**`require() of ES Module ... not supported`.** Your Node.js version cannot load an ES module with `require`. See [CommonJS](#commonjs).

**`baseUrl is required`.** Pass the address where you host the media folder to `getMediaUrl`.

**`Unknown exercise`.** Check the `id` in [EXERCISES.md](EXERCISES.md).

**The image does not load.** Check that the `id` is in [media.json](https://murillowelsi.github.io/openreps/media.json). Then open the address from `getMediaUrl` in your browser. If it gives a 404 error, check that `baseUrl` points to the folder that contains `male` and `female`.

## Contributing

Found a wrong movement, name or instruction? [Open an issue](https://github.com/murillowelsi/openreps/issues) with the exercise `id`.

To run the tests:

```bash
git clone https://github.com/murillowelsi/openreps.git
```

```bash
cd openreps
```

```bash
npm test
```

## Licence and credit

| Part | Licence |
|---|---|
| Code | [MIT](LICENSE) |
| Animations, images, descriptions, and Portuguese names and steps | [CC BY 4.0](LICENSE-MEDIA) |
| English data from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) | Public domain |
| Bodies of the figures, based on Blender Studio [Human Base Meshes](https://www.blender.org/download/demo-files/) | CC0 |

You can use the animations for free, including in commercial products. You must show credit where people can see it, for example:

```html
Exercise animations by <a href="https://github.com/murillowelsi/openreps">OpenReps</a> (CC BY 4.0)
```

The animations are illustrations, not medical or training advice.
