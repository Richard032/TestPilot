using System.Diagnostics;
using TestPilot.Build;

Console.Error.WriteLine($"TestPilot build worker PID {Environment.ProcessId} is waiting for a C# debugger.");
while (!Debugger.IsAttached)
    await Task.Delay(100);

return await BuildEntry.Run(args);
