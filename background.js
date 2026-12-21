chrome.action.onClicked.addListener(async tab => {
  if (!tab.id) return;
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['blocks.js', 'panel.js'] });
  } catch (e) {
    console.log('inject fail', e);
  }
});