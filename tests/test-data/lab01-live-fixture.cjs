// Local, disposable test data only. Never uses .env or a deployed database.
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { join } = require('node:path');

const database = 'lab01_live_tests';
const password = 'G5BrowserTests2026!';
const literal = value => "'" + String(value).replaceAll("'", "''") + "'";
function sql(statement) {
  if (!process.env.LAB01_LIVE_GUARD || process.env.LAB01_LIVE_GUARD !== database)
    throw new Error('Lab01 live fixture must be launched through its isolated runner.');
  return execFileSync('docker', ['exec', '-i', 'movie-ticket-g1-tests', 'psql', '-X', '-U', 'g1_tests',
    '-d', database, '-v', 'ON_ERROR_STOP=1', '-At'], {
    input: `do $$ begin if current_database()<>'${database}' then raise exception 'Wrong test database'; end if; end $$;\n${statement}`,
    encoding: 'utf8', windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'],
  }).trim().split('\n').filter(line => line !== 'DO').join('\n');
}
const query = statement => JSON.parse(sql(`select coalesce(json_agg(q),'[]'::json)::text from (${statement}) q;`));
function seed() {
  const run = randomUUID();
  // Reset only the guarded disposable database so each case starts independently.
  sql(`begin;
    truncate movie_app.users,movie_app.movies,movie_app.locations,movie_app.seat_layouts cascade;
    with v as (insert into movie_app.system_setting_versions(max_seats,m_seat_holds,m_movie_gap,m_refund,source)
      values(10,10,15,180,'INITIAL_OWNER_POLICY') returning id)
      insert into movie_app.current_system_settings select true,id from v;
    commit;`);
  const template = readFileSync(join(__dirname, 'g5-browser-seed.sql'), 'utf8')
    .replaceAll("current_database()<>'g5_browser_tests'", `current_database()<>'${database}'`)
    .replaceAll('__RUN__', run).replace('),2,10,15,180)', '),10,10,15,180)')
    .replace('FOR n IN 1..4 LOOP', 'FOR n IN 1..6 LOOP');
  sql(template);
  const admin = `g5-admin-${run}@example.test`, customer = `g5-customer-${run}@example.test`;
  const staff = `lab01-staff-${run}@example.test`, other = `lab01-other-${run}@example.test`;
  sql(`update movie_app.users set password_hash=extensions.crypt(${literal(password)},extensions.gen_salt('bf')) where email=${literal(admin)};
    insert into movie_app.users(email,password_hash,full_name,role,status,email_verified_at) values
      (${literal(staff)},extensions.crypt(${literal(password)},extensions.gen_salt('bf')),'Lab01 Staff','CINEMA_STAFF','ACTIVE',now()),
      (${literal(other)},extensions.crypt(${literal(password)},extensions.gen_salt('bf')),'Lab01 Other','CUSTOMER','ACTIVE',now());
    insert into movie_app.staff_cinema_assignments(staff_id,cinema_id,assigned_by)
      select u.id,c.id,a.id from movie_app.users u cross join movie_app.cinemas c
      join movie_app.locations l on l.id=c.location_id cross join movie_app.users a
      where u.email=${literal(staff)} and a.email=${literal(admin)} and l.code=${literal('g5-'+run)};`);
  const [data] = query(`select u.id customer,a.id admin,st.id staff,o.id other,c.id cinema,l.id location,h.id hall,m.id movie,
    (select json_agg(s.id order by s.starts_at) from movie_app.showtimes s where s.movie_id=m.id) showtimes,
    (select json_object_agg(s.seat_code,s.id) from movie_app.seats s where s.hall_id=h.id) seats
    from movie_app.users u cross join movie_app.users a cross join movie_app.users st cross join movie_app.users o
    cross join movie_app.movies m join movie_app.showtimes sh on sh.movie_id=m.id
    join movie_app.halls h on h.id=sh.hall_id join movie_app.cinemas c on c.id=h.cinema_id join movie_app.locations l on l.id=c.location_id
    where u.email=${literal(customer)} and a.email=${literal(admin)} and st.email=${literal(staff)} and o.email=${literal(other)}
    and m.slug=${literal('g5-'+run)} limit 1`);
  return { ...data, run, adminEmail: admin, customerEmail: customer, staffEmail: staff, otherEmail: other, slug: 'g5-'+run };
}
function purchaseSnapshot(customerId) {
  return query(`select b.id,b.customer_id,b.status,b.total_amount,t.id ticket,t.qr_token_hash,
    t.qr_token_ciphertext,t.qr_key_version,t.ticket_details_snapshot from movie_app.bookings b
    join movie_app.tickets t on t.booking_id=b.id where b.customer_id=${literal(customerId)} order by b.id`);
}

// Independent HTTP sessions for ownership and concurrency checks, with real login/CSRF.
async function session(email, secret = password) {
  let cookies = {};
  async function request(path, method = 'GET', body, key) {
    const headers = { Cookie: Object.entries(cookies).map(([k,v]) => k+'='+v).join(';') };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (method !== 'GET') {
      const csrf = await request('identity/csrf'); headers['X-CSRF-TOKEN'] = csrf.body.token;
      headers.Cookie = Object.entries(cookies).map(([k,v]) => k+'='+v).join(';');
    }
    if (key) headers['Idempotency-Key'] = key;
    const response = await fetch('http://127.0.0.1:18080/api/v1/'+path, { method, headers,
      body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
    for (const item of response.headers.getSetCookie()) {
      const pair = item.split(';')[0], split = pair.indexOf('='); cookies[pair.slice(0,split)] = pair.slice(split+1);
    }
    const text = await response.text(); let value; try { value=JSON.parse(text); } catch { value=text; }
    return { status: response.status, body: value };
  }
  const login = await request('identity/login', 'POST', { email, password: secret });
  if (login.status !== 200) throw new Error('Fixture login failed: '+login.status+' '+JSON.stringify(login.body));
  return { request };
}
module.exports = { database, password, literal, sql, query, seed, purchaseSnapshot, session };
