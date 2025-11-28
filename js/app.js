// 主应用逻辑
const appManager = {
    temperatureData: [],
    editingId: null,
    
    // 初始化应用
    init() {
        this.loadData();
        this.setDefaultDate();
        this.renderDataList();
        this.bindEvents();
        
        // 初始化图表
        chartManager.init();
    },
    
    // 设置默认日期时间为当前时间
    setDefaultDate() {
        const now = new Date();
        // 格式化时间，移除秒数，因为datetime-local输入框不支持秒数
        const formattedDateTime = now.toISOString().slice(0, 16);
        document.getElementById('date-input').value = formattedDateTime;
    },
    
    // 从localStorage加载数据
    loadData() {
        const savedData = localStorage.getItem('temperatureData');
        this.temperatureData = savedData ? JSON.parse(savedData) : [];
    },
    
    // 保存数据到localStorage
    saveData() {
        localStorage.setItem('temperatureData', JSON.stringify(this.temperatureData));
    },
    
    // 获取数据
    getData() {
        return this.temperatureData;
    },
    
    // 添加或更新数据
    addOrUpdateData() {
        const dateInput = document.getElementById('date-input');
        const temperatureInput = document.getElementById('temperature-input');
        
        const date = dateInput.value;
        const temperature = parseFloat(temperatureInput.value);
        
        // 验证输入
        if (!date) {
            alert(i18n.t('required-field') || '日期为必填项');
            return;
        }
        
        if (temperatureInput.value.trim() === '') {
            alert(i18n.t('required-field') || '体温为必填项');
            return;
        }
        
        if (isNaN(temperature) || temperature < 35 || temperature > 42) {
            alert(i18n.t('invalid-temperature') || '体温值必须在35°C到42°C之间');
            return;
        }
        
        
        if (this.editingId !== null) {
            // 更新现有数据
            const index = this.temperatureData.findIndex(item => item.id === this.editingId);
            if (index !== -1) {
                this.temperatureData[index] = {
                    id: this.editingId,
                    datetime: date,
                    temperature: temperature
                };
            }
            this.editingId = null;
            document.getElementById('add-data-btn').textContent = i18n.t('add-data-btn') || '添加数据';
        } else {
            // 添加新数据，支持同一天内多次测量
            const newData = {
                id: Date.now().toString(),
                datetime: date,
                temperature: temperature
            };
            
            // 直接添加新数据，不再按日期去重
            this.temperatureData.push(newData);
        }
        
        // 保存数据
        this.saveData();
        
        // 清空表单
        this.clearForm();
        
        // 更新数据列表和图表
        this.renderDataList();
        chartManager.updateChart();
    },
    
    // 清空表单
    clearForm() {
        const now = new Date();
        const formattedDateTime = now.toISOString().slice(0, 16);
        document.getElementById('date-input').value = formattedDateTime;
        document.getElementById('temperature-input').value = '';
    },
    
    // 编辑数据
    editData(id) {
        const data = this.temperatureData.find(item => item.id === id);
        if (data) {
            document.getElementById('date-input').value = data.datetime;
            document.getElementById('temperature-input').value = data.temperature;
            this.editingId = id;
            document.getElementById('add-data-btn').textContent = i18n.t('save-btn') || '保存';
            
            // 滚动到表单顶部
            document.getElementById('data-input-section').scrollIntoView({ behavior: 'smooth' });
        }
    },
    
    // 删除数据
    deleteData(id) {
        // 显示自定义删除确认模态窗
        this.showDeleteModal(id);
    },

    // 显示删除确认模态窗
    showDeleteModal(id) {
        // 保存当前要删除的ID
        this.currentDeleteId = id;
        
        // 显示模态窗
        const modal = document.getElementById('delete-modal');
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    },

    // 隐藏删除确认模态窗
    hideDeleteModal() {
        const modal = document.getElementById('delete-modal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
        this.currentDeleteId = null;
    },

    // 确认删除
    confirmDelete() {
        if (this.currentDeleteId) {
            // 执行删除操作
            this.temperatureData = this.temperatureData.filter(item => item.id !== this.currentDeleteId);
            this.saveData();
            this.renderDataList();
            chartManager.updateChart();
            
            // 隐藏模态窗
            this.hideDeleteModal();
        }
    },
    
    // 渲染数据列表
    renderDataList() {
        const tbody = document.getElementById('data-table-body');
        
        // 按日期时间排序（降序）
        const sortedData = [...this.temperatureData].sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
        
        if (sortedData.length === 0) {
            tbody.innerHTML = `<tr><td colspan="3" class="empty-state">${i18n.t('no-data') || '暂无数据，请添加体温记录'}</td></tr>`;
            return;
        }
        
        tbody.innerHTML = sortedData.map(item => {
            // 格式化日期时间显示
            const formattedDateTime = new Date(item.datetime).toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            return `
                <tr>
                    <td>${formattedDateTime}</td>
                    <td>${item.temperature}°C</td>
                    <td>
                        <button class="btn btn-secondary btn-small" onclick="appManager.editData('${item.id}')">${i18n.t('edit-btn') || '编辑'}</button>
                        <button class="btn btn-danger btn-small" onclick="appManager.deleteData('${item.id}')">${i18n.t('delete-btn') || '删除'}</button>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    // 绑定事件
    bindEvents() {
        // 添加/更新数据按钮
        const addBtn = document.getElementById('add-data-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.addOrUpdateData();
            });
        }
        
        // 回车键提交表单
        const tempInput = document.getElementById('temperature-input');
        if (tempInput) {
            tempInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addOrUpdateData();
                }
            });
        }

        // 删除确认模态窗事件
        const deleteCloseBtn = document.getElementById('delete-close-modal');
        const deleteCancelBtn = document.getElementById('delete-cancel');
        const deleteConfirmBtn = document.getElementById('delete-confirm');
        const deleteModal = document.getElementById('delete-modal');

        // 关闭按钮
        if (deleteCloseBtn) {
            deleteCloseBtn.addEventListener('click', () => {
                this.hideDeleteModal();
            });
        }

        // 取消按钮
        if (deleteCancelBtn) {
            deleteCancelBtn.addEventListener('click', () => {
                this.hideDeleteModal();
            });
        }

        // 确认删除按钮
        if (deleteConfirmBtn) {
            deleteConfirmBtn.addEventListener('click', () => {
                this.confirmDelete();
            });
        }

        // 点击模态窗外关闭
        if (deleteModal) {
            deleteModal.addEventListener('click', (e) => {
                if (e.target === deleteModal) {
                    this.hideDeleteModal();
                }
            });
        }

        // ESC键关闭
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideDeleteModal();
            }
        });
    }
};

// 初始化应用由HTML文件末尾的脚本处理，确保i18n初始化完成后再执行