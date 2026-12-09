const { execFile } = require("node:child_process");
const { realpath } = require("node:fs/promises");
const path = require("node:path");
const { promisify } = require("node:util");
const execFileAsync = promisify(execFile);

function findProcessId(processes, expectedCommand, label) {
    const matches = [];
    for (const line of processes.split("\n")) {
        const entry = line.trim().match(/^(\d+)\s+(.+)$/);
        if (entry && expectedCommand(entry[2])) {
            matches.push(entry[1]);
        }
    }

    if (matches.length === 0) {
        throw new Error(`No TestPilot ${label} is waiting in this checkout. Start the debug command and wait for its PID message.`);
    }
    if (matches.length > 1) {
        throw new Error(`Multiple TestPilot ${label} processes are running in this checkout. Leave one debug run active before attaching.`);
    }
    return matches[0];
}

async function selectProcess(vscode, role) {
    const folders = vscode.workspace.workspaceFolders;
    if (folders?.length !== 1) {
        throw new Error("Open TestPilot.code-workspace to attach to a TestPilot process.");
    }

    const root = await realpath(folders[0].uri.fsPath);
    const { stdout } = await execFileAsync("/bin/ps", ["-axww", "-o", "pid=", "-o", "command="]);
    if (role === "host") {
        const host = path.join(root, "src/TestPilot/bin/Debug/net10.0/testpilot");
        return findProcessId(stdout, command => command === host || command.startsWith(host + " "), "host");
    }

    const worker = path.join(root, "debug/BuildWorker/bin/Debug/net10.0/testpilot-build-debug.dll");
    return findProcessId(stdout, command =>
        [` ${worker} ios`, ` ${worker} android`].some(suffix =>
            command.endsWith(suffix) && path.basename(command.slice(0, -suffix.length)) === "dotnet"),
    "build worker");
}

function activate(context) {
    const vscode = require("vscode");
    context.subscriptions.push(
        vscode.commands.registerCommand("testpilot.attach.hostPid", () => selectProcess(vscode, "host")),
        vscode.commands.registerCommand("testpilot.attach.buildWorkerPid", () => selectProcess(vscode, "build worker"))
    );
}

module.exports = { activate, selectProcess };
