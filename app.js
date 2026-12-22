const clients = [
  {id:1,name:'Анна Белова',phone:'+79990000001'},
  {id:2,name:'Иван Петров',phone:'+79990000002'},
  {id:3,name:'Мария Соколова',phone:'+79990000003'},
  {id:4,name:'Дмитрий Орлов',phone:'+79990000004'},
  {id:5,name:'Елена Крылова',phone:'+79990000005'},
  {id:6,name:'Павел Смирнов',phone:'+79990000006'},
  {id:7,name:'Ольга Кузнецова',phone:'+79990000007'},
  {id:8,name:'Артём Волков',phone:'+79990000008'},
  {id:9,name:'Ксения Морозова',phone:'+79990000009'},
  {id:10,name:'Никита Зайцев',phone:'+79990000010'},
  {id:11,name:'Софья Лебедева',phone:'+79990000011'},
  {id:12,name:'Максим Виноградов',phone:'+79990000012'},
  {id:13,name:'Виктория Богданова',phone:'+79990000013'},
  {id:14,name:'Роман Фролов',phone:'+79990000014'},
  {id:15,name:'Алиса Михайлова',phone:'+79990000015'},
  {id:16,name:'Тимур Беляев',phone:'+79990000016'},
  {id:17,name:'Полина Тарасова',phone:'+79990000017'},
  {id:18,name:'Егор Комаров',phone:'+79990000018'},
  {id:19,name:'Диана Гусева',phone:'+79990000019'},
  {id:20,name:'Лев Алексеев',phone:'+79990000020'}
];
const devices = [
  {id:1,name:'Xros 5'},{id:2,name:'Xros 5 Mini'},{id:3,name:'Xros 6'},
  {id:4,name:'Xros 6 Mini'},{id:5,name:'Xros Pro'},{id:6,name:'Xros Pro 2'}
];
const units = [
  {id:1,deviceId:1,serial:'XR5-001',status:'available'},
  {id:2,deviceId:1,serial:'XR5-002',status:'available'},
  {id:3,deviceId:1,serial:'XR5-003',status:'booked'},
  {id:4,deviceId:2,serial:'XR5M-001',status:'available'},
  {id:5,deviceId:2,serial:'XR5M-002',status:'available'},
  {id:6,deviceId:3,serial:'XR6-001',status:'available'},
  {id:7,deviceId:3,serial:'XR6-002',status:'booked'},
  {id:8,deviceId:4,serial:'XR6M-001',status:'available'},
  {id:9,deviceId:4,serial:'XR6M-002',status:'available'},
  {id:10,deviceId:5,serial:'XRPRO-001',status:'available'},
  {id:11,deviceId:5,serial:'XRPRO-002',status:'available'},
  {id:12,deviceId:6,serial:'XRPRO2-001',status:'available'},
  {id:13,deviceId:6,serial:'XRPRO2-002',status:'available'},
  {id:14,deviceId:1,serial:'XR5-004',status:'available'},
  {id:15,deviceId:1,serial:'XR5-005',status:'sold'},
  {id:16,deviceId:2,serial:'XR5M-003',status:'available'},
  {id:17,deviceId:3,serial:'XR6-003',status:'available'},
  {id:18,deviceId:4,serial:'XR6M-003',status:'booked'},
  {id:19,deviceId:5,serial:'XRPRO-003',status:'available'},
  {id:20,deviceId:6,serial:'XRPRO2-003',status:'available'}
];
const bookings = [];
const bookingItems = [];
let nextBookingId = 1;
let nextItemId = 1;

function renderClients(list){
  const tb = document.querySelector('#clientsTable tbody');
  tb.innerHTML = list.map(c => `<tr><td>${c.id}</td><td>${c.name}</td><td>${c.phone}</td></tr>`).join('');
  const sel = document.getElementById('bookingClient');
  const cur = sel.value;
  sel.innerHTML = '<option value="">— выбери клиента —</option>' +
    list.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  sel.value = cur;
}

function renderUnits(list){
  const tb = document.querySelector('#unitsTable tbody');
  const devName = id => (devices.find(d=>d.id===id)||{}).name || '—';
  tb.innerHTML = list.map(u => `
    <tr>
      <td>${u.id}</td>
      <td>${u.serial}</td>
      <td>${devName(u.deviceId)}</td>
      <td><span class="badge ${u.status==='available'?'avail':'booked'}">${u.status==='available'?'Свободен':u.status==='booked'?'В брони':'Продан'}</span></td>
    </tr>`).join('');
  const pick = document.getElementById('unitsPick');
  pick.innerHTML = list.filter(u=>u.status==='available').map(u => `
    <label style="display:inline-block;margin-right:10px">
      <input type="checkbox" value="${u.id}" class="unitPick"> ${u.serial} (${devName(u.deviceId)})
    </label>`).join('') || 'Нет свободных экземпляров';
}

function renderBookings(){
  const tb = document.querySelector('#bookingsTable tbody');
  tb.innerHTML = bookings.map(b => {
    const items = bookingItems.filter(i=>i.bookingId===b.id);
    const cl = clients.find(c=>c.id===b.clientId);
    return `<tr>
      <td>${b.id}</td>
      <td>${cl?cl.name:'—'}</td>
      <td>${items.map(i=>units.find(u=>u.id===i.unitId)?.serial).join(', ')}</td>
      <td>${b.status==='open'?'Открыта':'Закрыта'}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="4">Пока нет броней</td></tr>';
}

function filterClients(){
  const q = document.getElementById('clientSearch').value.trim().toLowerCase();
  renderClients(clients.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q)));
}
function filterUnits(){
  const q = document.getElementById('unitSearch').value.trim().toLowerCase();
  const st = document.getElementById('unitFilter').value;
  const devName = id => (devices.find(d=>d.id===id)||{}).name || '';
  renderUnits(units.filter(u => {
    const okQ = !q || u.serial.toLowerCase().includes(q) || devName(u.deviceId).toLowerCase().includes(q);
    const okS = st === 'all' || u.status === st;
    return okQ && okS;
  }));
}

document.getElementById('createBooking').addEventListener('click', () => {
  const res = document.getElementById('result');
  res.innerHTML = '';
  const clientId = +document.getElementById('bookingClient').value;
  if (!clientId) {
    res.innerHTML = '<div class="err">Выбери клиента — поле обязательно.</div>';
    return;
  }
  const picked = [...document.querySelectorAll('.unitPick:checked')].map(x=>+x.value);
  if (!picked.length) {
    res.innerHTML = '<div class="err">Выбери хотя бы один свободный экземпляр.</div>';
    return;
  }
  const bad = picked.filter(id => {
    const u = units.find(x=>x.id===id);
    return !u || u.status !== 'available';
  });
  if (bad.length) {
    res.innerHTML = `<div class="err">Экземпляр(ы) ${bad.join(', ')} уже заняты. Убери их или выбери другой.</div>`;
    return;
  }
  const bid = nextBookingId++;
  bookings.push({id:bid, clientId, status:'open', due:document.getElementById('bookingDue').value||null});
  picked.forEach(uid => {
    bookingItems.push({id:nextItemId++, bookingId:bid, unitId:uid, returnedAt:null});
    const u = units.find(x=>x.id===uid);
    if (u) u.status = 'booked';
  });
  res.innerHTML = `<div class="ok">Бронь № ${bid} оформлена для ${clients.find(c=>c.id===clientId).name}.</div>`;
  filterUnits();
  renderBookings();
});

renderClients(clients);
renderUnits(units);
renderBookings();
document.getElementById('clientSearch').addEventListener('input', filterClients);
document.getElementById('resetClientSearch').addEventListener('click', () => {
  document.getElementById('clientSearch').value = '';
  filterClients();
});
document.getElementById('unitSearch').addEventListener('input', filterUnits);
document.getElementById('unitFilter').addEventListener('change', filterUnits);
document.getElementById('resetUnitSearch').addEventListener('click', () => {
  document.getElementById('unitSearch').value = '';
  document.getElementById('unitFilter').value = 'all';
  filterUnits();
});