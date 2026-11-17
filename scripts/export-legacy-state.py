#!/usr/bin/env python3
"""Export only allowlisted aggregate/security fields from read-only SQLite snapshots."""
import argparse
import datetime
import json
import pathlib
import re
import sqlite3
import sys
import time

MAX_ROWS = 100000
HASH = re.compile(r'^[a-f0-9]{64}$')
UUID = re.compile(r'^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-4[a-fA-F0-9]{3}-[89abAB][a-fA-F0-9]{3}-[a-fA-F0-9]{12}$')


def rows(connection, table, columns, condition, values):
    # Identifiers are constants in this script; caller input is never interpolated.
    expected = columns.split(',')
    actual = [row[1] for row in connection.execute('PRAGMA table_info(' + table + ')')]
    if not set(expected).issubset(actual):
        raise ValueError('unsupported_schema')
    selected = connection.execute('SELECT ' + columns + ' FROM ' + table + ' WHERE ' + condition + ' LIMIT ?', [*values, MAX_ROWS + 1]).fetchall()
    if len(selected) > MAX_ROWS:
        raise ValueError('row_limit')
    return [dict(zip(expected, row)) for row in selected]


def open_readonly(filename):
    uri = pathlib.Path(filename).resolve().as_uri() + '?mode=ro'
    connection = sqlite3.connect(uri, uri=True, timeout=5)
    connection.execute('PRAGMA query_only=ON')
    connection.execute('BEGIN')
    return connection


def export(contact_db=None, metrics_db=None, now=None):
    now = int(time.time()) if now is None else now
    result = {'version': 1, 'exportedAt': now, 'contact': {'attempts': [], 'submissions': [], 'security_tokens': []}, 'metrics': {'totals': [], 'throttles': []}}
    if contact_db:
        connection = open_readonly(contact_db)
        try:
            for table, columns, seconds in [
                ('attempts', 'ip_hash,at', 3600),
                ('submissions', 'id,payload_hash,ip_hash,status,at', 86400),
                ('security_tokens', 'token_hash,request_id,at', 86400),
            ]:
                result['contact'][table] = rows(connection, table, columns, 'at>=? AND at<=?', [now - seconds, now + 300])
        finally:
            connection.close()
    if metrics_db:
        connection = open_readonly(metrics_db)
        try:
            first = datetime.datetime.fromtimestamp(now, datetime.timezone.utc).date() - datetime.timedelta(days=89)
            last = datetime.datetime.fromtimestamp(now, datetime.timezone.utc).date()
            result['metrics']['totals'] = rows(connection, 'totals', 'day,page,event,target,total', 'day>=? AND day<=?', [first.isoformat(), last.isoformat()])
            result['metrics']['throttles'] = rows(connection, 'throttles', 'key,at,total', 'at>=? AND at<=?', [now - 3600, now + 300])
        finally:
            connection.close()
    collections = [*result['contact'].values(), *result['metrics'].values()]
    if sum(len(collection) for collection in collections) > MAX_ROWS:
        raise ValueError('row_limit')
    for collection in collections:
        for row in collection:
            for key in ['ip_hash', 'payload_hash', 'token_hash', 'key']:
                if key in row and (not isinstance(row[key], str) or not HASH.fullmatch(row[key])):
                    raise ValueError('invalid_hash')
            for key in ['id', 'request_id']:
                if key in row:
                    if not isinstance(row[key], str) or not UUID.fullmatch(row[key]):
                        raise ValueError('invalid_id')
                    row[key] = row[key].lower()
            if 'at' in row and (type(row['at']) is not int or row['at'] < 0):
                raise ValueError('invalid_timestamp')
            if 'total' in row and (type(row['total']) is not int or not 1 <= row['total'] <= 1000000000000):
                raise ValueError('invalid_total')
            if 'status' in row and row['status'] not in ['pending', 'sent', 'failed', 'uncertain']:
                raise ValueError('invalid_status')
            if 'day' in row:
                if not isinstance(row['day'], str) or datetime.date.fromisoformat(row['day']).isoformat() != row['day']:
                    raise ValueError('invalid_day')
                # Paths have no query, fragment, address, referrer or arbitrary text.
                for key in ['page', 'target']:
                    value = row[key]
                    if not isinstance(value, str) or len(value) > 200 or (key == 'page' or value not in ['', 'email', 'externo']) and not re.fullmatch(r'/(?:[a-z0-9-]+/)*(?:privacidade\.html)?', value):
                        raise ValueError('invalid_path')
                if row['event'] not in ['page_view', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_100', 'contact_click', 'service_click', 'case_click', 'guide_click', 'nav_click', 'outbound_click', 'form_start', 'form_accepted']:
                    raise ValueError('invalid_event')
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--contact-db', help='Cópia privada do contact.sqlite antigo; somente leitura.')
    parser.add_argument('--metrics-db', help='Cópia privada do aggregate.sqlite antigo; somente leitura.')
    args = parser.parse_args()
    if not args.contact_db and not args.metrics_db:
        parser.error('Informe pelo menos um snapshot SQLite.')
    try:
        output = json.dumps(export(args.contact_db, args.metrics_db), ensure_ascii=False, separators=(',', ':'))
        if len(output.encode('utf-8')) > 32 * 1024 * 1024:
            raise ValueError('size_limit')
        sys.stdout.write(output + '\n')
    except (OSError, sqlite3.Error, ValueError, TypeError, KeyError):
        sys.stderr.write('Não foi possível exportar o estado legado. Confira os snapshots e o esquema; nenhum dado foi alterado.\n')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
