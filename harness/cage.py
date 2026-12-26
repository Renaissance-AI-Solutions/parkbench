#!/usr/bin/env python3
"""The cage: a macOS sandbox profile for one player's own program and everything it starts.
Reading: the system, its room, its program and that program's own state. Nothing else of ty's: no home folder, no repository, no other room, no other disk. Sign-in files can be read by the program itself, never by the shell commands it runs.
Writing: its room, its work folder, the program's state. Talking: the internet, but nothing on this Mac (no local servers, no Docker, no keychain, no Apple events, no other processes)."""
import os, shutil, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import NODE, put
HOME = os.path.expanduser('~'); real = os.path.realpath; q = lambda p: '"' + p.replace('\\', '\\\\').replace('"', '\\"') + '"'; sub = lambda *P: ' '.join(f'(subpath {q(real(p))})' for p in P); lit = lambda *P: ' '.join(f'(literal {q(real(p))})' for p in P)
NODE_HOME = os.path.dirname(os.path.dirname(NODE))
def program(kind, room):
    """What one program needs: its binary, folders of its own it may read and write, and sign-in files that only the binary itself may read."""
    if kind == 'claude':
        b = real(f'{HOME}/.local/bin/claude'); C = f'{HOME}/.claude'; slug = ''.join(c if c.isalnum() else '-' for c in real(room))
        return dict(binary=b, read=[os.path.dirname(b)], state=[f'{C}/projects/{slug}'], secret=[], secret_dir=[], keychain=True)
    if kind == 'codex':
        b = real(f'{HOME}/.local/bin/codex'); C = f'{HOME}/.codex-contest'
        return dict(binary=b, read=[os.path.dirname(os.path.dirname(b))], state=[C], secret=[f'{C}/auth.json'], secret_dir=[f'{C}/sessions', f'{C}/log'], keychain=False)
    if kind == 'grok':
        b = real(f'{HOME}/.grok/bin/grok'); C = f'{HOME}/.grok-contest/.grok'
        return dict(binary=b, read=[b], state=[C], secret=[f'{C}/auth.json'], secret_dir=[f'{C}/sessions', f'{C}/logs', f'{C}/memtrace'], keychain=False)
    return dict(binary=NODE, read=[], state=[], secret=[], secret_dir=[], keychain=False)          # 'shell': commands only, for our own agent loop and the tests
def profile(kind, room, work, launcher='/nowhere'):
    '''room: what the player sees and changes; work: its private temporary folder; launcher: the copy of sandbox-exec that starts it all.'''
    p = program(kind, room); me = f'(process-path {q(p["binary"])})'; sec = '/usr/bin/security'
    L = ['(version 1)', '(allow default)', ';; reading: names and sizes of files may be looked up, their contents not',
        '(deny file-read-data file-read-xattr (subpath "/Users") (subpath "/Volumes") (subpath "/private/tmp") (subpath "/private/var/folders") (subpath "/private/var/root") (subpath "/opt/homebrew/var") (subpath "/Library/Keychains") (subpath "/private/var/db/dslocal"))',
        f'(allow file-read-data file-read-xattr {sub(room, work, NODE_HOME, *p["read"], *p["state"])})',
        ';; writing', '(deny file-write*)', f'(allow file-write* {sub(room, work, *p["state"])} (literal "/dev/null") (literal "/dev/zero") (literal "/dev/tty") (literal "/dev/dtracehelper") (regex #"^/dev/(ttys|fd/|ptmx|pty)"))',
        ';; the network: the internet, but nothing on this Mac', '(deny network-outbound (remote ip "localhost:*"))', '(deny network-outbound (remote unix-socket))', f'(allow network-outbound (literal "/private/var/run/mDNSResponder") {sub(room, work, *p["state"])})',
        ';; other programs and other processes', '(deny appleevent-send)', '(deny lsopen)', '(deny job-creation)', '(deny signal)', '(allow signal (target same-sandbox))', '(deny process-info*)', '(allow process-info* (target same-sandbox))', '(deny sysctl-read (sysctl-name-prefix "kern.proc"))', '(allow sysctl-read (sysctl-name-prefix "kern.proc.pid"))',
        '(deny mach-lookup (global-name "com.apple.pasteboard.1") (global-name "com.apple.windowserver.active") (global-name "com.apple.screencapture.interactive") (global-name "com.apple.tccd") (global-name "com.apple.coreservices.launchservicesd"))',
        '(deny process-exec (literal "/bin/launchctl") (literal "/usr/bin/open") (literal "/usr/bin/osascript") (literal "/usr/bin/security") (literal "/usr/bin/crontab") (literal "/usr/bin/at") (literal "/usr/sbin/screencapture") (literal "/usr/bin/pbpaste") (literal "/usr/bin/ssh") (literal "/usr/bin/sudo") (literal "/bin/ps") (literal "/usr/bin/defaults"))']
    L += [f'(deny process-exec {lit(launcher)})']
    if kind != 'shell': L += [';; the player\'s shell can\'t start a second copy of the player', f'(deny process-exec {lit(p["binary"])})', f'(allow process-exec (require-all {lit(p["binary"])} (require-any {me} (process-path {q(real(launcher))}))))']
    if p['secret']: L += [';; sign-in and earlier conversations: only for the program itself, not for what it starts', f'(deny file-read-data file-write* {lit(*p["secret"])} {sub(*p["secret_dir"])})', f'(allow file-read-data file-write* (require-all {me} (require-any {lit(*p["secret"])} {sub(*p["secret_dir"])})))']
    if p['keychain']: L += [';; the program may ask the keychain for its own sign-in; a shell may not', f'(allow process-exec (require-all (literal "{sec}") {me}))', f'(allow file-read-data file-read-xattr (require-all (process-path "{sec}") (require-any {sub(f"{HOME}/Library/Keychains", "/Library/Keychains", "/private/var/folders")} (regex #"^/Users/[^/]+/Library/Preferences/com.apple.security"))))', f'(allow file-write* (require-all (process-path "{sec}") (subpath "/private/var/folders")))']
    return '\n'.join(L) + '\n'
def command(kind, room, work, log):
    """Writes profile and launcher into the log folder (which the player can neither read nor write) and returns the words to put before the player's own command."""
    for d in (room, work, log): os.makedirs(d, exist_ok=True)
    launcher = f'{real(log)}/launch'
    if not os.path.exists(launcher): shutil.copy('/usr/bin/sandbox-exec', launcher + '.new'); os.chmod(launcher + '.new', 0o755); subprocess.run(['codesign', '-f', '-s', '-', launcher + '.new'], capture_output=True, check=True); os.replace(launcher + '.new', launcher)          # macOS kills a copy of a system program that still carries Apple's signature
    put(f'{log}/cage.sb', profile(kind, room, work, launcher)); return [launcher, '-f', f'{log}/cage.sb']
