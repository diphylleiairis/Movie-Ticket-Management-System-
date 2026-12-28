import { spawn, execFileSync } from 'node:child_process';
import { mkdir, open, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'node:net';
import { root, backend, windows } from '../lab-runtime.mjs';
import { prepareTestCafeRuntime } from '../../../../../tests/test-data/testcafe-runtime.mjs';
import { startIdentityFixture } from '../../../../../tests/test-data/identity-provider-fixture.mjs';
import { startFakePaymentProvider } from '../../../../../tests/test-data/fake-payment-provider.mjs';

const output = process.argv[2];
if (!output) throw new Error('Usage: node run-live.mjs <run evidence directory>');
await mkdir(output, { recursive: true });
const selection = JSON.parse(process.env.LAB01_LIVE_IDS || '[]');
if (!selection.length) throw new Error('Empty Lab01 live selection');
const db = 'lab01_live_tests', children = [], logs = [];
let cafe, closeIdentity, provider;
let exitCode = 1;
function stopChildren() {
  for (const child of children) {
    if (!child.pid || child.exitCode !== null) continue;
    if (windows) {
      try { execFileSync('taskkill', ['/PID',String(child.pid),'/T','/F'], {stdio:'ignore',windowsHide:true}); } catch {}
    } else child.kill();
  }
}
// TestCafe can terminate on compilation errors before its runner promise returns.
process.once('exit', stopChildren);
async function requireFreePort(port) {
  await new Promise((resolve,reject) => {
    const server=createServer();
    server.once('error',()=>reject(new Error('Lab01 test port already in use: '+port+'. Stop the previous test run first.')));
    server.listen(port,'127.0.0.1',()=>server.close(resolve));
  });
}
const command = (name, statement) => execFileSync('docker', ['exec','-i','movie-ticket-g1-tests','psql','-X','-U','g1_tests','-d',name,'-v','ON_ERROR_STOP=1','-At'],
  { input: statement, encoding:'utf8', windowsHide:true, stdio:['pipe','pipe','pipe'] }).trim();
async function launch(exe,args,cwd,env,name) {
  const log=await open(join(output,name),'w');logs.push(log);
  const child=spawn(exe,args,{cwd,env:{...process.env,...env},stdio:['ignore',log.fd,log.fd],windowsHide:true});
  children.push(child);child.on('error',err=>console.error(err.message));return child;
}
async function ready(url,child) {
  for(let i=0;i<240;i++) {
    if(child.exitCode!==null)throw new Error('Test service exited; inspect '+output);
    try { if((await fetch(url)).ok)return; }catch{}
    await new Promise(r=>setTimeout(r,250));
  }
  throw new Error('Test service unavailable: '+url);
}
try {
  for (const port of [18080,15173,19090,19025,18089]) await requireFreePort(port);
  if(!command('g1_tests',`select 1 from pg_database where datname='${db}'`))command('g1_tests',`create database ${db}`);
  if(!command(db,"select 1 from pg_namespace where nspname='movie_app'"))command(db,await readFile(join(root,'docs/database/current_db.sql'),'utf8'));
  if(!command(db,"select to_regprocedure('movie_app.guard_manual_customer_refund()')"))throw new Error('Lab01 isolated DB needs reviewed V20; existing schemas are not replayed.');
  command(db,'create extension if not exists pgcrypto with schema extensions');
  closeIdentity=await startIdentityFixture(); provider=await startFakePaymentProvider();
  const java=process.env.JAVA_HOME?join(process.env.JAVA_HOME,'bin',windows?'java.exe':'java'):'java';
  const app=await launch(java,['-Duser.timezone=UTC','-jar','target/demo-0.0.1-SNAPSHOT.jar',
    '--spring.profiles.active=test','--server.address=127.0.0.1','--server.port=18080',
    '--payment.reconciliation.enabled=false','--booking.expiration.poll-ms=250','--booking.expiration.initial-delay-ms=500',
    '--identity.frontend-url=http://127.0.0.1:15173','--identity.mail-provider=resend',
    '--identity.mail-from=cinema@example.test','--identity.resend-api-key=browser-resend-key',
    '--identity.resend-api-url=http://127.0.0.1:19090',
    '--spring.security.oauth2.client.registration.google.client-id=browser-client',
    '--spring.security.oauth2.client.registration.google.client-secret=browser-secret',
    '--spring.security.oauth2.client.registration.google.scope=openid,profile,email',
    '--spring.security.oauth2.client.registration.google.redirect-uri=http://127.0.0.1:15173/login/oauth2/code/google',
    '--spring.security.oauth2.client.provider.google.authorization-uri=http://127.0.0.1:19090/authorize',
    '--spring.security.oauth2.client.provider.google.token-uri=http://127.0.0.1:19090/token',
    '--spring.security.oauth2.client.provider.google.jwk-set-uri=http://127.0.0.1:19090/jwks',
    '--spring.security.oauth2.client.provider.google.user-info-uri=http://127.0.0.1:19090/userinfo',
    '--reporting.first-opening=2020-01-01','--reporting.opening-source=lab01-isolated-fixture'],backend,{
      TEST_DB_URL:'jdbc:postgresql://127.0.0.1:15433/'+db,TEST_DB_USER:'g1_tests',TEST_DB_PASSWORD:'g1_tests_local_only',
      PAYMENT_FAKE_ENABLED:'true',PAYMENT_FAKE_URL:'http://127.0.0.1:18089',PAYMENT_FAKE_SECRET:provider.secret,
      PAYMENT_SEPAY_ENABLED:'false',PAYMENT_PAYPAL_ENABLED:'false',
      TICKETS_QR_KEYS:JSON.stringify({lab01:Buffer.alloc(32,11).toString('base64')}),TICKETS_QR_ACTIVE_VERSION:'lab01',
    },'live-backend.log');
  await ready('http://127.0.0.1:18080/api/v1/health',app);
  const vite=new URL('../../bin/vite.js',import.meta.resolve('vite'));
  const {fileURLToPath}=await import('node:url');
  const frontend=await launch(process.execPath,[fileURLToPath(vite),'--host','127.0.0.1','--port','15173','--strictPort'],join(root,'frontend'),{
    BACKEND_PROXY_URL:'http://127.0.0.1:18080',VITE_IDENTITY_API_URL:'',VITE_GOOGLE_AUTH_URL:'',
  },'live-frontend.log');
  await ready('http://127.0.0.1:15173/',frontend);
  process.env.LAB01_LIVE_GUARD=db;
  await prepareTestCafeRuntime();
  const {default:createTestCafe}=await import('testcafe');cafe=await createTestCafe('127.0.0.1');
  const failures=await cafe.createRunner().src(join(root,'tests/e2e/testcafe/lab01-live.test.js'))
    .filter(name=>selection.includes(name)).browsers(process.env.PAGE_TEST_BROWSER||'chrome:headless')
    .reporter([{name:'spec'},{name:'json',output:join(output,'live-testcafe.json')}])
    .screenshots({path:join(output,'live-screenshots'),takeOnFails:true})
    .run({disableNativeAutomation:true,browserInitTimeout:30000});
  exitCode=failures?1:0;
}catch(error){console.error(error);exitCode=1;}
finally {
  if(cafe)await cafe.close();stopChildren();
  if(closeIdentity)closeIdentity();if(provider)await provider.close();for(const log of logs)await log.close();
}
process.exitCode=exitCode;
