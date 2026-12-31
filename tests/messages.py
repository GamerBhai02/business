from playwright.sync_api import sync_playwright
from urllib.parse import unquote
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page();t.set_default_timeout(5000)
 t.route('https://wa.me/**',lambda r:r.fulfill(body='test'))
 for path in ['collection/sofas','custom']:
  t.goto('http://localhost:3011/'+path,wait_until='networkidle')
  if path=='custom':
   for i,s in enumerate(['A & B','Indiranagar','Sofa']):t.locator('input').nth(i).fill(s)
   t.locator('form button').click()
  else:t.get_by_text('Enquire on WhatsApp').click()
  t.wait_for_url('https://wa.me/**')
  assert "Hello Aaram Living," in unquote(t.url)
  print(unquote(t.url))
