import React, { useState, useEffect, useCallback } from 'react'
import { fetchCryptoNews, getNewsCategories, filterNewsByCategory } from '../../services/api/news'

const NewsModule = () => {
  const [news, setNews] = useState([])
  const [filteredNews, setFilteredNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState('All')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [apiSource, setApiSource] = useState('正在连接...')

  const categories = getNewsCategories()

  // 获取新闻数据
  const fetchNews = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      setApiSource('正在从多个源获取新闻...')
      
      const newsData = await fetchCryptoNews(30)
      
      if (newsData.length === 0) {
        throw new Error('未能从任何新闻源获取到数据')
      }
      
      // 检测主要新闻源
      const sources = [...new Set(newsData.map(item => item.source))]
      setApiSource(`来源: ${sources.slice(0, 3).join(', ')}${sources.length > 3 ? '...' : ''}`)
      
      setNews(newsData)
      setFilteredNews(filterNewsByCategory(newsData, activeCategory))
      setLastUpdated(new Date())
      
    } catch (err) {
      console.error('新闻获取失败:', err)
      setError(`新闻加载失败: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }, [activeCategory])

  // 分类筛选
  useEffect(() => {
    if (news.length > 0) {
      setFilteredNews(filterNewsByCategory(news, activeCategory))
    }
  }, [activeCategory, news])

  // 初始加载和自动刷新
  useEffect(() => {
    fetchNews()
  }, [])

  useEffect(() => {
    let interval
    if (autoRefresh) {
      interval = setInterval(fetchNews, 300000) // 5分钟自动刷新
    }
    return () => clearInterval(interval)
  }, [autoRefresh, fetchNews])

  // 格式化时间
  const formatTime = (date) => {
    const now = new Date()
    const diff = now - new Date(date)
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor(diff / (1000 * 60))
    
    if (hours > 24) {
      return `${Math.floor(hours / 24)}天前`
    } else if (hours > 0) {
      return `${hours}小时前`
    } else if (minutes > 0) {
      return `${minutes}分钟前`
    } else {
      return '刚刚'
    }
  }

  // 处理图片加载失败
  const handleImageError = (e) => {
    e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23333"/><text x="150" y="100" font-family="Arial" font-size="16" fill="white" text-anchor="middle">Crypto News</text></svg>'
  }

  return (
    <div className="news-module">
      <div className="news-header">
        <div className="header-main">
          <h2>加密货币新闻</h2>
          <div className="source-indicator">
            <span className="source-text">{apiSource}</span>
            <span className="update-time">
              {lastUpdated ? `更新: ${lastUpdated.toLocaleTimeString()}` : '正在加载...'}
            </span>
          </div>
        </div>
        
        <div className="header-controls">
          <button 
            className={`refresh-btn ${loading ? 'loading' : ''}`}
            onClick={fetchNews}
            disabled={loading}
            title="手动刷新"
          >
            {loading ? '🔄' : '🔄'}
            <span>刷新</span>
          </button>
          
          <button 
            className={`auto-refresh-btn ${autoRefresh ? 'active' : ''}`}
            onClick={() => setAutoRefresh(!autoRefresh)}
            title={autoRefresh ? '关闭自动刷新 (5分钟/次)' : '开启自动刷新'}
          >
            {autoRefresh ? '⏸️' : '▶️'}
          </button>
        </div>
      </div>

      {/* 分类标签 */}
      <div className="category-tabs">
        {categories.map(category => (
          <button
            key={category}
            className={`category-tab ${activeCategory === category ? 'active' : ''}`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* 内容区域 */}
      <div className="news-content">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>正在从多个新闻源获取最新资讯...</p>
            <p className="loading-sub">请稍候，正在实时抓取新闻内容</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p>⚠️ {error}</p>
            <p>正在尝试其他新闻源...</p>
            <button onClick={fetchNews} className="retry-btn">重新加载</button>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="no-news">
            <p>📰 当前分类暂无新闻</p>
            <p className="sub">尝试切换分类或稍后刷新</p>
          </div>
        ) : (
          <div className="news-grid">
            {filteredNews.map((item, index) => (
              <div 
                key={`${item.id}-${index}`} 
                className="news-card"
                onClick={() => window.open(item.url, '_blank', 'noopener,noreferrer')}
              >
                <div className="news-image">
                  <img 
                    src={item.image} 
                    alt={item.title}
                    onError={handleImageError}
                    loading="lazy"
                  />
                  <div className="image-overlay">
                    <span className="news-source">{item.source}</span>
                    {item.sentiment && (
                      <span className={`sentiment ${item.sentiment}`}>
                        {item.sentiment === 'positive' ? '😊' : 
                         item.sentiment === 'negative' ? '😟' : '😐'}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="news-body">
                  <h3 className="news-title">{item.title}</h3>
                  <p className="news-description">{item.description}</p>
                  
                  <div className="news-meta">
                    <span className="news-time">{formatTime(item.published_at)}</span>
                    
                    <div className="news-tags">
                      {item.categories?.slice(0, 2).map((cat, idx) => (
                        <span key={idx} className="news-tag">{cat}</span>
                      ))}
                    </div>
                  </div>
                  
                  {item.votes && (
                    <div className="news-stats">
                      <span className="votes">👍 {item.votes?.positive || 0}</span>
                      <span className="votes">👎 {item.votes?.negative || 0}</span>
                    </div>
                  )}
                  
                  {item.upvotes && (
                    <div className="reddit-stats">
                      <span className="upvotes">⬆️ {item.upvotes}</span>
                      <span className="comments">💬 {item.comments}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 数据源信息 */}
      <div className="news-footer">
        <div className="news-stats">
          <span>📊 共 {filteredNews.length} 条新闻 • {activeCategory} 分类</span>
          <span>🔄 自动刷新: {autoRefresh ? '开启' : '关闭'}</span>
        </div>
        <div className="data-notice">
          <small>数据来源: CryptoCompare • CryptoPanic • Reddit • 多源聚合</small>
          <small>点击新闻卡片查看原文</small>
        </div>
      </div>
    </div>
  )
}

export default NewsModule 