import assert from 'node:assert/strict';
import test from 'node:test';
import { deploymentApiUrl } from '../scripts/deployment-config.mjs';

test('release accepts a public HTTPS API and normalizes its trailing slash', () => {
  assert.equal(deploymentApiUrl('https://bloomi-api.example.com/api/'), 'https://bloomi-api.example.com/api');
});
test('release refuses missing, local or unsafe API destinations', () => {
  for (const value of [undefined, '', 'http://localhost:8080/api', 'https://localhost/api',
    'https://127.0.0.1/api', 'https://10.1.1.1/api', 'https://192.168.1.1/api',
    'https://172.16.0.1/api', 'https://api.example.invalid/api', 'https://api.example.com',
    'https://user:password@api.example.com/api', 'https://api.example.com/api?token=x',
    'https://api.example.com/api#private']) {
    assert.throws(() => deploymentApiUrl(value));
  }
});
