"""
Exporta el catálogo de una base SQL Server local a un script para PostgreSQL.

Copia categorías, productos, paquetes y la composición de los mixes, con los
mismos ids, y deja las secuencias listas para que los ids nuevos sigan desde ahí.
No copia usuarios, direcciones ni pedidos.

Uso (con autenticación de Windows, desde la raíz del repo):
    python database/exportar_catalogo_postgres.py natural_chill_prod database/catalogo_postgres.sql

El script resultante se corre UNA vez sobre la base de producción vacía,
después del primer arranque de la API (que crea las tablas).
"""

import json
import os
import subprocess
import tempfile
import sys
from datetime import date

# Tablas en orden de dependencias, con las columnas que se copian.
TABLES = {
    "categories": ["id", "name", "description", "image_url", "show_on_home"],
    "products": [
        "id", "name", "description", "image_url", "price", "stock", "minimum_stock",
        "stock_unit", "product_type", "active", "featured", "salt_choice",
        "mix_ingredient", "category_id",
    ],
    "product_packs": ["id", "product_id", "grams", "price"],
    "mix_components": ["id", "mix_product_id", "product_id", "grams"],
}
BOOLEAN_COLUMNS = {"show_on_home", "active", "featured", "salt_choice", "mix_ingredient"}


def read_table(database, table, columns):
    query = (
        "SET NOCOUNT ON; SELECT "
        + ", ".join(columns)
        + f" FROM {table} ORDER BY id FOR JSON PATH, INCLUDE_NULL_VALUES"
    )
    # sqlcmd escribe en la consola con la página de códigos OEM (rompe los acentos):
    # con -u y -o el resultado sale en UTF-16 a un archivo temporal.
    with tempfile.TemporaryDirectory() as folder:
        out = os.path.join(folder, "out.json")
        subprocess.run(
            ["sqlcmd", "-S", "localhost", "-E", "-d", database, "-y", "0", "-b",
             "-u", "-o", out, "-Q", query],
            check=True,
        )
        with open(out, encoding="utf-16") as file:
            text = "".join(file.read().splitlines()).strip()
    return json.loads(text) if text else []


def sql_value(column, value):
    if value is None:
        return "NULL"
    if column in BOOLEAN_COLUMNS:
        return "TRUE" if value in (True, 1) else "FALSE"
    if isinstance(value, (int, float)):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    database, output = sys.argv[1], sys.argv[2]

    lines = [
        f"-- Catálogo de Natural Chill exportado de {database} el {date.today():%d/%m/%Y}.",
        "-- Correr UNA vez en la base PostgreSQL de producción, con las tablas ya creadas por la API.",
        "BEGIN;",
        "",
    ]
    counts = {}
    for table, columns in TABLES.items():
        rows = read_table(database, table, columns)
        counts[table] = len(rows)
        for row in rows:
            values = ", ".join(sql_value(c, row.get(c)) for c in columns)
            lines.append(f"INSERT INTO {table} ({', '.join(columns)}) VALUES ({values});")
        # Que el próximo id generado siga después del último copiado.
        lines.append(
            f"SELECT setval(pg_get_serial_sequence('{table}', 'id'), "
            f"COALESCE((SELECT MAX(id) FROM {table}), 0) + 1, false);"
        )
        lines.append("")
    lines.append("COMMIT;")

    with open(output, "w", encoding="utf-8", newline="\n") as file:
        file.write("\n".join(lines) + "\n")
    print(f"{output}: " + ", ".join(f"{t} {n}" for t, n in counts.items()))


if __name__ == "__main__":
    main()
