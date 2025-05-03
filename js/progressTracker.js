// progressTracker.js - 视频生成进度跟踪
const ProgressTracker = {
    // 存储不同任务的轮询间隔，格式为 {taskId: intervalId}
    intervals: {},
    
    // 初始化进度页面
    init: function(taskId) {
        if (!taskId) {
            toast.error('缺少任务ID，无法加载进度');
            app.loadPage('list');
            return;
        }
        
        console.log(`加载任务ID: ${taskId} 的生成进度`);
        app.currentTaskId = taskId;
        
        // 绑定返回按钮事件
        const backBtn = document.getElementById('back-to-list-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                // 停止轮询
                this.stopPolling(taskId);
                app.loadPage('list');
            });
        }
        
        // 监听页面切换事件，当页面切换时停止轮询
        document.addEventListener('pageLoaded', this.handlePageChange.bind(this));
        
        // 页面卸载前清理资源
        window.addEventListener('beforeunload', this.stopAllPolling.bind(this));
        
        // 获取任务详情并初始化页面
        this.fetchTaskDetails(taskId);
        
        // 设置轮询间隔，定期检查进度更新
        this.startPolling(taskId);
    },
    
    // 处理页面变化
    handlePageChange: function(event) {
        const newPage = event.detail.page;
        // 如果离开了进度页面，停止所有轮询
        if (newPage !== 'progress') {
            this.stopAllPolling();
        }
    },
    
    // 停止所有轮询任务
    stopAllPolling: function() {
        Object.keys(this.intervals).forEach(taskId => {
            this.stopPolling(taskId);
        });
    },
    
    // 开始轮询进度
    startPolling: function(taskId) {
        if (this.intervals[taskId]) {
            clearInterval(this.intervals[taskId]);
        }
        
        this.intervals[taskId] = setInterval(() => {
            this.fetchTaskDetails(taskId);

        }, 5000); // 每5秒轮询一次
    },
    
    // 停止轮询
    stopPolling: function(taskId) {
        if (this.intervals[taskId]) {
            clearInterval(this.intervals[taskId]);
            delete this.intervals[taskId];
        }
    },
    
    // 获取任务详情和进度
    fetchTaskDetails: async function(taskId) {
        try {
            // 从Supabase获取任务详情
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .eq('id', taskId)
                .single();
            console.log("正在轮询");
            if (error) throw error;
            if (!data) {
                toast.error('未找到任务数据');
                return;
            }
            
            // 更新页面UI
            this.updateProgressUI(data);
            
            // 如果任务已完成或失败，停止轮询
            if (data.state === 1 || data.state === 0) { // 1=成功，0=失败
                this.stopPolling(taskId);
            }
        } catch (error) {
            console.error('获取任务详情失败:', error);
            toast.error('获取进度信息失败，请刷新重试');
        }
    },
    
    // 更新进度页面UI
    updateProgressUI: function(taskData) {
        // 更新标题
        const progressTitle = document.querySelector('.progress-title');
        if (progressTitle) {
            progressTitle.textContent = taskData.title || '视频生成中';
        }
        
        // 获取状态和进度
        const state = taskData.state || 2; // 默认为生成中
        const progress = taskData.progress || [];
        
        // 计算总进度百分比
        let totalFrames = taskData.scenes ? taskData.scenes.length : 0;
        let completedFrames = progress.length;
        let percentComplete = totalFrames > 0 ? Math.round((completedFrames / totalFrames) * 100) : 0;
        
        // 如果任务已完成，强制设置为100%
        if (state === 1) { // 1=成功
            percentComplete = 100;
        }
        
        // 更新进度百分比
        const progressPercentage = document.querySelector('.progress-percentage');
        if (progressPercentage) {
            progressPercentage.textContent = `${percentComplete}%`;
        }
        
        // 更新进度条
        const progressBarFill = document.querySelector('.progress-bar-fill');
        if (progressBarFill) {
            progressBarFill.style.width = `${percentComplete}%`;
        }
        
        // 更新进度状态标识
        this.updateStatusBadge(state, taskData);
        
        // 更新预计剩余时间
        this.updateTimeEstimate(state, totalFrames, completedFrames);
        
        // 渲染分镜预览卡片
        this.renderFrameCards(taskData);
    },
    
    // 更新状态标识
    updateStatusBadge: function(state, taskData) {
        const progressBadge = document.querySelector('.progress-badge');
        if (!progressBadge) return;
        
        // 清除所有状态类
        progressBadge.classList.remove('generating', 'completed', 'failed');
        
        // 根据状态设置相应的类和文本
        if (state === 2) { // 生成中
            progressBadge.classList.add('generating');
            progressBadge.innerHTML = `
                <div class="generating-animation">
                    <div></div><div></div><div></div>
                </div>
                <span>正在生成</span>
            `;
        } else if (state === 1) { // 成功
            progressBadge.classList.add('completed');
            progressBadge.innerHTML = `
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                </svg>
                <span>生成完成</span>
            `;
            
            // 添加查看按钮
            setTimeout(() => {
                if (!document.querySelector('.view-video-btn')) {
                    const progressHeader = document.querySelector('.progress-header');
                    if (progressHeader) {
                        const viewBtn = document.createElement('button');
                        viewBtn.className = 'view-video-btn';
                        viewBtn.innerHTML = `
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                            </svg>
                            查看视频
                        `;
                        progressHeader.appendChild(viewBtn);
                        
                        // 添加点击事件
                        viewBtn.addEventListener('click', () => {
                            app.loadPage('detail', { videoId: taskData.id });
                        });
                    }
                }
            }, 500);
        } else if (state === 0) { // 失败
            progressBadge.classList.add('failed');
            progressBadge.innerHTML = `
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <span>生成失败</span>
            `;
        }
    },
    
    // 更新预计时间
    updateTimeEstimate: function(state, totalFrames, completedFrames) {
        const timeEstimate = document.getElementById('time-estimate');
        if (!timeEstimate) return;
        
        if (state === 2 && completedFrames > 0 && completedFrames < totalFrames) {
            // 简单的剩余时间估算
            const remainingFrames = totalFrames - completedFrames;
            // 每个分镜需要200秒处理时间
            const estimatedSeconds = remainingFrames * 200;
            
            if (estimatedSeconds > 60) {
                const minutes = Math.floor(estimatedSeconds / 60);
                timeEstimate.textContent = `约${minutes}分钟`;
            } else {
                timeEstimate.textContent = `约${estimatedSeconds}秒`;
            }
        } else if (state === 1) {
            timeEstimate.textContent = '已完成';
        } else if (state === 0) {
            timeEstimate.textContent = '已终止';
        } else {
            timeEstimate.textContent = '计算中...';
        }
    },
    
    // 渲染分镜预览卡片
    renderFrameCards: function(taskData) {
        const framesList = document.getElementById('frame-progress-list');
        if (!framesList) return;
        
        const scenes = taskData.scenes || [];
        const progress = taskData.progress || [];
        
        // 如果没有分镜数据，显示空状态
        if (scenes.length === 0) {
            framesList.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 8l-4 4h3c0 3.31-2.69 6-6 6-1.01 0-1.97-.25-2.8-.7l-1.46 1.46C8.97 19.54 10.43 20 12 20c4.42 0 8-3.58 8-8h3l-4-4zM6 12c0-3.31 2.69-6 6-6 1.01 0 1.97.25 2.8.7l1.46-1.46C15.03 4.46 13.57 4 12 4c-4.42 0-8 3.58-8 8H1l4 4 4-4H6z"/>
                    </svg>
                    <p>未找到分镜数据</p>
                </div>
            `;
            return;
        }
        
        // 如果进度为空且正在生成中，显示等待状态
        if (progress.length === 0 && taskData.state === 2) {
            framesList.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 8l-4 4h3c0 3.31-2.69 6-6 6-1.01 0-1.97-.25-2.8-.7l-1.46 1.46C8.97 19.54 10.43 20 12 20c4.42 0 8-3.58 8-8h3l-4-4zM6 12c0-3.31 2.69-6 6-6 1.01 0 1.97.25 2.8.7l1.46-1.46C15.03 4.46 13.57 4 12 4c-4.42 0-8 3.58-8 8H1l4 4 4-4H6z"/>
                    </svg>
                    <p>正在优化画面描述...</p>
                </div>
            `;
            return;
        }
        
        // 清空并重建分镜预览卡片
        let html = '';
        
        // 确定当前正在生成的分镜索引
        const currentIndex = progress.length;
        
        // 生成分镜卡片
        scenes.forEach((scene, index) => {
            // 判断分镜状态
            const isCompleted = index < currentIndex;
            const isGenerating = index === currentIndex && taskData.state === 2;
            
            // 准备显示文本 - 优先使用语音文本，其次是图像描述
            const displayText = scene.voiceText || scene.imageDesc || '无文本描述';
            
            // 查找该分镜的进度数据
            const frameProgress = progress[index] || null;
            const hasPreview = frameProgress && frameProgress.image;
            
            // 构建卡片HTML
            html += `
                <div class="frame-card ${isGenerating ? 'generating-frame' : ''}">
                    <div class="frame-card-header">
                        <div class="frame-number-badge">${index + 1}</div>
                        <div class="frame-status">
                            <div class="frame-status-dot ${isCompleted ? 'completed' : (isGenerating ? 'generating' : '')}"></div>
                            ${isCompleted ? '已完成' : (isGenerating ? '生成中' : '等待中')}
                        </div>
                    </div>
                    
                    <div class="frame-preview">
                        ${hasPreview 
                            ? `<img src="${frameProgress.image}" alt="分镜${index + 1}预览">` 
                            : `<div class="frame-preview-placeholder">
                                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                                </svg>
                                <span>${isGenerating ? '正在生成...' : '等待中'}</span>
                              </div>`
                        }
                    </div>
                    
                    <div class="frame-description">
                        <div class="frame-text">${displayText}</div>
                        <div class="frame-progress">
                            <div class="frame-progress-bar">
                                <div class="frame-progress-fill" style="width: ${isCompleted ? '100%' : (isGenerating ? '50%' : '0%')}"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        framesList.innerHTML = html;
    }
};

// 将ProgressTracker对象挂载到全局window对象
window.ProgressTracker = ProgressTracker;