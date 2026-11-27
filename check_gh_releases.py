import urllib.request
import json

def get_gh_release(repo):
    try:
        req = urllib.request.Request(
            f"https://api.github.com/repos/{repo}/releases/latest",
            headers={"User-Agent": "Mozilla/5.0"}
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode())
            print(f"[{repo}] Latest tag: {data.get('tag_name')}")
            for a in data.get("assets", []):
                name = a.get("name")
                if "x64" in name or "win" in name or "zip" in name:
                    print(f"  Asset: {name} -> {a.get('browser_download_url')}")
    except Exception as e:
        print(f"[{repo}] Error: {e}")

get_gh_release("skeeto/w64devkit")
get_gh_release("brechtsanders/winlibs_mingw")
get_gh_release("StrawberryPerl/Perl-Dist-Strawberry")

