from datetime import datetime


def step(tag: str, message: str) -> None:
    """Print one timestamped pipeline step to the backend terminal."""
    now = datetime.now().strftime("%H:%M:%S")
    print(f"[{now}] [{tag:<7}] {message}", flush=True)
