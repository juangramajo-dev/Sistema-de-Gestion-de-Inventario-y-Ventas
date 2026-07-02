'use client';

import { useState, useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const MESES = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export default function InformesPage() {
  const [tab, setTab] = useState('producto');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const fetchInforme = async (tipo) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/informes?tipo=${tipo}`);
      const result = await res.json();
      if (result.success) setData(result.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInforme(tab);
  }, [tab]);

  useEffect(() => {
    if (!data || !chartRef.current) return;

    // Destroy previous chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');

    let config;

    if (tab === 'producto') {
      config = {
        type: 'bar',
        data: {
          labels: data.map((d) => d.nombre || d._id),
          datasets: [
            {
              label: 'Unidades Vendidas',
              data: data.map((d) => d.totalUnidades),
              backgroundColor: 'rgba(59, 130, 246, 0.6)',
              borderColor: 'rgba(59, 130, 246, 1)',
              borderWidth: 1,
              borderRadius: 6,
            },
            {
              label: 'Ingresos (ARS)',
              data: data.map((d) => d.totalVentas),
              backgroundColor: 'rgba(139, 92, 246, 0.6)',
              borderColor: 'rgba(139, 92, 246, 1)',
              borderWidth: 1,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } },
          },
          scales: {
            x: {
              ticks: { color: '#64748b', font: { family: 'Inter', size: 11 }, maxRotation: 45 },
              grid: { color: 'rgba(255,255,255,0.04)' },
            },
            y: {
              ticks: { color: '#64748b', font: { family: 'Inter' } },
              grid: { color: 'rgba(255,255,255,0.04)' },
            },
          },
        },
      };
    } else if (tab === 'categoria') {
      config = {
        type: 'doughnut',
        data: {
          labels: data.map((d) => d._id),
          datasets: [
            {
              data: data.map((d) => d.totalVentas),
              backgroundColor: [
                'rgba(59, 130, 246, 0.7)',
                'rgba(139, 92, 246, 0.7)',
                'rgba(16, 185, 129, 0.7)',
                'rgba(245, 158, 11, 0.7)',
                'rgba(239, 68, 68, 0.7)',
              ],
              borderColor: [
                'rgba(59, 130, 246, 1)',
                'rgba(139, 92, 246, 1)',
                'rgba(16, 185, 129, 1)',
                'rgba(245, 158, 11, 1)',
                'rgba(239, 68, 68, 1)',
              ],
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#94a3b8', font: { family: 'Inter' }, padding: 16 },
            },
          },
        },
      };
    } else if (tab === 'mes') {
      config = {
        type: 'line',
        data: {
          labels: data.map((d) => `${MESES[d.month]} ${d.year}`),
          datasets: [
            {
              label: 'Ventas Totales (ARS)',
              data: data.map((d) => d.totalVentas),
              borderColor: 'rgba(59, 130, 246, 1)',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              fill: true,
              tension: 0.4,
              pointBackgroundColor: 'rgba(59, 130, 246, 1)',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 5,
            },
            {
              label: 'Número de Pedidos',
              data: data.map((d) => d.numPedidos),
              borderColor: 'rgba(139, 92, 246, 1)',
              backgroundColor: 'rgba(139, 92, 246, 0.1)',
              fill: true,
              tension: 0.4,
              pointBackgroundColor: 'rgba(139, 92, 246, 1)',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 5,
              yAxisID: 'y1',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } },
          },
          scales: {
            x: {
              ticks: { color: '#64748b', font: { family: 'Inter' } },
              grid: { color: 'rgba(255,255,255,0.04)' },
            },
            y: {
              type: 'linear',
              display: true,
              position: 'left',
              ticks: { color: '#64748b', font: { family: 'Inter' } },
              grid: { color: 'rgba(255,255,255,0.04)' },
            },
            y1: {
              type: 'linear',
              display: true,
              position: 'right',
              ticks: { color: '#64748b', font: { family: 'Inter' } },
              grid: { drawOnChartArea: false },
            },
          },
        },
      };
    }

    chartInstance.current = new Chart(ctx, config);

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data, tab]);

  const formatCurrency = (n) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'USD' }).format(n || 0);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Informes</h1>
          <p className="page-header-subtitle">Análisis de ventas y rendimiento</p>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="tabs">
        <button className={`tab ${tab === 'producto' ? 'active' : ''}`} onClick={() => setTab('producto')}>
          📦 Por Producto
        </button>
        <button className={`tab ${tab === 'categoria' ? 'active' : ''}`} onClick={() => setTab('categoria')}>
          📂 Por Categoría
        </button>
        <button className={`tab ${tab === 'mes' ? 'active' : ''}`} onClick={() => setTab('mes')}>
          📅 Por Mes
        </button>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner"></div></div>
      ) : !data || data.length === 0 ? (
        <div className="table-container">
          <div className="table-empty">
            <div className="table-empty-icon">📊</div>
            <p>No hay datos para este informe. Crea algunos pedidos primero.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Chart */}
          <div className="chart-container" style={{ marginBottom: 24 }}>
            <h3 className="chart-title">
              {tab === 'producto' && '📊 Ventas por Producto'}
              {tab === 'categoria' && '📊 Ventas por Categoría'}
              {tab === 'mes' && '📊 Tendencia de Ventas Mensual'}
            </h3>
            <div style={{ height: tab === 'categoria' ? 350 : 400 }}>
              <canvas ref={chartRef}></canvas>
            </div>
          </div>

          {/* Data Table */}
          <div className="table-container">
            <div className="table-header">
              <span className="table-title">📋 Datos del Informe</span>
            </div>

            {tab === 'producto' && (
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th style={{ textAlign: 'right' }}>Unidades Vendidas</th>
                    <th style={{ textAlign: 'right' }}>Total Pedidos</th>
                    <th style={{ textAlign: 'right' }}>Ingresos</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((d) => (
                    <tr key={d._id}>
                      <td style={{ fontWeight: 500 }}>{d.nombre || d._id}</td>
                      <td style={{ textAlign: 'right' }}>{d.totalUnidades}</td>
                      <td style={{ textAlign: 'right' }}>{d.numPedidos}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {formatCurrency(d.totalVentas)}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ background: 'var(--bg-glass)' }}>
                    <td style={{ fontWeight: 700 }}>TOTAL</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>
                      {data.reduce((s, d) => s + d.totalUnidades, 0)}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>
                      {data.reduce((s, d) => s + d.numPedidos, 0)}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-primary)' }}>
                      {formatCurrency(data.reduce((s, d) => s + d.totalVentas, 0))}
                    </td>
                  </tr>
                </tbody>
              </table>
            )}

            {tab === 'categoria' && (
              <table>
                <thead>
                  <tr>
                    <th>Categoría</th>
                    <th style={{ textAlign: 'right' }}>Productos</th>
                    <th style={{ textAlign: 'right' }}>Unidades Vendidas</th>
                    <th style={{ textAlign: 'right' }}>Ingresos</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((d) => (
                    <tr key={d._id}>
                      <td style={{ fontWeight: 500 }}>{d._id}</td>
                      <td style={{ textAlign: 'right' }}>{d.numProductos}</td>
                      <td style={{ textAlign: 'right' }}>{d.totalUnidades}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {formatCurrency(d.totalVentas)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'mes' && (
              <table>
                <thead>
                  <tr>
                    <th>Mes</th>
                    <th style={{ textAlign: 'right' }}>Pedidos</th>
                    <th style={{ textAlign: 'right' }}>Promedio por Pedido</th>
                    <th style={{ textAlign: 'right' }}>Ventas Totales</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((d) => (
                    <tr key={`${d.year}-${d.month}`}>
                      <td style={{ fontWeight: 500 }}>{MESES[d.month]} {d.year}</td>
                      <td style={{ textAlign: 'right' }}>{d.numPedidos}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(d.promedioVenta)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {formatCurrency(d.totalVentas)}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ background: 'var(--bg-glass)' }}>
                    <td style={{ fontWeight: 700 }}>TOTAL</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>
                      {data.reduce((s, d) => s + d.numPedidos, 0)}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatCurrency(data.reduce((s, d) => s + d.totalVentas, 0) / data.reduce((s, d) => s + d.numPedidos, 0))}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-primary)' }}>
                      {formatCurrency(data.reduce((s, d) => s + d.totalVentas, 0))}
                    </td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </>
  );
}
