// 只在主框架中运行
if (window.top === window.self) {
  window.addEventListener('DOMContentLoaded', createTimeUI);
}

// 创建时间管理UI
function createTimeUI() {
  // 检测当前域名
  const domain = new URL(window.location.href).hostname;
  
  // 检测主题模式
  const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const bgColor = isDarkMode ? '#272727' : '#bbbbbb';
  const textColor = isDarkMode ? '#fff' : '#000';
  
  // 创建主容器
  const container = document.createElement('div');
  container.id = 'global-time-manager';
  container.style = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: ${bgColor};
    border-radius: 15px;
    padding: 25px;
    width: min(90%, 340px);
    box-shadow: 0 5px 25px rgba(0,0,0,0.3);
    z-index: 999999;
    color: ${textColor};
    font-family: system-ui, -apple-system, sans-serif;
  `;
  
  // 添加标题
  const title = document.createElement('h2');
  title.style = `margin: 0 0 20px; text-align: center; font-size: 1.2rem;`;
  title.textContent = `您正在浏览 ${domain}，请合理安排时间`;
  container.appendChild(title);
  
  // 时间选择按钮容器
  const timeButtons = document.createElement('div');
  timeButtons.style = `
    display: flex;
    gap: 15px;
    justify-content: center;
    margin-bottom: 25px;
  `;
  
  // 添加时间选择按钮
  [5, 10, 20].forEach(min => {
    const btn = createTimeButton(min, bgColor, textColor);
    timeButtons.appendChild(btn);
  });
  container.appendChild(timeButtons);
  
  // 自定义时间输入框
  const inputContainer = document.createElement('div');
  inputContainer.style = `
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
  `;
  
  const customInput = document.createElement('input');
  customInput.id = 'custom-time-input';
  customInput.type = 'number';
  customInput.min = '1';
  customInput.placeholder = '输入自定义时间 (分钟)';
  customInput.style = `
    flex: 1;
    padding: 12px;
    border-radius: 8px;
    border: 1px solid ${textColor === '#000' ? '#999' : '#555'};
    background: ${isDarkMode ? '#333' : '#e0e0e0'};
    color: ${textColor};
  `;
  inputContainer.appendChild(customInput);
  
  const quickBtn = document.createElement('button');
  quickBtn.textContent = '30分钟';
  quickBtn.style = `
    background: ${bgColor};
    color: ${textColor};
    border: 1px solid ${textColor === '#000' ? '#999' : '#555'};
    border-radius: 8px;
    padding: 0 10px;
    cursor: pointer;
  `;
  quickBtn.addEventListener('click', () => {
    customInput.value = '30';
    setSelectedTime(30);
  });
  inputContainer.appendChild(quickBtn);
  
  container.appendChild(inputContainer);
  
  // 操作按钮区域
  const actionButtons = document.createElement('div');
  actionButtons.style = `
    display: flex;
    justify-content: space-between;
    gap: 15px;
  `;
  
  // 稍后提醒按钮
  const laterBtn = document.createElement('button');
  laterBtn.textContent = '稍后提醒';
  laterBtn.style = `
    flex: 1;
    padding: 12px;
    background: transparent;
    color: ${textColor};
    border: 1px solid ${textColor === '#000' ? '#999' : '#555'};
    border-radius: 8px;
    cursor: pointer;
  `;
  laterBtn.addEventListener('click', () => {
    container.style.display = 'none';
    setTimeout(() => container.style.display = 'block', 60000); // 1分钟后再次显示
  });
  actionButtons.appendChild(laterBtn);
  
  // 确认按钮
  const confirmBtn = document.createElement('button');
  confirmBtn.textContent = '开始计时';
  confirmBtn.style = `
    flex: 1;
    padding: 12px;
    background: #27ae60;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
  `;
  
  // 确认按钮点击事件
  confirmBtn.addEventListener('click', () => {
    const minutes = customInput.value ? parseInt(customInput.value) : selectedMinutes;
    if (!isNaN(minutes) && minutes > 0) {
      container.remove();
      chrome.runtime.sendMessage({
        action: 'startTimer', 
        minutes: minutes,
        url: window.location.href,
        domain: domain
      });
    } else {
      customInput.style.borderColor = 'red';
      setTimeout(() => customInput.style.borderColor = '', 1500);
    }
  });
  
  actionButtons.appendChild(confirmBtn);
  container.appendChild(actionButtons);
  
  // 添加到页面
  document.body.appendChild(container);
  
  // 设置选中时间
  let selectedMinutes = 20;
  
  function setSelectedTime(minutes) {
    selectedMinutes = minutes;
    customInput.value = '';
    // 重置所有按钮样式
    document.querySelectorAll('.time-btn').forEach(btn => {
      btn.style.background = bgColor;
      btn.style.color = textColor;
    });
    // 高亮当前选择
    event.target.style.background = '#27ae60';
    event.target.style.color = 'white';
  }
  
  function createTimeButton(minutes, bgColor, textColor) {
    const button = document.createElement('button');
    button.className = 'time-btn';
    button.textContent = `${minutes}分钟`;
    button.style = `
      padding: 10px 15px;
      background: ${bgColor};
      color: ${textColor};
      border: 1px solid ${textColor === '#000' ? '#999' : '#555'};
      border-radius: 8px;
      cursor: pointer;
      `;
    button.addEventListener('click', function() {
      setSelectedTime(minutes);
    });
    return button;
  }
}