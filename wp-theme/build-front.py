#!/usr/bin/env python3
"""Builds the WordPress copy of the handoff site.

handoff/front/ is the design source for the public site. This script turns each
page there into a file the theme can serve, and mirrors the styles, scripts and
images beside it:

    handoff/front/<route>/index.html  ->  wp-theme/mysbdc/front/pages/<name>.html
    handoff/front/**  (not .html/.md) ->  wp-theme/mysbdc/assets/front/**
    wp-theme/mysbdc/front/manifest.php    one entry per route

In the page files, links to other handoff pages become %%URL:route%% and links to
files become %%ASSET:path%%; inc/front.php fills them in when a page is shown.

    ./build-front.py          rebuild
    ./build-front.py --check  exit 1 if the theme copy is out of date
"""
import filecmp
import html
import os
import posixpath
import re
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'handoff', 'front'))
THEME = os.path.join(HERE, 'mysbdc')
PAGES_DIR = 'front'
ASSETS_DIR = os.path.join('assets', 'front')

# Routes that are not part of the public site.
SKIP_ROUTES = {'motion/'}
# Files that never ship with the theme.
SKIP_ASSET_EXT = {'.html', '.md', '.json', '.py'}
SKIP_ASSET_NAMES = {'SHA256SUMS'}
SKIP_ASSET_DIRS = {'notes', 'review', 'motion'}

STATIC_ROOT = 'https://aphelps099.github.io/MYSBDC27/'

# The app's sign-in page in this repository. On the site it becomes the MySBDC address.
LOGIN_PAGE = 'handoff/login.html'

DASHBOARD_URLS = (
    'https://mysbdc-calm-dashboard.aaron150395.chatgpt.site/',
    'https://mysbdc-calm-dashboard.aaron150395.chatgpt.site',
)

URL_ATTRS = re.compile(r'(\s(?:href|src|poster|data-src|data-poster|action)=)(["\'])(.*?)\2', re.S)
STYLE_URL = re.compile(r'url\((["\']?)([^)"\']+)\1\)')


def routes():
    found = []
    for folder, _dirs, files in os.walk(SRC):
        if 'index.html' in files:
            rel = os.path.relpath(folder, SRC).replace(os.sep, '/')
            route = '' if rel == '.' else rel + '/'
            if route not in SKIP_ROUTES:
                found.append(route)
    return sorted(found)


def page_name(route):
    return 'home' if route == '' else route.strip('/').replace('/', '--')


class Page:
    def __init__(self, route, all_routes):
        self.route = route
        self.all_routes = all_routes
        self.assets = set()
        self.problems = []
        with open(os.path.join(SRC, route, 'index.html'), encoding='utf-8') as handle:
            self.source = handle.read()

    def resolve(self, value):
        """Return ('url', route, tail) | ('asset', path, tail) | None for a link value."""
        value = html.unescape(value).strip()
        if not value or value.startswith(('#', 'http:', 'https:', '//', 'mailto:', 'tel:', 'data:', 'javascript:')):
            return None
        tail = ''
        cut = min((value.index(mark) for mark in ('#', '?') if mark in value), default=-1)
        if cut >= 0:
            value, tail = value[:cut], value[cut:]
        path = posixpath.normpath(posixpath.join(self.route, value)) if value else posixpath.normpath(self.route or '.')
        if path == '.':
            path = ''
        if path.startswith('..'):
            # A file elsewhere in the repository: point at its published copy.
            outside = posixpath.normpath(posixpath.join('handoff/front', self.route, value))
            if outside.startswith('..'):
                self.problems.append('link leaves the repository: ' + value)
                return None
            if outside == LOGIN_PAGE:
                # The MySBDC sign-in: the live app, at the address set in the Customizer.
                return ('dashboard', '', '')
            return ('absolute', STATIC_ROOT + outside, tail)
        if path.endswith('index.html'):
            path = path[: -len('index.html')].rstrip('/')
        full = os.path.join(SRC, path)
        if os.path.isdir(full):
            route = '' if path == '' else path + '/'
            if route not in self.all_routes and route not in SKIP_ROUTES:
                self.problems.append('link to a folder with no page: ' + route)
            return ('url', route, tail)
        if os.path.isfile(full):
            self.assets.add(path)
            return ('asset', path, tail)
        self.problems.append('missing file: ' + path)
        return None

    def token(self, value):
        hit = self.resolve(value)
        if hit is None:
            return None
        kind, target, tail = hit
        if kind == 'dashboard':
            return '%%DASHBOARD%%'
        if kind == 'absolute':
            return html.escape(target + tail, quote=True)
        return ('%%URL:' if kind == 'url' else '%%ASSET:') + target + '%%' + html.escape(tail, quote=True)

    def rewrite(self, markup):
        def attr(match):
            new = self.token(match.group(3))
            return match.group(0) if new is None else match.group(1) + match.group(2) + new + match.group(2)

        def style_url(match):
            new = self.token(match.group(2))
            return match.group(0) if new is None else 'url(' + match.group(1) + new + match.group(1) + ')'

        markup = URL_ATTRS.sub(attr, markup)
        markup = re.sub(r'(style=")([^"]*)(")', lambda m: m.group(1) + STYLE_URL.sub(style_url, m.group(2)) + m.group(3), markup)
        for url in DASHBOARD_URLS:
            markup = markup.replace('"' + url + '"', '"%%DASHBOARD%%"')
        return markup

    def build(self):
        source = self.source
        head_end = source.index('<body')
        head, rest = source[:head_end], source[head_end:]
        body_open = re.match(r'<body([^>]*)>', rest)
        body_class = re.search(r'class="([^"]*)"', body_open.group(1))
        body = rest[body_open.end(): rest.rindex('</body>')]

        title = re.search(r'<title>(.*?)</title>', head, re.S)
        desc = re.search(r'<meta name="description" content="([^"]*)"', head)

        styles, scripts, head_inline = [], [], []
        for tag in re.finditer(r'<link\b[^>]*>|<script\b[^>]*>(.*?)</script>|<style\b[^>]*>(.*?)</style>', head, re.S):
            text = tag.group(0)
            if text.startswith('<link'):
                if 'stylesheet' not in text:
                    continue
                href = re.search(r'href="([^"]*)"', text).group(1)
                hit = self.resolve(href)
                styles.append(('remote', href) if hit is None or hit[0] != 'asset' else ('asset', hit[1]))
            elif text.startswith('<script'):
                src = re.search(r'src="([^"]*)"', text)
                if src:
                    hit = self.resolve(src.group(1))
                    scripts.append(('remote', src.group(1)) if hit is None or hit[0] != 'asset' else ('asset', hit[1]))
                else:
                    head_inline.append(text)
            else:
                head_inline.append(text)

        self.meta = {
            'route': self.route,
            'name': page_name(self.route),
            'title': html.unescape(title.group(1).strip()) if title else '',
            'description': html.unescape(desc.group(1)) if desc else '',
            'body_class': body_class.group(1) if body_class else '',
            'styles': styles,
            'scripts': scripts,
            'head': self.rewrite(''.join(head_inline)),
        }
        self.body = self.rewrite(body).strip() + '\n'

        header = re.search(r'<header class="site-nav".*?</header>', self.body, re.S)
        footer = re.search(r'<footer class="site-footer[^"]*".*?</footer>', self.body, re.S)
        self.header = header.group(0) if header else ''
        self.footer = footer.group(0) if footer else ''


def php_string(value):
    return "'" + value.replace('\\', '\\\\').replace("'", "\\'") + "'"


def php_list(pairs):
    return 'array( ' + ', '.join('array( %s, %s )' % (php_string(kind), php_string(target)) for kind, target in pairs) + ' )' if pairs else 'array()'


def build(out_theme):
    all_routes = routes()
    pages = []
    assets = set()
    problems = []
    for route in all_routes:
        page = Page(route, all_routes)
        page.build()
        pages.append(page)
        assets |= page.assets
        problems += ['%s: %s' % (route or '(home)', item) for item in page.problems]

    pages_out = os.path.join(out_theme, PAGES_DIR)
    assets_out = os.path.join(out_theme, ASSETS_DIR)
    for folder in (pages_out, assets_out):
        shutil.rmtree(folder, ignore_errors=True)
    os.makedirs(os.path.join(pages_out, 'pages'))

    # Mirror every file a page, stylesheet or script could ask for.
    for folder, dirs, files in os.walk(SRC):
        rel_folder = os.path.relpath(folder, SRC).replace(os.sep, '/')
        if rel_folder == '.':
            dirs[:] = [name for name in dirs if name not in SKIP_ASSET_DIRS]
            rel_folder = ''
        dirs.sort()
        for name in sorted(files):
            if os.path.splitext(name)[1].lower() in SKIP_ASSET_EXT or name in SKIP_ASSET_NAMES or name.startswith('.'):
                continue
            path = posixpath.join(rel_folder, name)
            target = os.path.join(assets_out, path)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copyfile(os.path.join(SRC, path), target)

    home = next(page for page in pages if page.route == '')
    with open(os.path.join(pages_out, 'header.html'), 'w', encoding='utf-8') as handle:
        handle.write(home.header.replace(' href="#top"', ' href="%%URL:%%"') + '\n')
    with open(os.path.join(pages_out, 'footer.html'), 'w', encoding='utf-8') as handle:
        handle.write(home.footer.replace(' href="#top"', ' href="%%URL:%%"') + '\n')

    lines = [
        '<?php',
        '/**',
        ' * The handoff pages the theme can serve. Written by wp-theme/build-front.py from',
        ' * handoff/front/; do not edit by hand.',
        ' *',
        ' * @package MySBDC',
        ' */',
        '',
        "if ( ! defined( 'ABSPATH' ) ) {",
        '\texit;',
        '}',
        '',
        'return array(',
    ]
    for page in pages:
        meta = page.meta
        with open(os.path.join(pages_out, 'pages', meta['name'] + '.html'), 'w', encoding='utf-8') as handle:
            handle.write(page.body)
        lines += [
            '\t%s => array(' % php_string(meta['route']),
            "\t\t'name'        => %s," % php_string(meta['name']),
            "\t\t'title'       => %s," % php_string(meta['title']),
            "\t\t'description' => %s," % php_string(meta['description']),
            "\t\t'body_class'  => %s," % php_string(meta['body_class']),
            "\t\t'styles'      => %s," % php_list(meta['styles']),
            "\t\t'scripts'     => %s," % php_list(meta['scripts']),
            "\t\t'head'        => %s," % php_string(meta['head']),
            '\t),',
        ]
    lines += [');', '']
    with open(os.path.join(pages_out, 'manifest.php'), 'w', encoding='utf-8') as handle:
        handle.write('\n'.join(lines))
    return pages, problems


def same_tree(left, right):
    compare = filecmp.dircmp(left, right)
    if compare.left_only or compare.right_only or compare.funny_files:
        return False
    _match, mismatch, errors = filecmp.cmpfiles(left, right, compare.common_files, shallow=False)
    if mismatch or errors:
        return False
    return all(same_tree(os.path.join(left, name), os.path.join(right, name)) for name in compare.common_dirs)


def main():
    if '--check' in sys.argv:
        with tempfile.TemporaryDirectory() as scratch:
            _pages, problems = build(scratch)
            stale = [
                folder for folder in (PAGES_DIR, ASSETS_DIR)
                if not os.path.isdir(os.path.join(THEME, folder)) or not same_tree(os.path.join(scratch, folder), os.path.join(THEME, folder))
            ]
        for item in problems:
            print('warning: ' + item)
        if stale:
            print('Out of date: ' + ', '.join(stale) + '. Run wp-theme/build-front.py.')
            sys.exit(1)
        print('Theme front pages match handoff/front.')
        return
    pages, problems = build(THEME)
    for item in problems:
        print('warning: ' + item)
    print('Built %d pages into mysbdc/front and mirrored their files into mysbdc/assets/front.' % len(pages))


if __name__ == '__main__':
    main()
