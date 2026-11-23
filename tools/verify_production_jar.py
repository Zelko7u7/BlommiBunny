"""Check a production artifact without printing local configuration or secrets."""
from pathlib import Path
import argparse
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('jar', nargs='?', type=Path,
                        default=ROOT / 'BloomiBack/target/production/BloomiBack-1.0.0.jar')
    args = parser.parse_args()
    with zipfile.ZipFile(args.jar) as jar:
        names = set(jar.namelist())
        forbidden = ('BOOT-INF/classes/application.properties',
                     'BOOT-INF/classes/application.properties.example')
        if any(name in names for name in forbidden):
            raise SystemExit('ERROR: el JAR incluye configuración local o su plantilla de desarrollo.')
        config = jar.read('BOOT-INF/classes/application-production.properties').decode('utf-8')
        expected = ('spring.jpa.hibernate.ddl-auto=validate', 'spring.sql.init.mode=never',
                    'app.media.local-enabled=false', 'app.cors.allowed-origin=${CORS_ORIGIN}',
                    'jwt.secret=${JWT_SECRET}', 'server.port=${PORT:8080}')
        if any(line not in config.splitlines() for line in expected):
            raise SystemExit('ERROR: faltan protecciones de configuración de producción.')
        local = ROOT / 'BloomiBack/src/main/resources/application.properties'
        private_values = []
        if local.exists():
            for line in local.read_text(encoding='utf-8').splitlines():
                match = re.match(r'\s*([^#!][^=]*)=(.*)', line)
                if match and re.search(r'password|secret|token', match[1], re.I):
                    value = match[2].strip()
                    if len(value) >= 8 and '${' not in value:
                        private_values.append(value.encode('utf-8'))
        for name in names:
            if not name.startswith('BOOT-INF/classes/') or name.endswith('/'):
                continue
            data = jar.read(name)
            if any(value in data for value in private_values):
                raise SystemExit('ERROR: un recurso empaquetado contiene un valor privado local.')
    print('JAR de producción verificado: sin configuración local, esquema validate, SQL automático desactivado y secretos externos.')

if __name__ == '__main__':
    main()
