from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

DATA_PATH = os.path.join(os.path.dirname(__file__), 'data', 'universities.json')

def load_universities():
    with open(DATA_PATH, 'r') as f:
        return json.load(f)

def score_university(uni, gre, toefl, ielts, exam_type, field, state, max_tuition):
    """
    Returns a match score and eligibility category:
    - 'reach'    : student is slightly below avg but above min
    - 'match'    : student is around the average
    - 'safe'     : student is well above requirements
    - 'ineligible': student does not meet minimums

    Note: gre is the COMBINED score (260-340 scale).
    uni['gre_avg'] and uni['gre_min'] are per-section (130-170 scale).
    We convert combined -> per-section by dividing by 2.
    """
    # Convert combined GRE to per-section for comparison
    gre_per_section = round(gre / 2, 1) if gre is not None else None

    # --- Language exam eligibility ---
    if exam_type == 'toefl':
        if toefl is not None and toefl < uni['toefl_min']:
            return None, 'ineligible'
    elif exam_type == 'ielts':
        if ielts is not None and ielts < uni['ielts_min']:
            return None, 'ineligible'

    # --- GRE eligibility ---
    if gre_per_section is not None and gre_per_section < uni['gre_min']:
        return None, 'ineligible'

    # --- Field filter ---
    if field and field != 'Any':
        if not any(field.lower() in f.lower() for f in uni['fields']):
            return None, 'no_match'

    # --- State filter ---
    if state and state != 'Any':
        if uni['state'] != state:
            return None, 'no_match'

    # --- Tuition filter ---
    if max_tuition and max_tuition > 0:
        if uni['tuition_annual'] > max_tuition:
            return None, 'no_match'

    # --- Compute score ---
    score = 0

    # GRE component (0-40 points)
    if gre_per_section is not None:
        gre_diff = gre_per_section - uni['gre_avg']
        if gre_diff >= 5:
            score += 40
        elif gre_diff >= 0:
            score += 30
        elif gre_diff >= -5:
            score += 20
        else:
            score += 10
    else:
        score += 20  # neutral if not provided

    # Language exam component (0-30 points)
    if exam_type == 'toefl' and toefl is not None:
        lang_diff = toefl - uni['toefl_min']
        score += min(30, max(0, lang_diff * 2 + 20))
    elif exam_type == 'ielts' and ielts is not None:
        lang_diff = (ielts - uni['ielts_min']) * 10
        score += min(30, max(0, lang_diff * 2 + 20))
    else:
        score += 20

    # Ranking component (0-20 points) — inverse of ranking
    score += max(0, 20 - uni['ranking'] // 2)

    # Acceptance rate component (0-10 points)
    score += min(10, uni['acceptance_rate'] // 5)

    # --- Determine bucket ---
    if gre_per_section is not None:
        gre_diff = gre_per_section - uni['gre_avg']
        if gre_diff >= 3:
            bucket = 'safe'
        elif gre_diff >= -3:
            bucket = 'match'
        else:
            bucket = 'reach'
    else:
        bucket = 'match'

    return score, bucket


@app.route('/')
def index():
    unis = load_universities()
    all_fields = sorted(set(f for u in unis for f in u['fields']))
    all_states = sorted(set(u['state'] for u in unis))
    return render_template('index.html', fields=all_fields, states=all_states)


@app.route('/recommend', methods=['POST'])
def recommend():
    data = request.get_json()

    gre = int(data['gre']) if data.get('gre') else None
    toefl = int(data['toefl']) if data.get('toefl') else None
    ielts = float(data['ielts']) if data.get('ielts') else None
    exam_type = data.get('exam_type', 'toefl')
    field = data.get('field', 'Any')
    state = data.get('state', 'Any')
    max_tuition = int(data['max_tuition']) if data.get('max_tuition') else 0
    sort_by = data.get('sort_by', 'score')

    unis = load_universities()
    results = {'reach': [], 'match': [], 'safe': []}

    for uni in unis:
        score, bucket = score_university(uni, gre, toefl, ielts, exam_type, field, state, max_tuition)
        if score is None:
            continue
        uni_data = dict(uni)
        uni_data['score'] = score
        uni_data['bucket'] = bucket
        results[bucket].append(uni_data)

    # Sort each bucket
    for bucket in results:
        if sort_by == 'ranking':
            results[bucket].sort(key=lambda x: x['ranking'])
        elif sort_by == 'tuition':
            results[bucket].sort(key=lambda x: x['tuition_annual'])
        else:
            results[bucket].sort(key=lambda x: -x['score'])

    total = sum(len(v) for v in results.values())
    return jsonify({'results': results, 'total': total})


@app.route('/universities')
def universities():
    unis = load_universities()
    return jsonify(unis)


if __name__ == '__main__':
    app.run(debug=True, port=5000)
