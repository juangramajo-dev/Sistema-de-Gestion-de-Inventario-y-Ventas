'use client';

import { useState, useEffect } from 'react';

export default function PedidosPage() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetalle, setShowDetalle] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [msg, setMsg] = useState(null);

  // New order form
  const [selectedCliente, setSelectedCliente] = useState('');
  const [cart, setCart] = useState([]);
  const [productoToAdd, setProductoToAdd] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtroEstado) params.set('estado', filtroEstado);

      const [pedRes, cliRes, prodRes] = await Promise.all([
        fetch(`/api/pedidos?${params}`),
        fetch('/api/clientes'),
        fetch('/api/productos'),
      ]);

      const pedData = await pedRes.json();
      const cliData = await cliRes.json();
      const prodData = await prodRes.json();

      if (pedData.success) setPedidos(pedData.data);
      if (cliData.success) setClientes(cliData.data);
      if (prodData.success) setProductos(prodData.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, [filtroEstado]);

  const openNewOrder = () => {
    setSelectedCliente('');
    setCart([]);
    setProductoToAdd('');
    setShowModal(true);
  };

  const addToCart = () => {
    if (!productoToAdd) return;
    const prod = productos.find((p) => p.id_producto === productoToAdd);
    if (!prod) return;

    // Check if already in cart
    if (cart.find((c) => c.id_producto === productoToAdd)) {
      setCart(cart.map((c) =>
        c.id_producto === productoToAdd
          ? { ...c, cantidad: c.cantidad + 1 }
          : c
      ));
    } else {
      setCart([...cart, {
        id_producto: prod.id_producto,
        nombre: prod.nombre,
        precio_unitario: prod.precio,
        cantidad: 1,
        maxStock: prod.stock,
      }]);
    }
    setProductoToAdd('');
  };

  const updateCartQty = (id, qty) => {
    const val = parseInt(qty) || 0;
    setCart(cart.map((c) => c.id_producto === id ? { ...c, cantidad: Math.max(1, val) } : c));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter((c) => c.id_producto !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.precio_unitario * item.cantidad, 0);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setMsg(null);

    if (!selectedCliente || cart.length === 0) {
      setMsg({ type: 'danger', text: 'Selecciona un cliente y agrega productos' });
      return;
    }

    const cliente = clientes.find((c) => c.id_cliente === selectedCliente);

    const payload = {
      cliente_id: selectedCliente,
      cliente_nombre: cliente?.nombre || '',
      productos: cart.map(({ id_producto, nombre, precio_unitario, cantidad }) => ({
        id_producto, nombre, precio_unitario, cantidad,
      })),
    };

    try {
      const res = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        setMsg({ type: 'success', text: '✅ Pedido creado exitosamente. Stock actualizado.' });
        setShowModal(false);
        fetchAll();
      } else {
        setMsg({ type: 'danger', text: data.error });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    }
  };

  const updateEstado = async (id, nuevoEstado) => {
    try {
      const res = await fetch('/api/pedidos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id, estado: nuevoEstado }),
      });
      const data = await res.json();

      if (data.success) {
        setMsg({ type: 'success', text: `Estado actualizado a: ${nuevoEstado}` });
        fetchAll();
      } else {
        setMsg({ type: 'danger', text: data.error });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este pedido? El stock será restaurado.')) return;

    try {
      const res = await fetch(`/api/pedidos?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: 'Pedido eliminado. Stock restaurado.' });
        fetchAll();
      } else {
        setMsg({ type: 'danger', text: data.error });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    }
  };

  const formatCurrency = (n) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'ARS' }).format(n);

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Pedidos</h1>
          <p className="page-header-subtitle">Gestión de pedidos y ventas</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openNewOrder}>
            🛒 Nuevo Pedido
          </button>
        </div>
      </div>

      {msg && (
        <div className={`alert alert-${msg.type}`}>
          {msg.text}
          <button onClick={() => setMsg(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16 }}>✕</button>
        </div>
      )}

      {/* Filter tabs */}
      <div className="tabs">
        {['', 'pendiente', 'enviado', 'entregado', 'cancelado'].map((estado) => (
          <button
            key={estado}
            className={`tab ${filtroEstado === estado ? 'active' : ''}`}
            onClick={() => setFiltroEstado(estado)}
          >
            {estado === '' ? 'Todos' : estado.charAt(0).toUpperCase() + estado.slice(1)}
          </button>
        ))}
      </div>

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">📋 Pedidos ({pedidos.length})</span>
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner"></div></div>
        ) : pedidos.length === 0 ? (
          <div className="table-empty">
            <div className="table-empty-icon">📋</div>
            <p>No hay pedidos {filtroEstado ? `con estado "${filtroEstado}"` : ''}</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Productos</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Total</th>
                <th style={{ textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((p) => (
                <tr key={p._id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDate(p.fecha_pedido)}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.cliente_nombre}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{p.cliente_id}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 13 }}>
                      {p.productos.slice(0, 2).map((pr) => pr.nombre).join(', ')}
                      {p.productos.length > 2 && ` +${p.productos.length - 2} más`}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                      {p.productos.reduce((s, pr) => s + pr.cantidad, 0)} artículo(s)
                    </div>
                  </td>
                  <td>
                    <select
                      className={`badge badge-${p.estado}`}
                      style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, fontWeight: 600 }}
                      value={p.estado}
                      onChange={(e) => updateEstado(p._id, e.target.value)}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="enviado">Enviado</option>
                      <option value="entregado">Entregado</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700, fontSize: 15 }}>
                    {formatCurrency(p.total)}
                  </td>
                  <td>
                    <div className="table-actions" style={{ justifyContent: 'center' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setShowDetalle(p)}>👁️</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* New Order Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🛒 Nuevo Pedido</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateOrder}>
              <div className="modal-body">
                {/* Select Client */}
                <div className="form-group">
                  <label className="form-label">Cliente</label>
                  <select
                    className="form-select"
                    value={selectedCliente}
                    onChange={(e) => setSelectedCliente(e.target.value)}
                    required
                  >
                    <option value="">Seleccionar cliente...</option>
                    {clientes.map((c) => (
                      <option key={c.id_cliente} value={c.id_cliente}>
                        {c.nombre} ({c.id_cliente})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Add Products */}
                <div className="form-group">
                  <label className="form-label">Agregar Producto</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <select
                      className="form-select"
                      value={productoToAdd}
                      onChange={(e) => setProductoToAdd(e.target.value)}
                    >
                      <option value="">Seleccionar producto...</option>
                      {productos
                        .filter((p) => p.stock > 0)
                        .map((p) => (
                          <option key={p.id_producto} value={p.id_producto}>
                            {p.nombre} — {formatCurrency(p.precio)} (Stock: {p.stock})
                          </option>
                        ))}
                    </select>
                    <button type="button" className="btn btn-primary" onClick={addToCart}>
                      ➕
                    </button>
                  </div>
                </div>

                {/* Cart */}
                {cart.length > 0 && (
                  <>
                    <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>
                      Productos en el pedido ({cart.length})
                    </label>
                    {cart.map((item) => (
                      <div key={item.id_producto} className="product-list-item">
                        <div>
                          <div className="product-list-name">{item.nombre}</div>
                          <div className="product-list-detail">
                            {formatCurrency(item.precio_unitario)} × {item.cantidad} = {formatCurrency(item.precio_unitario * item.cantidad)}
                          </div>
                        </div>
                        <div className="product-list-qty">
                          <input
                            className="qty-input"
                            type="number"
                            min="1"
                            max={item.maxStock}
                            value={item.cantidad}
                            onChange={(e) => updateCartQty(item.id_producto, e.target.value)}
                          />
                          <button type="button" className="remove-item" onClick={() => removeFromCart(item.id_producto)}>✕</button>
                        </div>
                      </div>
                    ))}

                    <div className="order-total">
                      <span className="order-total-label">Total del Pedido</span>
                      <span className="order-total-value">{formatCurrency(cartTotal)}</span>
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={cart.length === 0}>
                  Crear Pedido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {showDetalle && (
        <div className="modal-overlay" onClick={() => setShowDetalle(null)}>
          <div className="modal" style={{ maxWidth: 580 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">📋 Detalle del Pedido</h3>
              <button className="modal-close" onClick={() => setShowDetalle(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="pedido-detail-grid">
                <div className="pedido-detail-item">
                  <div className="pedido-detail-label">Cliente</div>
                  <div className="pedido-detail-value">{showDetalle.cliente_nombre}</div>
                </div>
                <div className="pedido-detail-item">
                  <div className="pedido-detail-label">Fecha</div>
                  <div className="pedido-detail-value">{formatDate(showDetalle.fecha_pedido)}</div>
                </div>
                <div className="pedido-detail-item">
                  <div className="pedido-detail-label">Estado</div>
                  <div className="pedido-detail-value">
                    <span className={`badge badge-${showDetalle.estado}`}>
                      {showDetalle.estado.charAt(0).toUpperCase() + showDetalle.estado.slice(1)}
                    </span>
                  </div>
                </div>
                <div className="pedido-detail-item">
                  <div className="pedido-detail-label">Total</div>
                  <div className="pedido-detail-value" style={{ color: 'var(--accent-primary)' }}>
                    {formatCurrency(showDetalle.total)}
                  </div>
                </div>
              </div>

              <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>
                Productos ({showDetalle.productos.length})
              </label>
              {showDetalle.productos.map((item, i) => (
                <div key={i} className="product-list-item">
                  <div>
                    <div className="product-list-name">{item.nombre}</div>
                    <div className="product-list-detail">
                      {formatCurrency(item.precio_unitario)} × {item.cantidad}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600 }}>
                    {formatCurrency(item.precio_unitario * item.cantidad)}
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowDetalle(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
