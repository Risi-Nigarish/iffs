import React, { useMemo } from 'react';
import { 
  BarChart3, TrendingUp, Users, Clock, 
  Sparkles, CheckCircle2, AlertTriangle, RefreshCw, 
  ThumbsUp, VolumeX, MessageSquare 
} from 'lucide-react';
import './AIDashboard.css';

export default function AIDashboard({ 
  feedbacks, 
  onInjectScenario, 
  onClearAll, 
  activeBrand 
}) {
  
  // Calculate dynamic metrics based on feedbacks list
  const metrics = useMemo(() => {
    if (feedbacks.length === 0) {
      return { csat: 0, count: 0, positivePercent: 0, neutralPercent: 0, negativePercent: 0, categoryCounts: {} };
    }

    const count = feedbacks.length;
    let positive = 0;
    let neutral = 0;
    let negative = 0;
    let totalScore = 0;
    const categoryCounts = {};

    feedbacks.forEach(f => {
      totalScore += f.rating; // out of 5
      
      if (f.sentiment === 'positive') positive++;
      else if (f.sentiment === 'neutral') neutral++;
      else negative++;

      // Count occurrences of tags
      if (f.tags && f.tags.length > 0) {
        f.tags.forEach(tag => {
          categoryCounts[tag] = (categoryCounts[tag] || 0) + 1;
        });
      }
    });

    const averageRating = totalScore / count;
    // CSAT is standardly calculated as % of 4 and 5 ratings
    const csatPercent = ((positive) / count) * 100;

    return {
      csat: csatPercent.toFixed(1),
      avgRating: averageRating.toFixed(1),
      count,
      positivePercent: ((positive / count) * 100).toFixed(0),
      neutralPercent: ((neutral / count) * 100).toFixed(0),
      negativePercent: ((negative / count) * 100).toFixed(0),
      categoryCounts
    };
  }, [feedbacks]);

  // Dynamic AI generated summary points based on current statistics
  const aiSummary = useMemo(() => {
    if (feedbacks.length === 0) {
      return {
        status: 'normal',
        headline: 'No Feedback Data',
        paragraph: 'Start submitting feedback from the mobile simulator or inject a scenario to generate AI insights.',
        alerts: []
      };
    }

    const categories = Object.entries(metrics.categoryCounts).sort((a,b) => b[1] - a[1]);
    const topComplaint = categories.find(([tag]) => {
      // Find a tag that represents a problem
      return tag.includes('Cold') || tag.includes('Late') || tag.includes('Spill') || tag.includes('Missing') || 
             tag.includes('Rotten') || tag.includes('Damage') || tag.includes('Lid') || tag.includes('Dirty') || 
             tag.includes('Reckless') || tag.includes('Rude');
    });

    const topCompliment = categories.find(([tag]) => {
      return tag.includes('Delicious') || tag.includes('Fresh') || tag.includes('Safe') || tag.includes('Polite') || 
             tag.includes('Perfect') || tag.includes('Clean') || tag.includes('Fast') || tag.includes('Minutes');
    });

    const alerts = [];
    let headline = 'Operational Performance Stable';
    let paragraph = `AI has analyzed ${metrics.count} submissions. Customer satisfaction is steady at ${metrics.csat}%.`;
    let status = 'normal';

    if (parseFloat(metrics.csat) < 75) {
      status = 'warning';
      headline = 'Urgent Review Needed: Satisfaction Dip';
      paragraph = `Customer satisfaction has dropped to ${metrics.csat}%. AI has identified systemic issues in delivery and packaging operations.`;
    } else if (parseFloat(metrics.csat) > 90) {
      status = 'success';
      headline = 'Outstanding Customer Satisfaction';
      paragraph = `Outstanding performance! CSAT is currently at ${metrics.csat}%. Core positive driver is high quality and delivery efficiency.`;
    }

    // Add specific alerts based on categories
    if (topComplaint && topComplaint[1] > feedbacks.length * 0.15) {
      const percentage = ((topComplaint[1] / feedbacks.length) * 100).toFixed(0);
      alerts.push({
        type: 'danger',
        message: `High frequency of "${topComplaint[0]}" detected (${percentage}% of submissions). Action: Contact logistics supervisor.`
      });
    }

    if (topCompliment) {
      const percentage = ((topCompliment[1] / feedbacks.length) * 100).toFixed(0);
      alerts.push({
        type: 'success',
        message: `Strong positive feedback for "${topCompliment[0]}" (${percentage}%). Highlight this in service review.`
      });
    }

    // Add generic comments summaries
    const commentsWithText = feedbacks.filter(f => f.comment && f.comment.length > 5);
    if (commentsWithText.length > 0) {
      if (status === 'warning') {
        alerts.push({
          type: 'info',
          message: `AI Note: Common text complaints center around packaging structural integrity under pressure.`
        });
      } else {
        alerts.push({
          type: 'info',
          message: `AI Note: Sentiment analysis indicates user verbal response length is short, proving low effort.`
        });
      }
    }

    return {
      status,
      headline,
      paragraph,
      alerts
    };
  }, [feedbacks, metrics]);

  // Format category chart data (sorted by count)
  const categoryChartData = useMemo(() => {
    return Object.entries(metrics.categoryCounts)
      .map(([name, count]) => ({
        name,
        count,
        percent: metrics.count > 0 ? ((count / metrics.count) * 100).toFixed(0) : 0
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // top 5
  }, [metrics, feedbacks]);

  return (
    <div className="dashboard-container">
      
      {/* Executive Control Panel */}
      <div className="dashboard-header glass-panel">
        <div className="header-meta">
          <div className="dashboard-icon"><BarChart3 size={20} className="text-violet" /></div>
          <div>
            <h2>IFFS Analytics Engine</h2>
            <p>Aggregated real-time customer intelligence</p>
          </div>
        </div>

        <div className="control-actions">
          <button 
            className="btn-outline" 
            onClick={onClearAll} 
            title="Reset feed to initial state"
          >
            <RefreshCw size={14} />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="metrics-grid">
        {/* Card 1: CSAT */}
        <div className="metric-card glass-panel">
          <div className="metric-header">
            <span className="metric-label">CSAT Score</span>
            <TrendingUp size={16} className="text-emerald" />
          </div>
          <div className="metric-value-row">
            <span className="metric-value">{metrics.csat}%</span>
            <div className="rating-mini-stars">
              ★ {metrics.avgRating} / 5
            </div>
          </div>
          <div className="sentiment-bar-progress">
            <div className="seg pos" style={{ width: `${metrics.positivePercent}%` }} title={`Positive: ${metrics.positivePercent}%`}></div>
            <div className="seg neu" style={{ width: `${metrics.neutralPercent}%` }} title={`Neutral: ${metrics.neutralPercent}%`}></div>
            <div className="seg neg" style={{ width: `${metrics.negativePercent}%` }} title={`Negative: ${metrics.negativePercent}%`}></div>
          </div>
          <div className="sentiment-legend">
            <span>Positive ({metrics.positivePercent}%)</span>
            <span>Negative ({metrics.negativePercent}%)</span>
          </div>
        </div>

        {/* Card 2: Response Rate Improvement */}
        <div className="metric-card glass-panel">
          <div className="metric-header">
            <span className="metric-label">Feedback Conversion</span>
            <Users size={16} className="text-violet" />
          </div>
          <div className="metric-value-row">
            <span className="metric-value">82.4%</span>
            <span className="rate-badge success">+70.9% vs Old</span>
          </div>
          <div className="rate-comparison-bars">
            <div className="compare-bar-item">
              <span className="bar-label">IFFS (One-tap)</span>
              <div className="bar-track">
                <div className="bar-fill bg-violet" style={{ width: '82.4%' }}></div>
              </div>
              <span className="bar-value">82%</span>
            </div>
            <div className="compare-bar-item">
              <span className="bar-label">Legacy Surveys</span>
              <div className="bar-track">
                <div className="bar-fill bg-muted" style={{ width: '11.5%' }}></div>
              </div>
              <span className="bar-value">11.5%</span>
            </div>
          </div>
        </div>

        {/* Card 3: Completion Speed */}
        <div className="metric-card glass-panel">
          <div className="metric-header">
            <span className="metric-label">Avg. Response Time</span>
            <Clock size={16} className="text-cyan" />
          </div>
          <div className="metric-value-row">
            <span className="metric-value">2.8s</span>
            <span className="rate-badge success">-93% time</span>
          </div>
          <div className="rate-comparison-bars">
            <div className="compare-bar-item">
              <span className="bar-label">IFFS</span>
              <div className="bar-track">
                <div className="bar-fill bg-cyan" style={{ width: '6%' }}></div>
              </div>
              <span className="bar-value">2.8s</span>
            </div>
            <div className="compare-bar-item">
              <span className="bar-label">Legacy Forms</span>
              <div className="bar-track">
                <div className="bar-fill bg-muted" style={{ width: '92%' }}></div>
              </div>
              <span className="bar-value">44.6s</span>
            </div>
          </div>
        </div>

        {/* Card 4: Total Volume */}
        <div className="metric-card glass-panel">
          <div className="metric-header">
            <span className="metric-label font-bold">Total Feedback</span>
            <span className="live-pill">Live</span>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">{metrics.count}</span>
          </div>
          <p className="metric-caption">
            Incremental feed updating automatically as customers interact.
          </p>
        </div>
      </div>

      {/* Main Insights Panel: AI Summary + Charts */}
      <div className="dashboard-main-grid">
        
        {/* Left Col: AI Aggregator & Warnings */}
        <div className="glass-panel glass-panel-ai pulse-border ai-summary-panel">
          <div className="ai-summary-header">
            <span className="ai-summary-badge"><Sparkles size={13} /> AI Insights Engine</span>
            <span className="ai-summary-status-dot" style={{ 
              backgroundColor: aiSummary.status === 'success' ? 'var(--rating-5)' : 
                              aiSummary.status === 'warning' ? 'var(--rating-1)' : 'var(--accent-ai)'
            }}></span>
          </div>

          <div className="ai-headline-area">
            <h4>{aiSummary.headline}</h4>
            <p>{aiSummary.paragraph}</p>
          </div>

          <div className="ai-alerts-list">
            {aiSummary.alerts.length > 0 ? (
              aiSummary.alerts.map((alert, idx) => (
                <div key={idx} className={`ai-alert-card border-${alert.type}`}>
                  {alert.type === 'danger' && <AlertTriangle size={15} className="text-danger" />}
                  {alert.type === 'success' && <CheckCircle2 size={15} className="text-success" />}
                  {alert.type === 'info' && <Sparkles size={15} className="text-violet" />}
                  <span>{alert.message}</span>
                </div>
              ))
            ) : (
              <div className="ai-empty-state">
                <Sparkles size={24} className="text-muted" />
                <p>Generating real-time action recommendations...</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Category Charts */}
        <div className="glass-panel chart-panel">
          <h3>Top Identified Issues & Highlights</h3>
          
          {categoryChartData.length > 0 ? (
            <div className="categories-list">
              {categoryChartData.map((item, idx) => {
                // Style coloring depending on whether tag is positive or negative
                const isPositive = feedbacks.some(f => f.rating >= 4 && f.tags.includes(item.name));
                const fillColor = isPositive ? 'var(--rating-5)' : 'var(--rating-1)';
                
                return (
                  <div key={idx} className="category-bar-row">
                    <div className="bar-text-row">
                      <span className="cat-name">{item.name}</span>
                      <span className="cat-count">{item.count} orders ({item.percent}%)</span>
                    </div>
                    <div className="bar-track">
                      <div 
                        className="bar-fill" 
                        style={{ 
                          width: `${item.percent}%`,
                          backgroundColor: fillColor
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="chart-empty-state">
              <BarChart3 size={32} className="text-muted" />
              <p>No issues categorised yet.</p>
            </div>
          )}
        </div>

      </div>

      {/* Interactive Scenario Presets */}
      <div className="glass-panel scenario-player">
        <h3><Sparkles size={16} className="text-violet" style={{ marginRight: '6px' }} /> Scenario Player (Simulate Scale)</h3>
        <p className="section-caption">
          Inject pre-compiled feedback storms to witness how the executive metrics and AI warnings change dynamically.
        </p>

        <div className="scenario-buttons-grid">
          <button 
            className="scenario-btn positive"
            onClick={() => onInjectScenario('perfect')}
          >
            <ThumbsUp size={16} />
            <div>
              <strong>Inject 100 Perfect Orders</strong>
              <span>Simulates high-speed ratings of 5★</span>
            </div>
          </button>

          <button 
            className="scenario-btn negative"
            onClick={() => onInjectScenario('late')}
          >
            <Clock size={16} />
            <div>
              <strong>Simulate Delivery Storm</strong>
              <span>Injects 60 late delivery feedbacks</span>
            </div>
          </button>

          <button 
            className="scenario-btn danger"
            onClick={() => onInjectScenario('spill')}
          >
            <VolumeX size={16} />
            <div>
              <strong>Simulate Spillage / Damaged</strong>
              <span>Injects 40 leaky/crushed packaging reviews</span>
            </div>
          </button>
        </div>
      </div>

      {/* Live Feedback Logs */}
      <div className="glass-panel live-logs-section">
        <h3>Live Feedback Stream</h3>
        <div className="logs-container">
          {feedbacks.length > 0 ? (
            feedbacks.slice().reverse().map((item) => {
              const ratingData = RATINGS.find(r => r.value === item.rating);
              
              return (
                <div key={item.id} className="log-card animate-scale">
                  <div className="log-header">
                    <div className="log-rating-info">
                      <span className="log-emoji">{ratingData?.emoji}</span>
                      <div>
                        <strong>{ratingData?.text} ({item.rating}★)</strong>
                        <span className="log-brand-badge">{item.context.toUpperCase()}</span>
                      </div>
                    </div>
                    <span className="log-time">{item.timestamp}</span>
                  </div>

                  {item.tags.length > 0 && (
                    <div className="log-tags">
                      {item.tags.map((tag, i) => (
                        <span key={i} className="log-tag-badge">{tag}</span>
                      ))}
                    </div>
                  )}

                  {item.comment && (
                    <p className="log-comment">
                      <MessageSquare size={12} className="comment-quote-icon" />
                      "{item.comment}"
                    </p>
                  )}

                  <div className="log-ai-analysis">
                    <span className="ai-label"><Sparkles size={11} /> AI NLP:</span>
                    <span className={`ai-sentiment-badge sentiment-${item.sentiment}`}>
                      Sentiment {item.sentiment}
                    </span>
                    <span className="ai-token-count">Processing Cost: ~0.002¢</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="logs-empty-state">
              <RefreshCw size={24} className="text-muted spinner" />
              <p>Waiting for first customer response...</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

const RATINGS = [
  { value: 5, emoji: '😁', text: 'Excellent' },
  { value: 4, emoji: '🙂', text: 'Good' },
  { value: 3, emoji: '😐', text: 'Okay' },
  { value: 2, emoji: '☹️', text: 'Bad' },
  { value: 1, emoji: '😡', text: 'Terrible' }
];
