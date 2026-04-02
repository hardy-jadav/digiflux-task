import React, { useState, useEffect } from 'react'
import { useStore } from '../../store'
import { useAIInsight } from '../../hooks/useAIInsight'
import { InsightPanel } from '../../components/ui/InsightPanel'
import { Skeleton } from '../../components/ui/Skeleton'
import { Badge } from '../../components/ui/Badge'
import { NEWS_CATEGORIES } from '../../utils/constants'

const GNEWS_KEY = import.meta.env.VITE_GNEWS_API_KEY

async function fetchGNews(category) {
  const topic = category === 'All' ? 'breaking-news' :
    category === 'Technology' ? 'technology' :
    category === 'Finance' ? 'business' :
    category === 'Health' ? 'health' :
    category === 'Sports' ? 'sports' : 'world'

  const url = `https://gnews.io/api/v4/top-headlines?topic=${topic}&lang=en&max=8&apikey=${GNEWS_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('GNews API error')
  const data = await res.json()
  return data.articles.map((a, i) => ({
    id: i + 1,
    category,
    title: a.title,
    source: a.source.name,
    time: new Date(a.publishedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    excerpt: a.description || '',
    url: a.url,
    image: a.image || null,
  }))
}

function ArticleCard({ article, isRead, onRead, light }) {
  const categoryColors = {
    Technology: 'blue',
    Finance: 'green',
    Health: 'red',
    World: 'violet',
    Sports: 'amber',
    All: 'slate',
  }

  return (
    <div
      className={`flex gap-3 py-3 border-b last:border-0 transition-opacity
        ${isRead ? 'opacity-60' : ''}
        ${light ? 'border-gray-100' : 'border-slate-800'}
      `}
    >
      {article.image && (
        <img
          src={article.image}
          alt=""
          className={`w-16 h-16 rounded-lg object-cover shrink-0 ${light ? 'bg-gray-100' : 'bg-slate-800'}`}
          onError={e => { e.target.style.display = 'none' }}
        />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <Badge color={categoryColors[article.category] || 'slate'}>
            {article.category}
          </Badge>
          <span className={`text-xs ${light ? 'text-gray-400' : 'text-slate-600'}`}>{article.source}</span>
          <span className={`text-xs ${light ? 'text-gray-300' : 'text-slate-700'}`}>·</span>
          <span className={`text-xs ${light ? 'text-gray-400' : 'text-slate-600'}`}>{article.time}</span>
        </div>
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onRead(article.id)}
          className={`text-sm font-medium transition-colors line-clamp-2 leading-snug
            ${light ? 'text-gray-800 hover:text-blue-600' : 'text-slate-200 hover:text-blue-400'}`}
        >
          {article.title}
        </a>
        {article.excerpt && (
          <p className={`text-xs mt-0.5 line-clamp-1 ${light ? 'text-gray-400' : 'text-slate-500'}`}>{article.excerpt}</p>
        )}
      </div>
    </div>
  )
}

export function NewsWidget() {
  const {
    articles: mockArticles,
    readArticles,
    newsCategory,
    newsLoading,
    setNewsCategory,
    markRead,
    setArticles,
    setNewsLoading,
    theme,
  } = useStore()

  const refreshTrigger = useStore(s => s.refreshTriggers.news)
  const [articles, setLocalArticles] = useState(mockArticles)
  const [fetchError, setFetchError] = useState(null)
  const [fetchCount, setFetchCount] = useState(0)
  const { insight, loading: insightLoading, error: insightError, fetchInsight, refresh } = useAIInsight('news')
  const light = theme === 'light'

  const filtered = newsCategory === 'All'
    ? articles
    : articles.filter(a => a.category === newsCategory)

  const unreadCount = filtered.filter(a => !readArticles.has(a.id)).length

  useEffect(() => {
    if (refreshTrigger > 0) setFetchCount(c => c + 1)
  }, [refreshTrigger])

  useEffect(() => {
    if (!GNEWS_KEY) return
    setNewsLoading(true)
    fetchGNews(newsCategory)
      .then(data => {
        setLocalArticles(data)
        setArticles(data)
        setFetchError(null)
      })
      .catch(() => {
        setFetchError('Using mock data (GNews key not set or quota reached)')
      })
      .finally(() => setNewsLoading(false))
  }, [newsCategory, fetchCount])

  useEffect(() => {
    if (!GNEWS_KEY) setLocalArticles(mockArticles)
  }, [mockArticles])

  const displayArticles = filtered.length ? filtered : mockArticles

  const handleInsight = () => {
    fetchInsight({
      articles: displayArticles.slice(0, 5).map(a => ({
        title: a.title,
        source: a.source,
        category: a.category,
      })),
    })
  }

  return (
    <div>
      <div className="flex gap-1 overflow-x-auto scrollbar-thin pb-1 mb-3">
        {NEWS_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setNewsCategory(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              newsCategory === cat
                ? 'bg-blue-600 text-white'
                : light ? 'bg-gray-100 text-gray-500 hover:text-gray-800' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
            {cat === newsCategory && unreadCount > 0 && (
              <span className="ml-1.5 bg-white/20 text-white rounded-full px-1.5 py-0.5 text-xs">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {fetchError && (
        <p className={`text-xs mb-2 px-1 ${light ? 'text-gray-400' : 'text-slate-600'}`}>ℹ️ {fetchError}</p>
      )}

      {newsLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-3 py-2">
              <Skeleton className="w-16 h-16 rounded-lg shrink-0" />
              <Skeleton lines={3} className="flex-1" />
            </div>
          ))}
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto scrollbar-thin">
          {displayArticles.map(article => (
            <ArticleCard
              key={article.id}
              article={article}
              isRead={readArticles.has(article.id)}
              onRead={markRead}
              light={light}
            />
          ))}
        </div>
      )}

      <InsightPanel
        insight={insight}
        loading={insightLoading}
        error={insightError}
        onFetch={handleInsight}
        onRefresh={() => refresh({ articles: displayArticles.slice(0, 5).map(a => ({ title: a.title })) })}
        label="Summarise Top News"
      />
    </div>
  )
}
