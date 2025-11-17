import puppeteer from 'puppeteer';

(async () => {
  console.log('Запуск браузера...');
  
  // Запускаем браузер с видимым окном
  const browser = await puppeteer.launch({
    headless: false, // Можно поставить true для скрытого режима
    defaultViewport: { width: 1280, height: 800 }
  });
  
  const page = await browser.newPage();
  
  try {
    // 1. Переходим на Google
    
    console.log('Переход на Google...');
    await page.goto('https://www.google.com', { waitUntil: 'networkidle2' });
    
    // Закрываем cookie баннер, если есть
    try {
      await page.click('button[id*="accept"], button[id*="Accept"]', { timeout: 2000 });
    } catch (e) {
      // Игнорируем, если баннера нет
    }
    
    // 2. Ищем bbc.com в Google
    console.log('Поиск bbc.com...');
    await page.type('textarea[name="q"], input[name="q"]', 'bbc.com');
    await page.keyboard.press('Enter');
    
    // Ждем результатов поиска
    await page.waitForNavigation({ waitUntil: 'networkidle2' });
    
    // 3. Кликаем на первый результат (ссылку на BBC)
    console.log('Переход на BBC...');
    await page.waitForSelector('div#search a[href*="bbc.com"]');
    await page.click('div#search a[href*="bbc.com"]');
    
    // Ждем загрузки страницы BBC
    await page.waitForNavigation({ waitUntil: 'networkidle2' });
    
    // 4. Находим заголовок первой новости
    console.log('Поиск заголовка первой новости...');
    
    // Пробуем разные селекторы для заголовков новостей BBC
    const selectors = [
      'h2[data-testid*="card-headline"]',
      'h2.sc-4fedabc7-3',
      'article h2',
      '[data-testid="edinburgh-card"] h2',
      'a[data-testid*="internal-link"] h2'
    ];
    
    let headline = null;
    for (const selector of selectors) {
      try {
        await page.waitForSelector(selector, { timeout: 3000 });
        headline = await page.$eval(selector, el => el.textContent.trim());
        if (headline) break;
      } catch (e) {
        continue;
      }
    }
    
    if (headline) {
      console.log('\n=================================');
      console.log('ЗАГОЛОВОК ПЕРВОЙ НОВОСТИ:');
      console.log(headline);
      console.log('=================================\n');
    } else {
      console.log('Не удалось найти заголовок новости');
    }
    
  } catch (error) {
    console.error('Произошла ошибка:', error.message);
  } finally {
    // Закрываем браузер
    await browser.close();
    console.log('Браузер закрыт');
  }
})();
