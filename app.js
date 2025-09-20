/* Agenda simple usando localStorage + registro de Service Worker */
const STORAGE_KEY = 'contacts-pwa-v1';
let contacts = [];
let editingId = null;

/* helpers */
const $ = id => document.getElementById(id);
const escapeHtml = str => str ? String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[s])) : '';

/* load/save */
function loadContacts(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    contacts = raw ? JSON.parse(raw) : [];
  } catch(e){
    contacts = [];
  }
}
function saveContacts(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts)); }

/* render */
function renderContacts(filter=''){
  const tbody = $('contactsList');
  tbody.innerHTML = '';
  const f = filter.trim().toLowerCase();
  const list = contacts.filter(c => (c.name + c.phone + c.email).toLowerCase().includes(f));
  if(list.length === 0){
    tbody.innerHTML = `<tr><td class="empty" colspan="4">No hay contactos</td></tr>`;
    return;
  }
  list.forEach(contact => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(contact.name)}</td>
      <td>${escapeHtml(contact.phone)}</td>
      <td>${escapeHtml(contact.email)}</td>
      <td>
        <button class="edit" data-id="${contact.id}" title="Editar">✎</button>
        <button class="delete" data-id="${contact.id}" title="Eliminar">🗑</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/* UI form */
function showForm(edit = null){
  const form = $('contactForm');
  form.classList.remove('hidden'); form.setAttribute('aria-hidden','false');
  if(edit){
    $('formTitle').textContent = 'Editar contacto';
    $('name').value = edit.name;
    $('phone').value = edit.phone;
    $('email').value = edit.email;
    editingId = edit.id;
  } else {
    $('formTitle').textContent = 'Nuevo contacto';
    form.reset();
    editingId = null;
  }
  window.scrollTo({top: document.body.scrollHeight, behavior:'smooth'});
}
function hideForm(){
  const form = $('contactForm');
  form.classList.add('hidden'); form.setAttribute('aria-hidden','true');
  editingId = null;
  $('contactForm').reset();
}

/* events */
document.addEventListener('DOMContentLoaded', () => {
  loadContacts();
  renderContacts();

  $('btnAdd').addEventListener('click', () => showForm(null));
  $('cancelBtn').addEventListener('click', hideForm);

  $('search').addEventListener('input', e => renderContacts(e.target.value));

  $('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('name').value.trim();
    const phone = $('phone').value.trim();
    const email = $('email').value.trim();
    if(!name || !phone || !email) return alert('Completa todos los campos.');

    if(editingId){
      // update
      contacts = contacts.map(c => c.id === editingId ? { ...c, name, phone, email } : c);
    } else {
      contacts.push({ id: Date.now().toString(), name, phone, email });
    }
    saveContacts();
    renderContacts($('search').value);
    hideForm();
  });

  // event delegation for edit/delete
  $('contactsList').addEventListener('click', e => {
    const id = e.target.dataset?.id;
    if(!id) return;
    if(e.target.classList.contains('edit')){
      const c = contacts.find(x => x.id === id);
      if(c) showForm(c);
    } else if(e.target.classList.contains('delete')){
      if(confirm('¿Eliminar contacto?')) {
        contacts = contacts.filter(x => x.id !== id);
        saveContacts();
        renderContacts($('search').value);
      }
    }
  });

  // register service worker
  if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('ServiceWorker registrado', reg.scope))
        .catch(err => console.warn('Error registrando SW:', err));
    });
  }
});
