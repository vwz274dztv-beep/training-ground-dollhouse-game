# Dollhouse

An original, offline iPad play world with two worlds, ten places and 23 hidden learning games.

- `src/world` facts and rules of the world: no drawing, ready for two iPads later. `places.ts` and `more.ts` list every place, shelf, friend and object.
- `src/learning` the wishes, hints that point at one next step (`solve.ts`), PYP tags, quiet difficulty (`games.ts`, `cafe.ts`, `rules.ts`) and the grown-up report
- `src/locations/scene.ts` one scene that runs any place
- `src/art`, `src/sound` everything drawn and played by code, with original music for each world in `music.ts`
- `src/view` map and pages, wish bubble, grown-up area, springy movement, sparkles
- `src/save` players, rooms, backup and offline play, all kept on the iPad
- `tests` rule tests, and a robot player that finishes every game by touch

`npm install`, then `npm run dev` to play.
To check: `npm test`, then `npm run build && npm run test:browser` (add part names, such as `lab`, to run only those).
The finished site is the `dist` folder. It holds no names, no keys and no trackers.
