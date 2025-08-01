// 当前活动计时器
let activeTimers = {};

// 接收消息处理
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startTimer') {
    handleTimerStart(message.minutes, message.domain, message.url);
  }
});

// 创建计时器
function handleTimerStart(minutes, domain, url) {
  // 清除该域名的旧计时器（如果存在）
  if (activeTimers[domain]) {
    clearTimeout(activeTimers[domain]);
  }
  
  // 计算结束时间
  const endTime = Date.now() + minutes * 60000;
  
  // 创建新计时器
  activeTimers[domain] = setTimeout(() => {
    showTimerNotification(domain, minutes, url);
    delete activeTimers[domain];
  }, minutes * 60000);
  
  // 存储计时信息
  chrome.storage.local.set({ 
    timers: {
      ...chrome.storage.local.get('timers').timers,
      [domain]: endTime
    }
  });
}

// 显示计时结束通知
function showTimerNotification(domain, minutes, url) {
  // 创建通知
  chrome.notifications.create(`timer-${Date.now()}`, {
    type: 'basic',
    iconUrl: 'icon48.png',
    title: '浏览时间结束',
    message: `您在 ${domain} 停留的 ${minutes} 分钟已结束`,
    buttons: [{ title: '查看网站' }],
    priority: 2
  });
  
  // 通知点击处理
  chrome.notifications.onClicked.addListener((notificationId) => {
    chrome.tabs.create({ url: url });
  });
  
  // 按钮点击处理
  chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
    if (buttonIndex === 0) {
      chrome.tabs.create({ url: url });
    }
  });
}

// 启动时恢复计时器
chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.get('timers', (data) => {
    if (data.timers) {
      Object.entries(data.timers).forEach(([domain, endTime]) => {
        const timeLeft = endTime - Date.now();
        if (timeLeft > 0) {
          const minutesLeft = Math.ceil(timeLeft / 60000);
          activeTimers[domain] = setTimeout(() => {
            showTimerNotification(domain, minutesLeft);
            delete activeTimers[domain];
          }, timeLeft);
        } else {
          // 清理过期计时器
          chrome.storage.local.remove(`timers.${domain}`);
        }
      });
    }
  });
});