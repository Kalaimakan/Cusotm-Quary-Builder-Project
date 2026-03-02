import React, { useState, useRef } from 'react';
import { Database, Search, Link2, Terminal, Code2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import './App.css';

const App = () => {
  const [fields, setFields] = useState([
    { id: 'Id', label: 'ID', checked: false, filterValue: '' },
    { id: 'Name', label: 'Customer Name', checked: true, filterValue: '' },
    { id: 'Email', label: 'Email Address', checked: true, filterValue: '' },
    { id: 'CreatedAt', label: 'Created Date', checked: false, filterValue: '' },
  ]);
  const [port, setPort] = useState('5032');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const resultsRef = useRef(null);

  const toggleField = (id) => {
    setFields(fields.map(f => {
      if (f.id === id) {
        return { ...f, checked: !f.checked, filterValue: f.checked ? '' : f.filterValue };
      }
      return f;
    }));
  };

  const updateFilter = (id, value) => {
    setFields(fields.map(f => f.id === id ? { ...f, filterValue: value } : f));
  };

  const getQuery = () => {
    const selected = fields.filter(f => f.checked).map(f => f.id);
    const activeFilters = fields.filter(f => f.checked && f.filterValue.trim() !== "");

    let params = [];

    if (selected.length > 0) {
      params.push(`$select=${selected.join(',')}`);
    }

    if (activeFilters.length > 0) {
      const filterStrings = activeFilters.map(f => {
        if (f.id === 'Name' || f.id === 'Email') {
          // Use tolower() for case-insensitive filtering
          return `contains(tolower(${f.id}), '${f.filterValue.toLowerCase()}')`;
        }
        if (f.id === 'Id') {
          return `${f.id} eq ${f.filterValue}`;
        }
        return `contains(tolower(cast(${f.id}, 'Edm.String')), '${f.filterValue.toLowerCase()}')`;
      });
      params.push(`$filter=${filterStrings.join(' and ')}`);
    }

    return "/odata/Customers" + (params.length > 0 ? `?${params.join('&')}` : '');
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    const fullURL = `http://localhost:${port}${getQuery()}`;

    try {
      const response = await fetch(fullURL);
      if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
      const json = await response.json();
      setData(json.value || json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="main-card">
        {/* Header */}
        <div className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <Database size={40} color="#22d3ee" />
            <h1 className="title-gradient">Elite Query Engine</h1>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '1.2rem', fontWeight: '300' }}>
            Construct dynamic OData projections with real-time API synchronization.
          </p>
        </div>

        <div className="builder-grid">
          {/* Sidebar */}
          <div className="sidebar">
            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '2px', color: '#22d3ee', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Terminal size={16} /> Data Schema
            </h3>

            <div className="fields-list">
              {fields.map(field => (
                <div key={field.id} style={{ marginBottom: '1.2rem' }}>
                  <label className="field-item" style={{ marginBottom: '0.5rem' }}>
                    <input
                      type="checkbox"
                      checked={field.checked}
                      onChange={() => toggleField(field.id)}
                    />
                    <span style={{ fontSize: '1rem', color: field.checked ? '#fff' : '#64748b' }}>
                      {field.label}
                    </span>
                  </label>
                  {field.checked && (
                    <div className="filter-input-container">
                      <input
                        type="text"
                        placeholder={`Filter by ${field.label}...`}
                        value={field.filterValue}
                        onChange={(e) => updateFilter(field.id, e.target.value)}
                        className="filter-input"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div style={{ marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '2px', color: '#a855f7', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Code2 size={16} /> Configuration
              </h3>
              <div style={{ background: '#000', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>PORT:</span>
                <input
                  type="text"
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1rem', width: '100%', outline: 'none', fontWeight: 'bold' }}
                />
              </div>
            </div>

            <button className="btn-primary" onClick={fetchData} disabled={loading}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                <Search size={22} />
                <span style={{ fontSize: '1.1rem' }}>{loading ? 'Executing...' : 'Execute Query'}</span>
              </div>
            </button>
          </div>

          {/* Results Area */}
          <div className="results-area">
            <div>
              <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '2px', color: '#94a3b8', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Link2 size={16} /> Generated Resource URL
              </h3>
              <div className="url-box">
                <span style={{ opacity: 0.4, marginRight: '10px', color: '#fff' }}>GET</span> {getQuery()}
              </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '2px', color: '#22d3ee', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Terminal size={16} /> JSON Response
              </h3>
              <div ref={resultsRef} className="data-box">
                {loading ? (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', color: '#94a3b8' }}>
                    <div className="spinner"></div>
                    <p>Fetching data...</p>
                  </div>
                ) : error ? (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center' }}>
                    <AlertTriangle color="#ef4444" size={48} />
                    <p style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '1.1rem' }}>Connection Failed</p>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Ensure backend is running on port {port}</p>
                  </div>
                ) : data ? (
                  <pre>{JSON.stringify(data, null, 2)}</pre>
                ) : (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#334155' }}>
                    <Database size={64} style={{ marginBottom: '1.5rem', opacity: 0.2 }} />
                    <p style={{ fontSize: '1.1rem' }}>// Click fetch to see the magic...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
