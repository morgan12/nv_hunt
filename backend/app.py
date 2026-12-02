"""
HTTP API for HuntNV hunting data visualizations.

Flask's job: read query params, filter the CSV, call a pandas helper, return JSON.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS

from .processing import (
    by_year_and_animal,
    filter_hunting_data,
    filter_options,
    hunting_table,
    load_hunting_data,
    quotas_by_animal,
    success_by_weapon,
    load_precip_data,
    precip_data,
    load_cover_data,
    cover_data,
)

app = Flask(__name__)
CORS(app)

# Load the CSV once when the server starts
DATA = load_hunting_data()
Data_precip = load_precip_data()
Data_cover = load_cover_data()


def query_filters():
    species = (request.args.get("species") or "").strip() or None
    year = (request.args.get("year") or "").strip() or None
    return species, year


def filtered_rows(ignore_year=False):
    species, year = query_filters()
    if ignore_year:
        year = None
    return filter_hunting_data(DATA, species, year)


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/api/filters")
def get_filters():
    return jsonify(filter_options(DATA))


@app.get("/api/quotas-by-animal")
def get_quotas_by_animal():
    return jsonify(quotas_by_animal(filtered_rows()))


@app.get("/api/quotas-by-animal-over-years")
def get_quotas_by_animal_over_years():
    # Keep every year on the x-axis so this stays a trend line
    return jsonify(by_year_and_animal(filtered_rows(ignore_year=True), "Quota", "sum"))


@app.get("/api/draw-rate-by-animal-over-years")
def get_draw_rate_by_animal_over_years():
    return jsonify(by_year_and_animal(filtered_rows(ignore_year=True), "Draw Rate", "mean"))


@app.get("/api/hunts")
def get_hunts():
    return jsonify(hunting_table(filtered_rows()))


@app.get("/api/success-by-weapon")
def get_success_by_weapon():
    return jsonify(success_by_weapon(filtered_rows()))

@app.get("/api/precipitation-data")
def get_precipitation_data():
    return jsonify(precip_data(Data_precip))

@app.get("/api/cover-data")
def get_cover_data():
    return jsonify(cover_data(Data_cover))

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True, use_reloader=False)
