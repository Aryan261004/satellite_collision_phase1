import os
import uuid
from flask import Flask, request, jsonify, send_from_directory
from simulations import satellite_collision_p1

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.normpath(os.path.join(BASE_DIR, "..", "frontend"))
RESULTS_DIR = os.path.join(FRONTEND_DIR, "static", "results")

os.makedirs(RESULTS_DIR, exist_ok=True)

# Set static_folder to 'static' so Flask serves /static/ from backend/static/
app = Flask(__name__, static_folder="static", static_url_path="/static")

@app.route("/run-simulation", methods=["POST"])
def run_simulation_route():
    data = request.get_json() or {}
    sim_type = data.get("sim_type", "orbit")

    filename = f"{uuid.uuid4().hex}.gif"
    output_filepath = os.path.join(RESULTS_DIR, filename)

    try:
        satellite_collision_p1.run_simulation(
            output_filepath, duration=6000, save_format="gif"
        )
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

    public_url = f"/static/results/{filename}"
    return jsonify({"status": "success", "file": public_url})

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    """Serve index.html for / and any unknown path (React/JS-style routing safe)."""
    full_path = os.path.join(FRONTEND_DIR, path)
    if path != "" and os.path.exists(full_path):
        return send_from_directory(FRONTEND_DIR, path)
    else:
        return send_from_directory(FRONTEND_DIR, "index.html")

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
