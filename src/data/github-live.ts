import fallback from './github.json';
import { fetchSnapshot } from '../../scripts/fetch-github.mjs';

async function load() {
  if (process.env.REFRESH_GITHUB !== '1') return fallback;
  try {
    const data = await fetchSnapshot();
    console.log('Validated public repositories:', data.repos.length);
    return data;
  } catch {
    console.warn('Using checked-in GitHub snapshot after sync failure');
    return fallback;
  }
}
export default await load();
