from flask import Flask, jsonify, request
from flask_cors import CORS
from config import Config
from routes.health import health_bp
from routes.detection import detection_bp
import logging

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    logging.basicConfig(level=logging.DEBUG if Config.DEBUG else logging.INFO)
    CORS(app, resources={
        r"/api/*": {
            "origins": [Config.FRONTEND_URL],
            "methods": ["GET", "POST", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True
        }
    })
    app.register_blueprint(health_bp)
    app.register_blueprint(detection_bp)
    
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Endpoint not found"}), 404
    
    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"error": "Internal server error"}), 500
    
    @app.before_request
    def log_request():
        app.logger.debug(f"{request.method} {request.path}")
    
    return app

if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=Config.PORT, debug=Config.DEBUG)