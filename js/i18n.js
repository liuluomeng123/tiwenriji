// 多语言支持配置
const i18n = {
    currentLanguage: 'zh',
    translations: {},

    // 初始化多语言支持
    async init() {
        // 检测浏览器语言
        const browserLang = navigator.language.split('-')[0];
        this.currentLanguage = browserLang === 'zh' || browserLang === 'en' ? browserLang : 'zh';
        
        // 加载语言包
        await this.loadTranslations();
        
        // 设置初始语言
        this.setLanguage(this.currentLanguage);
        
        // 绑定语言切换事件
        this.bindEvents();
    },

    // 加载语言包
    async loadTranslations() {
        try {
            // 加载中文语言包
            const zhResponse = await fetch('locales/zh.json');
            this.translations.zh = await zhResponse.json();
            
            // 加载英文语言包
            const enResponse = await fetch('locales/en.json');
            this.translations.en = await enResponse.json();
        } catch (error) {
            console.error('Failed to load translations:', error);
        }
    },

    // 设置语言
    setLanguage(lang) {
        this.currentLanguage = lang;
        
        // 更新页面文本
        this.updatePageText();
        
        // 保存语言设置到localStorage
        localStorage.setItem('language', lang);
        
        // 更新语言选择器
        const languageSelect = document.getElementById('language-select');
        if (languageSelect) {
            languageSelect.value = lang;
        }
    },

    // 更新页面文本
    updatePageText() {
        const translations = this.translations[this.currentLanguage];
        if (!translations) return;

        // 更新所有带有id的元素
        Object.keys(translations).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                // 根据元素类型更新文本
                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    element.placeholder = translations[key];
                } else {
                    element.textContent = translations[key];
                }
            }
        });
    },

    // 获取翻译文本
    t(key) {
        // 确保翻译对象存在
        if (!this.translations || !this.translations[this.currentLanguage]) {
            return key;
        }
        return this.translations[this.currentLanguage][key] || key;
    },

    // 绑定事件
    bindEvents() {
        const languageSelect = document.getElementById('language-select');
        if (languageSelect) {
            languageSelect.addEventListener('change', (e) => {
                this.setLanguage(e.target.value);
            });
        }
    }
};

// 多语言初始化由HTML文件末尾的脚本统一处理，避免重复初始化