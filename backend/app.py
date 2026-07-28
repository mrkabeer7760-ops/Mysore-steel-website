from flask import Flask, jsonify
from flask_cors import CORS
from routes.api import api
import os

app = Flask(__name__)
# Enable CORS for all domains on all routes
CORS(app)

# Register the API blueprint with the /api prefix
app.register_blueprint(api, url_prefix='/api')

@app.route('/')
def index():
    return jsonify({
        "status": "online",
        "service": "Mysore Steel Backend API",
        "endpoints": {
            "contact": "POST /api/contact",
            "quote": "POST /api/quote",
            "pickup": "POST /api/pickup"
        }
    })

if __name__ == '__main__':
    # Ensure data directory exists
    os.makedirs(os.path.join(os.path.dirname(__file__), 'data'), exist_ok=True)
    
    # Run the server on port 5000
    print("Starting Mysore Steel Backend API on http://localhost:5000")
    app.run(debug=True, port=5000)
