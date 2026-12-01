/**
 * Admin (TPC Cell) View Module
 */
const adminView = {

  // Render Executive Placement Analytics Dashboard
  async renderExecutiveAnalytics(container) {
    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h2>👑 TPC Placement <span class="gradient-text">Executive Analytics</span></h2>
        <p style="color: var(--text-secondary);">Real-time institutional placement statistics, branch performance metrics, and skill demand breakdown.</p>
      </div>

      <div id="admin-stats-grid" class="stats-grid">
        <div class="glass-card stat-card"><div class="stat-info">Loading metrics...</div></div>
      </div>

      <!-- Charts Section -->
      <div class="charts-grid">
        <div class="glass-card chart-card">
          <div class="chart-card-header">
            <h3>📊 Branch Placement Performance</h3>
            <span style="font-size: 0.8rem; color: var(--accent-success);">🟢 Placed vs Total</span>
          </div>
          <div class="chart-container">
            <canvas id="canvas-branch-chart"></canvas>
          </div>
        </div>

        <div class="glass-card chart-card">
          <div class="chart-card-header">
            <h3>🔥 Top Recruiter Skill Demand</h3>
            <span style="font-size: 0.8rem; color: var(--accent-secondary);">Frequency in Active Drives</span>
          </div>
          <div class="chart-container">
            <canvas id="canvas-skill-chart"></canvas>
          </div>
        </div>
      </div>
    `;

    try {
      const res = await API.request('/admin/analytics');
      const a = res.analytics;

      const statsGrid = document.getElementById('admin-stats-grid');
      statsGrid.innerHTML = `
        <div class="glass-card stat-card">
          <div class="stat-icon">🎓</div>
          <div class="stat-info">
            <div class="stat-value">${a.totalStudents}</div>
            <div class="stat-label">Total Registered Students</div>
          </div>
        </div>

        <div class="glass-card stat-card">
          <div class="stat-icon" style="color: var(--accent-success); background: rgba(16, 185, 129, 0.12);">🎯</div>
          <div class="stat-info">
            <div class="stat-value" style="color: var(--accent-success);">${a.placementRate}%</div>
            <div class="stat-label">Overall Placement Rate (${a.placedStudents} Placed)</div>
          </div>
        </div>

        <div class="glass-card stat-card">
          <div class="stat-icon" style="color: var(--accent-warning); background: rgba(245, 158, 11, 0.12);">💎</div>
          <div class="stat-info">
            <div class="stat-value" style="color: var(--accent-warning);">${a.highestPackage} LPA</div>
            <div class="stat-label">Highest Package CTC</div>
          </div>
        </div>

        <div class="glass-card stat-card">
          <div class="stat-icon" style="color: var(--accent-secondary); background: rgba(6, 182, 212, 0.12);">📈</div>
          <div class="stat-info">
            <div class="stat-value" style="color: var(--accent-secondary);">${a.averagePackage} LPA</div>
            <div class="stat-label">Average Package CTC</div>
          </div>
        </div>
      `;

      // Render Charts
      setTimeout(() => {
        charts.renderBranchChart('canvas-branch-chart', a.branchStats);
        charts.renderSkillChart('canvas-skill-chart', a.topSkills);
      }, 50);

    } catch (err) {
      API.showToast(err.message || 'Failed to load analytics', 'error');
    }
  },

  // Render Student Registry Table
  async renderStudentRegistry(container) {
    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h2>🎓 Student <span class="gradient-text">Academic Registry</span></h2>
        <p style="color: var(--text-secondary);">Comprehensive directory of enrolled students and placement status records.</p>
      </div>

      <div class="glass-card" style="padding: 1rem;" id="admin-students-table-container">
        <div style="padding: 2rem; text-align: center;">Loading student registry...</div>
      </div>
    `;

    try {
      const res = await API.request('/admin/students');
      const containerEl = document.getElementById('admin-students-table-container');

      if (!res.students || res.students.length === 0) {
        containerEl.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">No student records registered yet.</div>`;
        return;
      }

      containerEl.innerHTML = `
        <div class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>Student & Contact</th>
                <th>Roll No</th>
                <th>Branch / Dept</th>
                <th>CGPA</th>
                <th>Placement Status</th>
                <th>Package Offered</th>
              </tr>
            </thead>
            <tbody>
              ${res.students.map(s => `
                <tr>
                  <td>
                    <strong>${s.user ? s.user.name : 'Student'}</strong>
                    <div style="font-size: 0.8rem; color: var(--text-secondary);">${s.user ? s.user.email : ''}</div>
                  </td>
                  <td><code>${s.rollNo || 'N/A'}</code></td>
                  <td>${s.branch}</td>
                  <td><strong style="color: var(--accent-primary);">${s.cgpa}</strong></td>
                  <td>
                    ${s.isPlaced ? `
                      <span class="status-badge status-selected">✓ Placed (${s.placedCompany})</span>
                    ` : `
                      <span class="status-badge status-applied">Unplaced / Seeking</span>
                    `}
                  </td>
                  <td><strong>${s.packageOffered ? s.packageOffered + ' LPA' : '-'}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (err) {
      API.showToast(err.message || 'Failed to load students', 'error');
    }
  },

  // Render Company Approvals
  async renderCompanyApprovals(container) {
    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h2>🏢 Recruiter <span class="gradient-text">Company Directory</span></h2>
        <p style="color: var(--text-secondary);">Manage recruiter accounts and campus drive permissions.</p>
      </div>

      <div class="glass-card" style="padding: 1rem;" id="admin-companies-table-container">
        <div style="padding: 2rem; text-align: center;">Loading company directory...</div>
      </div>
    `;

    try {
      const res = await API.request('/admin/companies');
      const containerEl = document.getElementById('admin-companies-table-container');

      if (!res.companies || res.companies.length === 0) {
        containerEl.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">No company profiles found.</div>`;
        return;
      }

      containerEl.innerHTML = `
        <div class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Industry</th>
                <th>Location</th>
                <th>HR Contact</th>
                <th>Approval Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${res.companies.map(c => `
                <tr>
                  <td><strong>${c.companyName}</strong></td>
                  <td>${c.industry}</td>
                  <td>${c.location}</td>
                  <td>
                    <div>${c.hrName || 'N/A'}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary);">${c.hrEmail || ''}</div>
                  </td>
                  <td>
                    ${c.isApproved ? `
                      <span class="status-badge status-selected">Approved</span>
                    ` : `
                      <span class="status-badge status-shortlisted">Pending Approval</span>
                    `}
                  </td>
                  <td>
                    <button class="btn ${c.isApproved ? 'btn-danger' : 'btn-success'} btn-sm" onclick="adminView.toggleCompanyApproval('${c._id}', ${!c.isApproved})">
                      ${c.isApproved ? 'Revoke Approval' : 'Approve Company'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (err) {
      API.showToast(err.message || 'Failed to load companies', 'error');
    }
  },

  async toggleCompanyApproval(companyId, isApproved) {
    try {
      await API.request(`/admin/companies/${companyId}/approve`, 'PUT', { isApproved });
      API.showToast(`Company status updated successfully!`);
      this.renderCompanyApprovals(document.getElementById('app-view-container'));
    } catch (err) {
      API.showToast(err.message || 'Failed to update approval', 'error');
    }
  },

  // Render Campus Notices
  async renderCampusNotices(container) {
    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
        <div>
          <h2>📢 Campus Placement <span class="gradient-text">Notices</span></h2>
          <p style="color: var(--text-secondary);">Official announcements, drive schedules, and placement guidelines.</p>
        </div>
        ${API.getUser() && API.getUser().role === 'admin' ? `
          <button class="btn btn-primary" onclick="document.getElementById('notice-form-card').style.display='block'">
            ➕ Post Official Notice
          </button>
        ` : ''}
      </div>

      <!-- Notice Form -->
      <div class="glass-card" id="notice-form-card" style="padding: 1.5rem; margin-bottom: 2rem; display: none;">
        <h3>Publish New Placement Alert</h3>
        <form onsubmit="adminView.publishNotice(event)" style="margin-top: 1rem;">
          <div class="form-group">
            <label>Notice Title</label>
            <input type="text" id="notice-title" class="form-control" placeholder="e.g. Google India SDE Drive Announcement" required>
          </div>
          <div class="form-group">
            <label>Content Description</label>
            <textarea id="notice-content" class="form-control" rows="3" placeholder="Provide event details, timing, venue, or eligibility..." required></textarea>
          </div>
          <div class="form-group">
            <label>Category</label>
            <select id="notice-category" class="form-control">
              <option value="Placement Drive">Placement Drive</option>
              <option value="Pre-Placement Talk">Pre-Placement Talk</option>
              <option value="Interview Schedule">Interview Schedule</option>
              <option value="General">General</option>
            </select>
          </div>
          <div style="display: flex; gap: 0.75rem;">
            <button type="submit" class="btn btn-primary">Publish Notice</button>
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('notice-form-card').style.display='none'">Cancel</button>
          </div>
        </form>
      </div>

      <div id="notices-list-container" class="roadmap-timeline">
        <div class="glass-card" style="padding: 2rem; text-align: center;">Loading notices...</div>
      </div>
    `;

    try {
      const res = await API.request('/admin/notices');
      const listEl = document.getElementById('notices-list-container');

      if (!res.notices || res.notices.length === 0) {
        listEl.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center;">No placement notices published yet.</div>`;
        return;
      }

      listEl.innerHTML = res.notices.map(notice => `
        <div class="glass-card" style="padding: 1.5rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
            <h3 style="font-size: 1.1rem;">${notice.title}</h3>
            <span class="status-badge status-shortlisted">${notice.category}</span>
          </div>
          <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">${notice.content}</p>
          <div style="font-size: 0.8rem; color: var(--text-muted); display: flex; justify-content: space-between;">
            <span>By: <strong>${notice.author}</strong></span>
            <span>Published: ${new Date(notice.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      `).join('');
    } catch (err) {
      API.showToast(err.message || 'Failed to load notices', 'error');
    }
  },

  async publishNotice(event) {
    event.preventDefault();
    const title = document.getElementById('notice-title').value;
    const content = document.getElementById('notice-content').value;
    const category = document.getElementById('notice-category').value;

    try {
      await API.request('/admin/notices', 'POST', { title, content, category });
      API.showToast('Notice published successfully!');
      document.getElementById('notice-form-card').style.display = 'none';
      this.renderCampusNotices(document.getElementById('app-view-container'));
    } catch (err) {
      API.showToast(err.message || 'Failed to publish notice', 'error');
    }
  }
};
