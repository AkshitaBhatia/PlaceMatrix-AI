const StudentProfile = require('../models/StudentProfile');
const JobDrive = require('../models/JobDrive');
const externalSearch = require('../services/externalSearch');
const { calculateJobMatchScore, performSkillGapAnalysis, evaluateResumeATS, DOMAIN_SKILL_BENCHMARKS } = require('../services/aiEngine');

// @desc    Get Personalized AI Job Recommendations for Student
// @route   GET /api/ai/recommendations
// @access  Private (Student)
exports.getJobRecommendations = async (req, res, next) => {
  try {
    const studentProfile = await StudentProfile.findOne({ user: req.user.id });
    if (!studentProfile) {
      return res.status(400).json({ success: false, message: 'Please complete your student profile first.' });
    }

    const activeDrives = await JobDrive.find({ status: 'Active' });

    const recommendations = activeDrives.map(drive => {
      const matchAnalysis = calculateJobMatchScore(studentProfile, drive);
      return {
        driveId: drive._id,
        title: drive.title,
        companyName: drive.companyName,
        packageLpa: drive.packageLpa,
        location: drive.location,
        deadline: drive.deadline,
        requiredSkills: drive.requiredSkills,
        minCgpa: drive.minCgpa,
        aiScore: matchAnalysis.overallScore,
        aiTier: matchAnalysis.tier,
        skillScore: matchAnalysis.skillScore,
        matchedSkills: matchAnalysis.matchedSkills,
        missingSkills: matchAnalysis.missingSkills,
        isEligible: matchAnalysis.isEligible
      };
    });

    // Sort by AI Match Score descending
    recommendations.sort((a, b) => b.aiScore - a.aiScore);

    // Optionally augment with realtime external job results (Google CSE or LLM)
    try {
      const enableRealtime = process.env.ENABLE_REALTIME_JOBS === 'true' || req.query.realtime === '1';
      if (enableRealtime) {
        const queryParts = [];
        if (studentProfile.skills && studentProfile.skills.length) queryParts.push(studentProfile.skills.join(' '));
        if (studentProfile.branch) queryParts.push(studentProfile.branch);
        if (studentProfile.location) queryParts.push(studentProfile.location);
        const query = queryParts.length ? `${queryParts.join(' ')} jobs` : 'software engineer jobs';

        let ext = null;
        try {
          // Prefer Google CSE if configured
          ext = await externalSearch.queryGoogleCSE(query, { num: 10 });
        } catch (gErr) {
          // Fall back to LLM if CSE not configured
          ext = await externalSearch.queryLLM(`Find recent job postings: ${query}`, { max_tokens: 300 });
        }

        if (ext && ext.results && ext.results.length) {
          const externalItems = ext.results.map(item => {
            const text = `${item.title || ''} ${item.snippet || ''}`.toLowerCase();
            const matchedSkills = (studentProfile.skills || []).filter(s => text.includes(s.toLowerCase()));
            const aiScore = Math.min(95, Math.round((matchedSkills.length / Math.max(1, (studentProfile.skills || []).length)) * 100));
            const tier = aiScore >= 80 ? 'Top AI Pick' : aiScore >= 65 ? 'Strong Fit' : aiScore >= 50 ? 'Moderate Fit' : 'Low Fit';

            return {
              driveId: null,
              title: item.title || item.link,
              companyName: '',
              packageLpa: '-',
              location: '',
              deadline: '',
              requiredSkills: [],
              minCgpa: 0,
              aiScore,
              aiTier: tier,
              skillScore: aiScore,
              matchedSkills,
              missingSkills: [],
              isEligible: true,
              externalLink: item.link,
              externalProvider: ext.provider || 'external'
            };
          });

          // Merge and re-sort
          recommendations.push(...externalItems);
          recommendations.sort((a, b) => b.aiScore - a.aiScore);
        }
      }
    } catch (extErr) {
      console.warn('Realtime external job augmentation failed:', extErr.message || extErr);
    }

    res.status(200).json({
      success: true,
      studentSkills: studentProfile.skills,
      studentCgpa: studentProfile.cgpa,
      count: recommendations.length,
      recommendations
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Perform AI Skill Gap Analysis
// @route   POST /api/ai/skill-gap
// @access  Private / Public
exports.analyzeSkillGap = async (req, res, next) => {
  try {
    const { targetRole, jobDriveId, customSkills } = req.body;

    let studentSkills = [];
    if (req.user && req.user.role === 'student') {
      const profile = await StudentProfile.findOne({ user: req.user.id });
      if (profile) studentSkills = profile.skills || [];
    } else if (customSkills) {
      studentSkills = Array.isArray(customSkills) 
        ? customSkills 
        : customSkills.split(',').map(s => s.trim()).filter(Boolean);
    }

    let jobRequiredSkills = [];
    let driveTitle = '';
    if (jobDriveId) {
      const drive = await JobDrive.findById(jobDriveId);
      if (drive) {
        jobRequiredSkills = drive.requiredSkills || [];
        driveTitle = drive.title;
      }
    }

    const roleName = targetRole || (driveTitle ? `Drive: ${driveTitle}` : 'Full Stack Developer');
    const analysis = performSkillGapAnalysis(studentSkills, roleName, jobRequiredSkills);

    res.status(200).json({
      success: true,
      role: roleName,
      availableRoles: Object.keys(DOMAIN_SKILL_BENCHMARKS),
      analysis
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Evaluate Resume ATS Score & Keyword Match
// @route   POST /api/ai/evaluate-resume
// @access  Private / Public
exports.evaluateResume = async (req, res, next) => {
  try {
    const { resumeText, jobDescription, targetSkills } = req.body;

    let textToEvaluate = resumeText;
    if (!textToEvaluate && req.user && req.user.role === 'student') {
      const profile = await StudentProfile.findOne({ user: req.user.id });
      if (profile) textToEvaluate = profile.resumeText;
    }

    const skillsList = Array.isArray(targetSkills)
      ? targetSkills
      : targetSkills ? targetSkills.split(',').map(s => s.trim()).filter(Boolean) : ['JavaScript', 'Node.js', 'React', 'MongoDB', 'SQL', 'Python', 'Git', 'REST APIs'];

    const evaluation = evaluateResumeATS(textToEvaluate || '', jobDescription || '', skillsList);

    res.status(200).json({
      success: true,
      evaluation
    });
  } catch (err) {
    next(err);
  }
};
