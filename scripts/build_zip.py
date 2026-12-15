"""将 extension/ 打包为适用于 Chromium（Chrome/Edge）或 Firefox（AMO）的 ZIP 包 / Package extension/ into Chromium or Firefox AMO ZIP archives."""

import argparse
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXT_DIR = ROOT / "extension"
DIST_DIR = ROOT / "dist"
CWS_NAME_MAX = 75
AMO_NAME_MAX = 45
CWS_DESCRIPTION_MAX = 132
FIREFOX_NAME = "FB Cookie & UID Helper — Converter & Finder"
FIREFOX_GECKO_SETTINGS: dict[str, object] = {
    "id": "fb-cookie-uid-helper@wuyookuajing.com",
    "strict_min_version": "140.0",
    "data_collection_permissions": {
        "required": ["none"],
    },
}


def build_package(target: str = "chromium") -> Path:
    """
    校验 manifest.json、字段长度上限与图标文件后，按目标浏览器平台将 extension/ 打成版本化 ZIP 包。
    Validate manifest.json, store field length limits, and icon assets, then package extension/ into a versioned ZIP archive for the target browser platform.

    :param target: 目标平台，可选 "chromium" 或 "firefox"，默认为 "chromium" / Target browser platform ("chromium" or "firefox"), defaults to "chromium".
    :return: 生成的 ZIP 文件绝对路径 / Absolute path to the generated ZIP archive.
    :raises FileNotFoundError: 缺少 manifest.json 或声明的图标时抛出 / Raised when manifest.json or a declared icon is missing.
    :raises ValueError: 目标平台非法或 manifest.json 的 name/description 超出长度上限时抛出 / Raised when target is invalid or name/description exceeds store limits.

    调用示例 / Usage example:
    # >>> build_package(target="firefox")
    """
    if target not in {"chromium", "firefox"}:
        raise ValueError(f"Unsupported target: {target}")

    manifest_path = EXT_DIR / "manifest.json"
    if not manifest_path.is_file():
        raise FileNotFoundError(f"Missing manifest: {manifest_path}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    name = str(manifest.get("name", ""))
    description = str(manifest.get("description", ""))
    if len(name) > CWS_NAME_MAX:
        raise ValueError(f"manifest name too long: {len(name)} > {CWS_NAME_MAX}")
    if len(description) > CWS_DESCRIPTION_MAX:
        raise ValueError(f"manifest description too long: {len(description)} > {CWS_DESCRIPTION_MAX}")
    version = manifest["version"]
    for icon_rel in manifest.get("icons", {}).values():
        icon_file = EXT_DIR / icon_rel
        if not icon_file.is_file():
            raise FileNotFoundError(f"Missing icon declared in manifest: {icon_file}")

    if target == "firefox":
        manifest["name"] = FIREFOX_NAME
        if len(manifest["name"]) > AMO_NAME_MAX:
            raise ValueError(f"Firefox manifest name too long: {len(manifest['name'])} > {AMO_NAME_MAX}")
        manifest["browser_specific_settings"] = {"gecko": FIREFOX_GECKO_SETTINGS}
        zip_name = f"fb-cookie-uid-helper-firefox-v{version}.zip"
    else:
        zip_name = f"fb-cookie-uid-helper-v{version}.zip"

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    zip_path = DIST_DIR / zip_name
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for file_path in sorted(EXT_DIR.rglob("*")):
            if file_path.is_dir() or file_path.name.startswith("."):
                continue
            arcname = file_path.relative_to(EXT_DIR).as_posix()
            if arcname == "manifest.json":
                zf.writestr(arcname, json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
            else:
                zf.write(file_path, arcname=arcname)
    return zip_path


def main(argv: list[str] | None = None) -> None:
    """
    解析命令行参数并打包 Chromium、Firefox 或双平台 ZIP 包。
    Parse CLI arguments and build ZIP archive(s) for Chromium, Firefox, or both targets.

    :param argv: 可选命令行参数列表，默认为 None（读取 sys.argv） / Optional CLI argument list, defaults to None (reads sys.argv).

    调用示例 / Usage example:
    # >>> main(["--target", "all"])
    """
    parser = argparse.ArgumentParser(description="Build browser extension ZIP archive(s).")
    parser.add_argument(
        "--target",
        choices=["chromium", "firefox", "all"],
        default="all",
        help="Browser package target (default: all).",
    )
    args = parser.parse_args(argv)
    targets = ["chromium", "firefox"] if args.target == "all" else [args.target]
    for target in targets:
        archive = build_package(target=target)
        print(f"built [{target}] {archive} ({archive.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
