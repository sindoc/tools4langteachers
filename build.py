"""Make site/ from xml/, xslt/ and web/.

    python build.py            validate, check, transform, copy
    python build.py --check    the same, but only say whether site/ is up to date

Needs Python 3.9 and Java 8 or newer. The first run downloads Saxon-HE and Jing into .tools/.
"""

import filecmp
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOLS, SITE = HERE / ".tools", HERE / "site"
MAVEN = "https://repo1.maven.org/maven2/"
JARS = {
    "net/sf/saxon/Saxon-HE/12.9/Saxon-HE-12.9.jar":
        "8f3a9216a537367132293eacbba9df062eace8f8b16a184af59e2e4839d4cd41",
    "org/xmlresolver/xmlresolver/5.3.3/xmlresolver-5.3.3.jar":
        "1fe4d5b92f708dcdb82dbce12919e0171e6b5ca62c6dca6220483625098feb5f",
    "org/relaxng/jing/20220510/jing-20220510.jar":
        "a60eb8a56d523bce08d07b08229dde9bab1f6b07b4b9eaa853c6fe8490a76d8c",
}


def tools() -> list:
    """The jars, downloaded once and checked every time."""
    TOOLS.mkdir(exist_ok=True)
    found = []
    for where, digest in JARS.items():
        jar = TOOLS / where.rsplit("/", 1)[1]
        if not jar.exists():
            print(f"Downloading {jar.name}")
            with urllib.request.urlopen(MAVEN + where, timeout=60) as answer:
                jar.write_bytes(answer.read())
        if hashlib.sha256(jar.read_bytes()).hexdigest() != digest:
            jar.unlink()
            sys.exit(f"build: {jar.name} is not the file it should be; it is deleted. Run this again.")
        found.append(str(jar))
    return found


def java(jars: list, program: str, *words) -> None:
    home = os.environ.get("JAVA_HOME")
    command = str(Path(home) / "bin" / "java") if home else "java"
    try:
        done = subprocess.run([command, "-cp", os.pathsep.join(jars), program, *map(str, words)], cwd=HERE)
    except FileNotFoundError:
        sys.exit("build: Java is not installed. Get it from https://adoptium.net/")
    if done.returncode:
        sys.exit(1)


def files(folder: Path) -> set:
    return {f.relative_to(folder) for f in folder.rglob("*") if f.is_file()}


def pictures() -> str:
    """Name, bytes, width and height of the pictures for the feed: a PNG has its size in bytes 16 to 24."""
    found = []
    for f in sorted((HERE / "web" / "img").glob("*.png")):
        data = f.read_bytes()
        width, height = (int.from_bytes(data[i:i + 4], "big") for i in (16, 20))
        found.append(f"img/{f.name} {len(data)} {width} {height}")
    return "|".join(found)


def unrecorded(site: Path) -> list:
    """Lines of the audio companion without a recording of these words. The browser reads them."""
    lines = json.loads((site / "data" / "companion.json").read_text(encoding="utf-8"))["lines"]
    recorded = site / "audio" / "clips.json"
    clips = json.loads(recorded.read_text(encoding="utf-8")) if recorded.exists() else {}
    return [name for name, text in lines.items() if clips.get(name, {}).get("text") != text]


def main() -> int:
    if sys.argv[1:] not in ([], ["--check"]):
        sys.exit(__doc__)
    jars = tools()
    saxon = "net.sf.saxon.Transform", "-xi:on", "-s:xml/planner.xml"

    print("Validating  schema/planner.rnc")
    java(jars, "com.thaiopensource.relaxng.util.Driver", "-c", "schema/planner.rnc",
         *sorted((HERE / "xml").rglob("*.xml")))
    print("Checking    xslt/check.xsl")
    java(jars, *saxon, "-xsl:xslt/check.xsl")

    with tempfile.TemporaryDirectory() as temp:
        made = Path(temp).resolve() / "site"
        print("Making      xslt/planner.xsl")
        java(jars, *saxon, "-xsl:xslt/planner.xsl", f"-o:{made / 'index.html'}",
             f"pictures={pictures()}")
        shutil.copytree(HERE / "web", made, dirs_exist_ok=True)

        silent = unrecorded(made)
        if silent:
            print(f"Not recorded: {len(silent)} lines of the audio companion, such as {silent[0]}. Run narrate.py")

        new, old = files(made), files(SITE)
        changed = sorted(f for f in new | old
                         if f not in new or f not in old or not filecmp.cmp(made / f, SITE / f, shallow=False))
        if sys.argv[1:]:
            for f in changed:
                print(f"  not up to date: site/{f.as_posix()}")
            return 1 if changed else 0
        for f in changed:
            if f in new:
                (SITE / f).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(made / f, SITE / f)
            else:
                (SITE / f).unlink()
    print(f"site/       {len(changed)} of {len(new)} files changed" if changed else "site/       nothing changed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
