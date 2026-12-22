const CDP = require('chrome-remote-interface');
const fs = require('fs');
const path = require('path');
// Capture frontend illustrations only. The mocked responses do not verify backend behavior.
const out = path.resolve(__dirname,'../artifacts/gui-shots');
fs.mkdirSync(out,{recursive:true});
const base=(process.env.GUI_FRONTEND_URL || 'http://127.0.0.1:5173').replace(/\/$/,'');
const port=Number(process.env.GUI_CDP_PORT || 9223);
const clock=new Date();
const when=minutes=>new Date(clock.getTime()+minutes*60000).toISOString();
const now=clock.toISOString();
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(clock);
const firstOfMonth=today.slice(0,7)+'-01';
const movie={id:'11111111-1111-1111-1111-111111111111',slug:'public-film',title:'Public Film',genres:['Drama'],durationMinutes:120,ageRating:'P',posterUrl:'/images/chronicles-of-dust.png',description:'A film available in the sample catalog.',releaseDate:today,status:'ACTIVE',createdAt:now};
const cinema={id:'22222222-2222-2222-2222-222222222222',name:'Sample Cinema',locationId:'33333333-3333-3333-3333-333333333333',address:'Ho Chi Minh City',opensBeforeMinutes:30,closesAfterMinutes:15};
const screening={id:'44444444-4444-4444-4444-444444444444',movieId:movie.id,movieTitle:movie.title,locationId:cinema.locationId,locationName:'Ho Chi Minh City',cinemaId:cinema.id,cinemaName:cinema.name,hallId:'55555555-5555-5555-5555-555555555555',hallName:'Hall 1',startsAt:when(20),endsAt:when(140),basePrice:'125000',currency:'VND',availability:{total:100,available:90,held:4,booked:6,status:'AVAILABLE'}};
const user=(role)=>({id:'aaaaaaaa-0000-0000-0000-000000000000',email:'sample@example.test',fullName:role==='ADMIN'?'Sample Admin':role==='CINEMA_STAFF'?'Sample Staff':'Sample Customer',role});
const overview={generatedAt:now,from:new Date(clock.getTime()-29*86400000).toISOString().slice(0,10),through:today,users:12,activeMovies:1,current:{bookings:3,revenue:375000},previous:{bookings:2,revenue:250000},revenue:[],previousRevenue:[],recentBookings:[],topMovies:[],genres:[]};
const settings={version:1,maxSeats:10,holdMinutes:10,bufferMinutes:15,refundMinutes:180,changedAt:now,changedBy:'Sample Admin'};
const seats=Array.from('ABCDEFGH').flatMap((row,ri)=>Array.from({length:10},(_,i)=>({id:`${row}${i+1}`,code:`${row}${i+1}`,row,column:i+1,state:ri===3&&i===3?'BOOKED':'AVAILABLE'})));
const hold={id:'66666666-6666-6666-6666-666666666666',showtimeId:screening.id,status:'HELD',deadline:when(10),total:'125000',currency:'VND',concessions:[],concessionsRevision:0,settingsVersion:1,maxSeats:10,holdMinutes:10,refundMinutes:180,seatIds:['A1']};
let role='';
function response(url){
 const u=new URL(url), p=u.pathname;
 if(p==='/api/v1/identity/me')return role?{status:'AUTHENTICATED',user:user(role)}:{_status:401};
 if(p==='/api/v1/identity/profile')return {...user('CUSTOMER'),phone:'0900000000'};
 if(p==='/api/v1/booking/settings')return {version:1,maxSeats:10};
 if(p==='/api/v1/locations')return [{id:cinema.locationId,name:'Ho Chi Minh City',code:'HCM'}];
 if(p==='/api/v1/genres')return [{name:'Drama',slug:'drama'}];
 if(p==='/api/v1/movies')return {items:[movie],total:1,page:0,size:Number(u.searchParams.get('size')||20)};
 if(p.startsWith('/api/v1/movies/'))return movie;
 if(p==='/api/v1/showtimes')return {items:[screening],total:1,page:0,size:20,serverTime:now};
 if(p===`/api/v1/showtimes/${screening.id}/seats`)return {customerId:user('CUSTOMER').id,screening,seats,holds:[],maxSeats:10,serverTime:now};
 if(p.startsWith('/api/v1/showtimes/'))return {screening,serverTime:now};
 if(p===`/api/v1/bookings/${hold.id}`)return {hold,serverTime:now,summary:{movieId:movie.id,movieTitle:movie.title,cinema:cinema.name,hall:'Hall 1',startsAt:screening.startsAt,seatLabels:['A1'],concessionMenu:[]}};
 if(p===`/api/v1/bookings/${hold.id}/payment-attempts/latest`)return {attempt:null};
 if(p==='/api/v1/payment-methods')return {methods:['FAKE']};
 if(p==='/api/v1/admin/dashboard')return overview;
 if(p==='/api/v1/admin/users')return {items:[],total:0,page:0,size:25};
 if(p==='/api/v1/admin/bookings')return {items:[],total:0,page:0,size:25};
 if(p==='/api/v1/admin/movies')return {items:[movie],total:1,page:0,size:25};
 if(p==='/api/v1/admin/settings')return settings;
 if(p==='/api/v1/admin/venues')return {locations:[{id:cinema.locationId,name:'Ho Chi Minh City',code:'HCM'}],cinemas:[cinema],halls:[],layouts:[]};
 if(p==='/api/v1/admin/showtimes')return {items:[{...screening,status:'PUBLISHED',version:1,settingsVersion:1,capturedBufferMinutes:15,bufferEndsAt:when(155)}],total:1,page:0,size:20};
 if(p==='/api/v1/admin/reports/options')return {firstOpening:firstOfMonth,openingSource:'fixture',today,cinemas:[{id:cinema.id,name:cinema.name}],methods:['ALL','CASH','BANK_TRANSFER']};
 if(p.startsWith('/api/v1/admin/reports/'))return {items:[],total:0,report:{filters:{from:firstOfMonth,through:today,cinemaId:null,method:'ALL'},snapshots:[],gross:0,refunds:0,net:0,paidOrders:0,average:0,lines:[]},id:'report-1',version:1,cutoff:now};
 if(p==='/api/v1/staff/showtimes')return {cinema:cinema.name,serverTime:now,showtimes:[{id:screening.id,movie:movie.title,hall:'Hall 1',startsAt:screening.startsAt,opensAt:when(-10),closesAt:when(155)}]};
 if(p==='/api/v1/staff/bookings')return {items:[],hasMore:false};
 if(p.includes('/counter-seats'))return {showtimeId:screening.id,seats,maxSeats:10,price:'125000',currency:'VND',bankTransferAvailable:true};
 if(p==='/api/v1/tickets/mine')return {serverTime:now,tickets:[{id:'ticket-1',bookingId:hold.id,customerName:'Sample Customer',details:{movie:movie.title,cinema:cinema.name,seats:['A1'],price:125000,currency:'VND'},startsAt:screening.startsAt,checkInOpensAt:when(-10),checkInClosesAt:when(155),seatCount:1,admittedCount:0,refundedCount:0,blockedCount:0,remainingAdmissions:1,status:'VALID',qrToken:'SAMPLE-NONLIVE-QR'}]};
 if(p.includes('refund-requests'))return {items:[],total:0,page:0,size:20};
 if(p==='/api/v1/identity/csrf')return {token:'sample-token'};
 return {_status:404,message:'No screenshot fixture for '+p};
}
const shots=[
 ['P01','/',''],['P02','/movie-list',''],['P03','/movie-showtime?movie=public-film',''],
 ['P04',`/seat-selection?showtime=${screening.id}`,'CUSTOMER'],
 ['P05',`/ticket-checkout?booking=${hold.id}`,'CUSTOMER'],
 ['I01','/login',''],['I02','/register',''],['I03','/forgot-password',''],['I03b','/reset-password#token=sample',''],['I04','/account','CUSTOMER'],
 ['A01','/admin','ADMIN'],['A02','/admin/users','ADMIN'],['A03','/admin/bookings','ADMIN'],['A04','/admin/movies','ADMIN'],['A05','/admin/venues','ADMIN'],['A06','/admin/showtimes','ADMIN'],['A07','/admin/settings','ADMIN'],['A08','/admin/refunds','ADMIN'],['A09','/admin/reports','ADMIN'],
 ['S01','/staff','CINEMA_STAFF'],['S02','/staff/bookings','CINEMA_STAFF'],['S03','/staff/create-booking','CINEMA_STAFF'],['S04',`/staff/checkin?showtime=${screening.id}`,'CINEMA_STAFF'],
 ['E01','/seat-selection',''],['E02','/404',''],['E03','/500','']
];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const target=await CDP.New({port});const client=await CDP({target,port});
 const {Page,Runtime,Emulation,Fetch}=client;
 await Page.enable();await Runtime.enable();
 await Emulation.setDeviceMetricsOverride({width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await Fetch.enable({patterns:[{urlPattern:base+'/api/*'}]});
 Fetch.requestPaused(async e=>{
  try {const v=response(e.request.url),status=v._status||200,body=Buffer.from(JSON.stringify(v)).toString('base64');
   await Fetch.fulfillRequest({requestId:e.requestId,responseCode:status,responseHeaders:[{name:'content-type',value:'application/json'},{name:'access-control-allow-origin',value:'*'}],body});
  }catch(err){
   // Navigation can abort a pending mocked request before Chrome fulfills it.
   if(!String(err.message).includes('Invalid InterceptionId'))console.error('mock',err.message);
   try{await Fetch.continueRequest({requestId:e.requestId});}catch{}
  }
 });
 const selected=process.env.SHOT_IDS?new Set(process.env.SHOT_IDS.split(',')):null;
 for(const [id,route,nextRole] of shots.filter(([id])=>!selected||selected.has(id))){
  role=nextRole;await Page.navigate({url:base+route});await sleep(2200);
  if(id==='P04') {await Runtime.evaluate({expression:'document.querySelector("button.seat-selection-seat.available")?.click()'});await sleep(350);}
  if(id==='S03') {await Runtime.evaluate({expression:'(()=>{let s=document.querySelector("#counter-showtime");if(s&&s.options.length>1){s.value=s.options[1].value;s.dispatchEvent(new Event("change",{bubbles:true}))}})()'});await sleep(900);}
  const ev=await Runtime.evaluate({expression:'({path:location.pathname,title:document.title,text:document.body.innerText.slice(0,160)})',returnByValue:true});
  const snap=await Page.captureScreenshot({format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,id+'.png'),Buffer.from(snap.data,'base64'));
  console.log(id,JSON.stringify(ev.result.value));
 }
 await client.close();
})().catch(e=>{console.error(e);process.exitCode=1});
