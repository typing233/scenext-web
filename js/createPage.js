// createPage.js - 创建页面相关逻辑
const CreatePage = {
    // 初始化创建页面
    init: function() {
        const createBtn = document.getElementById('create-video-btn');
        if (createBtn) {
            createBtn.addEventListener('click', this.handleCreateVideo.bind(this));
        }
    },
    // 检查用户积分是否足够
    checkCredit: async function() {
        try {
            // 获取当前用户
            const user = await Auth.getCurrentUser();
            if (!user) {
                toast.error('用户未登录');
                return false;
            }
            
            // 获取用户积分
            const { data, error } = await supabase
                .from('scores')
                .select('balance')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(1);
                
            if (error) throw error;
            
            if (data && data.length > 0) {
                const balance = data[0].balance;
                // 如果积分小于0，显示提示
                if (balance < 0) {
                    toast.warning('您的积分不足，请充值后再试');
                    return false;
                }
                return true;
            } else {
                toast.warning('未找到积分信息，请稍后再试');
                return false;
            }
        } catch (error) {
            console.error('检查积分失败:', error);
            toast.error('检查积分失败，请稍后再试');
            return false;
        }
    },
    
    // 处理创建视频按钮点击
    handleCreateVideo: async function() {
        const inputField = document.querySelector('.input-field');
        const prompt = inputField.value.trim();
        
        if (!prompt) {
            toast.warning('请输入分镜内容');
            return;
        }
          // 检查登录状态
        if (!app.isLoggedIn) {
            toast.warning('请先登录后再生成视频');
            app.loadPage('auth');
            return;
        }
        // 检查积分是否足够
        const creditResult = await this.checkCredit();
        if (!creditResult) {
            return;
        }
        
        // 初始化分镜制作模块
        if (window.StoryboardMaker) {
            await StoryboardMaker.init(prompt);
        } else {
            toast.error('分镜模块未加载');
        }
    }
};

// 将CreatePage对象挂载到全局window对象
window.CreatePage = CreatePage;