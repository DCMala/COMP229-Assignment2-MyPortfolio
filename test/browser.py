"""Run the production portfolio in Chromium against a seeded demo database."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import time
from urllib.request import urlopen
from uuid import uuid4

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(__doc__)
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()
if args.screenshots:
    args.screenshots.mkdir(parents=True, exist_ok=True)

settings = json.loads(subprocess.check_output([
    "node", "--env-file=.env", "-p",
    'JSON.stringify({port:process.env.PORT, email:process.env.ADMIN_EMAIL, password:process.env.ADMIN_PASSWORD})'
], text=True))
port = settings.get("port") or 3000
base = f"http://127.0.0.1:{port}"
name = "Portfolio Demo User"
email = f"reader-{uuid4().hex[:8]}@example.test"
password = uuid4().hex
suffix = " " + uuid4().hex[:6]
server = None


def stop():
    if server and server.poll() is None:
        server.terminate()
        server.wait(timeout=10)


def start():
    global server
    server = subprocess.Popen(["node", "server.js"])
    for _ in range(60):
        if server.poll() is not None:
            raise RuntimeError("Express exited during startup.")
        try:
            with urlopen(base + "/api/projects", timeout=1) as response:
                if response.status == 200:
                    return
        except OSError:
            time.sleep(.25)
    raise RuntimeError("Express did not start.")


def capture(page, filename):
    if args.screenshots:
        page.screenshot(path=str(args.screenshots / f"{filename}.png"), animations="disabled")


def signin(page, address, secret):
    page.get_by_role("banner").get_by_role("link", name="Sign in", exact=True).click()
    page.get_by_label("Email", exact=True).fill(address)
    page.get_by_label("Password", exact=True).fill(secret)
    page.get_by_role("button", name="Sign in", exact=True).click()
    expect(page.get_by_role("button", name="Sign out")).to_be_visible()


try:
    start()
    with sync_playwright() as playwright:
        options = {"headless": True}
        if os.getenv("CHROMIUM_EXECUTABLE"):
            options["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
        browser = playwright.chromium.launch(**options)
        page = browser.new_page(viewport={"width": 1120, "height": 970})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("dialog", lambda dialog: dialog.accept())
        page.goto(base)
        expect(page.get_by_role("heading", name="Welcome to My Portfolio")).to_be_visible()
        page.get_by_role("link", name="About Me", exact=True).click()
        expect(page.get_by_role("img", name="Dylan Malala")).to_be_visible()
        assert page.request.get(base + "/Dylan-Malala-Resume.pdf").ok
        page.get_by_role("link", name="Sign up", exact=True).click()
        page.get_by_label("Full name").fill(name)
        page.get_by_label("Email", exact=True).fill(email)
        page.get_by_label("Password", exact=True).fill(password)
        capture(page, "01-signup")
        page.get_by_role("button", name="Sign up", exact=True).click()
        expect(page.get_by_role("status")).to_contain_text("Account created.")
        capture(page, "02-signin")
        page.get_by_label("Email", exact=True).fill(email)
        page.get_by_label("Password", exact=True).fill("incorrect password")
        page.get_by_role("button", name="Sign in", exact=True).click()
        expect(page.get_by_role("alert")).to_contain_text("incorrect")
        page.get_by_label("Password", exact=True).fill(password)
        page.get_by_role("button", name="Sign in", exact=True).click()
        expect(page.get_by_text("User access · Read only")).to_be_visible()
        expect(page.get_by_role("heading", name="Inventory Management Application")).to_be_visible()
        expect(page.get_by_role("button", name="Add project")).to_have_count(0)
        capture(page, "03-user")
        for nav, resource in [("Education", "qualification"), ("Contact Me", "contact")]:
            page.get_by_role("link", name=nav, exact=True).click()
            expect(page.get_by_text("User access · Read only")).to_be_visible()
            expect(page.get_by_role("button", name=f"Add {resource}")).to_have_count(0)
        page.get_by_role("button", name="Sign out").click()
        expect(page.get_by_role("banner").get_by_role("link", name="Sign in", exact=True)).to_be_visible()
        signin(page, settings["email"], settings["password"])
        expect(page.get_by_text("Admin access")).to_be_visible()
        print("PASS Signup, failed and successful signin, User read-only views, signout and Admin signin", flush=True)

        reader = browser.new_page()
        reader.on("pageerror", lambda error: errors.append(str(error)))
        reader.goto(base)
        signin(reader, email, password)

        for nav, resource in [
            ("Projects", "project"), ("Education", "qualification"), ("Contact Me", "contact")
        ]:
            page.get_by_role("link", name=nav, exact=True).click()
            page.get_by_role("button", name=f"Add {resource}", exact=True).click()
            title = f"Demo {resource.title()}" + suffix
            if resource != "contact":
                page.get_by_label("Title", exact=True).fill(title)
                page.get_by_label("Completion date").fill("2026-11-19")
                page.get_by_label("Description").fill("Temporary record for the portfolio demonstration.")
            else:
                title = "Demo Contact" + suffix
                page.get_by_label("Contact number").fill("+1 780 555 0100")
                page.get_by_label("Message").fill("Temporary message for the portfolio demonstration.")
            page.get_by_label("First name").fill("Demo")
            page.get_by_label("Last name").fill("Contact" + suffix if resource == "contact" else "Record")
            page.get_by_label("Email address").fill("record@example.test")
            if resource == "project":
                capture(page, "04-admin-create-form")
                page.get_by_label("Title", exact=True).fill("   ")
                page.get_by_role("button", name="Save project").click()
                expect(page.get_by_role("alert")).to_contain_text("Title is required")
                page.get_by_label("Title", exact=True).fill(title)
            page.get_by_role("button", name=f"Save {resource}").click()
            expect(page.get_by_role("status")).to_contain_text(f"{resource.title()} created.")
            card = page.locator("article").filter(has=page.get_by_role("heading", name=title, exact=True))
            expect(card).to_be_visible()
            if resource == "project" and args.screenshots:
                card.screenshot(path=str(args.screenshots / "05-admin-created.png"))
            card.get_by_role("button", name="Edit", exact=True).click()
            updated = title + " Updated"
            page.get_by_label("Last name" if resource == "contact" else "Title", exact=True).fill(
                "Contact" + suffix + " Updated" if resource == "contact" else updated
            )
            page.get_by_role("button", name=f"Save {resource}").click()
            expect(page.get_by_role("status")).to_contain_text(f"{resource.title()} updated.")
            updated_card = page.locator("article").filter(has=page.get_by_role("heading", name=updated, exact=True))
            if resource == "project":
                stop()
                start()
                page.reload()
                expect(updated_card).to_be_visible()
                expect(page.get_by_text("Admin access")).to_be_visible()
                updated_card.scroll_into_view_if_needed()
                capture(page, "06-persistence")
            if resource in {"qualification", "contact"} and args.screenshots:
                filename = "07-qualification" if resource == "qualification" else "08-contact"
                updated_card.screenshot(path=str(args.screenshots / f"{filename}.png"))
            reader.get_by_role("link", name=nav, exact=True).click()
            reader.reload()
            expect(reader.get_by_text("User access · Read only")).to_be_visible()
            reader_card = reader.locator("article").filter(
                has=reader.get_by_role("heading", name=updated, exact=True)
            )
            expect(reader_card).to_be_visible()
            expect(reader_card.get_by_role("button")).to_have_count(0)

            updated_card.get_by_role("button", name="Delete", exact=True).click()
            expect(page.get_by_role("status")).to_contain_text(f"{resource.title()} deleted.")
            expect(updated_card).to_have_count(0)
            if resource == "contact":
                capture(page, "09-delete")
            print(f"PASS {resource.title()} create, read, edit and delete" +
                  (" with Express restart and fresh MongoDB read" if resource == "project" else ""), flush=True)

        reader.close()
        print("PASS Separate User session reads each Admin update without edit or delete controls", flush=True)

        mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mobile.goto(base + "/education")
        expect(mobile.get_by_role("heading", name="Education & Qualifications")).to_be_visible()
        assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors
        print("PASS 390 px mobile layout and no uncaught browser errors", flush=True)
        browser.close()
finally:
    stop()
