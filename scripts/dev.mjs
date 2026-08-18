import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function runProcess(name, args, colorCode) {
  const child = spawn(npmCmd, args, {
    stdio: 'pipe',
    shell: true,
    env: { ...process.env, FORCE_COLOR: '1' }
  });

  const prefix = `\x1b[${colorCode}m[${name}]\x1b[0m `;

  child.stdout.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.length > 0) {
        console.log(`${prefix}${line}`);
      }
    }
  });

  child.stderr.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.length > 0) {
        console.error(`${prefix}${line}`);
      }
    }
  });

  child.on('close', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`${prefix}\x1b[31mProcess exited with code ${code}\x1b[0m`);
    }
  });

  return child;
}

console.log('\x1b[36m⚡ Starting APEXCORE Monorepo (API + Web Frontend)...\x1b[0m\n');

const apiProcess = runProcess('API', ['run', 'dev:api'], '34');
const webProcess = runProcess('WEB', ['run', 'dev:web'], '32');

const cleanExit = () => {
  try {
    if (isWin) {
      if (apiProcess.pid) spawn('taskkill', ['/pid', apiProcess.pid.toString(), '/f', '/t']);
      if (webProcess.pid) spawn('taskkill', ['/pid', webProcess.pid.toString(), '/f', '/t']);
    } else {
      apiProcess.kill('SIGINT');
      webProcess.kill('SIGINT');
    }
  } catch {
    // Ignore cleanup errors on exit
  }
  process.exit(0);
};

process.on('SIGINT', cleanExit);
process.on('SIGTERM', cleanExit);
