const toast = document.querySelector('.toast');
let timer;
function announce(text) { toast.textContent = text; toast.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('show'), 2600); }
const views = {
  overview: ['Overview', 'THURSDAY, NOVEMBER 27, 2026', 'Good morning, Joseph', 'Here’s what’s happening across the competition today.', 'Create fixture'],
  matches: ['Matches', 'FIXTURES & LIVE MATCHES', 'Match schedule', 'Manage fixtures, venues, and live match operations.', 'Create fixture'],
  results: ['Results approval', 'OFFICIAL REVIEW QUEUE', 'Results to review', 'Confirm submitted scores to update the public standings.', 'View pending'],
  ticketing: ['Ticketing', 'SALES & ADMISSIONS', 'Ticketing overview', 'Track sales, inventory, and gate admissions across venues.', 'Create ticket type'],
  counties: ['Counties & teams', 'PARTICIPATION', 'Counties & teams', 'Manage county entries, teams, and roster submissions.', 'Add county'],
  reports: ['Reports', 'COMPETITION REPORTING', 'Competition reports', 'Review attendance, ticket revenue, and match operations.', 'Export report'],
  settings: ['Settings', 'WORKSPACE CONFIGURATION', 'Competition settings', 'Update competition details, roles, venues, and publication.', 'Edit settings']
};
document.querySelectorAll('[data-view]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault(); const key = link.dataset.view; const view = views[key];
  document.querySelectorAll('[data-view]').forEach(item => item.classList.toggle('selected', item === link));
  document.querySelector('#crumb').textContent = view[0]; document.querySelector('#page-eyebrow').textContent = view[1];
  document.querySelector('#page-title').innerHTML = view[2] + (key === 'overview' ? ' <span>✳</span>' : '');
  document.querySelector('#page-description').textContent = view[3]; document.querySelector('#action-label').textContent = view[4];
  document.querySelector('.sidebar').classList.remove('open');
}));
document.querySelector('.sidebar-toggle').addEventListener('click', () => document.querySelector('.sidebar').classList.toggle('open'));
document.querySelectorAll('[data-jump]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.jump; document.querySelector(`[data-view="${key}"]`).click(); window.scrollTo({top:0,behavior:'smooth'});
}));
document.querySelectorAll('[data-result]').forEach(button => button.addEventListener('click', () => {
  const match = button.dataset.result;
  if (window.confirm(`Approve the submitted result: ${match}?`)) { button.closest('.approval-row').remove(); const count = document.querySelector('.count-badge'); count.textContent = Math.max(0, Number(count.textContent) - 1); announce(`Result approved: ${match}`); }
}));
document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.action === 'Open live match controls') { window.location.href = 'scorer.html'; return; }
  announce(button.dataset.action);
}));
const fixtureDialog = document.querySelector('#fixture-dialog');
let fixturesCreated = 0;
document.querySelectorAll('#fixture-dialog .dialog-close, #fixture-dialog .cancel-button').forEach(button => button.addEventListener('click', () => fixtureDialog.close()));
document.querySelector('#primary-action').addEventListener('click', () => {
  if (document.querySelector('#action-label').textContent === 'Create fixture') { fixtureDialog.showModal(); return; }
  announce(`${document.querySelector('#action-label').textContent} — connect an organizer account to continue.`);
});
document.querySelector('#fixture-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  if (data.get('home') === data.get('away')) { announce('Choose two different counties.'); return; }
  const date = new Date(`${data.get('date')}T${data.get('time')}`);
  const time = date.toLocaleTimeString('en-US', {hour:'numeric',minute:'2-digit'}).replace(' ', '');
  const row = document.createElement('article'); row.className = 'schedule-row new-fixture';
  const timeBox = document.createElement('div'); timeBox.className = 'schedule-time';
  const timeText = document.createElement('b'); timeText.textContent = time.replace(/(AM|PM)/, '');
  const ampm = document.createElement('small'); ampm.textContent = time.match(/AM|PM/)?.[0] || '';
  timeBox.append(timeText, ampm);
  const info = document.createElement('div'); info.className = 'schedule-info';
  const matchup = document.createElement('b'); matchup.append(document.createTextNode(`${data.get('home')} `));
  const vs = document.createElement('span'); vs.textContent = 'vs'; matchup.append(vs, document.createTextNode(` ${data.get('away')}`));
  const venue = document.createElement('small'); venue.textContent = `${data.get('venue')} · ${data.get('group')} · ${date.toLocaleDateString('en-US',{month:'short',day:'numeric'})}`;
  info.append(matchup, venue);
  const status = document.createElement('span'); status.className='status-chip status-upcoming'; status.textContent='SCHEDULED';
  const more = document.createElement('button'); more.className='row-more'; more.textContent='···'; more.setAttribute('aria-label','Fixture options'); more.addEventListener('click',()=>announce('Fixture options are available to competition admins.'));
  row.append(timeBox,info,status,more); document.querySelector('.schedule-list').prepend(row);
  const matches=document.querySelector('#stats .stat-card .stat-value');
  if(matches?.textContent.includes('/')) { fixturesCreated += 1; matches.innerHTML=`24 <small>/ ${48 + fixturesCreated}</small>`; }
  fixtureDialog.close(); event.currentTarget.reset(); announce('Fixture added to the schedule.');
});
