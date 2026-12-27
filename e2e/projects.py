"""Save, reopen and delete a project. Run while both servers are up."""
import time
from playwright.sync_api import expect, sync_playwright
from PIL import Image

Image.new("RGB", (400, 200), "purple").save("test-image.png")
with sync_playwright() as p:
    page = p.chromium.launch().new_page()
    page.goto("http://localhost:5173/signup")
    page.get_by_label("Email").fill(f"prj-{int(time.time())}@example.com")
    page.locator("#password").fill("correct-horse-battery")
    page.get_by_role("button", name="Create account").click()
    page.get_by_role("link", name="Edit your first image").click()
    page.locator("input[type=file]").set_input_files("test-image.png")
    page.get_by_role("button", name="Rotate right").click()
    page.get_by_role("button", name="Save").click()
    expect(page.get_by_role("button", name="Saved")).to_be_visible()
    page.reload()
    expect(page.get_by_label("Width")).to_have_value("200")
    page.goto("http://localhost:5173/")
    delete = page.get_by_role("button", name="Delete test-image")
    delete.click(); delete.click()
    expect(page.get_by_text("No projects yet")).to_be_visible()
    print("projects e2e passed")
