'use client';

import { useState, useEffect } from 'react';

const emptyForm = {
  id_cliente: '',
  nombre: '',
  correo: '',
  telefono: '',
  direccion: '',
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busqueda, setBusqueda] = useState('');
  const [msg, setMsg] = useState(null);

  const fetchClientes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (busqueda) params.set('busqueda', busqueda);
      const res = await fetch(`/api/clientes?${params}`);
      const data = await res.json();
      if (data.success) setClientes(data.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchClientes();
  };

  const openCreate = () => {
    setForm(emptyForm);
    setEditMode(false);
    setShowModal(true);
  };

  const openEdit = (cliente) => {
    setForm({
      id_cliente: cliente.id_cliente,
      nombre: cliente.nombre,
      correo: cliente.correo,
      telefono: cliente.telefono,
      direccion: cliente.direccion,
    });
    setEditMode(true);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);

    try {
      const res = await fetch('/api/clientes', {
        method: editMode ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.success) {
        setMsg({ type: 'success', text: editMode ? 'Cliente actualizado' : 'Cliente registrado' });
        setShowModal(false);
        fetchClientes();
      } else {
        setMsg({ type: 'danger', text: data.error });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    }
  };

  const handleDelete = async (id_cliente) => {
    if (!confirm(`¿Eliminar cliente ${id_cliente}?`)) return;

    try {
      const res = await fetch(`/api/clientes?id=${id_cliente}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: 'Cliente eliminado' });
        fetchClientes();
      } else {
        setMsg({ type: 'danger', text: data.error });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Clientes</h1>
          <p className="page-header-subtitle">Administración de clientes registrados</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openCreate}>
            ➕ Nuevo Cliente
          </button>
        </div>
      </div>

      {msg && (
        <div className={`alert alert-${msg.type}`}>
          {msg.text}
          <button onClick={() => setMsg(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16 }}>✕</button>
        </div>
      )}

      <div className="table-container">
        <div className="table-header">
          <span className="table-title">👥 Clientes ({clientes.length})</span>
          <form onSubmit={handleSearch} className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Buscar cliente..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </form>
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner"></div></div>
        ) : clientes.length === 0 ? (
          <div className="table-empty">
            <div className="table-empty-icon">👥</div>
            <p>No se encontraron clientes</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Teléfono</th>
                <th>Dirección</th>
                <th style={{ textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id_cliente}>
                  <td><span className="font-mono" style={{ fontSize: 12 }}>{c.id_cliente}</span></td>
                  <td style={{ fontWeight: 500 }}>{c.nombre}</td>
                  <td style={{ color: 'var(--accent-primary)' }}>{c.correo}</td>
                  <td>{c.telefono}</td>
                  <td className="truncate" style={{ maxWidth: 200 }}>{c.direccion}</td>
                  <td>
                    <div className="table-actions" style={{ justifyContent: 'center' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id_cliente)}>🗑️</button>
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
              <h3 className="modal-title">{editMode ? '✏️ Editar Cliente' : '➕ Nuevo Cliente'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">ID Cliente</label>
                    <input
                      className="form-input"
                      value={form.id_cliente}
                      onChange={(e) => setForm({ ...form, id_cliente: e.target.value })}
                      placeholder="C001"
                      required
                      disabled={editMode}
                      style={editMode ? { opacity: 0.5 } : {}}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Teléfono</label>
                    <input
                      className="form-input"
                      value={form.telefono}
                      onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                      placeholder="123456789"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Nombre Completo</label>
                  <input
                    className="form-input"
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    placeholder="Nombre del cliente"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Correo Electrónico</label>
                  <input
                    className="form-input"
                    type="email"
                    value={form.correo}
                    onChange={(e) => setForm({ ...form, correo: e.target.value })}
                    placeholder="correo@ejemplo.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Dirección</label>
                  <input
                    className="form-input"
                    value={form.direccion}
                    onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                    placeholder="Dirección del cliente"
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">{editMode ? 'Guardar Cambios' : 'Registrar Cliente'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
