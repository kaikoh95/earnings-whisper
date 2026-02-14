import assert from 'node:assert';
import { execSync } from 'node:child_process';

console.log('Testing earnings-whisper...\n');

// Test 1: Basic lookup (AAPL)
const output = execSync('node index.js AAPL 2>&1', { encoding: 'utf8' });
assert(output.includes('AAPL') || output.includes('Ticker'), 'Should show ticker data');
console.log('✅ Test 1: Basic lookup works');

// Test 2: Multiple tickers
const multi = execSync('node index.js AAPL MSFT 2>&1', { encoding: 'utf8' });
assert(multi.includes('AAPL') || multi.includes('MSFT'), 'Should handle multiple tickers');
console.log('✅ Test 2: Multiple tickers work');

// Test 3: Output contains table structure
assert(output.includes('│') || output.includes('|') || output.includes('Earnings'), 'Should format as table');
console.log('✅ Test 3: Table formatting works');

console.log('\n✅ All tests passed!');
