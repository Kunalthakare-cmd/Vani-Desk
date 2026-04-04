"""Backend entry point"""

import os
from dotenv import load_dotenv

# Load .env FIRST — before any app imports so all modules see the env vars
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '.env'))

from app import create_app

config_name = os.getenv('FLASK_ENV', 'development')
app = create_app(config_name)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
