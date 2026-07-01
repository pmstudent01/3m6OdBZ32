from flask import Blueprint, jsonify, request
from app.auth import require_api_key
from app import store

vehicles_bp = Blueprint("vehicles", __name__, url_prefix="/vehicles")


@vehicles_bp.route("", methods=["GET"])
@require_api_key
def get_all_vehicles():
    try:
        vehicles = store.get_all()
        return jsonify(vehicles), 200
    except Exception:
        return jsonify({"message": "An unexpected error occurred."}), 500


@vehicles_bp.route("", methods=["POST"])
@require_api_key
def create_vehicle():
    try:
        data = request.get_json(silent=True) or {}
        vehicle = store.create(data)
        return jsonify(vehicle), 201
    except ValueError as e:
        args = e.args
        if args[0] == "missing_vin":
            return jsonify({"message": "Request body missing required attribute: vin"}), 400
        if args[0] == "vin_duplicate":
            existing_id = args[1]
            vin = (request.get_json(silent=True) or {}).get("vin", "")
            return jsonify({"message": f"Vehicle with VIN {vin} already exists. Existing vehicle ID: {existing_id}"}), 409
        return jsonify({"message": "An unexpected error occurred."}), 500
    except Exception:
        return jsonify({"message": "An unexpected error occurred."}), 500


@vehicles_bp.route("/<int:id>", methods=["GET"])
@require_api_key
def retrieve_vehicle(id):
    try:
        vehicle = store.get_by_id(id)
        if vehicle is None:
            return jsonify({"message": f"Vehicle with id: {id} not found."}), 404
        return jsonify(vehicle), 200
    except Exception:
        return jsonify({"message": "An unexpected error occurred."}), 500


@vehicles_bp.route("/<int:id>", methods=["PATCH"])
@require_api_key
def update_vehicle(id):
    try:
        data = request.get_json(silent=True)
        vehicle = store.update(id, data)
        if vehicle is None:
            return jsonify({"message": f"Vehicle with id: {id} not found."}), 404
        return jsonify(vehicle), 200
    except ValueError as e:
        if e.args[0] == "bad_body":
            return jsonify({"message": "Bad request body."}), 400
        return jsonify({"message": "An unexpected error occurred."}), 500
    except Exception:
        return jsonify({"message": "An unexpected error occurred."}), 500


@vehicles_bp.route("/<int:id>", methods=["DELETE"])
@require_api_key
def delete_vehicle(id):
    try:
        deleted = store.delete(id)
        if not deleted:
            return jsonify({"message": f"Vehicle with id: {id} not found."}), 404
        return "", 204
    except Exception:
        return jsonify({"message": "An unexpected error occurred."}), 500
