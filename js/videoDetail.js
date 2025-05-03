// videoDetail.js - 视频详情页面管理
const VideoDetail = {
    // 初始化详情页面
    init: async function(videoId) {
        if (!videoId) {
            toast.error('缺少视频ID，无法加载详情');
            app.loadPage('list');
            return;
        }
        
        // 绑定返回按钮事件
        const backBtn = document.querySelector('.back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                app.loadPage('list');
            });
        }
        
        // 获取视频详情
        await this.loadVideoDetails(videoId);
    },
    
    // 加载视频详情数据
    loadVideoDetails: async function(videoId) {
        try {
            // 显示加载状态
            const videoTitle = document.getElementById('video-title');
            const videoScript = document.getElementById('video-script');
            const videoSource = document.getElementById('video-source');
            
            if (videoTitle) videoTitle.textContent = '加载中...';
            if (videoScript) {
                videoScript.innerHTML = `
                    <div class="detail-loading">
                        <div class="loader"></div>
                        <p>正在加载视频内容...</p>
                    </div>
                `;
            }
            
            // 从Supabase获取视频详情
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .eq('id', videoId)
                .single();
            
            if (error) throw error;
            if (!data) {
                toast.error('未找到视频数据');
                return;
            }
            
            // 更新视频标题
            if (videoTitle) {
                videoTitle.textContent = data.title || '无标题视频';
            }
            
            // 从result字段获取视频URL
            let videoUrl = '';
            if (data.result && Array.isArray(data.result)) {
                const videoResult = data.result.find(item => item.type === 'video');
                if (videoResult && videoResult.content) {
                    videoUrl = videoResult.content;
                }
            }
            
            // 更新视频源
            if (videoSource && videoUrl) {
                videoSource.src = videoUrl;
                // 重新加载视频元素以应用新的源
                const videoPlayer = document.querySelector('.video-player');
                if (videoPlayer) {
                    videoPlayer.load();
                }
            } else {
                toast.warning('视频源不可用');
            }
            
            // 更新视频脚本内容
            if (videoScript && data.scenes) {
                let scriptHtml = '';
                // 将所有分镜场景的描述合并为脚本
                data.scenes.forEach((scene, index) => {
                    const sceneText = scene.voiceText || scene.imageDesc || '';
                    if (sceneText) {
                        scriptHtml += `<p>${sceneText}</p>`;
                    }
                });
                
                if (scriptHtml) {
                    videoScript.innerHTML = scriptHtml;
                } else {
                    videoScript.innerHTML = '<p>无视频脚本内容</p>';
                }
            }
            
            // 绑定操作按钮事件
            this.bindActionButtons(videoUrl, data.title);
            
        } catch (error) {
            console.error('获取视频详情失败:', error);
            toast.error('加载视频详情失败，请刷新重试');
        }
    },
    
    // 绑定视频操作按钮事件
    bindActionButtons: function(videoUrl, title) {
        // 绑定分享按钮事件
        const shareBtn = document.querySelector('.share-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                // 实现分享功能，复制链接到剪贴板
                const shareUrl = window.location.href;
                navigator.clipboard.writeText(shareUrl)
                    .then(() => {
                        toast.success('视频链接已复制到剪贴板');
                    })
                    .catch(() => {
                        toast.error('复制链接失败');
                    });
            });
        }
        
        // 绑定下载按钮事件
        const downloadBtn = document.querySelector('.download-btn');
        if (downloadBtn && videoUrl) {
            downloadBtn.addEventListener('click', () => {
                // 创建临时下载链接并触发下载
                const a = document.createElement('a');
                a.href = videoUrl;
                a.download = `${title || '视频'}.mp4`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                toast.success('正在下载视频');
            });
        }
    }
};

// 将VideoDetail对象挂载到全局window对象
window.VideoDetail = VideoDetail;