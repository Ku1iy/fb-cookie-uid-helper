"""生成扩展所需的 16/32/48/128 PNG 图标（仅使用标准库）/ Generate 16/32/48/128 PNG icons using stdlib only."""

import math
import struct
import zlib
from pathlib import Path

SIZES: tuple[int, ...] = (16, 32, 48, 128)
OUT_DIR = Path(__file__).resolve().parents[1] / "extension" / "icons"


def _png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    """
    组装单个 PNG 数据块并附带 CRC32 校验。
    Build a single PNG chunk with its CRC32 checksum.

    :param chunk_type: 4 字节块类型标识 / 4-byte chunk type identifier.
    :param data: 块原始字节内容 / Raw chunk payload bytes.
    :return: 完整 PNG 块字节串 / Encoded PNG chunk bytes.

    调用示例 / Usage example:
    # >>> _png_chunk(chunk_type=b"IEND", data=b"")
    """
    crc = zlib.crc32(chunk_type + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", crc)


def _encode_rgba_png(width: int, height: int, pixels: bytes) -> bytes:
    """
    把 RGBA 像素数组编码为无损 PNG 字节流。
    Encode an RGBA pixel buffer into lossless PNG bytes.

    :param width: 图像宽度像素 / Image width in pixels.
    :param height: 图像高度像素 / Image height in pixels.
    :param pixels: 按行排列的 RGBA 字节（长度 width * height * 4）/ Row-major RGBA bytes (width * height * 4).
    :return: PNG 文件完整字节 / Complete PNG file bytes.

    调用示例 / Usage example:
    # >>> _encode_rgba_png(width=1, height=1, pixels=b"\\xff\\xff\\xff\\xff")
    """
    stride = width * 4
    raw_rows = bytearray()
    for y in range(height):
        raw_rows.append(0)  # Filter type 0 (None)
        raw_rows.extend(pixels[y * stride : (y + 1) * stride])
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", ihdr)
        + _png_chunk(b"IDAT", zlib.compress(bytes(raw_rows), level=9))
        + _png_chunk(b"IEND", b"")
    )


def _sdf_rounded_box(px: float, py: float, half_w: float, half_h: float, radius: float) -> float:
    """
    计算点到居中圆角矩形的有符号距离（负值表示在内部）。
    Compute signed distance from a point to a centered rounded rectangle (negative inside).

    :param px: 归一化 X 坐标 / Normalized X coordinate.
    :param py: 归一化 Y 坐标 / Normalized Y coordinate.
    :param half_w: 半宽 / Half width.
    :param half_h: 半高 / Half height.
    :param radius: 圆角半径 / Corner radius.
    :return: 有符号距离 / Signed distance.

    调用示例 / Usage example:
    # >>> _sdf_rounded_box(px=0.0, py=0.0, half_w=0.45, half_h=0.45, radius=0.1)
    """
    qx = abs(px) - (half_w - radius)
    qy = abs(py) - (half_h - radius)
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - radius


def _sample_icon(u: float, v: float) -> tuple[float, float, float, float]:
    """
    在归一化坐标 [-1, 1] 上采样扩展图标颜色（翠绿圆角底 + 白色简约饼干与标识点）。
    Sample the extension icon color in normalized [-1, 1] space (emerald rounded square with a crisp white cookie glyph).

    :param u: 归一化横向坐标 [-1, 1] / Normalized horizontal coordinate [-1, 1].
    :param v: 归一化纵向坐标 [-1, 1] / Normalized vertical coordinate [-1, 1].
    :return: (r, g, b, a) 0..255 浮点元组 / (r, g, b, a) tuple in 0..255.

    调用示例 / Usage example:
    # >>> _sample_icon(u=0.0, v=0.0)
    """
    box_d = _sdf_rounded_box(u, v, 0.90, 0.90, 0.24)
    if box_d > 0.0:
        return (0.0, 0.0, 0.0, 0.0)

    # Diagonal emerald gradient (#24b461 -> #147a40)
    t = max(0.0, min(1.0, (u + v + 1.8) / 3.6))
    r = 36.0 * (1.0 - t) + 20.0 * t
    g = 180.0 * (1.0 - t) + 122.0 * t
    b = 97.0 * (1.0 - t) + 64.0 * t

    # Cookie body: centered circle with a clean bite notch at top-right and 4 chips
    dist_cookie = math.hypot(u + 0.03, v - 0.03)
    dist_bite = math.hypot(u - 0.44, v + 0.42)
    in_cookie = dist_cookie <= 0.56 and dist_bite >= 0.24
    chips = [
        (-0.22, -0.10, 0.085),
        (-0.08, 0.25, 0.085),
        (0.20, 0.16, 0.08),
        (0.05, -0.22, 0.07),
    ]
    in_chip = any(math.hypot(u - cx, v - cy) <= cr for cx, cy, cr in chips)

    # Small key/ID accent dot floating near top-right bite
    in_dot = math.hypot(u - 0.48, v + 0.45) <= 0.105

    if (in_cookie and not in_chip) or in_dot:
        return (255.0, 255.0, 255.0, 255.0)
    return (r, g, b, 255.0)


def render_icon(size: int, samples: int = 4) -> bytes:
    """
    使用超采样抗锯齿渲染指定尺寸的扩展图标并输出 PNG 字节。
    Render the extension icon at the requested pixel size with supersampled antialiasing.

    :param size: 目标边长（像素）/ Target width and height in pixels.
    :param samples: 每轴超采样倍数，默认为 4 / Supersampling factor per axis, defaults to 4.
    :return: PNG 图像字节 / PNG image bytes.

    调用示例 / Usage example:
    # >>> render_icon(size=128, samples=4)
    """
    buf = bytearray(size * size * 4)
    inv_total = 1.0 / (samples * samples)
    idx = 0
    for y in range(size):
        for x in range(size):
            ar = ag = ab = aa = 0.0
            for sy in range(samples):
                v = ((y + (sy + 0.5) / samples) / size) * 2.0 - 1.0
                for sx in range(samples):
                    u = ((x + (sx + 0.5) / samples) / size) * 2.0 - 1.0
                    cr, cg, cb, ca = _sample_icon(u, v)
                    # Premultiply alpha for accurate edge blending
                    w = ca / 255.0
                    ar += cr * w
                    ag += cg * w
                    ab += cb * w
                    aa += ca
            alpha = aa * inv_total
            if alpha > 0.5:
                scale = 255.0 / alpha
                buf[idx] = min(255, int(round(ar * inv_total * scale)))
                buf[idx + 1] = min(255, int(round(ag * inv_total * scale)))
                buf[idx + 2] = min(255, int(round(ab * inv_total * scale)))
                buf[idx + 3] = min(255, int(round(alpha)))
            idx += 4
    return _encode_rgba_png(size, size, bytes(buf))


def main() -> None:
    """
    生成全部尺寸的扩展图标并写入 extension/icons/。
    Generate all icon sizes and write them under extension/icons/.

    调用示例 / Usage example:
    # >>> main()
    """
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for size in SIZES:
        path = OUT_DIR / f"icon-{size}.png"
        path.write_bytes(render_icon(size))
        print(f"generated {path.name} ({path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
