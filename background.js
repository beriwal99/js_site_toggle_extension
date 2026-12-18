const JAVASCRIPT_SETTING = chrome.contentSettings.javascript;

function isSupportedPage(urlString) {
  return (
    typeof urlString === "string" &&
    (urlString.startsWith("http://") ||
      urlString.startsWith("https://"))
  );
}

function getSitePattern(urlString) {
  const url = new URL(urlString);

  return `${url.protocol}//${url.hostname}/*`;
}

async function getJavaScriptSetting(url) {
  return new Promise((resolve) => {
    JAVASCRIPT_SETTING.get(
      {
        primaryUrl: url
      },
      resolve
    );
  });
}

async function disableJavaScript(url) {
  const pattern = getSitePattern(url);

  return new Promise((resolve, reject) => {
    JAVASCRIPT_SETTING.set(
      {
        primaryPattern: pattern,
        setting: "block"
      },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        resolve();
      }
    );
  });
}

async function enableJavaScript(url) {
  const pattern = getSitePattern(url);

  return new Promise((resolve, reject) => {
    JAVASCRIPT_SETTING.set(
      {
        primaryPattern: pattern,
        setting: "allow"
      },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        resolve();
      }
    );
  });
}

async function updateIndicator(tabId, url) {
  if (!tabId) {
    return;
  }

  if (!isSupportedPage(url)) {
    await chrome.action.setBadgeText({
      tabId,
      text: ""
    });

    await chrome.action.setTitle({
      tabId,
      title: "JavaScript cannot be changed on this page"
    });

    return;
  }

  const currentSetting = await getJavaScriptSetting(url);
  const javascriptIsBlocked = currentSetting.setting === "block";

  await chrome.action.setBadgeText({
    tabId,
    text: javascriptIsBlocked ? "OFF" : "ON"
  });

  await chrome.action.setBadgeBackgroundColor({
    tabId,
    color: javascriptIsBlocked ? "#C62828" : "#2E7D32"
  });

  await chrome.action.setTitle({
    tabId,
    title: javascriptIsBlocked
      ? "JavaScript is disabled for this website"
      : "JavaScript is enabled for this website"
  });
}

chrome.action.onClicked.addListener(async (tab) => {
  try {
    if (!tab.id || !tab.url || !isSupportedPage(tab.url)) {
      console.warn("JavaScript cannot be toggled on this page.");
      return;
    }

    const currentSetting = await getJavaScriptSetting(tab.url);
    const javascriptIsBlocked = currentSetting.setting === "block";

    if (javascriptIsBlocked) {
      await enableJavaScript(tab.url);
    } else {
      await disableJavaScript(tab.url);
    }

    await chrome.tabs.reload(tab.id);
    await updateIndicator(tab.id, tab.url);
  } catch (error) {
    console.error("Failed to toggle JavaScript:", error);
  }
});

// Update the badge when the user switches tabs.
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    await updateIndicator(tabId, tab.url);
  } catch (error) {
    console.error("Failed to update indicator:", error);
  }
});

// Update the badge when the current tab loads a different website.
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === "complete") {
    try {
      await updateIndicator(tabId, tab.url);
    } catch (error) {
      console.error("Failed to update indicator:", error);
    }
  }
});