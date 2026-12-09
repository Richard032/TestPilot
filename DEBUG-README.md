# Debug TestPilot in VS Code

Open [TestPilot.code-workspace](TestPilot.code-workspace) in VS Code. Install the recommended C# and Python debugger extensions. Install the local TestPilot Attach extension once to select C# processes automatically. From the workspace root in the integrated terminal:

```bash
(cd debug/vscode-attach && pnpm dlx @vscode/vsce@4.1.1 package --no-dependencies --out /tmp/testpilot-attach.vsix)
code --install-extension /tmp/testpilot-attach.vsix
```

If `code` is unavailable in your terminal, use **Extensions: Install from VSIX** in the Command Palette and select `/tmp/testpilot-attach.vsix`. Reload the workspace after installation. Then run:

```bash
export PATH="$PWD/debug:$PATH"
testpilot --help
```

For a test run, pass the same arguments you would pass to `testpilot`. Use absolute paths if the terminal is outside the test folder.

```bash
testpilot replay --config /path/to/default.private.yaml --run-config /path/to/application.yaml
```

1. Set C# breakpoints in the checkout. When the launcher reports that the host is waiting, start **TestPilot host · attach to terminal command** in Run and Debug. The profile finds the host from this checkout and attaches automatically. The host resumes after attachment and processes the original arguments.
2. Set Python breakpoints under `runtime/`. Start **TestPilot Python worker · attach** shortly before the selected Python phase. Keep the C# session running while you attach. VS Code waits up to two minutes for the worker's local debugger port to open. You can cancel the waiting task if the run stops. The worker begins reading its request after attachment.

The workspace uses the Microsoft C# extension for project loading and debugging. C# Dev Kit requires a newer SDK than the one pinned by this branch. Reload the workspace to apply the C# extension setting.

For a fresh build, prefix `testpilot run` with `TESTPILOT_DEBUG_BUILD=1` to pause the C# build subprocess. When the build worker reports that it is waiting, start **TestPilot BuildWorker · attach**. The profile finds the worker from this checkout and attaches automatically. Use a breakpoint in `tools/TestPilot.BuildWorker/BuildWorkflow.cs` to inspect the request. Continue the build worker to let the run proceed. `replay` reuses a retained build, so it skips the build worker.

The C# profiles stop with an error if multiple processes of the requested kind match this checkout. Finish the extra run before attaching.

The launcher builds the solution in Debug. The stock iOS and Android build scripts use the checkout's C# BuildWorker. The host uses the checkout's Python source with the tools and environment from your installation. It defaults to the Mac checkout-local installation at `~/Development/TestPilot/.local/install`. Set `TESTPILOT_INSTALL_ROOT` to use another installation. It finds debugpy in the VS Code Python Debugger extension. For a different debugpy installation, set `TESTPILOT_DEBUGPY_PATH` to the directory containing the `debugpy` package.

To attach during a different phase, prefix the command with `TESTPILOT_DEBUG_PYTHON=preflight` or `TESTPILOT_DEBUG_PYTHON=proposal`. Use `TESTPILOT_DEBUG_PYTHON=all` to pause each Python phase that the run reaches. Each phase has its own process. Continue the current worker, let its debug session end, and start **TestPilot Python worker · attach** again for the next phase. Use `TESTPILOT_DEBUG_PYTHON=off` for C# debugging alone.

Increase `execution.time-limit-minutes` in the debug run's own `application.yaml` if you need more time for builds, checkpoints, and breakpoints. The run deadline continues during pauses. Preflight also has a 45-second subprocess limit, and proposal has a separate 65-second limit with Learning off or 125 seconds with Learning on. Attach early and use short pauses in those phases. The debug launcher leaves the configured devices, AI budget, and phase limits in effect.
