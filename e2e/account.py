"""Password reset, change and account deletion. Run with the API log path: python e2e/account.py api.log"""
import re, sys, time
from playwright.sync_api import expect, sync_playwright
W, email = "http://localhost:5173", f"acc-{int(time.time())}@example.com"
with sync_playwright() as p:
    page = p.chromium.launch().new_page()
    def fill(label, value): page.get_by_label(label).fill(value)
    def click(name): page.get_by_role("button", name=name).click()
    page.goto(W + "/signup"); fill("Email", email); page.locator("#password").fill("first-password-1"); click("Create account")
    page.get_by_role("link", name="Settings").wait_for(); click("Log out"); page.get_by_role("link", name="Log in").wait_for(); page.goto(W + "/login")
    page.get_by_role("link", name="Forgot password?").click(); fill("Email", email); click("Send reset link")
    expect(page.get_by_role("status")).to_contain_text("reset link")
    time.sleep(1)
    link = re.findall(rf"LINK for {re.escape(email)}: (\S+)", open(sys.argv[1]).read())[-1]
    page.goto(link); fill("New password", "second-password-2"); click("Set password")
    expect(page.get_by_role("status")).to_contain_text("Password changed")
    page.goto(W + "/login"); fill("Email", email); page.locator("#password").fill("second-password-2"); click("Log in")
    page.get_by_role("link", name="Settings").click()
    fill("Current password", "second-password-2"); fill("New password", "third-password-3"); click("Change password")
    expect(page.get_by_role("status")).to_contain_text("Password changed")
    fill("Enter your password", "third-password-3"); click("Delete my account")
    expect(page).to_have_url(W + "/login")
    print("account e2e passed")
