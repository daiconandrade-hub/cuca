// Configurações do app (edite aqui)
const CONFIG = {
  sellerName: "Dona Vilma",
  // Use apenas dígitos com DDI e DDD. Ex.: 55 + 054 + 984422040
  whatsappNumber: "5554984422040", // <- SUBSTITUA pelo seu número real
  pricePerKg: 22.00,
  sizes: {
    "Pequena ~900g": 0.9,
    "Grande ~1,8kg": 1.8
  },
  flavors: ["Abacaxi", "Maçã com canela", "Uva", "Ricota", "Doce de leite com chocolate", "Doce de leite sem chocolate", "Outro (especificar nas observações)"],
  marketingText: "Olá, pessoal! ✨ As cucas artesanais da Dona Vilma! 😋 Perfeitas para o café da tarde, feitas com carinho e ingredientes selecionados."
};

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// Estado
let cart = [];
let deferredPrompt = null;

// Elementos
const flavorSel = document.getElementById('flavor');
const sizeSel = document.getElementById('size');
const qtyInput = document.getElementById('qty');
const notesInput = document.getElementById('notes');
const addItemBtn = document.getElementById('addItem');
const cartList = document.getElementById('cartList');
const subtotalEl = document.getElementById('subtotal');
const kgInfoEl = document.getElementById('kgInfo');
const clearBtn = document.getElementById('clearCart');

const nameInput = document.getElementById('customerName');
const deliverySel = document.getElementById('deliveryMode');
const addressGroup = document.getElementById('addressGroup');
const addressInput = document.getElementById('address');
const referenceInput = document.getElementById('reference');
const dateInput = document.getElementById('dateWanted');
const timeInput = document.getElementById('timeWanted');
const lgpdCheck = document.getElementById('lgpd');
const sendBtn = document.getElementById('sendWhatsApp');

const pricePerKgEl = document.getElementById('pricePerKg');
const flavorList = document.getElementById('flavorList');
const shareBtn = document.getElementById('shareBtn');
const installBtn = document.getElementById('installBtn');

// Inicialização
function init(){
  // popular sabores e tamanhos
  CONFIG.flavors.forEach(f => flavorSel.append(new Option(f, f)));
  Object.keys(CONFIG.sizes).forEach(s => sizeSel.append(new Option(s, s)));
  pricePerKgEl.textContent = BRL.format(CONFIG.pricePerKg) + "/kg";

  // Mostrar chips de sabores
  CONFIG.flavors.forEach(f => {
    const li = document.createElement('li');
    li.textContent = f;
    flavorList.appendChild(li);
  });

  // Restaurar carrinho do storage
  try{
    const saved = JSON.parse(localStorage.getItem('cucas_cart') || '[]');
    if (Array.isArray(saved)) cart = saved;
  }catch{}
  renderCart();

  // Eventos
  addItemBtn.addEventListener('click', addItem);
  clearBtn.addEventListener('click', clearCart);
  deliverySel.addEventListener('change', () => {
    const needAddress = deliverySel.value === 'Entrega';
    addressGroup.hidden = !needAddress;
  });
  lgpdCheck.addEventListener('change', gateSend);
  nameInput.addEventListener('input', gateSend);

  sendBtn.addEventListener('click', sendWhatsApp);
  shareBtn.addEventListener('click', shareApp);
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.hidden = false;
  });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    installBtn.hidden = true;
    deferredPrompt = null;
  });

  // registrar service worker
  if ('serviceWorker' in navigator){
    navigator.serviceWorker.register('service-worker.js');
  }
}
document.addEventListener('DOMContentLoaded', init);

function addItem(){
  const flavor = flavorSel.value;
  const size = sizeSel.value;
  const qty = parseInt(qtyInput.value || '1', 10);
  const notes = notesInput.value.trim();

  if (!flavor || !size || !qty || qty < 1) return;

  const weightKg = CONFIG.sizes[size];
  const unitPrice = weightKg * CONFIG.pricePerKg;
  const item = { flavor, size, qty, notes, weightKg, unitPrice };

  cart.push(item);
  persist();
  renderCart();
  // reset parcial
  qtyInput.value = 1;
  notesInput.value = '';
}

function removeItem(idx){
  cart.splice(idx,1);
  persist();
  renderCart();
}

function clearCart(){
  if (cart.length === 0) return;
  if (!confirm('Limpar todos os itens do pedido?')) return;
  cart = [];
  persist();
  renderCart();
}

function renderCart(){
  cartList.innerHTML = '';
  if (cart.length === 0){
    cartList.innerHTML = '<li class="empty">Seu carrinho ainda está vazio. Adicione ao menos 1 item.</li>';
  } else {
    cart.forEach((item, idx) => {
      const li = document.createElement('li');
      const left = document.createElement('div');
      const right = document.createElement('div');

      const title = document.createElement('div');
      title.textContent = `${item.qty}× ${item.flavor}`;
      const meta = document.createElement('div');
      meta.className = 'meta';
      const itemTotal = item.unitPrice * item.qty;
      meta.textContent = `${item.size} • ${BRL.format(item.unitPrice)} un • ${BRL.format(itemTotal)} total` + (item.notes ? ` • Obs.: ${item.notes}` : '');

      left.appendChild(title);
      left.appendChild(meta);

      const remove = document.createElement('button');
      remove.className = 'remove-btn';
      remove.title = 'Remover item';
      remove.textContent = '×';
      remove.addEventListener('click', () => removeItem(idx));

      right.appendChild(remove);

      li.appendChild(left);
      li.appendChild(right);
      cartList.appendChild(li);
    });
  }

  // Totais
  const subtotal = cart.reduce((acc, it) => acc + it.unitPrice * it.qty, 0);
  const totalKg = cart.reduce((acc, it) => acc + it.weightKg * it.qty, 0);
  subtotalEl.textContent = BRL.format(subtotal);
  kgInfoEl.textContent = totalKg ? `${totalKg.toFixed(2)} kg` : '—';

  gateSend();
}

function gateSend(){
  const basicOk = nameInput.value.trim().length > 0 && lgpdCheck.checked && cart.length > 0;
  sendBtn.disabled = !basicOk;
}

function persist(){
  localStorage.setItem('cucas_cart', JSON.stringify(cart));
}

// Monta o texto do pedido para WhatsApp
function buildOrderMessage(){
  const header = `*Pedido de Cuca* — ${CONFIG.sellerName}%0A${new Date().toLocaleString('pt-BR')}`;
  const items = cart.map((it, i) => {
    const line = `${i+1}. ${it.qty}× ${it.flavor} — ${it.size} (${it.weightKg}kg) — ${BRL.format(it.unitPrice)} un` + (it.notes ? ` — Obs.: ${it.notes}` : '');
    return line;
  }).join('%0A');
  const subtotal = cart.reduce((acc, it) => acc + it.unitPrice * it.qty, 0);
  const totalKg = cart.reduce((acc, it) => acc + it.weightKg * it.qty, 0);

  const client = `Cliente: ${encodeURIComponent(nameInput.value.trim())}`;
  const mode = `Modo: ${encodeURIComponent(deliverySel.value)}`;
  const address = deliverySel.value === 'Entrega' ? `Endereço: ${encodeURIComponent(addressInput.value || '-')}` : '';
  const reference = deliverySel.value === 'Entrega' ? `Ref.: ${encodeURIComponent(referenceInput.value || '-')}` : '';
  const when = `Data/Hora: ${encodeURIComponent([dateInput.value, timeInput.value].filter(Boolean).join(' ')) || '-'}`;

  const footer = `Subtotal: ${BRL.format(subtotal)} • Peso total: ${totalKg.toFixed(2)}kg`;

  const text = [
    header,
    '',
    items,
    '',
    footer,
    '',
    client, mode, address, reference, when,
    '',
    'Mensagem automática do app de pedidos.'
  ].filter(Boolean).join('%0A');

  return text;
}

function sendWhatsApp(){
  const phone = CONFIG.whatsappNumber.replace(/\D/g,'');
  const text = buildOrderMessage();
  const url = `https://wa.me/${phone}?text=${text}`;

  // Open WhatsApp
  window.location.href = url;
}

async function shareApp(){
  const shareData = {
    title: 'Cucas da Dona Vilma',
    text: 'Peça suas cucas artesanais pelo meu app e finalize no WhatsApp!',
    url: window.location.href
  };
  try{
    if (navigator.share){
      await navigator.share(shareData);
    } else {
      await navigator.clipboard.writeText(shareData.url);
      alert('Link copiado! Cole no WhatsApp para compartilhar.')
    }
  }catch(e){
    console.log('Share cancelado/erro', e);
  }
}
