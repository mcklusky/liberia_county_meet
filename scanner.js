const tickets={
  'DEMO-1001':{holder:'Sample guest A.',category:'Grandstand',event:'Margibi vs Bong',status:'valid'},
  'DEMO-1002':{holder:'Sample guest B.',category:'County stand',event:'Margibi vs Bong',status:'used'},
  'DEMO-1003':{holder:'Sample guest C.',category:'Youth ticket',event:'Margibi vs Bong',status:'cancelled'},
  'DEMO-2001':{holder:'Sample guest D.',category:'Grandstand',event:'Montserrado vs Nimba',status:'valid'},
  'DEMO-3001':{holder:'Sample guest E.',category:'County stand',event:'Lofa vs Grand Bassa',status:'valid'}
};
const admittedByEvent=new Map();let toastTimer;
function toast(message){const node=document.querySelector('.toast');node.textContent=message;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),2200)}
function eventKey(){return document.querySelector('#event-select').value}
function renderCount(){const count=admittedByEvent.get(eventKey())?.size||0;document.querySelector('#admitted-count').textContent=count;document.querySelector('#gate-meter-fill').style.width=`${Math.min(100,count/250*100)}%`}
function result(title,message,state){const panel=document.querySelector('#scan-result');panel.className=`scan-result ${state}`;panel.querySelector('.result-icon').textContent=state==='valid'?'✓':state==='cancelled'?'!':'×';panel.querySelector('b').textContent=title;panel.querySelector('small').textContent=message}
function addHistory(code,label,accepted){const history=document.querySelector('#scan-history');history.querySelector('.history-empty')?.remove();const row=document.createElement('div');row.className='history-row';const detail=document.createElement('span');const codeEl=document.createElement('b');codeEl.textContent=code;const labelEl=document.createElement('small');labelEl.textContent=`${label} · ${new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}`;detail.append(codeEl,labelEl);const status=document.createElement('span');status.className=`history-status ${accepted?'accepted':'rejected'}`;status.textContent=accepted?'ADMITTED':'DECLINED';row.append(detail,status);history.prepend(row)}
function checkTicket(raw){const code=raw.trim().toUpperCase();const ticket=tickets[code];if(!ticket){result('Unknown ticket','No matching pass found. Check the code and try again.','invalid');addHistory(code||'EMPTY','Unknown pass',false);return}
  if(ticket.event!==eventKey()){result('Wrong event',`This pass is for ${ticket.event}. Select the matching event.`,'invalid');addHistory(code,'Wrong event',false);return}
  if(ticket.status==='cancelled'){result('Cancelled ticket','This pass was cancelled and cannot be admitted.','cancelled');addHistory(code,'Cancelled pass',false);return}
  if(ticket.status==='used'){result('Already admitted','This sample pass has already been used.','used');addHistory(code,'Already used',false);return}
  const admitted=admittedByEvent.get(eventKey())||new Set();if(admitted.has(code)){result('Already admitted','This pass was checked in earlier at this event.','used');addHistory(code,'Duplicate scan',false);return}
  admitted.add(code);admittedByEvent.set(eventKey(),admitted);renderCount();result('Valid ticket · entry accepted',`${ticket.category} · ${ticket.holder} · ${document.querySelector('#entrance-select').value}`,'valid');addHistory(code,`${ticket.category} · ${ticket.holder}`,true);
}
document.querySelector('#lookup-form').addEventListener('submit',event=>{event.preventDefault();checkTicket(new FormData(event.currentTarget).get('code'));event.currentTarget.reset();document.querySelector('#ticket-code').focus()});
document.querySelector('#event-select').addEventListener('change',event=>{const name=event.target.value;document.querySelector('#event-title').innerHTML='';const parts=name.split(' vs ');const home=document.createElement('span');home.textContent=parts[0]+' ';const vs=document.createElement('i');vs.textContent='vs';const away=document.createTextNode(' '+(parts[1]||''));document.querySelector('#event-title').append(home,vs,away);renderCount();result('Ready to check','Enter a pass code to see its status.','')});
document.querySelector('#clear-history').addEventListener('click',()=>{document.querySelector('#scan-history').innerHTML='<div class="history-empty">No tickets checked yet.</div>';toast('Recent check list cleared.')});
renderCount();
