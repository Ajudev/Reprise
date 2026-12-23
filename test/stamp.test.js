import { test } from 'node:test';
import assert from 'node:assert/strict';
import { current, expected } from '../stamp.js';

test('sw.js is stamped with the current files (run "npm run stamp" if this fails)', () => assert.equal(current, expected));
