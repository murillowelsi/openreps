# OpenReps

Free looping 3D exercise animations with structured data. Data for 173 strength exercises, transparent background, names in English and Portuguese.

![Incline dumbbell curl, lat pulldown and push-up](preview.png)

> **Work in progress.** The data for all 173 exercises is here. The animations are being rendered and will be added to `media/` once checked. The npm package is not published yet.

## Use

```js
import { getExercise, searchExercises, getMediaUrl } from 'openreps'

getExercise('barbell-squat').name.pt // "Agachamento com barra"
searchExercises('supino', { equipment: 'dumbbell' })
getMediaUrl('barbell-squat', { baseUrl: 'https://your-host.example/openreps', size: 'small' })
```

The npm package holds only data and helpers. The animations live in `media/`; host that folder and pass its address as `baseUrl`.

| Size | What it is |
|---|---|
| `full` | 960 px looping WebP |
| `small` | 480 px looping WebP, for lists and phones |
| `still` | 480 px PNG, first frame |

## Data

Each exercise has `id`, `name` (`en`, `pt`), `category`, `equipment`, `level`, `mechanic`, `force`, `primaryMuscles`, `secondaryMuscles`, `instructions` (`en`) and `sourceId`.

Animations are illustrations, not medical or training advice.

## Licence

Code: MIT. Animations and Portuguese names: CC BY 4.0, so visible credit is required ("Exercise animations by OpenReps"). English text: public domain, from [free-exercise-db](https://github.com/yuhonas/free-exercise-db).
