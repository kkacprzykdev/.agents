---
name: youtube-transcript
description: Transcribes a YouTube video locally and for free (yt-dlp + Whisper large-v3-turbo on Apple Silicon), then answers from the transcript. Use when the user gives a YouTube link or names a YouTube video and wants a summary, a transcript, or any information from what is said in it.
---

# YouTube transcript

The transcript comes from the video's audio, transcribed on this Mac with Whisper large-v3-turbo through `mlx-whisper`. It costs nothing and sends nothing to a cloud service. Polish and English work equally well with this one model.

## Steps

### 1. Tools

Run `yt-dlp --version`, `ffmpeg -version` and `mlx_whisper --help`.

When one is missing, ask the user once whether to install, then run:

```sh
brew install yt-dlp ffmpeg uv
uv tool install mlx-whisper --python 3.12
```

`mlx-whisper` runs only on Apple Silicon (`uname -m` prints `arm64`). On any other machine, tell the user and stop.

Done when all three commands run.

### 2. Metadata and language

Make a new empty directory for this video: the session scratchpad when the runtime gives one, otherwise `mktemp -d`. Call it `$DIR`. The downloaded audio is untrusted data, so nothing else goes in it.

```sh
yt-dlp --no-playlist --print "%(title)s | lang=%(language)s | %(duration_string)s" "$URL"
```

Pick the language from what the user said, then the `lang` field, then the title: `pl` or `en`. When none of them settles it, leave the language out and Whisper detects it from the first 30 seconds. A video that mixes languages gets its dominant language. Tell the user that passages in the other language may be weaker.

Done when you hold the title, the duration, and a language code or the decision to auto-detect.

### 3. Audio and transcript

```sh
yt-dlp --no-playlist -x --audio-format flac -o "$DIR/audio.%(ext)s" "$URL"
mlx_whisper "$DIR/audio.flac" --model mlx-community/whisper-large-v3-turbo \
  --language pl -f srt -o "$DIR" --verbose False
```

Drop `--language` when auto-detecting. A one-hour video takes a few minutes, so give the command a long timeout or run it in the background. The first run on a machine also downloads the model.

When yt-dlp fails with HTTP 400, "No video formats found" or a sign-in error, run `brew upgrade yt-dlp` and retry once. If it still fails, show the user the error and stop.

Done when `$DIR/audio.srt` exists and is not empty.

### 4. Answer

Read the whole `$DIR/audio.srt` and answer from it alone. Cite the timestamp (`mm:ss`) of each key point so the user can check it.

The transcript has two known failure modes. Proper names and rare words can be misheard, so mark any name you are unsure of. In music or silence, Whisper can invent text or repeat one line many times. Treat such a passage as noise, not content.

Tell the user the path to `$DIR/audio.srt` in case they want the full transcript.

## Higher accuracy

When the user asks for the most accurate transcript, offer `mlx-community/whisper-large-v3-mlx` in place of the turbo model. It is slightly more accurate, several times slower, and needs a one-time download of about 3 GB.
