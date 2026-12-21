#!/usr/bin/env python3
"""Build the wallpaper studio, backdrop_maker.html, from the files in src/.  Python 3.8 or later, nothing else.

  python3 build.py                write the page (where: see below)
  python3 build.py --out FILE     write it to FILE instead
  python3 build.py --check        write nothing; exit 1 if the page is not what a build would write
  python3 build.py --force        overwrite the page even if it was edited by hand since it was built

The page is src/page.html with every include line replaced by the file it names, so the result is
one HTML file that needs nothing else, and opens straight from disk. An include line is a line that
holds nothing but one of

  <!-- @include PATH -->      /* @include PATH */      // @include PATH

(use whichever suits the place; all three do the same). PATH is relative to the file the line is in
and must stay inside this folder; a line that starts like an include line but isn't one stops the build. Included files may include others. In an included .css file, each
url(PATH) naming a file here (a font, say) becomes a data: URL, so the page carries it.

Where the page goes: beside this folder, as ../backdrop_maker.html, when this folder is inside the
Backdrop kit's project (the folder above holds the kit's build.py and src/runtime.js); otherwise
into this folder, as backdrop_maker.html.

The page's second line says where it was built from, with a digest of what was built. Before overwriting a
page, the build checks that digest, so that a change made to the built page by mistake is not lost
without a word: it stops and says so (pass --force to overwrite anyway)."""
import base64, hashlib, os, re, shlex, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.join(HERE, 'src', 'page.html')
KIT = os.path.join(HERE, 'vendor', 'backdrop-kit.js')    # the Backdrop kit, written by the kit's own build.py
NAME = 'backdrop_maker.html'
OPTIONAL = set()     # files an include may name before they exist, read as empty then (the kit's build.py adds KIT, which it writes)

INCLUDE = re.compile(r'[ \t]*(?:<!--[ \t]*@include[ \t]+(\S+?)[ \t]*-->|/\*[ \t]*@include[ \t]+(\S+?)[ \t]*\*/|//[ \t]*@include[ \t]+(\S+))[ \t]*\n?')
MISTYPED = re.compile(r'[ \t]*(?:<!--|/\*|//)[ \t]*@include\b', re.I)       # starts like an include line, but isn't one
URL = re.compile(r'''url\(\s*(?:"([^"]*)"|'([^']*)'|([^'"()\s]+))\s*\)''', re.I)   # url(x), url("x y"), URL('x')
MIME = {'.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.png': 'image/png',
        '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml'}
# what a file put inside <script> or <style> must not hold: the browser would end the element there
CLOSER = {'.js': '</script', '.css': '</style'}
FOLDER = os.path.basename(HERE)
NOTICE = '<!-- Built by {0}/build.py from the files in {0}/src: edit those, not this page (build {1}). -->\n'
NOTICE_RE = re.compile(r'<!-- Built by (.+?)/build\.py from the files in \1/src: edit those, not this page'
                       r' \(build ([0-9a-f]{12})\)\. -->\n')


class BuildError(Exception):
    pass


def rel(path):
    return os.path.relpath(path, HERE).replace(os.sep, '/')


def read(path):
    # utf-8-sig drops a byte-order mark (some Windows editors write one), and universal newlines read a CRLF checkout
    # (Git for Windows, a Perforce client on Windows) as LF: the same sources make the same page anywhere, always with LF
    with open(path, encoding='utf-8-sig') as f:
        return f.read()


def command():
    """How to run this build.py from the current folder, for messages."""
    path = os.path.join(HERE, 'build.py')
    try:
        path = os.path.relpath(path)
    except ValueError:
        pass                                                 # on another drive (Windows): keep it absolute
    return 'python3 ' + shlex.quote(path.replace(os.sep, '/'))


def inline_urls(css, path):
    def one(m):
        url = next(g for g in m.groups() if g is not None)
        if re.match(r'[a-zA-Z][a-zA-Z0-9+.-]*:', url) or url.startswith(('#', '/')):
            return m.group(0)                               # data:, https:, an absolute path or a fragment: as it is
        target = os.path.normpath(os.path.join(os.path.dirname(path), url))
        mime = MIME.get(os.path.splitext(target)[1].lower())
        if not inside(target) or not os.path.isfile(target):
            raise BuildError(f'{rel(path)}: url({url}) names no file in this folder')
        if not mime:
            raise BuildError(f'{rel(path)}: url({url}): no MIME type known for {os.path.splitext(target)[1]!r} (see MIME in build.py)')
        with open(target, 'rb') as f:
            return 'url(data:' + mime + ';base64,' + base64.b64encode(f.read()).decode('ascii') + ')'
    return URL.sub(one, css)


def inside(path):
    here = os.path.realpath(HERE)                            # realpath: a symlink to a file elsewhere is outside too
    try:
        return os.path.commonpath([here, os.path.realpath(path)]) == here
    except ValueError:                                       # a different drive (Windows) is outside too
        return False


def expand(path, stack=()):
    """The text of `path` with its include lines replaced, recursively."""
    if path in stack:
        raise BuildError('files include each other: ' + ' -> '.join(rel(p) for p in stack + (path,)))
    text = read(path)
    ext = os.path.splitext(path)[1].lower()
    if ext == '.css':
        text = inline_urls(text, path)
    out = []
    for n, line in enumerate(text.splitlines(keepends=True), 1):
        m = INCLUDE.fullmatch(line)
        if not m:
            if MISTYPED.match(line):
                raise BuildError(f'{rel(path)}, line {n}: {line.strip()!r} is not an include line: it must hold one PATH '
                                 '(no spaces) and nothing else, as <!-- @include PATH -->, /* @include PATH */ or // @include PATH')
            out.append(line)
            continue
        name = m.group(1) or m.group(2) or m.group(3)
        target = os.path.normpath(os.path.join(os.path.dirname(path), name))
        where = f'{rel(path)}, line {n}'
        if not inside(target):
            raise BuildError(f'{where}: {name} is outside this folder; everything the page needs lives here')
        if not os.path.isfile(target):
            if target in OPTIONAL:
                continue
            raise BuildError(f'{where}: no file {rel(target)}')
        part = expand(target, stack + (path,))
        closer = CLOSER.get(os.path.splitext(target)[1].lower())
        if closer and closer in part.lower():
            raise BuildError(f'{rel(target)} holds "{closer}", which would end the page\'s <{closer[2:]}> element there '
                             f'(in a string, write it as "<\\/{closer[2:]}")')
        if part and not part.endswith('\n'):
            part += '\n'
        out.append(part)
    return ''.join(out)


def check_palettes():
    """The palettes in engine/catalogue.js: one name, one colour set, one menu group each."""
    path = os.path.join(HERE, 'src', 'engine', 'catalogue.js')
    if not os.path.isfile(path):
        return
    src = read(path)
    # Every line of a palette block must be a palette written the one way this check reads (a line it
    # skipped could add or replace a palette unseen), so anything else in a block stops the build.
    entry = re.compile(r"  '((?:[^'\\]|\\.)*)':'((?:[0-9a-f]{6} ){4}[0-9a-f]{6})',?")
    found = []
    for block in re.finditer(r'Object\.entries\(\{\n(.*?)^\}\)', src, re.S | re.M):
        first = src.count('\n', 0, block.start(1)) + 1
        for k, line in enumerate(block.group(1).split('\n')):
            if not line.strip():
                continue
            m = entry.fullmatch(line)
            if not m:
                raise BuildError(f"{rel(path)}:{first + k}: a palette is written  'Name':'rrggbb rrggbb rrggbb rrggbb rrggbb',"
                                 f"  (two spaces in, lower-case hex, nothing after it), not: {line.strip()}")
            found.append(m.groups())
    names = [n.replace("\\'", "'") for n, _ in found]
    for what, keys in (('name', names), ('colours', [c for _, c in found])):
        dup = sorted({k for k in keys if keys.count(k) > 1})
        if dup:
            raise BuildError(f'{rel(path)}: palette {what} used twice: {dup[0]!r}')
    m = re.search(r'const paletteGroups=\[(.*?)\n\];', src, re.S)
    listed = [n.replace("\\'", "'") for n in re.findall(r"'((?:[^'\\]|\\.)*)'", re.sub(r"^  \['(?:[^'\\]|\\.)*',", '[', m.group(1), flags=re.M))] if m else []
    for n in listed:
        if n not in names:
            raise BuildError(f'{rel(path)}: paletteGroups lists {n!r}, which is not a palette')
    for n in names:
        if listed.count(n) != 1:
            raise BuildError(f'{rel(path)}: palette {n!r} is in {listed.count(n)} paletteGroups groups, not one')


def assemble():
    """The page as built, without its notice line."""
    check_palettes()
    return expand(PAGE)


def digest(body):
    return hashlib.sha256(body.encode('utf-8')).hexdigest()[:12]


def with_notice(body):
    first, sep, rest = body.partition('\n')
    line = NOTICE.format(FOLDER, digest(body))
    return first + sep + line + rest if first.lower().startswith('<!doctype') else line + body


def without_notice(text):
    """(digest, text without the notice) for a built page; (None, text) for one with no notice."""
    first, sep, rest = text.partition('\n')
    for head, tail in ((first + sep, rest), ('', text)):
        m = NOTICE_RE.match(tail)
        if m:
            return m.group(2), head + tail[m.end():]
    return None, text


def page():
    return with_notice(assemble())


def current(out, body):
    """True if `out` holds this build of `body`, whatever its "Built by" line calls this folder (a copy may be named otherwise)."""
    try:
        return os.path.isfile(out) and without_notice(read(out)) == (digest(body), body)
    except (OSError, UnicodeDecodeError):
        return False


def default_out():
    parent = os.path.dirname(HERE)
    if os.path.isfile(os.path.join(parent, 'build.py')) and os.path.isfile(os.path.join(parent, 'src', 'runtime.js')):
        return os.path.join(parent, NAME)                    # inside the Backdrop kit's project
    return os.path.join(HERE, NAME)


def edited(out, body):
    """Why `out` should not be overwritten, or None: it holds changes a build did not make."""
    if not os.path.exists(out):
        return None
    try:
        old = read(out)
    except (OSError, UnicodeDecodeError) as e:
        return f'{out} cannot be read as a page ({e})'
    known, old_body = without_notice(old)
    if old_body == body:
        return None                                          # nothing in it that this build would not write
    if known is None:
        return f'{out} was not built by this build.py (it has no "Built by {FOLDER}/build.py" line) and differs from the sources'
    if digest(old_body) != known:
        return f'{out} was edited after it was built'
    return None


def write(out=None, force=False, quiet=False):
    """Build the page into `out` (default_out() when None). Returns True if the file changed."""
    out = os.path.abspath(out or default_out())
    body = assemble()
    text = with_notice(body)
    if current(out, body):
        if not quiet: print(f'{out}: up to date')
        return False
    why = None if force else edited(out, body)
    if why:
        raise BuildError(why + f'. Move those changes into {FOLDER}/src (compare the page with a fresh build: '
                         f'{command()} --out other.html), or pass --force to overwrite them.')
    with open(out, 'w', encoding='utf-8', newline='') as f:
        f.write(text)
    if not quiet: print(f'wrote {out} ({len(text.encode("utf-8")):,} bytes)')
    return True


def check(out=None):
    """None if `out` is what a build would write, else why not."""
    out = os.path.abspath(out or default_out())
    if not os.path.exists(out):
        return f'{out} does not exist'
    if not current(out, assemble()):
        return f'{out} is not what {FOLDER}/build.py would write from {FOLDER}/src (run {command()})'
    return None


def main(argv):
    args = list(argv)
    out = None
    if '-h' in args or '--help' in args:
        print(__doc__); return 0
    if '--out' in args:
        i = args.index('--out')
        if i + 1 >= len(args): print('--out needs a file name', file=sys.stderr); return 2
        out = args[i + 1]; del args[i:i + 2]
    force, only_check = '--force' in args, '--check' in args
    args = [a for a in args if a not in ('--force', '--check')]
    if args:
        print(f'unknown argument {args[0]!r}; see python3 build.py --help', file=sys.stderr); return 2
    try:
        if only_check:
            why = check(out)
            print(why or f'{os.path.abspath(out or default_out())}: up to date')
            return 1 if why else 0
        write(out, force)
    except (BuildError, OSError) as e:
        print('build.py: ' + str(e), file=sys.stderr); return 1
    if out is None and default_out() != os.path.join(HERE, NAME):
        print("note: in the Backdrop kit's project, its own build.py (in the folder above) also builds this page, after "
              'building the kit into vendor/backdrop-kit.js; use it when the kit or the designs change')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
