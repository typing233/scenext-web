// videoList.js - 视频列表管理功能
const VideoList = {
    // 初始化列表页面
    init: function() {
        // 获取容器元素
        const listContainer = document.getElementById('video-list-container');
        const emptyState = document.querySelector('.list-empty');
        const notLoginContainer = document.getElementById('not-login-container');
        
        // 检查用户是否已登录
        if (!window.app || !window.app.isLoggedIn) {
            // 用户未登录，显示登录提示
            if (listContainer) listContainer.style.display = 'none';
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
        
        // 初始获取全部视频
        this.fetchVideosList('all');
    },
    
    // 获取视频列表数据
    fetchVideosList: async function(filter) {
        // 如果用户未登录，不执行获取操作
        if (!window.app || !window.app.isLoggedIn) {
            return;
        }
        
        const listContainer = document.getElementById('video-list-container');
        const emptyState = document.querySelector('.list-empty');
        
        // 显示加载中状态
        listContainer.innerHTML = `
            <div class="list-loading">
                <div class="loader"></div>
                <p>正在加载视频列表...</p>
            </div>
        `;
        listContainer.style.display = 'flex'; // 加载时使用flex布局居中显示加载信息
        listContainer.style.justifyContent = 'center';
        emptyState.style.display = 'none';
        
        try {
            // 构建查询条件
            let query = supabase.from('tasks').select('*');
            
            // 根据过滤条件添加过滤
            if (filter === 'generating') {
                query = query.eq('state', 2); // 生成中
            } else if (filter === 'completed') {
                query = query.eq('state', 1); // 成功
            } else if (filter === 'failed') {
                query = query.eq('state', 0); // 失败
            }
            
            // 排序：生成中的排在前面，然后是按创建时间降序
            query = query.order('state', { ascending: false }).order('created_at', { ascending: false });
            
            // 执行查询
            const { data, error } = await query;
            
            if (error) throw error;
            
            // 如果没有数据，显示空状态
            if (!data || data.length === 0) {
                listContainer.innerHTML = '';
                emptyState.style.display = 'flex';
                return;
            }
            
            // 渲染视频列表
            let html = '';
            
            data.forEach(video => {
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
                    // 修改失败视频的点击处理，跳转到错误详情页面
                    clickAction = `app.loadPage('error', { videoId: '${video.id}' })`;
                }
                
                // 获取视频缩略图
                const thumbnailUrl = video.thumbnail_url || this.getDefaultThumbnail();
                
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
                            <h3 class="list-title">${video.title || '无标题视频'} ${serialNumber}</h3>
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
            emptyState.style.display = 'none';
            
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
        }
    },
    
    // 获取默认缩略图URL
    getDefaultThumbnail: function() {
        // 返回一个默认的占位图片URL
        return 'https://mp-8da1d608-31c6-4876-a8a5-6fb31a61e938.cdn.bspapp.com/static/Video.jpg';
    },
    
    // 格式化时间显示
    formatTime: function(date) {
        const now = new Date();
        const diff = now - date; // 毫秒差
        
        // 如果是今天
        if (diff < 24 * 60 * 60 * 1000) {
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            return `今天 ${hours}:${minutes}`;
        }
        
        // 如果是昨天
        if (diff < 48 * 60 * 60 * 1000) {
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            return `昨天 ${hours}:${minutes}`;
        }
        
        // 如果是过去7天内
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
    }
};

// 将VideoList对象挂载到全局window对象
window.VideoList = VideoList;