// 主题切换功能
const themeManager = {
    currentTheme: 'light',
    themeIcon: null,

    // 初始化主题
    init() {
        // 从localStorage获取保存的主题，优先使用用户设置
        const savedTheme = localStorage.getItem('theme');
        // 检测系统主题偏好
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.currentTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        
        // 设置初始主题
        this.setTheme(this.currentTheme);
        
        // 获取主题图标元素
        this.themeIcon = document.querySelector('.theme-icon');
        
        // 绑定主题切换事件
        this.bindEvents();
        
        // 监听系统主题变化
        this.listenSystemTheme();
    },

    // 设置主题
    setTheme(theme) {
        this.currentTheme = theme;
        
        // 更新HTML元素的data-theme属性
        document.documentElement.setAttribute('data-theme', theme);
        
        // 更新主题图标
        this.updateThemeIcon();
        
        // 保存主题设置到localStorage
        localStorage.setItem('theme', theme);
        
        // 更新图表，确保图表颜色随主题变化
        if (typeof chartManager !== 'undefined' && chartManager.updateChart) {
            chartManager.updateChart();
        }
    },

    // 切换主题
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    },

    // 更新主题图标
    updateThemeIcon() {
        if (this.themeIcon) {
            this.themeIcon.textContent = this.currentTheme === 'light' ? '🌙' : '☀️';
        }
    },

    // 绑定主题切换事件
    bindEvents() {
        // 直接使用匿名函数绑定事件，避免this上下文问题
        document.getElementById('theme-toggle').addEventListener('click', function() {
            themeManager.toggleTheme();
        });
    },

    // 监听系统主题变化
    listenSystemTheme() {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            // 只有在用户未手动设置主题时，才跟随系统变化
            if (!localStorage.getItem('theme')) {
                const newTheme = e.matches ? 'dark' : 'light';
                themeManager.setTheme(newTheme);
            }
        });
    }
};

// 主题初始化由HTML文件末尾的脚本统一处理，避免重复初始化