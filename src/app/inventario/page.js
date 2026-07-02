'use client';

import { useState, useEffect } from 'react';

export default function InventarioPage() {
  const [productos, setProductos] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos'); // todos, bajo, agotado
  const [msg, setMsg] = useState(null);
  const [editStock, setEditStock] = useState(null);
  const [nuevoStock, setNuevoStock] = useState('');

  const fetchInventario = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtro === 'bajo') params.set('alerta', 'bajo');

      const res = await fetch(`/api/inventario?${params}`);
      const data = await res.json();

      if (data.success) {
        let items = data.data;
        if (filtro === 'agotado') {
          items = items.filter((p) => p.stock === 0);
        }
        setProductos(items);
        setStats(data.stats);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInventario();
  }, [filtro]);

  const handleAjustarStock = async (id_producto) => {
    const val = parseInt(nuevoStock);
    if (isNaN(val) || val < 0) {
      setMsg({ type: 'danger', text: 'Ingresa un valor válido' });
      return;
    }

    try {
      const res = await fetch('/api/inventario', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_producto, ajuste: val, tipo: 'set' }),
      });
      const data = await res.json();

      if (data.success) {
        setMsg({ type: 'success', text: `Stock de ${id_producto} actualizado a ${val}` });
        setEditStock(null);
        fetchInventario();
      } else {
        setMsg({ type: 'danger', text: data.error });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    }
  };

  const formatCurrency = (n) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'ARS' }).format(n || 0);

  const getStockLevel = (stock) => {
    if (stock === 0) return 'low';
    if (stock <= 5) return 'medium';
    return 'high';
  };

  const getStockPercent = (stock) => {
    return Math.min(100, (stock / 50) * 100);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Inventario</h1>
          <p className="page-header-subtitle">Control de stock y existencias</p>
        </div>
      </div>

      {msg && (
        <div className={`alert alert-${msg.type}`}>
          {msg.text}
          <button onClick={() => setMsg(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16 }}>✕</button>
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-header">
              <span className="stat-card-label">Total Productos</span>
              <div className="stat-card-icon blue">📦</div>
            </div>
            <div className="stat-card-value">{stats.totalProductos}</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-header">
              <span className="stat-card-label">Unidades en Stock</span>
              <div className="stat-card-icon purple">📊</div>
            </div>
            <div className="stat-card-value">{stats.stockTotal}</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-header">
              <span className="stat-card-label">Valor del Inventario</span>
              <div className="stat-card-icon green">💰</div>
            </div>
            <div className="stat-card-value">{formatCurrency(stats.valorInventario)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-header">
              <span className="stat-card-label">Alertas de Stock</span>
              <div className="stat-card-icon orange">⚠️</div>
            </div>
            <div className="stat-card-value">
              {stats.productosBajoStock}
              {stats.productosSinStock > 0 && (
                <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--danger)', marginLeft: 8 }}>
                  ({stats.productosSinStock} agotados)
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="tabs">
        <button className={`tab ${filtro === 'todos' ? 'active' : ''}`} onClick={() => setFiltro('todos')}>
          Todos
        </button>
        <button className={`tab ${filtro === 'bajo' ? 'active' : ''}`} onClick={() => setFiltro('bajo')}>
          ⚠️ Bajo Stock (≤5)
        </button>
        <button className={`tab ${filtro === 'agotado' ? 'active' : ''}`} onClick={() => setFiltro('agotado')}>
          🔴 Agotados
        </button>
      </div>

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">📦 Inventario ({productos.length})</span>
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner"></div></div>
        ) : productos.length === 0 ? (
          <div className="table-empty">
            <div className="table-empty-icon">📦</div>
            <p>No hay productos {filtro !== 'todos' ? 'con este filtro' : ''}</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th style={{ textAlign: 'right' }}>Precio</th>
                <th style={{ width: 200 }}>Stock</th>
                <th style={{ textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id_producto}>
                  <td><span className="font-mono" style={{ fontSize: 12 }}>{p.id_producto}</span></td>
                  <td style={{ fontWeight: 500 }}>{p.nombre}</td>
                  <td>
                    <span className="badge badge-enviado">{p.categoria}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>{formatCurrency(p.precio)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className={`badge ${p.stock === 0 ? 'badge-stock-agotado' : p.stock <= 5 ? 'badge-stock-bajo' : 'badge-stock-ok'}`}>
                        {p.stock === 0 ? 'Agotado' : `${p.stock} uds`}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div className="stock-bar">
                          <div
                            className={`stock-bar-fill ${getStockLevel(p.stock)}`}
                            style={{ width: `${getStockPercent(p.stock)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-actions" style={{ justifyContent: 'center' }}>
                      {editStock === p.id_producto ? (
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                          <input
                            className="qty-input"
                            type="number"
                            min="0"
                            value={nuevoStock}
                            onChange={(e) => setNuevoStock(e.target.value)}
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAjustarStock(p.id_producto);
                              if (e.key === 'Escape') setEditStock(null);
                            }}
                          />
                          <button className="btn btn-success btn-sm" onClick={() => handleAjustarStock(p.id_producto)}>✓</button>
                          <button className="btn btn-secondary btn-sm" onClick={() => setEditStock(null)}>✕</button>
                        </div>
                      ) : (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => { setEditStock(p.id_producto); setNuevoStock(String(p.stock)); }}
                        >
                          ✏️ Ajustar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
