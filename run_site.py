#!/usr/bin/env python3
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import IPv4Address
import os
from pathlib import Path
import shutil
import ssl
import subprocess
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
PUBLIC_ROOT = ROOT
DEFAULT_PORT = 9581
PUBLIC_EXTENSIONS = {
    '.html', '.css', '.js', '.mjs', '.json', '.xml', '.txt', '.webmanifest',
    '.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg', '.ico',
    '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.webm', '.mp3', '.ogg',
    '.wav', '.pdf', '.glb', '.gltf', '.bin', '.wasm', '.vtt',
}
PRIVATE_DIRECTORIES = {
    'views', 'test', 'tests', 'tmp', 'log', 'logs', 'data', 'storage',
    'backups', 'archives', 'node_modules', 'tools', 'config', 'deploy',
}
PRIVATE_FILES = {'package.json', 'package-lock.json', 'composer.json', 'composer.lock'}


def valid_port(value):
    try:
        port = int(value)
    except ValueError:
        raise argparse.ArgumentTypeError('Port invalide.') from None
    if not 1 <= port <= 65535:
        raise argparse.ArgumentTypeError('Port attendu entre 1 et 65535.')
    return port


def valid_bind(value):
    if value == 'localhost':
        return '127.0.0.1'
    try:
        return str(IPv4Address(value))
    except ValueError:
        raise argparse.ArgumentTypeError('Adresse IPv4 invalide.') from None


def ruby_command():
    configured = os.environ.get('RZU_RUBY', '').strip()
    if configured:
        candidates = [configured]
    else:
        candidates = [shutil.which('ruby')]
        if os.name == 'nt':
            candidates.extend(['C:/Ruby34-x64/bin/ruby.exe', 'C:/Ruby33-x64/bin/ruby.exe'])
    for candidate in candidates:
        if not candidate:
            continue
        try:
            probe = subprocess.run([candidate, '--version'], capture_output=True, timeout=10, check=False)
        except (OSError, subprocess.TimeoutExpired):
            continue
        if probe.returncode == 0:
            return candidate
    raise RuntimeError('Ruby introuvable pour générer les sources ERB. Installer Ruby ou définir RZU_RUBY.')


def build_site():
    builder = ROOT / 'build.rb'
    if not builder.is_file():
        raise RuntimeError('Générateur build.rb introuvable à la racine du site.')
    result = subprocess.run([ruby_command(), str(builder)], cwd=ROOT, check=False)
    if result.returncode:
        raise RuntimeError('La génération ERB a échoué ; aucun serveur démarré.')


class PublicFilesHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        path = unquote(urlsplit(self.path).path).replace('\\', '/')
        parts = [part for part in path.split('/') if part]
        if any(part.startswith('.') or part.lower() in PRIVATE_DIRECTORIES for part in parts):
            self.send_error(404)
            return None
        candidate = PUBLIC_ROOT.joinpath(*parts)
        if any(candidate.is_symlink() for candidate in [PUBLIC_ROOT.joinpath(*parts[:n]) for n in range(1, len(parts) + 1)]):
            self.send_error(404)
            return None
        if not candidate.resolve().is_relative_to(PUBLIC_ROOT.resolve()):
            self.send_error(404)
            return None
        if candidate.is_dir():
            candidate = candidate / 'index.html'
        if (candidate.suffix.lower() not in PUBLIC_EXTENSIONS
                or candidate.name.lower() in PRIVATE_FILES
                or any(word in candidate.name.lower() for word in ('secret', 'credential', 'password', 'identifiants', 'private', 'prive'))
                or candidate.is_symlink()):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()


def main():
    parser = argparse.ArgumentParser(description='Lanceur RZU des pages générées depuis Ruby/ERB.')
    parser.add_argument('mode', nargs='?', default='dev', choices=['install', 'dev', 'dev-prod'])
    parser.add_argument('--bind', type=valid_bind, default='127.0.0.1')
    parser.add_argument('--port', type=valid_port, default=DEFAULT_PORT)
    parser.add_argument('--cert-file', type=Path, help='Certificat HTTPS local pour dev-prod.')
    parser.add_argument('--key-file', type=Path, help='Clé HTTPS locale pour dev-prod, à conserver hors des sources.')
    args = parser.parse_args()
    context = None
    try:
        if args.mode == 'dev-prod':
            if not args.cert_file or not args.key_file:
                raise RuntimeError('dev-prod exige --cert-file et --key-file ; aucun repli HTTP.')
            if args.key_file.resolve().is_relative_to(ROOT):
                raise RuntimeError('La clé HTTPS locale doit rester hors du dossier source du site.')
            context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            context.minimum_version = ssl.TLSVersion.TLSv1_2
            context.load_cert_chain(args.cert_file, args.key_file)
        build_site()
        if args.mode == 'install':
            print('Prérequis Ruby vérifiés et pages générées. Aucune dépendance Python supplémentaire.')
            return 0
        handler = partial(PublicFilesHandler, directory=str(PUBLIC_ROOT))
        with ThreadingHTTPServer((args.bind, args.port), handler) as server:
            if context:
                server.socket = context.wrap_socket(server.socket, server_side=True)
            scheme = 'https' if context else 'http'
            print(f'{ROOT.name} {args.mode} -> {scheme}://{args.bind}:{server.server_port}/', flush=True)
            if context:
                print('Aperçu HTTPS local des pages générées ; ce mode ne constitue pas un déploiement public.', flush=True)
            server.serve_forever()
    except KeyboardInterrupt:
        print('\nServeur arrêté.')
        return 130
    except (OSError, RuntimeError, ssl.SSLError) as error:
        print(f'Lancement impossible : {error}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    raise SystemExit(main())

# Copyright (c) Rzu-Informatique. Tous droits réservés.
