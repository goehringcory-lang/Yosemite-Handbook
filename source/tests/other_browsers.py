"""Open every page and picture in Firefox, or in WebKit, the engine behind Safari. Look for errors and for things wider
than the window.

other_browsers.py firefox|webkit K N [phone] [press] [address …]
    part K of N, or only the addresses named. Named pages are also saved as pictures in OUT.
    phone   at 390 x 780, the size of a phone, and not at the size of a laptop
    press   also use every control, as monkey.py does

Both need selenium (PyPI). Firefox needs FIREFOX and GECKODRIVER set to the two programs, which are packages in conda-forge.
WebKit needs the package webkit2gtk-driver of Ubuntu, and a screen: where there is none, start the test with xvfb-run -a.
Without a graphics card Firefox has no 3D, so the relief maps show a message instead. WebKit draws them.
"""

import os
import sys
import tempfile
import time
from pathlib import Path

from common import HERE, OUT, PAGE
from selenium import webdriver
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.firefox.options import Options as FirefoxOptions
from selenium.webdriver.firefox.service import Service as FirefoxService
from selenium.webdriver.webkitgtk.options import Options as WebKitOptions
from selenium.webdriver.webkitgtk.service import Service as WebKitService

# The page needs no internet. Everything that Firefox itself asks for goes to a closed port on this computer.
OFFLINE = {
    "network.proxy.type": 1,
    "network.proxy.http": "127.0.0.1",
    "network.proxy.http_port": 9,
    "network.proxy.ssl": "127.0.0.1",
    "network.proxy.ssl_port": 9,
    "services.settings.server": "data:,",
}
WEBKIT = "/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser"
# No window is as narrow as a phone. A frame inside a page can be.
PHONE = '<!doctype html><body style="margin:0"><iframe src="{}" style="border:0;width:390px;height:780px"></iframe>'
PREPARE = """window.errors = [];
addEventListener('error', e => errors.push(e.message));
addEventListener('unhandledrejection', e => errors.push('rejection: ' + e.reason));
window.print = () => {};
window.nap = ms => new Promise(r => setTimeout(r, ms));
Element.prototype.setPointerCapture = Element.prototype.releasePointerCapture = () => {}; // refuse made-up pointers"""
EVERYTHING = """return ['home', 'about', ...__yg.GR.map(g => g.id),
  ...__yg.ALL.flatMap(c => (c.s ? c.s.map((s, i) => c.id + '.' + (i + 1)) : [c.id]))]"""
OPEN = "errors.length = 0; try { __yg.go(arguments[0]) } catch (e) { errors.push('go: ' + e.message) }"
PRESS = f"""const done = arguments[0];
({(HERE / 'press.js').read_text()})().then(done, e => done([0, 'stopped: ' + e]))"""


def firefox():
    options = FirefoxOptions()
    options.binary_location = os.environ["FIREFOX"]
    options.add_argument("-headless")
    options.set_preference("ui.prefersReducedMotion", 1)
    for name, value in OFFLINE.items():
        options.set_preference(name, value)
    return webdriver.Firefox(options=options, service=FirefoxService(os.environ["GECKODRIVER"], log_output=os.devnull))


def webkit():
    # it takes the wish for less motion from the settings of the desktop
    settings = Path(tempfile.mkdtemp())
    (settings / "gtk-3.0").mkdir()
    (settings / "gtk-3.0" / "settings.ini").write_text("[Settings]\ngtk-enable-animations=0\n")
    os.environ["XDG_CONFIG_HOME"] = str(settings)
    options = WebKitOptions()
    options.binary_location = os.environ.get("WEBKIT", WEBKIT)
    options.add_argument("--automation")
    return webdriver.WebKitGTK(
        options=options, service=WebKitService("/usr/bin/WebKitWebDriver", log_output=os.devnull)
    )


def main():
    name, part, parts, rest = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
    phone, press = "phone" in rest, "press" in rest
    named = [word for word in rest if word not in ("phone", "press")]
    driver = {"firefox": firefox, "webkit": webkit}[name]()
    try:
        driver.set_script_timeout(180)  # the largest 3D pictures are slow without a graphics card
        if phone:
            around = Path(tempfile.mkdtemp()) / "phone.html"
            around.write_text(PHONE.format(PAGE.as_uri()))
            driver.set_window_size(520, 900)
            driver.get(around.as_uri())
            driver.switch_to.frame(0)
        else:
            driver.set_window_size(1366, 853)
            driver.get(PAGE.as_uri())
        while not driver.execute_script("return window.__ready"):
            time.sleep(0.2)
        driver.execute_script(PREPARE)
        addresses = named or driver.execute_script(EVERYTHING)[part::parts]
        troubles = actions = 0
        for address in addresses:
            driver.execute_script(OPEN, address)
            time.sleep(1.2 if named else 0.15)
            too_wide = driver.execute_script("return document.documentElement.scrollWidth - innerWidth")
            words = None
            if press:
                try:
                    n, words = driver.execute_async_script(PRESS)
                except TimeoutException:
                    n, words = 0, "it took too long to press everything"
                actions += n
            errors = driver.execute_script("return errors.slice(0, 3)")
            if errors or words or too_wide > 0:
                troubles += 1
                print("TROUBLE", address, errors, words or "", f"{too_wide} pixels too wide" if too_wide > 0 else "")
            if named:
                driver.save_screenshot(str(OUT / f"{name}_{address}.png"))
        pressed = f", {actions} actions" if press else ""
        print(f"part {part}: {len(addresses)} pages and pictures{pressed}, {troubles} with trouble")
    finally:
        driver.quit()


main()
