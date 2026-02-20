# 🎓 GradPath — US Masters University Finder

A **Flask web app** that helps international students find the best US universities for their Masters programs based on GRE, TOEFL, and IELTS scores.

Inspired by [Dronacharya](https://github.com/Harsh19012003/Dronacharya) — built for the US.

---

## 🚀 Features

- **Score-based matching** — Enter GRE (Verbal + Quant), TOEFL, or IELTS scores
- **Smart tiering** — Universities categorized as Reach, Match, or Safe
- **4 filters** — Field of Study, State, Max Tuition, University Rankings
- **30 top universities** — From MIT to CU Boulder with real cutoff data
- **Beautiful dark UI** — Editorial design, fully responsive
- **Scholarship indicators** — Quickly spot funding opportunities

---

## 📁 Project Structure

```
gradpath/
├── app.py                  # Flask application + recommendation logic
├── requirements.txt
├── data/
│   └── universities.json   # University dataset (30 schools)
├── templates/
│   └── index.html          # Main HTML template
└── static/
    ├── css/
    │   └── style.css       # Styling
    └── js/
        └── main.js         # Frontend interactivity
```

---

## 🛠️ Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/gradpath.git
cd gradpath

# 2. Create a virtual environment
python -m venv venv
source venv/bin/activate       # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the app
python app.py
```

Then open **http://localhost:5000** in your browser.

---

## 🧠 How the Matching Algorithm Works

Each university gets a **score out of 100** based on:

| Component     | Max Points | Logic |
|---------------|-----------|-------|
| GRE Score     | 40 pts    | Compared to university's average GRE |
| Language Exam | 30 pts    | How far above the minimum (TOEFL/IELTS) |
| Ranking       | 20 pts    | Inverse of national ranking |
| Acceptance    | 10 pts    | Higher acceptance rate = more accessible |

### Tier Buckets
| Tier      | GRE Condition vs Avg |
|-----------|----------------------|
| **Reach** | Your GRE ≥ 3 below avg |
| **Match** | Your GRE within ±3 of avg |
| **Safe**  | Your GRE ≥ 3 above avg |

### Eligibility Checks (hard cutoffs)
- GRE below the university's **minimum** → ineligible
- TOEFL/IELTS below the university's **minimum** → ineligible
- Tuition above your **maximum** → filtered out
- Field not offered → filtered out

---

## 📊 University Dataset

**30 universities** including:
- MIT, Stanford, CMU, UC Berkeley, Michigan, Georgia Tech
- Cornell, Columbia, UIUC, Purdue, UW Seattle, NYU, UCSD, UCLA
- Duke, JHU, UMD, Wisconsin, USC, ASU, Texas A&M, Northeastern
- ... and more

**Data points per university:**
- GRE average + minimum
- TOEFL minimum
- IELTS minimum
- Annual tuition
- Acceptance rate
- Available fields of study
- Application deadline
- Scholarship availability
- Public vs Private classification

---

## 🌐 Deployment (PythonAnywhere)

1. Upload the project to PythonAnywhere
2. Create a web app with **Flask** framework
3. Set the source directory and WSGI file
4. Install requirements: `pip install -r requirements.txt`
5. Reload the web app

---

## 🔮 Future Improvements

- [ ] Add 50+ more universities
- [ ] CGPA / GPA-based matching
- [ ] Work experience consideration
- [ ] Scrape live data from official university pages
- [ ] User accounts to save shortlists
- [ ] Compare universities side-by-side
- [ ] PDF export of your shortlist

---

## 📬 Contact

Built with ❤️ for students navigating the US Masters admission process.

> **Disclaimer:** GradPath provides guidance based on publicly available data. Actual admission decisions depend on many factors. Always verify requirements on official university websites.
