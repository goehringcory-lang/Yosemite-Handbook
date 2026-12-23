"""Open every page and picture in Firefox and look for errors and for things wider than the window.

firefox.py K N [address …]   part K of N, or only the addresses named. Named pages are also saved as pictures in OUT.

Needs selenium (PyPI), and FIREFOX and GECKODRIVER set to the two programs. Both are packages in conda-forge.
Without a graphics card Firefox has no 3D, so the relief maps show a message instead.
"""

import os
import sys
import time

from common import OUT, PAGE
from selenium import webdriver
from selenium.webdriver.firefox.options import Options
from selenium.webdriver.firefox.service import Service

# The page needs no internet. Everything that Firefox itself asks for goes to a closed port on this computer.
OFFLINE = {
    "network.proxy.type": 1,
    "network.proxy.http": "127.0.0.1",
    "network.proxy.http_port": 9,
    "network.proxy.ssl": "127.0.0.1",
    "network.proxy.ssl_port": 9,
    "services.settings.server": "data:,",
}
LISTEN = """window.errors = [];
addEventListener('error', e => errors.push(e.message));
addEventListener('unhandledrejection', e => errors.push('rejection: ' + e.reason));"""
EVERYTHING = """return ['home', 'about', ...__yg.GR.map(g => g.id),
  ...__yg.ALL.flatMap(c => (c.s ? c.s.map((s, i) => c.id + '.' + (i + 1)) : [c.id]))]"""
OPEN = "errors.length = 0; try { __yg.go(arguments[0]) } catch (e) { errors.push('go: ' + e.message) }"


def firefox():
    options = Options()
    options.binary_location = os.environ["FIREFOX"]
    options.add_argument("-headless")
    options.set_preference("ui.prefersReducedMotion", 1)
    for name, value in OFFLINE.items():
        options.set_preference(name, value)
    return webdriver.Firefox(options=options, service=Service(os.environ["GECKODRIVER"], log_output=os.devnull))


def main():
    part, parts, named = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3:]
    driver = firefox()
    try:
        driver.set_window_size(1366, 853)
        driver.get(PAGE.as_uri())
        while not driver.execute_script("return window.__ready"):
            time.sleep(0.2)
        driver.execute_script(LISTEN)
        addresses = named or driver.execute_script(EVERYTHING)[part::parts]
        troubles = 0
        for address in addresses:
            driver.execute_script(OPEN, address)
            time.sleep(1.2 if named else 0.15)
            errors = driver.execute_script("return errors.slice(0, 3)")
            too_wide = driver.execute_script("return document.documentElement.scrollWidth - innerWidth")
            if errors or too_wide > 0:
                troubles += 1
                print("TROUBLE", address, errors, too_wide)
            if named:
                driver.save_screenshot(str(OUT / f"firefox_{address}.png"))
        print(f"part {part}: {len(addresses)} pages and pictures, {troubles} with trouble")
    finally:
        driver.quit()


main()
