import { RequestMock, Selector } from 'testcafe';

const base = process.env.FRONTEND_URL || 'http://127.0.0.1:5173';
const headers = { 'content-type': 'application/json' };
const movie = {
  id: '11111111-1111-1111-1111-111111111111', slug: 'lab01-original-movie',
  title: 'LAB01 ORIGINAL MOVIE', description: 'Synthetic catalog fixture',
  durationMinutes: 100, ageRating: 'PG', posterUrl: '/images/chronicles-of-dust.png',
  genres: ['Drama'], releaseDate: null, status: 'ACTIVE',
};
const catalog = RequestMock()
  .onRequestTo(/\/api\/v1\/movies\?.*$/)
  .respond((request, response) => {
    const search = new URL(request.url).searchParams.get('search');
    const items = search ? [] : [movie];
    response.statusCode = 200;
    response.setBody(JSON.stringify({ items, total: items.length, page: 0, size: 20 }));
  }, 200, headers)
  .onRequestTo(/\/api\/v1\/(locations|genres)$/)
  .respond([], 200, headers)
  .onRequestTo(/\/api\/v1\/identity\/me$/)
  .respond({ code: 'UNAUTHENTICATED' }, 401, headers);

fixture('Lab01 Catalog GUI cases with synthetic API data').page(base).requestHooks(catalog);

test('TC-3.3-05 search with no matching movie', async t => {
  await t.navigateTo(`${base}/movie-list`)
    .expect(Selector('.movie-list-card').count).eql(1)
    .expect(Selector('.movie-list-card').withText(movie.title).exists).ok();
  await t.typeText(Selector('input[aria-label="Search films"]'), 'lab01-no-match-zzzz')
    .expect(Selector('.movie-list-empty h2').innerText).eql('No films found')
    .expect(Selector('.movie-list-card').count).eql(0)
    .expect(Selector('.movie-list-card').withText(movie.title).exists).notOk();
});
