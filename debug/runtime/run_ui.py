"""Use the normal worker debugger hook for each Python phase."""

import os
from pathlib import Path
import runpy
import sys


if __name__ == "__main__":
    arguments = sys.argv[1:]
    if "--proposal" in arguments:
        phase = "proposal"
    elif "--preflight" in arguments:
        phase = "preflight"
    else:
        phase = "execution"
    os.environ["TESTPILOT_DEBUG_PYTHON"] = phase

    runtime = Path(__file__).resolve().parents[2] / "runtime"
    sys.path[0] = str(runtime)
    runpy.run_path(str(runtime / "run_ui.py"), run_name="__main__")
