let pedidos = [];
let pedidoAtual = ""; 
let filtroAtual = 'todos';

const menu = [
  { nome: "Cheeseburger",      preco: 45,  imagem: "imagens/cheeseburger.jpg" },
  { nome: "Hambúrguer Duplo",  preco: 55,  imagem: "imagens/hamburguer-duplo.jpg" },
  { nome: "Batata Frita",      preco: 25,  imagem: "imagens/batata-frita.jpg" },
  { nome: "Coca-Cola",         preco: 12,  imagem: "imagens/coca-cola.jpg" },
  { nome: "Milkshake",         preco: 28,  imagem: "imagens/milkshake.jpg" },
  { nome: "Frango Frito",      preco: 48,  imagem: "imagens/frango-frito.jpg" }
];

function carregarMenu() {
  const container = document.getElementById('menu-items');
  container.innerHTML = '';

  menu.forEach(item => {
    const div = document.createElement('div');
    div.className = 'menu-item';
    div.innerHTML = `
      <img src="${item.imagem}" alt="${item.nome}">
      <div class="menu-item-info">
        <h4>${item.nome}</h4>
        <p>R$ ${item.preco},00</p>
      </div>
      <input type="number" class="quantity" value="1" min="1" id="qty-${item.nome.replace(/\s+/g, '')}">
      <button class="add-btn" onclick="adicionarAoPedido('${item.nome}')">Adicionar</button>
    `;
    container.appendChild(div);
  });
}

function adicionarAoPedido(nome) {
  const item = menu.find(i => i.nome === nome);
  if (!item) return;

  const qtyInput = document.getElementById(`qty-${nome.replace(/\s+/g, '')}`);
  const quantidade = qtyInput ? parseInt(qtyInput.value) : 1;

  const texto = quantidade > 1 ? `${quantidade}x ${nome}` : nome;

  const pedidoField = document.getElementById('order-text');
  pedidoAtual = pedidoAtual ? pedidoAtual + ", " + texto : texto;
  pedidoField.value = pedidoAtual;

  atualizarTotal();

  // Feedback visual
  const btns = document.querySelectorAll('.add-btn');
  btns.forEach(btn => {
    if (btn.getAttribute('onclick').includes(nome)) {
      const original = btn.textContent;
      btn.textContent = "✓ Adicionado";
      setTimeout(() => btn.textContent = original, 1200);
    }
  });
}

function enviarPedido() {
  const nome = document.getElementById('customer-name').value.trim();
  const pedidoTexto = document.getElementById('order-text').value.trim();

  if (!nome || !pedidoTexto) {
    alert("⚠️ Por favor, preencha todos os campos!");
    return;
  }

  const novoPedido = {
    id: Date.now(),
    cliente: nome,
    pedido: pedidoTexto,
    hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    total: document.getElementById('total-value').textContent,
    status: "pendente"
  };

  pedidos.unshift(novoPedido);
  atualizarListaPedidos();

  document.getElementById('customer-name').value = '';
  limparPedidoAtual();

  const btn = document.querySelector('button');
  const textoOriginal = btn.textContent;
  btn.textContent = '✅ Pedido Enviado!';
  btn.style.background = '#28a745';

  setTimeout(() => {
    btn.textContent = textoOriginal;
    btn.style.background = '#ff6b00';
  }, 2000);
}

function atualizarListaPedidos() {
  const lista = document.getElementById('orders-list');
  lista.innerHTML = '';

  let pedidosFiltrados = pedidos;

  if (filtroAtual !== 'todos') {
    pedidosFiltrados = pedidos.filter(p => p.status === filtroAtual);
  }

  if (pedidosFiltrados.length === 0) {
    lista.innerHTML = `<div class="empty">Nenhum pedido encontrado...</div>`;
    return;
  }

  pedidosFiltrados.forEach(p => {
    const div = document.createElement('div');
    div.className = 'order-item';
    
    let statusHTML = '';
    if (p.status === "pendente") {
      statusHTML = `<span class="status">⏳ Pendente</span>`;
    } else if (p.status === "preparo") {
      statusHTML = `<span class="status">🔥 Em Preparo</span>`;
    } else if (p.status === "entregue") {
      statusHTML = `<span class="status">✅ Entregue</span>`;
    }

    div.innerHTML = `
      <strong>${p.cliente}</strong> 
      <span style="float:right; color:#666; font-size:0.9rem;">${p.hora}</span>
      <br><br>
      ${p.pedido}
      <br>
      <strong style="color:#28a745;">${p.total}</strong>
      ${statusHTML}
      
      <div style="margin-top: 10px;">
        <button onclick="mudarStatus(${p.id}, 'preparo')" style="font-size:0.8rem; padding:4px 8px;">Em Preparo</button>
        <button onclick="mudarStatus(${p.id}, 'entregue')" style="font-size:0.8rem; padding:4px 8px;">Entregue</button>
        <button class="btn-cancel" onclick="cancelarPedido(${p.id})">Cancelar</button>
      </div>
    `;
    lista.appendChild(div);
  });
}

function mudarStatus(id, novoStatus) {
  const pedido = pedidos.find(p => p.id === id);
  if (pedido) {
    pedido.status = novoStatus;
    atualizarListaPedidos();
  }
}

function cancelarPedido(id) {
  if (confirm("Tem certeza que deseja cancelar este pedido?")) {
    pedidos = pedidos.filter(p => p.id !== id);
    atualizarListaPedidos();
  }
}

function filtrarPedidos(filtro) {
  filtroAtual = filtro;
  
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('active');
    if ((filtro === 'todos' && btn.textContent === 'Todos') || 
        btn.textContent.includes(filtro)) {
      btn.classList.add('active');
    }
  });

  atualizarListaPedidos();
}

function limparPedidoAtual() {
  pedidoAtual = "";
  document.getElementById('order-text').value = "";
  document.getElementById('total-value').textContent = "R$ 0,00";
  document.getElementById('valor-pago').value = "";
  document.getElementById('troco-value').textContent = "R$ 0,00";
  document.getElementById('troco-value').className = 'valor-verde';
}

function atualizarTotal() {
  if (!pedidoAtual) {
    document.getElementById('total-value').textContent = "R$ 0,00";
    calcularTroco();
    return;
  }

  const itens = pedidoAtual.split(', ');
  let total = 0;

  itens.forEach(item => {
    const match = item.match(/(\d+)x\s*(.+)/);
    if (match) {
      const qty = parseInt(match[1]);
      const nomeItem = match[2].trim();
      const produto = menu.find(p => p.nome === nomeItem);
      if (produto) total += produto.preco * qty;
    } else {
      const produto = menu.find(p => p.nome === item.trim());
      if (produto) total += produto.preco;
    }
  });

  document.getElementById('total-value').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
  calcularTroco();
}

function calcularTroco() {
  const totalText = document.getElementById('total-value').textContent;
  const total = parseFloat(totalText.replace('R$ ', '').replace(',', '.')) || 0;
  
  const valorPago = parseFloat(document.getElementById('valor-pago').value) || 0;
  const troco = valorPago - total;
  
  const trocoElement = document.getElementById('troco-value');
  trocoElement.textContent = `R$ ${troco.toFixed(2).replace('.', ',')}`;

  if (troco >= 0) {
    trocoElement.className = 'valor-verde';
  } else {
    trocoElement.className = 'valor-vermelho';
  }
}

// ==================== TEMA ESCURO ====================
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  let isDark = false;

  themeToggle.addEventListener('click', () => {
    isDark = !isDark;
    
    if (isDark) {
      document.body.classList.add('dark');
      themeToggle.textContent = '☀️';
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      themeToggle.textContent = '🌙';
      localStorage.setItem('theme', 'light');
    }
  });

  // Carregar tema salvo
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    themeToggle.textContent = '☀️';
  }
}

// Inicializar aplicação
window.onload = () => {
  carregarMenu();
  initTheme();
};