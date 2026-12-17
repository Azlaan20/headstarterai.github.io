import { fetchSnapshot } from './fetch-github.mjs';
console.log('Validated public repositories:', (await fetchSnapshot()).repos.length);
