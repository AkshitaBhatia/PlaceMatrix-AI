/**
 * AI Engine for Placement Management System
 * Provides Job Recommendations, Skill Gap Analysis, Candidate Match Scoring, and ATS Resume Evaluation
 */

// Skill taxonomy dictionary for synonym and context matching
const SKILL_SYNONYMS = {
  'javascript': ['js', 'es6', 'ecmascript'],
  'react': ['reactjs', 'react.js', 'react native'],
  'node.js': ['nodejs', 'node', 'express', 'express.js'],
  'mongodb': ['mongo', 'nosql', 'mongoose'],
  'python': ['py', 'python3', 'django', 'flask', 'fastapi'],
  'machine learning': ['ml', 'deep learning', 'ai', 'artificial intelligence', 'tensorflow', 'pytorch', 'scikit-learn'],
  'sql': ['postgresql', 'mysql', 'sqlite', 'oracle', 'sql server'],
  'java': ['core java', 'spring', 'spring boot'],
  'cpp': ['c++', 'cpp', 'c/c++'],
  'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'devops'],
  'data structures': ['dsa', 'algorithms', 'problem solving']
};

/**
 * Standard skill requirements per domain for Skill Gap Analysis
 */
const DOMAIN_SKILL_BENCHMARKS = {
  'Full Stack Developer': ['JavaScript', 'Node.js', 'React', 'MongoDB', 'HTML', 'CSS', 'Git', 'REST APIs', 'SQL'],
  'Backend Engineer': ['Node.js', 'Python', 'Java', 'SQL', 'MongoDB', 'Redis', 'Docker', 'REST APIs', 'System Design'],
  'Frontend Engineer': ['JavaScript', 'React', 'HTML', 'CSS', 'TypeScript', 'Redux', 'Tailwind', 'Git'],
  'Data Scientist / AI Engineer': ['Python', 'Machine Learning', 'SQL', 'Pandas', 'NumPy', 'TensorFlow', 'Data Visualization', 'Statistics'],
  'DevOps & Cloud Engineer': ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Git', 'Python', 'Terraform', 'Bash'],
  'Software Testing & QA': ['Selenium', 'Java', 'Python', 'JUnit', 'API Testing', 'SQL', 'Postman', 'Git']
};

/**
 * Normalize skill string for robust comparison
 */
function normalizeSkill(skill) {
  if (!skill) return '';
  return skill.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Check if student skill matches required skill (exact or synonym match)
 */
function isSkillMatch(studentSkill, requiredSkill) {
  const normStudent = normalizeSkill(studentSkill);
  const normReq = normalizeSkill(requiredSkill);

  if (!normStudent || !normReq) return false;
  if (normStudent === normReq || normStudent.includes(normReq) || normReq.includes(normStudent)) {
    return true;
  }

  // Synonym check
  for (const [key, synonyms] of Object.entries(SKILL_SYNONYMS)) {
    const allKeyNorms = [normalizeSkill(key), ...synonyms.map(normalizeSkill)];
    if (allKeyNorms.includes(normStudent) && allKeyNorms.includes(normReq)) {
      return true;
    }
  }

  return false;
}

/**
 * Calculate match percentage and details for Job Recommendation
 */
function calculateJobMatchScore(studentProfile, jobDrive) {
  const studentSkills = studentProfile.skills || [];
  const requiredSkills = jobDrive.requiredSkills || [];
  const studentCgpa = studentProfile.cgpa || 0;
  const minCgpa = jobDrive.minCgpa || 0;
  const studentBranch = studentProfile.branch || '';
  const eligibleBranches = jobDrive.eligibleBranches || [];

  // 1. Skill Match Score (Weight: 60%)
  let matchedCount = 0;
  const matchedSkills = [];
  const missingSkills = [];

  requiredSkills.forEach(reqSkill => {
    const hasSkill = studentSkills.some(sSkill => isSkillMatch(sSkill, reqSkill));
    if (hasSkill) {
      matchedCount++;
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  const skillScore = requiredSkills.length > 0 ? (matchedCount / requiredSkills.length) * 100 : 80;

  // 2. CGPA Eligibility Score (Weight: 25%)
  let cgpaScore = 0;
  if (studentCgpa >= minCgpa) {
    const overflow = Math.min(studentCgpa - minCgpa, 2);
    cgpaScore = 80 + (overflow / 2) * 20; // 80 - 100
  } else {
    cgpaScore = Math.max(0, 80 - (minCgpa - studentCgpa) * 30);
  }

  // 3. Branch Match Score (Weight: 15%)
  let branchScore = 100;
  if (eligibleBranches.length > 0 && !eligibleBranches.includes('All Branches')) {
    branchScore = eligibleBranches.includes(studentBranch) ? 100 : 30;
  }

  // Final Weighted AI Score
  const overallScore = Math.round((skillScore * 0.6) + (cgpaScore * 0.25) + (branchScore * 0.15));

  // Determine Recommendation Tier
  let tier = 'Recommended';
  if (overallScore >= 80) tier = 'Top AI Pick';
  else if (overallScore >= 65) tier = 'Strong Fit';
  else if (overallScore >= 50) tier = 'Moderate Fit';
  else tier = 'Low Fit';

  return {
    overallScore,
    skillScore: Math.round(skillScore),
    cgpaScore: Math.round(cgpaScore),
    branchScore: Math.round(branchScore),
    matchedSkills,
    missingSkills,
    tier,
    isEligible: studentCgpa >= minCgpa && (eligibleBranches.length === 0 || eligibleBranches.includes('All Branches') || eligibleBranches.includes(studentBranch))
  };
}

/**
 * Perform AI Skill Gap Analysis
 */
function performSkillGapAnalysis(studentSkills = [], targetRole = 'Full Stack Developer', jobRequiredSkills = []) {
  // Determine standard benchmark skills for target role
  let benchmarkSkills = DOMAIN_SKILL_BENCHMARKS[targetRole] || DOMAIN_SKILL_BENCHMARKS['Full Stack Developer'];
  
  if (jobRequiredSkills && jobRequiredSkills.length > 0) {
    // Combine job specific skills with standard benchmarks
    benchmarkSkills = Array.from(new Set([...jobRequiredSkills, ...benchmarkSkills]));
  }

  const matchedSkills = [];
  const missingSkills = [];

  benchmarkSkills.forEach(skill => {
    const hasSkill = studentSkills.some(sSkill => isSkillMatch(sSkill, skill));
    if (hasSkill) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  const readinessScore = Math.round((matchedSkills.length / benchmarkSkills.length) * 100);

  // Generate Learning Path Recommendations
  const learningPath = missingSkills.map(skill => {
    const norm = normalizeSkill(skill);
    let recommendation = `Learn ${skill} fundamentals and build a mini project using it.`;
    let resource = `FreeCodeCamp / Coursera ${skill} Tutorial`;

    if (norm.includes('react') || norm.includes('js')) {
      recommendation = `Master asynchronous JavaScript, ES6+, and component state management in React.`;
      resource = `React Official Docs & FreeCodeCamp Frontend Certification`;
    } else if (norm.includes('node') || norm.includes('express')) {
      recommendation = `Build REST APIs with Node.js, Express middleware, and JWT authentication.`;
      resource = `Node.js Official Documentation & MDN Web Docs`;
    } else if (norm.includes('mongo') || norm.includes('sql')) {
      recommendation = `Learn database indexing, aggregation pipelines, schema modeling, and relational queries.`;
      resource = `MongoDB University & SQL Zoo interactive tutorials`;
    } else if (norm.includes('python') || norm.includes('machine')) {
      recommendation = `Practice model training with Scikit-learn, data cleaning with Pandas, and EDA visualization.`;
      resource = `Kaggle Learn Datasets & Andrew Ng ML Course`;
    } else if (norm.includes('docker') || norm.includes('kubernetes')) {
      recommendation = `Understand containerization, Dockerfiles, multi-stage builds, and deployment pipelines.`;
      resource = `Docker Docs & DevOps Roadmap`;
    }

    return {
      skill,
      priority: norm.includes('js') || norm.includes('node') || norm.includes('python') || norm.includes('sql') ? 'High' : 'Medium',
      actionableTip: recommendation,
      suggestedResource: resource
    };
  });

  return {
    targetRole,
    readinessScore,
    matchedCount: matchedSkills.length,
    totalBenchmarkCount: benchmarkSkills.length,
    matchedSkills,
    missingSkills,
    learningPath,
    overallSummary: readinessScore >= 75
      ? `Great job! You possess ${readinessScore}% of key skills required for a ${targetRole}. Focus on fine-tuning your project portfolio.`
      : readinessScore >= 50
      ? `You are halfway there with ${readinessScore}% skill coverage. Master the ${missingSkills.length} missing core skills below to boost placement selection chance!`
      : `Significant skill gaps detected (${readinessScore}% readiness). Follow the personalized learning roadmap below step-by-step.`
  };
}

/**
 * AI Resume ATS Scorer
 */
function evaluateResumeATS(resumeText = '', jobDescription = '', requiredSkills = []) {
  if (!resumeText || resumeText.trim().length < 30) {
    return {
      atsScore: 35,
      wordCount: resumeText.split(/\s+/).length,
      matchedKeywords: [],
      missingKeywords: requiredSkills,
      suggestions: [
        'Resume text is too brief. Add detailed descriptions of your past projects and technical skills.',
        'Include sections for Education, Academic Projects, Technical Skills, and Certifications.',
        'Quantify your project outcomes (e.g. "Improved API load speed by 35%").'
      ]
    };
  }

  const textLower = resumeText.toLowerCase();
  const matchedKeywords = [];
  const missingKeywords = [];

  requiredSkills.forEach(skill => {
    if (isSkillMatch(textLower, skill.toLowerCase())) {
      matchedKeywords.push(skill);
    } else {
      missingKeywords.push(skill);
    }
  });

  // Calculate Keyword Score
  const keywordScore = requiredSkills.length > 0
    ? (matchedKeywords.length / requiredSkills.length) * 100
    : 70;

  // Formatting & Structural Score heuristics
  let formattingScore = 70;
  const sections = ['experience', 'projects', 'education', 'skills', 'certifications', 'github'];
  sections.forEach(sec => {
    if (textLower.includes(sec)) formattingScore += 5;
  });
  formattingScore = Math.min(100, formattingScore);

  // Quantifiable Impact check (numbers/percentages)
  const containsMetrics = /\d+%|\d+x|\$\d+|\bmetrics\b|\bimproved\b|\bbuilt\b/i.test(resumeText);
  if (containsMetrics) formattingScore += 5;

  const atsScore = Math.round((keywordScore * 0.7) + (formattingScore * 0.3));

  const suggestions = [];
  if (missingKeywords.length > 0) {
    suggestions.push(`Integrate missing keywords: ${missingKeywords.slice(0, 5).join(', ')}.`);
  }
  if (!containsMetrics) {
    suggestions.push('Add measurable achievements to your project section (e.g., "Handled 10k requests/sec", "Achieved 95% accuracy").');
  }
  if (resumeText.split(/\s+/).length < 150) {
    suggestions.push('Expand your project architecture descriptions and tech stack details to pass automated recruiter filters.');
  }
  if (!textLower.includes('github') && !textLower.includes('portfolio')) {
    suggestions.push('Include clickable links to your live projects or GitHub repositories.');
  }

  return {
    atsScore,
    wordCount: resumeText.split(/\s+/).length,
    keywordMatchPercentage: Math.round(keywordScore),
    matchedKeywords,
    missingKeywords,
    suggestions
  };
}

module.exports = {
  calculateJobMatchScore,
  performSkillGapAnalysis,
  evaluateResumeATS,
  DOMAIN_SKILL_BENCHMARKS
};
