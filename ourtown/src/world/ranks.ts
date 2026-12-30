// Steps up, shared by careers and jobs.
/** How often you must practise for each step up. */
export const STEPS = [0, 3, 7, 12, 20], READY = 3;
export const rank = (n: number) => STEPS.filter((s) => n >= s).length - 1;
/** The jobs in the shops grow too: from helper to boss. */
export const WORK = ['Helper', 'Senior', 'Manager', 'Boss'], WORK_STEPS = [0, 3, 8, 15];
export const workRank = (n: number) => WORK_STEPS.filter((s) => n >= s).length - 1;
export const mix = <T>(r: () => number, l: readonly T[]) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
