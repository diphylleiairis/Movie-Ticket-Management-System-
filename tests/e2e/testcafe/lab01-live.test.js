import { ClientFunction, Selector } from 'testcafe';
import { randomUUID } from 'node:crypto';
import { seed, sql, query, literal, session, password, purchaseSnapshot } from '../../test-data/lab01-live-fixture.cjs';

const base='http://127.0.0.1:15173';
const button=text=>Selector('button').withExactText(text);
const current=ClientFunction(()=>fetch('/api/v1/identity/me').then(r=>r.json().then(body=>({status:r.status,body}))));
const reload=ClientFunction(()=>window.location.reload());
const request=ClientFunction(function(path,method,payload,key){
  method=method||'GET';
  function call(csrf){
    var headers={'Content-Type':'application/json'};
    if(csrf)headers['X-CSRF-TOKEN']=csrf;
    if(key)headers['Idempotency-Key']=key;
    return fetch('/api/v1/'+path,{method:method,headers:headers,body:payload===undefined?undefined:JSON.stringify(payload)})
      .then(function(r){return r.text().then(function(text){var body;try{body=JSON.parse(text);}catch(e){body=text;}return {status:r.status,body:body};});});
  }
  return method==='GET'?call():fetch('/api/v1/identity/csrf').then(function(r){return r.json();}).then(function(c){return call(c.token);});
});
async function login(t,email,secret=password,path='/account'){
  await t.navigateTo(base+'/login?returnTo='+encodeURIComponent(path))
    .typeText('#auth-email',email,{replace:true}).typeText('#auth-password',secret,{replace:true})
    .click(Selector('button[type="submit"]'));
  await t.expect((await current()).status).eql(200);
}
async function logout(t){await request('identity/logout','POST',{});await t.navigateTo(base+'/login');}
async function fits(t,selectors){
  for(const width of [1440,375]){
    await t.resizeWindow(width,900);
    for(const name of selectors){const field=Selector(name);await t.scrollIntoView(field)
      .expect(field.visible).ok(name).expect(field.getBoundingClientRectProperty('left')).gte(0,name)
      .expect(field.getBoundingClientRectProperty('right')).lte(width,name);}
  }
  await t.resizeWindow(1440,900);
}
async function code(t,email){const r=await t.request('http://127.0.0.1:19090/mail?email='+encodeURIComponent(email));return r.body;}
async function fillCode(t,value){for(let i=0;i<6;i++)await t.typeText('#verification-digit-'+(i+1),value[i],{replace:true});}
async function register(t,email,verify=true){
  await t.navigateTo(base+'/register').typeText('#full-name','Lab01 Customer').typeText('#auth-email',email)
    .typeText('#auth-password',password).typeText('#confirm-password',password)
    .click(Selector('input[type="checkbox"]')).click(Selector('button[type="submit"]'))
    .expect(Selector('#verification-digit-1').exists).ok();
  const mail=await code(t,email);await t.expect(mail.code).match(/^[0-9]{6}$/);
  if(verify){await fillCode(t,mail.code);await t.click(button('VERIFY EMAIL')).expect(Selector('.auth-completed').exists).ok();}
  return mail.code;
}
async function google(t,email){
  await t.navigateTo(base+'/login').click(Selector('.auth-providers button').withText('Google'))
    .expect(Selector('#fixture-email').exists).ok().typeText('#fixture-email',email,{replace:true}).click('#fixture-approve');
  await t.expect((await current()).status).eql(200);
  return (await current()).body.user;
}
async function provider(t,path,body){return t.request({url:'http://127.0.0.1:18089'+path,method:body?'POST':'GET',
  headers:{Authorization:'Bearer g6-browser-fixture'},body});}
async function buy(t,f,count=2){
  const hold=await request('bookings/holds','POST',{showtimeId:f.showtimes[0],seatIds:Object.keys(f.seats).sort().slice(0,count).map(k=>f.seats[k])},randomUUID());
  await t.expect(hold.status).eql(200,JSON.stringify(hold.body));
  const id=hold.body.hold.id;
  const attempt=await request('bookings/'+id+'/payment-attempts','POST',{method:'FAKE',concessionsRevision:0},randomUUID());
  await t.expect(attempt.status).eql(200,JSON.stringify(attempt.body));
  await provider(t,'/orders/'+attempt.body.id+'/outcome',{status:'SUCCESS'});
  const result=await request('bookings/'+id+'/payment-attempts/refresh','POST',{});
  await t.expect(result.status).eql(200,JSON.stringify(result.body));
  const tickets=await request('tickets/mine');const ticket=tickets.body.tickets.find(x=>x.bookingId===id);
  await t.expect(!!ticket).ok('Real purchase must issue a Ticket');
  return {id,ticket,attempt:attempt.body};
}
function userCount(email){return query('select count(*)::int n from movie_app.users where email='+literal(email))[0].n;}
const tests={};

tests['TC-3.1-01']=async(t,f)=>{
  const email='lab01-new-'+f.run+'@example.test';
  await t.navigateTo(base+'/register');await fits(t,['#full-name','#auth-email','#auth-password','#confirm-password','button[type="submit"]']);
  await register(t,email,false);
  await t.expect(query('select status from movie_app.users where email='+literal(email))[0].status).eql('PENDING_VERIFICATION');
  await t.navigateTo(base+'/login').typeText('#auth-email',email).typeText('#auth-password',password).click(Selector('button[type="submit"]'));
  await t.expect((await current()).status).eql(401).expect(userCount(email)).eql(1);
};
tests['TC-3.1-02']=async(t,f)=>{
  const before=userCount(f.customerEmail);
  await t.navigateTo(base+'/register').typeText('#full-name','Duplicate').typeText('#auth-email',f.customerEmail)
    .typeText('#auth-password',password).typeText('#confirm-password',password).click(Selector('input[type="checkbox"]'))
    .click(Selector('button[type="submit"]')).expect(Selector('.auth-error').innerText).match(/already|registered|exists/i);
  await t.expect(userCount(f.customerEmail)).eql(before);
};
tests['TC-3.1-04']=async(t,f)=>{
  const email='lab01-code-'+f.run+'@example.test',valid=await register(t,email,false);
  await fillCode(t,valid==='000000'?'111111':'000000');await t.click(button('VERIFY EMAIL'))
    .expect(Selector('.auth-error').innerText).match(/invalid|incorrect/i);
  await t.navigateTo(base+'/login').typeText('#auth-email',email).typeText('#auth-password',password).click(Selector('button[type="submit"]'));
  await t.expect((await current()).status).eql(401)
    .expect(query('select status from movie_app.users where email='+literal(email))[0].status).eql('PENDING_VERIFICATION');
};
tests['TC-3.1-07']=async(t,f)=>{
  await t.navigateTo(base+'/login');await fits(t,['#auth-email','#auth-password','button[type="submit"]']);
  await login(t,f.customerEmail);const id=(await current()).body.user.id;await reload();
  await t.expect((await current()).body.user.id).eql(id);await t.click(button('Sign out'));
  await t.navigateTo(base+'/account').expect(Selector('#auth-email').exists).ok().expect((await current()).status).eql(401);
};
tests['TC-3.1-08']=async(t,f)=>{
  await t.navigateTo(base+'/login').typeText('#auth-email',f.customerEmail).typeText('#auth-password','WrongPassword123')
    .click(Selector('button[type="submit"]')).expect(Selector('.auth-error').innerText).match(/incorrect/i);
  await t.expect((await current()).status).eql(401).expect(userCount(f.customerEmail)).eql(1);
};
tests['TC-3.1-09']=async(t,f)=>{
  const email='lab01-google-'+f.run+'@example.test';const first=await google(t,email);
  await t.expect(query('select status from movie_app.users where id='+literal(first.id))[0].status).eql('ACTIVE')
    .expect((await code(t,email)).code).eql(null);
  await logout(t);const next=await google(t,email);await t.expect(next.id).eql(first.id).expect(userCount(email)).eql(1);
};
tests['TC-3.1-11']=async(t,f)=>{
  await login(t,f.customerEmail);const before=query('select id,status from movie_app.movies where id='+literal(f.movie));
  await t.navigateTo(base+'/admin/movies').expect(Selector('#movies-panel').exists).notOk();
  const denied=await request('admin/movies','POST',{title:'Forbidden',slug:'forbidden-'+f.run});
  await t.expect(denied.status).eql(403).expect(query('select id,status from movie_app.movies where id='+literal(f.movie))).eql(before)
    .expect(query('select id from movie_app.movies where slug='+literal('forbidden-'+f.run)).length).eql(0);
};
tests['TC-3.1-14']=async(t,f)=>{
  const email='lab01-first-'+f.run+'@example.test',u=await google(t,email);await buy(t,f);
  const before=purchaseSnapshot(u.id);await logout(t);
  await t.navigateTo(base+'/forgot-password').typeText('#auth-email',email).click(Selector('button[type="submit"]'));
  const mail=await code(t,email);await t.expect(mail.resetLink).ok();
  await t.navigateTo(mail.resetLink).typeText('#auth-password',password).typeText('#confirm-password',password)
    .click(Selector('button[type="submit"]')).expect(Selector('.auth-completed').exists).ok();
  await login(t,email);await t.expect((await current()).body.user.id).eql(u.id).expect(purchaseSnapshot(u.id)).eql(before);
  await logout(t);await t.expect((await google(t,email)).id).eql(u.id).expect(purchaseSnapshot(u.id)).eql(before);
};
tests['TC-3.1-18']=async(t,f)=>{
  await login(t,f.staffEmail,password,'/staff');
  await t.click(Selector('button').withText('Change password'));
  const dialog=Selector('dialog');await t.typeText(dialog.find('input[name="currentPassword"]'),'Wrong123')
    .typeText(dialog.find('input[name="newPassword"]'),'Replacement123').typeText(dialog.find('input[name="confirmation"]'),'Replacement123')
    .click(dialog.find('button[type="submit"]')).expect(dialog.find('[role="alert"]').innerText).match(/incorrect/i);
  await t.expect((await current()).status).eql(200);await logout(t);
  await t.typeText('#auth-email',f.staffEmail).typeText('#auth-password','Replacement123').click(Selector('button[type="submit"]'))
    .expect(Selector('.auth-error').innerText).match(/incorrect/i);await login(t,f.staffEmail,password,'/staff');
};
tests['TC-3.1-20']=async(t,f)=>{
  await login(t,f.adminEmail,password,'/admin/users');await t.click(button('Add Staff'));
  await fits(t,['dialog input[name="fullName"]','dialog input[name="email"]','#staff-initial-password','dialog button[type="submit"]']);
  const email='lab01-created-'+f.run+'@example.test';
  await t.typeText('dialog input[name="fullName"]','Lab01 Created Staff').typeText('dialog input[name="email"]',email)
    .typeText('#staff-initial-password',password).click(button('Create Staff'));
  await t.expect(Selector('main').innerText).contains(email);
  const [row]=query('select role,status from movie_app.users where email='+literal(email));await t.expect(row).eql({role:'CINEMA_STAFF',status:'ACTIVE'});
  await logout(t);await login(t,email,password,'/staff');await t.expect((await current()).body.user.role).eql('CINEMA_STAFF');
};
tests['TC-3.1-22']=async(t,f)=>{
  for(const email of [f.customerEmail,f.staffEmail]){
    const client=await session(email),target='lab01-denied-'+randomUUID()+'@example.test';
    const denied=await client.request('admin/users/staff','POST',{fullName:'Denied Staff',email:target,password});
    await t.expect(denied.status).eql(403).expect(userCount(target)).eql(0);
  }
};
tests['TC-02-02']=async(t,f)=>{
  await login(t,f.customerEmail);await buy(t,f);const before=purchaseSnapshot(f.customer);
  await t.navigateTo(base+'/account').selectText('#profile-name').typeText('#profile-name','Lab01 Updated')
    .selectText('#profile-phone').typeText('#profile-phone','0901234567').click(button('SAVE CHANGES'));
  await reload();await t.expect(Selector('#profile-name').value).eql('Lab01 Updated').expect(Selector('#profile-phone').value).eql('0901234567')
    .expect((await current()).body.user.id).eql(f.customer).expect((await current()).body.user.email).eql(f.customerEmail)
    .expect((await current()).body.user.role).eql('CUSTOMER').expect(purchaseSnapshot(f.customer)).eql(before);
};
tests['TC-02-05']=async(t,f)=>{
  for(const email of [f.adminEmail,f.staffEmail]){
    await login(t,email);await t.navigateTo(base+'/account').expect(Selector('#profile-name').exists).notOk();
    const before=query('select full_name,phone,email,role from movie_app.users where email='+literal(email));
    const denied=await request('identity/profile','POST',{fullName:'Forbidden',phone:'0901234567'});
    await t.expect(denied.status).eql(403).expect(query('select full_name,phone,email,role from movie_app.users where email='+literal(email))).eql(before);
    await logout(t);
  }
};
tests['TC-02-06']=async(t,f)=>{
  await login(t,f.customerEmail);const target='lab01-change-'+f.run+'@example.test';
  await t.typeText('#new-email',target).click(button('Send email change code'))
    .expect(Selector('[role="status"]').withText('current email remains active').exists).ok();
  await t.expect((await code(t,target)).code).match(/^[0-9]{6}$/);await reload();
  await t.expect((await current()).body.user.email).eql(f.customerEmail)
    .expect(query('select email from movie_app.users where id='+literal(f.customer))[0].email).eql(f.customerEmail);
};
tests['TC-02-07']=async(t,f)=>{
  const email='lab01-linked-'+f.run+'@example.test',u=await google(t,email);await buy(t,f);
  const before=purchaseSnapshot(u.id),target='lab01-verified-'+f.run+'@example.test';
  await t.navigateTo(base+'/account').typeText('#new-email',target).click(button('Send email change code'));
  await fillCode(t,(await code(t,target)).code);await t.click(button('Verify new email'))
    .expect(Selector('#profile-email').value).eql(target);await reload();
  await t.expect((await current()).body.user.id).eql(u.id).expect(Selector('.account-ticket').count).eql(before.length)
    .expect(purchaseSnapshot(u.id)).eql(before);
  await logout(t);await t.expect((await google(t,email)).id).eql(u.id).expect((await current()).body.user.email).eql(target);
};
tests['TC-02-10']=async(t,f)=>{
  await login(t,f.customerEmail);await t.typeText('#new-email',f.otherEmail).click(button('Send email change code'))
    .expect(Selector('[role="alert"]').innerText).match(/already|used|registered|exists/i);
  await t.expect((await current()).body.user.email).eql(f.customerEmail)
    .expect(query('select email from movie_app.users where id='+literal(f.customer))[0].email).eql(f.customerEmail);
};

async function movieForm(t,f,duration='120'){
  const title='Lab01 film '+f.run;
  await login(t,f.adminEmail,password,'/admin/movies');await t.click(button('Add movie'));
  for(const [id,value] of Object.entries({'movie-title':title,'movie-description':'Lab01 persisted description',
    'movie-duration':duration,'movie-age-rating':'P','movie-genres':'Drama','movie-poster':base+'/images/chronicles-of-dust.png'}))
    await t.typeText('#'+id,value,{replace:true});
  return title;
}
tests['TC-3.3-01']=async(t,f)=>{
  const title=await movieForm(t,f);await t.click(Selector('dialog button[type="submit"]'))
    .expect(Selector('#movies-panel').innerText).contains(title);
  const [stored]=query('select id,slug,title,status,duration_minutes,description from movie_app.movies where title='+literal(title));
  await t.expect(stored.status).eql('ACTIVE').expect(stored.duration_minutes).eql(120);
  await reload();await t.expect(Selector('#movies-panel').innerText).contains(title);
  await t.navigateTo(base+'/movie-list').typeText(Selector('input[type="search"]'),title)
    .expect(Selector('main').innerText).contains(title);
  await t.navigateTo(base+'/movie-showtime?movie='+stored.slug).expect(Selector('h1').innerText).eql(title)
    .expect(Selector('main').innerText).contains(stored.description);
};
tests['TC-3.3-02']=async(t,f)=>{
  const title=await movieForm(t,f,'0');await t.click(Selector('dialog button[type="submit"]'));
  await t.expect(query('select id from movie_app.movies where title='+literal(title)).length).eql(0);
  await t.expect(ClientFunction(()=>document.querySelector('#movie-duration').validity.rangeUnderflow)()).ok();
  await t.click(Selector('dialog button').withExactText('Cancel'));await reload();
  await t.expect(Selector('#movies-panel').innerText).notContains(title);
};
tests['TC-3.3-04']=async(t,f)=>{
  const title='Lab01 active '+f.run,archived='Lab01 archived '+f.run;
  sql(`update movie_app.movies set title=${literal(title)} where id=${literal(f.movie)};
    insert into movie_app.movies(title,slug,description,duration_minutes,age_rating,poster_url,status)
      values(${literal(archived)},${literal('archive-'+f.run)},'Historical',120,'P','https://example.test/a.png','ARCHIVED');`);
  await t.navigateTo(base+'/movie-list');
  for(const width of [1440,375]){
    await t.resizeWindow(width,900).typeText(Selector('input[type="search"]'),'Lab01',{replace:true})
      .expect(Selector('main').innerText).contains(title).expect(Selector('main').innerText).notContains(archived);
    await t.expect(ClientFunction(()=>document.documentElement.scrollWidth<=innerWidth)()).ok();
  }
  await t.navigateTo(base+'/movie-showtime?movie='+f.slug).expect(Selector('h1').innerText).eql(title);
};
tests['TC-3.3-06']=async(t)=>{
  await t.navigateTo(base+'/movie-showtime?movie=missing-'+randomUUID())
    .expect(Selector('h1').innerText).eql('This scene is missing');
  const back=Selector('a').filter((node)=>node.getAttribute('href')==='/movie-list').filterVisible();
  await t.expect(back.exists).ok().click(back.nth(0)).expect(Selector('input[type="search"]').exists).ok();
};
tests['TC-3.4-01']=async(t,f)=>{
  await login(t,f.adminEmail,password,'/admin/venues');
  const cinema='Lab01 Cinema '+f.run,hall='Lab01 Hall '+f.run;
  await t.click('#venue-cinema-location').click(Selector('#venue-cinema-location option').withAttribute('value',f.location))
    .typeText('#venue-cinema-name',cinema).typeText('#venue-cinema-address','Lab01 address')
    .typeText('#venue-opens','30').typeText('#venue-closes','15');
  await fits(t,['#venue-cinema-location','#venue-cinema-name','#venue-cinema-address','#venue-opens','#venue-closes']);
  await t.click(Selector('#cinema-form button').withExactText('Add Cinema'));
  await t.click('#venue-hall-cinema').click(Selector('#venue-hall-cinema option').withText(cinema))
    .typeText('#venue-hall-name',hall).click('#venue-hall-layout')
    .click(Selector('#venue-hall-layout option').withText('G5 template '+f.run));
  await fits(t,['#venue-hall-cinema','#venue-hall-name','#venue-hall-layout']);
  await t.click(Selector('#hall-form button').withExactText('Add Hall'));await reload();
  await t.expect(Selector('li').withText(hall).innerText).contains('6 seats');
  const [row]=query(`select c.location_id,c.check_in_opens_before_minutes opens,c.check_in_closes_after_minutes closes,
    (select count(*)::int from movie_app.seats s where s.hall_id=h.id) seats
    from movie_app.halls h join movie_app.cinemas c on c.id=h.cinema_id where h.name=${literal(hall)}`);
  await t.expect(row).eql({location_id:f.location,opens:30,closes:15,seats:6});
};
tests['TC-3.5-01']=async(t,f)=>{
  await login(t,f.adminEmail,password,'/admin/showtimes');
  for(const [field,id] of [['movie',f.movie],['location',f.location],['cinema',f.cinema],['hall',f.hall]])
    await t.click('#showtime-'+field).click(Selector('#showtime-'+field+' option').withAttribute('value',id));
  await t.typeText('#showtime-filter-date','2038-02-01').typeText('#showtime-start','2038-02-01T19:00',{replace:true})
    .typeText('#showtime-price','100000');
  await fits(t,['#showtime-movie','#showtime-location','#showtime-cinema','#showtime-hall','#showtime-start','#showtime-price']);
  await t.click(Selector('#showtime-form button[type="submit"]')).expect(Selector('[role="status"]').innerText).contains('saved');
  await reload();await t.typeText('#showtime-filter-date','2038-02-01',{replace:true});
  const [row]=query(`select id,movie_id,hall_id,starts_at from movie_app.showtimes where movie_id=${literal(f.movie)} and starts_at='2038-02-01T12:00:00Z'`);
  await t.expect(row.movie_id).eql(f.movie).expect(row.hall_id).eql(f.hall)
    .expect(Selector('tr').withAttribute('data-showtime-id',row.id).exists).ok();
};

function secondVenue(f){
  sql(`do $$ declare l uuid;c uuid;h uuid;v_layout uuid;s uuid;begin
    select seat_layout_id into v_layout from movie_app.halls where id=${literal(f.hall)};
    insert into movie_app.locations(name,code) values('Lab01 Other ${f.run}','other-${f.run}') returning id into l;
    insert into movie_app.cinemas(location_id,name,address,check_in_opens_before_minutes,check_in_closes_after_minutes)
      values(l,'Lab01 Other Cinema','Fixture',30,15) returning id into c;
    insert into movie_app.halls(cinema_id,seat_layout_id,name) values(c,v_layout,'Lab01 Other Hall') returning id into h;
    insert into movie_app.seats(hall_id,seat_layout_id,seat_layout_position_id,seat_code)
      select h,v_layout,id,seat_code from movie_app.seat_layout_positions where seat_layout_id=v_layout;
    insert into movie_app.showtimes(movie_id,hall_id,starts_at,base_price,status)
      values(${literal(f.movie)},h,'2038-01-02T12:00:00Z',100000,'PUBLISHED') returning id into s;
    insert into movie_app.showtime_seats(showtime_id,hall_id,seat_id) select s,h,id from movie_app.seats where hall_id=h;
  end $$;`);
  return query(`select s.id showtime,h.id hall,c.id cinema,l.id location from movie_app.showtimes s
    join movie_app.halls h on h.id=s.hall_id join movie_app.cinemas c on c.id=h.cinema_id
    join movie_app.locations l on l.id=c.location_id where l.code=${literal('other-'+f.run)}`)[0];
}
const seat=code=>Selector('.seat-selection-seat').withExactText(code);
const continueHold=button('Hold seats and continue to payment');
tests['TC-3.6-01']=async(t,f)=>{
  const other=secondVenue(f);
  await t.navigateTo(base+'/movie-showtime?movie='+f.slug+'&on=2038-01-02&locationId='+f.location+'&cinemaId='+f.cinema);
  await t.expect(Selector('[data-public-showtime-id]').count).eql(1)
    .expect(Selector('[data-public-showtime-id]').getAttribute('data-public-showtime-id')).eql(f.showtimes[0]);
  await t.click(Selector('.location-button')).click(Selector('.location-menu button').withExactText('Lab01 Other '+f.run));
  await t.expect(Selector('[data-public-showtime-id]').count).eql(1)
    .expect(Selector('[data-public-showtime-id]').getAttribute('data-public-showtime-id')).eql(other.showtime)
    .expect(Selector('select[aria-label="Showtime Cinema"] option').withAttribute('value',f.cinema).exists).notOk();
};
tests['TC-3.6-04']=async(t,f)=>{
  await login(t,f.customerEmail);await buy(t,f,1);await logout(t);
  const a=await session(f.customerEmail);const held=await a.request('bookings/holds','POST',
    {showtimeId:f.showtimes[0],seatIds:[f.seats.E2]},randomUUID());await t.expect(held.status).eql(200);
  await login(t,f.otherEmail,password,'/seat-selection?showtime='+f.showtimes[0]);
  for(const width of [1440,375]){
    await t.resizeWindow(width,900).expect(seat('E1').hasAttribute('disabled')).ok()
      .expect(seat('E2').hasAttribute('disabled')).ok().expect(seat('E3').hasAttribute('disabled')).notOk();
    for(const name of ['E1','E2','E3'])await t.scrollIntoView(seat(name)).expect(seat(name).visible).ok();
    await t.click(seat('E1')).click(seat('E2')).expect(Selector('.seat-selection-seat.selected').count).eql(0);
  }
  const map=await request('showtimes/'+f.showtimes[0]+'/seats');
  await t.expect(map.body.screening.hallId).eql(f.hall)
    .expect(map.body.seats.find(s=>s.code==='E1').state).eql('BOOKED')
    .expect(map.body.seats.find(s=>s.code==='E2').state).eql('HELD');
};
tests['TC-3.6-06']=async(t,f)=>{
  const a=await session(f.customerEmail),b=await session(f.otherEmail);
  await t.expect((await a.request('showtimes/'+f.showtimes[0]+'/seats')).status).eql(200)
    .expect((await b.request('showtimes/'+f.showtimes[0]+'/seats')).status).eql(200);
  const payload={showtimeId:f.showtimes[0],seatIds:[f.seats.E5]};
  const results=await Promise.all([a.request('bookings/holds','POST',payload,randomUUID()),b.request('bookings/holds','POST',payload,randomUUID())]);
  await t.expect(results.map(r=>r.status).sort()).eql([200,409]);
  const rows=query(`select state,booking_id from movie_app.showtime_seats where showtime_id=${literal(f.showtimes[0])} and seat_id=${literal(f.seats.E5)}`);
  await t.expect(rows[0].state).eql('HELD').expect(rows[0].booking_id).eql(results.find(r=>r.status===200).body.hold.id);
};
tests['TC-3.6-07']=async(t,f)=>{
  const a=await session(f.customerEmail);await a.request('bookings/holds','POST',{showtimeId:f.showtimes[0],seatIds:[f.seats.E5]},randomUUID());
  await login(t,f.otherEmail);const response=await request('bookings/holds','POST',
    {showtimeId:f.showtimes[0],seatIds:[f.seats.E5,f.seats.E6]},randomUUID());
  await t.expect(response.status).eql(409);
  const rows=query(`select s.seat_code,ss.state,b.customer_id from movie_app.showtime_seats ss join movie_app.seats s on s.id=ss.seat_id
    left join movie_app.bookings b on b.id=ss.booking_id where ss.showtime_id=${literal(f.showtimes[0])} and s.seat_code in ('E5','E6') order by s.seat_code`);
  await t.expect(rows).eql([{seat_code:'E5',state:'HELD',customer_id:f.customer},{seat_code:'E6',state:'AVAILABLE',customer_id:null}]);
};
tests['TC-3.6-08']=async(t,f)=>{
  await login(t,f.customerEmail);
  const window=await t.openWindow(base+'/seat-selection?showtime='+f.showtimes[0]);
  await t.click(seat('E5')).click(continueHold).expect(Selector('[role="timer"]').exists).ok();
  const id=await ClientFunction(()=>new URLSearchParams(location.search).get('booking'))();
  const before=query('select hold_expires_at from movie_app.bookings where id='+literal(id))[0];
  await t.closeWindow(window);
  await t.expect(query('select hold_expires_at from movie_app.bookings where id='+literal(id))[0]).eql(before);
  // Shift only this disposable historical fixture, as in native G5 tests; do not change production clocks.
  sql(`begin;alter table movie_app.bookings disable trigger guard_booking_changes;
    update movie_app.bookings set hold_started_at=hold_started_at-interval '1 day',hold_expires_at=hold_expires_at-interval '1 day' where id=${literal(id)};
    update movie_app.showtime_seats set hold_expires_at=hold_expires_at-interval '1 day' where booking_id=${literal(id)};
    set constraints all immediate;alter table movie_app.bookings enable trigger guard_booking_changes;commit;`);
  await waitFor(()=>query('select status from movie_app.bookings where id='+literal(id))[0].status==='EXPIRED');
  await t.expect(query(`select state,booking_id from movie_app.showtime_seats where showtime_id=${literal(f.showtimes[0])} and seat_id=${literal(f.seats.E5)}`))
    .eql([{state:'AVAILABLE',booking_id:null}]);
};
tests['TC-3.12-04']=async(t,f)=>{
  const buyer=await session(f.customerEmail),admin=await session(f.adminEmail);
  const old=await buyer.request('bookings/holds','POST',{showtimeId:f.showtimes[0],seatIds:[f.seats.E1]},randomUUID());
  const oldShow=query('select captured_movie_gap,settings_version_id from movie_app.showtimes where id='+literal(f.showtimes[0]));
  const settings=await admin.request('admin/settings');
  const changed=await admin.request('admin/settings','PUT',{expectedVersion:settings.body.version,maxSeats:10,holdMinutes:5,bufferMinutes:7,refundMinutes:180});
  await t.expect(changed.status).eql(200,JSON.stringify(changed.body));
  await t.expect((await buyer.request('bookings/'+old.body.hold.id)).body.hold).eql(old.body.hold)
    .expect(query('select captured_movie_gap,settings_version_id from movie_app.showtimes where id='+literal(f.showtimes[0]))).eql(oldShow);
  const created=await admin.request('admin/showtimes','POST',{movieId:f.movie,locationId:f.location,cinemaId:f.cinema,hallId:f.hall,startsAt:'2038-03-01T19:00:00+07:00',basePrice:100000,status:'PUBLISHED'});
  await t.expect(created.status).within(200,201,JSON.stringify(created.body));
  const id=created.body.id;
  const next=await buyer.request('bookings/holds','POST',{showtimeId:id,seatIds:[f.seats.E1]},randomUUID());
  await t.expect(next.status).eql(200).expect(next.body.hold.holdMinutes).eql(5)
    .expect(query('select captured_movie_gap from movie_app.showtimes where id='+literal(id))[0].captured_movie_gap).eql(7);
};

async function waitFor(check,timeout=20000){
  const end=Date.now()+timeout;
  while(Date.now()<end){if(await check())return;await new Promise(resolve=>setTimeout(resolve,100));}
  throw new Error('Timed out waiting for fixture/worker state transition');
}
async function pending(t,f){
  await login(t,f.customerEmail);
  const hold=await request('bookings/holds','POST',{showtimeId:f.showtimes[0],seatIds:[f.seats.E1,f.seats.E2]},randomUUID());
  await t.expect(hold.status).eql(200);
  const id=hold.body.hold.id;
  const attempt=await request('bookings/'+id+'/payment-attempts','POST',{method:'FAKE',concessionsRevision:0},randomUUID());
  await t.expect(attempt.status).eql(200);return {id,attempt:attempt.body};
}
function paymentState(id){return query(`select b.status,
  (select count(*)::int from movie_app.showtime_seats where booking_id=b.id and state='BOOKED') booked,
  (select count(*)::int from movie_app.tickets where booking_id=b.id) tickets,
  (select count(*)::int from movie_app.financial_events where booking_id=b.id and kind='COLLECTION') collections
  from movie_app.bookings b where b.id=${literal(id)}`)[0];}
async function webhook(t,attempt,authorized=true){
  return t.request({url:'http://127.0.0.1:18080/api/v1/payments/webhooks/fake',method:'POST',
    headers:authorized?{Authorization:'Bearer g6-browser-fixture'}:{},body:{attemptId:attempt.id,success:true}});
}
tests['TC-3.7-05']=async(t,f)=>{
  const p=await pending(t,f),before=paymentState(p.id);
  await provider(t,'/orders/'+p.attempt.id+'/outcome',{status:'SUCCESS'});
  const result=await webhook(t,p.attempt,false);
  await t.expect(result.status).eql(401).expect(paymentState(p.id)).eql(before)
    .expect(before).eql({status:'HELD',booked:0,tickets:0,collections:0});
};
tests['TC-3.7-06']=async(t,f)=>{
  const p=await pending(t,f),before=paymentState(p.id);
  await provider(t,'/orders/'+p.attempt.id+'/outcome',{status:'SUCCESS'});
  await provider(t,'/orders/'+p.attempt.id+'/evidence',{amount:1});
  await webhook(t,p.attempt);
  await t.expect(paymentState(p.id)).eql(before)
    .expect(query('select count(*)::int n from movie_app.payment_events where payment_attempt_id='+literal(p.attempt.id)+" and verification_status='REJECTED'")[0].n).gte(1);
};
tests['TC-3.7-07']=async(t,f)=>{
  const p=await pending(t,f);await provider(t,'/orders/'+p.attempt.id+'/outcome',{status:'SUCCESS'});
  await t.expect((await webhook(t,p.attempt)).status).eql(200);
  const ticket=query('select id,qr_token_hash from movie_app.tickets where booking_id='+literal(p.id));
  await t.expect((await webhook(t,p.attempt)).status).eql(200)
    .expect(paymentState(p.id)).eql({status:'CONFIRMED',booked:2,tickets:1,collections:1})
    .expect(query('select id,qr_token_hash from movie_app.tickets where booking_id='+literal(p.id))).eql(ticket);
  await t.expect((await request('tickets/mine')).body.tickets.find(x=>x.bookingId===p.id).qrToken).ok();
};
function ageHold(id){
  sql(`begin;alter table movie_app.bookings disable trigger guard_booking_changes;
    update movie_app.bookings set hold_started_at=hold_started_at-interval '1 day',hold_expires_at=hold_expires_at-interval '1 day' where id=${literal(id)};
    update movie_app.showtime_seats set hold_expires_at=hold_expires_at-interval '1 day' where booking_id=${literal(id)};
    set constraints all immediate;alter table movie_app.bookings enable trigger guard_booking_changes;commit;`);
}
tests['TC-3.7-09']=async(t,f)=>{
  const p=await pending(t,f);await provider(t,'/orders/'+p.attempt.id+'/outcome',{status:'FAILED'});
  await request('bookings/'+p.id+'/payment-attempts/refresh','POST',{});ageHold(p.id);
  await waitFor(()=>paymentState(p.id).status==='EXPIRED');
  const other=await session(f.otherEmail);await other.request('bookings/holds','POST',{showtimeId:f.showtimes[0],seatIds:[f.seats.E1]},randomUUID());
  await provider(t,'/fixture/refund-status',{status:'UNKNOWN'});
  try{
    await provider(t,'/orders/'+p.attempt.id+'/outcome',{status:'SUCCESS'});await webhook(t,p.attempt);
    const state=await request('bookings/'+p.id);const attempt=await request('bookings/'+p.id+'/payment-attempts/latest');
    await t.expect(state.status).eql(200).expect(attempt.status).eql(200)
      .expect(state.body.hold.status).eql('REVERSAL_PENDING')
      .expect(query(`select count(*)::int n from movie_app.financial_events where booking_id=${literal(p.id)} and kind='REFUND'`)[0].n).eql(0);
    await t.navigateTo(base+'/ticket-checkout?booking='+p.id).expect(Selector('main').innerText).notContains('Refund completed');
  }finally{await provider(t,'/fixture/refund-status',{status:'SUCCESS'});}
};

tests['TC-3.8-01']=async(t,f)=>{
  await login(t,f.customerEmail);const p=await buy(t,f);const before=purchaseSnapshot(f.customer);
  const window=await t.openWindow(base+'/account');await t.click(button('Sign out'));await t.closeWindow(window);
  await login(t,f.customerEmail);await t.resizeWindow(375,900);
  const card=Selector('.account-ticket').withText(p.id);
  await t.expect(card.exists).ok().expect(card.innerText).contains('G5 film')
    .expect(card.innerText).contains('E1').expect(card.innerText).contains('E2')
    .expect(card.find('.ticket-qr svg').visible).ok().expect(purchaseSnapshot(f.customer)).eql(before);
  await t.expect(card.find('.ticket-qr svg').getBoundingClientRectProperty('right')).lte(375);
};
tests['TC-3.8-02']=async(t,f)=>{
  await login(t,f.customerEmail);const p=await buy(t,f);await logout(t);await login(t,f.otherEmail);
  await t.navigateTo(base+'/account?ticket='+p.ticket.id).expect(Selector('.account-ticket').withText(p.id).exists).notOk();
  const detail=await request('tickets/'+p.ticket.id),mine=await request('tickets/mine');
  await t.expect(detail.status).within(400,404).expect(JSON.stringify(detail.body)).notContains(p.ticket.qrToken)
    .expect(mine.body.tickets.some(x=>x.bookingId===p.id)).notOk();
};
tests['TC-3.8-03']=async(t,f)=>{
  // Capture a real upcoming purchase, then wait until its start; no historical purchase is rewritten.
  sql(`update movie_app.showtimes set status='REMOVED' where movie_id=${literal(f.movie)} and id<>${literal(f.showtimes[0])};
    update movie_app.showtimes set starts_at=clock_timestamp()+interval '30 seconds',ends_at=clock_timestamp()+interval '150 minutes' where id=${literal(f.showtimes[0])};`);
  await login(t,f.customerEmail);const p=await buy(t,f);const before=purchaseSnapshot(f.customer);
  await waitFor(()=>query('select starts_at<=clock_timestamp() passed from movie_app.showtimes where id='+literal(f.showtimes[0]))[0].passed,40000);
  await logout(t);await login(t,f.adminEmail,password,'/admin/movies');
  await t.typeText(Selector('input[aria-label="Search movies"]'),f.slug).click(button('Search'))
    .click(Selector('#movies-panel tr').withText(f.slug).find('button').withExactText('Archive'));
  await t.expect(query('select status from movie_app.movies where id='+literal(f.movie))[0].status).eql('ARCHIVED');
  await logout(t);await login(t,f.customerEmail);
  await t.expect(Selector('.account-ticket').withText(p.id).innerText).contains('G5 film').expect(purchaseSnapshot(f.customer)).eql(before);
};

tests['TC-3.9-01']=async(t,f)=>{
  sql(`update movie_app.cinemas set check_in_opens_before_minutes=ceil(extract(epoch from
    ('2038-01-02T12:00:00Z'::timestamptz-clock_timestamp()))/60)+5 where id=${literal(f.cinema)}`);
  await login(t,f.customerEmail);const p=await buy(t,f,5);await logout(t);
  await login(t,f.staffEmail,password,'/staff/checkin?showtime='+f.showtimes[0]);
  await fits(t,['#staff-qr','button[type="submit"]']);
  await t.typeText('#staff-qr',p.ticket.qrToken).pressKey('enter').expect(Selector('#staff-count').getAttribute('max')).eql('5');
  await t.expect(query('select admitted_count from movie_app.tickets where booking_id='+literal(p.id))[0].admitted_count).eql(0)
    .expect(query(`select count(*)::int n from movie_app.ticket_validation_logs where ticket_id=${literal(p.ticket.id)} and result='ACCEPTED'`)[0].n).eql(0);
};

function openCounterWindow(f){
  sql(`update movie_app.cinemas set check_in_opens_before_minutes=ceil(extract(epoch from
    ('2038-01-02T12:00:00Z'::timestamptz-clock_timestamp()))/60)+5 where id=${literal(f.cinema)}`);
}
async function cashSale(t,f){
  openCounterWindow(f);await login(t,f.staffEmail,password,'/staff/create-booking');
  await t.click('#counter-showtime').click(Selector('#counter-showtime option').withAttribute('value',f.showtimes[0]))
    .click(button('E1')).click(button('E2')).typeText('#counter-buyer','Lab01 Walk-in').typeText('#counter-contact','walk-in@example.test')
    .click(button('Hold selected seats')).click(Selector('input[type="checkbox"]')).click(button('Confirm cash payment'))
    .expect(Selector('article[aria-label="Counter Ticket"]').exists).ok();
  return ClientFunction(()=>new URLSearchParams(location.search).get('booking'))();
}
function counterState(id){return query(`select b.status,b.customer_id,t.id ticket,t.qr_token_hash,t.admitted_count,
  (select count(*)::int from movie_app.financial_events f where f.booking_id=b.id and kind='COLLECTION') collections,
  (select count(*)::int from movie_app.tickets tt where tt.booking_id=b.id) tickets,
  (select count(*)::int from movie_app.showtime_seats s where s.booking_id=b.id and s.state='BOOKED') booked,
  (select count(*)::int from movie_app.ticket_validation_logs l where l.ticket_id=t.id and result='ACCEPTED') admissions
  from movie_app.bookings b join movie_app.tickets t on t.booking_id=b.id where b.id=${literal(id)}`)[0];}
tests['TC-3.10-01']=async(t,f)=>{
  const other=secondVenue(f);openCounterWindow(f);
  await login(t,f.staffEmail,password,'/staff/create-booking');
  await t.expect(Selector('#counter-showtime option').withAttribute('value',f.showtimes[0]).exists).ok()
    .expect(Selector('#counter-showtime option').withAttribute('value',other.showtime).exists).notOk();
  await t.click('#counter-showtime').click(Selector('#counter-showtime option').withAttribute('value',f.showtimes[0]));
  const before=query('select id from movie_app.bookings where created_by_staff_id='+literal(f.staff));
  const otherSeat=query('select id from movie_app.seats where hall_id='+literal(other.hall)+' limit 1')[0].id;
  const denied=await request('staff/bookings','POST',{showtimeId:other.showtime,seatIds:[otherSeat],buyer:{name:'Forbidden',contact:'test@example.test'},method:'CASH'},randomUUID());
  await t.expect([403,404].includes(denied.status)).ok(JSON.stringify(denied))
    .expect(query('select id from movie_app.bookings where created_by_staff_id='+literal(f.staff))).eql(before);
};
tests['TC-3.10-02']=async(t,f)=>{
  const users=query('select count(*)::int n from movie_app.users')[0].n;
  const id=await cashSale(t,f),state=counterState(id);
  await t.expect(state.status).eql('CONFIRMED').expect(state.customer_id).eql(null).expect(state.booked).eql(2)
    .expect(state.tickets).eql(1).expect(state.collections).eql(1).expect(state.admitted_count).eql(0)
    .expect(query('select count(*)::int n from movie_app.users')[0].n).eql(users);
};
tests['TC-3.10-04']=async(t,f)=>{
  const id=await cashSale(t,f),before=counterState(id);
  await ClientFunction(()=>{window.print=()=>{throw new Error('Lab01 simulated printer failure');};})();
  await t.click(button('Print ticket')).expect(Selector('[role="alert"]').innerText).contains('simulated printer failure');
  await t.expect(counterState(id)).eql(before);
  await ClientFunction(()=>{window.lab01Prints=0;window.print=()=>{window.lab01Prints++;};})();
  await t.click(button('Reload Booking')).expect(button('Print ticket').exists).ok();
  await t.click(button('Print ticket')).expect(ClientFunction(()=>window.lab01Prints)()).eql(1)
    .expect(counterState(id)).eql(before);
};
async function refundRequest(t,f){
  await login(t,f.customerEmail);const p=await buy(t,f);
  await t.navigateTo(base+'/account').click(Selector('.account-ticket').withText(p.id).find('button').withExactText('Request a refund'))
    .click(Selector('dialog label').withText('E1')).typeText('#refund-reason','Lab01 refund reason').click(button('Submit request'))
    .expect(Selector('[role="status"]').withText('submitted for review').exists).ok();
  return p;
}
tests['TC-3.11-01']=async(t,f)=>{
  const p=await refundRequest(t,f);await reload();
  await t.click(Selector('summary').withExactText('Refund requests'));
  await t.expect(Selector('main').innerText).contains('Pending review');
  const [r]=query('select status from movie_app.refund_requests where booking_id='+literal(p.id));
  await t.expect(r.status).eql('PENDING_REVIEW').expect(paymentState(p.id)).eql({status:'CONFIRMED',booked:2,tickets:1,collections:1})
    .expect(query(`select count(*)::int n from movie_app.financial_events where booking_id=${literal(p.id)} and kind='REFUND'`)[0].n).eql(0);
};
tests['TC-3.11-02']=async(t,f)=>{
  await login(t,f.customerEmail);const p=await buy(t,f),before=purchaseSnapshot(f.customer);await logout(t);await login(t,f.otherEmail);
  await t.navigateTo(base+'/ticket-checkout?booking='+p.id).expect(Selector('.account-ticket').withText(p.id).exists).notOk();
  const denied=await request('bookings/'+p.id+'/refund-requests','POST',{seatIds:[f.seats.E1],reason:'Forbidden'},randomUUID());
  await t.expect([403,404].includes(denied.status)).ok().expect(purchaseSnapshot(f.customer)).eql(before)
    .expect(query('select id from movie_app.refund_requests where booking_id='+literal(p.id)).length).eql(0);
};
tests['TC-3.11-07']=async(t,f)=>{
  const p=await refundRequest(t,f);await logout(t);await login(t,f.adminEmail,password,'/admin/refunds');
  const review=Selector('article[aria-label="Customer refund request"]').withText(p.id);
  await t.typeText(review.find('textarea'),'Lab01 rejected reason').click(review.find('button').withExactText('Reject request'))
    .expect(review.innerText).contains('Rejected').expect(review.innerText).contains('Lab01 rejected reason');
  await logout(t);await login(t,f.customerEmail);
  const [rights]=query('select rights_status,blocked_count from movie_app.ticket_admission_rights where booking_id='+literal(p.id));
  await t.expect(rights.blocked_count).eql(0).expect(rights.rights_status).eql('VALID')
    .expect(paymentState(p.id)).eql({status:'CONFIRMED',booked:2,tickets:1,collections:1})
    .expect(query(`select count(*)::int n from movie_app.financial_events where booking_id=${literal(p.id)} and kind='REFUND'`)[0].n).eql(0);
};

async function reportSources(t,f){
  const buyer=await session(f.customerEmail);
  for(const [index,environment,verified] of [[0,'LIVE',true],[1,'TEST',true],[2,'LIVE',false]]){
    const hold=await buyer.request('bookings/holds','POST',{showtimeId:f.showtimes[index],seatIds:[f.seats.E1]},randomUUID());
    await t.expect(hold.status).eql(200);
    const id=hold.body.hold.id;
    sql(`do $$ declare p uuid; e uuid;begin
      insert into movie_app.payment_attempts(booking_id,provider,provider_environment,payment_method,provider_reference,
        amount,currency,provider_amount,provider_currency,exchange_rate,status,is_active)
      select id,'SEPAY',${literal(environment)},'BANK_TRANSFER',gen_random_uuid()::text,total_amount,'VND',total_amount,'VND',1,
        ${literal(verified?'SUCCESS':'PENDING')},false from movie_app.bookings where id=${literal(id)} returning id into p;
      ${verified?`insert into movie_app.payment_events(payment_attempt_id,event_type,reported_status,verification_status,reported_reference,
        reported_amount,reported_currency,provider_occurred_at,processed_at)
        select id,'CALLBACK','SUCCESS','VERIFIED',provider_reference,amount,currency,'2026-01-15T05:00:00Z',clock_timestamp()
        from movie_app.payment_attempts where id=p returning id into e;
        insert into movie_app.financial_events(booking_id,cinema_id,kind,payment_attempt_id,payment_event_id,amount_vnd,payment_method,environment,occurred_at,verified_at)
        select booking_id,${literal(f.cinema)},'COLLECTION',id,e,amount,'BANK_TRANSFER',provider_environment,'2026-01-15T05:00:00Z',clock_timestamp()
        from movie_app.payment_attempts where id=p;`:''}
    end $$;`);
  }
}
async function runRevenue(t,f){
  await login(t,f.adminEmail,password,'/admin');
  await t.click(Selector('a[href="/admin/reports"]').withExactText('Reports'));
  await fits(t,['input[name="from"]','input[name="through"]','select[name="cinemaId"]','select[name="method"]']);
  await t.typeText('input[name="from"]','2026-01-15',{replace:true}).typeText('input[name="through"]','2026-01-15',{replace:true})
    .click('select[name="cinemaId"]').click(Selector('select[name="cinemaId"] option').withAttribute('value',f.cinema))
    .click(button('Run report')).expect(Selector('[aria-label="Revenue source details"]').exists).ok();
  return request('admin/reports/revenue?from=2026-01-15&through=2026-01-15&cinemaId='+f.cinema+'&method=ALL');
}
tests['TC-3.13-01']=async(t,f)=>{
  await reportSources(t,f);const result=await runRevenue(t,f);
  await t.expect(result.body.report.gross).eql(100000).expect(result.body.report.lines.length).eql(1)
    .expect(Selector('dt').withExactText('Collected').sibling('dd').innerText).match(/100[.,]000/);
};
tests['TC-3.13-02']=async(t,f)=>{
  await reportSources(t,f);const result=await runRevenue(t,f);
  await t.expect(result.body.report.gross).eql(100000).expect(result.body.report.lines.length).eql(1)
    .expect(Selector('[aria-label="Revenue source details"] tbody tr').count).eql(1)
    .expect(Selector('main').innerText).notContains('includes test payments');
  await t.expect(query(`select p.provider_environment,p.status from movie_app.payment_attempts p join movie_app.bookings b on b.id=p.booking_id where b.customer_id=${literal(f.customer)}`).length).eql(3);
};
const inputs={B:1000,D:200,E:100,G1:100,G2:100,G3:100,G4:0};
async function prepareProfit(t,f){
  const admin=await session(f.adminEmail);
  for(const [component,amountVnd] of Object.entries(inputs)){
    const r=await admin.request('admin/reports/profit/inputs?cinemaId='+f.cinema,'PUT',
      {sourceKey:'lab01-'+component,expectedRevision:0,component,amountVnd,occurredOn:'2026-01-15',reference:'Lab01 fixture '+component});
    await t.expect(r.status).eql(200,JSON.stringify(r.body));
  }
}
async function runProfit(t,f){
  await login(t,f.adminEmail,password,'/admin');
  await t.click(Selector('a[href="/admin/reports"]').withExactText('Reports'));
  await t.click(button('Profit'))
    .click(Selector('select[name="cinemaId"]')).click(Selector('select[name="cinemaId"] option').withAttribute('value',f.cinema))
    .typeText('input[name="month"]','2026-01',{replace:true}).click(button('Run profit report'))
    .expect(Selector('h3').withText('G5 Cinema').exists).ok();
}
tests['TC-3.13-03']=async(t,f)=>{
  await prepareProfit(t,f);await runProfit(t,f);
  const source=Selector('li').withText('lab01-D');await t.click(source.find('button').withExactText('Revise'))
    .selectText('input[name="amountVnd"]').typeText('input[name="amountVnd"]','250')
    .selectText('input[name="reference"]').typeText('input[name="reference"]','Lab01 revised documented cost')
    .click(button('Save input')).expect(Selector('[role="status"]').withText('Input saved.').exists).ok();
  const r=await request('admin/reports/profit?cinemaId='+f.cinema+'&month=2026-01');
  await t.expect(r.body.report.totals.I).eql(350).expect(Selector('main').innerText).contains('Lab01 revised documented cost');
};
tests['TC-3.13-04']=async(t,f)=>{
  await prepareProfit(t,f);await runProfit(t,f);await t.click(button('Close month')).click(button('Confirm close'))
    .expect(Selector('main').innerText).contains('Closed month');
  const before=query(`select * from movie_app.report_snapshots where cinema_id=${literal(f.cinema)} and report_kind='BM23'`);
  const source=Selector('li').withText('lab01-D');await t.click(source.find('button').withExactText('Revise'))
    .selectText('input[name="amountVnd"]').typeText('input[name="amountVnd"]','250')
    .selectText('input[name="reference"]').typeText('input[name="reference"]','Lab01 late correction')
    .click(button('Save input')).expect(Selector('[role="status"]').withText('Input saved.').exists).ok();
  await t.expect(query(`select * from movie_app.report_snapshots where cinema_id=${literal(f.cinema)} and report_kind='BM23'`)).eql(before);
  const adjustment=query(`select effective_on,amount_vnd,adjustment_reason from movie_app.report_allocations where cinema_id=${literal(f.cinema)} and adjustment_reason is not null`);
  await t.expect(adjustment.length).eql(1).expect(adjustment[0].effective_on).eql('2026-02-01');
  const r=await request('admin/reports/profit?cinemaId='+f.cinema+'&month=2026-01');await t.expect(r.body.report.totals.I).eql(400);
};

fixture('Lab01 complete procedures — real backend and isolated database').page(base+'/login')
  .beforeEach(async t=>{t.ctx.f=seed();await t.resizeWindow(1440,900);});
for(const [id,execute] of Object.entries(tests))test(id,async t=>execute(t,t.ctx.f));
