// The ground, hedges and fences of the street of friends, west of your own house.
import { PLACES } from '../world/street.ts';
import { SOUTH, WEST } from '../world/streets.ts';
import { Group } from 'three';
import { drawn, flower, sign, tree } from './models.ts';
export const lane = () => drawn('friendlane', (k) => {
  k.box(-50, -18.8, -0.96, 44, 62.4, 0.8, '#74c566', { bev: 0.4 }).box(-50, -18.8, -1.5, 43.5, 61.4, 0.8, '#c98d5a', { bev: 0.3 }).box(-48, -7.4, -0.171, 40, 2.6, 0.05, '#6d6a86', { bev: 0.01 }).box(-48, -5.75, -0.171, 40, 0.6, 0.1, '#efe6d8', { bev: 0.03 }).box(-48, -9.05, -0.171, 40, 0.6, 0.1, '#efe6d8', { bev: 0.03 });
  for (let x = -67; x < -28; x += 2.2) k.box(x, -7.4, -0.125, 1, 0.12, 0.015, '#ffffff', { bev: 0 }); for (const x of PLACES) k.box(x, -4.4, -0.165, 1.6, 2.5, 0.05, '#efe6d8', { bev: 0.02 });
  k.box(-40, -(SOUTH + 0.9), -0.12, 53, 0.8, 1, '#4fa860', { bev: 0.2 }).box(WEST - 0.6, -2, -0.12, 0.8, 27, 1.2, '#4fa860', { bev: 0.2 }).box(-13.9, -14, -0.12, 0.7, 3.8, 1, '#4fa860', { bev: 0.2 });
  for (const x of [-15.2, -31.9, -48.4, -65]) { k.tube(x, -5.75, -0.1, 0.055, 2.1, '#4b3a86').ball(x, -5.75, 2.1, 0.19, '#fff3c4', [1, 1, 1], { glow: 1.3 }).tube(x, -5.75, -0.1, 0.14, 0.14, '#4b3a86'); }
  for (const [x, y, s, c] of [[-31, 7.6, 1.4, '#4fb65a'], [-47.6, 8.4, 1.5, '#62c76b'], [-64, 7.4, 1.3, '#8ccf58'], [-24, 9.4, 1.3, '#62c76b'], [-40, 9.8, 1.5, '#4fb65a'], [-56, 9.6, 1.4, '#62c76b'], [-20, -15, 1.4, '#62c76b'], [-29, -18, 1.5, '#4fb65a'], [-38, -14.6, 1.2, '#8ccf58'], [-47, -17, 1.5, '#62c76b'], [-58, -15, 1.4, '#4fb65a']] as [number, number, number, string][]) tree(k, x, y, s, c);
  for (let i = 0; i < 26; i++) flower(k, -65 + ((i * 37) % 50), -(SOUTH + 1.9 + (i % 3) * 0.7), ['#ff7da0', '#ffc83d', '#ffffff', '#b79bff'][i % 4]);
});
/** A free place: a mown square with four little posts, waiting for a house. */
export function lot() { const g = new Group(), s = sign('Free place', 2.4, 0.5, '#3fae7a'); s.position.set(1.8, 0.95, 2.2); g.add(s, drawn('freelot', (k) => { k.box(1.8, 0, -0.17, 12, 6.4, 0.05, '#9ade84', { bev: 0.02 }); for (const [x, y] of [[-4, 3], [7.6, 3], [-4, -3], [7.6, -3]]) k.box(x, y, -0.1, 0.12, 0.12, 0.7, '#ffc83d', { bev: 0.02 }).ball(x, y, 0.68, 0.09, '#ff7a59'); for (const [a, b] of [[-4, 7.6]]) { k.link([a, 3, 0.45], [b, 3, 0.45], 0.02, '#ffffff'); k.link([a, -3, 0.45], [b, -3, 0.45], 0.02, '#ffffff'); } k.link([1.8, -2.1, -0.1], [1.8, -2.1, 0.8], 0.05, '#a8632f'); tree(k, 5.6, 1.4, 0.8, '#62c76b'); })); return g; }
