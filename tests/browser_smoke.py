"""Run with npm run dev and Python Playwright + Chromium installed."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1440,'height':1000})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 base='http://127.0.0.1:5173'
 page.goto(base);page.wait_for_selector('h1')
 page.screenshot(path='/tmp/gajanana-v2-desktop.jpg',quality=85,type='jpeg')
 assert page.locator('h1').inner_text()=='Make your brand impossible to miss.'
 page.goto(base+'/services')
 assert page.locator('.service-card').count()==62
 page.get_by_label('Search services').fill('business card')
 assert 'Visiting Cards' in page.locator('.service-card').first.inner_text()
 page.get_by_label('Search services').fill('')
 page.get_by_label('Category',exact=True).select_option('Digital marketing')
 assert page.locator('.service-card').count()==7
 page.goto(base+'/services')
 page.locator('.service-card').filter(has_text='Visiting Cards').get_by_role('link').click()
 page.wait_for_timeout(300)
 assert page.evaluate('window.scrollY')<10
 page.get_by_label('Quantity / units (optional)').fill('500')
 page.get_by_label('Finish',exact=True).select_option('Matte')
 page.get_by_role('button',name='Add to quote basket').click()
 page.goto(base+'/services/flyers')
 page.get_by_label('Quantity / units (optional)').fill('250')
 page.get_by_role('button',name='Add to quote basket').click()
 page.goto(base+'/quote')
 assert page.locator('.basket-item').count()==2
 page.reload();assert page.locator('.basket-item').count()==2
 page.get_by_text('Preview WhatsApp message').click()
 assert 'Matte' in page.locator('.message-preview').inner_text()
 assert 'Flyers' in page.locator('.message-preview').inner_text()
 page.get_by_role('button',name='Remove').first.click()
 assert page.locator('.basket-item').count()==1
 page.goto(base+'/packages')
 page.get_by_role('button',name='Build this quote →').first.click()
 assert page.locator('.basket-item').count()==5
 page.goto(base+'/')
 page.get_by_role('button',name='Chat on WhatsApp').first.click()
 assert page.get_by_role('dialog').is_visible()
 assert 'wa.me/917483444705' in page.get_by_role('link',name='Continue to WhatsApp').get_attribute('href')
 page.get_by_role('button',name='Close',exact=True).click()
 for width in [390,768]:
  page.set_viewport_size({'width':width,'height':844})
  for path in ['/','/services','/services/visiting-cards','/quote','/packages','/contact']:
   page.goto(base+path);page.wait_for_selector('h1')
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(width,path)
  page.goto(base+'/')
  page.get_by_role('button',name='Menu',exact=True).click()
  assert page.get_by_role('navigation',name='Main').is_visible()
  page.get_by_role('button',name='Close',exact=True).click()
  if width==390:page.screenshot(path='/tmp/gajanana-v2-mobile.jpg',quality=85,type='jpeg')
 assert not errors,errors
 print('PASS: desktop and mobile catalogue, filters, scroll, basket, persistence, package, WhatsApp link, navigation and overflow checks.')
 browser.close()
