
from flask import Flask, render_template

app = Flask(__name__, static_folder="Static", static_url_path="/static")


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/garden")
def garden():
    return render_template("garden.html")


@app.route("/story")
def story():
    return render_template("story.html")


@app.route("/letter")
def letter():
    return render_template("letter.html")


if __name__ == "__main__":
    app.run(debug=True, port=5000)
