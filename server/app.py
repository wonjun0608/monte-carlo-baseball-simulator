from flask import Flask, jsonify
from flask_cors import CORS
import mysql.connector
import random
import math

app = Flask(__name__)
CORS(app)

# Database connection settings
db_config = {
    "host": "localhost",
    "user": "root",
    "password": "ab1123223@",  
    "database": "baseball"
} # Flask opens a connection each time an endpoint needs database access.

def get_db_connection():
    return mysql.connector.connect(**db_config)

# Fetches all players from the 'cardinals' MySQL table. Returns the data as JSON for the React frontend.
@app.route("/players", methods=["GET"])
def get_players():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM cardinals")
        rows = cursor.fetchall()

        cursor.close()
        conn.close()
        return jsonify(rows)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/simulate/<int:player_id>", methods=["GET"])
def simulate_player(player_id):
    """
    NEW VERSION:
    Returns ONE simulated season (500 PA)
    Includes:
       - season_slg
       - season_total_bases
       - pa_log (for table)
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM cardinals WHERE id = %s", (player_id,))
        player = cursor.fetchone()

        cursor.close()
        conn.close()

        if not player:
            return jsonify({"error": "Player not found"}), 404

        # Extract stats
        ab = player.get("ab", 500)  # This is not a 500-PA simulation; it uses the player’s actual AB from the real season
        h = player.get("h", 0)
        doubles = player.get("double_hits", 0)
        triples = player.get("triple_hits", 0)
        hr = player.get("hr", 0)

        # Derive singles
        singles = max(h - doubles - triples - hr, 0)

        # Probabilities
        p_single = singles / ab
        p_double = doubles / ab
        p_triple = triples / ab
        p_hr = hr / ab
        p_out = max(1.0 - (p_single + p_double + p_triple + p_hr), 0)

        # Normalize
        total_p = p_single + p_double + p_triple + p_hr + p_out
        p_single /= total_p
        p_double /= total_p
        p_triple /= total_p
        p_hr /= total_p
        p_out /= total_p

        # Simulate ONE season 
        total_bases = 0
        pa_log = []

        for i in range(ab):
            r = random.random()

            if r < p_out:
                result = "Out"
                bases = 0
            elif r < p_out + p_single:
                result = "Single"
                bases = 1
            elif r < p_out + p_single + p_double:
                result = "Double"
                bases = 2
            elif r < p_out + p_single + p_double + p_triple:
                result = "Triple"
                bases = 3
            else:
                result = "Home Run"
                bases = 4

            total_bases += bases
            pa_log.append({
                "pa": i + 1,
                "result": result,
                "bases": bases,
                "cumulative_bases": total_bases
            })

        season_slg = total_bases / ab
    # result sent to frontend as JSON
        result = {
            "season_slg": season_slg,
            "total_bases": total_bases,
            "pa_log": pa_log
        }

        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/", methods=["GET"])
def home():
    return {"message": "Flask server is running!"}


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
