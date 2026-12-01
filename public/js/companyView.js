/**
 * Company / Recruiter View Module - Featuring Executive Recruiter Dashboard & Candidate ATS
 */
const companyView = {
  activeDriveId: null,

  async renderCompanyDashboard(container) {
    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
        <div>
          <h2>🏢 Recruiter Executive <span class="gradient-text">Dashboard</span></h2>
          <p style="color: var(--text-secondary);">Manage campus hiring drives, evaluate candidates with AI Match scores, and track recruitment progress.</p>
        </div>
        <button class="btn btn-primary" onclick="app.openModal('modal-create-drive')">
          ➕ Post New Drive
        </button>
      </div>

      <!-- Recruiter Metrics -->
      <div class="stats-grid" id="company-dash-stats">
        <div class="stat-card">
          <div class="stat-icon">📢</div>
          <div class="stat-info">
            <div class="stat-value" id="comp-stat-drives">-</div>
            <div class="stat-label">Active Drives</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color: var(--status-info-text); background: var(--status-info-bg);">👥</div>
          <div class="stat-info">
            <div class="stat-value" id="comp-stat-applicants" style="color: var(--status-info-text);">-</div>
            <div class="stat-label">Total Applicants</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color: var(--status-warning-text); background: var(--status-warning-bg);">🌟</div>
          <div class="stat-info">
            <div class="stat-value" id="comp-stat-shortlisted" style="color: var(--status-warning-text);">-</div>
            <div class="stat-label">Shortlisted Candidates</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="color: var(--status-success-text); background: var(--status-success-bg);">✅</div>
          <div class="stat-info">
            <div class="stat-value" id="comp-stat-hired" style="color: var(--status-success-text);">-</div>
            <div class="stat-label">Hired Candidates</div>
          </div>
        </div>
      </div>

      <!-- Drives Overview List -->
      <div class="glass-card" style="padding: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3>📋 Your Active Placement Drives</h3>
          <button class="btn btn-secondary btn-sm" onclick="app.switchTab('company-drives')">Manage All</button>
        </div>
        <div id="company-dash-drives-list">
          <div style="padding: 1rem; text-align: center; color: var(--text-muted);">Loading active drives...</div>
        </div>
      </div>
    `;

    this.loadDashboardData();
  },

  async loadDashboardData() {
    try {
      const res = await API.request('/company/drives');
      const drives = res.drives || [];

      const drivesStat = document.getElementById('comp-stat-drives');
      if (drivesStat) drivesStat.innerText = drives.length;

      let totalApps = 0;
      let totalShortlisted = 0;
      let totalHired = 0;

      // Fetch applicant counts for all drives
      const driveSummaries = await Promise.all(
        drives.map(async (drive) => {
          try {
            const appRes = await API.request(`/company/drives/${drive._id}/applicants`);
            const applicants = appRes.applicants || [];
            totalApps += applicants.length;
            totalShortlisted += applicants.filter(a => ['Shortlisted', 'Interview Scheduled'].includes(a.status)).length;
            totalHired += applicants.filter(a => a.status === 'Selected').length;
            return { drive, applicantCount: applicants.length };
          } catch (e) {
            return { drive, applicantCount: 0 };
          }
        })
      );

      const appsStat = document.getElementById('comp-stat-applicants');
      if (appsStat) appsStat.innerText = totalApps;

      const shortStat = document.getElementById('comp-stat-shortlisted');
      if (shortStat) shortStat.innerText = totalShortlisted;

      const hiredStat = document.getElementById('comp-stat-hired');
      if (hiredStat) hiredStat.innerText = totalHired;

      const drivesListEl = document.getElementById('company-dash-drives-list');
      if (drivesListEl) {
        if (drives.length === 0) {
          drivesListEl.innerHTML = `<div style="padding: 1rem; text-align: center; color: var(--text-muted);">No drives posted yet. Click "Post New Drive" above.</div>`;
          return;
        }

        drivesListEl.innerHTML = `
          <div class="table-responsive">
            <table class="custom-table">
              <thead>
                <tr>
                  <th>Job Title & Role</th>
                  <th>CTC Package</th>
                  <th>Min CGPA</th>
                  <th>Applicants Received</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${driveSummaries.map(item => `
                  <tr>
                    <td><strong>${item.drive.title}</strong></td>
                    <td><strong style="color: var(--status-success-text);">${item.drive.packageLpa} LPA</strong></td>
                    <td>${item.drive.minCgpa}</td>
                    <td><span class="status-badge status-info">${item.applicantCount} Applicants</span></td>
                    <td><span class="status-badge status-shortlisted">${item.drive.status}</span></td>
                    <td>
                      <button class="btn btn-primary btn-sm" onclick="companyView.openApplicantsModal('${item.drive._id}', '${item.drive.title}')">
                        👥 Screen Candidates
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

    } catch (err) {
      console.error('Error loading company dashboard data:', err);
    }
  },

  async renderCompanyDrives(container) {
    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
        <div>
          <h2>🏢 Recruiter <span class="gradient-text">Placement Drives</span></h2>
          <p style="color: var(--text-secondary);">Post new drives, track student applications, and screen candidates with AI score matching.</p>
        </div>
        <button class="btn btn-primary" onclick="app.openModal('modal-create-drive')">
          ➕ Post New Drive
        </button>
      </div>

      <div id="company-drives-grid" class="stats-grid" style="grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));">
        <div class="glass-card" style="padding: 2rem; text-align: center;">Loading your posted placement drives...</div>
      </div>
    `;

    try {
      const res = await API.request('/company/drives');
      const grid = document.getElementById('company-drives-grid');

      if (!res.drives || res.drives.length === 0) {
        grid.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center; grid-column: 1/-1;">You have not published any placement drives yet. Click "Post New Drive" above to create one.</div>`;
        return;
      }

      grid.innerHTML = res.drives.map(drive => `
        <div class="glass-card" style="padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
              <h3 style="font-size: 1.15rem;">${drive.title}</h3>
              <span class="status-badge status-shortlisted">${drive.status}</span>
            </div>
            <p style="color: var(--status-success-text); font-weight: 700; margin-bottom: 1rem;">💰 ${drive.packageLpa} LPA CTC</p>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem;">${drive.description}</p>
            
            <div class="skills-list" style="margin-bottom: 1rem;">
              ${(drive.requiredSkills || []).map(s => `<span class="skill-tag">${s}</span>`).join('')}
            </div>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); padding-top: 1rem; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.8rem; color: var(--text-muted);">Min CGPA: ${drive.minCgpa}</span>
            <button class="btn btn-primary btn-sm" onclick="companyView.openApplicantsModal('${drive._id}', '${drive.title}')">
              👥 View Applicants & AI Scores
            </button>
          </div>
        </div>
      `).join('');
    } catch (err) {
      API.showToast(err.message || 'Failed to load company drives', 'error');
    }
  },

  async openApplicantsModal(driveId, driveTitle) {
    this.activeDriveId = driveId;
    document.getElementById('applicants-modal-title').innerText = `Applicants for: ${driveTitle}`;
    const container = document.getElementById('applicants-list-container');
    container.innerHTML = `<div style="padding: 2rem; text-align: center;">Loading applicants & calculating AI Match Scores...</div>`;

    app.openModal('modal-drive-applicants');

    try {
      const res = await API.request(`/company/drives/${driveId}/applicants`);
      
      if (!res.applicants || res.applicants.length === 0) {
        container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">No student applications received yet for this drive.</div>`;
        return;
      }

      container.innerHTML = `
        <div class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>AI Rank & Candidate</th>
                <th>Branch & CGPA</th>
                <th>Skill Profile</th>
                <th>AI Match</th>
                <th>Application Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${res.applicants.map((appItem, index) => {
                return `
                  <tr>
                    <td>
                      <div style="font-weight: 700; color: var(--primary-color);">#${index + 1} ${appItem.studentName}</div>
                      <div style="font-size: 0.8rem; color: var(--text-secondary);">${appItem.studentEmail} | Roll: ${appItem.rollNo}</div>
                    </td>
                    <td>
                      <div style="font-size: 0.85rem; font-weight: 600;">${appItem.branch}</div>
                      <div style="font-size: 0.8rem; color: var(--status-success-text);">CGPA: ${appItem.cgpa}</div>
                    </td>
                    <td>
                      <div class="skills-list" style="max-width: 220px;">
                        ${(appItem.skills || []).slice(0, 4).map(s => `<span class="skill-tag">${s}</span>`).join('')}
                      </div>
                    </td>
                    <td>
                      <div class="ai-match-score-badge" style="width: 48px; height: 48px;">
                        <span class="score-val" style="font-size: 1rem;">${appItem.aiMatchScore}%</span>
                      </div>
                    </td>
                    <td>
                      <select class="form-control" style="font-size: 0.8rem; padding: 0.3rem 0.5rem;" onchange="companyView.updateApplicantStatus('${appItem.applicationId}', this.value)">
                        <option value="Applied" ${appItem.status === 'Applied' ? 'selected' : ''}>Applied</option>
                        <option value="Shortlisted" ${appItem.status === 'Shortlisted' ? 'selected' : ''}>Shortlisted</option>
                        <option value="Interview Scheduled" ${appItem.status === 'Interview Scheduled' ? 'selected' : ''}>Interview Scheduled</option>
                        <option value="Selected" ${appItem.status === 'Selected' ? 'selected' : ''}>Selected (Hired)</option>
                        <option value="Rejected" ${appItem.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                      </select>
                    </td>
                    <td>
                      <button class="btn btn-secondary btn-sm" onclick="alert('Student Resume Text:\\n\\n' + (${JSON.stringify(appItem.resumeText || 'No resume text uploaded.')}))">📄 Resume</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (err) {
      API.showToast(err.message || 'Failed to load applicants', 'error');
    }
  },

  async updateApplicantStatus(appId, status) {
    try {
      await API.request(`/company/applications/${appId}/status`, 'PUT', { status });
      API.showToast(`Applicant status updated to '${status}'!`);
    } catch (err) {
      API.showToast(err.message || 'Failed to update status', 'error');
    }
  },

  async submitNewDrive(event) {
    event.preventDefault();
    const title = document.getElementById('drive-title').value;
    const description = document.getElementById('drive-desc').value;
    const packageLpa = document.getElementById('drive-package').value;
    const minCgpa = document.getElementById('drive-min-cgpa').value;
    const requiredSkills = document.getElementById('drive-skills').value;
    const jobType = document.getElementById('drive-type').value;
    const location = document.getElementById('drive-location').value;

    const selectEl = document.getElementById('drive-branches');
    const eligibleBranches = Array.from(selectEl.selectedOptions).map(opt => opt.value);

    try {
      await API.request('/jobs', 'POST', {
        title,
        description,
        packageLpa,
        minCgpa,
        requiredSkills,
        eligibleBranches,
        jobType,
        location
      });

      API.showToast('Placement Drive published successfully!');
      app.closeModal('modal-create-drive');
      if (app.activeTab === 'company-dashboard') {
        this.renderCompanyDashboard(document.getElementById('app-view-container'));
      } else if (app.activeTab === 'company-drives') {
        this.renderCompanyDrives(document.getElementById('app-view-container'));
      }
    } catch (err) {
      API.showToast(err.message || 'Failed to post drive', 'error');
    }
  },

  async renderCompanyProfile(container) {
    container.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center;">Loading company profile...</div>`;

    try {
      const res = await API.request('/company/profile');
      const p = res.profile || {};

      container.innerHTML = `
        <div style="margin-bottom: 2rem;">
          <h2>🏢 Recruiter <span class="gradient-text">Company Profile</span></h2>
          <p style="color: var(--text-secondary);">Manage official organization bio and HR contact information.</p>
        </div>

        <div class="glass-card" style="padding: 2rem; max-width: 700px; margin: 0 auto;">
          <form onsubmit="companyView.saveCompanyProfile(event)">
            <div class="form-group">
              <label>Company Name</label>
              <input type="text" id="comp-name" class="form-control" value="${p.companyName || ''}" required>
            </div>
            <div class="form-group">
              <label>Industry Domain</label>
              <input type="text" id="comp-industry" class="form-control" value="${p.industry || 'Software & Technology'}">
            </div>
            <div class="form-group">
              <label>Website</label>
              <input type="url" id="comp-website" class="form-control" value="${p.website || ''}">
            </div>
            <div class="form-group">
              <label>Headquarters Location</label>
              <input type="text" id="comp-location" class="form-control" value="${p.location || 'Bengaluru / Hybrid'}">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label>HR Contact Name</label>
                <input type="text" id="comp-hr-name" class="form-control" value="${p.hrName || ''}">
              </div>
              <div class="form-group">
                <label>HR Contact Email</label>
                <input type="email" id="comp-hr-email" class="form-control" value="${p.hrEmail || ''}">
              </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Save Profile Info</button>
          </form>
        </div>
      `;
    } catch (err) {
      API.showToast(err.message || 'Failed to load company profile', 'error');
    }
  },

  async saveCompanyProfile(event) {
    event.preventDefault();
    const companyName = document.getElementById('comp-name').value;
    const industry = document.getElementById('comp-industry').value;
    const website = document.getElementById('comp-website').value;
    const location = document.getElementById('comp-location').value;
    const hrName = document.getElementById('comp-hr-name').value;
    const hrEmail = document.getElementById('comp-hr-email').value;

    try {
      await API.request('/company/profile', 'PUT', {
        companyName,
        industry,
        website,
        location,
        hrName,
        hrEmail
      });
      API.showToast('Company profile saved!');
    } catch (err) {
      API.showToast(err.message || 'Failed to save profile', 'error');
    }
  }
};
