// 图表管理功能
const chartManager = {
    chart: null,
    chartType: 'line', // 'line' 或 'curve'
    ctx: null,
    
    // 初始化图表
    init() {
        try {
            this.ctx = document.getElementById('temperature-chart').getContext('2d');
            this.createChart();
            this.bindEvents();
        } catch (error) {
            console.error('Error in chartManager.init():', error);
        }
    },
    
    // 创建图表
    createChart() {
        const data = this.prepareChartData();
        const options = this.getChartOptions();
        
        // 如果图表已存在，销毁它
        if (this.chart) {
            this.chart.destroy();
        }
        
        // 确保数据集存在
        if (!data.datasets) {
            data.datasets = [];
        }
        
        // 如果没有数据集，创建一个默认的数据集
        if (data.datasets.length === 0) {
            data.datasets.push({
                label: i18n.t('temperature-label') || '体温 (°C)',
                data: [],
                borderColor: getComputedStyle(document.documentElement).getPropertyValue('--primary-color'),
                backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--primary-color').replace('1)', '0.1)').replace('rgb', 'rgba'),
                borderWidth: 2,
                fill: true
            });
        }
        
        // 修改数据集，为折线图和曲线图添加明显区别
        const dataset = data.datasets[0];
        
        // 折线图：直线，虚线样式，较小的点，不同的颜色
        if (this.chartType === 'line') {
            dataset.tension = 0;
            dataset.borderDash = [5, 5]; // 虚线样式
            dataset.pointRadius = 3;
            dataset.pointHoverRadius = 5;
            dataset.borderColor = '#28a745'; // 绿色
            dataset.backgroundColor = 'rgba(40, 167, 69, 0.1)';
            dataset.label = i18n.t('temperature-label') || '体温 (°C) - 折线图';
        }
        // 曲线图：平滑曲线，实线样式，较大的点，不同的颜色
        else {
            dataset.tension = 0.4;
            dataset.borderDash = []; // 实线样式
            dataset.pointRadius = 5;
            dataset.pointHoverRadius = 7;
            dataset.borderColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color'); // 蓝色
            dataset.backgroundColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').replace('1)', '0.1)').replace('rgb', 'rgba');
            dataset.label = i18n.t('temperature-label') || '体温 (°C) - 曲线图';
        }
        
        // 创建新图表
        this.chart = new Chart(this.ctx, {
            type: 'line', // 两种类型都使用line类型，通过tension和样式区分
            data: data,
            options: options
        });
    },
    
    // 准备图表数据
    prepareChartData() {
        const temperatureData = appManager.getData();
        
        // 按日期时间排序
        temperatureData.sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
        
        // 格式化标签为更友好的日期时间格式
        const formattedLabels = temperatureData.map(item => {
            return new Date(item.datetime).toLocaleString('zh-CN', {
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        });
        
        // 只准备基础数据，不设置样式，样式在createChart中处理
        return {
            labels: formattedLabels,
            datasets: [{
                label: i18n.t('temperature-label') || '体温 (°C)',
                data: temperatureData.map(item => item.temperature),
                borderWidth: 2,
                fill: true
            }]
        };
    },
    
    // 获取图表选项
    getChartOptions() {
        const showDates = document.getElementById('show-dates').checked;
        const showTemperatures = document.getElementById('show-temperatures').checked;
        const showGrid = document.getElementById('show-grid').checked;
        const showLegend = document.getElementById('show-legend').checked;
        
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: showLegend,
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary')
                    }
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-primary'),
                    titleColor: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                    bodyColor: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                    borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border-color'),
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y}°C`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: showDates,
                    title: {
                        display: true,
                        text: i18n.t('table-date') || '日期',
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary')
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: {
                        display: showGrid,
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    }
                },
                y: {
                    display: true,
                    title: {
                        display: true,
                        text: i18n.t('table-temperature') || '体温 (°C)',
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary')
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                        callback: function(value) {
                            return showTemperatures ? value + '°C' : value;
                        },
                        stepSize: 0.5
                    },
                    grid: {
                        display: showGrid,
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    },
                    min: 35,
                    max: 42
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        };
    },
    
    // 更新图表
    updateChart() {
        if (this.chart) {
            const data = this.prepareChartData();
            const options = this.getChartOptions();
            
            this.chart.data = data;
            this.chart.options = options;
            this.chart.update();
        }
    },
    
    // 切换图表类型
    setChartType(type) {
        this.chartType = type;
        this.createChart();
    },
    
    // 绑定事件
    bindEvents() {
        // 图表类型切换
        document.getElementById('line-chart-btn').addEventListener('click', () => {
            this.setChartType('line');
            document.getElementById('line-chart-btn').classList.add('active');
            document.getElementById('curve-chart-btn').classList.remove('active');
        });
        
        document.getElementById('curve-chart-btn').addEventListener('click', () => {
            this.setChartType('curve');
            document.getElementById('curve-chart-btn').classList.add('active');
            document.getElementById('line-chart-btn').classList.remove('active');
        });
        
        // 图表配置选项
        document.getElementById('show-dates').addEventListener('change', () => {
            this.updateChart();
        });
        
        document.getElementById('show-temperatures').addEventListener('change', () => {
            this.updateChart();
        });
        
        document.getElementById('show-grid').addEventListener('change', () => {
            this.updateChart();
        });
        
        document.getElementById('show-legend').addEventListener('change', () => {
            this.updateChart();
        });
        
        // 下载按钮事件
        document.getElementById('download-image-btn').addEventListener('click', () => {
            this.downloadChartAsImage();
        });
        
        document.getElementById('download-pdf-btn').addEventListener('click', () => {
            this.downloadChartAsPDF();
        });
    },
    
    // 下载图表为图片
    downloadChartAsImage() {
        try {
            const chartCanvas = document.getElementById('temperature-chart');
            
            // 获取当前主题
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
            
            // 创建一个临时canvas用于绘制带有背景色的图表
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = chartCanvas.width;
            tempCanvas.height = chartCanvas.height;
            const tempCtx = tempCanvas.getContext('2d');
            
            // 根据主题设置背景色
            tempCtx.fillStyle = currentTheme === 'dark' ? '#1a1a1a' : '#ffffff';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
            
            // 将原始图表绘制到临时canvas上
            tempCtx.drawImage(chartCanvas, 0, 0);
            
            // 使用临时canvas的toDataURL方法
            const dataURL = tempCanvas.toDataURL('image/png');
            
            // 创建下载链接
            const link = document.createElement('a');
            link.download = `temperature-chart-${new Date().toISOString().slice(0, 10)}.png`;
            link.href = dataURL;
            link.click();
        } catch (error) {
            console.error('Failed to download chart as image:', error);
        }
    },
    
    // 下载图表为PDF
    downloadChartAsPDF() {
        try {
            const chartCanvas = document.getElementById('temperature-chart');
            
            // 获取当前主题
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
            
            // 创建一个临时canvas用于绘制带有背景色的图表
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = chartCanvas.width;
            tempCanvas.height = chartCanvas.height;
            const tempCtx = tempCanvas.getContext('2d');
            
            // 根据主题设置背景色
            tempCtx.fillStyle = currentTheme === 'dark' ? '#1a1a1a' : '#ffffff';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
            
            // 将原始图表绘制到临时canvas上
            tempCtx.drawImage(chartCanvas, 0, 0);
            
            // 使用临时canvas的toDataURL方法
            const dataURL = tempCanvas.toDataURL('image/png');
            
            // 获取图表尺寸
            const width = tempCanvas.width;
            const height = tempCanvas.height;
            
            // 创建PDF文档 - 使用正确的jsPDF构造函数访问方式
            const { jsPDF } = window.jspdf || window;
            const pdf = new jsPDF({
                orientation: width > height ? 'landscape' : 'portrait',
                unit: 'px',
                format: [width, height]
            });
            
            // 将图表添加到PDF
            pdf.addImage(dataURL, 'PNG', 0, 0, width, height);
            
            // 下载PDF
            pdf.save(`temperature-chart-${new Date().toISOString().slice(0, 10)}.pdf`);
        } catch (error) {
            console.error('Failed to download chart as PDF:', error);
        }
    }
};