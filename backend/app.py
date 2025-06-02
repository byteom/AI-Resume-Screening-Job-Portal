from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import jwt
import datetime
import os
import google.generativeai as genai
from functools import wraps
import PyPDF2
import bcrypt
from pymongo import MongoClient
from bson import ObjectId
from config import config
import re

app = Flask(__name__)

# Load configuration
config_name = os.environ.get('FLASK_ENV', 'development')
app.config.from_object(config[config_name])

CORS(app, origins=app.config['CORS_ORIGINS'])

# MongoDB Configuration
client = MongoClient(app.config['MONGODB_URI'])
db = client.get_database()

# Collections
users_collection = db.users
jobs_collection = db.jobs
applications_collection = db.applications

# Configure Gemini AI
genai.configure(api_key=app.config['GEMINI_API_KEY'])
model = genai.GenerativeModel('gemini-2.5-flash-lite')

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Helper functions for MongoDB
def hash_password(password):
    """Hash password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

def check_password(password, hashed):
    """Check password against hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed)

def serialize_doc(doc):
    """Convert MongoDB document to JSON serializable format"""
    if doc is None:
        return None
    doc['_id'] = str(doc['_id'])
    return doc

def serialize_docs(docs):
    """Convert list of MongoDB documents to JSON serializable format"""
    return [serialize_doc(doc) for doc in docs]

# JWT Token decorator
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
            current_user = users_collection.find_one({'_id': ObjectId(data['user_id'])})
            if not current_user:
                return jsonify({'message': 'User not found'}), 401
        except Exception as e:
            return jsonify({'message': 'Token is invalid'}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated

# Helper function to extract text from PDF
def extract_text_from_pdf(file_path):
    try:
        with open(file_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            text = ""
            for page in pdf_reader.pages:
                text += page.extract_text()
        return text
    except Exception as e:
        return f"Error reading PDF: {str(e)}"

# AI Resume Analysis Function
def analyze_resume_with_ai(resume_text, job_description, job_requirements):
    try:
        prompt = f"""
        Analyze the following resume against the job description and requirements:
        
        RESUME:
        {resume_text}
        
        JOB DESCRIPTION:
        {job_description}
        
        JOB REQUIREMENTS:
        {job_requirements}
        
        Please provide a detailed analysis with:
        1. A compatibility score from 0-100 (60+ means good match, below 60 needs improvement)
        2. Key strengths that match the job requirements
        3. Areas where the candidate is lacking or could improve
        4. Specific suggestions for resume improvement
        5. Overall assessment
        
        Scoring Guidelines:
        - 80-100: Excellent match, highly qualified
        - 60-79: Good match, meets most requirements
        - 40-59: Partial match, needs improvement
        - 0-39: Poor match, significant gaps
        
        Be thorough and constructive in your feedback. Focus on specific skills, experience, and qualifications mentioned in the job requirements.
        """
        
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"AI Analysis Error: {str(e)}"

# Routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Check if user already exists
    if users_collection.find_one({'email': data['email']}):
        return jsonify({'message': 'Email already exists'}), 400
    
    # Hash password
    hashed_password = hash_password(data['password'])
    
    # Create new user document
    new_user = {
        'email': data['email'],
        'password': hashed_password,
        'user_type': data['user_type'],
        'name': data['name'],
        'created_at': datetime.datetime.utcnow()
    }
    
    # Insert user into database
    result = users_collection.insert_one(new_user)
    
    return jsonify({'message': 'User registered successfully'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = users_collection.find_one({'email': data['email']})
    
    if user and check_password(data['password'], user['password']):
        token = jwt.encode({
            'user_id': str(user['_id']),
            'user_type': user['user_type'],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'])
        
        return jsonify({
            'token': token,
            'user_type': user['user_type'],
            'name': user['name'],
            'user_id': str(user['_id'])
        })
    
    return jsonify({'message': 'Invalid credentials'}), 401

@app.route('/api/jobs', methods=['GET'])
def get_jobs():
    jobs = list(jobs_collection.find())
    jobs_list = []
    
    for job in jobs:
        recruiter = users_collection.find_one({'_id': ObjectId(job['recruiter_id'])})
        jobs_list.append({
            'id': str(job['_id']),
            'title': job['title'],
            'description': job['description'],
            'requirements': job['requirements'],
            'company': job['company'],
            'location': job['location'],
            'salary': job.get('salary', ''),
            'recruiter_name': recruiter['name'] if recruiter else 'Unknown',
            'created_at': job['created_at'].isoformat()
        })
    
    return jsonify(jobs_list)

@app.route('/api/jobs', methods=['POST'])
@token_required
def create_job(current_user):
    if current_user['user_type'] != 'recruiter':
        return jsonify({'message': 'Only recruiters can post jobs'}), 403
    
    data = request.get_json()
    
    new_job = {
        'title': data['title'],
        'description': data['description'],
        'requirements': data['requirements'],
        'company': data['company'],
        'location': data['location'],
        'salary': data.get('salary', ''),
        'recruiter_id': str(current_user['_id']),
        'created_at': datetime.datetime.utcnow()
    }
    
    result = jobs_collection.insert_one(new_job)
    
    return jsonify({'message': 'Job posted successfully', 'job_id': str(result.inserted_id)}), 201

@app.route('/api/apply', methods=['POST'])
@token_required
def apply_for_job(current_user):
    if current_user['user_type'] != 'student':
        return jsonify({'message': 'Only students can apply for jobs'}), 403
    
    if 'resume' not in request.files:
        return jsonify({'message': 'No resume file uploaded'}), 400
    
    file = request.files['resume']
    job_id = request.form.get('job_id')
    
    if file.filename == '':
        return jsonify({'message': 'No file selected'}), 400
    
    if not job_id:
        return jsonify({'message': 'Job ID is required'}), 400
    
    job = jobs_collection.find_one({'_id': ObjectId(job_id)})
    if not job:
        return jsonify({'message': 'Job not found'}), 404
    
    # Check if already applied
    existing_application = applications_collection.find_one({
        'job_id': job_id,
        'student_id': str(current_user['_id'])
    })
    
    if existing_application:
        return jsonify({'message': 'You have already applied for this job'}), 400
    
    # Save the uploaded file
    filename = secure_filename(f"{str(current_user['_id'])}_{job_id}_{file.filename}")
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(file_path)
    
    # Extract text from resume
    resume_text = extract_text_from_pdf(file_path)
    
    # Analyze resume with AI
    ai_analysis = analyze_resume_with_ai(resume_text, job['description'], job['requirements'])
    
    # Parse AI response (simplified - in production, you'd want better parsing)
    ai_score = 0
    ai_feedback = ai_analysis
    
    try:
        # Try to extract score from AI response
        if "score" in ai_analysis.lower():
            score_match = re.search(r'score["\s:]*(\d+)', ai_analysis.lower())
            if score_match:
                ai_score = int(score_match.group(1))
    except:
        ai_score = 50  # Default score if parsing fails
    
    # Determine recommendation based on score
    if ai_score >= 60:
        recommendation = 'Apply'
        message = 'Application submitted successfully'
        can_apply = True
        
        # Create application document only if score is >= 60
        new_application = {
            'job_id': job_id,
            'student_id': str(current_user['_id']),
            'resume_path': file_path,
            'ai_score': ai_score,
            'ai_feedback': ai_feedback,
            'status': 'pending',
            'applied_at': datetime.datetime.utcnow()
        }
        
        result = applications_collection.insert_one(new_application)
        application_id = str(result.inserted_id)
    else:
        recommendation = 'Update Resume'
        message = 'Resume needs improvement. Please update your resume and try again after some time.'
        can_apply = False
        application_id = None
    
    return jsonify({
        'message': message,
        'ai_score': ai_score,
        'ai_feedback': ai_feedback,
        'recommendation': recommendation,
        'can_apply': can_apply,
        'application_id': application_id
    })

@app.route('/api/applications', methods=['GET'])
@token_required
def get_applications(current_user):
    if current_user['user_type'] == 'student':
        applications = list(applications_collection.find({'student_id': str(current_user['_id'])}))
    else:
        # Recruiter sees applications for their jobs
        recruiter_jobs = list(jobs_collection.find({'recruiter_id': str(current_user['_id'])}))
        job_ids = [str(job['_id']) for job in recruiter_jobs]
        applications = list(applications_collection.find({'job_id': {'$in': job_ids}}))
    
    applications_list = []
    for app in applications:
        job = jobs_collection.find_one({'_id': ObjectId(app['job_id'])})
        student = users_collection.find_one({'_id': ObjectId(app['student_id'])})
        
        applications_list.append({
            'id': str(app['_id']),
            'job_title': job['title'] if job else 'Unknown Job',
            'company': job['company'] if job else 'Unknown Company',
            'student_name': student['name'] if student else 'Unknown Student',
            'ai_score': app['ai_score'],
            'ai_feedback': app['ai_feedback'],
            'status': app['status'],
            'applied_at': app['applied_at'].isoformat()
        })
    
    return jsonify(applications_list)

@app.route('/api/applications/<app_id>/status', methods=['PUT'])
@token_required
def update_application_status(current_user, app_id):
    if current_user['user_type'] != 'recruiter':
        return jsonify({'message': 'Only recruiters can update application status'}), 403
    
    application = applications_collection.find_one({'_id': ObjectId(app_id)})
    if not application:
        return jsonify({'message': 'Application not found'}), 404
    
    job = jobs_collection.find_one({'_id': ObjectId(application['job_id'])})
    if not job or job['recruiter_id'] != str(current_user['_id']):
        return jsonify({'message': 'Unauthorized'}), 403
    
    data = request.get_json()
    applications_collection.update_one(
        {'_id': ObjectId(app_id)},
        {'$set': {'status': data['status']}}
    )
    
    return jsonify({'message': 'Application status updated successfully'})

@app.route('/api/recruiter/stats', methods=['GET'])
@token_required
def get_recruiter_stats(current_user):
    """Get recruiter dashboard statistics"""
    if current_user['user_type'] != 'recruiter':
        return jsonify({'message': 'Only recruiters can access this endpoint'}), 403
    
    recruiter_id = str(current_user['_id'])
    
    # Get all jobs posted by this recruiter
    jobs = list(jobs_collection.find({'recruiter_id': recruiter_id}))
    job_ids = [str(job['_id']) for job in jobs]
    
    # Get all applications for recruiter's jobs
    applications = list(applications_collection.find({'job_id': {'$in': job_ids}}))
    
    # Calculate statistics
    total_jobs = len(jobs)
    total_applications = len(applications)
    
    # Applications by status
    pending_applications = len([app for app in applications if app['status'] == 'pending'])
    accepted_applications = len([app for app in applications if app['status'] == 'accepted'])
    rejected_applications = len([app for app in applications if app['status'] == 'rejected'])
    
    # Average AI score
    scores = [app['ai_score'] for app in applications if app.get('ai_score')]
    avg_score = sum(scores) / len(scores) if scores else 0
    
    # Jobs with application counts
    jobs_with_stats = []
    for job in jobs:
        job_applications = [app for app in applications if app['job_id'] == str(job['_id'])]
        jobs_with_stats.append({
            'id': str(job['_id']),
            'title': job['title'],
            'company': job['company'],
            'location': job['location'],
            'created_at': job['created_at'].isoformat(),
            'application_count': len(job_applications),
            'pending_count': len([app for app in job_applications if app['status'] == 'pending']),
            'accepted_count': len([app for app in job_applications if app['status'] == 'accepted']),
            'rejected_count': len([app for app in job_applications if app['status'] == 'rejected'])
        })
    
    return jsonify({
        'total_jobs': total_jobs,
        'total_applications': total_applications,
        'pending_applications': pending_applications,
        'accepted_applications': accepted_applications,
        'rejected_applications': rejected_applications,
        'average_ai_score': round(avg_score, 1),
        'jobs': jobs_with_stats
    })

@app.route('/api/jobs/<job_id>/applications', methods=['GET'])
@token_required
def get_job_applications(current_user, job_id):
    """Get all applications for a specific job"""
    if current_user['user_type'] != 'recruiter':
        return jsonify({'message': 'Only recruiters can access this endpoint'}), 403
    
    # Verify the job belongs to this recruiter
    job = jobs_collection.find_one({'_id': ObjectId(job_id)})
    if not job or job['recruiter_id'] != str(current_user['_id']):
        return jsonify({'message': 'Job not found or unauthorized'}), 404
    
    # Get all applications for this job
    applications = list(applications_collection.find({'job_id': job_id}))
    
    applications_list = []
    for app in applications:
        student = users_collection.find_one({'_id': ObjectId(app['student_id'])})
        
        applications_list.append({
            'id': str(app['_id']),
            'student_id': str(app['student_id']),
            'student_name': student['name'] if student else 'Unknown Student',
            'student_email': student['email'] if student else 'Unknown Email',
            'ai_score': app['ai_score'],
            'ai_feedback': app['ai_feedback'],
            'status': app['status'],
            'applied_at': app['applied_at'].isoformat(),
            'resume_path': app['resume_path']
        })
    
    # Sort by AI score (highest first)
    applications_list.sort(key=lambda x: x['ai_score'], reverse=True)
    
    return jsonify({
        'job': {
            'id': str(job['_id']),
            'title': job['title'],
            'company': job['company'],
            'location': job['location'],
            'description': job['description'],
            'requirements': job['requirements']
        },
        'applications': applications_list,
        'total_applications': len(applications_list)
    })

@app.route('/api/config', methods=['GET'])
def get_config():
    """Get application configuration"""
    return jsonify({
        'min_score_threshold': 60,
        'score_ranges': {
            'excellent': '80-100',
            'good': '60-79', 
            'needs_improvement': '40-59',
            'poor': '0-39'
        }
    })

if __name__ == '__main__':
    app.run(debug=True)