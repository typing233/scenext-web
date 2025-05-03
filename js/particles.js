document.addEventListener('DOMContentLoaded', () => {
    // 创建更具科技感的浮动粒子背景
    function createParticles() {
        const container = document.querySelector('.particles-container');
        const particleCount = 50; // 增加粒子数量
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            
            // 随机大小，增加变化范围
            const size = Math.random() * 8 + 2;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            
            // 随机位置
            const posX = Math.random() * 100;
            const posY = Math.random() * 100;
            particle.style.left = `${posX}%`;
            particle.style.top = `${posY}%`;
            
            // 随机透明度
            const opacity = Math.random() * 0.5 + 0.2;
            particle.style.opacity = opacity;
            
            // 随机颜色（科技蓝色系）
            const hue = Math.random() * 40 + 180; // 180-220范围的蓝色
            const saturation = Math.random() * 30 + 70; // 70-100%饱和度
            const lightness = Math.random() * 30 + 60; // 60-90%亮度
            particle.style.backgroundColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
            
            // 随机动画
            const duration = Math.random() * 50 + 30;
            const delay = Math.random() * 10;
            particle.style.animation = `float ${duration}s ${delay}s infinite linear`;
            
            // 添加脉冲效果
            if (Math.random() > 0.7) { // 30%的粒子有脉冲效果
                particle.classList.add('pulse-particle');
            }
            
            container.appendChild(particle);
        }
        
        // 添加连接线效果
        createConnections();
    }
    
    // 创建粒子之间的连接线
    function createConnections() {
        const container = document.querySelector('.particles-container');
        
        // 添加10条连接线
        for (let i = 0; i < 10; i++) {
            const connection = document.createElement('div');
            connection.classList.add('connection');
            
            // 随机位置和大小
            const width = Math.random() * 150 + 100;
            const height = Math.random() * 1 + 1;
            const posX = Math.random() * 80 + 10;
            const posY = Math.random() * 80 + 10;
            const rotate = Math.random() * 180;
            
            connection.style.width = `${width}px`;
            connection.style.height = `${height}px`;
            connection.style.left = `${posX}%`;
            connection.style.top = `${posY}%`;
            connection.style.transform = `rotate(${rotate}deg)`;
            
            // 随机动画
            const duration = Math.random() * 10 + 15;
            const delay = Math.random() * 5;
            connection.style.animation = `pulse-opacity ${duration}s ${delay}s infinite`;
            
            container.appendChild(connection);
        }
    }
    
    // 初始化粒子效果
    createParticles();
});
