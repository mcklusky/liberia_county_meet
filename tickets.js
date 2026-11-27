const prices={grandstand:1500,county:800,youth:350};
const labels={grandstand:'Grandstand',county:'County stand',youth:'Youth ticket'};
const quantities={grandstand:0,county:0,youth:0};
let selected;
let toastTimer;
function toast(text){const el=document.querySelector('.toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
function liberd(n){return `LRD ${n.toLocaleString('en-US')}`}
function refresh(){
  let subtotal=0,count=0;const lines=document.querySelector('#order-lines');lines.innerHTML='';
  for(const key of Object.keys(quantities)){const q=quantities[key];if(!q)continue;count+=q;subtotal+=q*prices[key];const row=document.createElement('div');row.className='order-line';row.innerHTML=`<span>${labels[key]} <small>× ${q}</small></span><b>${liberd(q*prices[key])}</b>`;lines.append(row)}
  if(!count)lines.innerHTML='<p class="empty-order">Choose a ticket category<br>to get started.</p>';
  const fee=count?Math.round(subtotal*.03):0;document.querySelector('#subtotal').textContent=liberd(subtotal);document.querySelector('#fee').textContent=liberd(fee);document.querySelector('#total').textContent=liberd(subtotal+fee);document.querySelector('#checkout').disabled=!count;document.querySelector('#checkout-qty').textContent=`${count} ticket${count===1?'':'s'}`;document.querySelector('#checkout-total').textContent=liberd(subtotal+fee);
}
document.querySelectorAll('[data-qty]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.qty;const next=quantities[key]+Number(button.dataset.delta);if(next<0)return;if(next>6){toast('Limit 6 tickets per category in this demo.');return}quantities[key]=next;document.querySelector(`#qty-${key}`).textContent=next;refresh()}));
document.querySelectorAll('.event-card').forEach(card=>card.addEventListener('click',()=>{document.querySelectorAll('.event-card').forEach(item=>item.classList.remove('selected'));card.classList.add('selected');selected=card;document.querySelector('#summary-match').textContent=`${card.dataset.home} vs ${card.dataset.away}`;document.querySelector('#summary-info').textContent=`${card.dataset.time} · ${card.dataset.venue}`}));
const checkoutDialog=document.querySelector('#checkout-dialog');
const receiptDialog=document.querySelector('#receipt-dialog');
document.querySelector('#checkout').addEventListener('click',()=>checkoutDialog.showModal());
document.querySelectorAll('.dialog-close').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
document.querySelector('#checkout-form').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.currentTarget);const name=data.get('name').trim();const ref=`DEMO-${Math.random().toString(36).slice(2,8).toUpperCase()}`;const count=Object.values(quantities).reduce((sum,q)=>sum+q,0);document.querySelector('#receipt-message').textContent=`Thanks, ${name}. Your sample order includes ${count} ticket${count===1?'':'s'}.`;document.querySelector('#receipt-match').textContent=`${selected.dataset.home} VS ${selected.dataset.away}`.toUpperCase();document.querySelector('#receipt-date').textContent=`${selected.dataset.date||'NOV 27'} · ${selected.dataset.time}`;document.querySelector('#receipt-ref').textContent=ref;event.currentTarget.reset();checkoutDialog.close();receiptDialog.showModal()});
document.querySelector('.receipt-close').addEventListener('click',()=>receiptDialog.close());
document.querySelectorAll('.event-card').forEach(card=>{if(card.classList.contains('selected'))selected=card});
refresh();
