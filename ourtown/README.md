# Our Town

An original, offline 3D town for the iPad. Children earn coins by working, then build and decorate their own house, save or borrow at the bank, walk and play in the streets, choose a dream and grow up into it, travel to a winter land and a big city, sail and fish, shop, vote for what the town builds, swap things, and meet neighbours who make good and bad choices.

- `src/world` the rules: building, furniture, people, bakery orders, coins at the till, parcels and litter, the bank, votes and swaps. No drawing, which is why two iPads can share it.
- `src/society.ts` the market, post office, bank, town hall and park
- `src/market.ts` the farmers market by the beach: five stalls, the recipe board, paying and the way home into the fridge (rules in `src/world/market.ts`, dishes in `src/world/farm.ts`)
- `src/walk.ts` walking, meeting people and the map; `src/fun.ts` the playground, farm and beach; `src/water.ts` boats and fishing; `src/lands.ts` weather, night, bus, plane, crowds, winter land and city
- `src/careers.ts` school, sports, film, music, police and the years going by; rules in `src/world/career.ts` and `src/world/choices.ts`
- `src/grown.ts` the grown-up page: report, reminder, backup and reset. `src/world/report.ts` holds its rules
- `src/trade.ts` shops, college, job centre and workplaces; `src/bag.ts` what you own and ride; `src/guard.ts` thieves and helpers; `src/sights.ts` wheel, ramp, sledge hill and more. Rules in `goods.ts`, `study.ts`, `safe.ts`
- `src/designer.ts` the villa as its owner wants it: what each of the six rooms is, wallpaper, floors, furniture to drag, house shape, pool, fence, garden and the name above the gate; drawn by `src/three/palace.ts`, rules in `src/world/palace.ts`
- The villa grows, too: up to five floors with a lift, land to the west, and garden things that get bigger (`src/three/garden.ts`); foam in `src/three/bubbles.ts`
- `src/business.ts` own shops and hotels on the Hotel Mile: price, helpers, till, a day behind the counter; rules in `src/world/business.ts`
- `src/politics.ts` the election and the mayor's desk: promises, voters, count, laws, letters, building; rules in `src/world/politics.ts`, buildings in `src/three/civic.ts`
- `src/duty.ts` police work in uniform: a witness, four people, proof, arrest; rules in `src/world/duty.ts`
- `src/villa.ts` Sunset Hills: villa, pool, kitchen, party, security; `src/games.ts` marathon, hide and seek, hoop, treasure. Rules in `src/world/rich.ts`
- `src/alive.ts` the town lives by itself: people who need help in the street, detective cases on the phone, and lights on the ground that show the way; rules in `src/world/alive.ts`
- `src/street.ts` the street of friends: houses of the other players next to your own; rules in `src/world/street.ts`
- `src/estates.ts` Palm Avenue and Sunset Walk: villas for sale, invented stars, guards and appointments; rules in `src/world/estate.ts`
- `src/deeds.ts` and `src/jail.ts` bad ideas and what follows: taking, pushing, closed gardens, warnings, a month behind bars; rules in `src/world/crime.ts`
- `src/desk.ts` the computer at home: strengths, what to learn next, who am I, my story. Rules in `src/world/self.ts`
- `src/phone.ts` the phone: calls with real decisions, results that come days later, falling and climbing back up, town talk, radio, errands. Rules in `src/world/fate.ts` and `src/world/errands.ts`
- `src/fame.ts` being known: posters and banners, fans, people who are no fans, parties, autographs, helping in town. Rules in `src/world/fans.ts`
- `src/chapters.ts` the story opens the town in six chapters: what to do next, ribbons at closed doors, the page of a new chapter. Rules in `src/world/chapters.ts`
- `src/ending.ts` the evening at the fire, when the neighbours tell what changed. Who comes and what they say: `src/world/ending.ts`
- `src/world/style.ts` how a child looks (build, face, hair, clothes) and how the house is painted (wallpaper, floors, whole themes)
- `src/three` every 3D model, person and the camera, made in code (three.js, MIT licence, free)
- `src/play.ts` one child's town: fingers, stories, the job. `src/main.ts` who is playing, and offline use.
- `src/sound` sounds and music made in code, silent until switched on
- `src/save` everything is kept on the iPad only
- `src/airport.ts` the big airport: check-in, scales, security, departures board, lounge and gates; rules in `src/world/airport.ts`
- On board (`src/cabin.ts`, `src/three/cabin.ts`, `src/world/cabin.ts`): the flight is a place. You find your seat, put the belt on and climb; the crew serves two courses in economy and five in business, where the seat turns into a bed. Window, film, washroom, kitchen (the trolley job: counting, or fractions) and cockpit. The ticket stays saved until you land, so a closed app opens again on board.
- `src/three/cars.ts` every car you can drive, with a cabin, a steering wheel and turning wheels; `src/smoke.ts` exhaust, hot tyres and chimneys
- `src/three/moves.ts` how people move: waving, shaking hands, picking up, working, talking with their hands
- `src/tale.ts` "The evening of lights", a story for two to four friends: nobody finds their own lantern, and the sky lights up only when every lantern burns; its rules are in `src/world/tale.ts`
- `src/stable.ts` the horse stable in the countryside: feeding, riding and five low fences; its rules are in `src/world/stable.ts`. The way home from the countryside is the "Home" button of `src/country.ts`
- `src/snaps.ts` the camera of the phone and the album; `src/together.ts` what friends do together: football, campfire, pictures, a handshake
- `src/visit.ts` visits between two, three or four iPads: the picture code, the knock, the friends in the streets; rules in `src/world/visit.ts`
- `server/room.ts` the little room on Cloudflare (free plan) that passes messages between two iPads and stores no names, looks or towns
- `tests` rule tests, and a robot player that plays by touch

`npm install`, then `npm run dev` to play.
To check: `npm test`, then `npm run build` and `node tests/browser.mjs` (add `tower`, `owner`, `mayor`, `duty`, `palace`, `ending`, `chapters`, `job`, `big`, `till`, `post`, `bank`, `hall`, `house`, `room`, `people`, `mash`, `mash2`, `grown`, `files`, `walk`, `meet`, `fun`, `career`, `school`, `law`, `fly`, `choice`, `water`, `keep`, `shops`, `study`, `fight`, `rob`, `hero`, `wide`, `desk`, `rich`, `villa`, `run`, `play`, `fate`, `fine`, `drive` or `taxi`, `makeover`, `fans`, `known`, `doubt`, `street`, `avenue`, `gate`, `shove`, `jail`, `guests`, `alive`, `cases` and more, see `PARTS`, for one part).
To try visits on one computer: `npm run build`, `npm run room`, then open http://localhost:8787 in two different browsers and switch visits on in the grown-up area of both. `node tests/visit.mjs` plays two iPads (parts `door`, `walk`, `home`, `drop`) and four (`four`, `four2`).
Visits need the room, so the site must be put online with `wrangler.jsonc` (a Worker with a Durable Object, both FREE on the free plan). The `dist` folder alone still works, but without visits.
The finished site is the `dist` folder. It holds no names, no keys and no trackers.

## Putting it online

Work is saved on `main`, which publishes nothing. Cloudflare watches the branch `live` and puts every change there online, so `live` is only moved after a clear yes: `git push origin main:live`.
