"""API Routes for Voice AI Agent Builder"""

from flask import Blueprint
from app.routes.agents import agents_bp
from app.routes.voices import voices_bp
from app.routes.business import business_bp
from app.routes.auth import auth_bp
from app.routes.data import data_bp
from app.routes.notify import notify_bp
from app.routes.knowledge_routes import knowledge_bp  # ← ADD THIS

# Create main API blueprint
api_blueprint = Blueprint('api', __name__, url_prefix='/api')

# Register sub-blueprints
api_blueprint.register_blueprint(agents_bp)
api_blueprint.register_blueprint(voices_bp)
api_blueprint.register_blueprint(business_bp)
api_blueprint.register_blueprint(auth_bp)
api_blueprint.register_blueprint(data_bp)
api_blueprint.register_blueprint(notify_bp)
api_blueprint.register_blueprint(knowledge_bp)  # ← ADD THIS

@api_blueprint.route('/')
def api_index():
    return {
        'service': 'Voice AI Assistant Builder API',
        'version': '1.0.0',
        'endpoints': {
            'agents': '/agents',
            'voices': '/voices',
            'business': '/business-types',
            'auth': '/auth',
            'data': '/data',
            'knowledge': '/knowledge'  # ← ADD THIS
        }
    }, 200