const officialTickets=[
  {home:'Grand Bassa',away:'Lofa',date:'DEC 5',time:'6:00 PM',group:'GROUP C · FOOTBALL',venue:'Samuel Kanyon Doe Sports Complex · Paynesville',day:'SAT 5'},
  {home:'River Gee',away:'Gbarpolu',date:'DEC 6',time:'TBA',group:'GROUP A · FOOTBALL',venue:'Zwedru Sports Stadium · Zwedru',day:'SUN 6'},
  {home:'Rivercess',away:'Maryland',date:'DEC 6',time:'TBA',group:'GROUP B · FOOTBALL',venue:'Gbarnga Sports Stadium · Gbarnga',day:'SUN 6'},
  {home:'Grand Gedeh',away:'Nimba',date:'DEC 6',time:'TBA',group:'GROUP A · FOOTBALL',venue:'Zwedru Sports Stadium · Zwedru',day:'SUN 6'}
];
document.querySelector('.demo-banner').innerHTML='<span>DEMO CHECKOUT</span> Official fixtures · Sample prices and inventory · No payment will be processed';
const list=document.querySelector('.events-list');
const existing=[...list.querySelectorAll('.event-card')];
officialTickets.forEach((event,index)=>{
  let card=existing[index];
  if(!card){card=existing[0].cloneNode(true);list.append(card)}
  card.classList.toggle('selected',index===0);card.dataset.home=event.home;card.dataset.away=event.away;card.dataset.time=event.time;card.dataset.date=event.date;card.dataset.venue=event.venue;
  card.querySelector('.event-detail small').textContent=`${event.group} · ${event.day}`;
  card.querySelector('.event-detail b').innerHTML=`${event.home} <i>vs</i> ${event.away}`;
  card.querySelector('.event-detail em').textContent=event.venue;
  const tag=card.querySelector('.event-live');tag.className='event-live upcoming';tag.textContent=event.time==='TBA'?'TIME TBA':event.time;
});
selected=list.querySelector('.event-card.selected');
document.querySelector('.event-date').textContent='SATURDAY · DEC 5';
document.querySelector('.order-date').innerHTML='DEC<br><b>05</b>';
document.querySelector('#summary-match').textContent=`${officialTickets[0].home} vs ${officialTickets[0].away}`;
document.querySelector('#summary-info').textContent=`${officialTickets[0].time} · ${officialTickets[0].venue}`;
document.querySelector('.category-heading>span').textContent='Illustrative demo prices · LRD';
document.querySelectorAll('.category-info em').forEach(label=>label.textContent='Sample inventory only');
document.querySelectorAll('.event-card').forEach(card=>card.addEventListener('click',()=>{selected=card;document.querySelector('#summary-match').textContent=`${card.dataset.home} vs ${card.dataset.away}`;document.querySelector('#summary-info').textContent=`${card.dataset.time} · ${card.dataset.venue}`;document.querySelector('.order-date').innerHTML=`${card.dataset.date.split(' ')[0]}<br><b>${card.dataset.date.split(' ')[1]}</b>`;document.querySelector('.event-date').textContent=card.dataset.date==='DEC 5'?'SATURDAY · DEC 5':'SUNDAY · DEC 6'}));
