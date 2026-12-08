"""将 extension/ 打包为可直接上传 Chrome Web Store 的 ZIP 包 / Package extension/ into a Chrome Web Store ZIP."""

import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXT_DIR = ROOT / "extension"
DIST_DIR = ROOT / "dist"


def build_package() -> Path:
    """
    校验 manifest.json 与图标文件后，把 extension/ 打成版本化 ZIP 包。
    Validate manifest.json and icon assets, then package extension/ into a versioned ZIP file.

    :return: 生成的 ZIP 文件绝对路径 / Absolute path to the generated ZIP archive.
    :raises FileNotFoundError: 缺少 manifest.json 或声明的图标时抛出 / Raised when manifest.json or a declared icon is missing.

    调用示例 / Usage example:
    # >>> build_package()
    """
    manifest_path = EXT_DIR / "manifest.json"
    if not manifest_path.is_file():
        raise FileNotFoundError(f"Missing manifest: {manifest_path}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    version = manifest["version"]
    for icon_rel in manifest.get("icons", {}).values():
        icon_file = EXT_DIR / icon_rel
        if not icon_file.is_file():
            raise FileNotFoundError(f"Missing icon declared in manifest: {icon_file}")

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    zip_path = DIST_DIR / f"fb-cookie-uid-helper-v{version}.zip"
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for file_path in sorted(EXT_DIR.rglob("*")):
            if file_path.is_dir() or file_path.name.startswith("."):
                continue
            zf.write(file_path, arcname=file_path.relative_to(EXT_DIR).as_posix())
    return zip_path


def main() -> None:
    """
    执行打包并打印生成文件路径与体积。
    Run packaging and print the resulting archive path and size.

    调用示例 / Usage example:
    # >>> main()
    """
    archive = build_package()
    print(f"built {archive} ({archive.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
