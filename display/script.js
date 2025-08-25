// 视频数据 - 模拟数据
const videosData = [
    {
        id: 1,
        title: "函数极值",
        url: "https://oss.scenext.cn/display/video/1%E5%87%BD%E6%95%B0%E6%9E%81%E5%80%BC.mp4",
        thumbnail: "",
        tags: ["高数", "数学", "基础"],
        description: "",
        category: "高数"
    },{
        id: 2,
        title: "导数",
        url: "https://oss.scenext.cn/display/video/2%E5%AF%BC%E6%95%B0.mp4",
        thumbnail: "",
        tags: ["高数", "数学", "基础"],
        description: "",
        category: "高数"
    },{
        id: 3,
        title: "长方形面积和周长",
        url: "https://oss.scenext.cn/display/video/3%E9%95%BF%E6%96%B9%E5%BD%A2%E9%9D%A2%E7%A7%AF%E5%92%8C%E5%91%A8%E9%95%BF.mp4",
        thumbnail: "",
        tags: ["初等数学", "基础"],
        description: "",
        category: "初等数学"
    },{
        id: 4,
        title: "回溯算法",
        url: "https://oss.scenext.cn/display/video/4%E5%9B%9E%E6%BA%AF%E7%AE%97%E6%B3%95.mp4",
        thumbnail: "",
        tags: ["数据结构", "算法","其它"],
        description: "",
        category: "其它"
    },{
        id: 5,
        title: "苹果广告制作",
        url: "https://oss.scenext.cn/display/video/5%E8%8B%B9%E6%9E%9C%E5%B9%BF%E5%91%8A.mp4",
        thumbnail: "",
        tags: ["广告制作","其它"],
        description: "",
        category: "其它"
    },{
        id: 6,
        title: "泰勒展开",
        url: "https://oss.scenext.cn/display/video/6%E6%B3%B0%E5%8B%92%E5%B1%95%E5%BC%80.mp4",
        thumbnail: "",
        tags: ["高数"],
        description: "",
        category: "高数"
    },{
        id: 7,
        title: "竹子精神",
        url: "https://oss.scenext.cn/display/video/7%E7%AB%B9%E5%AD%90%E7%B2%BE%E7%A5%9E.mp4",
        thumbnail: "",
        tags: ["语文","阅读题"],
        description: "",
        category: "语文"
    },{
        id: 8,
        title: "傅里叶级数",
        url: "https://oss.scenext.cn/display/video/8%E5%82%85%E9%87%8C%E5%8F%B6%E7%BA%A7%E6%95%B0.mp4",
        thumbnail: "",
        tags: ["高数","傅里叶级数"],
        description: "",
        category: "高数"
    },{
        id: 9,
        title: "正方体",
        url: "https://oss.scenext.cn/display/video/9%E6%AD%A3%E6%96%B9%E4%BD%93.mp4",
        thumbnail: "",
        tags: ["初等数学","三维"],
        description: "",
        category: "初等数学"
    },{
        id: 10,
        title: "先有鸡还是先有蛋",
        url: "https://oss.scenext.cn/display/video/10%E5%85%88%E6%9C%89%E9%B8%A1%E8%BF%98%E6%98%AF%E8%9B%8B.mp4",
        thumbnail: "",
        tags: ["通识"],
        description: "",
        category: "通识"
    },{
        id: 11,
        title: "傅里叶分析",
        url: "https://oss.scenext.cn/display/video/11%E5%82%85%E9%87%8C%E5%8F%B6%E5%88%86%E6%9E%90.mp4",
        thumbnail: "",
        tags: ["高数","傅里叶级数"],
        description: "",
        category: "高数"
    },{
        id: 12,
        title: "光的本质是什么",
        url: "https://oss.scenext.cn/display/video/12%E5%85%89%E7%9A%84%E6%9C%AC%E8%B4%A8%E6%98%AF%E4%BB%80%E4%B9%88.mp4",
        thumbnail: "",
        tags: ["通识"],
        description: "",
        category: "通识"
    },{
        id: 13,
        title: "学校采购问题",
        url: "https://oss.scenext.cn/display/video/13%E5%AD%A6%E6%A0%A1%E9%87%87%E8%B4%AD%E9%97%AE%E9%A2%98.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 14,
        title: "摸球",
        url: "https://oss.scenext.cn/display/video/14%E6%91%B8%E7%90%83.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 15,
        title: "小学数学题",
        url: "https://oss.scenext.cn/display/video/15%E5%B0%8F%E5%AD%A6%E6%95%B0%E5%AD%A6.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 16,
        title: "称重问题",
        url: "https://oss.scenext.cn/display/video/16%E7%A7%B0%E9%87%8D%E9%97%AE%E9%A2%98.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 17,
        title: "小学数学题",
        url: "https://oss.scenext.cn/display/video/17%E5%B0%8F%E5%AD%A6%E6%95%B0%E5%AD%A6.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 18,
        title: "25年高考作文题",
        url: "https://oss.scenext.cn/display/video/18%E9%AB%98%E8%80%83%E4%BD%9C%E6%96%8725%E5%B9%B4.mp4",
        thumbnail: "",
        tags: ["语文","高考作文"],
        description: "",
        category: "语文"
    },{
        id: 19,
        title: "找次品",
        url: "https://oss.scenext.cn/display/video/19%E6%89%BE%E6%AC%A1%E5%93%81.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 20,
        title: "什么是完全数",
        url: "https://oss.scenext.cn/display/video/20%E4%BB%80%E4%B9%88%E6%98%AF%E5%AE%8C%E5%85%A8%E6%95%B0.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 21,
        title: "25年高考作文一卷",
        url: "https://oss.scenext.cn/display/video/21%E8%AF%AD%E6%96%8725%E9%AB%98%E8%80%83%E4%B8%80%E5%8D%B7%E4%BD%9C%E6%96%87.mp4",
        thumbnail: "",
        tags: ["语文","高考作文"],
        description: "",
        category: "语文"
    },{
        id: 22,
        title: "小学数学趣味问题",
        url: "https://oss.scenext.cn/display/video/22%E5%B0%8F%E5%AD%A6%E6%95%B0%E5%AD%A6%E8%B6%A3%E5%91%B3%E9%97%AE%E9%A2%98.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 23,
        title: "猜数游戏",
        url: "https://oss.scenext.cn/display/video/23%E7%8C%9C%E6%95%B0%E6%B8%B8%E6%88%8F.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 24,
        title: "因数填空题",
        url: "https://oss.scenext.cn/display/video/24%E5%9B%A0%E6%95%B0%E5%A1%AB%E7%A9%BA%E9%A2%98.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 25,
        title: "25年高考数学逐题精讲",
        url: "https://oss.scenext.cn/display/video/25%E9%AB%98%E8%80%83%E6%95%B0%E5%AD%A625%E5%B9%B4%E9%80%90%E9%A2%98%E7%B2%BE%E8%AE%B2.mp4",
        thumbnail: "",
        tags: ["初等数学","高考"],
        description: "",
        category: "初等数学"
    },{
        id: 26,
        title: "为什么飞机能上天",
        url: "https://oss.scenext.cn/display/video/26%E4%B8%BA%E4%BB%80%E4%B9%88%E9%A3%9E%E6%9C%BA%E8%83%BD%E4%B8%8A%E5%A4%A9.mp4",
        thumbnail: "",
        tags: ["通识"],
        description: "",
        category: "通识"
    },{
        id: 27,
        title: "为什么火柴能点燃",
        url: "https://oss.scenext.cn/display/video/27%E4%B8%BA%E4%BB%80%E4%B9%88%E7%81%AB%E6%9F%B4%E8%83%BD%E7%82%B9%E7%87%83.mp4",
        thumbnail: "",
        tags: ["通识"],
        description: "",
        category: "通识"
    },{
        id: 28,
        title: "长方形周长公式",
        url: "https://oss.scenext.cn/display/video/28%E9%95%BF%E6%96%B9%E5%BD%A2%E5%91%A8%E9%95%BF%E5%85%AC%E5%BC%8F.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 29,
        title: "萤火虫为什么会发光",
        url: "https://oss.scenext.cn/display/video/29%E8%90%A4%E7%81%AB%E8%99%AB%E4%B8%BA%E4%BB%80%E4%B9%88%E4%BC%9A%E5%8F%91%E5%85%89.mp4",
        thumbnail: "",
        tags: ["通识"],
        description: "",
        category: "通识"
    },{
        id: 30,
        title: "为什么水能灭火",
        url: "https://oss.scenext.cn/display/video/30%E4%B8%BA%E4%BB%80%E4%B9%88%E6%B0%B4%E8%83%BD%E7%81%AD%E7%81%AB.mp4",
        thumbnail: "",
        tags: ["通识"],
        description: "",
        category: "通识"
    },{
        id: 31,
        title: "找次品",
        url: "https://oss.scenext.cn/display/video/31%E6%89%BE%E6%AC%A1%E5%93%81.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 32,
        title: "平行四边形面积",
        url: "https://oss.scenext.cn/display/video/32%E5%B9%B3%E8%A1%8C%E5%9B%9B%E8%BE%B9%E5%BD%A2%E9%9D%A2%E7%A7%AF.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 33,
        title: "三角形公式推导",
        url: "https://oss.scenext.cn/display/video/33%E4%B8%89%E8%A7%92%E5%BD%A2%E5%85%AC%E5%BC%8F%E6%8E%A8%E5%AF%BC.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 34,
        title: "圆的周长公式",
        url: "https://oss.scenext.cn/display/video/34%E5%9C%86%E7%9A%84%E5%91%A8%E9%95%BF%E5%85%AC%E5%BC%8F.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 35,
        title: "圆的面积公式",
        url: "https://oss.scenext.cn/display/video/35%E5%9C%86%E7%9A%84%E9%9D%A2%E7%A7%AF%E5%85%AC%E5%BC%8F.mp4",
        thumbnail: "",
        tags: ["初等数学"],
        description: "",
        category: "初等数学"
    },{
        id: 36,
        title: "写作文",
        url: "https://oss.scenext.cn/display/video/36%E5%86%99%E4%BD%9C%E6%96%87.mp4",
        thumbnail: "",
        tags: ["语文","写作"],
        description: "",
        category: "语文"
    },
    
];

// 自动生成视频缩略图的函数（优化版）
function generateVideoThumbnail(videoUrl, callback, retryCount = 0) {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.preload = 'metadata';
    video.muted = true;
    video.style.display = 'none';
    
    let hasCallback = false;
    let timeoutId;
    
    const cleanup = () => {
        if (timeoutId) clearTimeout(timeoutId);
        if (video.parentNode) video.remove();
    };
    
    const handleSuccess = (thumbnailUrl) => {
        if (hasCallback) return;
        hasCallback = true;
        cleanup();
        callback(thumbnailUrl);
    };
    
    const handleError = () => {
        if (hasCallback) return;
        hasCallback = true;
        cleanup();
        
        if (retryCount < 1) { // 减少重试次数
            setTimeout(() => {
                generateVideoThumbnail(videoUrl, callback, retryCount + 1);
            }, 500);
        } else {
            const fallbackThumbnail = generateFallbackThumbnail();
            callback(fallbackThumbnail);
        }
    };
    
    video.addEventListener('loadedmetadata', function() {
        if (hasCallback) return;
        // 快速定位到视频开始3秒处
        video.currentTime = Math.min(3, video.duration * 0.1);
    });
    
    video.addEventListener('seeked', function() {
        if (hasCallback) return;
        try {
            const canvas = document.createElement('canvas');
            const targetWidth = 320;
            const targetHeight = 180;
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            
            const ctx = canvas.getContext('2d');
            
            // 简化的绘制逻辑
            ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
            
            const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.7); // 降低质量以提高速度
            handleSuccess(thumbnailUrl);
            
        } catch (error) {
            console.error('生成缩略图时出错:', error);
            handleError();
        }
    });
    
    video.addEventListener('error', handleError);
    
    // 减少超时时间
    timeoutId = setTimeout(() => {
        console.log('视频加载超时:', videoUrl);
        handleError();
    }, 5000); // 5秒超时
    
    document.body.appendChild(video);
    video.src = videoUrl;
}

// 生成备用缩略图的函数
// 生成备用缩略图的函数（优化版）
let cachedFallbackThumbnail = null;

function generateFallbackThumbnail() {
    // 使用缓存以提高性能
    if (cachedFallbackThumbnail) {
        return cachedFallbackThumbnail;
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    
    // 绘制渐变背景
    const gradient = ctx.createLinearGradient(0, 0, 320, 180);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 320, 180);
    
    // 绘制播放图标
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(130, 60);
    ctx.lineTo(190, 90);
    ctx.lineTo(130, 120);
    ctx.closePath();
    ctx.fill();
    
    // 添加文字
    ctx.fillStyle = 'white';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('教学视频', 160, 150);
    
    // 缓存结果
    cachedFallbackThumbnail = canvas.toDataURL('image/jpeg', 0.8);
    return cachedFallbackThumbnail;
}

// 缓存缩略图
const thumbnailCache = new Map();

// 缩略图生成队列管理
const thumbnailQueue = [];
let activeGenerations = 0;
const MAX_CONCURRENT_GENERATIONS = 2; // 限制同时生成的缩略图数量

// 懒加载观察器
let thumbnailObserver;

// 初始化懒加载观察器
function initThumbnailLazyLoading() {
    if ('IntersectionObserver' in window) {
        thumbnailObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const card = entry.target;
                    const videoId = card.getAttribute('data-video-id');
                    const video = videosData.find(v => v.id == videoId);
                    
                    if (video) {
                        generateThumbnailForCard(card, video);
                        thumbnailObserver.unobserve(card);
                    }
                }
            });
        }, {
            rootMargin: '100px' // 提前100px开始加载
        });
    }
}

// 为卡片生成缩略图
function generateThumbnailForCard(card, video) {
    const thumbnailImg = card.querySelector('.thumbnail-img');
    const loadingIndicator = card.querySelector('.loading-indicator');
    
    // 检查缓存
    if (thumbnailCache.has(video.url)) {
        thumbnailImg.src = thumbnailCache.get(video.url);
        return;
    }
    
    // 显示加载指示器
    loadingIndicator.style.display = 'block';
    
    // 添加到队列
    thumbnailQueue.push({
        video,
        thumbnailImg,
        loadingIndicator
    });
    
    processNextThumbnail();
}

// 处理队列中的下一个缩略图
function processNextThumbnail() {
    if (activeGenerations >= MAX_CONCURRENT_GENERATIONS || thumbnailQueue.length === 0) {
        return;
    }
    
    const { video, thumbnailImg, loadingIndicator } = thumbnailQueue.shift();
    activeGenerations++;
    
    generateVideoThumbnail(video.url, (thumbnailUrl) => {
        thumbnailImg.src = thumbnailUrl;
        loadingIndicator.style.display = 'none';
        // 缓存缩略图
        thumbnailCache.set(video.url, thumbnailUrl);
        
        activeGenerations--;
        // 处理队列中的下一个
        setTimeout(processNextThumbnail, 100); // 小延迟避免阻塞
    });
}

// DOM 元素
const videosGrid = document.getElementById('videosGrid');
const filterBtns = document.querySelectorAll('.filter-btn');
const modal = document.getElementById('videoModal');
const modalVideo = document.getElementById('modalVideo');
const modalTitle = document.getElementById('modalTitle');
const modalTags = document.getElementById('modalTags');
const modalDescription = document.getElementById('modalDescription');
const closeModal = document.getElementById('closeModal');

// 当前筛选类别
let currentCategory = 'all';

// 初始化页面
document.addEventListener('DOMContentLoaded', function() {
    initThumbnailLazyLoading(); // 初始化懒加载
    renderVideos();
    setupEventListeners();
});

// 渲染视频卡片
function renderVideos(category = 'all') {
    // 显示加载状态
    videosGrid.innerHTML = '<div class="loading"><div class="spinner"></div>正在加载视频...</div>';
    
    // 模拟加载延迟
    setTimeout(() => {
        const filteredVideos = category === 'all' 
            ? videosData 
            : videosData.filter(video => video.tags.includes(category));
        
        if (filteredVideos.length === 0) {
            videosGrid.innerHTML = '<div class="loading">暂无该类别的视频</div>';
            return;
        }
        
        videosGrid.innerHTML = '';
        
        filteredVideos.forEach((video, index) => {
            const videoCard = createVideoCard(video);
            videoCard.style.animationDelay = `${index * 0.1}s`;
            videosGrid.appendChild(videoCard);
        });
    }, 300);
}

// 创建视频卡片
function createVideoCard(video) {
    const card = document.createElement('div');
    card.className = 'video-card fade-in';
    card.setAttribute('data-video-id', video.id);
    
    // 创建更美观的占位符缩略图
    const placeholderThumbnail = generateFallbackThumbnail();
    
    card.innerHTML = `
        <div class="video-thumbnail">
            <img src="${placeholderThumbnail}" alt="${video.title}" style="width: 100%; height: 100%; object-fit: cover;" class="thumbnail-img">
            <div class="play-button">
                <i class="fas fa-play"></i>
            </div>
            <div class="loading-indicator" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; font-size: 12px; display: none;">
                生成缩略图中...
            </div>
        </div>
        <div class="video-content">
            <h3 class="video-title">${video.title}</h3>
            <div class="video-tags">
                ${video.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
            <p class="video-description">${video.description}</p>
        </div>
    `;
    
    // 如果支持懒加载，添加到观察器
    if (thumbnailObserver) {
        thumbnailObserver.observe(card);
    } else {
        // 如果不支持懒加载，直接生成缩略图（但延迟执行）
        setTimeout(() => {
            generateThumbnailForCard(card, video);
        }, 100);
    }
    
    // 添加点击事件
    card.addEventListener('click', () => openVideoModal(video));
    
    return card;
}

// 打开视频模态框
function openVideoModal(video) {
    modalTitle.textContent = video.title;
    modalVideo.src = video.url;
    modalTags.innerHTML = video.tags.map(tag => `<span class="tag">${tag}</span>`).join('');
    modalDescription.textContent = video.description;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // 播放视频
    modalVideo.play().catch(e => {
        console.log('自动播放被阻止，用户需要手动播放');
    });
}

// 关闭视频模态框
function closeVideoModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    modalVideo.pause();
    modalVideo.src = '';
}

// 设置事件监听器
function setupEventListeners() {
    // 筛选按钮事件
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // 移除所有活动状态
            filterBtns.forEach(b => b.classList.remove('active'));
            // 添加当前按钮的活动状态
            e.target.classList.add('active');
            
            // 获取筛选类别
            const category = e.target.getAttribute('data-category');
            currentCategory = category;
            
            // 渲染筛选后的视频
            renderVideos(category);
        });
    });
    
    // 模态框关闭事件
    closeModal.addEventListener('click', closeVideoModal);
    
    // 点击模态框外部关闭
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeVideoModal();
        }
    });
    
    // ESC键关闭模态框
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            closeVideoModal();
        }
    });
    
    // 防止视频点击时冒泡到模态框
    modalVideo.addEventListener('click', (e) => {
        e.stopPropagation();
    });
}

// 搜索功能（可选扩展）
function searchVideos(searchTerm) {
    const filteredVideos = videosData.filter(video => 
        video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        video.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        video.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    
    videosGrid.innerHTML = '';
    filteredVideos.forEach((video, index) => {
        const videoCard = createVideoCard(video);
        videoCard.style.animationDelay = `${index * 0.1}s`;
        videosGrid.appendChild(videoCard);
    });
}

// 懒加载优化（可选）
function lazyLoadVideos() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img.lazy').forEach(img => {
        observer.observe(img);
    });
}

// 响应式优化
function handleResize() {
    // 在移动设备上优化视频播放
    if (window.innerWidth <= 768) {
        // 移动设备优化代码
        document.querySelectorAll('video').forEach(video => {
            video.setAttribute('playsinline', '');
        });
    }
}

// 移动设备触摸优化
function setupMobileOptimizations() {
    // 检测是否为移动设备
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
        // 添加移动设备类名
        document.body.classList.add('mobile-device');
        
        // 优化触摸滚动
        document.addEventListener('touchstart', function() {}, {passive: true});
        document.addEventListener('touchmove', function() {}, {passive: true});
        
        // 阻止双击缩放（在视频卡片上）
        document.querySelectorAll('.video-card').forEach(card => {
            card.addEventListener('touchend', function(e) {
                e.preventDefault();
            });
        });
    }
    
    // 优化模态框在移动设备上的行为
    const modal = document.getElementById('videoModal');
    if (modal) {
        modal.addEventListener('touchmove', function(e) {
            // 防止模态框背景滚动
            if (e.target === modal) {
                e.preventDefault();
            }
        }, {passive: false});
    }
}

// 自适应网格布局优化
function optimizeGridLayout() {
    const grid = document.getElementById('videosGrid');
    const cards = grid.querySelectorAll('.video-card');
    const containerWidth = grid.offsetWidth;
    
    // 根据屏幕宽度动态调整网格
    if (containerWidth < 576) {
        grid.style.gridTemplateColumns = '1fr';
    } else if (containerWidth < 768) {
        grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
    } else if (containerWidth < 992) {
        grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
    } else if (containerWidth < 1200) {
        grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
    } else {
        grid.style.gridTemplateColumns = 'repeat(4, 1fr)';
    }
}

// 视频播放器移动端优化
function setupVideoPlayerOptimization() {
    const video = document.getElementById('modalVideo');
    
    video.addEventListener('loadedmetadata', function() {
        // 在移动设备上自动调整视频尺寸
        if (window.innerWidth <= 768) {
            video.style.width = '100%';
            video.style.height = 'auto';
            video.setAttribute('playsinline', '');
            video.setAttribute('webkit-playsinline', '');
        }
    });
    
    // 添加触摸控制
    let touchStartX = 0;
    let touchStartY = 0;
    
    video.addEventListener('touchstart', function(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, {passive: true});
    
    video.addEventListener('touchend', function(e) {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        // 左右滑动控制进度（在移动设备上）
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
            const duration = video.duration;
            const currentTime = video.currentTime;
            const seekTime = deltaX > 0 ? Math.min(currentTime + 10, duration) : Math.max(currentTime - 10, 0);
            video.currentTime = seekTime;
        }
    }, {passive: true});
}

// 导航菜单移动端优化
function setupMobileNavigation() {
    const nav = document.querySelector('.nav');
    let isScrolling = false;
    
    // 添加水平滚动指示器
    if (window.innerWidth <= 575) {
        nav.style.position = 'relative';
        
        // 检查是否需要滚动
        if (nav.scrollWidth > nav.clientWidth) {
            nav.classList.add('scrollable');
        }
    }
}

window.addEventListener('resize', function() {
    handleResize();
    optimizeGridLayout();
    setupMobileNavigation();
});

// 初始化所有优化
document.addEventListener('DOMContentLoaded', function() {
    handleResize();
    setupMobileOptimizations();
    optimizeGridLayout();
    setupVideoPlayerOptimization();
    setupMobileNavigation();
});

// 在窗口加载完成后再次优化
window.addEventListener('load', function() {
    optimizeGridLayout();
});
