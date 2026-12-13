"""Run with Python Playwright and Chrome after npm run build. Pass a site URL to check Pages."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8147/"
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.set_default_timeout(90000)

    def open_page(path):
        page.goto(url + "#" + path, wait_until="domcontentloaded")

    def click(action):
        page.locator(f'[data-act="{action}"]').click()

    def result():
        page.wait_for_selector("#output pre")
        assert not page.locator("#output .error").count(), page.inner_text("#output")
        return page.inner_text("#output").strip()

    open_page("week/1/read/3")
    click("sample")
    page.fill("#answer", "8")
    page.press("#answer", "Enter")
    assert "40 金币" in result()

    open_page("lab")
    page.fill("#code", 'print(input("城市"))\nprint(int(input("人数")) * 2)')
    click("run")
    page.fill("#answer", "上海")
    page.press("#answer", "Enter")
    page.wait_for_selector("#answer")
    assert "上海" in page.inner_text("#output")
    page.fill("#answer", "12")
    page.click("#output [type=submit]")
    assert result().endswith("24"), repr(page.inner_text("#output"))

    open_page("week/11/read/1")
    page.click(".file-panel summary")
    page.fill(".file-panel textarea", 'item,count\n"苹果,红",5\n')
    click("sample")
    assert "苹果,红 10" in result()
    with page.expect_download() as download:
        click("download-file")
    assert '"苹果,红",10' in download.value.path().read_text(encoding="utf8")

    open_page("week/12/read/7")
    page.click(".file-panel summary")
    data = page.input_value(".file-panel textarea")
    page.fill(".file-panel textarea", data.replace("150", "60"))
    click("sample")
    assert "75.333" in result()
    page.wait_for_selector("#output img")
    with page.expect_download() as download:
        page.click("#output a[download]")
    assert download.value.path().read_bytes().startswith(b"\x89PNG")
    assert page.evaluate("document.body.scrollWidth") == 390

    page.add_init_script("WebAssembly.Suspending = undefined")
    page.reload(wait_until="domcontentloaded")
    open_page("week/1/read/3")
    page.fill("#stdin", "7")
    click("sample")
    assert "35 金币" in result()
    browser.close()
    print("Input, file and chart checks passed.")
