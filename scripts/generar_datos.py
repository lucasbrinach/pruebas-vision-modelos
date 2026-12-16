#!/usr/bin/env python3
"""Genera data/experimentos.json a partir de bitacora.md.

Uso:
    python3 scripts/generar_datos.py

El sitio web (index.html + assets/js/app.js) consume el JSON resultante.
Cuando se agregue un nuevo experimento al final de bitacora.md, basta con
volver a ejecutar este script y hacer commit/push.
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BITACORA = ROOT / "bitacora.md"
SALIDA = ROOT / "data" / "experimentos.json"

IMAGENES = [
    {
        "numero": 1,
        "archivo": "Revisar/01.png",
        "nombre": "01.png",
        "formato": "PNG",
        "mime": "image/png",
        "dimensiones": "776 × 966",
        "ancho": 776,
        "alto": 966,
    },
    {
        "numero": 2,
        "archivo": "Revisar/02.jpeg",
        "nombre": "02.jpeg",
        "formato": "JPEG",
        "mime": "image/jpeg",
        "dimensiones": "399 × 501",
        "ancho": 399,
        "alto": 501,
    },
    {
        "numero": 3,
        "archivo": "Revisar/03.jpg",
        "nombre": "03.jpg",
        "formato": "JPG",
        "mime": "image/jpeg",
        "dimensiones": "427 × 640",
        "ancho": 427,
        "alto": 640,
    },
    {
        "numero": 4,
        "archivo": "Revisar/04.webp",
        "nombre": "04.webp",
        "formato": "WebP",
        "mime": "image/webp",
        "dimensiones": "800 × 600",
        "ancho": 800,
        "alto": 600,
    },
]


def limpiar(texto: str) -> str:
    return re.sub(r"\s+", " ", texto or "").strip()


def formato_canonico(formato: str) -> str:
    base = limpiar(formato).split("(")[0].strip().strip(".")
    clave = base.upper()
    if clave == "WEBP":
        return "WebP"
    if clave in {"PNG", "JPEG", "JPG"}:
        return clave
    return base


def slug(texto: str) -> str:
    normalizado = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", normalizado.lower()).strip("-")


def parsear_identidad(raw: str) -> dict:
    raw = limpiar(raw)
    nombre = limpiar(raw.split("(")[0].split(";")[0])
    proveedor = None
    model_id = None

    version = "No disponible" if re.search(r"versi[oó]n no disponible", raw, re.I) else None

    m = re.search(r"proveedor/ID:\s*([^\s;]+)\s*/\s*([^\s;)]+)", raw, re.I)
    if m:
        proveedor = m.group(1).lower()
        model_id = f"{m.group(1)}/{m.group(2)}"

    if not proveedor:
        m = re.search(r"proveedor:\s*([A-Za-z0-9_-]+)", raw, re.I)
        if m:
            proveedor = m.group(1).lower()

    if not model_id:
        m = re.search(r"ID de modelo:\s*([^\s;)]+)", raw, re.I)
        if m:
            model_id = m.group(1)

    if not proveedor:
        m = re.search(r"\((opencode)\s*/\s*([^;)]+)", raw, re.I)
        if m:
            proveedor = m.group(1).lower()
            model_id = f"{m.group(1)}/{m.group(2).strip()}"

    if not proveedor:
        m = re.search(r"\((opencode)/([^;)]+)", raw, re.I)
        if m:
            proveedor = m.group(1).lower()
            model_id = f"{m.group(1)}/{m.group(2).strip()}"

    proveedor = proveedor or "desconocido"
    etiquetas = {
        "opencode": "OpenCode",
        "commandcode": "Command Code API",
        "desconocido": "No indicado",
    }
    return {
        "nombre": nombre,
        "version": version,
        "proveedor": proveedor,
        "proveedorLabel": etiquetas.get(proveedor, proveedor),
        "modelId": model_id or "No indicado",
        "identidadOriginal": raw,
    }


def normalizar_exito(raw: str) -> str:
    texto = limpiar(raw).lower()
    if "parcial" in texto:
        return "Cumplió parcial"
    if texto.startswith("no"):
        return "No cumplió"
    return "Cumplió"


def extraer_resultado(linea: str) -> tuple[int, str, str] | None:
    m = re.match(
        r"^\s*(\d+)\.\s+\*\*Imagen\s+(\d+)\s+[—–-]\s+(.+?):\*\*\s*(.*)$",
        linea,
    )
    if not m:
        return None
    numero = int(m.group(2))
    formato = formato_canonico(m.group(3))
    descripcion = limpiar(m.group(4))
    return numero, formato, descripcion


def parsear_entrada(bloque: str, indice: int) -> dict:
    lineas = bloque.splitlines()
    encabezado = lineas[0] if lineas else ""

    m_fecha = re.search(r"\*\*Fecha de inicio:\*\*\s*(.+)", bloque)
    fecha = limpiar(m_fecha.group(1)) if m_fecha else limpiar(encabezado.split("—", 1)[-1]).strip("[] ")

    m_dt = re.search(r"(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})", fecha)
    timestamp = f"{m_dt.group(1)}T{m_dt.group(2)}-06:00" if m_dt else ""

    m_modelo = re.search(r"\*\*Modelo:\*\*\s*(.+)", bloque)
    identidad = parsear_identidad(m_modelo.group(1) if m_modelo else "Modelo no indicado")

    m_exito = re.search(r"\*\*Éxito:\*\*\s*(.+)", bloque)
    exito = normalizar_exito(m_exito.group(1) if m_exito else "")

    resultados: dict[int, dict] = {}
    for linea in lineas:
        datos = extraer_resultado(linea)
        if not datos:
            continue
        numero, formato, descripcion = datos
        resultados[numero] = {
            "imagen": numero,
            "formato": formato,
            "descripcion": descripcion,
            "vista": not descripcion.lower().startswith("no pude ver"),
        }

    # Las correcciones append-only de la bitácora se aplican solo para mostrar
    # la versión corregida de una línea mal formada, sin tocar bitacora.md.
    for linea in lineas:
        if "Nota de corrección" not in linea or "contenido correcto es:" not in linea:
            continue
        m = re.search(
            r"contenido correcto es:\s*\*\*Imagen\s+(\d+)\s+[—–-]\s+([^*]+?):\*\*\s*(.*)$",
            linea,
        )
        if not m:
            continue
        numero = int(m.group(1))
        descripcion = limpiar(m.group(3))
        descripcion = re.sub(r"\s+Se ignora el texto residual.*$", "", descripcion).strip()
        resultados[numero] = {
            "imagen": numero,
            "formato": formato_canonico(m.group(2)),
            "descripcion": descripcion,
            "vista": not descripcion.lower().startswith("no pude ver"),
        }

    ordenados = []
    for numero in range(1, 5):
        item = resultados.get(numero)
        if not item:
            item = {
                "imagen": numero,
                "formato": next(i["formato"] for i in IMAGENES if i["numero"] == numero),
                "descripcion": "No registrado en la bitácora.",
                "vista": False,
            }
        ordenados.append(item)

    vistas = sum(1 for item in ordenados if item["vista"])
    return {
        "id": f"exp-{indice:02d}",
        "slug": f"{slug(identidad['nombre'])}-{indice:02d}",
        "fechaInicio": fecha,
        "timestamp": timestamp,
        "modelo": identidad,
        "exito": exito,
        "imagenesVistas": vistas,
        "totalImagenes": len(IMAGENES),
        "resultado": ordenados,
    }


def main() -> None:
    texto = BITACORA.read_text(encoding="utf-8")
    bloques = re.split(r"(?=^##\s+Experimento\b)", texto, flags=re.M)
    entradas = []
    for bloque in bloques:
        if not re.match(r"^##\s+Experimento\b", bloque):
            continue
        entradas.append(parsear_entrada(bloque, len(entradas) + 1))

    entradas.sort(key=lambda item: (item["timestamp"] or "", item["id"]))
    for indice, entrada in enumerate(entradas, start=1):
        entrada["id"] = f"exp-{indice:02d}"

    data = {
        "meta": {
            "titulo": "Pruebas de visión en modelos",
            "fuente": "bitacora.md",
            "zonaHoraria": "America/Mexico_City",
            "contexto": "Zed + OpenCode. Algunos modelos llegan desde Command Code vía API a OpenCode.",
            "imagenes": IMAGENES,
        },
        "experimentos": entradas,
    }

    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Generado {SALIDA.relative_to(ROOT)} con {len(entradas)} experimentos:")
    for entrada in entradas:
        modelo = entrada["modelo"]["nombre"]
        print(f"  - {entrada['fechaInicio'][:19]} | {entrada['exito']:<15} | {entrada['imagenesVistas']}/4 | {modelo}")


if __name__ == "__main__":
    main()
