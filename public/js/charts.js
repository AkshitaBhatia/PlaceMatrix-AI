/**
 * Canvas Analytics Chart Utility with Theme-Aware Rendering
 */
const charts = {
  
  isDarkTheme() {
    const theme = document.documentElement.getAttribute('data-theme') || 'system';
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  },

  renderBranchChart(canvasId, branchStats) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.parentElement.clientWidth || 500;
    const height = canvas.height = 240;

    ctx.clearRect(0, 0, width, height);

    if (!branchStats || branchStats.length === 0) return;

    const isDark = this.isDarkTheme();
    const axisColor = isDark ? '#334155' : '#e2e8f0';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    const padding = 35;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxVal = Math.max(...branchStats.map(b => b.total || 1), 10);
    const barWidth = (chartWidth / branchStats.length) * 0.35;
    const gap = chartWidth / branchStats.length;

    // Draw Axes
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    branchStats.forEach((stat, i) => {
      const x = padding + i * gap + gap * 0.15;
      
      // Total Students Bar
      const totalBarHeight = (stat.total / maxVal) * chartHeight;
      const totalY = height - padding - totalBarHeight;
      ctx.fillStyle = isDark ? 'rgba(99, 102, 241, 0.25)' : 'rgba(79, 70, 229, 0.15)';
      ctx.fillRect(x, totalY, barWidth, totalBarHeight);

      // Placed Students Bar
      const placedBarHeight = (stat.placed / maxVal) * chartHeight;
      const placedY = height - padding - placedBarHeight;
      
      const gradient = ctx.createLinearGradient(0, placedY, 0, height - padding);
      gradient.addColorStop(0, '#10b981');
      gradient.addColorStop(1, '#059669');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(x + barWidth + 4, placedY, barWidth, placedBarHeight);

      // Branch Label
      const shortName = stat.branch.split(' ')[0].substring(0, 4);
      ctx.fillStyle = textColor;
      ctx.font = '500 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(shortName, x + barWidth, height - padding + 18);

      // Percentage
      if (stat.rate > 0) {
        ctx.fillStyle = '#059669';
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.fillText(`${stat.rate}%`, x + barWidth + 4 + barWidth / 2, placedY - 5);
      }
    });
  },

  renderSkillChart(canvasId, topSkills) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.parentElement.clientWidth || 500;
    const height = canvas.height = 240;

    ctx.clearRect(0, 0, width, height);

    if (!topSkills || topSkills.length === 0) return;

    const isDark = this.isDarkTheme();
    const labelColor = isDark ? '#f8fafc' : '#0f172a';
    const subColor = isDark ? '#38bdf8' : '#0284c7';

    const paddingLeft = 100;
    const paddingRight = 40;
    const paddingTop = 15;
    const paddingBottom = 15;
    
    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;
    const rowHeight = chartHeight / topSkills.length;

    const maxCount = Math.max(...topSkills.map(s => s.count), 5);

    topSkills.forEach((item, i) => {
      const y = paddingTop + i * rowHeight + rowHeight * 0.2;
      const barHeight = rowHeight * 0.6;
      const barWidth = (item.count / maxCount) * chartWidth;

      // Skill Label
      ctx.fillStyle = labelColor;
      ctx.font = '500 12px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(item.skill, paddingLeft - 10, y + barHeight / 1.4);

      // Bar Gradient
      const gradient = ctx.createLinearGradient(paddingLeft, 0, paddingLeft + barWidth, 0);
      gradient.addColorStop(0, '#4f46e5');
      gradient.addColorStop(1, '#0284c7');

      ctx.fillStyle = gradient;
      ctx.fillRect(paddingLeft, y, barWidth, barHeight);

      // Count label
      ctx.fillStyle = subColor;
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${item.count} Drives`, paddingLeft + barWidth + 8, y + barHeight / 1.4);
    });
  }
};
