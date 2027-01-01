"""AB-01A targeted browser proof (no formal save). Run against a built
development center, local or public, using a fresh Chromium browser context.

Usage: python tests/academies/points-browser.py URL [artifact-directory]
Optional CHROMIUM_EXECUTABLE points to a locally available Chromium binary.
URL example: http://127.0.0.1:8080/web/development-center/#locations
"""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json, math, os, sys

ROOT=Path(__file__).resolve().parents[2]
def data(n):
    return json.loads((ROOT/'src/academies/points'/f'{n}.json').read_text())['points']
def point_stats():
    return 'window.WandaoDevelopmentCenter?.getExtensionStats?.()'
actual, actual2=data('01'),data('02')
target=min([p for p in actual if 'npc' in p['uses']],key=lambda p:math.hypot(p['x']-988,p['y']-1862))
npc=sum('npc' in p['uses'] for p in actual)
url=sys.argv[1]
output=Path(sys.argv[2]) if len(sys.argv)>2 else None
if output:output.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    config={'args':['--no-sandbox']}
    if os.environ.get('CHROMIUM_EXECUTABLE'):config['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
    browser=p.chromium.launch(**config)
    for w,h in [(1280,900),(390,844),(844,390)]:
        context=browser.new_context(viewport={'width':w,'height':h},is_mobile=w==390,has_touch=w==390)
        page=context.new_page();errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.wait_for_function(f'{point_stats()}?.ready && {point_stats()}?.pointInspection?.total==={len(actual)}',timeout=30000)
        expect(page.get_by_label('定位點學院',exact=True).locator('option')).to_have_count(40)
        key='wandao.development-center.city.stage4.v1'
        before=page.evaluate(f'localStorage.getItem({json.dumps(key)})')
        page.get_by_label('選擇定位點',exact=True).select_option(target['id'])
        expect(page.get_by_text(target['name'],exact=True).first).to_be_visible()
        page.get_by_text('全圖定位點對照（可點選）').click()
        expect(page.locator('button[aria-label^="academy-01:p"]')).to_have_count(len(actual))
        page.get_by_text('只顯示NPC點',exact=True).click()
        expect(page.locator('button[aria-label^="academy-01:p"]')).to_have_count(npc)
        page.get_by_text('顯示定位點',exact=True).click()
        expect(page.locator('button[aria-label^="academy-01:p"]')).to_have_count(0)
        page.get_by_text('顯示定位點',exact=True).click()
        page.get_by_text('只顯示NPC點',exact=True).click()
        page.get_by_text('全圖定位點對照（可點選）').click()
        page.get_by_role('button',name='走到此點').click()
        page.wait_for_function(f'{point_stats()}?.pointInspection?.status.includes("原始座標抵達成功")',timeout=45000)
        reached=page.evaluate(point_stats()+'.position')
        assert math.hypot(reached['x']-target['x'],reached['y']-target['y'])<=1e-6
        if output:page.screenshot(path=str(output/f'A-location-{w}x{h}.png'),full_page=True)
        page.get_by_label('定位點學院',exact=True).select_option('academy-02')
        page.wait_for_function(f'{point_stats()}?.ready && {point_stats()}?.pointInspection?.mapId==="academy-02" && {point_stats()}?.pointInspection?.total==={len(actual2)}',timeout=30000)
        assert page.evaluate(f'localStorage.getItem({json.dumps(key)})')==before
        viewport=page.evaluate('({innerWidth,scrollWidth:document.documentElement.scrollWidth})')
        assert viewport['scrollWidth']<=viewport['innerWidth']
        page.locator('[data-nav=city]').click()
        page.wait_for_function('window.WandaoDevelopmentCenter?.getCity?.()?.ready',timeout=30000)
        assert page.evaluate('window.WandaoDevelopmentCenter.getCity().mapId')=='radial'
        assert not errors,errors
        print(json.dumps({'viewport':[w,h],'exactPoint':target['id'],'position':reached,
              'academySwitch':'02','normalCity':'radial','citySaveIsolated':True,'noOverflow':True,'pageErrors':errors},ensure_ascii=False))
        context.close()
    # Complete registry selection coverage, without repeating old map movement
    # or art tests for every viewport. Await real map and point load per academy.
    context=browser.new_context(viewport={'width':1280,'height':900})
    page=context.new_page();errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    page.wait_for_function(f'{point_stats()}?.pointInspection?.total>0',timeout=30000)
    for i in range(1,41):
        number=f'{i:02d}';mapId='academy-'+number;rows=data(number)
        page.get_by_label('定位點學院',exact=True).select_option(mapId)
        page.wait_for_function(f'{point_stats()}?.ready && {point_stats()}?.pointInspection?.mapId==="{mapId}" && {point_stats()}?.pointInspection?.total==={len(rows)}',timeout=30000)
        expect(page.get_by_label('選擇定位點',exact=True).locator('option')).to_have_count(len(rows)+1)
    assert not errors,errors
    print(json.dumps({'all40AcademiesLoaded':True,'pageErrors':errors}))
    context.close()
    browser.close()
