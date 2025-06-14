// videoList.js - 视频列表管理功能
const VideoList = {
    currentPage: 1, // 改为从1开始
    pageSize: 12,
    totalPages: 0,
    totalCount: 0,
    currentFilter: 'all',
    isLoading: false,
      // 初始化列表页面
    init: function() {
        // 获取容器元素
        const listContainer = document.getElementById('video-list-container');
        const emptyState = document.querySelector('.list-empty');
        const notLoginContainer = document.getElementById('not-login-container');
        
        // 检查必要的容器元素是否存在
        if (!listContainer) {
            console.error('找不到 video-list-container 元素');
            return;
        }
        
        // 检查用户是否已登录
        if (!window.app || !window.app.isLoggedIn) {
            // 用户未登录，显示登录提示
            listContainer.style.display = 'none';
            if (emptyState) emptyState.style.display = 'none';
            if (notLoginContainer) {
                notLoginContainer.style.display = 'flex';
                
                // 绑定立即登录按钮事件
                const loginBtn = document.getElementById('login-now-btn');
                if (loginBtn) {
                    loginBtn.addEventListener('click', () => {
                        app.loadPage('auth');
                    });
                }
            }
            return;
        }
        
        // 用户已登录，隐藏登录提示
        if (notLoginContainer) notLoginContainer.style.display = 'none';
        if (listContainer) {
            listContainer.style.display = 'grid'; // 确保使用网格布局
            listContainer.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))'; // 重新设置网格列
        }
        
        // 获取过滤按钮
        const filterBtns = document.querySelectorAll('.filter-btn');
        
        // 绑定过滤按钮事件
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 更新活动状态
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                  // 根据过滤条件获取视频列表
                const filter = btn.dataset.filter;
                this.resetList();
                this.currentFilter = filter;
                this.fetchVideosList(filter);
            });
        });
          // 绑定创建新视频按钮事件
        const createNewBtn = document.getElementById('create-new-video-btn');
        if (createNewBtn) {
            createNewBtn.addEventListener('click', () => {
                app.loadPage('create');
            });
        }
        
        // 绑定分页控件事件
        this.bindPaginationEvents();
        
        // 初始获取全部视频
        this.resetList();
        this.currentFilter = 'all';
        this.fetchVideosList('all');
    },      // 重置列表状态
    resetList: function() {
        this.currentPage = 1;
        this.totalPages = 0;
        this.totalCount = 0;
        this.isLoading = false;
        const listContainer = document.getElementById('video-list-container');
        if (listContainer) {
            listContainer.innerHTML = '';
        }
        // 隐藏分页控件
        const paginationContainer = document.getElementById('pagination-container');
        if (paginationContainer) {
            paginationContainer.style.display = 'none';
        }
    },    // 获取视频列表数据
    fetchVideosList: async function(filter, page = null) {
        // 如果用户未登录，不执行获取操作
        if (!window.app || !window.app.isLoggedIn) {
            return;
        }
        
        // 防止重复加载
        if (this.isLoading) return;
        this.isLoading = true;
        
        // 如果指定了页码，使用指定的页码
        if (page !== null) {
            this.currentPage = page;
        }
        
        const listContainer = document.getElementById('video-list-container');
        const emptyState = document.querySelector('.list-empty');
        const paginationContainer = document.getElementById('pagination-container');
        
        // 检查必要的容器元素是否存在
        if (!listContainer) {
            console.error('找不到 video-list-container 元素');
            this.isLoading = false;
            return;
        }
        
        // 显示加载中状态
        listContainer.innerHTML = `
            <div class="list-loading">
                <div class="loader"></div>
                <p>正在加载视频列表...</p>
            </div>        `;
        listContainer.style.display = 'flex';
        listContainer.style.justifyContent = 'center';
        if (emptyState) emptyState.style.display = 'none';
        if (paginationContainer) paginationContainer.style.display = 'none';
        
        try {
            // 首先获取总数
            let countQuery = supabase.from('tasks').select('*', { count: 'exact', head: true });
            
            // 根据过滤条件添加过滤
            if (filter === 'generating') {
                countQuery = countQuery.eq('state', 2); // 生成中
            } else if (filter === 'completed') {
                countQuery = countQuery.eq('state', 1); // 成功
            } else if (filter === 'failed') {
                countQuery = countQuery.eq('state', 0); // 失败
            }
            
            const { count, error: countError } = await countQuery;
            if (countError) throw countError;
            
            this.totalCount = count || 0;
            this.totalPages = Math.ceil(this.totalCount / this.pageSize);
              // 如果没有数据，显示空状态
            if (this.totalCount === 0) {
                listContainer.innerHTML = '';
                listContainer.style.display = 'flex';
                if (emptyState) emptyState.style.display = 'flex';
                this.isLoading = false;
                return;
            }
            
            // 构建数据查询
            let dataQuery = supabase.from('tasks').select('*');
            
            // 根据过滤条件添加过滤
            if (filter === 'generating') {
                dataQuery = dataQuery.eq('state', 2); // 生成中
            } else if (filter === 'completed') {
                dataQuery = dataQuery.eq('state', 1); // 成功
            } else if (filter === 'failed') {
                dataQuery = dataQuery.eq('state', 0); // 失败
            }
            
            // 排序：生成中的排在前面，然后是按创建时间降序
            dataQuery = dataQuery.order('state', { ascending: false }).order('created_at', { ascending: false });
              // 添加分页
            const from = (this.currentPage - 1) * this.pageSize;
            const to = from + this.pageSize - 1;
            dataQuery = dataQuery.range(from, to);
            
            // 执行查询
            const { data: videoData, error: videoError } = await dataQuery;
            if (videoError) throw videoError;
            
            // 渲染视频列表
            if (!videoData || videoData.length === 0) {
                listContainer.innerHTML = '';
                listContainer.style.display = 'flex';
                if (emptyState) emptyState.style.display = 'flex';
                this.isLoading = false;
                return;
            }
            
            // 构建HTML
            let html = '';
            
            videoData.forEach(video => {
                // 确定视频状态和相应的标识
                let statusBadge = '';
                let clickAction = '';
                
                if (video.state === 2) { // 生成中
                    statusBadge = `
                        <div class="video-status generating">
                            <div class="generating-dot"></div>
                            生成中
                        </div>
                    `;
                    clickAction = `app.loadPage('progress', { taskId: '${video.id}' })`;
                } else if (video.state === 1) { // 成功
                    statusBadge = `
                        <div class="video-status completed">
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                            </svg>
                            已完成
                        </div>
                    `;
                    clickAction = `app.loadPage('detail', { videoId: '${video.id}' })`;
                } else if (video.state === 0) { // 失败
                    statusBadge = `
                        <div class="video-status failed">
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                            </svg>
                            失败
                        </div>
                    `;
                    clickAction = `app.loadPage('error', { videoId: '${video.id}' })`;
                }
                  // 获取视频缩略图 - 优先从progress字段获取第一帧
                const thumbnailUrl = this.getThumbnailUrl(video);
                
                // 格式化创建时间
                const createdAt = new Date(video.created_at);
                const timeStr = this.formatTime(createdAt);
                
                // 获取视频时长
                const durationStr = video.duration ? this.formatDuration(video.duration) : '';
                
                // 获取视频序号
                const serialNumber = video.serial_number ? `#${video.serial_number}` : '';
                
                // 构建列表项HTML
                html += `
                    <div class="list-item" data-video-id="${video.id}" onclick="${clickAction}">
                        <div class="list-thumbnail">
                            <img src="${thumbnailUrl}" alt="视频缩略图">
                            ${statusBadge}
                        </div>
                        <div class="list-info">
                            <h3 class="list-title">${video.title || '无标题视频'} </h3>
                            <div class="list-meta">
                                ${durationStr ? `<span>${durationStr}</span>` : ''}
                                <span>${timeStr}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            // 更新列表内容
            listContainer.innerHTML = html;
              // 恢复网格布局
            listContainer.style.display = 'grid';
            listContainer.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
            listContainer.style.justifyContent = 'initial';
            if (emptyState) emptyState.style.display = 'none';
            
            // 更新分页控件
            this.updatePagination();
            
            this.isLoading = false;
              } catch (error) {
            console.error('获取视频列表失败:', error);
            
            listContainer.innerHTML = `
                <div class="list-error">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                    </svg>
                    <p>加载失败，请刷新重试</p>
                </div>
            `;
            
            this.isLoading = false;
        }
    },
      // 获取视频缩略图URL - 优先从progress字段获取第一帧
    getThumbnailUrl: function(video) {
        // 优先从progress字段获取第一帧图片
        if (video.progress) {
            try {
                // 解析progress字段（可能是字符串格式的JSON）
                let progressData = video.progress;
                if (typeof progressData === 'string') {
                    progressData = JSON.parse(progressData);
                }
                
                // 确保progress是数组且有数据
                if (Array.isArray(progressData) && progressData.length > 0) {
                    // 查找第一帧的图片
                    const firstFrame = progressData.find(frame => frame.id === 'frame1' || frame.id === 'frame_1');
                    if (firstFrame && firstFrame.image) {
                        return firstFrame.image;
                    }
                    
                    // 如果没有找到frame1，使用第一个有图片的帧
                    const firstFrameWithImage = progressData.find(frame => frame.image);
                    if (firstFrameWithImage && firstFrameWithImage.image) {
                        return firstFrameWithImage.image;
                    }
                }
            } catch (error) {
                console.warn('解析progress字段失败:', error);
            }
        }
        
        // 如果progress字段没有可用的图片，使用thumbnail_url
        if (video.thumbnail_url) {
            return video.thumbnail_url;
        }
        
        // 最后使用默认缩略图
        return this.getDefaultThumbnail();
    },

    // 获取默认缩略图URL
    getDefaultThumbnail: function() {
        // 返回一个默认的占位图片URL
        return 'https://mp-8da1d608-31c6-4876-a8a5-6fb31a61e938.cdn.bspapp.com/static/Video.jpg';
    },
      // 格式化时间显示
    formatTime: function(date) {
        const now = new Date();
        
        // 获取今天的开始时间（0点0分0秒）
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        // 获取昨天的开始时间
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        // 获取前天的开始时间
        const dayBeforeYesterday = new Date(yesterday);
        dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 1);
        
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        
        // 如果是今天（从今天0点开始）
        if (date >= today) {
            return `今天 ${hours}:${minutes}`;
        }
        
        // 如果是昨天（从昨天0点到今天0点）
        if (date >= yesterday) {
            return `昨天 ${hours}:${minutes}`;
        }
        
        // 如果是前天（从前天0点到昨天0点）
        if (date >= dayBeforeYesterday) {
            return `前天 ${hours}:${minutes}`;
        }
        
        // 如果是过去7天内
        const diff = now - date;
        if (diff < 7 * 24 * 60 * 60 * 1000) {
            const days = Math.floor(diff / (24 * 60 * 60 * 1000));
            return `${days}天前`;
        }
        
        // 其他情况显示具体日期
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    },
    
    // 格式化视频时长
    formatDuration: function(seconds) {
        if (!seconds) return '';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        
        if (minutes > 0) {
            return `${minutes}分${remainingSeconds > 0 ? remainingSeconds + '秒' : ''}`;
        } else {
            return `${remainingSeconds}秒`;
        }
    },    // 绑定分页控件事件 - 现在分页是动态生成的，所以这个函数可以简化
    bindPaginationEvents: function() {
        // 分页控件现在是动态生成的，事件绑定在renderPagination函数中处理
    },// 更新分页控件 - 使用动态分页生成
    updatePagination: function() {
        const paginationContainer = document.getElementById('pagination-container');
        if (!paginationContainer) return;

        // 清空分页控件
        paginationContainer.innerHTML = '';

        // 如果没有数据或只有一页，隐藏分页控件
        if (this.totalPages <= 1) {
            paginationContainer.style.display = 'none';
            return;
        }

        // 显示分页控件
        paginationContainer.style.display = 'flex';
        paginationContainer.className = 'pagination-container';

        // 创建分页信息
        const paginationInfo = document.createElement('div');
        paginationInfo.className = 'pagination-info';
        paginationInfo.innerHTML = `
            <span>第 ${this.currentPage} 页，共 ${this.totalPages} 页 (${this.totalCount} 条记录)</span>
        `;
        paginationContainer.appendChild(paginationInfo);

        // 创建分页控件容器
        const paginationControls = document.createElement('div');
        paginationControls.className = 'pagination-controls';

        // 添加首页按钮
        const firstBtn = document.createElement('button');
        firstBtn.className = 'pagination-btn';
        firstBtn.title = '首页';
        firstBtn.innerHTML = `
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.41 16.59L13.82 12l4.59-4.59L17 6l-6 6 6 6 1.41-1.41z"/>
                <path d="M6 6h2v12H6z"/>
            </svg>
        `;
        firstBtn.disabled = this.currentPage === 1;
        if (!firstBtn.disabled) {
            firstBtn.addEventListener('click', () => {
                this.fetchVideosList(this.currentFilter, 1);
            });
        }
        paginationControls.appendChild(firstBtn);

        // 添加上一页按钮
        const prevBtn = document.createElement('button');
        prevBtn.className = 'pagination-btn';
        prevBtn.title = '上一页';
        prevBtn.innerHTML = `
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
            </svg>
        `;
        prevBtn.disabled = this.currentPage === 1;
        if (!prevBtn.disabled) {
            prevBtn.addEventListener('click', () => {
                this.fetchVideosList(this.currentFilter, this.currentPage - 1);
            });
        }
        paginationControls.appendChild(prevBtn);

        // 添加页码按钮容器
        const paginationNumbers = document.createElement('div');
        paginationNumbers.className = 'pagination-numbers';
        this.generatePageNumbers(paginationNumbers);
        paginationControls.appendChild(paginationNumbers);

        // 添加下一页按钮
        const nextBtn = document.createElement('button');
        nextBtn.className = 'pagination-btn';
        nextBtn.title = '下一页';
        nextBtn.innerHTML = `
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 6L8.59 7.41L13.17 12l-4.58 4.59L10 18l6-6z"/>
            </svg>
        `;
        nextBtn.disabled = this.currentPage === this.totalPages;
        if (!nextBtn.disabled) {
            nextBtn.addEventListener('click', () => {
                this.fetchVideosList(this.currentFilter, this.currentPage + 1);
            });
        }
        paginationControls.appendChild(nextBtn);

        // 添加末页按钮
        const lastBtn = document.createElement('button');
        lastBtn.className = 'pagination-btn';
        lastBtn.title = '末页';
        lastBtn.innerHTML = `
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M5.59 7.41L10.18 12l-4.59 4.59L7 18l6-6-6-6-1.41 1.41z"/>
                <path d="M16 6h2v12h-2z"/>
            </svg>
        `;
        lastBtn.disabled = this.currentPage === this.totalPages;
        if (!lastBtn.disabled) {
            lastBtn.addEventListener('click', () => {
                this.fetchVideosList(this.currentFilter, this.totalPages);
            });
        }
        paginationControls.appendChild(lastBtn);

        // 将控件容器添加到分页容器
        paginationContainer.appendChild(paginationControls);
    },
      // 生成页码按钮 - 简化版本
    generatePageNumbers: function(container) {
        container.innerHTML = '';
        
        const maxVisiblePages = 5; // 最多显示5个页码按钮
        const current = this.currentPage;
        const total = this.totalPages;
        
        // 确定显示的页码范围
        let startPage = Math.max(1, current - 2);
        let endPage = Math.min(total, startPage + 4);
        
        // 调整起始页码，确保显示5个页码
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }
        
        // 添加页码按钮
        for (let i = startPage; i <= endPage; i++) {
            const button = document.createElement('button');
            button.className = `pagination-number ${i === current ? 'active' : ''}`;
            button.textContent = i;
            
            if (i === current) {
                button.disabled = true;
            } else {
                button.addEventListener('click', () => {
                    this.fetchVideosList(this.currentFilter, i);
                });
            }
            
            container.appendChild(button);
        }
    },
};

// 将VideoList对象挂载到全局window对象
window.VideoList = VideoList;