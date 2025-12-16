 // 完全无需API Key的新API集合
const NEWS_APIS = [
  // 1. CoinDesk RSS (通过公共RSS解析器)
  {
    name: 'CoinDesk RSS',
    url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.coindesk.com/arc/outboundfeeds/rss/',
    parseData: (data) => {
      if (!data.items) return []
      return data.items.slice(0, 20).map(item => ({
        id: `coindesk-${item.guid || item.link}`,
        title: item.title,
        description: cleanHTML(item.description).substring(0, 120) + '...',
        url: item.link,
        source: 'CoinDesk',
        image: getImageFromDescription(item.description) || 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
        published_at: new Date(item.pubDate),
        categories: ['News'],
        type: 'article'
      }))
    }
  },
  
  // 2. 比特币中文网 RSS
  {
    name: 'BTC China',
    url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.btcchina.com/rss',
    parseData: (data) => {
      if (!data.items) return []
      return data.items.slice(0, 15).map(item => ({
        id: `btcchina-${item.guid || item.link}`,
        title: item.title,
        description: cleanHTML(item.description).substring(0, 120) + '...',
        url: item.link,
        source: '比特币中文网',
        image: getImageFromDescription(item.description) || 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
        published_at: new Date(item.pubDate),
        categories: ['Chinese', 'News'],
        type: 'article'
      }))
    }
  },
  
  // 3. Reddit r/CryptoCurrency (无需API Key)
  {
    name: 'Reddit Crypto',
    url: 'https://www.reddit.com/r/CryptoCurrency/hot.json?limit=25',
    parseData: (data) => {
      if (!data.data?.children) return []
      return data.data.children.map(item => ({
        id: `reddit-${item.data.id}`,
        title: item.data.title,
        description: item.data.selftext?.substring(0, 100) + '...' || '查看社区讨论...',
        url: `https://reddit.com${item.data.permalink}`,
        source: 'Reddit r/CryptoCurrency',
        image: getRedditImage(item.data),
        published_at: new Date(item.data.created_utc * 1000),
        categories: ['Community'],
        upvotes: item.data.ups,
        comments: item.data.num_comments,
        type: 'discussion'
      }))
    }
  },
  
  // 4. CoinTelegraph RSS
  {
    name: 'CoinTelegraph',
    url: 'https://api.rss2json.com/v1/api.json?rss_url=https://cointelegraph.com/rss',
    parseData: (data) => {
      if (!data.items) return []
      return data.items.slice(0, 15).map(item => ({
        id: `cointelegraph-${item.guid || item.link}`,
        title: item.title,
        description: cleanHTML(item.description).substring(0, 120) + '...',
        url: item.link,
        source: 'CoinTelegraph',
        image: getImageFromDescription(item.description) || 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
        published_at: new Date(item.pubDate),
        categories: ['News'],
        type: 'article'
      }))
    }
  },
  
  // 5. 金色财经 RSS (中文)
  {
    name: 'Jinse Finance',
    url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.jinse.com/rss',
    parseData: (data) => {
      if (!data.items) return []
      return data.items.slice(0, 15).map(item => ({
        id: `jinse-${item.guid || item.link}`,
        title: item.title,
        description: cleanHTML(item.description).substring(0, 120) + '...',
        url: item.link,
        source: '金色财经',
        image: getImageFromDescription(item.description) || 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
        published_at: new Date(item.pubDate),
        categories: ['Chinese', 'News'],
        type: 'article'
      }))
    }
  },
  
  // 6. CryptoSlate RSS
  {
    name: 'CryptoSlate',
    url: 'https://api.rss2json.com/v1/api.json?rss_url=https://cryptoslate.com/feed/',
    parseData: (data) => {
      if (!data.items) return []
      return data.items.slice(0, 15).map(item => ({
        id: `cryptoslate-${item.guid || item.link}`,
        title: item.title,
        description: cleanHTML(item.description).substring(0, 120) + '...',
        url: item.link,
        source: 'CryptoSlate',
        image: getImageFromDescription(item.description) || 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
        published_at: new Date(item.pubDate),
        categories: ['News'],
        type: 'article'
      }))
    }
  },
  
  // 7. Decrypt RSS
  {
    name: 'Decrypt',
    url: 'https://api.rss2json.com/v1/api.json?rss_url=https://decrypt.co/feed',
    parseData: (data) => {
      if (!data.items) return []
      return data.items.slice(0, 15).map(item => ({
        id: `decrypt-${item.guid || item.link}`,
        title: item.title,
        description: cleanHTML(item.description).substring(0, 120) + '...',
        url: item.link,
        source: 'Decrypt',
        image: getImageFromDescription(item.description) || 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
        published_at: new Date(item.pubDate),
        categories: ['News'],
        type: 'article'
      }))
    }
  }
]

// 辅助函数
const cleanHTML = (html) => {
  if (!html) return ''
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()
}

const getImageFromDescription = (description) => {
  if (!description) return null
  const imgMatch = description.match(/<img[^>]+src="([^">]+)"/)
  return imgMatch ? imgMatch[1] : null
}

const getRedditImage = (post) => {
  // Reddit可能有的图片源
  if (post.preview?.images?.[0]?.source?.url) {
    return post.preview.images[0].source.url.replace(/&amp;/g, '&')
  }
  if (post.thumbnail?.includes('http')) {
    return post.thumbnail
  }
  // 根据subreddit类型返回默认图片
  if (post.subreddit === 'CryptoCurrency') {
    return 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop'
  }
  return null
}

// 主获取函数
export const fetchCryptoNews = async (limit = 30) => {
  console.log('开始从无需API Key的源获取新闻...')
  
  const allNews = []
  
  // 并行获取，提高速度
  const fetchPromises = NEWS_APIS.map(async (api) => {
    try {
      console.log(`尝试: ${api.name}`)
      
      const response = await fetch(api.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'application/json'
        }
      })
      
      if (!response.ok) {
        console.warn(`${api.name} 响应失败: ${response.status}`)
        return []
      }
      
      const data = await response.json()
      const newsItems = api.parseData(data) || []
      
      console.log(`✓ ${api.name}: ${newsItems.length} 条`)
      return newsItems
      
    } catch (error) {
      console.warn(`${api.name} 请求失败:`, error.message)
      return []
    }
  })
  
  try {
    const results = await Promise.allSettled(fetchPromises)
    
    results.forEach(result => {
      if (result.status === 'fulfilled' && Array.isArray(result.value)) {
        allNews.push(...result.value)
      }
    })
    
    console.log(`总计获取: ${allNews.length} 条新闻`)
    
    // 去重和排序
    const uniqueNews = removeDuplicates(allNews)
    uniqueNews.sort((a, b) => new Date(b.published_at) - new Date(a.published_at))
    
    return uniqueNews.slice(0, limit)
    
  } catch (error) {
    console.error('新闻获取失败:', error)
    return getFallbackNews()
  }
}

// 去重函数
const removeDuplicates = (newsItems) => {
  const seen = new Set()
  return newsItems.filter(item => {
    // 基于标题去重
    const key = item.title.toLowerCase().trim()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

// 备用数据
const getFallbackNews = () => {
  return [
    {
      id: 'fallback-1',
      title: '比特币价格突破重要关口，市场情绪乐观',
      description: '随着机构资金持续流入，比特币价格突破关键阻力位，市场分析师普遍看好后续走势...',
      url: 'https://www.coindesk.com',
      source: '市场快讯',
      image: 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
      published_at: new Date(),
      categories: ['Bitcoin', 'Market'],
      type: 'article'
    },
    {
      id: 'fallback-2',
      title: '以太坊2.0进展顺利，质押量持续增长',
      description: '以太坊网络升级顺利进行，验证者数量稳步增加，为网络安全性提供更强保障...',
      url: 'https://cointelegraph.com',
      source: '技术更新',
      image: 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
      published_at: new Date(Date.now() - 3600000),
      categories: ['Ethereum', 'Technology'],
      type: 'article'
    },
    {
      id: 'fallback-3',
      title: 'DeFi夏季热度不减，新协议频出',
      description: '去中心化金融领域持续创新，多个新协议推出，为用户提供更多理财选择...',
      url: 'https://decrypt.co',
      source: 'DeFi动态',
      image: 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
      published_at: new Date(Date.now() - 7200000),
      categories: ['DeFi', 'Innovation'],
      type: 'article'
    },
    {
      id: 'fallback-4',
      title: 'NFT市场呈现复苏迹象，蓝筹项目表现强劲',
      description: '在经历调整后，NFT市场出现回暖信号，头部项目交易活跃度明显提升...',
      url: 'https://www.jinse.com',
      source: 'NFT观察',
      image: 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
      published_at: new Date(Date.now() - 10800000),
      categories: ['NFT', 'Market'],
      type: 'article'
    },
    {
      id: 'fallback-5',
      title: '加密货币监管框架逐步完善',
      description: '全球主要经济体正加快加密货币监管立法，旨在平衡创新与风险防控...',
      url: 'https://cryptoslate.com',
      source: '政策动态',
      image: 'https://images.unsplash.com/photo-1620336655055-bd87c5d1d73f?w=300&h=200&fit=crop',
      published_at: new Date(Date.now() - 14400000),
      categories: ['Regulation', 'Policy'],
      type: 'article'
    }
  ]
}

// 分类和过滤函数
export const getNewsCategories = () => {
  return ['All', 'Bitcoin', 'Ethereum', 'DeFi', 'NFT', 'Market', 'Technology', 'Regulation', 'Chinese']
}

export const filterNewsByCategory = (news, category) => {
  if (category === 'All') return news
  
  const categoryMap = {
    'Bitcoin': ['bitcoin', 'btc'],
    'Ethereum': ['ethereum', 'eth'],
    'DeFi': ['defi', 'decentralized finance'],
    'NFT': ['nft', 'non-fungible token'],
    'Market': ['market', 'price', 'trading'],
    'Technology': ['technology', 'tech', 'upgrade'],
    'Regulation': ['regulation', 'policy', 'law'],
    'Chinese': ['chinese', '中文', '金色财经', '比特币中文网']
  }
  
  const keywords = categoryMap[category] || [category.toLowerCase()]
  
  return news.filter(item => {
    const searchText = `${item.title} ${item.description} ${item.categories?.join(' ') || ''}`.toLowerCase()
    return keywords.some(keyword => searchText.includes(keyword))
  })
}