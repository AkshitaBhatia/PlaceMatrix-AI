const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const JobDrive = require('../models/JobDrive');
const Application = require('../models/Application');
const Notice = require('../models/Notice');
const { calculateJobMatchScore } = require('./aiEngine');

const seedDatabase = async () => {
  try {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log('Database already initialized with seed data.');
      return;
    }

    console.log('Seeding initial demo data into database...');

    // 1. Create Admin User
    const admin = await User.create({
      name: 'Dr. Sarah Jenkins (Head TPC)',
      email: 'admin@tpc.edu',
      password: 'admin123',
      role: 'admin',
      status: 'active'
    });

    // 2. Create Student 1 (Full Stack Focus)
    const studentUser1 = await User.create({
      name: 'Alex Rivera',
      email: 'student@college.edu',
      password: 'student123',
      role: 'student',
      status: 'active'
    });

    const studentProfile1 = await StudentProfile.create({
      user: studentUser1._id,
      rollNo: '2022CS1045',
      branch: 'Computer Science & Engineering',
      cgpa: 8.7,
      graduationYear: 2026,
      phone: '+91 9876543210',
      skills: ['JavaScript', 'Node.js', 'Express.js', 'React', 'MongoDB', 'HTML', 'CSS', 'REST APIs', 'Git'],
      targetRoles: ['Full Stack Developer', 'Backend Engineer'],
      githubUrl: 'https://github.com/alexrivera-dev',
      linkedinUrl: 'https://linkedin.com/in/alexrivera-dev',
      resumeText: 'Full Stack MERN Developer with hands-on experience in building scalable web applications. Proficient in Node.js, Express, React, MongoDB, RESTful APIs, and JWT authentication. Developed an e-commerce microservices engine with 99.9% uptime. High problem-solving capability in Data Structures & Algorithms.',
      projects: [
        {
          title: 'E-Commerce Platform with Microservices',
          description: 'Built a full-stack platform using React, Node.js, Express, MongoDB, and Stripe integration.',
          techStack: 'Node.js, Express, MongoDB, React',
          link: 'https://github.com/alexrivera-dev/ecommerce'
        },
        {
          title: 'AI Resume Analyzer Engine',
          description: 'Created a keyword extraction tool evaluating resume text against job description specs.',
          techStack: 'JavaScript, Node.js, NLP',
          link: 'https://github.com/alexrivera-dev/ai-analyzer'
        }
      ]
    });

    // 3. Create Student 2 (AI & Data Science Focus)
    const studentUser2 = await User.create({
      name: 'Priya Sharma',
      email: 'priya@college.edu',
      password: 'student123',
      role: 'student',
      status: 'active'
    });

    const studentProfile2 = await StudentProfile.create({
      user: studentUser2._id,
      rollNo: '2022DS2088',
      branch: 'Artificial Intelligence & Data Science',
      cgpa: 9.1,
      graduationYear: 2026,
      phone: '+91 9876501234',
      skills: ['Python', 'Machine Learning', 'Data Visualization', 'SQL', 'Pandas', 'NumPy', 'TensorFlow', 'Scikit-learn', 'Git'],
      targetRoles: ['Data Scientist / AI Engineer', 'Backend Engineer'],
      githubUrl: 'https://github.com/priya-ds',
      linkedinUrl: 'https://linkedin.com/in/priyasharma-ds',
      resumeText: 'Data Science & Machine Learning Specialist with a strong background in predictive modeling, deep learning architectures, and SQL analytics. Experience training neural networks with TensorFlow and Pandas data pipeline optimization.',
      projects: [
        {
          title: 'Predictive Placement Analytics Tool',
          description: 'Trained random forest models to predict student placement readiness scores.',
          techStack: 'Python, Scikit-learn, Flask, SQL',
          link: 'https://github.com/priya-ds/placement-prediction'
        }
      ]
    });

    // 4. Create Companies
    const companyUser1 = await User.create({
      name: 'Google India',
      email: 'hr@google.com',
      password: 'company123',
      role: 'company',
      status: 'active'
    });

    await CompanyProfile.create({
      user: companyUser1._id,
      companyName: 'Google India',
      industry: 'Cloud & AI Systems',
      website: 'https://careers.google.com',
      location: 'Bengaluru / Hyderabad',
      description: 'Google is a global leader in technology, artificial intelligence, cloud computing, and search engines.',
      hrName: 'David Miller',
      hrEmail: 'hr@google.com',
      isApproved: true
    });

    const companyUser2 = await User.create({
      name: 'Microsoft',
      email: 'recruiter@microsoft.com',
      password: 'company123',
      role: 'company',
      status: 'active'
    });

    await CompanyProfile.create({
      user: companyUser2._id,
      companyName: 'Microsoft',
      industry: 'Enterprise Software & Cloud',
      website: 'https://careers.microsoft.com',
      location: 'Hyderabad / Noida',
      description: 'Microsoft empowers every person and organization on the planet to achieve more with Azure, Office, and Windows.',
      hrName: 'Anita Gupta',
      hrEmail: 'recruiter@microsoft.com',
      isApproved: true
    });

    const companyUser3 = await User.create({
      name: 'TCS Digital',
      email: 'careers@tcs.com',
      password: 'company123',
      role: 'company',
      status: 'active'
    });

    await CompanyProfile.create({
      user: companyUser3._id,
      companyName: 'TCS Digital',
      industry: 'IT Services & Consulting',
      website: 'https://tcs.com',
      location: 'Pan India',
      description: 'Tata Consultancy Services is a global IT services and digital transformation leader.',
      hrName: 'Rajesh Kumar',
      hrEmail: 'careers@tcs.com',
      isApproved: true
    });

    // 5. Create Job Drives
    const drive1 = await JobDrive.create({
      company: companyUser1._id,
      companyName: 'Google India',
      title: 'Software Development Engineer - Web & Cloud (SDE I)',
      description: 'We are seeking passionate SDE-I engineers to join our Core Cloud Systems team. You will build high-throughput microservices, design scalable APIs, and work on real-time web applications.',
      requiredSkills: ['JavaScript', 'Node.js', 'React', 'MongoDB', 'System Design', 'Git', 'REST APIs'],
      eligibleBranches: ['Computer Science & Engineering', 'Information Technology', 'Artificial Intelligence & Data Science'],
      minCgpa: 8.0,
      packageLpa: 24.5,
      jobType: 'Full-Time',
      location: 'Bengaluru',
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
      driveDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      status: 'Active'
    });

    const drive2 = await JobDrive.create({
      company: companyUser2._id,
      companyName: 'Microsoft',
      title: 'AI & Data Software Engineer',
      description: 'Join the Azure AI team! Focus on building scalable data processing pipelines, implementing machine learning models into production services, and optimizing database queries.',
      requiredSkills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'Data Visualization', 'Docker'],
      eligibleBranches: ['Computer Science & Engineering', 'Artificial Intelligence & Data Science', 'Electronics & Communication'],
      minCgpa: 8.5,
      packageLpa: 22.0,
      jobType: 'Full-Time',
      location: 'Hyderabad',
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      driveDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      status: 'Active'
    });

    const drive3 = await JobDrive.create({
      company: companyUser3._id,
      companyName: 'TCS Digital',
      title: 'Full Stack & Cloud Systems Engineer',
      description: 'TCS Digital hiring drive for 2026 graduating batch. Selected candidates will work on modern web frameworks, enterprise cloud architecture, and database engineering.',
      requiredSkills: ['JavaScript', 'Node.js', 'SQL', 'HTML', 'CSS', 'Java'],
      eligibleBranches: ['All Branches'],
      minCgpa: 6.5,
      packageLpa: 7.5,
      jobType: 'Full-Time',
      location: 'Pan India',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      driveDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
      status: 'Active'
    });

    // 6. Calculate & Create Applications
    const match1 = calculateJobMatchScore(studentProfile1, drive1);
    await Application.create({
      jobDrive: drive1._id,
      student: studentUser1._id,
      status: 'Shortlisted',
      aiMatchScore: match1.overallScore,
      appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      notes: 'High skill match score (92%). Passed preliminary online assessment.'
    });

    const match2 = calculateJobMatchScore(studentProfile2, drive2);
    await Application.create({
      jobDrive: drive2._id,
      student: studentUser2._id,
      status: 'Interview Scheduled',
      aiMatchScore: match2.overallScore,
      appliedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      notes: 'Strong AI & Python background. Technical Round scheduled for next Monday.'
    });

    // 7. Create Campus Notices
    await Notice.create({
      title: 'Google SDE Placement Drive Announced for 2026 Batch',
      content: 'Google India has published its placement drive for SDE-1 roles with a package of 24.5 LPA. Minimum CGPA criterion is 8.0. Eligible students must submit application before the deadline.',
      category: 'Placement Drive',
      author: 'Training & Placement Cell (TPC)'
    });

    await Notice.create({
      title: 'Pre-Placement Resume & Skill Gap Analysis Workshop',
      content: 'The TPC cell is conducting an automated AI Skill Gap & ATS Resume review session this Friday at 3:00 PM in the Auditorium. All students are advised to update their profile skill tags.',
      category: 'General',
      author: 'Training & Placement Cell (TPC)'
    });

    console.log('Seed database initialization completed successfully!');
  } catch (err) {
    console.error('Error seeding database:', err);
  }
};

module.exports = seedDatabase;
