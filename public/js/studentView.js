/**
 * Student Portal View Module - Featuring Executive Dashboard & AI Tools
 */
const studentView = {
  
  // Render Main Student Executive Dashboard View
  async renderStudentDashboard(container) {
    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
        <div>
          <h2>👨‍🎓 Student Placement <span class="gradient-text">Dashboard</span></h2>
          <p style="color: var(--text-secondary);">Overview of your placement readiness, AI job matches, and active drive applications.</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="app.switchTab('ai-recommendations')">⚡ View All AI Job Matches</button>
      </div>

      <!-- Key Metrics Counters -->
      <div id="student-dash-metrics" class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">💼</div>
          <div class="stat-info">
            <div class="stat-value" id="stat-val-applied">-</div>
            <div class="stat-label">Drives Applied</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color: var(--status-warning-text); background: var(--status-warning-bg);">🌟</div>
          <div class="stat-info">
            <div class="stat-value" id="stat-val-shortlisted" style="color: var(--status-warning-text);">-</div>
            <div class="stat-label">Shortlisted / Interviews</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color: var(--status-success-text); background: var(--status-success-bg);">🎯</div>
          <div class="stat-info">
            <div class="stat-value" id="stat-val-readiness" style="color: var(--status-success-text);">- %</div>
            <div class="stat-label">AI Skill Readiness</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color: var(--status-info-text); background: var(--status-info-bg);">📄</div>
          <div class="stat-info">
            <div class="stat-value" id="stat-val-skills-count" style="color: var(--status-info-text);">-</div>
            <div class="stat-label">Verified Skill Tags</div>
          </div>
        </div>
      </div>

      <!-- Dashboard Widgets Layout Grid -->
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
        
        <!-- Left: Top AI Recommendation & Active Drives -->
        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
          
          <div class="glass-card" style="padding: 1.5rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
              <h3>🎯 Top AI Pick For You</h3>
              <span class="ai-badge">Highest Skill Fit</span>
            </div>
            <div id="dash-top-pick-container">
              <div style="padding: 1rem; text-align: center; color: var(--text-muted);">Analyzing profile skills...</div>
            </div>
          </div>

          <div class="glass-card" style="padding: 1.5rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
              <h3>📁 Application Status Timeline</h3>
              <button class="btn btn-secondary btn-sm" onclick="app.switchTab('my-applications')">View All</button>
            </div>
            <div id="dash-recent-applications-container">
              <div style="padding: 1rem; text-align: center; color: var(--text-muted);">Loading applications...</div>
            </div>
          </div>

        </div>

        <!-- Right Sidebar: Quick Actions & Skill Gap Snapshot -->
        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
          
          <div class="glass-card" style="padding: 1.5rem;">
            <h3 style="margin-bottom: 1rem;">⚡ Quick Career Tools</h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              <button class="btn btn-secondary" style="justify-content: flex-start;" onclick="app.switchTab('skill-gap')">
                <span>📊 Run Skill Gap Analysis</span>
              </button>
              <button class="btn btn-secondary" style="justify-content: flex-start;" onclick="app.switchTab('ats-scorer')">
                <span>📄 Check Resume ATS Score</span>
              </button>
              <button class="btn btn-secondary" style="justify-content: flex-start;" onclick="app.switchTab('drives')">
                <span>💼 Browse All Placement Drives</span>
              </button>
              <button class="btn btn-secondary" style="justify-content: flex-start;" onclick="app.switchTab('profile')">
                <span>👤 Update Profile & Skill Tags</span>
              </button>
            </div>
          </div>

          <div class="glass-card" style="padding: 1.5rem;">
            <h3 style="margin-bottom: 0.75rem;">💡 Profile Completion</h3>
            <p style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 1rem;">Keep resume text and skills updated for accurate recruiter candidate ranking.</p>
            <div id="dash-profile-skills-summary">
              <!-- Skills tags rendered dynamically -->
            </div>
          </div>

        </div>

      </div>
    `;

    this.loadDashboardData();
  },

  async loadDashboardData() {
    try {
      // 1. Fetch Profile
      const profRes = await API.request('/student/profile');
      const profile = profRes.profile || {};
      
      const skillsCountEl = document.getElementById('stat-val-skills-count');
      if (skillsCountEl) skillsCountEl.innerText = (profile.skills || []).length;

      const skillsSummaryEl = document.getElementById('dash-profile-skills-summary');
      if (skillsSummaryEl) {
        skillsSummaryEl.innerHTML = `
          <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600; margin-bottom: 0.3rem;">Your Active Skills</div>
          <div class="skills-list">
            ${(profile.skills || []).map(s => `<span class="skill-tag">${s}</span>`).join('') || '<span class="skill-tag">No skills added</span>'}
          </div>
        `;
      }

      // 2. Fetch Applications Stats
      const appRes = await API.request('/student/applications');
      const apps = appRes.applications || [];

      const appliedEl = document.getElementById('stat-val-applied');
      if (appliedEl) appliedEl.innerText = apps.length;

      const shortlistedCount = apps.filter(a => ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(a.status)).length;
      const shortlistedEl = document.getElementById('stat-val-shortlisted');
      if (shortlistedEl) shortlistedEl.innerText = shortlistedCount;

      const recentAppsEl = document.getElementById('dash-recent-applications-container');
      if (recentAppsEl) {
        if (apps.length === 0) {
          recentAppsEl.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 1rem;">No applications submitted yet.</div>`;
        } else {
          recentAppsEl.innerHTML = apps.slice(0, 3).map(a => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid var(--border-subtle);">
              <div>
                <strong style="font-size: 0.9rem;">${a.jobDrive ? a.jobDrive.title : 'Drive'}</strong>
                <div style="font-size: 0.78rem; color: var(--text-secondary);">${a.jobDrive ? a.jobDrive.companyName : ''}</div>
              </div>
              <span class="status-badge ${a.status === 'Applied' ? 'status-applied' : a.status === 'Shortlisted' ? 'status-shortlisted' : 'status-selected'}">${a.status}</span>
            </div>
          `).join('');
        }
      }

      // 3. Fetch Top AI Recommendation Pick
      const recRes = await API.request('/ai/recommendations?realtime=1');
      const recs = recRes.recommendations || [];
      const topPickContainer = document.getElementById('dash-top-pick-container');

      if (recs.length > 0) {
        const top = recs[0];
        const readinessEl = document.getElementById('stat-val-readiness');
        if (readinessEl) readinessEl.innerText = `${top.aiScore}%`;

        if (topPickContainer) {
          topPickContainer.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <div>
                <h4 style="font-size: 1.1rem; margin-bottom: 0.2rem;">${top.title}</h4>
                <div style="font-size: 0.88rem; color: var(--text-secondary); font-weight: 600;">🏢 ${top.companyName} | 💰 ${top.packageLpa} LPA</div>
              </div>
              <div class="ai-match-score-badge">
                <span class="score-val">${top.aiScore}%</span>
                <span class="score-unit">MATCH</span>
              </div>
            </div>

            <div style="margin-bottom: 1rem;">
              <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; margin-bottom: 0.3rem;">Matched Skills</div>
              <div class="skills-list">
                ${top.matchedSkills.map(s => `<span class="skill-tag matched">✓ ${s}</span>`).join('')}
              </div>
            </div>

            <button class="btn btn-primary btn-sm" style="width: 100%;" onclick="studentView.applyJob('${top.driveId}')">
              ⚡ Apply Now (${top.aiScore}% AI Fit)
            </button>
          `;
        }
      } else if (topPickContainer) {
        topPickContainer.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 1rem;">No active drives available for recommendation.</div>`;
      }

    } catch (err) {
      console.error('Error loading student dashboard metrics:', err);
    }
  },
  
  // Render AI Recommendations View
  async renderAIRecommendations(container) {
    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h2>🎯 AI Job <span class="gradient-text">Recommendations</span></h2>
        <p style="color: var(--text-secondary);">Personalized placement drive matches based on your skills, academic records, and career preferences.</p>
      </div>
      <div id="ai-recommendations-list" class="stats-grid" style="grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));">
        <div class="glass-card" style="padding: 2rem; text-align: center;">Loading AI recommendations...</div>
      </div>
    `;

    try {
      const res = await API.request('/ai/recommendations?realtime=1');
      const listEl = document.getElementById('ai-recommendations-list');

      if (!res.recommendations || res.recommendations.length === 0) {
        listEl.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center; grid-column: 1/-1;">No active placement drives found.</div>`;
        return;
      }

      listEl.innerHTML = res.recommendations.map(job => `
        <div class="glass-card ai-card" style="padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
              <span class="ai-badge">⚡ ${job.aiTier}</span>
              <div class="ai-match-score-badge">
                <span class="score-val">${job.aiScore}%</span>
                <span class="score-unit">MATCH</span>
              </div>
            </div>
            
            <h3 style="font-size: 1.15rem; margin-bottom: 0.25rem;">${job.title}</h3>
            <p style="color: var(--text-secondary); font-size: 0.9rem; font-weight: 600;">🏢 ${job.companyName}</p>
            
            <div style="display: flex; gap: 1rem; margin: 1rem 0; font-size: 0.85rem; color: var(--text-secondary);">
              <span>💰 <strong>${job.packageLpa} LPA</strong></span>
              <span>📍 ${job.location}</span>
              <span>🎓 Min CGPA: ${job.minCgpa}</span>
            </div>

            <div style="margin-bottom: 1rem;">
              <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; margin-bottom: 0.3rem;">Matched Skills</div>
              <div class="skills-list">
                ${job.matchedSkills.map(s => `<span class="skill-tag matched">✓ ${s}</span>`).join('') || '<span class="skill-tag">None</span>'}
              </div>
            </div>

            ${job.missingSkills.length > 0 ? `
              <div style="margin-bottom: 1.25rem;">
                <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; margin-bottom: 0.3rem;">Missing Skill Gaps</div>
                <div class="skills-list">
                  ${job.missingSkills.map(s => `<span class="skill-tag missing">✗ ${s}</span>`).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <div style="display: flex; gap: 0.75rem; align-items: center; margin-top: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1rem;">
            <button class="btn btn-primary btn-sm" style="flex: 1;" onclick="studentView.applyJob('${job.driveId}')">
              ⚡ Apply Now
            </button>
            <button class="btn btn-secondary btn-sm" onclick="studentView.runSkillGapForDrive('${job.driveId}', '${job.title}')">
              📊 Skill Gap
            </button>
          </div>
        </div>
      `).join('');

    } catch (err) {
      API.showToast(err.message || 'Failed to load recommendations', 'error');
    }
  },

  // Render Skill Gap Analysis Tool
  async renderSkillGapAnalysis(container) {
    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h2>📊 AI <span class="gradient-text">Skill Gap Analyzer</span></h2>
        <p style="color: var(--text-secondary);">Benchmark your current skillset against industry target roles to pinpoint missing competencies and learning roadmaps.</p>
      </div>

      <div class="glass-card" style="padding: 1.5rem; margin-bottom: 2rem;">
        <div style="display: grid; grid-template-columns: 1fr auto; gap: 1rem; align-items: flex-end;">
          <div class="form-group" style="margin: 0;">
            <label>Select Target Career Role to Benchmark</label>
            <select id="select-target-role" class="form-control" onchange="studentView.triggerSkillGap()">
              <option value="Full Stack Developer">Full Stack Developer</option>
              <option value="Backend Engineer">Backend Engineer</option>
              <option value="Frontend Engineer">Frontend Engineer</option>
              <option value="Data Scientist / AI Engineer">Data Scientist / AI Engineer</option>
              <option value="DevOps & Cloud Engineer">DevOps & Cloud Engineer</option>
              <option value="Software Testing & QA">Software Testing & QA</option>
            </select>
          </div>
          <button class="btn btn-primary" onclick="studentView.triggerSkillGap()">Analyze Gaps</button>
        </div>
      </div>

      <div id="skill-gap-results-container"></div>
    `;

    this.triggerSkillGap();
  },

  async triggerSkillGap(jobDriveId = null, driveTitle = null) {
    const roleSelect = document.getElementById('select-target-role');
    const targetRole = roleSelect ? roleSelect.value : 'Full Stack Developer';
    const resultsContainer = document.getElementById('skill-gap-results-container');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center;">Running AI Skill Matrix Analysis...</div>`;

    try {
      const res = await API.request('/ai/skill-gap', 'POST', {
        targetRole,
        jobDriveId
      });

      const data = res.analysis;

      resultsContainer.innerHTML = `
        <div class="readiness-gauge-container">
          <div class="gauge-circle" style="--percentage: ${data.readinessScore}">
            <span class="gauge-inner-text">${data.readinessScore}%</span>
          </div>
          <div>
            <h3>Skill Readiness Score for <span class="gradient-text">${data.targetRole}</span></h3>
            <p style="color: var(--text-secondary); margin-top: 0.4rem; max-width: 700px;">${data.overallSummary}</p>
            <div style="margin-top: 0.75rem; font-size: 0.85rem; color: var(--text-muted);">
              Possessing <strong>${data.matchedCount}</strong> out of <strong>${data.totalBenchmarkCount}</strong> required core competencies.
            </div>
          </div>
        </div>

        <div class="gap-matrix-grid">
          <div class="glass-card gap-column" style="border-left: 4px solid var(--status-success-text);">
            <h3 style="color: var(--status-success-text); font-size: 1.1rem; margin-bottom: 1rem;">✓ Matched Skills (${data.matchedSkills.length})</h3>
            <div class="skills-list">
              ${data.matchedSkills.map(s => `<span class="skill-tag matched" style="font-size: 0.85rem; padding: 0.4rem 0.8rem;">✓ ${s}</span>`).join('') || '<p style="color:var(--text-muted)">No skills matched yet.</p>'}
            </div>
          </div>

          <div class="glass-card gap-column" style="border-left: 4px solid var(--status-danger-text);">
            <h3 style="color: var(--status-danger-text); font-size: 1.1rem; margin-bottom: 1rem;">✗ Skill Gaps Identified (${data.missingSkills.length})</h3>
            <div class="skills-list">
              ${data.missingSkills.map(s => `<span class="skill-tag missing" style="font-size: 0.85rem; padding: 0.4rem 0.8rem;">✗ ${s}</span>`).join('') || '<p style="color:var(--status-success-text)">Zero skill gaps! You match all benchmarks.</p>'}
            </div>
          </div>
        </div>

        <div class="glass-card" style="padding: 1.5rem;">
          <h3 style="margin-bottom: 0.5rem;">🚀 Recommended Learning Roadmap & Action Plan</h3>
          <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.25rem;">Follow these step-by-step milestones to acquire missing skills and maximize your hiring odds.</p>

          <div class="roadmap-timeline">
            ${data.learningPath.map((item, idx) => `
              <div class="roadmap-item">
                <div class="roadmap-step-num">${idx + 1}</div>
                <div class="roadmap-details">
                  <h4>Master ${item.skill} <span style="font-size: 0.7rem; padding: 0.1rem 0.4rem; background: var(--primary-light); color: var(--primary-color); border-radius: 4px;">Priority: ${item.priority}</span></h4>
                  <p>${item.actionableTip}</p>
                  <span class="roadmap-resource">📚 Resource: ${item.suggestedResource}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } catch (err) {
      API.showToast(err.message || 'Failed to analyze skill gap', 'error');
    }
  },

  runSkillGapForDrive(driveId, title) {
    app.switchTab('skill-gap');
    setTimeout(() => {
      this.triggerSkillGap(driveId, title);
    }, 100);
  },

  // Render ATS Resume Scorer View
  async renderATSResumeScorer(container) {
    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h2>⚡ AI ATS <span class="gradient-text">Resume Evaluator</span></h2>
        <p style="color: var(--text-secondary);">Test your resume against target job requirements to pass automated Applicant Tracking Systems (ATS).</p>
      </div>

      <div class="ats-eval-layout">
        <div class="glass-card" style="padding: 1.5rem;">
          <h3>Paste Resume & Target Spec</h3>
          <div class="form-group" style="margin-top: 1rem;">
            <label>Resume Content (Text)</label>
            <textarea id="ats-resume-input" class="form-control" rows="8" placeholder="Paste your resume text here (Projects, Experience, Skills, Education)..."></textarea>
          </div>
          <div class="form-group">
            <label>Target Job Skills / Keywords (Comma Separated)</label>
            <input type="text" id="ats-skills-input" class="form-control" value="JavaScript, Node.js, Express, React, MongoDB, REST APIs, Git, SQL">
          </div>
          <button class="btn btn-primary" style="width: 100%;" onclick="studentView.evaluateResume()">
            🤖 Evaluate ATS Compatibility
          </button>
        </div>

        <div id="ats-results-container">
          <div class="glass-card" style="padding: 2rem; text-align: center;">
            <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">📄</span>
            <p style="color: var(--text-secondary);">Click "Evaluate ATS Compatibility" to see keyword density, structure score, and optimization tips.</p>
          </div>
        </div>
      </div>
    `;

    try {
      const res = await API.request('/student/profile');
      if (res.profile && res.profile.resumeText) {
        document.getElementById('ats-resume-input').value = res.profile.resumeText;
      }
    } catch (e) {}
  },

  async evaluateResume() {
    const resumeText = document.getElementById('ats-resume-input').value;
    const targetSkills = document.getElementById('ats-skills-input').value;
    const container = document.getElementById('ats-results-container');

    container.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center;">Parsing resume keywords with NLP heuristics...</div>`;

    try {
      const res = await API.request('/ai/evaluate-resume', 'POST', {
        resumeText,
        targetSkills
      });

      const eval = res.evaluation;

      container.innerHTML = `
        <div class="glass-card" style="padding: 1.5rem; border-top: 4px solid var(--primary-color);">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
            <div>
              <h3>ATS Compatibility Score</h3>
              <span style="font-size: 0.85rem; color: var(--text-secondary);">${eval.wordCount} Words Analyzed</span>
            </div>
            <div class="ai-match-score-badge" style="width: 65px; height: 65px;">
              <span class="score-val" style="font-size: 1.3rem;">${eval.atsScore}</span>
              <span class="score-unit">/ 100</span>
            </div>
          </div>

          <div style="margin-bottom: 1.25rem;">
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.3rem;">Matched Keywords (${eval.matchedKeywords.length})</div>
            <div class="skills-list">
              ${eval.matchedKeywords.map(k => `<span class="skill-tag matched">✓ ${k}</span>`).join('') || '<span class="skill-tag">None</span>'}
            </div>
          </div>

          <div style="margin-bottom: 1.25rem;">
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.3rem;">Missing Keywords (${eval.missingKeywords.length})</div>
            <div class="skills-list">
              ${eval.missingKeywords.map(k => `<span class="skill-tag missing">✗ ${k}</span>`).join('')}
            </div>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); padding-top: 1rem;">
            <h4 style="font-size: 0.95rem; margin-bottom: 0.5rem; color: var(--primary-color);">💡 Actionable Optimization Tips</h4>
            <ul style="padding-left: 1.25rem; font-size: 0.85rem; color: var(--text-secondary);">
              ${eval.suggestions.map(s => `<li style="margin-bottom: 0.4rem;">${s}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    } catch (err) {
      API.showToast(err.message || 'Failed to evaluate resume', 'error');
    }
  },

  // Render Placement Drives Browser View
  async renderPlacementDrives(container) {
    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h2>💼 Active Placement <span class="gradient-text">Drives</span></h2>
        <p style="color: var(--text-secondary);">Explore upcoming campus recruitment opportunities and apply directly.</p>
      </div>

      <div class="filter-toolbar">
        <div class="search-box">
          <span>🔍</span>
          <input type="text" id="drive-search-input" placeholder="Search by role, skills, or company name..." oninput="studentView.filterDrives()">
        </div>
        <select id="drive-branch-filter" class="form-control" style="width: auto;" onchange="studentView.filterDrives()">
          <option value="All">All Branches</option>
          <option value="Computer Science & Engineering">CSE</option>
          <option value="Information Technology">IT</option>
          <option value="Artificial Intelligence & Data Science">AI & DS</option>
        </select>
      </div>

      <div id="drives-grid" class="stats-grid" style="grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));">
        <div class="glass-card" style="padding: 2rem; text-align: center;">Loading drives...</div>
      </div>
    `;

    this.filterDrives();
  },

  async filterDrives() {
    const search = document.getElementById('drive-search-input')?.value || '';
    const branch = document.getElementById('drive-branch-filter')?.value || 'All';
    const container = document.getElementById('drives-grid');
    if (!container) return;

    try {
      const res = await API.request(`/jobs?search=${encodeURIComponent(search)}&branch=${encodeURIComponent(branch)}`);
      
      if (!res.drives || res.drives.length === 0) {
        container.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center; grid-column: 1/-1;">No placement drives found matching search query.</div>`;
        return;
      }

      container.innerHTML = res.drives.map(drive => `
        <div class="glass-card" style="padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <h3 style="font-size: 1.1rem;">${drive.title}</h3>
              <span style="font-weight: 800; color: var(--status-success-text); font-size: 1rem;">${drive.packageLpa} LPA</span>
            </div>
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">🏢 ${drive.companyName}</p>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${drive.description}</p>
            
            <div class="skills-list" style="margin-bottom: 1rem;">
              ${(drive.requiredSkills || []).map(s => `<span class="skill-tag">${s}</span>`).join('')}
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 0.85rem;">
            <span style="font-size: 0.8rem; color: var(--text-secondary);">Min CGPA: <strong>${drive.minCgpa}</strong></span>
            ${drive.hasApplied ? `
              <span class="status-badge status-applied">✓ Applied</span>
            ` : `
              <button class="btn btn-primary btn-sm" onclick="studentView.applyJob('${drive._id}')">Apply Drive</button>
            `}
          </div>
        </div>
      `).join('');
    } catch (err) {
      API.showToast(err.message || 'Failed to load drives', 'error');
    }
  },

  async applyJob(driveId) {
    try {
      const res = await API.request(`/jobs/${driveId}/apply`, 'POST');
      API.showToast(`Applied successfully! AI Match Score: ${res.application.aiMatchScore}%`);
      if (this.activeTab === 'drives') this.filterDrives();
      if (this.activeTab === 'student-dashboard') this.loadDashboardData();
    } catch (err) {
      API.showToast(err.message || 'Failed to submit application', 'error');
    }
  },

  // Render Student Applications Tracker
  async renderMyApplications(container) {
    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h2>📁 My Application <span class="gradient-text">Status Tracker</span></h2>
        <p style="color: var(--text-secondary);">Track real-time progress for all your submitted placement drive applications.</p>
      </div>

      <div id="applications-table-container" class="glass-card" style="padding: 1rem;">
        <div style="padding: 2rem; text-align: center;">Loading applications...</div>
      </div>
    `;

    try {
      const res = await API.request('/student/applications');
      const tableContainer = document.getElementById('applications-table-container');

      if (!res.applications || res.applications.length === 0) {
        tableContainer.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">You have not applied to any placement drives yet.</div>`;
        return;
      }

      tableContainer.innerHTML = `
        <div class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>Job Drive & Company</th>
                <th>Package (CTC)</th>
                <th>Applied Date</th>
                <th>AI Match Score</th>
                <th>Status Stage</th>
                <th>Recruiter Notes</th>
              </tr>
            </thead>
            <tbody>
              ${res.applications.map(app => {
                const statusClass = app.status === 'Applied' ? 'status-applied'
                  : app.status === 'Shortlisted' ? 'status-shortlisted'
                  : app.status === 'Interview Scheduled' ? 'status-interview'
                  : app.status === 'Selected' ? 'status-selected' : 'status-rejected';

                return `
                  <tr>
                    <td>
                      <strong>${app.jobDrive ? app.jobDrive.title : 'Drive'}</strong>
                      <div style="font-size: 0.8rem; color: var(--text-secondary);">${app.jobDrive ? app.jobDrive.companyName : ''}</div>
                    </td>
                    <td><strong>${app.jobDrive ? app.jobDrive.packageLpa : 0} LPA</strong></td>
                    <td>${new Date(app.appliedAt).toLocaleDateString()}</td>
                    <td><strong style="color: var(--primary-color);">${app.aiMatchScore}%</strong></td>
                    <td><span class="status-badge ${statusClass}">${app.status}</span></td>
                    <td style="font-size: 0.85rem; color: var(--text-secondary);">${app.notes || 'In progress'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (err) {
      API.showToast(err.message || 'Failed to load applications', 'error');
    }
  },

  // Render Student Profile & Skill Editor View
  async renderProfile(container) {
    container.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center;">Loading profile...</div>`;

    try {
      const res = await API.request('/student/profile');
      const p = res.profile;

      container.innerHTML = `
        <div style="margin-bottom: 2rem;">
          <h2>👤 Student Profile & <span class="gradient-text">Skill Inventory</span></h2>
          <p style="color: var(--text-secondary);">Keep your academic details, technical skills, and resume text up-to-date for maximum AI match accuracy.</p>
        </div>

        <div class="glass-card" style="padding: 2rem; max-width: 800px; margin: 0 auto;">
          <form onsubmit="studentView.saveProfile(event)">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label>Roll Number</label>
                <input type="text" id="prof-roll" class="form-control" value="${p.rollNo || ''}">
              </div>
              <div class="form-group">
                <label>Branch / Department</label>
                <select id="prof-branch" class="form-control">
                  <option value="Computer Science & Engineering" ${p.branch === 'Computer Science & Engineering' ? 'selected' : ''}>Computer Science & Engineering</option>
                  <option value="Information Technology" ${p.branch === 'Information Technology' ? 'selected' : ''}>Information Technology</option>
                  <option value="Artificial Intelligence & Data Science" ${p.branch === 'Artificial Intelligence & Data Science' ? 'selected' : ''}>Artificial Intelligence & Data Science</option>
                  <option value="Electronics & Communication" ${p.branch === 'Electronics & Communication' ? 'selected' : ''}>Electronics & Communication</option>
                  <option value="Electrical Engineering" ${p.branch === 'Electrical Engineering' ? 'selected' : ''}>Electrical Engineering</option>
                </select>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label>Current CGPA / CPI</label>
                <input type="number" step="0.01" id="prof-cgpa" class="form-control" value="${p.cgpa || 0}">
              </div>
              <div class="form-group">
                <label>Graduation Year</label>
                <input type="number" id="prof-grad" class="form-control" value="${p.graduationYear || 2026}">
              </div>
            </div>

            <div class="form-group">
              <label>Skill Tags (Comma Separated)</label>
              <input type="text" id="prof-skills" class="form-control" value="${(p.skills || []).join(', ')}">
            </div>

            <div class="form-group">
              <label>Resume Content (Text for AI Parsing & ATS Scorer)</label>
              <textarea id="prof-resume" class="form-control" rows="6">${p.resumeText || ''}</textarea>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label>GitHub Profile URL</label>
                <input type="url" id="prof-github" class="form-control" value="${p.githubUrl || ''}">
              </div>
              <div class="form-group">
                <label>LinkedIn Profile URL</label>
                <input type="url" id="prof-linkedin" class="form-control" value="${p.linkedinUrl || ''}">
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Save Profile & Skill Tags</button>
          </form>
        </div>
      `;
    } catch (err) {
      API.showToast(err.message || 'Failed to load profile', 'error');
    }
  },

  async saveProfile(event) {
    event.preventDefault();
    const rollNo = document.getElementById('prof-roll').value;
    const branch = document.getElementById('prof-branch').value;
    const cgpa = document.getElementById('prof-cgpa').value;
    const graduationYear = document.getElementById('prof-grad').value;
    const skills = document.getElementById('prof-skills').value;
    const resumeText = document.getElementById('prof-resume').value;
    const githubUrl = document.getElementById('prof-github').value;
    const linkedinUrl = document.getElementById('prof-linkedin').value;

    try {
      await API.request('/student/profile', 'PUT', {
        rollNo,
        branch,
        cgpa,
        graduationYear,
        skills,
        resumeText,
        githubUrl,
        linkedinUrl
      });
      API.showToast('Profile and Skill tags updated successfully!');
    } catch (err) {
      API.showToast(err.message || 'Failed to update profile', 'error');
    }
  }
};
