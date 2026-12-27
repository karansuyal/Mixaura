"""Image Studio browser test. Run while both servers are up."""
import time
from PIL import Image
from playwright.sync_api import expect, sync_playwright

Image.new("RGB", (400, 200), "purple").save("test-image.png")
with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={"width": 1280, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://localhost:5173/signup")
    page.get_by_label("Email").fill(f"img-{int(time.time())}@example.com")
    page.locator("#password").fill("correct-horse-battery")
    page.get_by_role("button", name="Create account").click()
    page.get_by_role("link", name="Image Studio").last.click()
    page.get_by_role("link", name="All-in-one editor").click()
    page.locator("input[type=file]").set_input_files("test-image.png")
    width, height = page.get_by_label("Width"), page.get_by_label("Height")
    expect(width).to_have_value("400")
    page.get_by_role("button", name="Rotate right").click()
    expect(width).to_have_value("200")
    page.get_by_role("button", name="Undo").click()
    expect(width).to_have_value("400")
    width.fill("200")
    expect(height).to_have_value("100")
    page.get_by_role("button", name="Apply size").click()
    page.get_by_role("button", name="Crop", exact=True).click()
    b = page.get_by_label("Image preview").bounding_box()
    page.mouse.move(b["x"], b["y"]); page.mouse.down()
    page.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"]); page.mouse.up()
    page.get_by_role("button", name="Apply crop").click()
    expect(width).to_have_value("100")
    page.get_by_label("Format").select_option("image/jpeg")
    with page.expect_download() as d:
        page.get_by_role("button", name="Download").click()
    d.value.save_as("test-out.jpg")
    with Image.open("test-out.jpg") as out:
        assert out.format == "JPEG" and out.size == (100, 100), out.size
    page.set_viewport_size({"width": 390, "height": 800})
    assert page.evaluate("document.documentElement.scrollWidth") <= 390
    assert not errors, errors
    print("image e2e passed")
