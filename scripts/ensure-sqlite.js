const { existsSync } = require('fs');
const { join } = require('path');
const { execSync } = require('child_process');

const candidates = [
  join(__dirname, '../node_modules/better-sqlite3/build/Release/better_sqlite3.node'),
  join(
    __dirname,
    '../node_modules/.pnpm/better-sqlite3@11.10.0/node_modules/better-sqlite3/build/Release/better_sqlite3.node'
  ),
];

if (candidates.some(existsSync)) {
  process.exit(0);
}

try {
  const pkgDir = require.resolve('better-sqlite3/package.json');
  const dir = join(pkgDir, '..');
  console.log('Building better-sqlite3 native bindings...');
  execSync('npm run build-release', {
    cwd: dir,
    stdio: 'inherit',
    env: { ...process.env, NODE_TLS_REJECT_UNAUTHORIZED: '0' },
  });
} catch (err) {
  console.warn(
    'Could not build better-sqlite3 automatically. Run `pnpm rebuild better-sqlite3` if the API fails to start.'
  );
}
