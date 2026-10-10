# PDF导出功能快速实现指南

> 本文档是一份完整的操作手册，照着步骤做即可完美实现PDF导出功能。

---

## 一、安装依赖

```bash
npm install html2pdf.js --save
```

---

## 二、添加导出按钮

在弹窗/卡片右上角添加按钮：

```html
<div class="header-actions">
    <button class="export-pdf-btn" id="exportPdfBtn">
        <span class="export-icon">📄</span>
        <span class="export-text">导出 PDF</span>
    </button>
    <button class="close-btn">&times;</button>
</div>
```

按钮样式（可选）：
```css
.export-pdf-btn {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.3);
    color: white;
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 14px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
}
.export-pdf-btn:hover {
    background: rgba(255, 255, 255, 0.95);
    color: #667eea;
}
.export-pdf-btn.loading {
    opacity: 0.7;
    cursor: not-allowed;
    pointer-events: none;
}
```

---

## 三、绑定点击事件

```javascript
// 在弹窗创建后绑定
modal.querySelector('#exportPdfBtn').addEventListener('click', async () => {
    await this.exportToPDF(modal, bodyElement);
});
```

---

## 四、核心导出方法（完整代码）

**直接复制以下代码到你的组件类中**：

```javascript
// ========================================
// 导出PDF功能（完整版）
// ========================================
async exportToPDF(modal, bodyElement) {
    const exportBtn = modal.querySelector('#exportPdfBtn');
    const exportText = exportBtn.querySelector('.export-text');
    const originalText = exportText.textContent;

    // 显示加载状态
    exportBtn.classList.add('loading');
    exportText.textContent = '正在生成...';

    let tempContainer = null;

    try {
        // 1. 动态加载 html2pdf.js（UMD模块需访问.default）
        const html2pdfModule = await import('html2pdf.js');
        const html2pdf = html2pdfModule.default || html2pdfModule;

        // 2. 获取要导出的内容元素
        const contentElement = modal.querySelector('.你的内容容器class');

        // 3. 创建临时容器（离屏渲染）
        tempContainer = document.createElement('div');
        tempContainer.id = 'pdf-export-container';
        tempContainer.style.cssText = `
            position: absolute;
            left: -9999px;
            top: -9999px;
            width: 700px;
            background-color: #ffffff;
            z-index: -1;
            overflow: visible;
        `;

        // 4. 深拷贝内容元素
        const clone = contentElement.cloneNode(true);

        // 5. 移除不需要导出的元素（按钮、关闭图标等）
        const headerActions = clone.querySelector('.header-actions');
        if (headerActions) headerActions.remove();
        const closeBtn = clone.querySelector('.close-btn');
        if (closeBtn) closeBtn.remove();

        // 6. ★核心★ 调用样式固化方法
        this.forceSolidStyles(clone);

        // 7. 放入临时容器并添加到body
        tempContainer.appendChild(clone);
        document.body.appendChild(tempContainer);

        // 8. 配置参数
        const options = {
            margin: [15, 10, 15, 10],
            filename: `报告名称_${this.formatDate(new Date())}.pdf`,
            image: { type: 'jpeg', quality: 1.0 },
            html2canvas: {
                scale: 3,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                windowWidth: 700,
                scrollY: 0,
                scrollX: 0
            },
            jsPDF: {
                unit: 'mm',
                format: 'a4',
                orientation: 'portrait'
            },
            pagebreak: { mode: 'css', avoid: '.html2pdf__page-break--avoid' }
        };

        // 9. 生成PDF
        await html2pdf().set(options).from(clone).save();

    } catch (error) {
        console.error('导出PDF失败:', error);
        alert('导出PDF失败，请稍后重试');
    } finally {
        // 10. 清理临时容器
        if (tempContainer && tempContainer.parentNode) {
            document.body.removeChild(tempContainer);
        }
        exportBtn.classList.remove('loading');
        exportText.textContent = originalText;
    }
}

// ========================================
// 样式固化方法（核心！解决颜色变淡问题）
// ========================================
forceSolidStyles(rootElement) {
    const allElements = rootElement.querySelectorAll('*');

    allElements.forEach(el => {
        // ★关键★ 强制透明度为1
        el.style.setProperty('opacity', '1', 'important');
        el.style.setProperty('overflow', 'visible', 'important');
        el.style.setProperty('max-height', 'none', 'important');

        const tagName = el.tagName.toLowerCase();
        const className = el.className || '';

        // 根据你的业务需求，固化各类元素的颜色
        // 以下是示例，请根据实际DOM结构调整

        // 标题 - 纯黑粗体
        if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3') {
            el.style.setProperty('color', '#000000', 'important');
            el.style.setProperty('font-weight', '700', 'important');
        }

        // 卡片标题
        if (className.includes('card-title')) {
            el.style.setProperty('color', '#000000', 'important');
            el.style.setProperty('font-weight', '700', 'important');
        }

        // 标签文字
        if (className.includes('label')) {
            el.style.setProperty('color', '#374151', 'important');
            el.style.setProperty('font-weight', '600', 'important');
        }

        // 内容值
        if (className.includes('value')) {
            el.style.setProperty('color', '#1f2937', 'important');
            el.style.setProperty('font-weight', '600', 'important');
        }

        // 普通文本
        if (tagName === 'p' || tagName === 'span') {
            el.style.setProperty('color', '#1f2937', 'important');
            el.style.setProperty('font-weight', '500', 'important');
        }

        // 列表项
        if (tagName === 'li') {
            el.style.setProperty('color', '#1f2937', 'important');
            el.style.setProperty('font-weight', '500', 'important');
            el.classList.add('html2pdf__page-break--avoid');
        }

        // 卡片容器 - 固化背景色 + 分页控制
        if (className.includes('card') || className.includes('info-card')) {
            let bgColor = '#ffffff';
            if (className.includes('info-card')) bgColor = '#f3f4f6';
            if (className.includes('summary-card')) bgColor = '#fef3c7';
            if (className.includes('warning-card')) bgColor = '#fee2e2';

            el.style.setProperty('background-color', bgColor, 'important');
            el.style.setProperty('border', '1px solid #d1d5db', 'important');
            el.style.setProperty('padding', '20px', 'important');
            el.style.setProperty('margin-bottom', '20px', 'important');
            el.classList.add('html2pdf__page-break--avoid');
        }

        // 风险等级/状态标签
        if (className.includes('low') || className.includes('success')) {
            el.style.setProperty('color', '#16a34a', 'important');
            el.style.setProperty('background-color', '#dcfce7', 'important');
        }
        if (className.includes('medium') || className.includes('warning')) {
            el.style.setProperty('color', '#ca8a04', 'important');
            el.style.setProperty('background-color', '#fef9c3', 'important');
        }
        if (className.includes('high') || className.includes('danger')) {
            el.style.setProperty('color', '#dc2626', 'important');
            el.style.setProperty('background-color', '#fee2e2', 'important');
        }
    });

    // 最后：强制容器背景纯白
    rootElement.style.cssText = `
        width: 700px;
        overflow: visible;
        background-color: #ffffff;
        opacity: 1;
    `;
}

// 辅助方法：格式化日期
formatDate(date) {
    return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
}
```

---

## 五、关键配置说明

### html2canvas配置

| 参数 | 值 | 说明 |
|------|-----|------|
| `scale` | `3` | 高分辨率，解决模糊问题 |
| `backgroundColor` | `#ffffff` | 强制纯白背景 |
| `windowWidth` | `700` | 固定宽度，确保渲染稳定 |
| `scrollY` | `0` | 防止滚动位置影响渲染 |

### pagebreak配置

| 参数 | 值 | 说明 |
|------|-----|------|
| `mode` | `css` | 使用CSS精准分页 |
| `avoid` | `.html2pdf__page-break--avoid` | 不可分割的元素 |

### image配置

| 参数 | 值 | 说明 |
|------|-----|------|
| `type` | `jpeg` | 压缩效率高 |
| `quality` | `1.0` | 最高质量 |

---

## 六、样式固化原则（必须遵守）

### 1. 布局降级（核心！解决分页斩断）

**Tailwind的flex/grid布局会导致page-break失效！** 必须强制降级为block：

```javascript
// 在遍历前先降级所有flex/grid容器
const flexGridContainers = rootElement.querySelectorAll('[class*="flex"], [class*="grid"]');
flexGridContainers.forEach(container => {
    // 跳过小范围flex布局（如卡片头部、信息行）
    if (className.includes('card-header') || className.includes('info-row')) {
        return; // 这些可以保留flex
    }
    // 其他容器强制降级
    container.style.setProperty('display', 'block', 'important');
    container.style.setProperty('gap', '20px', 'important'); // 补充间距
});
```

### 2. 防截断样式（每个卡片必须添加）

```javascript
// 卡片必须同时添加这三个属性
el.style.setProperty('page-break-inside', 'avoid', 'important');
el.style.setProperty('break-inside', 'avoid', 'important');
el.style.setProperty('display', 'block', 'important'); // 卡片本身也降级
```

### 3. 透明度强制为1

```javascript
el.style.setProperty('opacity', '1', 'important');
```

**这是最关键的一行代码**，解决Tailwind CSS变量导致的颜色变淡问题。

### 4. 颜色使用纯Hex值

不要使用CSS变量或rgba格式，直接用Hex：
- 标题：`#000000`
- 正文：`#1f2937`
- 深灰：`#374151`
- 浅灰：`#6b7280`

### 5. 字重提升

```javascript
el.style.setProperty('font-weight', '600', 'important');
```

提升字重可抵抗Canvas渲染时的字体发虚。

### 6. 分页控制class

为不可分割的元素添加class：
```javascript
el.classList.add('html2pdf__page-break--avoid');
```

---

## 七、常见颜色固化对照表

| 元素类型 | 颜色 | 字重 | 背景 |
|----------|------|------|------|
| 主标题 | `#000000` | `700` | transparent |
| 卡片标题 | `#000000` | `700` | transparent |
| 信息标签 | `#374151` | `600` | transparent |
| 信息值 | `#1f2937` | `600` | transparent |
| 正文文本 | `#1f2937` | `500` | transparent |
| 列表项 | `#1f2937` | `500` | transparent |
| 辅助文字 | `#6b7280` | `400` | transparent |
| 信息卡片 | `#1f2937` | - | `#f3f4f6` |
| 摘要卡片 | `#1f2937` | - | `#fef3c7` |
| 警告卡片 | `#dc2626` | - | `#fee2e2` |
| 成功状态 | `#16a34a` | `700` | `#dcfce7` |
| 警告状态 | `#ca8a04` | `700` | `#fef9c3` |
| 危险状态 | `#dc2626` | `700` | `#fee2e2` |

---

## 八、完整步骤清单

```
□ 1. npm install html2pdf.js --save
□ 2. 添加导出按钮HTML
□ 3. 添加按钮CSS样式
□ 4. 绑定点击事件
□ 5. 复制 exportToPDF 方法
□ 6. 复制 forceSolidStyles 方法
□ 7. 复制 formatDate 方法
□ 8. 根据实际DOM修改 forceSolidStyles 中的class匹配规则
□ 9. 测试导出功能
□ 10. 重启容器使更改生效
```

---

## 九、注意事项

### 必须做的

1. **使用UMD模块导入方式**：`html2pdfModule.default || html2pdfModule`
2. **深拷贝节点**：`cloneNode(true)`
3. **离屏渲染**：容器放在 `-9999px` 位置
4. **调用forceSolidStyles**：固化所有样式
5. **清理临时容器**：在finally块中removeChild

### 必须不做的

1. ❌ 不要直接传入原始DOM，必须clone
2. ❌ 不要依赖Tailwind class，必须内联覆盖样式
3. ❌ 不要省略opacity强制覆盖
4. ❌ 不要使用CSS变量颜色

---

## 十、调试技巧

如果导出仍有问题，开启日志：

```javascript
html2canvas: {
    logging: true,  // 开启日志
    ...
}
```

在浏览器控制台查看html2canvas的渲染过程。

---

**文档版本**：v1.0
**适用项目**：所有需要PDF导出功能的前端项目