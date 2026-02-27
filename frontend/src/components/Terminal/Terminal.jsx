import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Terminal as TerminalIcon, X, Minimize2, Maximize2 } from 'lucide-react';
import './Terminal.css';

// ── Virtual Filesystem ──────────────────────────────────
const FILESYSTEM = {
    '/': {
        type: 'dir',
        children: ['home', 'var', 'etc', 'tmp'],
    },
    '/home': {
        type: 'dir',
        children: ['user'],
    },
    '/home/user': {
        type: 'dir',
        children: ['welcome.txt', '.profile'],
    },
    '/home/user/welcome.txt': {
        type: 'file',
        content: `Welcome to Global Secure Trust Banking System.

This terminal is provided for system diagnostics only.
Unauthorized access attempts will be logged and reported.

For support, contact: admin@globalsecuretrust.com
`,
    },
    '/home/user/.profile': {
        type: 'file',
        content: `# User Profile
SHELL=/bin/bash
LANG=en_IN.UTF-8
TERM=xterm-256color
`,
    },
    '/var': {
        type: 'dir',
        children: ['log'],
    },
    '/var/log': {
        type: 'dir',
        children: ['access.log', 'system.log'],
    },
    '/var/log/access.log': {
        type: 'file',
        content: `[2024-12-14 09:12:33] 200 GET  /api/v1/dashboard — 4ms
[2024-12-14 09:14:01] 200 POST /api/v1/transfer — 12ms
[2024-12-14 11:30:44] 403 GET  /api/v1/vault — Access Denied
[2024-12-14 11:45:22] 200 GET  /api/v1/dashboard — 3ms
[2024-12-14 12:01:10] 401 POST /api/v1/transfer — Unauthorized
`,
    },
    '/var/log/system.log': {
        type: 'file',
        content: `[INFO] Server started on port 3001
[INFO] Database connected: vault.db
[INFO] JWT middleware loaded
[INFO] Static assets served from /public
[INFO] CORS enabled for localhost origins
`,
    },
    '/etc': {
        type: 'dir',
        children: ['hostname', 'motd'],
    },
    '/etc/hostname': {
        type: 'file',
        content: `gst-banking-prod-01
`,
    },
    '/etc/motd': {
        type: 'file',
        content: `===========================================
  Global Secure Trust — Production Server
  Authorized Personnel Only
===========================================
`,
    },
    '/tmp': {
        type: 'dir',
        children: [],
    },
};

const BANNER = `  ╔═══════════════════════════════════════════════╗
  ║  GLOBAL SECURE TRUST — Security Terminal v3   ║
  ║  Type 'help' for commands · Ctrl+Shift+T      ║
  ╚═══════════════════════════════════════════════╝`;

// ── Terminal Component ──────────────────────────────────
export default function Terminal() {
    const [open, setOpen] = useState(false);
    const [minimized, setMinimized] = useState(false);
    const [lines, setLines] = useState([{ type: 'banner', text: BANNER }]);
    const [input, setInput] = useState('');
    const [history, setHistory] = useState([]);
    const [historyIdx, setHistoryIdx] = useState(-1);
    const [cwd, setCwd] = useState('/home/user');
    const inputRef = useRef(null);
    const bottomRef = useRef(null);

    // Ctrl+Shift+T toggle
    useEffect(() => {
        const handler = (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                e.preventDefault();
                setOpen((o) => !o);
                setMinimized(false);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    useEffect(() => {
        if (open && !minimized) setTimeout(() => inputRef.current?.focus(), 100);
    }, [open, minimized]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [lines]);

    const addLine = (text, type = 'output') => {
        setLines((prev) => [...prev, { type, text }]);
    };

    // ── Path Resolution ─────────────────────────────────
    const resolvePath = (target) => {
        if (!target) return cwd;
        if (target === '~') return '/home/user';
        if (target.startsWith('~/')) return '/home/user/' + target.slice(2);

        let parts;
        if (target.startsWith('/')) {
            parts = target.split('/').filter(Boolean);
        } else {
            parts = [...cwd.split('/').filter(Boolean), ...target.split('/').filter(Boolean)];
        }

        // Resolve . and ..
        const resolved = [];
        for (const p of parts) {
            if (p === '.') continue;
            if (p === '..') { resolved.pop(); continue; }
            resolved.push(p);
        }
        return '/' + resolved.join('/') || '/';
    };

    // ── Command Execution ───────────────────────────────
    const runCommand = useCallback((cmd) => {
        const trimmed = cmd.trim();
        if (!trimmed) return;

        const prompt = cwd === '/home/user' ? '~' : cwd;
        addLine(`user@gst:${prompt}$ ${cmd}`, 'input');
        setHistory((h) => [cmd, ...h]);
        setHistoryIdx(-1);

        const [command, ...args] = trimmed.split(/\s+/);

        switch (command) {
            case 'help': {
                addLine(`Available commands:
  ls [path]       — list directory contents
  cd <path>       — change directory
  cat <file>      — display file contents
  pwd             — print working directory
  touch <file>    — create an empty file
  mkdir <dir>     — create a directory
  echo <text>     — print text
  find <name>     — search for files
  whoami          — display current user
  clear           — clear terminal
  tree            — show directory tree`, 'output');
                break;
            }

            case 'clear': {
                setLines([{ type: 'banner', text: BANNER }]);
                break;
            }

            case 'pwd': {
                addLine(cwd, 'output');
                break;
            }

            case 'whoami': {
                addLine('user', 'output');
                break;
            }

            case 'echo': {
                addLine(args.join(' '), 'output');
                break;
            }

            case 'ls': {
                const target = resolvePath(args[0]);
                const showAll = args.includes('-a') || args.includes('-la') || args.includes('-al');
                const node = FILESYSTEM[target];

                if (!node) {
                    addLine(`ls: cannot access '${args[0] || target}': No such file or directory`, 'error');
                } else if (node.type === 'file') {
                    addLine(target.split('/').pop(), 'output');
                } else {
                    let items = [...node.children];
                    if (showAll) items = ['.', '..', ...items];

                    const colored = items.map((item) => {
                        if (item === '.' || item === '..') return item;
                        const fullPath = target === '/' ? `/${item}` : `${target}/${item}`;
                        const child = FILESYSTEM[fullPath];
                        if (child?.type === 'dir') return `\x1b[34m${item}/\x1b[0m`;
                        if (item.startsWith('.')) return `\x1b[90m${item}\x1b[0m`;
                        return item;
                    });
                    addLine(colored.join('  '), 'output');
                }
                break;
            }

            case 'cd': {
                if (!args[0] || args[0] === '~') {
                    setCwd('/home/user');
                    break;
                }
                const target = resolvePath(args[0]);
                const node = FILESYSTEM[target];
                if (!node) {
                    addLine(`cd: no such file or directory: ${args[0]}`, 'error');
                } else if (node.type !== 'dir') {
                    addLine(`cd: not a directory: ${args[0]}`, 'error');
                } else {
                    setCwd(target);
                }
                break;
            }

            case 'cat': {
                if (!args[0]) {
                    addLine('cat: missing operand', 'error');
                    break;
                }
                const target = resolvePath(args[0]);
                const node = FILESYSTEM[target];
                if (!node) {
                    addLine(`cat: ${args[0]}: No such file or directory`, 'error');
                } else if (node.type === 'dir') {
                    addLine(`cat: ${args[0]}: Is a directory`, 'error');
                } else {
                    addLine(node.content, 'file-content');
                }
                break;
            }

            case 'touch': {
                if (!args[0]) {
                    addLine('touch: missing file operand', 'error');
                    break;
                }
                const target = resolvePath(args[0]);
                if (FILESYSTEM[target]) {
                    // File already exists — do nothing (like real touch)
                    break;
                }
                const parentPath = target.substring(0, target.lastIndexOf('/')) || '/';
                const parent = FILESYSTEM[parentPath];
                if (!parent || parent.type !== 'dir') {
                    addLine(`touch: cannot touch '${args[0]}': No such directory`, 'error');
                    break;
                }
                const fileName = target.split('/').pop();
                FILESYSTEM[target] = { type: 'file', content: '' };
                parent.children.push(fileName);
                break;
            }

            case 'mkdir': {
                if (!args[0]) {
                    addLine('mkdir: missing operand', 'error');
                    break;
                }
                const target = resolvePath(args[0]);
                if (FILESYSTEM[target]) {
                    addLine(`mkdir: cannot create directory '${args[0]}': File exists`, 'error');
                    break;
                }
                const parentPath = target.substring(0, target.lastIndexOf('/')) || '/';
                const parent = FILESYSTEM[parentPath];
                if (!parent || parent.type !== 'dir') {
                    addLine(`mkdir: cannot create directory '${args[0]}': No such directory`, 'error');
                    break;
                }
                const dirName = target.split('/').pop();
                FILESYSTEM[target] = { type: 'dir', children: [] };
                parent.children.push(dirName);
                break;
            }

            case 'find': {
                const query = args[0]?.toLowerCase();
                if (!query) {
                    addLine('find: missing argument', 'error');
                    break;
                }
                const results = Object.keys(FILESYSTEM)
                    .filter((p) => p.toLowerCase().includes(query))
                    .join('\n');
                addLine(results || `No files matching '${args[0]}'`, results ? 'output' : 'error');
                break;
            }

            case 'tree': {
                const buildTree = (path, prefix = '') => {
                    const node = FILESYSTEM[path];
                    if (!node || node.type !== 'dir') return '';
                    let result = '';
                    const items = node.children;
                    items.forEach((item, i) => {
                        const isLast = i === items.length - 1;
                        const connector = isLast ? '└── ' : '├── ';
                        const fullPath = path === '/' ? `/${item}` : `${path}/${item}`;
                        const child = FILESYSTEM[fullPath];
                        const label = child?.type === 'dir' ? `${item}/` : item;
                        result += `${prefix}${connector}${label}\n`;
                        if (child?.type === 'dir') {
                            const nextPrefix = prefix + (isLast ? '    ' : '│   ');
                            result += buildTree(fullPath, nextPrefix);
                        }
                    });
                    return result;
                };
                const target = resolvePath(args[0] || '.');
                addLine(`${target}\n${buildTree(target)}`, 'output');
                break;
            }

            default: {
                addLine(`bash: ${command}: command not found`, 'error');
            }
        }
    }, [cwd]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            runCommand(input);
            setInput('');
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            const idx = Math.min(historyIdx + 1, history.length - 1);
            setHistoryIdx(idx);
            setInput(history[idx] || '');
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const idx = Math.max(historyIdx - 1, -1);
            setHistoryIdx(idx);
            setInput(idx === -1 ? '' : history[idx]);
        } else if (e.key === 'Tab') {
            e.preventDefault();
            // Simple tab completion
            const parts = input.split(/\s+/);
            const lastPart = parts[parts.length - 1];
            if (!lastPart) return;

            const targetDir = lastPart.includes('/')
                ? resolvePath(lastPart.substring(0, lastPart.lastIndexOf('/')))
                : cwd;
            const partial = lastPart.includes('/') ? lastPart.split('/').pop() : lastPart;
            const dirNode = FILESYSTEM[targetDir];

            if (dirNode?.children) {
                const matches = dirNode.children.filter((c) => c.startsWith(partial));
                if (matches.length === 1) {
                    parts[parts.length - 1] = lastPart.includes('/')
                        ? lastPart.substring(0, lastPart.lastIndexOf('/') + 1) + matches[0]
                        : matches[0];
                    setInput(parts.join(' '));
                } else if (matches.length > 1) {
                    addLine(matches.join('  '), 'output');
                }
            }
        }
    };

    if (!open) {
        return (
            <button className="terminal-fab" onClick={() => setOpen(true)} title="Security Terminal (Ctrl+Shift+T)">
                <TerminalIcon size={18} />
                <span>Terminal</span>
            </button>
        );
    }

    const promptPath = cwd === '/home/user' ? '~' : cwd;

    return (
        <div className={`terminal-window ${minimized ? 'minimized' : ''}`}>
            <div className="terminal-titlebar">
                <div className="terminal-dots">
                    <span className="dot dot-red" onClick={() => setOpen(false)} />
                    <span className="dot dot-yellow" onClick={() => setMinimized(!minimized)} />
                    <span className="dot dot-green" />
                </div>
                <div className="terminal-title">
                    <TerminalIcon size={12} />
                    user@gst: {promptPath}
                </div>
                <div className="terminal-actions">
                    <button onClick={() => setMinimized(!minimized)}>
                        {minimized ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
                    </button>
                    <button onClick={() => setOpen(false)}><X size={13} /></button>
                </div>
            </div>

            {!minimized && (
                <div className="terminal-body" onClick={() => inputRef.current?.focus()}>
                    <div className="terminal-output">
                        {lines.map((line, i) => (
                            <pre key={i} className={`terminal-line line-${line.type}`}>
                                {line.text}
                            </pre>
                        ))}
                        <div ref={bottomRef} />
                    </div>
                    <div className="terminal-input-row">
                        <span className="terminal-prompt">user@gst:{promptPath}$</span>
                        <input
                            ref={inputRef}
                            className="terminal-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a command..."
                            autoComplete="off"
                            spellCheck={false}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
