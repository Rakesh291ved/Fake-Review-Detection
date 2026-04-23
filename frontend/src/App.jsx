import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, ShieldAlert, Sparkles, AlertCircle, RefreshCcw, Info, BrainCircuit, Copy, Check, Activity, Database, Cpu } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const API_BASE_URL = 'http://localhost:3001/api';

const SUSPICIOUS_MARKERS = [
  /best ever/gi, /amazing/gi, /incredible/gi, /unbelievable/gi, /magic/gi, 
  /perfect/gi, /flawless/gi, /life-changing/gi, /must-buy/gi, /must buy/gi, 
  /limited offer/gi, /regret/gi, /immediately/gi, /!!!+/g, /!!!/g, /\?\?\?+/g,
  /100% genuine/gi, /trust me/gi, /no exaggeration/gi, /everyone should buy/gi
];

function App() {
  const renderHighlightedText = (text) => {
    if (!text) return text;
    
    // Create a combined regex for all markers
    const combinedRegex = new RegExp(`(${SUSPICIOUS_MARKERS.map(r => r.source).join('|')})`, 'gi');
    
    const parts = text.split(combinedRegex);
    
    return parts.map((part, index) => {
      const isMatch = SUSPICIOUS_MARKERS.some(marker => 
        new RegExp(`^${marker.source}$`, 'i').test(part)
      );
      
      if (isMatch) {
        return <span key={index} className="highlight-fake">{part}</span>;
      }
      return part;
    });
  };

  const [review, setReview] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('single'); // 'single' or 'bulk'
  const [bulkResult, setBulkResult] = useState(null);
  const [file, setFile] = useState(null);
  const [productName, setProductName] = useState('');
  const [systemStatus, setSystemStatus] = useState(null);

  // Poll system health
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await axios.get('http://localhost:3001/health');
        setSystemStatus(response.data.services);
      } catch (err) {
        setSystemStatus({
          node_backend: 'Offline',
          ml_service: 'Offline',
          rule_engine: 'Offline',
          gemini_ai: 'Offline'
        });
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAnalyze = async () => {
    if (!review.trim()) return;
    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/analyze`, { 
        review, 
        productName: activeTab === 'product' ? productName : null 
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError('Connection failed. Make sure both Node and Flask servers are running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkUpload = async () => {
    if (!file) return;
    setIsLoading(true);
    setError('');
    setBulkResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API_BASE_URL}/analyze-bulk`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setBulkResult(response.data);
    } catch (err) {
      console.error(err);
      setError('Bulk analysis failed. Max 500 rows allowed.');
    } finally {
      setIsLoading(false);
    }
  };

  const downloadReport = () => {
    if (!bulkResult) return;
    const headers = ['Review', 'Final Score', 'ML Score', 'Rule Score', 'Verdict'];
    const rows = bulkResult.results.map(r => [
      `"${r.text.replace(/"/g, '""')}"`,
      r.score,
      r.ml_score,
      r.rule_score,
      r.is_fake ? 'FAKE' : 'GENUINE'
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "bulk_analysis_report.csv");
    document.body.appendChild(link);
    link.click();
  };

  const getScoreColor = (score) => {
    if (score > 70) return '#ef4444'; // Red
    if (score > 40) return '#f59e0b'; // Amber
    return '#10b981'; // Green
  };

  return (
    <div className="container">
      <header>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h1>Fake Review Detector</h1>
            <p className="subtitle">AI-Powered Hybrid Verification System</p>
          </div>
          <div className="system-monitor">
            <div className={`status-pill ${systemStatus?.ml_service === 'Active' ? 'online' : 'offline'}`}>
              <Cpu size={14} /> ML Engine
            </div>
            <div className={`status-pill ${systemStatus?.gemini_ai === 'Connected' ? 'online' : 'offline'}`}>
              <Activity size={14} /> AI Analysis
            </div>
            <div className={`status-pill online`}>
              <Database size={14} /> Rules
            </div>
          </div>
        </div>
      </header>

      <div className="tabs">
        <button 
          className={`tab-btn ${activeTab === 'single' ? 'active' : ''}`}
          onClick={() => setActiveTab('single')}
        >
          <Sparkles size={18} /> Single Analysis
        </button>
        <button 
          className={`tab-btn ${activeTab === 'bulk' ? 'active' : ''}`}
          onClick={() => setActiveTab('bulk')}
        >
          <BrainCircuit size={18} /> Bulk Analysis (CSV)
        </button>
        <button 
          className={`tab-btn ${activeTab === 'product' ? 'active' : ''}`}
          onClick={() => setActiveTab('product')}
        >
          <Database size={18} /> Product-Specific Check
        </button>
        <button 
          className={`tab-btn ${activeTab === 'about' ? 'active' : ''}`}
          onClick={() => setActiveTab('about')}
        >
          <Info size={18} /> System Methodology
        </button>
      </div>

      <main>
        {activeTab === 'single' || activeTab === 'product' ? (
          <>
            <div className="card">
              <div className="input-section">
                {activeTab === 'product' && (
                  <input 
                    type="text"
                    className="product-input"
                    placeholder="Enter Product Name (e.g. iPhone 15, Sony Camera)"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    style={{ marginBottom: '1rem', padding: '12px', background: 'rgba(30, 41, 59, 0.5)', border: '1px solid #334155', borderRadius: '8px', color: 'white', width: '100%' }}
                  />
                )}
                <textarea
                  placeholder={activeTab === 'product' ? "Paste the review for this specific product..." : "Paste the product review here..."}
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  className="btn-analyze"
                  onClick={handleAnalyze}
                  disabled={isLoading || !review.trim()}
                >
                  {isLoading ? (
                    <>
                      <div className="loader"></div>
                      Analyzing Patterns...
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      Analyze Authenticity
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="info-box" style={{ borderColor: 'var(--fake-red)', color: 'var(--fake-red)', display: 'flex', gap: '8px', marginTop: '1rem' }}>
                  <AlertCircle size={20} /> {error}
                </div>
              )}
            </div>

            {result && (
              <div className="result-section">
                <div className="card score-card">
                  <h3 style={{ color: 'var(--text-dim)', marginBottom: '1rem' }}>Overall Trust Score</h3>
                  <div className="gauge-container">
                    <div className="gauge-bg"></div>
                    <div 
                      className="gauge-fill" 
                      style={{ 
                        transform: `rotate(${(result.final_fake_score / 100) * 180}deg)`,
                        borderColor: getScoreColor(result.final_fake_score)
                      }}
                    ></div>
                  </div>
                  <div className="score-value" style={{ color: getScoreColor(result.final_fake_score) }}>
                    {result.final_fake_score}%
                  </div>
                  <p style={{ color: 'var(--text-dim)', marginTop: '-1rem' }}>Fake Probability</p>
                  
                  {/* FEATURE 7: Intensity Heatmap Bar */}
                  <div className="intensity-heatmap">
                    <div className="heatmap-bar">
                      <div 
                        className="heatmap-pointer" 
                        style={{ left: `${result.final_fake_score}%` }}
                      ></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                      <span>GENUINE</span>
                      <span>SUSPICIOUS</span>
                    </div>
                  </div>

                  <div className={`status-badge ${result.is_fake ? 'badge-fake' : 'badge-real'}`}>
                    {result.is_fake ? <ShieldAlert size={20} /> : <ShieldCheck size={20} />}
                    {result.is_fake ? 'Detected as Fake' : 'Likely Genuine'}
                  </div>

                  {/* FEATURE 7: Source Breakdown Pie Chart */}
                  <div className="source-breakdown">
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>Source Reliability Weight</h4>
                    <div style={{ height: '140px', width: '100%' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'ML', value: 50 },
                              { name: 'Rules', value: 20 },
                              { name: 'AI', value: 30 }
                            ]}
                            innerRadius={35}
                            outerRadius={50}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            <Cell fill="#6366f1" />
                            <Cell fill="#ec4899" />
                            <Cell fill="#f59e0b" />
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '12px' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* FEATURE 8: Product Specific Metrics */}
                  {activeTab === 'product' && result.gemini_data.status === "success" && (
                    <div className="product-metrics" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #334155' }}>
                      <div className="stat-item">
                        <span className="stat-label">Product Relevance</span>
                        <span className="stat-val" style={{ color: result.gemini_data.product_relevance > 70 ? 'var(--real-green)' : 'var(--fake-red)' }}>
                           {result.gemini_data.product_relevance}%
                        </span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Grammar Quality</span>
                        <span className="stat-val">{result.gemini_data.grammar_score}%</span>
                      </div>
                      {result.gemini_data.grammar_notes.length > 0 && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-dim)', background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '4px' }}>
                          <strong>Issues:</strong> {result.gemini_data.grammar_notes.join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="detail-card">
                  <div className="info-box">
                    <h3><BrainCircuit size={18} /> AI Analysis (XAI)</h3>
                    <p>{result.gemini_data.explanation}</p>
                    <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                      Source: <span style={{ color: result.gemini_data.status === "success" ? (result.gemini_data.is_ai_generated ? 'var(--fake-red)' : 'var(--real-green)') : 'var(--text-dim)', fontWeight: 'bold' }}>
                        {result.gemini_data.status === "success" ? (result.gemini_data.is_ai_generated ? 'AI Generated' : 'Human Written') : 'Deep Analysis Unavailable'}
                      </span>
                    </div>
                  </div>

                  {result.is_fake && (
                    <div className="info-box pattern-box">
                      <h3><ShieldAlert size={18} color="var(--fake-red)" /> Suspicious Pattern Recognition</h3>
                      <div className="highlighted-text">
                        {renderHighlightedText(result.review)}
                      </div>
                    </div>
                  )}

                  <div className="info-box rewrite-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <h3><RefreshCcw size={18} /> {result.is_fake ? 'Humanized Alternative' : 'Genuine Content Validation'}</h3>
                      {result.gemini_data.status === "success" && result.gemini_data.rewritten_review.trim() !== result.review.trim() && (
                        <button 
                          className="copy-btn"
                          onClick={() => {
                            navigator.clipboard.writeText(result.gemini_data.rewritten_review);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                          }}
                        >
                          {copied ? <Check size={16} color="var(--real-green)" /> : <Copy size={16} />}
                          <span>{copied ? 'Copied!' : 'Copy'}</span>
                        </button>
                      )}
                    </div>
                    <div className="rewrite-content">
                      {result.gemini_data.status === "success" ? (
                        result.gemini_data.rewritten_review.trim() !== result.review.trim() ? (
                          <p style={{ fontStyle: 'italic', color: 'var(--text-main)' }}>
                            "{result.gemini_data.rewritten_review}"
                          </p>
                        ) : (
                          <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                            <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                            The original content is already written in a natural, genuine style. No rewrite needed.
                          </p>
                        )
                      ) : (
                        <p style={{ color: 'var(--fake-red)', fontSize: '0.9rem', opacity: 0.8 }}>
                          <AlertCircle size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                          AI humanization is temporarily unavailable (Quota Reached). Using original text as baseline.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Info size={16} color="var(--text-dim)" />
                      <span className="stat-label">Gemini Confidence Score</span>
                    </div>
                    <span className="stat-val" style={{ color: getScoreColor(result.gemini_data.gemini_fake_score) }}>
                      {result.gemini_data.gemini_fake_score}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : activeTab === 'bulk' ? (
          <div className="bulk-analyzer">
            <div className="card">
              <div className="upload-section">
                <input 
                  type="file" 
                  accept=".csv" 
                  id="csv-upload" 
                  onChange={(e) => setFile(e.target.files[0])}
                  style={{ display: 'none' }}
                />
                <label htmlFor="csv-upload" className="dropzone">
                  <AlertCircle size={32} color="var(--accent)" />
                  <p>{file ? file.name : 'Click to upload or drag CSV file (Max 500 rows)'}</p>
                </label>
                <button 
                  className="btn-analyze" 
                  onClick={handleBulkUpload}
                  disabled={isLoading || !file}
                  style={{ width: '100%', marginTop: '1rem' }}
                >
                  {isLoading ? 'Processing Batch...' : 'Analyze Bulk Reviews'}
                </button>
              </div>
              {error && <p className="error-text">{error}</p>}
            </div>

            {bulkResult && (
              <div className="bulk-results">
                <div className="dashboard-row">
                  <div className="chart-card card">
                    <h3>Distribution Summary</h3>
                    <div className="chart-container">
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Fake', value: bulkResult.summary.fake_count },
                              { name: 'Genuine', value: bulkResult.summary.genuine_count }
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={1500}
                          >
                            <Cell fill="var(--fake-red)" />
                            <Cell fill="var(--real-green)" />
                          </Pie>
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#1e293b', 
                              border: '1px solid #475569', 
                              borderRadius: '8px',
                              color: 'white' 
                            }}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="stats-grid-bulk">
                    <div className="card stat-card">
                      <span className="stat-label">Total Analyzed</span>
                      <span className="stat-val">{bulkResult.summary.total}</span>
                    </div>
                    <div className="card stat-card">
                      <span className="stat-label">Fake Detected</span>
                      <span className="stat-val" style={{ color: 'var(--fake-red)' }}>{bulkResult.summary.fake_count}</span>
                    </div>
                    <div className="card stat-card">
                      <span className="stat-label">Genuine Count</span>
                      <span className="stat-val" style={{ color: 'var(--real-green)' }}>{bulkResult.summary.genuine_count}</span>
                    </div>
                    <div className="card stat-card">
                      <span className="stat-label">Fake %</span>
                      <span className="stat-val" style={{ color: bulkResult.summary.fake_percentage > 50 ? 'var(--fake-red)' : 'var(--text-main)' }}>
                        {bulkResult.summary.fake_percentage}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* FEATURE 7: Bulk Risk Matrix (Heatmap) */}
                <div className="card matrix-card">
                  <h3 style={{ marginBottom: '1rem' }}><Activity size={18} color="var(--accent)" /> Risk Matrix Heatmap</h3>
                  <div className="risk-matrix">
                    {bulkResult.results.map((r, i) => (
                      <div 
                        key={i} 
                        className="matrix-tile"
                        style={{ 
                          backgroundColor: getScoreColor(r.score),
                          opacity: 0.8 + (r.score / 500)
                        }}
                        title={`Review #${i+1}: ${r.score}% Fake Probability`}
                      ></div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                    <span>🟩 Genuine</span>
                    <span>🟨 Suspicious</span>
                    <span>🟥 Fake</span>
                  </div>
                </div>

                <div className="card table-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>Review Batch Analysis</h3>
                    <button className="copy-btn" onClick={downloadReport}>
                      <RefreshCcw size={16} /> Download Report
                    </button>
                  </div>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Review Snippet</th>
                          <th>Trust Score</th>
                          <th>Verdict</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bulkResult.results.map((r, i) => (
                          <tr key={i}>
                            <td title={r.text}>{r.text.substring(0, 100)}...</td>
                            <td style={{ color: getScoreColor(r.score) }}>{r.score}%</td>
                            <td>
                              <span className={`mini-badge ${r.is_fake ? 'badge-fake' : 'badge-real'}`}>
                                {r.is_fake ? 'FAKE' : 'REAL'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="about-section">
            <div className="card about-hero">
              <h2><ShieldCheck size={32} color="var(--accent)" /> Hybrid Detection Architecture</h2>
              <p>Our system utilizes a three-tier verification process to ensure the highest accuracy in detecting fraudulent digital content.</p>
            </div>
            
            <div className="about-grid">
              <div className="card method-card">
                <div className="icon-header">
                  <Cpu size={28} color="#6366f1" />
                  <h3>ML Engine</h3>
                </div>
                <p className="detail-text">
                  The <strong>Core Classifier</strong>. Built using a Supervised Machine Learning approach (Logistic Regression), this engine has been trained on over 40,000 labeled reviews. It analyzes the "DNA" of the text, looking for word frequency distributions and structural patterns that are statistically rare in genuine human reviews.
                </p>
                <ul className="feature-list">
                  <li>TF-IDF Vectorization</li>
                  <li>Statistical Probability Mapping</li>
                  <li>Linguistic Anomaly Detection</li>
                </ul>
              </div>

              <div className="card method-card">
                <div className="icon-header">
                  <BrainCircuit size={28} color="#f59e0b" />
                  <h3>AI Analysis</h3>
                </div>
                <p className="detail-text">
                  The <strong>Reasoning Layer</strong>. Powered by state-of-the-art LLMs (Gemini Pro), this engine performs Deep Semantic analysis. It evaluates the "Humanity" of the text—looking for lack of experiential detail, cognitive biases, and logical inconsistencies that automated review bots often exhibit.
                </p>
                <ul className="feature-list">
                  <li>Contextual Reasoned Analysis</li>
                  <li>XAI (Explainable AI) Output</li>
                  <li>Semantic Logic Verification</li>
                </ul>
              </div>

              <div className="card method-card">
                <div className="icon-header">
                  <ShieldCheck size={28} color="#ec4899" />
                  <h3>Rules Engine</h3>
                </div>
                <p className="detail-text">
                  The <strong>Baseline Sentinel</strong>. A deterministic logic layer designed to catch "Review Farm" signatures. It flags aggressive marketing language, abnormal punctuation clusters, and repetitive content signatures that are hard-coded markers of low-quality spam.
                </p>
                <ul className="feature-list">
                  <li>Pattern Matching Heuristics</li>
                  <li>Hyperbole Detection</li>
                  <li>Repetitive Signature ID</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <footer style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-dim)', fontSize: '0.8rem' }}>
        &copy; 2026 AI-Powered Explainable Fake Review Detection System
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --text-dim: #94a3b8;
          --text-main: #f8fafc;
          --fake-red: #ef4444;
          --real-green: #10b981;
          --accent: #6366f1;
        }
      `}} />
    </div>
  );
}

export default App;
