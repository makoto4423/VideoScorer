import json
import subprocess
from pathlib import Path

from app.utils.logger import logger


VIDEO_EXTENSIONS = {".mp4", ".mkv", ".avi", ".mov", ".wmv", ".flv", ".webm"}


def is_video_file(file_path: Path) -> bool:
    return file_path.is_file() and file_path.suffix.lower() in VIDEO_EXTENSIONS


def extract_metadata(file_path: Path) -> dict:
    try:
        result = subprocess.run(
            [
                "ffprobe",
                "-v", "quiet",
                "-print_format", "json",
                "-show_format",
                "-show_streams",
                str(file_path),
            ],
            capture_output=True,
            text=True,
            timeout=30,
        )
        if result.returncode != 0:
            logger.warning(f"ffprobe failed for {file_path}: {result.stderr}")
            return _empty_metadata(file_path)

        data = json.loads(result.stdout)
        return _parse_ffprobe_output(data, file_path)
    except FileNotFoundError:
        logger.error("ffprobe not found in PATH")
        return _empty_metadata(file_path)
    except subprocess.TimeoutExpired:
        logger.warning(f"ffprobe timeout for {file_path}")
        return _empty_metadata(file_path)
    except json.JSONDecodeError:
        logger.warning(f"ffprobe output parse error for {file_path}")
        return _empty_metadata(file_path)


def check_ffmpeg_available() -> bool:
    try:
        subprocess.run(["ffmpeg", "-version"], capture_output=True, timeout=5)
        return True
    except (FileNotFoundError, subprocess.TimeoutExpired):
        return False


def check_ffprobe_available() -> bool:
    try:
        subprocess.run(["ffprobe", "-version"], capture_output=True, timeout=5)
        return True
    except (FileNotFoundError, subprocess.TimeoutExpired):
        return False


def _empty_metadata(file_path: Path) -> dict:
    return {
        "file_name": file_path.name,
        "file_path": str(file_path),
        "file_size": file_path.stat().st_size if file_path.exists() else 0,
        "duration": None,
        "width": None,
        "height": None,
        "video_codec": None,
        "audio_codec": None,
        "frame_rate": None,
        "bit_rate": None,
    }


def _parse_ffprobe_output(data: dict, file_path: Path) -> dict:
    result = _empty_metadata(file_path)

    fmt = data.get("format", {})
    if "duration" in fmt:
        result["duration"] = float(fmt["duration"])
    if "bit_rate" in fmt:
        result["bit_rate"] = int(fmt["bit_rate"])

    video_stream = None
    audio_stream = None
    for stream in data.get("streams", []):
        if stream.get("codec_type") == "video" and video_stream is None:
            video_stream = stream
        elif stream.get("codec_type") == "audio" and audio_stream is None:
            audio_stream = stream

    if video_stream:
        result["width"] = video_stream.get("width")
        result["height"] = video_stream.get("height")
        result["video_codec"] = video_stream.get("codec_name")
        fps_str = video_stream.get("r_frame_rate")
        if fps_str and "/" in fps_str:
            num, den = fps_str.split("/")
            if int(den) != 0:
                result["frame_rate"] = round(float(num) / float(den), 2)

    if audio_stream:
        result["audio_codec"] = audio_stream.get("codec_name")

    return result