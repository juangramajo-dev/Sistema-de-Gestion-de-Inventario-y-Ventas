'use client';

import { useState, useEffect } from 'react';

const CATEGORIAS = ['Computadoras', 'Teléfonos', 'Audio', 'Accesorios', 'Almacenamiento'];

const emptyForm = {
  id_producto: '',
  nombre: '',
  descripcion: '',
  precio: '',
  stock: '',
  categoria: 'Computadoras',
};

export default function ProductosPage() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [msg, setMsg] = useState(null);

  const fetchProductos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (busqueda) params.set('busqueda', busqueda);
      if (filtroCategoria) params.set('categoria', filtroCategoria);

      const res = await fetch(`/api/productos?${params}`);
      const data = await res.json();
      if (data.success) setProductos(data.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProductos();
  }, [filtroCategoria]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProductos();
  };

  const openCreate = () => {
    setForm(emptyForm);
    setEditMode(false);
    setShowModal(true);
  };

  const openEdit = (producto) => {
    setForm({
      id_producto: producto.id_producto,
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      precio: producto.precio,
      stock: producto.stock,
      categoria: producto.categoria,
    });
    setEditMode(true);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);

    const payload = {
      ...form,
      precio: parseFloat(form.precio),
      stock: parseInt(form.stock),
    };

    try {
      const res = await fetch('/api/productos', {
        method: editMode ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        setMsg({ type: 'success', text: editMode ? 'Producto actualizado' : 'Producto creado' });
        setShowModal(false);
        fetchProductos();
      } else {
        setMsg({ type: 'danger', text: data.error });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    }
  };

  const handleDelete = async (id_producto) => {
    if (!confirm(`¿Eliminar producto ${id_producto}?`)) return;

    try {
      const res = await fetch(`/api/productos?id=${id_producto}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: 'Producto eliminado' });
        fetchProductos();
      } else {
        setMsg({ type: 'danger', text: data.error });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    }
  };

  const formatCurrency = (n) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'ARS' }).format(n);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Productos</h1>
          <p className="page-header-subtitle">Gestión del catálogo de productos</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openCreate}>
            ➕ Nuevo Producto
          </button>
        </div>
      </div>

      {msg && (
        <div className={`alert alert-${msg.type}`}>
          {msg.text}
          <button onClick={() => setMsg(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16 }}>✕</button>
        </div>
      )}

      {/* Filters */}
      <div className="table-container">
        <div className="table-header">
          <span className="table-title">📦 Catálogo ({productos.length})</span>
          <div className="table-filters">
            <form onSubmit={handleSearch} className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Buscar producto..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </form>
            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 150 }}
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
            >
              <option value="">Todas las categorías</option>
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner"></div></div>
        ) : productos.length === 0 ? (
          <div className="table-empty">
            <div className="table-empty-icon">📦</div>
            <p>No se encontraron productos</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th style={{ textAlign: 'right' }}>Precio</th>
                <th style={{ textAlign: 'right' }}>Stock</th>
                <th style={{ textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id_producto}>
                  <td><span className="font-mono" style={{ fontSize: 12 }}>{p.id_producto}</span></td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.nombre}</div>
                    {p.descripcion && (
                      <div style={{ fontSize: 12, color: 'var(--text-tertiary)', maxWidth: 300 }} className="truncate">
                        {p.descripcion}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="badge badge-enviado">{p.categoria}</span>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>
                    {formatCurrency(p.precio)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span className={`badge ${p.stock === 0 ? 'badge-stock-agotado' : p.stock <= 5 ? 'badge-stock-bajo' : 'badge-stock-ok'}`}>
                      {p.stock === 0 ? 'Agotado' : p.stock}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions" style={{ justifyContent: 'center' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id_producto)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editMode ? '✏️ Editar Producto' : '➕ Nuevo Producto'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">ID Producto</label>
                    <input
                      className="form-input"
                      value={form.id_producto}
                      onChange={(e) => setForm({ ...form, id_producto: e.target.value })}
                      placeholder="P001"
                      required
                      disabled={editMode}
                      style={editMode ? { opacity: 0.5 } : {}}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Categoría</label>
                    <select
                      className="form-select"
                      value={form.categoria}
                      onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                    >
                      {CATEGORIAS.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Nombre</label>
                  <input
                    className="form-input"
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    placeholder="Nombre del producto"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Descripción</label>
                  <textarea
                    className="form-textarea"
                    value={form.descripcion}
                    onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                    placeholder="Descripción del producto"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Precio (ARS)</label>
                    <input
                      className="form-input"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.precio}
                      onChange={(e) => setForm({ ...form, precio: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stock</label>
                    <input
                      className="form-input"
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      placeholder="0"
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">{editMode ? 'Guardar Cambios' : 'Crear Producto'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
