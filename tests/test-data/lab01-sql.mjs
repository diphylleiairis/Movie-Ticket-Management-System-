import assert from 'node:assert/strict';

// Only run against the disposable PGlite built by check-database-alignment.
// Freeze the time source in the two functions under test, keeping their predicates intact.
export async function runLabSql({ db, one, fixture, hold, confirm, refund, results }) {
  const selected = JSON.parse(process.env.LAB01_SQL_IDS);
  for (const name of ['check_in_ticket', 'guard_refund_request']) {
    const { definition } = await one(
      "select pg_get_functiondef(oid) definition from pg_proc where pronamespace='movie_app'::regnamespace and proname=$1", [name]);
    assert.match(definition, /clock_timestamp\(\)/);
    await db.exec(definition.replaceAll('clock_timestamp()', "current_setting('lab.instant')::timestamptz"));
  }
  for (const id of selected) {
    try {
      const f = await fixture({ seatCount: 5 });
      if (id === 'TC-3.5-04') {
        const other = await fixture();
        await db.query('update movie_app.showtimes set starts_at=(select starts_at from movie_app.showtimes where id=$1) where id=$2', [f.showtime, other.showtime]);
        const row = await one('select count(distinct hall_id)::int n from movie_app.showtimes where starts_at=(select starts_at from movie_app.showtimes where id=$1)', [f.showtime]);
        assert.equal(row.n, 2);
      } else {
        const booking = await hold(f, f.seats);
        const { ticket } = await confirm(f, booking);
        const at = offset => one("select set_config('lab.instant',(starts_at + $2::interval)::text,false) from movie_app.showtimes where id=$1", [f.showtime, offset]);
        const enter = (count, key = crypto.randomUUID()) => one(
          'select * from movie_app.check_in_ticket($1,$2,$3,$4,$5)', [key, ticket.qr_token_hash, f.staff, f.showtime, count]);
        const admitted = async () => (await one('select admitted_count n from movie_app.tickets where id=$1', [ticket.id])).n;
        const logs = async () => (await one("select count(*)::int n from movie_app.ticket_validation_logs where ticket_id=$1 and result='ACCEPTED'", [ticket.id])).n;
        const windows = {
          'TC-3.9-06': ['-600 minutes -1 second', 'CHECK_IN_TOO_EARLY'],
          'TC-3.9-07': ['-600 minutes', 'ACCEPTED'],
          'TC-3.9-08': ['60 minutes', 'ACCEPTED'],
          'TC-3.9-09': ['60 minutes 1 second', 'CHECK_IN_TOO_LATE'],
        };
        if (windows[id]) {
          const [offset, expected] = windows[id];
          await at(offset);
          assert.equal((await enter(1)).result, expected);
          assert.equal(await admitted(), expected === 'ACCEPTED' ? 1 : 0);
        } else if (id.startsWith('TC-3.11-')) {
          const offset = { 'TC-3.11-03': '-200 minutes', 'TC-3.11-04': '-180 minutes', 'TC-3.11-05': '-179 minutes' }[id];
          await at(offset);
          if (id === 'TC-3.11-03') assert.equal((await enter(1)).result, 'ACCEPTED');
          await assert.rejects(() => refund(f, booking, [f.seats[1]], crypto.randomUUID()), /strict pre-cutoff/);
          assert.equal(await admitted(), id === 'TC-3.11-03' ? 1 : 0);
          assert.equal((await one('select count(*)::int n from movie_app.refund_requests where booking_id=$1', [booking.id])).n, 0);
        } else {
          await at('-200 minutes');
          const key = crypto.randomUUID();
          const first = await enter(3, key);
          assert.equal(first.result, 'ACCEPTED');
          assert.equal(first.remaining_after, 2);
          if (id === 'TC-3.9-02') {
            assert.equal((await enter(2)).remaining_after, 0);
            assert.equal((await one('select rights_status s from movie_app.ticket_admission_rights where ticket_id=$1', [ticket.id])).s, 'USED');
          } else if (id === 'TC-3.9-03') assert.equal((await enter(3)).result, 'EXCEEDS_REMAINING');
          else if (id === 'TC-3.9-05') assert.deepEqual(await enter(3, key), first);
          else assert.fail('Unknown SQL case');
          assert.equal(await admitted(), id === 'TC-3.9-02' ? 5 : 3);
          assert.equal(await logs(), id === 'TC-3.9-02' ? 2 : 1);
        }
      }
      results.push({ name: id, status: 'PASS' });
    } catch (error) {
      results.push({ name: id, status: 'FAIL', message: error.message });
      console.error(id, error.message);
      process.exitCode = 1;
    }
  }
}
