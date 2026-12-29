from playwright.sync_api import sync_playwright
import os
assert os.getenv("LOCAL_DEMO_TEST")=="1", "Run only against a fresh local demo server"
url='http://localhost:3010'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page(); t.set_default_timeout(4000)
 t.on('pageerror',lambda e:print(e))
 def go(path):
  t.goto(url+path,wait_until='networkidle')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
 for w in [320,390,768,1440]:
  t.set_viewport_size(dict(width=w,height=850))
  for path in ['/','/collection/sofas','/basket','/custom','/admin']:go(path)
  print(w,'ok')
 go('/')
 t.locator('.card').first.click();t.wait_for_load_state('networkidle')
 t.get_by_text('Add to basket').first.click();t.get_by_text('In basket').click();t.wait_for_load_state('networkidle')
 t.get_by_text('Request quote on WhatsApp').click()
 assert 'Velvet' in t.locator('dialog textarea').input_value()
 go('/custom')
 for i,s in enumerate(['Test','Jayanagar','Seat']):t.locator('input').nth(i).fill(s)
 t.locator('form button').click();assert 'Jayanagar' in t.locator('dialog textarea').input_value()
 print('basket + custom OK')
 go('/admin')
 def login():
  t.locator('input').first.fill(os.environ['STORE_ADMIN_KEY']);t.get_by_text('Sign in').click()
 login();t.get_by_text('New collection').click()
 for name in ['Collection name','Description','Design name']:t.get_by_label(name).fill('Tester')
 t.locator('input[type=file]').set_input_files('public/sofa.jpg')
 t.wait_for_selector('img');t.get_by_text('Publish collection').click();t.wait_for_load_state('networkidle')
 go('/');t.get_by_text('Tester').click();t.wait_for_load_state('networkidle');assert t.locator('article img').evaluate('img=>img.naturalWidth')>0
 go('/admin');login();t.get_by_text('Edit Tester').click();t.on('dialog',lambda d:d.accept());t.get_by_text('Delete collection').click();t.wait_for_timeout(700);go('/');assert not t.get_by_text('Tester').count()
 print('admin OK')
