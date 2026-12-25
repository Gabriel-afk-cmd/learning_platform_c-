"""Baut das Pong Schritt für Schritt aus den Lösungen im Kurs und kompiliert nach jedem Schritt.

Aufruf: python3 tools/loesungen.py <leerer Ordner> [letzte Aufgabe]    (braucht pyyaml und das .NET SDK)
Die Reihenfolge der Aufgaben steht in src/lib/worlds.ts. Welt 1 besteht aus eigenen kleinen Programmen
und wird übersprungen. Am Schluss liegt im Ordner das fertige Spiel.
"""
import pathlib, re, subprocess, sys
import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]).resolve()
PROJECT = OUT / 'Pong'
# Nach diesen Schritten fehlt absichtlich noch etwas, das der nächste Schritt bringt.
UNFINISHED = {('2-2', 1)}


def order():
    worlds = (ROOT / 'src/lib/worlds.ts').read_text()
    lists = re.findall(r"tasks: \[([^\]]*)\]", worlds)
    return [t for block in lists[1:] for t in re.findall(r"'([^']+)'", block)]


def replace_method(text, name, new):
    """Ersetzt eine Methode samt ihren geschweiften Klammern."""
    m = re.search(rf'^ *(?:public|private|protected)[^\n;=]*\b{re.escape(name)}\([^\n]*\)\n', text, re.M)
    if not m:
        raise SystemExit(f'Methode {name} nicht gefunden')
    depth, i = 0, text.index('{', m.end() - 1)
    while True:
        depth += {'{': 1, '}': -1}.get(text[i], 0)
        i += 1
        if depth == 0:
            return text[:m.start()] + indent(new) + text[i:].removeprefix('\n')


def indent(src):
    return ''.join(('    ' + line if line.strip() else line) for line in src.rstrip('\n').splitlines(True)) + '\n'


def apply(c):
    path = PROJECT / c['file']
    how, src = c['how'], c['src'].rstrip('\n') + '\n'
    if how == 'run':
        return
    if how == 'new':
        path.write_text(src)
        return
    text = path.read_text()
    if how == 'end':
        text = text.rstrip('\n') + '\n' + src
    elif how == 'before':
        text = text.replace(c['name'], src + '\n' + c['name'], 1)
    elif how == 'add':
        i = text.rstrip().rindex('}')
        text = text[:i] + '\n' + indent(src) + text[i:]
    elif how == 'replace':
        text = replace_method(text, c['name'], src)
    path.write_text(text)


def build():
    r = subprocess.run(['dotnet', 'build', '-nologo', '-v', 'q', '--no-restore'], cwd=PROJECT, capture_output=True, text=True)
    return [line for line in r.stdout.splitlines() if ' error ' in line] if r.returncode else []


subprocess.run(['dotnet', 'new', 'blazor', '--interactivity', 'Server', '--auth', 'None', '-o', str(PROJECT)], check=True, capture_output=True)
bad = 0
tasks = order()
if len(sys.argv) > 2:
    tasks = tasks[:tasks.index(sys.argv[2]) + 1]
for task in tasks:
    data = yaml.safe_load((ROOT / f'src/content/courses/pong/{task}.yaml').read_text())
    for n, step in enumerate(data['steps']):
        for c in step.get('code', []):
            apply(c)
            if c['how'] == 'run' and 'mkdir' in c['src']:
                (PROJECT / 'Models').mkdir()
                (PROJECT / 'ViewModels').mkdir()
        if all(c['how'] == 'run' for c in step.get('code', [])):
            continue
        errors = build()
        expected = (task, n) in UNFINISHED
        state = 'ok' if bool(errors) == expected else 'FEHLER'
        bad += state != 'ok'
        print(f'{task} Schritt {n + 1}: {state}  {step["do"]}', flush=True)
        if state != 'ok':
            print('\n'.join(sorted(set(errors))[:4]))
sys.exit(1 if bad else 0)
