"""Browser test against the real API and web app. Run while both servers are up."""
import sys, time
from playwright.sync_api import expect, sync_playwright

WEB, PW = "http://localhost:5173", "correct-horse-battery"
email = f"e2e-{int(time.time())}@example.com"

with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    def url(path): expect(page).to_have_url(WEB + path)
    def submit(name, password=PW):
        page.get_by_label("Email").fill(email)
        page.locator("#password").fill(password)
        page.get_by_role("button", name=name).click()
    def theme(): return page.evaluate("document.documentElement.dataset.theme")

    page.goto(WEB + "/"); expect(page.get_by_role("heading", level=1)).to_contain_text("Everything Creative")
    page.goto(WEB + "/signup"); submit("Create account", "short")
    expect(page.locator("#password")).to_have_attribute("aria-invalid", "true")
    page.get_by_role("button", name="Show password").click()
    expect(page.locator("#password")).to_have_attribute("type", "text")
    submit("Create account"); url("/")
    expect(page.get_by_text("No projects yet")).to_be_visible()
    page.reload(); url("/")

    before = theme()
    page.get_by_role("button", name="theme").click()
    after = theme(); assert after != before
    page.reload(); url("/"); assert theme() == after
    page.screenshot(path="/tmp/desktop.png")

    for width in (390, 820):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        if width == 390: page.screenshot(path="/tmp/phone.png")

    page.get_by_role("button", name="Log out").click(); expect(page.get_by_role("heading", level=1)).to_contain_text("Everything Creative")
    page.goto(WEB + "/studio/image"); url("/login")
    submit("Log in", "wrong-password-here")
    expect(page.get_by_role("alert")).to_contain_text("incorrect")
    submit("Log in"); url("/")
    assert not errors, errors
    print("e2e passed")
