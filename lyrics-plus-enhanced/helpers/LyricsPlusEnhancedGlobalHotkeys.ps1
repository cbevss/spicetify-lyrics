$ErrorActionPreference = "Stop"
$ConfigPath = Join-Path $env:APPDATA "spicetify\lyrics-plus-enhanced-global-playback-hotkeys.json"
$LogPath = Join-Path $env:APPDATA "spicetify\lyrics-plus-enhanced-global-playback-hotkeys.log"
$Token = "lp-98af5bff107d49428b46294d872d69d6"

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Web.Extensions
$Source = @"
using System;
using System.Collections.Generic;
using System.IO;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using System.Web.Script.Serialization;

public static class LyricsPlusEnhancedGlobalHotkeys {
    private const int WM_HOTKEY = 0x0312;
    private const string ALLOWED_ORIGIN = "https://xpui.app.spotify.com";
    private const uint MOD_ALT = 0x0001;
    private const uint MOD_CONTROL = 0x0002;
    private const uint MOD_SHIFT = 0x0004;
    private const uint MOD_WIN = 0x0008;
    private const uint MOD_NOREPEAT = 0x4000;
    private const byte VK_MEDIA_NEXT_TRACK = 0xB0;
    private const byte VK_MEDIA_PREV_TRACK = 0xB1;
    private const byte VK_MEDIA_PLAY_PAUSE = 0xB3;
    private static readonly object Gate = new object();
    private static readonly Dictionary<int, uint> Registered = new Dictionary<int, uint>();
    private static string ConfigPath;
    private static string LogPath;
    private static string Token;
    private static HotkeyWindow Window;

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool RegisterHotKey(IntPtr hWnd, int id, uint modifiers, uint vk);
    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool UnregisterHotKey(IntPtr hWnd, int id);
    [DllImport("user32.dll")]
    private static extern void keybd_event(byte virtualKey, byte scanCode, uint flags, UIntPtr extraInfo);

    private sealed class HotkeyWindow : Form {
        public HotkeyWindow() {
            ShowInTaskbar = false;
            FormBorderStyle = FormBorderStyle.FixedToolWindow;
            WindowState = FormWindowState.Minimized;
            Opacity = 0;
        }
        protected override void WndProc(ref Message message) {
            if (message.Msg == WM_HOTKEY) HandleHotkey(message.WParam.ToInt32());
            base.WndProc(ref message);
        }
    }

    public static void Run(string configPath, string logPath, string token) {
        ConfigPath = configPath;
        LogPath = logPath;
        Token = token;
        Window = new HotkeyWindow();
        IntPtr unusedHandle = Window.Handle;
        if (File.Exists(ConfigPath)) ApplyConfig(File.ReadAllText(ConfigPath, Encoding.UTF8));
        Thread server = new Thread(ServerLoop);
        server.IsBackground = true;
        server.Start();
        Log("Global playback hotkey helper started on loopback port 18765.");
        try {
            Application.Run(new ApplicationContext(Window));
        } finally {
            lock (Gate) {
                foreach (int id in Registered.Keys) UnregisterHotKey(Window.Handle, id);
                Registered.Clear();
            }
            Log("Global playback hotkey helper stopped.");
        }
    }

    private static void HandleHotkey(int id) {
        byte mediaKey = id == 1 ? VK_MEDIA_PLAY_PAUSE : (id == 2 ? VK_MEDIA_NEXT_TRACK : VK_MEDIA_PREV_TRACK);
        keybd_event(mediaKey, 0, 0, UIntPtr.Zero);
        keybd_event(mediaKey, 0, 2, UIntPtr.Zero);
    }

    private static void ServerLoop() {
        TcpListener listener = null;
        try {
            listener = new TcpListener(System.Net.IPAddress.Loopback, 18765);
            listener.Start();
            while (true) {
                TcpClient client = listener.AcceptTcpClient();
                Thread worker = new Thread(delegate() { Serve(client); });
                worker.IsBackground = true;
                worker.Start();
            }
        } catch (Exception error) {
            Log("Loopback listener stopped: " + error.Message);
        } finally {
            if (listener != null) listener.Stop();
        }
    }

    private static void Serve(TcpClient client) {
        try {
            using (client) {
                NetworkStream stream = client.GetStream();
                List<byte> header = new List<byte>();
                int value;
                while (header.Count < 16384 && (value = stream.ReadByte()) >= 0) {
                    header.Add((byte)value);
                    int n = header.Count;
                    if (n >= 4 && header[n - 4] == 13 && header[n - 3] == 10 && header[n - 2] == 13 && header[n - 1] == 10) break;
                }
                string headerText = Encoding.ASCII.GetString(header.ToArray());
                string[] lines = headerText.Split(new string[] { "\r\n" }, StringSplitOptions.None);
                if (lines.Length == 0 || lines[0].Length == 0) { WriteResponse(stream, 400, "{}"); return; }
                string[] request = lines[0].Split(' ');
                if (request.Length < 2) { WriteResponse(stream, 400, "{}"); return; }
                string method = request[0];
                string path = request[1];
                string origin = "";
                for (int i = 1; i < lines.Length; i++) {
                    if (lines[i].StartsWith("Origin:", StringComparison.OrdinalIgnoreCase)) origin = lines[i].Substring(lines[i].IndexOf(58) + 1).Trim();
                }
                if (!String.Equals(origin, ALLOWED_ORIGIN, StringComparison.OrdinalIgnoreCase)) { WriteResponse(stream, 403, "{}"); return; }
                if (method == "OPTIONS") { WriteResponse(stream, 204, ""); return; }
                int contentLength = 0;
                for (int i = 1; i < lines.Length; i++) {
                    if (lines[i].StartsWith("Content-Length:", StringComparison.OrdinalIgnoreCase)) {
                        Int32.TryParse(lines[i].Substring(lines[i].IndexOf(':') + 1).Trim(), out contentLength);
                    }
                }
                if (contentLength < 0 || contentLength > 4096) { WriteResponse(stream, 413, "{}"); return; }
                byte[] body = new byte[contentLength];
                int offset = 0;
                while (offset < body.Length) {
                    int read = stream.Read(body, offset, body.Length - offset);
                    if (read <= 0) { WriteResponse(stream, 400, "{}"); return; }
                    offset += read;
                }
                if (method != "POST" || !path.StartsWith("/hotkeys?", StringComparison.Ordinal)) { WriteResponse(stream, 404, "{}"); return; }
                if (!String.Equals(QueryValue(path, "token"), Token, StringComparison.Ordinal)) { WriteResponse(stream, 403, "{}"); return; }
                string json = Encoding.UTF8.GetString(body);
                List<string> failed = ApplyConfig(json);
                File.WriteAllText(ConfigPath, json, Encoding.UTF8);
                Dictionary<string, object> response = new Dictionary<string, object>();
                response["failed"] = failed;
                response["active"] = Registered.Count;
                WriteResponse(stream, 200, new JavaScriptSerializer().Serialize(response));
            }
        } catch (Exception error) {
            Log("Request failed: " + error.Message);
            try { client.Close(); } catch { }
        }
    }

    private static string QueryValue(string path, string key) {
        int queryIndex = path.IndexOf('?');
        if (queryIndex < 0) return "";
        string[] parts = path.Substring(queryIndex + 1).Split('&');
        foreach (string part in parts) {
            string[] pair = part.Split(new char[] { '=' }, 2);
            if (pair.Length == 2 && Uri.UnescapeDataString(pair[0]) == key) return Uri.UnescapeDataString(pair[1]);
        }
        return "";
    }

    private static List<string> ApplyConfig(string json) {
        List<string> failed = new List<string>();
        Dictionary<string, object> config;
        try { config = new JavaScriptSerializer().Deserialize<Dictionary<string, object>>(json); }
        catch { failed.Add("invalid settings"); return failed; }
        string[] names = new string[] { "play", "next", "previous" };
        lock (Gate) {
            foreach (int id in Registered.Keys) UnregisterHotKey(Window.Handle, id);
            Registered.Clear();
            HashSet<string> used = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            for (int i = 0; i < names.Length; i++) {
                object raw;
                string combo = config.ContainsKey(names[i]) && config.TryGetValue(names[i], out raw) ? Convert.ToString(raw) : "";
                if (String.IsNullOrWhiteSpace(combo)) continue;
                uint modifiers;
                uint key;
                if (!TryParseHotkey(combo, out modifiers, out key)) { failed.Add(names[i]); continue; }
                string signature = modifiers.ToString() + ":" + key.ToString();
                if (!used.Add(signature)) { failed.Add(names[i]); continue; }
                int id = i + 1;
                if (RegisterHotKey(Window.Handle, id, modifiers | MOD_NOREPEAT, key)) Registered[id] = key;
                else {
                    failed.Add(names[i]);
                    Log("Could not register " + names[i] + " shortcut " + combo + "; Windows error " + Marshal.GetLastWin32Error().ToString() + ".");
                }
            }
        }
        return failed;
    }

    private static bool TryParseHotkey(string combo, out uint modifiers, out uint virtualKey) {
        modifiers = 0;
        virtualKey = 0;
        bool keySeen = false;
        string[] parts = combo.ToLowerInvariant().Replace(" ", "").Split('+');
        foreach (string part in parts) {
            if (part == "ctrl" || part == "control") modifiers |= MOD_CONTROL;
            else if (part == "alt" || part == "option") modifiers |= MOD_ALT;
            else if (part == "shift") modifiers |= MOD_SHIFT;
            else if (part == "meta" || part == "win" || part == "super") modifiers |= MOD_WIN;
            else if (part == "mod") modifiers |= MOD_CONTROL;
            else {
                if (keySeen || !TryKey(part, out virtualKey)) return false;
                keySeen = true;
            }
        }
        return keySeen && modifiers != 0;
    }

    private static bool TryKey(string name, out uint key) {
        key = 0;
        if (name.Length == 1) {
            char c = name[0];
            if (c >= 'a' && c <= 'z') { key = (uint)Char.ToUpperInvariant(c); return true; }
            if (c >= '0' && c <= '9') { key = (uint)c; return true; }
        }
        if (name.Length >= 2 && name[0] == 'f') {
            int fn;
            if (Int32.TryParse(name.Substring(1), out fn) && fn >= 1 && fn <= 24) { key = (uint)(0x70 + fn - 1); return true; }
        }
        switch (name) {
            case "space": case "spacebar": key = 0x20; return true;
            case "enter": case "return": key = 0x0D; return true;
            case "tab": key = 0x09; return true;
            case "esc": case "escape": key = 0x1B; return true;
            case "backspace": key = 0x08; return true;
            case "delete": case "del": key = 0x2E; return true;
            case "insert": key = 0x2D; return true;
            case "home": key = 0x24; return true;
            case "end": key = 0x23; return true;
            case "pageup": key = 0x21; return true;
            case "pagedown": key = 0x22; return true;
            case "up": case "arrowup": key = 0x26; return true;
            case "down": case "arrowdown": key = 0x28; return true;
            case "left": case "arrowleft": key = 0x25; return true;
            case "right": case "arrowright": key = 0x27; return true;
            case "comma": key = 0xBC; return true;
            case "period": key = 0xBE; return true;
            case "slash": key = 0xBF; return true;
            case "semicolon": key = 0xBA; return true;
            case "quote": key = 0xDE; return true;
            case "minus": key = 0xBD; return true;
            case "equal": key = 0xBB; return true;
            case "backslash": key = 0xDC; return true;
            case "openbracket": key = 0xDB; return true;
            case "closebracket": key = 0xDD; return true;
        }
        return false;
    }

    private static void WriteResponse(NetworkStream stream, int status, string body) {
        byte[] bytes = Encoding.UTF8.GetBytes(body ?? "");
        string label = status == 200 ? "OK" : status == 204 ? "No Content" : status == 403 ? "Forbidden" : status == 404 ? "Not Found" : status == 413 ? "Payload Too Large" : "Bad Request";
        string headers = "HTTP/1.1 " + status.ToString() + " " + label + "\r\n" +
            "Access-Control-Allow-Origin: https://xpui.app.spotify.com\r\n" +
            "Vary: Origin\r\n" +
            "Access-Control-Allow-Methods: POST, OPTIONS\r\n" +
            "Access-Control-Allow-Headers: content-type\r\n" +
            "Access-Control-Allow-Private-Network: true\r\n" +
            "Content-Type: application/json\r\n" +
            "Content-Length: " + bytes.Length.ToString() + "\r\n" +
            "Connection: close\r\n\r\n";
        byte[] head = Encoding.ASCII.GetBytes(headers);
        stream.Write(head, 0, head.Length);
        if (bytes.Length > 0) stream.Write(bytes, 0, bytes.Length);
        stream.Flush();
    }

    private static void Log(string message) {
        try {
            lock (Gate) File.AppendAllText(LogPath, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + message + Environment.NewLine, Encoding.UTF8);
        } catch { }
    }
}
"@
Add-Type -TypeDefinition $Source -Language CSharp -ReferencedAssemblies @("System.dll", "System.Core.dll", "System.Windows.Forms.dll", "System.Drawing.dll", "System.Web.Extensions.dll")
[LyricsPlusEnhancedGlobalHotkeys]::Run($ConfigPath, $LogPath, $Token)
