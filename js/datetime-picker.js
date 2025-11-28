// 自定义日期时间选择器功能（日历格式）
const datetimePicker = {
    // 当前选中的日期
    currentDate: new Date(),
    selectedDate: new Date(),
    
    // 初始化日期时间选择器
    init() {
        this.bindEvents();
        this.populateSelectors();
        this.renderCalendar();
    },

    // 绑定事件
    bindEvents() {
        // 获取元素
        const dateInput = document.getElementById('date-input');
        const modal = document.getElementById('datetime-modal');
        const closeModal = document.getElementById('close-modal');
        const cancelModal = document.getElementById('cancel-modal');
        const confirmModal = document.getElementById('confirm-modal');
        const monthSelect = document.getElementById('month-select');
        const yearSelect = document.getElementById('year-select');
        const prevMonthBtn = document.getElementById('prev-month');
        const nextMonthBtn = document.getElementById('next-month');
        const hourInput = document.getElementById('hour-input');
        const minuteInput = document.getElementById('minute-input');

        // 点击日期输入框显示模态窗
        if (dateInput) {
            dateInput.addEventListener('click', (e) => {
                e.preventDefault();
                this.showModal();
            });

            // 阻止默认的日期时间选择器
            dateInput.addEventListener('focus', (e) => {
                e.preventDefault();
                this.showModal();
            });
        }

        // 关闭模态窗
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                this.hideModal();
            });
        }

        if (cancelModal) {
            cancelModal.addEventListener('click', () => {
                this.hideModal();
            });
        }

        // 确认选择
        if (confirmModal) {
            confirmModal.addEventListener('click', () => {
                this.confirmSelection();
            });
        }

        // 月份或年份变化时更新日历
        if (monthSelect) {
            monthSelect.addEventListener('change', () => {
                this.updateCurrentDate();
                this.renderCalendar();
            });
        }

        if (yearSelect) {
            yearSelect.addEventListener('change', () => {
                this.updateCurrentDate();
                this.renderCalendar();
            });
        }

        // 月份导航
        if (prevMonthBtn) {
            prevMonthBtn.addEventListener('click', () => {
                this.currentDate.setMonth(this.currentDate.getMonth() - 1);
                this.updateSelectors();
                this.renderCalendar();
            });
        }

        if (nextMonthBtn) {
            nextMonthBtn.addEventListener('click', () => {
                this.currentDate.setMonth(this.currentDate.getMonth() + 1);
                this.updateSelectors();
                this.renderCalendar();
            });
        }

        // 时间输入验证
        if (hourInput) {
            hourInput.addEventListener('input', () => {
                this.validateHour();
            });
        }

        if (minuteInput) {
            minuteInput.addEventListener('input', () => {
                this.validateMinute();
            });
        }

        // 点击模态窗外关闭
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal();
                }
            });
        }

        // 按ESC键关闭模态窗
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideModal();
            }
        });
    },

    // 填充选择器选项
    populateSelectors() {
        // 填充年份（过去5年到未来5年）
        const yearSelect = document.getElementById('year-select');
        if (yearSelect) {
            const currentYear = this.currentDate.getFullYear();
            yearSelect.innerHTML = '';
            for (let year = currentYear - 5; year <= currentYear + 5; year++) {
                const option = document.createElement('option');
                option.value = year;
                option.textContent = year;
                if (year === currentYear) {
                    option.selected = true;
                }
                yearSelect.appendChild(option);
            }
        }

        // 填充月份
        const monthSelect = document.getElementById('month-select');
        if (monthSelect) {
            monthSelect.innerHTML = '';
            for (let month = 0; month < 12; month++) {
                const option = document.createElement('option');
                option.value = month;
                option.textContent = (month + 1).toString().padStart(2, '0');
                if (month === this.currentDate.getMonth()) {
                    option.selected = true;
                }
                monthSelect.appendChild(option);
            }
        }
        
        // 初始化时间输入框
        this.updateTimeSelectors();
    },

    // 更新选择器选项
    updateSelectors() {
        const yearSelect = document.getElementById('year-select');
        const monthSelect = document.getElementById('month-select');
        
        if (yearSelect) {
            yearSelect.value = this.currentDate.getFullYear();
        }
        
        if (monthSelect) {
            monthSelect.value = this.currentDate.getMonth();
        }
    },

    // 更新当前日期从选择器
    updateCurrentDate() {
        const yearSelect = document.getElementById('year-select');
        const monthSelect = document.getElementById('month-select');
        
        if (yearSelect && monthSelect) {
            this.currentDate.setFullYear(parseInt(yearSelect.value));
            this.currentDate.setMonth(parseInt(monthSelect.value));
        }
    },

    // 渲染日历
    renderCalendar() {
        const calendarDays = document.getElementById('calendar-days');
        if (!calendarDays) return;

        // 清空日历
        calendarDays.innerHTML = '';

        // 获取当前月份的第一天
        const firstDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
        // 获取当前月份的最后一天
        const lastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
        // 获取当前月份第一天是星期几（0-6，0是星期日）
        const startDay = firstDay.getDay();
        // 获取当前月份的天数
        const daysInMonth = lastDay.getDate();

        // 上一个月的天数
        const prevMonthLastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 0).getDate();

        // 渲染上一个月的部分日期
        for (let i = startDay - 1; i >= 0; i--) {
            const dayElement = this.createDayElement(prevMonthLastDay - i, false);
            dayElement.classList.add('other-month');
            calendarDays.appendChild(dayElement);
        }

        // 渲染当前月份的日期
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = this.createDayElement(day, true);
            
            // 检查是否是今天
            const today = new Date();
            if (day === today.getDate() && 
                this.currentDate.getMonth() === today.getMonth() && 
                this.currentDate.getFullYear() === today.getFullYear()) {
                dayElement.classList.add('today');
            }
            
            // 检查是否是选中的日期
            if (day === this.selectedDate.getDate() && 
                this.currentDate.getMonth() === this.selectedDate.getMonth() && 
                this.currentDate.getFullYear() === this.selectedDate.getFullYear()) {
                dayElement.classList.add('selected');
            }
            
            calendarDays.appendChild(dayElement);
        }

        // 计算需要显示的下一个月的日期数量
        const totalDays = calendarDays.children.length;
        const remainingDays = 42 - totalDays; // 6行 × 7列 = 42个格子
        
        // 渲染下一个月的部分日期
        for (let day = 1; day <= remainingDays; day++) {
            const dayElement = this.createDayElement(day, false);
            dayElement.classList.add('other-month');
            calendarDays.appendChild(dayElement);
        }
    },

    // 创建日期元素
    createDayElement(day, isCurrentMonth) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        dayElement.dataset.day = day;
        dayElement.dataset.isCurrentMonth = isCurrentMonth;
        
        // 添加点击事件
        dayElement.addEventListener('click', () => {
            this.selectDay(day, isCurrentMonth);
        });
        
        return dayElement;
    },

    // 选择日期
    selectDay(day, isCurrentMonth) {
        // 更新选中的日期
        if (isCurrentMonth) {
            this.selectedDate.setFullYear(this.currentDate.getFullYear());
            this.selectedDate.setMonth(this.currentDate.getMonth());
            this.selectedDate.setDate(day);
        } else {
            // 处理上一个月或下一个月的日期
            if (day > 15) {
                // 上一个月
                this.selectedDate.setFullYear(this.currentDate.getFullYear());
                this.selectedDate.setMonth(this.currentDate.getMonth() - 1);
                this.selectedDate.setDate(day);
            } else {
                // 下一个月
                this.selectedDate.setFullYear(this.currentDate.getFullYear());
                this.selectedDate.setMonth(this.currentDate.getMonth() + 1);
                this.selectedDate.setDate(day);
            }
            
            // 更新当前显示的月份
            this.currentDate = new Date(this.selectedDate);
            this.updateSelectors();
        }
        
        // 重新渲染日历
        this.renderCalendar();
    },

    // 显示模态窗
    showModal() {
        const modal = document.getElementById('datetime-modal');
        if (modal) {
            modal.classList.add('show');
            // 阻止背景滚动
            document.body.style.overflow = 'hidden';
            
            // 初始化选中日期为当前输入框的值
            this.initSelectedDate();
            // 重新渲染日历
            this.renderCalendar();
        }
    },

    // 初始化选中的日期
    initSelectedDate() {
        const dateInput = document.getElementById('date-input');
        if (dateInput && dateInput.value) {
            // 确保正确解析输入框中的日期时间
            this.selectedDate = new Date(dateInput.value);
            // 确保日期有效
            if (isNaN(this.selectedDate.getTime())) {
                this.selectedDate = new Date();
            }
        } else {
            this.selectedDate = new Date();
        }
        
        // 同步当前显示的月份
        this.currentDate = new Date(this.selectedDate);
        this.updateSelectors();
        
        // 同步时间选择器
        this.updateTimeSelectors();
    },
    
    // 更新时间选择器（现在是输入框）
    updateTimeSelectors() {
        const hourInput = document.getElementById('hour-input');
        const minuteInput = document.getElementById('minute-input');
        
        if (hourInput) {
            hourInput.value = this.selectedDate.getHours().toString().padStart(2, '0');
        }
        
        if (minuteInput) {
            minuteInput.value = this.selectedDate.getMinutes().toString().padStart(2, '0');
        }
    },
    
    // 验证小时输入
    validateHour() {
        const hourInput = document.getElementById('hour-input');
        const hourError = document.getElementById('hour-error');
        
        if (!hourInput || !hourError) return true; // 元素不存在时返回true，避免验证失败
        
        const hour = parseInt(hourInput.value);
        
        // 清除之前的错误
        hourInput.classList.remove('error');
        hourError.classList.remove('show');
        
        if (isNaN(hour) || hour < 0 || hour > 23) {
            hourInput.classList.add('error');
            hourError.textContent = '小时必须在0-23之间';
            hourError.classList.add('show');
            return false;
        }
        
        return true;
    },
    
    // 验证分钟输入
    validateMinute() {
        const minuteInput = document.getElementById('minute-input');
        const minuteError = document.getElementById('minute-error');
        
        if (!minuteInput || !minuteError) return true; // 元素不存在时返回true，避免验证失败
        
        const minute = parseInt(minuteInput.value);
        
        // 清除之前的错误
        minuteInput.classList.remove('error');
        minuteError.classList.remove('show');
        
        if (isNaN(minute) || minute < 0 || minute > 59) {
            minuteInput.classList.add('error');
            minuteError.textContent = '分钟必须在0-59之间';
            minuteError.classList.add('show');
            return false;
        }
        
        return true;
    },
    
    // 验证所有时间输入
    validateTimeInputs() {
        const isHourValid = this.validateHour();
        const isMinuteValid = this.validateMinute();
        
        return isHourValid && isMinuteValid;
    },

    // 隐藏模态窗
    hideModal() {
        const modal = document.getElementById('datetime-modal');
        if (modal) {
            modal.classList.remove('show');
            // 恢复背景滚动
            document.body.style.overflow = 'auto';
        }
    },

    // 确认选择
    confirmSelection() {
        // 验证时间输入
        if (!this.validateTimeInputs()) {
            return; // 验证失败，不继续执行
        }
        
        // 获取选择的时间
        const hourInput = document.getElementById('hour-input');
        const minuteInput = document.getElementById('minute-input');
        
        if (!hourInput || !minuteInput) return;
        
        const hour = parseInt(hourInput.value);
        const minute = parseInt(minuteInput.value);

        // 创建一个新的日期对象，避免时区问题
        const selectedDate = new Date(
            this.currentDate.getFullYear(),
            this.currentDate.getMonth(),
            this.selectedDate.getDate(),
            hour,
            minute,
            0,
            0
        );

        // 手动构建datetime-local格式字符串，避免时区转换问题
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const formattedHour = String(hour).padStart(2, '0');
        const formattedMinute = String(minute).padStart(2, '0');
        
        // 构建YYYY-MM-DDTHH:MM格式
        const formattedDate = `${year}-${month}-${day}T${formattedHour}:${formattedMinute}`;

        // 更新输入框
        const dateInput = document.getElementById('date-input');
        if (dateInput) {
            dateInput.value = formattedDate;
        }

        // 更新内部状态
        this.selectedDate = selectedDate;

        // 隐藏模态窗
        this.hideModal();
    }
};

// 日期时间选择器初始化由HTML文件末尾的脚本统一处理，避免重复初始化