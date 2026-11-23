import { build, loadEnv } from 'vite';
import { deploymentApiUrl } from './deployment-config.mjs';

const config = loadEnv('production', process.cwd(), 'VITE_');
process.env.VITE_API_URL = deploymentApiUrl(config.VITE_API_URL);
await build({ mode: 'production' });
