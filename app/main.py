from flask import Flask
from app.vehicles import vehicles_bp
from app.config import PORT


def create_app():
    app = Flask(__name__)
    app.register_blueprint(vehicles_bp)
    return app


if __name__ == "__main__":
    app = create_app()
    app.run(port=PORT, debug=False)
