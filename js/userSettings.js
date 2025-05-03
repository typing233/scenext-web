// userSettings.js - 用户设置管理模块
const UserSettings = {
    // 默认设置
    settings: {
        autoSave: true,
        videoQuality: 'm' // 默认中等质量 h(高), m(中), l(低)
    },
    
    // 加载用户设置
    loadSettings: function() {
        const savedSettings = localStorage.getItem('userSettings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                this.settings = { ...this.settings, ...settings };
            } catch (error) {
                console.error('加载用户设置失败:', error);
            }
        }
        return this.settings;
    },
    
    // 保存用户设置
    saveSettings: function() {
        localStorage.setItem('userSettings', JSON.stringify(this.settings));
    },
    
    // 更新单个设置项
    updateSetting: function(key, value) {
        if (key in this.settings) {
            this.settings[key] = value;
            this.saveSettings();
            return true;
        }
        return false;
    },
    
    // 获取单个设置项
    getSetting: function(key) {
        return this.settings[key];
    },
    
    // 初始化设置面板事件
    initSettingsUI: function() {
        // 绑定自动保存开关事件
        const autoSaveToggle = document.getElementById('auto-save-toggle');
        if (autoSaveToggle) {
            // 设置初始状态
            if (!this.settings.autoSave) {
                autoSaveToggle.classList.remove('active');
            }
            
            autoSaveToggle.addEventListener('click', () => {
                autoSaveToggle.classList.toggle('active');
                this.settings.autoSave = autoSaveToggle.classList.contains('active');
                this.saveSettings();
                toast.info(this.settings.autoSave ? '已开启自动保存' : '已关闭自动保存');
            });
        }
        
        // 绑定视频清晰度选择事件
        const qualityOptions = document.querySelectorAll('.quality-option');
        if (qualityOptions.length > 0) {
            // 设置初始选中状态
            qualityOptions.forEach(option => {
                if (option.dataset.quality === this.settings.videoQuality) {
                    option.classList.add('active');
                } else {
                    option.classList.remove('active');
                }
            });
            
            qualityOptions.forEach(option => {
                option.addEventListener('click', () => {
                    // 更新选中状态
                    qualityOptions.forEach(opt => opt.classList.remove('active'));
                    option.classList.add('active');
                    
                    // 保存设置
                    this.settings.videoQuality = option.dataset.quality;
                    this.saveSettings();
                    
                    // 显示提示
                    const qualityNames = {
                        'h': '高清',
                        'm': '标准',
                        'l': '流畅'
                    };
                    toast.info(`已设置视频质量为: ${qualityNames[option.dataset.quality]}`);
                });
            });
        }
    }
};

// 将UserSettings对象挂载到全局window对象
window.UserSettings = UserSettings;