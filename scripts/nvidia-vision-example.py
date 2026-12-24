#!/usr/bin/env python3
"""Minimal working example for nvidia/nemotron-3.5-super-vl-120b-a12b.

This is the fixed version of the snippet from the NVIDIA model page. The two
changes that cause the usual errors:

1. The API key must come from the ``NVIDIA_API_KEY`` environment variable.
   ``os.environ[""]`` (empty name) raises ``KeyError: ''`` before any request
   is sent. Here a missing key prints a clear message instead.
2. ``parallel_tool_calls=True`` was dropped: it does nothing without tools,
   and the model card recommends temperature 0.6 (not 1) for image input.

Run it:

    pip install openai
    export NVIDIA_API_KEY="nvapi-..."        # Windows PowerShell: $env:NVIDIA_API_KEY="nvapi-..."
    python scripts/nvidia-vision-example.py

Optional: set NVIDIA_VISION_MODEL to try a different vision model.
"""

import os
import sys


def main() -> int:
    api_key = os.environ.get("NVIDIA_API_KEY", "").strip()
    if not api_key:
        print(
            "NVIDIA_API_KEY is not set.\n"
            "  1. Get a key at https://build.nvidia.com\n"
            "  2. Set it in the same terminal you run this from:\n"
            '       bash/zsh:        export NVIDIA_API_KEY="nvapi-..."\n'
            '       PowerShell:      $env:NVIDIA_API_KEY="nvapi-..."',
            file=sys.stderr,
        )
        return 1

    try:
        from openai import APIConnectionError, APIStatusError, OpenAI
    except ImportError:
        print("The openai package is missing. Run: pip install openai", file=sys.stderr)
        return 1

    model = os.environ.get("NVIDIA_VISION_MODEL", "").strip() or (
        "nvidia/nemotron-3.5-super-vl-120b-a12b"
    )

    client = OpenAI(
        base_url="https://integrate.api.nvidia.com/v1",
        api_key=api_key,
    )

    try:
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                "Read the traffic sign in this image. "
                                "What does it say, and what color is the sign?"
                            ),
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": (
                                    "https://assets.ngc.nvidia.com/products/api-catalog/"
                                    "phi-3-5-vision/example1a.jpg"
                                )
                            },
                        },
                    ],
                }
            ],
            # Model card: temperature 1.0 for text, 0.6 for vision.
            temperature=0.6,
            top_p=0.95,
            max_tokens=16384,
            seed=42,
            extra_body={"chat_template_kwargs": {"enable_thinking": True}},
            stream=True,
        )

        for chunk in completion:
            if not chunk.choices:
                continue
            reasoning = getattr(chunk.choices[0].delta, "reasoning_content", None)
            if reasoning:
                print(reasoning, end="", flush=True)
            if chunk.choices[0].delta.content is not None:
                print(chunk.choices[0].delta.content, end="", flush=True)
        print()
    except APIStatusError as error:
        hint = {
            401: "the API key is missing or wrong (check NVIDIA_API_KEY)",
            403: "this key/account has no access to this model",
            404: "model name wrong, or the model is not enabled for this key",
            429: "rate limited / free-endpoint quota — wait and retry",
        }.get(error.status_code, "see the error above")
        print(f"HTTP {error.status_code}: {hint}\n{error}", file=sys.stderr)
        return 1
    except APIConnectionError as error:
        print(f"Could not reach NVIDIA: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
