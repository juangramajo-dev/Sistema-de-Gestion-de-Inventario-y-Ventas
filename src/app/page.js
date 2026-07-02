'use client';

import { useState, useEffect } from 'react';

export default function DashboardPage() {
  const [dashData, setDashData] = useState(null);
  const [invStats, setInvStats] = useState(null);
  const [clientCount, setClientCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dashRes, invRes, cliRes] = await Promise.all([
        fetch('/api/informes?tipo=dashboard'),
        fetch('/api/inventario'),
        fetch('/api/clientes'),
      ]);
      const dash = await dashRes.json();
      const inv = await invRes.json();
      const cli = await cliRes.json();

      if (dash.success) setDashData(dash.data);
      if (inv.success) setInvStats(inv.stats);
      if (cli.success) setClientCount(cli.data.length);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMsg('');
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setSeedMsg(`✅ Datos cargados: ${data.data.productos} productos, ${data.data.clientes} clientes, ${data.data.pedidos} pedidos`);
        fetchData();
      } else {
        setSeedMsg(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      setSeedMsg(`❌ Error de conexión: ${err.message}`);
    }
    setSeeding(false);
  };

  const formatCurrency = (n) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'ARS' }).format(n || 0);

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  // If no data, show seed option
  if (!dashData || dashData.totalPedidos === 0) {
    return (
      <div className="seed-section">
        <div style={{ fontSize: 64, marginBottom: 16 }}>🗄️</div>
        <h2>Bienvenido a TechStore</h2>
        <p>
          La base de datos está vacía. Carga los datos de prueba para comenzar a
          explorar el sistema.
        </p>
        {seedMsg && (
          <div className={`alert ${seedMsg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`} style={{ maxWidth: 500, margin: '0 auto 16px' }}>
            {seedMsg}
          </div>
        )}
        <button className="btn btn-primary btn-lg" onClick={handleSeed} disabled={seeding}>
          {seeding ? '⏳ Cargando datos...' : '🚀 Cargar Datos de Prueba'}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-header-subtitle">Resumen general de la tienda</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleSeed} disabled={seeding}>
          {seeding ? '⏳ Recargando...' : '🔄 Recargar Datos'}
        </button>
      </div>

      {seedMsg && (
        <div className={`alert ${seedMsg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`}>
          {seedMsg}
        </div>
      )}

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Ventas Totales</span>
            <div className="stat-card-icon blue">💰</div>
          </div>
          <div className="stat-card-value">{formatCurrency(dashData.ventasTotales)}</div>
          <div className="stat-card-change positive">
            📈 {dashData.totalPedidos} pedidos procesados
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Productos</span>
            <div className="stat-card-icon purple">📦</div>
          </div>
          <div className="stat-card-value">{invStats?.totalProductos || 0}</div>
          <div className="stat-card-change">
            {invStats?.stockTotal || 0} unidades en stock
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Clientes</span>
            <div className="stat-card-icon green">👥</div>
          </div>
          <div className="stat-card-value">{clientCount}</div>
          <div className="stat-card-change positive">Clientes registrados</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Pedidos Pendientes</span>
            <div className="stat-card-icon orange">⏳</div>
          </div>
          <div className="stat-card-value">{dashData.pedidosPendientes}</div>
          <div className="stat-card-change">Requieren atención</div>
        </div>
      </div>

      {/* Two columns: Top Products + Recent Orders */}
      <div className="charts-grid">
        {/* Top 5 Productos */}
        <div className="table-container">
          <div className="table-header">
            <span className="table-title">🏆 Top 5 Productos Más Vendidos</span>
          </div>
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th style={{ textAlign: 'right' }}>Unidades</th>
                <th style={{ textAlign: 'right' }}>Ventas</th>
              </tr>
            </thead>
            <tbody>
              {dashData.topProductos?.map((p, i) => (
                <tr key={p._id}>
                  <td>
                    <span style={{ marginRight: 8 }}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                    </span>
                    {p.nombre}
                  </td>
                  <td style={{ textAlign: 'right' }}>{p.totalUnidades}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCurrency(p.totalVentas)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pedidos Recientes */}
        <div className="table-container">
          <div className="table-header">
            <span className="table-title">📋 Pedidos Recientes</span>
          </div>
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {dashData.pedidosRecientes?.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div>{p.cliente_nombre}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                      {new Date(p.fecha_pedido).toLocaleDateString('es-MX')}
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${p.estado}`}>
                      {p.estado.charAt(0).toUpperCase() + p.estado.slice(1)}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCurrency(p.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inventory Alert */}
      {invStats?.productosBajoStock > 0 && (
        <div className="alert alert-warning">
          ⚠️ Hay <strong>{invStats.productosBajoStock}</strong> producto(s) con bajo stock (≤ 5 unidades).
          {invStats.productosSinStock > 0 && (
            <> Y <strong>{invStats.productosSinStock}</strong> sin stock.</>
          )}
        </div>
      )}

      {/* Inventory Value */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Valor del Inventario</span>
            <div className="stat-card-icon purple">🏪</div>
          </div>
          <div className="stat-card-value">{formatCurrency(invStats?.valorInventario)}</div>
          <div className="stat-card-change">Valor total en stock</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Ventas Último Mes</span>
            <div className="stat-card-icon green">📊</div>
          </div>
          <div className="stat-card-value">{formatCurrency(dashData.ventasUltimos30Dias)}</div>
          <div className="stat-card-change">
            {dashData.pedidosUltimos30Dias} pedidos en 30 días
          </div>
        </div>
      </div>
    </>
  );
}
