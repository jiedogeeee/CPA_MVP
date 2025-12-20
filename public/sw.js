/**
 * Service Worker for PWA functionality
 * 提供离线缓存、背景同步和推送通知功能
 */

const CACHE_NAME = 'cpa-learning-app-v1'
const STATIC_CACHE_NAME = 'cpa-static-v1'
const DYNAMIC_CACHE_NAME = 'cpa-dynamic-v1'

// 需要缓存的静态资源
const STATIC_ASSETS = [
  '/',
  '/dashboard',
  '/practice',
  '/diagnosis-enhanced',
  '/learning-path-enhanced',
  '/offline',
  '/manifest.json',
  // 图标和启动页面
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/splash/splash-640x1136.png'
]

// 需要缓存的API路径
const API_CACHE_ROUTES = [
  '/api/knowledge-graph',
  '/api/personalized-path/generate',
  '/api/feedback/process-behavior',
  '/api/feedback/session-feedback'
]

// 安装事件 - 缓存静态资源
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...')
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then((cache) => {
        console.log('Caching static assets')
        return cache.addAll(STATIC_ASSETS)
      })
      .then(() => self.skipWaiting())
  )
})

// 激活事件 - 清理旧缓存
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...')
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => 
              cacheName.startsWith('cpa-') && cacheName !== CACHE_NAME
            )
            .map((cacheName) => {
              console.log('Deleting old cache:', cacheName)
              return caches.delete(cacheName)
            })
        )
      })
      .then(() => self.clients.claim())
  )
})

// 拦截网络请求
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  
  // 只处理同源请求
  if (url.origin !== location.origin) {
    return
  }

  // 处理API请求
  if (url.pathname.startsWith('/api/')) {
    return handleApiRequest(event, request)
  }
  
  // 处理页面请求
  if (request.mode === 'navigate') {
    return handlePageRequest(event, request)
  }
  
  // 处理静态资源请求
  return handleStaticRequest(event, request)
})

// 处理API请求 - 网络优先，缓存作为后备
function handleApiRequest(event, request) {
  const url = new URL(request.url)
  
  // 检查是否是需要缓存的API路径
  const shouldCache = API_CACHE_ROUTES.some(route => 
    url.pathname.startsWith(route)
  )
  
  if (!shouldCache) {
    // 不缓存的API直接走网络
    return fetch(request)
  }
  
  // 网络优先策略
  event.respondWith(
    fetch(request)
      .then((response) => {
        // 只缓存成功的GET请求
        if (response.ok && request.method === 'GET') {
          const responseClone = response.clone()
          caches.open(DYNAMIC_CACHE_NAME)
            .then((cache) => {
              cache.put(request, responseClone)
            })
        }
        return response
      })
      .catch(() => {
        // 网络失败时尝试从缓存获取
        return caches.match(request)
          .then((cachedResponse) => {
            return cachedResponse || createOfflineApiResponse(url.pathname)
          })
      })
  )
}

// 处理页面请求 - 缓存优先
function handlePageRequest(event, request) {
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse
        }
        
        // 页面不在缓存中，尝试从网络获取
        return fetch(request)
          .then((response) => {
            if (response.ok) {
              const responseClone = response.clone()
              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(request, responseClone)
                })
            }
            return response
          })
          .catch(() => {
            // 网络失败，返回离线页面
            return caches.match('/offline')
              .then((offlineResponse) => {
                return offlineResponse || createOfflineResponse()
              })
          })
      })
  )
}

// 处理静态资源请求 - 缓存优先
function handleStaticRequest(event, request) {
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse
        }
        
        // 静态资源不在缓存中，尝试从网络获取
        return fetch(request)
          .then((response) => {
            if (response.ok) {
              const responseClone = response.clone()
              caches.open(STATIC_CACHE_NAME)
                .then((cache) => {
                  cache.put(request, responseClone)
                })
            }
            return response
          })
          .catch(() => {
            // 静态资源获取失败，返回离线提示
            return new Response('离线模式下资源不可用', {
              status: 503,
              statusText: 'Service Unavailable'
            })
          })
      })
  )
}

// 创建离线页面响应
function createOfflineResponse() {
  return new Response(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>离线模式 - CPA智能学习助手</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
          padding: 20px;
          box-sizing: border-box;
          background-color: #f8fafc;
          color: #334155;
          text-align: center;
        }
        .container {
          max-width: 400px;
          padding: 40px 20px;
          background-color: white;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        h1 {
          margin: 0 0 20px;
          color: #3b82f6;
          font-size: 24px;
        }
        p {
          margin: 0 0 30px;
          line-height: 1.6;
        }
        .btn {
          display: inline-block;
          background-color: #3b82f6;
          color: white;
          text-decoration: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 500;
          transition: background-color 0.2s;
        }
        .btn:hover {
          background-color: #2563eb;
        }
        .status {
          display: inline-block;
          margin-bottom: 20px;
          padding: 6px 12px;
          background-color: #fef3c7;
          color: #92400e;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>离线模式</h1>
        <div class="status">您当前处于离线状态</div>
        <p>CPA智能学习助手正在离线模式下运行。您可以继续访问已缓存的学习内容和练习题目，但部分功能可能受限。</p>
        <a href="/" class="btn">返回首页</a>
      </div>
    </body>
    </html>
  `, {
    status: 200,
    statusText: 'OK',
    headers: {
      'Content-Type': 'text/html'
    }
  })
}

// 创建离线API响应
function createOfflineApiResponse(pathname) {
  const offlineResponses = {
    '/api/knowledge-graph': {
      success: false,
      error: '离线模式下无法获取知识图谱，请检查网络连接'
    },
    '/api/personalized-path/generate': {
      success: false,
      error: '离线模式下无法生成学习路径，请检查网络连接'
    },
    '/api/feedback/process-behavior': {
      success: false,
      error: '离线模式下无法处理学习行为，数据将暂时存储在本地'
    }
  }
  
  const defaultResponse = {
    success: false,
    error: '离线模式下此功能不可用，请检查网络连接'
  }
  
  const responseData = offlineResponses[pathname] || defaultResponse
  
  return new Response(JSON.stringify(responseData), {
    status: 503,
    statusText: 'Service Unavailable',
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

// 监听消息事件 - 用于更新缓存
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CACHE_UPDATED') {
    console.log('Updating cache:', event.data.payload)
    
    // 清理特定缓存并重新获取
    caches.open(DYNAMIC_CACHE_NAME)
      .then((cache) => {
        return cache.delete(event.data.payload.url)
      })
      .then(() => {
        return fetch(event.data.payload.url)
      })
      .then((response) => {
        return caches.open(DYNAMIC_CACHE_NAME)
          .then((cache) => {
            return cache.put(event.data.payload.url, response)
          })
      })
  }
})

// 监听推送通知
self.addEventListener('push', (event) => {
  console.log('Push notification received:', event)
  
  const options = {
    body: event.data.text || '您有新的学习提醒',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: '查看详情',
        icon: '/icons/checkmark.png'
      },
      {
        action: 'close',
        title: '关闭',
        icon: '/icons/xmark.png'
      }
    ]
  }
  
  event.waitUntil(
    self.registration.showNotification('CPA学习助手', options)
  )
})

// 监听通知点击事件
self.addEventListener('notificationclick', (event) => {
  console.log('Notification click received:', event)
  
  event.notification.close()
  
  if (event.action === 'explore') {
    // 打开应用特定页面
    event.waitUntil(
      clients.openWindow('/dashboard')
    )
  } else {
    // 打开应用首页
    event.waitUntil(
      clients.openWindow('/')
    )
  }
})