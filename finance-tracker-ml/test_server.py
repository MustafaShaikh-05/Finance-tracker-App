print("Helll")
from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "Server is running!"

if __name__ == "__main__":
    print("Starting server on port 5000...")
    app.run(port=5000, debug=True)