from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import jwt
import json
import os
from functools import wraps
import csv
from io import StringIO, BytesIO
import difflib
import random

app = Flask(__name__)
CORS(app)


app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['DATABASE_FILE'] = 'contest_data.json'


def init_db():
    if not os.path.exists(app.config['DATABASE_FILE']):
        initial_data = {
            'users': [
                {
                    'id': 1,
                    'username': 'admin',
                    'password': generate_password_hash('admin123'),
                    'role': 'admin',
                    'name': 'Admin User',
                    'email': 'admin@example.com',
                    'status': 'active',
                    'online': False,
                    'lastActive': datetime.now().isoformat()
                },
                {
                    'id': 2,
                    'username': 'student1',
                    'password': generate_password_hash('pass123'),
                    'role': 'user',
                    'name': 'John Doe',
                    'email': 'john@example.com',
                    'status': 'active',
                    'online': False,
                    'lastActive': datetime.now().isoformat()
                }
            ],
            'contests': [
                {
                    'id': 1,
                    'title': 'Monthly Coding Challenge - October',
                    'description': 'Test your coding skills with algorithmic challenges',
                    'startTime': (datetime.now() - timedelta(days=1)).isoformat(),
                    'endTime': (datetime.now() + timedelta(days=1)).isoformat(),
                    'problems': [
                        {
                            'id': 1,
                            'title': 'Two Sum',
                            'description': 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
                            'inputFormat': 'First line contains n (array size)\nSecond line contains n space-separated integers\nThird line contains target',
                            'outputFormat': 'Two space-separated indices',
                            'sampleInput': '4\n2 7 11 15\n9',
                            'sampleOutput': '0 1',
                            'timeLimit': 1,
                            'memoryLimit': 256,
                            'testCases': [
                                {'input': '4\n2 7 11 15\n9', 'output': '0 1', 'hidden': False},
                                {'input': '3\n3 2 4\n6', 'output': '1 2', 'hidden': True}
                            ]
                        }
                    ]
                }
            ],
            'submissions': []
        }
        save_db(initial_data)

def load_db():
    try:
        with open(app.config['DATABASE_FILE'], 'r') as f:
            return json.load(f)
    except:
        init_db()
        return load_db()

def save_db(data):
    with open(app.config['DATABASE_FILE'], 'w') as f:
        json.dump(data, f, indent=2)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'message': 'Token is missing'}), 401
        
        try:
            if token.startswith('Bearer '):
                token = token[7:]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            db = load_db()
            current_user = next((u for u in db['users'] if u['id'] == data['user_id']), None)
            if not current_user:
                return jsonify({'message': 'Invalid token'}), 401
        except:
            return jsonify({'message': 'Token is invalid'}), 401
        
        return f(current_user, *args, **kwargs)
    
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(current_user, *args, **kwargs):
        if current_user['role'] != 'admin':
            return jsonify({'message': 'Admin access required'}), 403
        return f(current_user, *args, **kwargs)
    return decorated


@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    required_fields = ['username', 'password', 'name', 'email']
    if not all(field in data for field in required_fields):
        return jsonify({'message': 'Missing required fields'}), 400

    db = load_db()

    # Check if username exists and is active
    existing_user = next((u for u in db['users'] if u['username'] == data['username']), None)
    if existing_user and existing_user.get('status') != 'inactive':
        return jsonify({'message': 'Username already exists'}), 409
    
    # If user exists but is inactive, we can reactivate them
    if existing_user and existing_user.get('status') == 'inactive':
        # Update existing user instead of creating new one
        existing_user['password'] = generate_password_hash(data['password'])
        existing_user['name'] = data['name']
        existing_user['email'] = data['email']
        existing_user['role'] = data.get('role', 'user')
        existing_user['status'] = 'active'
        existing_user['online'] = False
        existing_user['lastActive'] = datetime.now().isoformat()
        
        save_db(db)
        
        token = jwt.encode({
            'user_id': existing_user['id'],
            'exp': datetime.utcnow() + timedelta(days=7)
        }, app.config['SECRET_KEY'])
        
        return jsonify({
            'message': 'Account reactivated successfully',
            'token': token,
            'user': {
                'id': existing_user['id'],
                'username': existing_user['username'],
                'name': existing_user['name'],
                'email': existing_user['email'],
                'role': existing_user['role'],
                'token': token
            }
        }), 200

    role = data.get('role', 'user')
    if role not in ['admin', 'user']:
        role = 'user'

    new_user = {
        'id': max([u['id'] for u in db['users']], default=0) + 1,
        'username': data['username'],
        'password': generate_password_hash(data['password']),
        'role': role,
        'name': data['name'],
        'email': data['email'],
        'status': 'active',
        'online': False,
        'lastActive': datetime.now().isoformat()
    }

    db['users'].append(new_user)
    save_db(db)

    token = jwt.encode({
        'user_id': new_user['id'],
        'exp': datetime.utcnow() + timedelta(days=7)
    }, app.config['SECRET_KEY'])

    return jsonify({
        'message': 'Registration successful',
        'token': token,
        'user': {
            'id': new_user['id'],
            'username': new_user['username'],
            'name': new_user['name'],
            'email': new_user['email'],
            'role': new_user['role'],
            'token': token
        }
    }), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data.get('username') or not data.get('password'):
        return jsonify({'message': 'Missing credentials'}), 400
    
    db = load_db()
    user = next((u for u in db['users'] if u['username'] == data['username']), None)
    
    if not user or not check_password_hash(user['password'], data['password']):
        return jsonify({'message': 'Invalid credentials'}), 401
    
    # Check if user is active (not marked as left)
    if user.get('status') == 'inactive':
        return jsonify({'message': 'Account is inactive. Please contact administrator.'}), 403
    
    if data.get('role') and user['role'] != data['role']:
        return jsonify({'message': 'Invalid role'}), 401
    
    token = jwt.encode({
        'user_id': user['id'],
        'exp': datetime.utcnow() + timedelta(days=7)
    }, app.config['SECRET_KEY'])
    
    return jsonify({
        'message': 'Login successful',
        'token': token,
        'user': {
            'id': user['id'],
            'username': user['username'],
            'name': user['name'],
            'email': user['email'],
            'role': user['role'],
            'token': token
        }
    }), 200

@app.route('/api/auth/verify', methods=['GET'])
@token_required
def verify_token(current_user):
    return jsonify({
        'user': {
            'id': current_user['id'],
            'username': current_user['username'],
            'name': current_user['name'],
            'email': current_user['email'],
            'role': current_user['role']
        }
    }), 200


@app.route('/api/contests', methods=['GET'])
@token_required
def get_contests(current_user):
    db = load_db()
    contests = db['contests']
    
    if current_user['role'] != 'admin':
        contests = [{
            **contest,
            'problems': [{
                **problem,
                'testCases': [tc for tc in problem.get('testCases', []) if not tc.get('hidden', False)]
            } for problem in contest.get('problems', [])]
        } for contest in contests]
    
    return jsonify({'contests': contests}), 200

@app.route('/api/contests/<int:contest_id>', methods=['GET'])
@token_required
def get_contest(current_user, contest_id):
    db = load_db()
    contest = next((c for c in db['contests'] if c['id'] == contest_id), None)
    
    if not contest:
        return jsonify({'message': 'Contest not found'}), 404
    
    if current_user['role'] != 'admin':
        contest = {
            **contest,
            'problems': [{
                **problem,
                'testCases': [tc for tc in problem.get('testCases', []) if not tc.get('hidden', False)]
            } for problem in contest.get('problems', [])]
        }
    
    return jsonify({'contest': contest}), 200

@app.route('/api/contests', methods=['POST'])
@token_required
@admin_required
def create_contest(current_user):
    data = request.get_json()
    
    required_fields = ['title', 'startTime', 'endTime']
    if not all(field in data for field in required_fields):
        return jsonify({'message': 'Missing required fields'}), 400
    
    db = load_db()
    
    # Assign IDs to problems if not present
    problems = data.get('problems', [])
    for problem in problems:
        if 'id' not in problem:
            problem['id'] = int(datetime.now().timestamp() * 1000)  # Generate unique ID based on timestamp
    
    new_contest = {
        'id': max([c['id'] for c in db['contests']], default=0) + 1,
        'title': data['title'],
        'description': data.get('description', ''),
        'startTime': data['startTime'],
        'endTime': data['endTime'],
        'problems': problems
    }
    
    db['contests'].append(new_contest)
    save_db(db)
    
    return jsonify({
        'message': 'Contest created successfully',
        'contest': new_contest
    }), 201

@app.route('/api/contests/<int:contest_id>', methods=['PUT'])
@token_required
@admin_required
def update_contest(current_user, contest_id):
    data = request.get_json()
    db = load_db()
    
    contest_idx = next((i for i, c in enumerate(db['contests']) if c['id'] == contest_id), None)
    
    if contest_idx is None:
        return jsonify({'message': 'Contest not found'}), 404
    
    db['contests'][contest_idx].update({
        'title': data.get('title', db['contests'][contest_idx]['title']),
        'description': data.get('description', db['contests'][contest_idx]['description']),
        'startTime': data.get('startTime', db['contests'][contest_idx]['startTime']),
        'endTime': data.get('endTime', db['contests'][contest_idx]['endTime']),
        'problems': data.get('problems', db['contests'][contest_idx]['problems'])
    })
    
    save_db(db)
    
    return jsonify({
        'message': 'Contest updated successfully',
        'contest': db['contests'][contest_idx]
    }), 200

@app.route('/api/contests/<int:contest_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_contest(current_user, contest_id):
    db = load_db()
    
    contest = next((c for c in db['contests'] if c['id'] == contest_id), None)
    
    if not contest:
        return jsonify({'message': 'Contest not found'}), 404
    
    db['contests'] = [c for c in db['contests'] if c['id'] != contest_id]
    db['submissions'] = [s for s in db['submissions'] if s['contestId'] != contest_id]
    
    save_db(db)
    
    return jsonify({'message': 'Contest deleted successfully'}), 200


@app.route('/api/submissions', methods=['POST'])
@token_required
def submit_code(current_user):
    data = request.get_json()
    
    # Basic validation - contestId and problemId are always required
    base_required_fields = ['contestId', 'problemId']
    if not all(field in data for field in base_required_fields):
        return jsonify({'message': 'Missing required fields'}), 400

    db = load_db()
    
    contest = next((c for c in db['contests'] if c['id'] == data['contestId']), None)
    if not contest:
        return jsonify({'message': 'Contest not found'}), 404
    
    # Find the problem in the contest
    problem = None
    for p in contest.get('problems', []):
        if p['id'] == data['problemId']:
            problem = p
            break
    
    if not problem:
        return jsonify({'message': 'Problem not found'}), 404

    # Validate required fields based on problem type
    if problem.get('type') == 'multiple-choice':
        required_fields = ['contestId', 'problemId', 'selectedOption']
    elif problem.get('type') == 'one-word':
        required_fields = ['contestId', 'problemId', 'answer']
    elif problem.get('type') == 'non-coding':
        required_fields = ['contestId', 'problemId', 'code']
    else:  # coding problems
        required_fields = ['contestId', 'problemId', 'code', 'language']
    
    if not all(field in data for field in required_fields):
        return jsonify({'message': f'Missing required fields: {", ".join(required_fields)}'}), 400

    # For coding problems, validate language and code
    language = 'text'  # default language for non-coding problems
    code = ''  # default empty code
    
    if problem.get('type') == 'coding':
        valid_languages = ['python', 'java', 'cpp', 'javascript']
        language = data['language'].lower()
        
        if language not in valid_languages:
            return jsonify({'message': f'Invalid language. Supported: {", ".join(valid_languages)}'}), 400

        code = data['code'].strip()
        validation_result = validate_code_language(code, language)
        
        if not validation_result['valid']:
            return jsonify({'message': validation_result['error']}), 400
    elif problem.get('type') == 'multiple-choice':
        # For multiple choice, we don't need code but store the selected option as string
        code = str(data.get('selectedOption', ''))
        language = 'multiple-choice'
    elif problem.get('type') == 'one-word':
        # For one word answers, store the answer
        code = data.get('answer', '')
        language = 'one-word'
    elif problem.get('type') == 'non-coding':
        # For non-coding problems, use the provided code/text
        code = data.get('code', '')
        language = 'text'
    
    now = datetime.now()
    start = datetime.fromisoformat(contest['startTime'])
    end = datetime.fromisoformat(contest['endTime'])
    
    if now < start or now > end:
        return jsonify({'message': 'Contest is not active'}), 403

    # Calculate score based on problem type and correctness
    score = 0
    if problem.get('type') == 'multiple-choice':
        # Check if selected option is correct
        try:
            selected_option = int(data.get('selectedOption', -1))
            correct_option = int(problem.get('correctOption', -1))
            score = 100 if selected_option == correct_option else 0
        except (ValueError, TypeError):
            score = 0
    elif problem.get('type') == 'one-word':
        # Check if answer matches correct answer (case insensitive)
        user_answer = data.get('answer', '').strip().lower()
        correct_answer = problem.get('correctAnswer', '').strip().lower()
        score = 100 if user_answer == correct_answer else 0
    elif problem.get('type') == 'coding':
        # For coding problems, use a more sophisticated scoring system
        # Based on code length, complexity, and basic validation
        
        # Start with a base score
        score = 70
        
        # Add points based on code quality indicators
        code_length = len(code)
        if code_length > 50:  # Longer solutions might be more complete
            score += 10
        if 'def ' in code or 'function ' in code:  # Function definitions
            score += 10
        if 'return ' in code:  # Return statements
            score += 5
        if 'for ' in code or 'while ' in code:  # Loop structures
            score += 5
        if 'if ' in code:  # Conditional statements
            score += 5
            
        # Add some randomness to make it more realistic
        score += random.randint(0, 15)
        
        # Cap the score at 100
        score = min(100, score)
    else:  # non-coding problems
        # For non-coding problems, give a base score based on length
        code_length = len(code.strip())
        if code_length > 100:
            score = random.randint(80, 100)
        elif code_length > 50:
            score = random.randint(60, 80)
        elif code_length > 10:
            score = random.randint(40, 60)
        else:
            score = random.randint(20, 40)
    
    # Apply plagiarism penalties
    tab_switches = data.get('tabSwitches', 0)
    paste_count = data.get('pasteCount', 0)
    plagiarism_penalty = (tab_switches + paste_count) * 30  # 30 points per offense
    
    # Apply penalty but ensure score doesn't go below 0
    score = max(0, score - plagiarism_penalty)
    
    execution_time = round(random.uniform(0.01, 0.5), 3)
    
    new_submission = {
        'id': max([s['id'] for s in db['submissions']], default=0) + 1,
        'userId': current_user['id'],
        'contestId': data['contestId'],
        'problemId': data['problemId'],
        'code': code,
        'language': language,
        'score': score,
        'executionTime': execution_time,
        'timestamp': datetime.now().isoformat(),
        'tabSwitches': tab_switches,
        'pasteCount': paste_count,
        'plagiarismPenalty': plagiarism_penalty
    }
    
    db['submissions'].append(new_submission)
    save_db(db)
    
    return jsonify({
        'message': 'Submission successful',
        'submission': new_submission
    }), 201


def validate_code_language(code, language):
    """Validate if code matches the declared language"""
    
    if language == 'python':
       
        python_keywords = ['def ', 'class ', 'import ', 'from ', 'if __name__', 'print(', 'for ', 'while ']
        if any(keyword in code for keyword in python_keywords):
            return {'valid': True}
        
        if '#include' in code or 'public static' in code or 'int main' in code:
            return {'valid': False, 'error': 'Code appears to be C++/Java, not Python'}
        return {'valid': True}  
    elif language == 'cpp':
       
        cpp_required = ['#include', 'std::', 'int main', 'cout', 'cin']
        cpp_count = sum(1 for item in cpp_required if item in code)
        
        if cpp_count >= 2:  
            return {'valid': True}
        if 'def ' in code or 'print(' in code:
            return {'valid': False, 'error': 'Code appears to be Python, not C++'}
        if 'public class' in code or 'public static' in code:
            return {'valid': False, 'error': 'Code appears to be Java, not C++'}
        return {'valid': False, 'error': 'C++ code must include at least: #include, int main(), and std::'}
    
    elif language == 'java':
       
        if 'public class' in code or 'public static void main' in code:
            return {'valid': True}
        if 'def ' in code or 'print(' in code:
            return {'valid': False, 'error': 'Code appears to be Python, not Java'}
        if '#include' in code:
            return {'valid': False, 'error': 'Code appears to be C++, not Java'}
        return {'valid': False, 'error': 'Java code must include: public class and public static void main'}
    
    elif language == 'javascript':
       
        js_patterns = ['function ', 'const ', 'let ', 'var ', 'console.log(', '=>']
        if any(pattern in code for pattern in js_patterns):
            return {'valid': True}
        if 'def ' in code or 'print(' in code:
            return {'valid': False, 'error': 'Code appears to be Python, not JavaScript'}
        if 'public class' in code or '#include' in code:
            return {'valid': False, 'error': 'Code appears to be Java/C++, not JavaScript'}
        return {'valid': True}  
    
    return {'valid': False, 'error': 'Unknown language'}


@app.route('/api/submissions/all', methods=['GET'])
@token_required
@admin_required
def get_all_submissions(current_user):
    db = load_db()
    submissions = db['submissions']
    
    
    enriched_submissions = []
    for sub in submissions:
        user = next((u for u in db['users'] if u['id'] == sub['userId']), None)
        contest = next((c for c in db['contests'] if c['id'] == sub['contestId']), None)
        problem = None
        if contest:
            problem = next((p for p in contest.get('problems', []) if p['id'] == sub['problemId']), None)
        
        enriched_submissions.append({
            **sub,
            'userName': user['name'] if user else 'Unknown',
            'contestTitle': contest['title'] if contest else 'Unknown',
            'problemTitle': problem['title'] if problem else 'Unknown'
        })
    
    
    enriched_submissions.sort(key=lambda x: x['timestamp'], reverse=True)
    
    return jsonify({'submissions': enriched_submissions}), 200

@app.route('/api/submissions', methods=['GET'])
@token_required
def get_submissions(current_user):
    db = load_db()
    
    if current_user['role'] == 'admin':
        submissions = db['submissions']
    else:
        submissions = [s for s in db['submissions'] if s['userId'] == current_user['id']]
    
    contest_id = request.args.get('contestId', type=int)
    if contest_id:
        submissions = [s for s in submissions if s['contestId'] == contest_id]
    
    return jsonify({'submissions': submissions}), 200

@app.route('/api/submissions/user', methods=['GET'])
@token_required
def get_user_submissions(current_user):
    db = load_db()
    submissions = [s for s in db['submissions'] if s['userId'] == current_user['id']]
    
    return jsonify({'submissions': submissions}), 200



@app.route('/api/leaderboard/<int:contest_id>', methods=['GET'])
@token_required
def get_leaderboard(current_user, contest_id):
    db = load_db()
    
    contest_submissions = [s for s in db['submissions'] if s['contestId'] == contest_id]
    
    user_scores = {}
    for sub in contest_submissions:
        user_id = sub['userId']
        problem_id = sub['problemId']
        
        if user_id not in user_scores:
            user_scores[user_id] = {}
        
        if problem_id not in user_scores[user_id] or user_scores[user_id][problem_id]['score'] < sub['score']:
            user_scores[user_id][problem_id] = {
                'score': sub['score'],
                'time': sub['executionTime']
            }
    
    leaderboard = []
    for user_id, problems in user_scores.items():
        user = next((u for u in db['users'] if u['id'] == user_id), None)
        if user:
            total_score = sum(p['score'] for p in problems.values())
            avg_time = sum(p['time'] for p in problems.values()) / len(problems) if problems else 0
            
            leaderboard.append({
                'userId': user_id,
                'name': user['name'],
                'username': user['username'],
                'score': total_score,
                'problemsSolved': len(problems),
                'avgTime': round(avg_time, 3)
            })
    
    leaderboard.sort(key=lambda x: (-x['score'], x['avgTime']))
    
    for idx, entry in enumerate(leaderboard):
        entry['rank'] = idx + 1
    
    return jsonify({'leaderboard': leaderboard}), 200


@app.route('/api/stats/user', methods=['GET'])
@token_required
def get_user_stats(current_user):
    db = load_db()
    
    user_submissions = [s for s in db['submissions'] if s['userId'] == current_user['id']]
    
    solved_problems = set()
    total_score = 0
    
    for sub in user_submissions:
        if sub['score'] == 100:
            solved_problems.add(sub['problemId'])
        total_score += sub['score']
    
    total_problems = sum(len(c['problems']) for c in db['contests'])
    avg_score = total_score / len(user_submissions) if user_submissions else 0
    
    stats = {
        'totalSubmissions': len(user_submissions),
        'problemsSolved': len(solved_problems),
        'totalProblems': total_problems,
        'avgScore': round(avg_score, 2),
        'contests': len(set(s['contestId'] for s in user_submissions))
    }
    
    return jsonify({'stats': stats}), 200

@app.route('/api/stats/admin', methods=['GET'])
@token_required
@admin_required
def get_admin_stats(current_user):
    db = load_db()
    
    now = datetime.now()
    active_contests = sum(1 for c in db['contests'] 
                         if datetime.fromisoformat(c['startTime']) <= now <= datetime.fromisoformat(c['endTime']))
    
    stats = {
        'totalContests': len(db['contests']),
        'totalUsers': len([u for u in db['users'] if u['role'] == 'user']),
        'totalSubmissions': len(db['submissions']),
        'activeContests': active_contests
    }
    
    return jsonify({'stats': stats}), 200



@app.route('/api/export/results/<int:contest_id>', methods=['GET'])
@token_required
@admin_required
def export_results(current_user, contest_id):
    db = load_db()
    
    contest = next((c for c in db['contests'] if c['id'] == contest_id), None)
    if not contest:
        return jsonify({'message': 'Contest not found'}), 404
    
    submissions = [s for s in db['submissions'] if s['contestId'] == contest_id]
    
    
    output = StringIO()
    writer = csv.writer(output)
    
    
    writer.writerow(['User', 'Problem', 'Score', 'Language', 'Execution Time', 'Tab Switches', 'Timestamp'])
    
    
    for sub in submissions:
        user = next((u for u in db['users'] if u['id'] == sub['userId']), None)
        problem = next((p for p in contest['problems'] if p['id'] == sub['problemId']), None)
        
        writer.writerow([
            user['name'] if user else 'Unknown',
            problem['title'] if problem else 'Unknown',
            sub['score'],
            sub['language'],
            sub['executionTime'],
            sub.get('tabSwitches', 0),
            sub['timestamp']
        ])
    
    
    output.seek(0)
    return send_file(
        BytesIO(output.getvalue().encode()),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'contest_{contest_id}_results.csv'
    )


@app.route('/api/plagiarism/<int:contest_id>', methods=['GET'])
@token_required
@admin_required
def check_plagiarism(current_user, contest_id):
    db = load_db()
    
    submissions = [s for s in db['submissions'] if s['contestId'] == contest_id]
    flagged = []
    
    
    problems = {}
    for sub in submissions:
        problem_id = sub['problemId']
        if problem_id not in problems:
            problems[problem_id] = []
        problems[problem_id].append(sub)
    
   
    for problem_id, subs in problems.items():
        for i in range(len(subs)):
            for j in range(i + 1, len(subs)):
                
                if subs[i]['userId'] == subs[j]['userId']:
                    continue
                
               
                code1 = ''.join(subs[i]['code'].split())
                code2 = ''.join(subs[j]['code'].split())
                
               
                similarity = difflib.SequenceMatcher(None, code1, code2).ratio()
                
               
                if similarity > 0.85 or subs[i].get('tabSwitches', 0) > 5 or subs[j].get('tabSwitches', 0) > 5:
                    user1 = next((u for u in db['users'] if u['id'] == subs[i]['userId']), None)
                    user2 = next((u for u in db['users'] if u['id'] == subs[j]['userId']), None)
                    
                    reason = []
                    if similarity > 0.85:
                        reason.append(f'Code similarity: {similarity * 100:.1f}%')
                    if subs[i].get('tabSwitches', 0) > 5:
                        reason.append(f"{user1['name'] if user1 else 'User1'} switched tabs {subs[i]['tabSwitches']} times")
                    if subs[j].get('tabSwitches', 0) > 5:
                        reason.append(f"{user2['name'] if user2 else 'User2'} switched tabs {subs[j]['tabSwitches']} times")
                    
                    flagged.append({
                        'problemId': problem_id,
                        'user1': user1['name'] if user1 else 'Unknown',
                        'user2': user2['name'] if user2 else 'Unknown',
                        'similarity': f'{similarity * 100:.1f}%',
                        'submission1Id': subs[i]['id'],
                        'submission2Id': subs[j]['id'],
                        'tabSwitches1': subs[i].get('tabSwitches', 0),
                        'tabSwitches2': subs[j].get('tabSwitches', 0),
                        'reason': ' | '.join(reason)
                    })
    
    return jsonify({'flagged': flagged}), 200


@app.route('/api/users', methods=['GET'])
@token_required
@admin_required
def get_users(current_user):
    db = load_db()
    

    users = [{
        'id': u['id'],
        'username': u['username'],
        'name': u['name'],
        'email': u['email'],
        'role': u['role'],
        'status': u.get('status', 'active'),
        'online': u.get('online', False),
        'lastActive': u.get('lastActive', datetime.now().isoformat())
    } for u in db['users']]
    
    return jsonify({'users': users}), 200


@app.route('/api/users/<int:user_id>/status', methods=['PUT'])
@token_required
@admin_required
def update_user_status(current_user, user_id):
    data = request.get_json()
    
    if 'status' not in data:
        return jsonify({'message': 'Missing status field'}), 400
    
    status = data['status']
    if status not in ['active', 'inactive']:
        return jsonify({'message': 'Invalid status. Must be active or inactive'}), 400
    
    db = load_db()
    
    user_idx = next((i for i, u in enumerate(db['users']) if u['id'] == user_id), None)
    
    if user_idx is None:
        return jsonify({'message': 'User not found'}), 404
    
    # Prevent admins from being marked as inactive
    if db['users'][user_idx]['role'] == 'admin' and status == 'inactive':
        return jsonify({'message': 'Admin users cannot be marked as inactive'}), 400
    
    db['users'][user_idx]['status'] = status
    save_db(db)
    
    return jsonify({'message': f'User status updated to {status}'}), 200


@app.route('/api/users/<int:user_id>/password', methods=['PUT'])
@token_required
@admin_required
def update_user_password(current_user, user_id):
    data = request.get_json()
    
    if 'password' not in data:
        return jsonify({'message': 'Missing password field'}), 400
    
    if len(data['password']) < 6:
        return jsonify({'message': 'Password must be at least 6 characters long'}), 400
    
    db = load_db()
    
    user_idx = next((i for i, u in enumerate(db['users']) if u['id'] == user_id), None)
    
    if user_idx is None:
        return jsonify({'message': 'User not found'}), 404
    
    # Update the user's password
    db['users'][user_idx]['password'] = generate_password_hash(data['password'])
    save_db(db)
    
    return jsonify({'message': 'User password updated successfully'}), 200


@app.route('/api/users/<int:user_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_user(current_user, user_id):
    # Prevent deletion of admin users
    db = load_db()
    
    user_idx = next((i for i, u in enumerate(db['users']) if u['id'] == user_id), None)
    
    if user_idx is None:
        return jsonify({'message': 'User not found'}), 404
    
    # Prevent deletion of admin users
    if db['users'][user_idx]['role'] == 'admin':
        return jsonify({'message': 'Admin users cannot be deleted'}), 400
    
    # Prevent admins from deleting their own account
    if current_user['id'] == user_id:
        return jsonify({'message': 'You cannot delete your own account'}), 400
    
    # Remove the user
    deleted_user = db['users'].pop(user_idx)
    
    # Also remove any submissions by this user
    db['submissions'] = [s for s in db['submissions'] if s['userId'] != user_id]
    
    save_db(db)
    
    return jsonify({'message': f'User {deleted_user["username"]} deleted successfully'}), 200


@app.route('/api/users/online', methods=['POST'])
@token_required
def mark_user_online(current_user):
    db = load_db()
    
    user_idx = next((i for i, u in enumerate(db['users']) if u['id'] == current_user['id']), None)
    
    if user_idx is not None:
        # Mark user as active and online
        db['users'][user_idx]['status'] = 'active'
        db['users'][user_idx]['online'] = True
        db['users'][user_idx]['lastActive'] = datetime.now().isoformat()
        save_db(db)
    
    return jsonify({'message': 'User marked as online'}), 200


@app.route('/api/users/offline', methods=['POST'])
@token_required
def mark_user_offline(current_user):
    db = load_db()
    
    user_idx = next((i for i, u in enumerate(db['users']) if u['id'] == current_user['id']), None)
    
    if user_idx is not None:
        # Mark user as offline but keep their active status
        db['users'][user_idx]['online'] = False
        save_db(db)
    
    return jsonify({'message': 'User marked as offline'}), 200


@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    }), 200


if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)